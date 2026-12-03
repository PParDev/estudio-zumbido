// Materiales propios (ShaderMaterial), base: src/liminal/cliente-detras/escena/materiales.ts.
//   adentro:  luz plana de las lámparas cercanas (Σ color·I · Lambert / (d² + ε) + rebote), sin sombras; lo lejano
//             del tubo se apaga (polvo)
//   afuera:   sol direccional (sin sombras proyectadas) + cielo hemisférico; bruma por distancia que se aclara
//             hacia el sol
// `uExt` (0/1) cambia de uno a otro cuando se abre la trampilla del techo.
import * as THREE from 'three';
import { N_LUCES } from './luz';
import { CARRETERA, SOL, TURBINAS } from '../medidas';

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

const COMUN = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
varying vec3 vColor;
uniform sampler2D uLamps;
uniform float uExt, uDensInt, uDensExt;
uniform vec3 uCam, uSol, uSolCol, uCielo, uSuelo, uHaze;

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
    float d2 = dot(d, d);
    vec3 L = d * inversesqrt(d2);
    dir += c.rgb * max(dot(n, L), 0.0) / (d2 + 0.25);
    reb += c.rgb / (d2 + 2.0);
  }
  vec3 l = dir + reb * 0.3;
  float sol = max(dot(n, uSol), 0.0);
  vec3 hemi = mix(uSuelo, uCielo, n.y * 0.5 + 0.5);
  return l + uExt * (uSolCol * sol + hemi);
}

vec3 bruma(vec3 dir) {
  float s = max(dot(dir, uSol), 0.0);
  return uHaze * (1.0 + 0.9 * pow(s, 5.0));
}

vec3 niebla(vec3 col, vec3 p) {
  vec3 dv = p - uCam;
  float d = length(dv);
  vec3 adentro = col * exp(-d * uDensInt);
  vec3 afuera = mix(col, bruma(dv / max(d, 1e-3)), 1.0 - exp(-d * uDensExt));
  return mix(adentro, afuera, uExt);
}
`;

const FRAG = {
  // Superficies. Patrón: 0 liso, 1 pared de la torre, 2 rejilla, 3 chapa antiderrapante, 4 instancias,
  // 6 concreto, 7 fibra de vidrio, 8 pintura de máquina con aceite, 9 tela/guante.
  BASE: /* glsl */ `
uniform vec3 uColor;
uniform int uPatron;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 a = uColor;
  if (uPatron == 1) {
    // pintura gris muy clara, sucia; costuras de soldadura cada ~3 m; marcas de botas y grasa sobre las plataformas
    float ang = atan(vW.z, vW.x);
    vec2 q = vec2(ang * 2.0, vW.y);
    a *= 0.88 + 0.12 * vnoise(q * vec2(3.0, 0.8)) - 0.05 * vnoise(q * vec2(20.0, 1.5));
    float costura = 1.0 - smoothstep(0.0, 0.035, (0.5 - abs(fract(vW.y / 3.05) - 0.5)) * 3.05);
    a *= 1.0 - 0.18 * costura;
    float sobre = fract(vW.y / 20.0) * 20.0;
    float marcas = (1.0 - smoothstep(0.0, 1.3, sobre)) * smoothstep(0.45, 0.8, vnoise(q * vec2(9.0, 6.0)));
    a *= 1.0 - 0.35 * marcas * step(1.0, vW.y);
  } else if (uPatron == 2) {
    // rejilla: barras cada 3 cm; se promedia a lo lejos (sin moiré)
    vec2 q = vW.xz / vec2(0.03, 0.1);
    vec2 fw = fwidth(q);
    vec2 g = abs(fract(q) - 0.5);
    float hueco = smoothstep(0.32, 0.28, g.x) * smoothstep(0.42, 0.38, g.y);
    float k = clamp(1.0 - max(fw.x, fw.y) * 1.2, 0.0, 1.0);
    a *= mix(0.7, 1.0 - 0.75 * hueco, k);
    a *= 0.9 + 0.1 * vnoise(vW.xz * 3.0);
  } else if (uPatron == 3) {
    vec2 q = vec2(vW.x + vW.z, vW.x - vW.z) / 0.035;
    vec2 g = abs(fract(q) - 0.5);
    float rombo = smoothstep(0.2, 0.1, abs(g.x - g.y));
    float k = clamp(1.0 - length(fwidth(q)) * 0.8, 0.0, 1.0);
    a *= mix(0.95, 0.9 + 0.12 * rombo, k) * (0.88 + 0.12 * vnoise(vW.xz * 5.0));
  } else if (uPatron == 4) {
    a = vColor;
  } else if (uPatron == 6) {
    a *= 0.8 + 0.2 * vnoise(vW.xz * 2.5) + 0.06 * (hash(floor(vW.xz * 60.0)) - 0.5);
  } else if (uPatron == 7) {
    vec2 q = vW.xy + vW.zz;
    a *= 0.93 + 0.07 * vnoise(q * 1.7);
    float junta = 1.0 - smoothstep(0.0, 0.02, (0.5 - abs(fract((vW.x + 0.3) / 1.5) - 0.5)) * 1.5);
    a *= 1.0 - 0.12 * junta;
  } else if (uPatron == 8) {
    float mancha = smoothstep(0.55, 0.8, vnoise(vW.xz * 2.2 + vW.yy * 1.3));
    a *= (0.85 + 0.15 * vnoise(vW.xy * 6.0 + vW.zz * 3.0)) * (1.0 - 0.45 * mancha);
  } else if (uPatron == 9) {
    // tela y guante: manchas suaves y desgaste, sin grano fino (no parpadea)
    vec2 q = vW.xy * 9.0 + vW.zz * 7.0;
    a *= 0.86 + 0.14 * vnoise(q) + 0.05 * (vnoise(q * 3.1) - 0.5);
  }
  gl_FragColor = vec4(niebla(a * luzEn(vW, n), vW), 1.0);
}`,
  // Paisaje: parcelas, surcos, caminos de terracería a cada turbina, carretera, sombras largas de las torres.
  CAMPO: /* glsl */ `
