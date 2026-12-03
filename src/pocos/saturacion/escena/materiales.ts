// Materiales propios (ShaderMaterial), copia adaptada de src/pocos/aerogenerador/escena/materiales.ts.
//   adentro (uAgua 0): lámparas cercanas (Lambert / (d² + ε) + rebote), sin sombras.
//   en el mar (uAgua 1): cono de la lámpara del casco con absorción del agua (los rojos se pierden), luces de la campana,
//   y dispersión del haz integrada a lo largo de la mirada (volumen visible).
import * as THREE from 'three';
import { N_LUCES } from './luz';
import { CAMPANA_MAR, ESCLUSA, OJO_BUEY, R_ESCOTILLA, VENTANA } from '../medidas';

export const lin = (hex: string) => new THREE.Color(hex);

const VERT = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
varying vec3 vColor;
void main() {
  vec4 p = vec4(position, 1.0);
  vec3 nn = normal;
#ifdef USE_INSTANCING
  p = instanceMatrix * p;
  nn = mat3(instanceMatrix) * nn;
#endif
  vColor = vec3(1.0);
#ifdef USE_INSTANCING_COLOR
  vColor = instanceColor;
#endif
  vec4 w = modelMatrix * p;
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * nn);
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

/** Luz del casco y agua (también lo usan las partículas). */
export const GLSL_AGUA = /* glsl */ `
uniform float uAgua, uLampI, uT;
uniform vec3 uCam, uLampP, uLampD;
const vec3 ABS = vec3(0.25, 0.11, 0.082);
vec3 casco(vec3 p) {
  vec3 d = p - uLampP;
  float l = length(d);
  float c = dot(d / max(l, 1e-3), uLampD);
  float cono = smoothstep(0.83, 0.968, c) + 0.05 * smoothstep(0.2, 0.9, c);
  return vec3(1.0, 0.97, 0.9) * uLampI * cono / (0.8 + 0.36 * l * l) * exp(-ABS * l);
}
`;

const f3 = (v: number[]) => `vec3(${v.map((x) => x.toFixed(4)).join(', ')})`;
const f2 = (v: number[]) => `vec2(${v.map((x) => x.toFixed(4)).join(', ')})`;

const COMUN = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
varying vec3 vColor;
uniform sampler2D uLamps;
${GLSL_AGUA}

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

vec3 luzEn(vec3 p, vec3 n) {
  vec3 dir = vec3(0.0);
  vec3 reb = vec3(0.0);
  for (int i = 0; i < ${N_LUCES}; i++) {
    float u = (float(i) + 0.5) / ${N_LUCES}.0;
    vec4 c = texture2D(uLamps, vec2(u, 0.25));
    vec3 lp = texture2D(uLamps, vec2(u, 0.75)).xyz;
    vec3 d = lp - p;
    float d2 = max(dot(d, d), 1e-5);
    vec3 L = d * inversesqrt(d2);
    vec3 ext = mix(vec3(1.0), exp(-ABS * sqrt(d2) * 0.3), uAgua);
    dir += c.rgb * max(dot(n, L), 0.0) / (d2 + 0.25) * ext;
    reb += c.rgb / (d2 + 2.0) * ext;
  }
  vec3 l = dir + reb * mix(0.42, 0.15, uAgua);
  if (uAgua > 0.5) {
    vec3 L = normalize(uLampP - p);
    float nl = max(dot(n, L), 0.0);
    l += casco(p) * (nl * 0.9 + 0.1) * 3.2;
    l += vec3(0.0012, 0.004, 0.006) * (0.5 + 0.5 * n.y);
  }
  return l;
}

// resplandor lejano de la campana en el agua
vec3 resplandor(vec3 rd) {
  vec3 b = ${f3(CAMPANA_MAR)} - uCam;
  float l = length(b);
  float c = max(dot(rd, b / l), 0.0);
  return (vec3(0.06, 0.062, 0.04) * pow(c, 14.0) + vec3(0.005, 0.011, 0.012) * pow(c, 2.5)) * exp(-l * 0.1) + vec3(0.0006, 0.0022, 0.0034);
}

vec3 agua(vec3 col, vec3 p) {
  vec3 dv = p - uCam;
  float d = length(dv);
  vec3 rd = dv / max(d, 1e-3);
  vec3 c = col * exp(-ABS * d * 0.8);
  float L = min(d, 9.0);
  vec3 sc = vec3(0.0);
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  for (int i = 0; i < 12; i++) {
    float k = (float(i) + j) / 12.0;
    float s = L * k * k;
    float ds = L * 2.0 * k / 12.0;
    vec3 x = uCam + rd * s;
    float tur = 0.3 + 2.1 * vnoise(x.xz * 1.3 + vec2(uT * 0.05, x.y * 0.9)) * vnoise(x.xy * 2.1 - vec2(uT * 0.04, 0.0));
    sc += casco(x) * exp(-ABS * s) * tur * ds;
  }
  c += sc * vec3(0.017, 0.030, 0.037);
  c += resplandor(rd) * (1.0 - exp(-d * 0.16));
  return c;
}

