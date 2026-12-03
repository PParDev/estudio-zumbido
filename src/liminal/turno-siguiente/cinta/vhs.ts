// El paso VHS (cinta, no televisión): un solo shader de WebGL2 que toma la imagen 3D ya terminada (720 × 540, sRGB) y
// la escribe al cuadro 4:3 de 1080 × 810. Orden de efecto (biblia y encargo de Beto):
//   barril y viñeta → luma suave con halo en bordes → croma corrido a la derecha → estela en luces → balance de
//   blancos que se mueve → ruido de ganancia en sombras (respira con la exposición) → dropouts → negros levantados →
//   recorte suave → temblor de línea ≤ 0.25 px → banda de cambio de cabeza abajo.
// El temblor, la banda y el desgarro mueven la línea ANTES de muestrear (es la misma lectura de la cinta), pero se
// listan al final porque son lo último que hace la cabeza al reproducir.
// NUNCA: scanlines, máscara RGB ni brillo de fósforo.
import type { ConfigCinta } from './config';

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
uniform float semilla;   // cuadro de cinta (30 por segundo)
uniform float ganancia;  // exposición automática de la cámara (D2)
uniform float desgarro;  // 0–1, envolvente del desgarro de tracking
uniform float fase;      // 0–1 dentro del desgarro
uniform vec2 barra;      // recorrido de la barra de tracking (fracción del alto desde arriba): de barra.x a barra.y
uniform float lectura;   // 0–1 durante las lecturas de las hojas (menos dropouts)
uniform vec3 balance;    // balance de blancos de la cinta
out vec4 color;

const vec3 LUMA = vec3(0.299, 0.587, 0.114);

