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

export type Uniformes = { semilla: number; ganancia: number; movimiento: number };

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
  const loc = { tSrc: U('tSrc'), srcRes: U('srcRes'), outRes: U('outRes'), semilla: U('semilla'), ganancia: U('ganancia'), movimiento: U('movimiento') };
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