vec3 niebla(vec3 col, vec3 p) {
  if (uAgua > 0.5) return agua(col, p);
  return col * exp(-length(p - uCam) * 0.02);
}

// burbujas en celdas que suben (aro claro)
float burb(vec2 q, float s) {
  vec2 id = floor(q), f = fract(q);
  float r = 0.08 + 0.22 * hash(id + s);
  vec2 ce = vec2(0.5) + (vec2(hash(id + s + 1.7), hash(id + s + 3.1)) - 0.5) * (0.9 - 2.0 * r);
  float d = length(f - ce) / r;
  return (1.0 - smoothstep(0.8, 1.0, d)) * (0.2 + 0.8 * smoothstep(0.3, 0.9, d)) * step(0.45, hash(id + s + 7.0));
}
`;

const FRAG = {
  // Patrón: 0 liso, 1 pared pintada del tubo/campana (con huecos), 2 rejilla, 4 instancias, 5 acero oxidado con algas,
  // 6 lodo, 8 pintura sucia, 9 tela/guante, 10 manguera, 11 colchón y cobija, 12 manga con costuras.
  BASE: /* glsl */ `
uniform vec3 uColor;
uniform int uPatron;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 a = uColor;
  if (uPatron == 1) {
    if (vW.x > 0.6 && vW.z > -2.9 && length(vW.yz - ${f2([ESCLUSA.y, ESCLUSA.z])}) < ${(ESCLUSA.r - 0.01).toFixed(3)}) discard;
    if (vW.x < -0.6 && vW.z > -2.9 && length(vW.yz - ${f2([OJO_BUEY.y, OJO_BUEY.z])}) < ${OJO_BUEY.r.toFixed(3)}) discard;
    if (vW.z < -2.9 && vW.z > -4.95 && length(vW.xy) < ${(R_ESCOTILLA - 0.01).toFixed(3)}) discard;
    if (vW.z < -5.3 && length(vW.xy - ${f2([0, VENTANA.y])}) < ${VENTANA.r.toFixed(3)}) discard;
    float ang = atan(vW.y, vW.x);
    vec2 q = vec2(ang * 1.1, vW.z * 1.0 + vW.y * 0.3);
    if (vW.z < -4.05) q = vec2((vW.x + vW.z) * 1.1, vW.y);
    else if (abs(n.z) > 0.9) q = vW.xy * 1.1 + 5.0;
    a *= 0.9 + 0.12 * vnoise(q * vec2(3.0, 2.0)) - 0.08 * vnoise(q * vec2(18.0, 5.0));
    // costuras de soldadura, óxido leve y golpes en la pintura
    float costura = 1.0 - smoothstep(0.0, 0.02, abs(fract(vW.z / 1.2 + 0.5) - 0.5) * 1.2);
    a *= 1.0 - 0.25 * costura;
    float oxido = smoothstep(0.62, 0.85, vnoise(q * vec2(6.0, 4.0) + 3.0)) * smoothstep(0.4, 0.8, vnoise(q * 14.0));
    a = mix(a, vec3(0.20, 0.10, 0.045), oxido * 0.35);
    float golpe = smoothstep(0.78, 0.83, vnoise(q * vec2(22.0, 17.0)));
    a = mix(a, vec3(0.22, 0.23, 0.23), golpe * 0.12);
    a *= 0.72 + 0.28 * smoothstep(-0.95, -0.2, vW.y);
  } else if (uPatron == 2) {
    vec2 q = vW.xz / vec2(0.03, 0.1);
    vec2 fw = fwidth(q);
    vec2 g = abs(fract(q) - 0.5);
    float hueco = smoothstep(0.32, 0.28, g.x) * smoothstep(0.42, 0.38, g.y);
    float k = clamp(1.0 - max(fw.x, fw.y) * 1.2, 0.0, 1.0);
    a *= mix(0.6, 1.0 - 0.8 * hueco, k) * (0.9 + 0.1 * vnoise(vW.xz * 3.0));
  } else if (uPatron == 4) {
    a = vColor;
  } else if (uPatron == 5) {
    vec2 q = vW.xy * 2.2 + vW.zz * 1.7;
    float ox = vnoise(q * 1.5) * 0.6 + vnoise(q * 6.0) * 0.4;
    a = mix(a, vec3(0.23, 0.11, 0.05), smoothstep(0.42, 0.7, ox));
    float alga = smoothstep(0.5, 0.72, vnoise(q * 2.4 + 9.0) * 0.7 + vnoise(q * 9.0) * 0.3 + n.y * 0.15);
    a = mix(a, vec3(0.10, 0.15, 0.07), alga * 0.85);
    a *= 0.72 + 0.5 * vnoise(q * 18.0);
  } else if (uPatron == 6) {
    float r = vnoise(vW.xz * 0.8) * 2.2;
    float fase = vW.x * 9.0 + vW.z * 26.0 + r * 5.0;
    a *= 0.78 + 0.16 * sin(fase) + 0.3 * vnoise(vW.xz * 3.0) - 0.12 * vnoise(vW.xz * 26.0);
    n = normalize(n + vec3(0.12, 0.0, 0.35) * cos(fase) * 0.8);
  } else if (uPatron == 8) {
    float mancha = smoothstep(0.55, 0.8, vnoise(vW.xz * 2.2 + vW.yy * 1.3));
    a *= (0.85 + 0.15 * vnoise(vW.xy * 6.0 + vW.zz * 3.0)) * (1.0 - 0.4 * mancha);
  } else if (uPatron == 9) {
    vec2 q = vUv * 9.0;
    a *= 0.84 + 0.18 * vnoise(q) + 0.1 * (vnoise(q * 3.1) - 0.5);
  } else if (uPatron == 10) {
    float s = fract(vUv.x * 60.0 + vUv.y);
    float dos = smoothstep(0.46, 0.5, s) - smoothstep(0.94, 0.98, s);
    a = mix(vec3(0.62, 0.43, 0.03), vec3(0.018), dos);
  } else if (uPatron == 11) {
    float p = vnoise(vW.xz * vec2(9.0, 5.0)) + 0.5 * vnoise(vW.xz * 19.0 + vW.yy * 11.0);
    a *= 0.7 + 0.38 * p;
  } else if (uPatron == 12) {
    float c = abs(fract(vUv.x * 2.0 + 0.25) - 0.5);
    a *= 0.82 + 0.2 * vnoise(vUv * vec2(8.0, 14.0)) - 0.1 * vnoise(vUv * vec2(4.0, 30.0));
    a = mix(vec3(0.012), a, smoothstep(0.02, 0.035, c));
  }
  gl_FragColor = vec4(niebla(a * luzEn(vW, n), vW), 1.0);
}`,
  EMISOR: /* glsl */ `