uint hu(uint x){ x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
float h3(float a, float b, float c){
  uint x = hu(uint(a + 4096.0) ^ hu(uint(b + 4096.0) + 0x9e3779b9u) ^ hu(uint(c + 4096.0) * 0x85ebca6bu + 0x165667b1u));
  return float(x) * (1.0 / 4294967295.0);
}
// ruido suave a lo largo de las líneas
float vn(float l, float escala, float s, float k){
  float a = floor(l / escala); float f = fract(l / escala);
  return mix(h3(a, s, k), h3(a + 1.0, s, k), f * f * (3.0 - 2.0 * f));
}
vec2 rgb2iq(vec3 c){ return vec2(dot(c, vec3(0.596, -0.274, -0.322)), dot(c, vec3(0.211, -0.523, 0.312))); }
vec3 yiq2rgb(float y, vec2 iq){
  return vec3(y + 0.956 * iq.x + 0.621 * iq.y, y - 0.272 * iq.x - 0.647 * iq.y, y - 1.106 * iq.x + 1.703 * iq.y);
}

void main(){
  vec2 fc = gl_FragCoord.xy;
  float linea = outRes.y - fc.y;   // 0 arriba
  float li = floor(linea);
  float S = semilla;

  // ── temblor de línea: ≤ 0.25 px de salida en total (0.18 lento entre líneas + 0.07 por línea)
  float dx = (vn(li, 37.0, S, 3.0) - 0.5) * 0.36 + (h3(li, S, 11.0) - 0.5) * 0.14;
  float dy = 0.0;

  // ── banda de cambio de cabeza: las últimas ~14 líneas se tuercen hacia la derecha y se ensucian
  float hb = clamp((linea - (outRes.y - 14.0)) / 14.0, 0.0, 1.0);
  dx += hb * hb * (16.0 + 12.0 * h3(li, S, 23.0));

  // ── desgarro de tracking (solo en los tiempos de la hoja de cámara): una barra que sube por el cuadro, otra más delgada, el sincronismo
  //    horizontal que se resbala y, a media rotura, un brinco vertical
  float ruidoDesgarro = 0.0;
  if (desgarro > 0.0) {
    float yc = mix(barra.x, barra.y, fase) * outRes.y;
    float alto = (0.10 + 0.20 * desgarro) * outRes.y;
    float d = (linea - yc) / alto;
    float b1 = 1.0 - smoothstep(0.25, 0.5, abs(d));
    float yc2 = fract(0.35 + fase * 1.6) * outRes.y;
    float b2 = (1.0 - smoothstep(6.0, 18.0, abs(linea - yc2))) * step(0.5, desgarro);
    float b = max(b1, b2 * 0.85);
    dx += b * desgarro * ((h3(floor(li / 3.0), S, 31.0) - 0.5) * 160.0 + 60.0 * d);
    dx += desgarro * (9.0 * sin(linea * 0.011 + S * 1.7) + 5.0);
    dy += step(0.85, desgarro) * (h3(S, 5.0, 5.0) - 0.5) * 60.0;
    ruidoDesgarro = b * desgarro * (0.35 + 0.55 * h3(floor(li / 2.0), S, 37.0));
  }

  vec2 p = (fc - vec2(dx, dy)) / outRes;

  // ── barril (las esquinas quedan en las esquinas, el centro se acerca ~5 %)
  vec2 q = p - 0.5;
  float asp = outRes.x / outRes.y;
  vec2 qa = vec2(q.x * asp, q.y);
  float r2 = dot(qa, qa);
  float rc2 = 0.25 * (asp * asp + 1.0);
  const float K = 0.055;
  vec2 uv = 0.5 + q * (1.0 + K * r2) / (1.0 + K * rc2);
  float px = 1.0 / srcRes.x;
  float py = 1.0 / srcRes.y;

  // ── luma suave (σ ≈ 0.8 px de la imagen 3D) con halo: realce contra una luma ancha (σ ≈ 3 px)
  float yN = 0.0, wN = 0.0, yW = 0.0, wW = 0.0;
  for (int i = -7; i <= 7; i++) {
    float fi = float(i);
    float Y = dot(texture(tSrc, uv + vec2(fi * px, 0.0)).rgb, LUMA);
    float wn = exp(-fi * fi / 1.28);
    float ww = exp(-fi * fi / 18.0);
    yN += Y * wn; wN += wn; yW += Y * ww; wW += ww;
  }
  float Yv = 0.5 * dot(texture(tSrc, uv + vec2(0.0, py)).rgb, LUMA) + 0.5 * dot(texture(tSrc, uv - vec2(0.0, py)).rgb, LUMA);
  float Y = mix(yN / wN, Yv, 0.18);
  float Yw = yW / wW;
  Y += 0.42 * (Y - Yw);

  // ── croma: ancho de banda muy bajo (σ ≈ 4 px), corrido ~2.5 px a la derecha y mezclado con la línea de arriba
  vec2 iq = vec2(0.0); float wc = 0.0;
  for (int i = -8; i <= 8; i++) {
    float fi = float(i);
    float w = exp(-fi * fi / 10.0);
    vec2 o = vec2((fi * 1.25 - 2.5) * px, 0.0);
    iq += (rgb2iq(texture(tSrc, uv + o).rgb) * 0.6 + rgb2iq(texture(tSrc, uv + o + vec2(0.0, 1.5 * py)).rgb) * 0.4) * w;
    wc += w;
  }
  iq = iq / wc * 0.93;

  // ── estela en luces: lo muy brillante (tubos) se arrastra hacia la derecha
  float est = 0.0;
  for (int i = 1; i <= 14; i++) {
    float fi = float(i);
    float Ys = dot(texture(tSrc, uv - vec2(fi * 1.5 * px, 0.0)).rgb, LUMA);
    est += max(Ys - 0.78, 0.0) * exp(-fi / 5.0);
  }
  Y += est * 0.35;

  vec3 rgb = yiq2rgb(Y, iq);

  // ── viñeta (va con el barril, en la imagen; el OSD queda fuera)
  float rn = r2 / rc2;
  rgb *= 1.0 - 0.36 * pow(rn, 1.5);

  // ── balance de blancos de la cinta (se mueve; nunca corregido)
  rgb *= balance;

  // ── ruido de ganancia: sobre todo en sombras, y sube con la ganancia de la exposición automática
  float Yc = dot(rgb, LUMA);
  float sombra = 1.0 - smoothstep(0.03, 0.5, Yc);
  float gf = 0.55 + 1.6 * clamp((ganancia - 0.85) / 1.15, 0.0, 1.0);
  float cx = fc.x / 3.0;   // grano alargado en horizontal (~3 px), como lo deja la cinta
  float n = mix(h3(floor(cx), li, S), h3(floor(cx) + 1.0, li, S), smoothstep(0.0, 1.0, fract(cx))) - 0.5;
  rgb += n * (0.028 + 0.12 * sombra) * gf;
  // croma del ruido: manchas de ~10 px × 2 líneas, más en el eje morado-verde que en el rojo-cian (nada de rojo)
  float ccx = fc.x / 10.0;
  float cl = floor(li / 2.0);
  vec2 nc = vec2(
    mix(h3(floor(ccx), cl, S + 500.0), h3(floor(ccx) + 1.0, cl, S + 500.0), fract(ccx)) - 0.5,
    mix(h3(floor(ccx), cl, S + 900.0), h3(floor(ccx) + 1.0, cl, S + 900.0), fract(ccx)) - 0.5);
  rgb += yiq2rgb(0.0, nc * vec2(0.012, 0.038) * sombra * gf);

  // ── dropouts: rayitas blancas cortas de 1–2 líneas, pocas (menos mientras se lee una hoja)
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float prob = mix(0.24, 0.06, lectura) * (k == 0 ? 1.0 : 0.45);
    if (h3(S, fk, 71.0) < prob) {
      float y0 = floor(h3(S, fk, 73.0) * (outRes.y - 30.0)) + 6.0;
      float alto = 1.0 + floor(h3(S, fk, 79.0) * 2.0);
      float x0 = h3(S, fk, 83.0) * outRes.x;
      float largo = 25.0 + h3(S, fk, 89.0) * 150.0;
      if (li >= y0 && li < y0 + alto) {
        float u = (fc.x - x0) / largo;
        if (u > 0.0 && u < 1.0) {
          float m = smoothstep(0.0, 0.04, u) * (1.0 - smoothstep(0.55, 1.0, u));
          rgb = mix(rgb, vec3(0.78 + 0.2 * h3(floor(fc.x / 2.0), li, S + 97.0)), m * 0.92);
        }
      }
    }
  }

  // ── la banda de cabeza y el desgarro también ensucian: sin color y con nieve
  float nieve = h3(floor(fc.x / 2.0), li, S + 300.0);
  float yb = dot(rgb, LUMA);
  rgb = mix(rgb, vec3(yb), hb * 0.6);
  rgb = mix(rgb, vec3(nieve * 0.8), hb * 0.3);
  rgb = mix(rgb, vec3(yb), desgarro * 0.75);
  // la barra de tracking no es nieve de televisión: son rayas blancas horizontales de largo variable sobre las
  // líneas corridas, con la imagen apagada debajo
  float largo = 4.0 + 46.0 * h3(li, S, 41.0);
  float rr = h3(floor((fc.x + 997.0 * h3(li, S, 43.0)) / largo), li, S + 47.0);
  float raya = smoothstep(0.6, 0.68, rr) * ruidoDesgarro * 1.6;
  rgb *= 1.0 - 0.4 * ruidoDesgarro;
  rgb = mix(rgb, vec3(nieve), 0.18 * ruidoDesgarro);
  rgb = mix(rgb, vec3(0.8 + 0.15 * nieve), clamp(raya, 0.0, 1.0));

  // ── recorte suave de blancos (la cinta no llega al blanco puro)
  vec3 c = max(rgb, 0.0);
  const float RODILLA = 0.80;
  const float TECHO = 0.95;
  vec3 sobre = RODILLA + (TECHO - RODILLA) * (1.0 - exp(-(c - RODILLA) / (TECHO - RODILLA)));
  c = mix(c, sobre, step(RODILLA, c));
  // ── negros levantados (grises, un pelo azulados)
  c = vec3(0.058, 0.060, 0.068) + c * (1.0 - 0.06);

  color = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

export type Uniformes = {
  semilla: number;
  ganancia: number;
  desgarro: number;
  fase: number;
  barra: readonly [number, number];
  lectura: number;
  balance: readonly [number, number, number];
};

const suave = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** Recorrido de la barra de tracking si la cinta no pide otro: sube desde abajo del cuadro y sale por arriba. */
export const BARRA: readonly [number, number] = [1.15, -0.2];

/** Valores del paso VHS en `t` (segundos de guion). Desde el congelado de la pila todo queda como en ese cuadro. */
export const uniformesCinta = (tIn: number, ganancia: number, cfg: ConfigCinta): Uniformes => {
  const { desgarro: DESGARRO, lecturas: LECTURAS, vuelveLuz } = cfg;
  const t = Math.min(tIn, cfg.congelado);
  const semilla = Math.round(t * 30); // ruido a ritmo de cinta (30 fps)
  // desgarro: entra de golpe (2 cuadros), se sostiene y suelta en ~5 cuadros
  let desgarro = 0;
  let fase = 0;
  if (t >= DESGARRO.inicio && t < DESGARRO.fin) {
    fase = (t - DESGARRO.inicio) / (DESGARRO.fin - DESGARRO.inicio);
    desgarro = Math.min(1, fase / 0.1) * Math.min(1, (1 - fase) / 0.28);
  }
  let lectura = 0;
  for (const l of LECTURAS) lectura = Math.max(lectura, suave(l.desde - 0.3, l.desde, t) * (1 - suave(l.hasta, l.hasta + 0.3, t)));
  // balance de blancos: deriva lenta; tras el desgarro (la cámara volvió a grabar) mide distinto; al volver la luz
  // (vuelveLuz) llega azulado y se acomoda en ~1 s
  let r = 1 + 0.018 * Math.sin(t * 0.21 + 0.7) + 0.008 * Math.sin(t * 0.57 + 2.1);
  let b = 1 - 0.016 * Math.sin(t * 0.17 + 1.9) - 0.007 * Math.sin(t * 0.49);
  if (t >= DESGARRO.fin) {
    r -= 0.012;
    b += 0.02;
  }
  if (t >= vuelveLuz) {
    const k = Math.exp(-(t - vuelveLuz) / 0.45);
    r -= 0.04 * k;
    b += 0.06 * k;
  }
  return { semilla, ganancia, desgarro, fase, barra: DESGARRO.barra ?? BARRA, lectura, balance: [r, 1, b] };
};

export type Motor = { pintar: (fuente: TexImageSource, u: Uniformes) => void; desechar: () => void };

export const crearMotor = (lienzo: HTMLCanvasElement, srcW: number, srcH: number): Motor => {
  const gl = lienzo.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) throw new Error('Paso VHS: no hay WebGL2');
  const sh = (tipo: number, src: string) => {
    const s = gl.createShader(tipo);
    if (!s) throw new Error('Paso VHS: createShader');
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`Paso VHS: ${gl.getShaderInfoLog(s) ?? 'shader'}`);
    return s;
  };
  const prog = gl.createProgram();
  if (!prog) throw new Error('Paso VHS: createProgram');
  const vs = sh(gl.VERTEX_SHADER, VERT);
  const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`Paso VHS: ${gl.getProgramInfoLog(prog) ?? 'link'}`);
  const vao = gl.createVertexArray();
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const loc = {
    tSrc: U('tSrc'),
    srcRes: U('srcRes'),
    outRes: U('outRes'),
    semilla: U('semilla'),
    ganancia: U('ganancia'),
    desgarro: U('desgarro'),
    fase: U('fase'),
    barra: U('barra'),
    lectura: U('lectura'),
    balance: U('balance'),
  };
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
      gl.uniform1f(loc.desgarro, u.desgarro);
      gl.uniform1f(loc.fase, u.fase);
      gl.uniform2f(loc.barra, u.barra[0], u.barra[1]);
      gl.uniform1f(loc.lectura, u.lectura);
      gl.uniform3f(loc.balance, u.balance[0], u.balance[1], u.balance[2]);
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
