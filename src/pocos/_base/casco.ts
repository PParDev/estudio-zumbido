// El paso de cámara de casco (biblia de pocos, "Imagen"): un shader de WebGL2 que toma la imagen 3D ya terminada
// (720 × 1280, sRGB) y la escribe al cuadro de 1080 × 1920. Reemplaza al paso VHS de liminal
// (src/liminal/turno-siguiente/cinta/vhs.ts, del que sale la estructura del motor). En orden:
//   distorsión de barril de gran angular (el centro se acerca ~20 %, las rectas se curvan hacia la orilla) →
//   aberración cromática solo en la orilla → halo de nitidez en bordes contrastados → compresión ligera en
//   movimientos rápidos (bloques que pierden detalle un instante) → viñeta suave → ruido digital fino de color que sube
//   con la ganancia, sobre todo en sombras.
// NUNCA: rayas de cinta, croma corrido, temblor de línea, banda de cabeza ni negros levantados (eso es VHS).

const VERT = /* glsl */ `#version 300 es
void main(){
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D tSrc;
uniform vec2 srcRes;
uniform vec2 outRes;
uniform float semilla;     // cuadro (30 por segundo)
uniform float ganancia;    // 0–1: ganancia del sensor (ruido)
uniform float visor;       // 0 sin casco, 1 casco puesto (baja desde arriba)
uniform float espuma;      // 0–1: burbujas blancas de la zambullida
uniform float tiempo;
uniform float movimiento;  // 0–1: qué tan rápido se mueve la cámara (compresión)
out vec4 color;

const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
const float K = 0.62;

uint hu(uint x){ x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
float h3(float a, float b, float c){
  uint x = hu(uint(a + 8192.0) ^ hu(uint(b + 8192.0) + 0x9e3779b9u) ^ hu(uint(c + 8192.0) * 0x85ebca6bu + 0x165667b1u));
  return float(x) * (1.0 / 4294967295.0);
}

// barril: las esquinas quedan en las esquinas, el centro se acerca
vec2 barril(vec2 p, out float rn){
  vec2 q = p - 0.5;
  float asp = outRes.x / outRes.y;
  vec2 qa = vec2(q.x * asp, q.y);
  float r2 = dot(qa, qa);
  float rc2 = 0.25 * (asp * asp + 1.0);
  rn = r2 / rc2;
  return 0.5 + q * (1.0 + K * r2) / (1.0 + K * rc2);
}

vec3 muestra(vec2 uv, float rn){
  // aberración cromática: crece con el cuadrado del radio, casi nada al centro
  vec2 d = uv - 0.5;
  float ca = 0.0045 * rn * rn;
  float r = texture(tSrc, 0.5 + d * (1.0 + ca)).r;
  float g = texture(tSrc, uv).g;
  float b = texture(tSrc, 0.5 + d * (1.0 - ca)).b;
  return vec3(r, g, b);
}

// burbujas en celdas que suben (aro claro)
float burb(vec2 q, float s){
  vec2 id = floor(q), f = fract(q);
  float r = 0.12 + 0.3 * h3(id.x, id.y, s);
  vec2 ce = vec2(0.5) + (vec2(h3(id.x, id.y, s + 1.0), h3(id.x, id.y, s + 2.0)) - 0.5) * (0.9 - 2.0 * r);
  float d = length(f - ce) / r;
  return (1.0 - smoothstep(0.85, 1.0, d)) * (0.25 + 0.75 * smoothstep(0.4, 0.95, d)) * step(0.3, h3(id.x, id.y, s + 3.0));
}

void main(){
  vec2 fc = gl_FragCoord.xy;
  vec2 p = fc / outRes;
  float S = semilla;
  float rn;
  vec2 uv = barril(p, rn);
  vec2 px = 1.0 / srcRes;

  vec3 c = muestra(uv, rn);
  // halo de nitidez: realce contra un desenfoque de ~2 px de la imagen 3D (deja un halo claro/oscuro en los bordes)
  vec3 bl = vec3(0.0);
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.785398;
    bl += texture(tSrc, uv + vec2(cos(a), sin(a)) * px * 2.2).rgb;
  }
  bl /= 8.0;
  vec3 col = c + 0.7 * (c - bl);

  // compresión: en movimiento, algunos bloques de 16 px pierden el detalle fino (y el color se aplana en el bloque)
  vec2 blk = floor(fc / 16.0);
  float hb = h3(blk.x, blk.y, floor(S));
  float perder = movimiento * smoothstep(0.35, 0.85, hb);
  if (perder > 0.0) {
    float rb;
    vec2 uvb = barril((blk + 0.5) * 16.0 / outRes, rb);
    vec3 cb = vec3(0.0);
    for (int i = 0; i < 4; i++) {
      float a = float(i) * 1.5708 + 0.785;
      cb += texture(tSrc, uvb + vec2(cos(a), sin(a)) * px * 4.0).rgb;
    }
    cb /= 4.0;
    vec3 suave = mix(bl, c, 0.3);
    float yS = dot(suave, LUMA);
    float yB = dot(cb, LUMA);
    vec3 plano = vec3(yS) + (cb - vec3(yB));
    col = mix(col, mix(suave, plano, 0.6), perder * 0.85);
  }

  // viñeta suave
  col *= 1.0 - 0.3 * pow(rn, 1.5);

  // zambullida: blanco de burbujas que se abre
  if (espuma > 0.0) {
    vec2 q = vec2(p.x * outRes.x / outRes.y, p.y);
    float e = 0.0;
    e += burb(q * 5.0 - vec2(0.1 * sin(tiempo * 5.0), tiempo * 4.0), 11.0);
    e += burb(q * 9.0 - vec2(0.2 * sin(tiempo * 7.0), tiempo * 9.0), 23.0);
    e += burb(q * 17.0 - vec2(0.0, tiempo * 15.0), 37.0) * 0.8;
    e += burb(q * 31.0 - vec2(0.0, tiempo * 24.0), 51.0) * 0.6;
    float velo = smoothstep(0.45, 1.0, espuma);
    col = mix(col, vec3(0.72, 0.9, 0.95), velo * 0.8);
    col += vec3(0.75, 0.95, 1.0) * e * min(1.0, espuma * 1.4) * 0.7;
  }

  // casco: marco curvo y oscuro del visor en las orillas; al ponérselo, baja desde arriba
  if (visor > 0.0) {
    vec2 q = (p - 0.5) * 2.0;
    q.y -= (1.0 - visor) * 4.2;
    float se = pow(abs(q.x) / 0.99, 5.5) + pow(abs(q.y) / 0.99, 5.5);
    float marco = smoothstep(1.02, 1.2, se) * smoothstep(-1.75, -1.65, q.y);
    float filo = smoothstep(0.96, 1.08, se) * (1.0 - smoothstep(1.08, 1.2, se));
    vec3 cm = vec3(0.012, 0.014, 0.016) + vec3(0.05, 0.055, 0.06) * filo * (0.4 + 0.6 * smoothstep(-0.5, 0.9, q.y));
    col = mix(col, cm, marco);
    // reflejo tenue del vidrio
    float arco = smoothstep(0.5, 0.62, se) * (1.0 - smoothstep(0.62, 0.8, se)) * smoothstep(0.1, 0.9, -q.x * 0.7 + q.y * 0.5);
    col += vec3(0.55, 0.75, 0.8) * arco * 0.035 * step(0.98, visor);
  }

  // ruido digital: grano fino (1 px de la imagen chica) que cambia cada cuadro, más en sombras y con la ganancia
  vec2 g = floor(fc / 1.5);
  float Y = dot(clamp(col, 0.0, 1.0), LUMA);
  float sombra = 1.0 - smoothstep(0.03, 0.55, Y);
  float amt = (0.008 + 0.075 * sombra) * (0.25 + 1.25 * ganancia);
  float n = h3(g.x, g.y, S) + h3(g.x, g.y, S + 0.5) - 1.0;
  vec3 nc = vec3(h3(g.x, g.y, S + 101.0), h3(g.x, g.y, S + 211.0), h3(g.x, g.y, S + 307.0)) - 0.5;
  col += n * amt + nc * amt * 0.9;
  // negro digital: un pelo de piso para que el ruido no se corte
  col = max(col, 0.0) * 0.985 + 0.008;

  color = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

/** `visor` (marco del casco, 0–1), `espuma` (blanco de burbujas, 0–1) y `tiempo` (mueve la espuma) son opcionales. */
export type Uniformes = { semilla: number; ganancia: number; movimiento: number; visor?: number; espuma?: number; tiempo?: number };

export type Motor = { pintar: (fuente: TexImageSource, u: Uniformes) => void; desechar: () => void };

export const crearMotor = (lienzo: HTMLCanvasElement, srcW: number, srcH: number): Motor => {
  const gl = lienzo.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) throw new Error('Paso de casco: no hay WebGL2');
  const sh = (tipo: number, src: string) => {
    const s = gl.createShader(tipo);
    if (!s) throw new Error('Paso de casco: createShader');
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`Paso de casco: ${gl.getShaderInfoLog(s) ?? 'shader'}`);
    return s;
  };
  const prog = gl.createProgram();
  if (!prog) throw new Error('Paso de casco: createProgram');
  const vs = sh(gl.VERTEX_SHADER, VERT);
  const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`Paso de casco: ${gl.getProgramInfoLog(prog) ?? 'link'}`);
  const vao = gl.createVertexArray();
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const loc = { tSrc: U('tSrc'), srcRes: U('srcRes'), outRes: U('outRes'), semilla: U('semilla'), ganancia: U('ganancia'), movimiento: U('movimiento'), visor: U('visor'), espuma: U('espuma'), tiempo: U('tiempo') };
  return {
    pintar: (fuente, u) => {
      gl.viewport(0, 0, lienzo.width, lienzo.height);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fuente);
      gl.uniform1i(loc.tSrc, 0);
      gl.uniform2f(loc.srcRes, srcW, srcH);
      gl.uniform2f(loc.outRes, lienzo.width, lienzo.height);
      gl.uniform1f(loc.semilla, u.semilla);
      gl.uniform1f(loc.ganancia, u.ganancia);
      gl.uniform1f(loc.movimiento, u.movimiento);
      gl.uniform1f(loc.visor, u.visor ?? 0);
      gl.uniform1f(loc.espuma, u.espuma ?? 0);
      gl.uniform1f(loc.tiempo, u.tiempo ?? 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    desechar: () => {
      gl.deleteTexture(tex);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
};