uniform vec3 uColor;
uniform float uEmis;
void main() { gl_FragColor = vec4(niebla(uColor * uEmis, vW), 1.0); }`,
  // El negro del mar: solo el haz y el resplandor de la campana.
  FONDO: /* glsl */ `
void main() { gl_FragColor = vec4(agua(vec3(0.0), vW), 1.0); }`,
  // Lo que se ve por la ventana mientras baja la campana.
  VENTANA: /* glsl */ `
uniform vec3 uMar;
void main() {
  vec2 p = vW.xy;
  float alto = smoothstep(-0.5, 0.9, p.y);
  vec3 c = uMar * (0.55 + 0.9 * alto);
  float rayo = vnoise(vec2(p.x * 5.0 + p.y * 1.4 + uT * 0.25, uT * 0.3));
  c *= 0.8 + 0.5 * rayo * alto;
  float b = burb(p * 7.0 - vec2(0.12 * sin(uT * 2.0), uT * 5.0), 1.0) + burb(p * 13.0 - vec2(0.0, uT * 7.5), 5.0) * 0.8 + burb(p * 24.0 - vec2(0.0, uT * 10.0), 9.0) * 0.6;
  b *= step(35.0, uT);
  c += b * (uMar * 0.9 + vec3(0.02, 0.028, 0.032));
  gl_FragColor = vec4(c, 1.0);
}`,
  // Agua negra a ras del hueco del piso: ondas, reflejo cálido.
  SUPERFICIE: /* glsl */ `