uniform vec2 uTurb[${TURBINAS.length + 1}];
uniform vec2 uRoadP, uRoadD;
float segDist(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
void main() {
  vec2 p = vW.xz;
  vec2 D = normalize(uRoadD);
  vec2 N = vec2(-D.y, D.x);
  vec2 q = vec2(dot(p - uRoadP, N), dot(p - uRoadP, D));
  float fila = floor(q.y / 150.0);
  float off = hash(vec2(fila, 3.1)) * 300.0;
  float ancho = 170.0 + 140.0 * hash(vec2(fila, 7.7));
  float col = floor((q.x + off) / ancho);
  vec2 cel = vec2(col, fila);
  float h = hash(cel);
  vec3 a;
  if (h < 0.3) a = vec3(0.095, 0.15, 0.045);
  else if (h < 0.5) a = vec3(0.06, 0.1, 0.035);
  else if (h < 0.72) a = vec3(0.3, 0.21, 0.09);
  else if (h < 0.88) a = vec3(0.42, 0.32, 0.13);
  else a = vec3(0.16, 0.11, 0.07);
  float dirS = hash(cel + 5.0) > 0.5 ? q.x : q.y;
  float fs = fwidth(dirS / 3.0);
  float surco = 0.5 + 0.5 * sin(dirS / 3.0 * 6.2831);
  a *= mix(1.0, 0.82 + 0.3 * surco, clamp(1.0 - fs * 2.0, 0.0, 1.0) * 0.6);
  a *= 0.82 + 0.36 * vnoise(p * 0.012 + cel * 3.1);
  vec2 fq = vec2(fract((q.x + off) / ancho) * ancho, fract(q.y / 150.0) * 150.0);
  float borde = min(min(fq.x, ancho - fq.x), min(fq.y, 150.0 - fq.y));
  a = mix(a, a * 0.55 + vec3(0.02, 0.03, 0.01), 1.0 - smoothstep(1.2, 1.2 + max(fwidth(borde), 0.4), borde));
  // caminos de terracería y plataformas de grava de cada turbina
  float dmin = 1e9;
  float sombra = 0.0;
  vec2 sd = -normalize(uSol.xz);
  float largo = 101.0 / tan(asin(uSol.y));
  for (int i = 0; i < ${TURBINAS.length + 1}; i++) {
    vec2 t = uTurb[i];
    float ty = dot(t - uRoadP, D);
    dmin = min(dmin, segDist(p, t, uRoadP + D * ty));
    dmin = min(dmin, length(p - t) - 16.0);
    float ds = segDist(p, t, t + sd * largo);
    sombra = max(sombra, 1.0 - smoothstep(1.6, 2.6 + max(fwidth(ds), 0.0), ds));
  }
  a = mix(a, vec3(0.36, 0.29, 0.2), 1.0 - smoothstep(2.6, 2.6 + max(fwidth(dmin), 0.5), dmin));
  float dr = abs(q.x);
  a = mix(a, vec3(0.045, 0.045, 0.05), 1.0 - smoothstep(4.0, 4.0 + max(fwidth(dr), 0.3), dr));
  vec3 L = luzEn(vW, vec3(0.0, 1.0, 0.0));
  L -= uExt * uSolCol * uSol.y * sombra * 0.85;
  gl_FragColor = vec4(niebla(a * L, vW), 1.0);
}`,
  // Emisor: difusor de lámpara, puerta quemada de luz, línea de luz de la trampilla.
  EMISOR: /* glsl */ `
uniform vec3 uColor;
uniform float uEmis;
void main() { gl_FragColor = vec4(niebla(uColor * uEmis, vW), 1.0); }`,
  // Cielo de la tarde: degradado azul → ámbar, resplandor y disco del sol (se quema), nubes bajas lejanas.
  CIELO: /* glsl */ `
void main() {
  vec3 d = normalize(vW - uCam);
  float h = d.y;
  float s = max(dot(d, uSol), 0.0);
  vec3 zen = vec3(0.09, 0.2, 0.52);
  vec3 hor = vec3(0.86, 0.6, 0.38);
  vec3 c = mix(hor, zen, pow(clamp(h, 0.0, 1.0), 0.42));
  c += vec3(1.0, 0.6, 0.3) * pow(s, 8.0) * 0.9 + vec3(1.0, 0.78, 0.5) * pow(s, 90.0) * 3.0;
  c += vec3(40.0, 34.0, 26.0) * smoothstep(0.99955, 0.99975, s);
  vec2 az = d.xz / max(length(d.xz), 1e-3);
  float banda = smoothstep(0.008, 0.03, h) * (1.0 - smoothstep(0.05, 0.12, h));
  float nube = smoothstep(0.58, 0.78, vnoise(az * 7.0 + vec2(h * 25.0, 0.0)) * 0.65 + vnoise(az * 23.0 + vec2(0.0, h * 80.0)) * 0.35);
  vec3 nc = mix(vec3(0.85, 0.68, 0.55), vec3(1.6, 1.05, 0.6), pow(s, 5.0));
  c = mix(c, nc, banda * nube * 0.85);
  c = mix(c, bruma(d), smoothstep(0.004, -0.01, h));
  gl_FragColor = vec4(c, 1.0);
}`,
  // La única señal roja: la luz de obstáculo (cruza el umbral del resplandor de la lente).
  LED: /* glsl */ `
uniform vec3 uColor;
uniform float uEmis;
void main() { gl_FragColor = vec4(uColor * uEmis, 1.0); }`,
  // Letrero de pictograma genérico (rayo): textura + luz, sin niebla especial.
  LETRERO: /* glsl */ `
uniform sampler2D map;
void main() {
  vec3 n = normalize(vN);
  vec3 a = texture2D(map, vUv).rgb;
  gl_FragColor = vec4(niebla(a * luzEn(vW, n), vW), 1.0);
}`,
};

export type Comunes = Record<string, THREE.IUniform>;

export const crearComunes = (lamps: THREE.DataTexture): Comunes => ({
  uLamps: { value: lamps },
  uExt: { value: 0 },
  uDensInt: { value: 0.012 },
  uDensExt: { value: 1 / 2600 },
  uCam: { value: new THREE.Vector3() },
  uSol: { value: new THREE.Vector3(...SOL) },
  uSolCol: { value: new THREE.Vector3(2.7, 2.05, 1.4) },
  uCielo: { value: new THREE.Vector3(0.36, 0.46, 0.66) },
  uSuelo: { value: new THREE.Vector3(0.22, 0.19, 0.14) },
  uHaze: { value: new THREE.Vector3(0.78, 0.66, 0.55) },
});

export type Tipo = keyof typeof FRAG;

export const material = (tipo: Tipo, comunes: Comunes, propios: Record<string, THREE.IUniform> = {}, extra: Partial<THREE.ShaderMaterialParameters> = {}) =>
  new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: COMUN + FRAG[tipo], uniforms: { ...comunes, ...propios }, ...extra });

export const base = (comunes: Comunes, hex: string, patron = 0, extra: Partial<THREE.ShaderMaterialParameters> = {}) =>
  material('BASE', comunes, { uColor: { value: lin(hex) }, uPatron: { value: patron } }, extra);

export const emisor = (comunes: Comunes, hex: string, emis: number) => material('EMISOR', comunes, { uColor: { value: lin(hex) }, uEmis: { value: emis } });

export const campo = (comunes: Comunes) =>
  material('CAMPO', comunes, {
    uTurb: { value: [...TURBINAS, [0, 0] as [number, number]].map(([x, z]) => new THREE.Vector2(x, z)) },
    uRoadP: { value: new THREE.Vector2(...CARRETERA.p) },
    uRoadD: { value: new THREE.Vector2(...CARRETERA.d) },
  });