uniform float uToca;
float alt(vec2 p) {
  float h = 0.5 * sin(p.x * 17.0 + uT * 1.9) + 0.5 * sin(p.y * 21.0 - uT * 1.5 + p.x * 8.0) + 0.35 * sin((p.x - p.y) * 33.0 + uT * 2.7);
  float dt = uT - uToca;
  if (dt > 0.0) {
    float r = length(p - vec2(0.05, -5.0));
    h += 3.4 * sin(r * 70.0 - dt * 16.0) * exp(-r * 5.0) * smoothstep(0.0, 0.1, dt * 0.45 - r * 0.6) * exp(-dt * 0.75);
  }
  return h * 0.0035;
}
void main() {
  vec2 p = vW.xz;
  float e = 0.004;
  vec3 n = normalize(vec3(alt(p - vec2(e, 0.0)) - alt(p + vec2(e, 0.0)), 2.0 * e, alt(p - vec2(0.0, e)) - alt(p + vec2(0.0, e))));
  vec3 v = normalize(uCam - vW);
  vec3 r = reflect(-v, n);
  float fr = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 4.0);
  vec3 L1 = normalize(vec3(0.1, 0.92, -4.9) - vW);
  vec3 L2 = normalize(vec3(0.62, 0.45, -4.55) - vW);
  vec3 env = vec3(0.55, 0.44, 0.31) * (0.25 + 0.75 * smoothstep(-0.2, 0.9, r.y)) * (0.7 + 0.6 * vnoise(r.xz * 5.0));
  vec3 c = vec3(0.0012, 0.0075, 0.0105) + env * fr * 0.5;
  c += vec3(1.0, 0.8, 0.5) * (pow(max(dot(r, L1), 0.0), 90.0) * 1.6 + pow(max(dot(r, L2), 0.0), 60.0) * 0.8);
  gl_FragColor = vec4(c, 1.0);
}`,
  // Halo aditivo de las lámparas de la campana y de la medusa.
  HALO: /* glsl */ `
uniform vec3 uColor;
uniform float uEmis, uExt;
void main() {
  float r = length(vUv - 0.5) * 2.0;
  float k = pow(max(1.0 - r, 0.0), 3.0) + 0.9 * exp(-r * r * 60.0);
  gl_FragColor = vec4(uColor * uEmis * k * exp(-length(vW - uCam) * uExt), 1.0);
}`,
  BURBUJA: /* glsl */ `
void main() {
  vec3 v = normalize(uCam - vW);
  float f = 1.0 - abs(dot(normalize(vN), v));
  float esp = pow(max(dot(normalize(vN), normalize(uLampP - vW + vec3(0.0, 0.4, 0.0))), 0.0), 18.0);
  vec3 l = casco(vW) * 2.4 + texture2D(uLamps, vec2(0.0625, 0.25)).rgb * 0.02;
  float cerca = smoothstep(0.18, 0.4, length(uCam - vW));
  gl_FragColor = vec4(l * vec3(0.8, 1.0, 1.0) * (0.06 + 0.75 * pow(f, 2.2) + 1.2 * esp) * exp(-ABS * length(vW - uCam)) * cerca, 1.0);
}`,
  VAPOR: /* glsl */ `
uniform vec3 uColor;
void main() {
  float f = abs(dot(normalize(vN), normalize(uCam - vW)));
  gl_FragColor = vec4(uColor * (casco(vW) + 0.004) * pow(f, 2.0) * vColor, 1.0);
}`,
};

export type Comunes = Record<string, THREE.IUniform>;

export const crearComunes = (lamps: THREE.DataTexture): Comunes => ({
  uLamps: { value: lamps },
  uAgua: { value: 0 },
  uLampI: { value: 0 },
  uT: { value: 0 },
  uCam: { value: new THREE.Vector3() },
  uLampP: { value: new THREE.Vector3() },
  uLampD: { value: new THREE.Vector3(0, 0, -1) },
});

export type Tipo = keyof typeof FRAG;

export const material = (tipo: Tipo, comunes: Comunes, propios: Record<string, THREE.IUniform> = {}, extra: Partial<THREE.ShaderMaterialParameters> = {}) =>
  new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: COMUN + FRAG[tipo], uniforms: { ...comunes, ...propios }, ...extra });

export const base = (comunes: Comunes, hex: string, patron = 0, extra: Partial<THREE.ShaderMaterialParameters> = {}) =>
  material('BASE', comunes, { uColor: { value: lin(hex) }, uPatron: { value: patron } }, extra);

export const emisor = (comunes: Comunes, hex: string, emis: number) => material('EMISOR', comunes, { uColor: { value: lin(hex) }, uEmis: { value: emis } });

export const ADITIVO: Partial<THREE.ShaderMaterialParameters> = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

export const halo = (comunes: Comunes, hex: string, emis: number, ext: number) =>
  material('HALO', comunes, { uColor: { value: lin(hex) }, uEmis: { value: emis }, uExt: { value: ext } }, { ...ADITIVO, side: THREE.DoubleSide });
