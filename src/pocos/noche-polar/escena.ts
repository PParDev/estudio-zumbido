// Noche polar: ambiente propio (vestíbulo cálido / afuera negro con lámpara roja, estrellas y aurora), el vestíbulo,
// la base sobre pilotes, las luces rojas lejanas, la nieve, el vaho y los mitones.
import * as THREE from 'three';
import type { Lugar } from '../_base/Video';
import { ADITIVO, crearMateriales, type Ambiente, type Comunes } from '../_base/materiales';
import { construirBrazos } from '../_base/brazos';
import { construirTronco } from '../_base/tronco';
import { nube } from '../_base/piezas/agua';
import type { Lampara } from '../_base/luz';
import { suave } from '../_base/tiempos';
import { almacen, barra, caja, elipsoide, mulberry, type V3 } from '../_base/util';
import { E } from './tiempos';
import { LARGO_MANIJA, PISO, PIVOTE_MANIJA, PUERTA_Z, anguloManija, anguloPuerta, aurora, camara, estrellas, hielo, lampara, manos } from './camara';

export const N_LUCES = 8;

// ── Ambiente polar ───────────────────────────────────────────────────────────────────────────────────────────────────
const LAMPARA_ROJA = /* glsl */ `
uniform float uFuera, uLampI, uAur, uEstr, uHielo;
uniform vec3 uLampP, uLampD, uVapAmb;
vec3 lampRoja(vec3 p) {
  vec3 d = p - uLampP;
  float l = length(d);
  float c = dot(d / max(l, 1e-3), uLampD);
  float cono = smoothstep(0.7, 0.97, c) * 0.8 + 0.06 * smoothstep(0.3, 0.9, c);
  return vec3(1.0, 0.06, 0.03) * uLampI * cono / (1.2 + 0.35 * l * l);
}
`;

const FUNCIONES = /* glsl */ `
vec3 atenua(float d) { return vec3(1.0); }
float rebote() { return 0.42; }
vec3 luzExtra(vec3 p, vec3 n) {
  if (uFuera < 0.5) return vec3(0.0);
  vec3 L = normalize(uLampP - p);
  float nl = max(dot(n, L), 0.0);
  vec3 cielo = vec3(0.0016, 0.0021, 0.0042) * (0.55 + 0.45 * n.y);
  vec3 aur = uAur * vec3(0.010, 0.060, 0.030) * (0.3 + 0.7 * max(n.y, 0.0));
  return lampRoja(p) * (nl * 0.9 + 0.1) * 1.1 + cielo + aur;
}
vec3 niebla(vec3 col, vec3 p) {
  float d = length(p - uCam);
  if (uFuera < 0.5) return col * exp(-d * 0.02);
  return mix(col, vec3(0.0012, 0.0016, 0.003) + uAur * vec3(0.001, 0.006, 0.003), 1.0 - exp(-d * 0.004));
}
// aurora: tres cortinas (líneas onduladas en capas de altura); borde de abajo brillante, rosa arriba
vec3 cortina(vec3 d, float z0, float k, float fase) {
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 14; i++) {
    float alt = float(i) / 13.0;
    float h = 1.0 + alt * 1.6;
    vec2 q = d.xz * (h / max(d.y, 0.02));
    float x = q.x;
    float zc = z0 + 0.9 * sin(x * 0.33 + uT * 0.06 + fase) + 0.35 * sin(x * 0.85 - uT * 0.11 + 1.3 + fase) + 0.12 * sin(x * 2.1 + uT * 0.21);
    float dist = q.y - zc;
    float banda = exp(-dist * dist * 14.0);
    float rayos = 0.45 + 0.55 * vnoise(vec2(x * 4.0 + uT * 0.22 + fase * 7.0, alt * 0.6));
    float perfil = exp(-alt * 2.4) * (0.35 + 0.65 * smoothstep(0.0, 0.12, alt + 0.05));
    vec3 col = mix(vec3(0.12, 1.0, 0.42), vec3(0.85, 0.22, 0.55), smoothstep(0.5, 1.0, alt));
    acc += col * banda * rayos * perfil;
  }
  return acc * k;
}
vec3 aurora(vec3 d) {
  if (d.y <= 0.01) return vec3(0.0);
  vec3 a = cortina(d, -1.25, 0.034, 0.0) + cortina(d, 0.7, 0.012, 2.1) + cortina(d, 3.6, 0.026, 4.3);
  return a * smoothstep(0.02, 0.2, d.y);
}
`;

const TIPOS = {
  /** Cielo: negro azul, estrellas y aurora (esfera por dentro que sigue a la cámara). */
  CIELO: /* glsl */ `
void main() {
  vec3 d = normalize(vW - uCam);
  float h = d.y;
  vec3 c = mix(vec3(0.0032, 0.0042, 0.0078), vec3(0.0005, 0.0007, 0.0016), smoothstep(0.0, 0.5, h));
  vec2 g = vec2(atan(d.z, d.x), asin(clamp(h, -1.0, 1.0))) * 70.0;
  vec2 id = floor(g);
  vec2 f = fract(g);
  float s = hash(id);
  vec2 ce = vec2(hash(id + 3.1), hash(id + 7.7)) * 0.6 + 0.2;
  float r = length(f - ce);
  float est = step(0.94, s) * (0.2 + 0.8 * pow((s - 0.94) / 0.06, 2.0)) * exp(-r * r * 70.0);
  c += vec3(0.8, 0.86, 1.0) * est * 0.09 * uEstr * smoothstep(0.0, 0.1, h);
  c += aurora(d) * uAur;
  c = mix(c, vec3(0.0012, 0.0016, 0.003) + uAur * vec3(0.001, 0.006, 0.003), smoothstep(0.03, -0.01, h));
  gl_FragColor = vec4(c, 1.0);
}`,
  /** Nieve del suelo: surcos de viento (sastrugi) que se ven con la lámpara; abajo, el hielo azul que se intuye. */
  NIEVE: /* glsl */ `
uniform vec3 uColor;
void main() {
  vec2 q = vW.xz;
  float w = vnoise(q * 0.3);
  float s = sin(q.x * 1.6 + q.y * 0.5 + 3.0 * w);
  vec3 n = normalize(vec3(0.22 * s, 1.0, 0.08 * s));
  vec3 a = uColor * (0.86 + 0.14 * vnoise(q * 2.2));
  vec3 col = a * luzEn(vW, n);
  float dc = length(vW.xz - uCam.xz);
  vec3 azul = vec3(0.004, 0.028, 0.10) * (1.0 - smoothstep(0.8, 8.0, dc)) * (0.7 + 0.3 * vnoise(q * 1.1 + 4.0));
  col = mix(col, azul + col * 0.35, uHielo);
  gl_FragColor = vec4(niebla(col, vW), 1.0);
}`,
  /** Vaho y vapor: lámpara roja, luz del lugar y lo de adentro. Necesita uColor y color por instancia. */
  VAPOR: /* glsl */ `
uniform vec3 uColor;
void main() {
  vec3 v = normalize(uCam - vW);
  float f = abs(dot(normalize(vN), v));
  vec3 l = lampRoja(vW) * 0.5 + uVapAmb + (1.0 - uFuera) * luzEn(vW, v) * 0.3;
  gl_FragColor = vec4(uColor * l * pow(f, 2.0) * vColor, 1.0);
}`,
};

const ambientePolar = (): Ambiente => ({
  cabeza: LAMPARA_ROJA,
  funciones: FUNCIONES,
  comunes: () => ({
    uFuera: { value: 0 },
    uLampI: { value: 0 },
    uAur: { value: 0 },
    uEstr: { value: 0 },
    uHielo: { value: 0 },
    uLampP: { value: new THREE.Vector3() },
    uLampD: { value: new THREE.Vector3(0, 0, -1) },
    uVapAmb: { value: new THREE.Vector3() },
  }),
  tipos: TIPOS,
});

const PATRONES = {
  /** paneles de pared con juntas */
  paneles: /* glsl */ `
    float s = abs(fract(vW.x * 0.7 + vW.z * 0.7) - 0.5);
    a *= (0.86 + 0.14 * smoothstep(0.0, 0.03, s)) * (0.92 + 0.08 * vnoise(vW.xy * 3.0 + vW.zz));`,
  /** escarcha en orillas */
  escarcha: /* glsl */ `
    a *= 0.75 + 0.35 * vnoise(vW.xy * 40.0 + vW.zz * 30.0) + 0.15 * vnoise(vW.xy * 9.0);`,
};

export const mats = crearMateriales({ nLuces: N_LUCES, ambiente: ambientePolar(), patrones: PATRONES });

// ── Nieve que vuela (puntos con su propio vértice) ───────────────────────────────────────────────────────────────────
const VERT_NIEVE = /* glsl */ `
uniform float uT;
uniform vec3 uCam;
${LAMPARA_ROJA}
attribute vec4 aDato;
varying vec3 vC;
void main() {
  float L = 9.0;
  vec3 p = position + vec3(uT * (4.5 + 3.0 * aDato.x), -uT * 0.35 * (0.5 + aDato.y) + 0.12 * sin(uT * 2.3 + aDato.z * 30.0), 0.5 * sin(uT * 0.7 + aDato.w * 20.0));
  p = mod(p - uCam + L * 0.5, L) - L * 0.5 + uCam;
  float l = length(p - uCam);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp((0.006 + 0.01 * aDato.z) * 1074.0 / max(-mv.z, 0.05), 1.0, 9.0);
  vC = uFuera * (lampRoja(p) * 6.0 + uAur * vec3(0.008, 0.045, 0.022) + vec3(0.002)) * smoothstep(0.25, 0.8, l) * (0.3 + 0.7 * aDato.w);
}`;
const FRAG_NIEVE = /* glsl */ `
varying vec3 vC;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float k = 1.0 - smoothstep(0.2, 1.0, r);
  if (k <= 0.0) discard;
  gl_FragColor = vec4(vC * k, 1.0);
}`;
const nieveVuela = (c: Comunes, n = 2600) => {
  const azar = mulberry(31);
  const geo = new THREE.BufferGeometry();
  const p = new Float32Array(n * 3);
  const d = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) p[i * 3 + k] = azar() * 9;
    for (let k = 0; k < 4; k++) d[i * 4 + k] = azar();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  geo.setAttribute('aDato', new THREE.BufferAttribute(d, 4));
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT_NIEVE, fragmentShader: FRAG_NIEVE, uniforms: { ...c }, ...ADITIVO });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return { malla: pts, mat };
};

// ── Luces ────────────────────────────────────────────────────────────────────────────────────────────────────────────
const F = PISO;
const ROJO = '#ff2a14';
const LUCES_BASE: V3[] = [
  [-24, 7.6, -6.2], [24, 7.6, -6.2], [-24, 7.6, 6.2], [24, 7.6, 6.2],
  [-16, 7.6, -6.2], [-8, 7.6, -6.2], [8, 7.6, -6.2], [16, 7.6, -6.2],
  [0, F + 2.45, -6.25],
  [-6, 2.7, -5.2], [6, 2.7, -5.2],
];
/** Edificios bajos y antenas lejanos (x, z, ancho, alto). */
const LEJANOS: Array<[number, number, number, number]> = [
  [-38, -175, 24, 7], [34, -250, 30, 9], [-120, -320, 40, 8], [95, -150, 14, 5], [180, -420, 50, 10], [-230, -260, 26, 6],
];
const ANTENAS: Array<[number, number, number]> = [
  [-62, -230, 28], [12, -300, 34], [140, -280, 22], [-170, -410, 30],
];

export const lamparas = (t: number): Lampara[] => {
  if (t < E.afuera)
    return [
      { p: [0, F + 2.4, -1.0], color: '#ffdcae', I: 1.1 },
      { p: [0, F + 2.4, -3.1], color: '#ffdcae', I: 1.1 },
      { p: [0, F + 2.4, -4.4], color: '#ffe6c4', I: 0.7 },
      { p: [-0.9, F + 1.4, -2.0], color: '#ffc890', I: 0.3 },
    ];
  return [
    { p: [0, F + 2.45, -7.2], color: ROJO, I: 1.2 },
    { p: [-6, 2.6, -5.3], color: ROJO, I: 0.8 },
    { p: [6, 2.6, -5.3], color: ROJO, I: 0.8 },
    { p: [-24, 7.6, -6.4], color: ROJO, I: 9 },
    { p: [24, 7.6, -6.4], color: ROJO, I: 9 },
  ];
};

// ── El lugar ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const adelante = (yaw: number, pitch: number): V3 => {
  const y = (yaw * Math.PI) / 180;
  const p = (pitch * Math.PI) / 180;
  return [-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)];
};

export const construirLugar = (c: Comunes): Lugar => {
  const { m, soltar } = almacen();
  const g = new THREE.Group();

  // cielo y suelo
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(80, 48, 32), m(mats.material('CIELO', c, {}, { side: THREE.BackSide, depthWrite: false, depthTest: false })));
  cielo.renderOrder = -10;
  cielo.frustumCulled = false;
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), m(mats.material('NIEVE', c, { uColor: { value: new THREE.Color('#e9eef6') } })));
  suelo.rotation.x = -Math.PI / 2;
  g.add(cielo, suelo);

  // ── Vestíbulo (adentro de la base) ──
  const pared = m(mats.base(c, '#ddd5c4', 'paneles'));
  const techo = m(mats.base(c, '#e8e4da'));
  const piso = m(mats.base(c, '#41464c', 'antiderrapante'));
  const metal = m(mats.base(c, '#a7aeb4'));
  const oscuro = m(mats.base(c, '#1c1e21'));
  const escarcha = m(mats.base(c, '#f2f6ff', 'escarcha'));
  const foco = m(mats.emisor(c, '#fff1d8', 2.2));
  caja(g, piso, -1.25, 1.25, F - 0.05, F, -6.0, 0.6);
  caja(g, techo, -1.25, 1.25, F + 2.5, F + 2.55, -6.0, 0.6);
  caja(g, pared, -1.3, -1.25, F, F + 2.5, -6.0, 0.6);
  caja(g, pared, 1.25, 1.3, F, F + 2.5, -6.0, 0.6);
  caja(g, pared, -1.25, 1.25, F, F + 2.5, 0.6, 0.65);
  caja(g, pared, -1.25, -0.55, F, F + 2.5, PUERTA_Z - 0.06, PUERTA_Z + 0.06);
  caja(g, pared, 0.55, 1.25, F, F + 2.5, PUERTA_Z - 0.06, PUERTA_Z + 0.06);
  caja(g, pared, -0.55, 0.55, F + 2.1, F + 2.5, PUERTA_Z - 0.06, PUERTA_Z + 0.06);
  // marco de la puerta con escarcha
  caja(g, metal, -0.6, -0.5, F, F + 2.15, PUERTA_Z + 0.05, PUERTA_Z + 0.1);
  caja(g, metal, 0.5, 0.6, F, F + 2.15, PUERTA_Z + 0.05, PUERTA_Z + 0.1);
  caja(g, metal, -0.6, 0.6, F + 2.05, F + 2.15, PUERTA_Z + 0.05, PUERTA_Z + 0.1);
  caja(g, escarcha, -0.6, -0.5, F, F + 2.15, PUERTA_Z + 0.1, PUERTA_Z + 0.115);
  caja(g, escarcha, 0.5, 0.6, F + 0.6, F + 2.15, PUERTA_Z + 0.1, PUERTA_Z + 0.115);
  caja(g, escarcha, -0.6, 0.6, F + 2.05, F + 2.15, PUERTA_Z + 0.1, PUERTA_Z + 0.115);
  for (const z of [-1.0, -3.1, -4.4]) caja(g, foco, -0.3, 0.3, F + 2.47, F + 2.5, z - 0.45, z + 0.45);
  // parkas colgadas a la izquierda
  const colores = ['#a8361f', '#c4541c', '#2f3d55', '#9a2f1c'];
  [-1.1, -1.85, -2.6, -3.35].forEach((z, i) => {
    const tela = m(mats.base(c, colores[i], 'tela'));
    barra(g, metal, [-1.25, F + 1.85, z], [-1.08, F + 1.9, z], 0.012);
    elipsoide(g, tela, [-1.12, F + 1.2, z], [0.1, 0.55, 0.3]);
    elipsoide(g, tela, [-1.13, F + 1.82, z], [0.08, 0.1, 0.17]);
    caja(g, m(mats.base(c, '#4a4038', 'tela')), -1.2, -1.04, F + 0.66, F + 0.7, z - 0.28, z + 0.28);
    barra(g, tela, [-1.08, F + 1.62, z - 0.27], [-1.04, F + 0.9, z - 0.3], 0.065);
    barra(g, tela, [-1.08, F + 1.62, z + 0.27], [-1.04, F + 0.9, z + 0.3], 0.065);
    barra(g, m(mats.base(c, '#2a2a2a')), [-1.04, F + 1.65, z], [-1.03, F + 0.75, z], 0.012);
  });
  // banca y botas a la derecha
  const madera = m(mats.base(c, '#7a6a55'));
  caja(g, madera, 0.8, 1.25, F + 0.42, F + 0.47, -3.9, -1.1);
  for (const z of [-3.8, -1.2]) caja(g, oscuro, 0.85, 1.2, F, F + 0.42, z - 0.03, z + 0.03);
  const bota = m(mats.base(c, '#2b2a28', 'tela'));
  [-1.5, -2.2, -3.0].forEach((z) => {
    elipsoide(g, bota, [1.0, F + 0.1, z], [0.08, 0.1, 0.16]);
    elipsoide(g, bota, [1.0, F + 0.1, z + 0.22], [0.08, 0.1, 0.16]);
  });
  caja(g, m(mats.base(c, '#5d6872')), 0.9, 1.25, F + 1.55, F + 1.58, -3.9, -1.1);
  // la puerta de congelador (bisagra a la izquierda) y su manija de palanca
  const puerta = new THREE.Group();
  puerta.position.set(-0.5, F, PUERTA_Z);
  caja(puerta, metal, 0, 1.0, 0, 2.05, -0.07, 0.07);
  caja(puerta, oscuro, 0.02, 0.98, 0.02, 2.03, 0.07, 0.075);
  caja(puerta, m(mats.base(c, '#c3c9cd')), 0.1, 0.9, 0.12, 1.95, 0.075, 0.08);
  caja(puerta, escarcha, 0.0, 0.08, 0.0, 2.05, 0.08, 0.09);
  caja(puerta, escarcha, 0.9, 1.0, 0.3, 2.05, 0.08, 0.09);
  const manija = new THREE.Group();
  manija.position.set(PIVOTE_MANIJA[0] + 0.5, PIVOTE_MANIJA[1] - F, PIVOTE_MANIJA[2] - PUERTA_Z);
  barra(manija, metal, [0, 0, -0.06], [0, 0, 0], 0.03, 16);
  barra(manija, m(mats.base(c, '#d2d6d8')), [0, 0, 0], [-LARGO_MANIJA, 0, 0], 0.02, 12);
  puerta.add(manija);
  g.add(puerta);

  // ── La base por fuera: edificio largo sobre pilotes ──
  const panel = m(mats.base(c, '#56616c', 'paneles'));
  caja(g, panel, -24, 24, F, F + 4.2, -6.0, 6.0);
  caja(g, oscuro, -24.2, 24.2, F - 0.35, F, -6.1, 6.1);
  caja(g, m(mats.base(c, '#3a424a')), -24.3, 24.3, F + 4.2, F + 4.4, -6.3, 6.3);
  for (let x = -21; x <= 21; x += 6)
    for (const z of [-4.5, 4.5]) {
      barra(g, m(mats.base(c, '#4b5259')), [x, 0, z], [x, F - 0.3, z], 0.28, 12);
      barra(g, oscuro, [x - 0.2, 0.8, z], [x + 6, F - 0.4, z], 0.06);
    }
  const ventana = m(mats.emisor(c, '#7a3a20', 0.05));
  for (let x = -21; x <= 21; x += 3.5) if (Math.abs(x) > 2) caja(g, ventana, x - 0.6, x + 0.6, F + 1.5, F + 2.4, -6.04, -6.0);
  caja(g, metal, -0.55, 0.55, F, F + 2.1, -6.08, -6.0);
  // escalera de la puerta al suelo
  for (let k = 0; k < 11; k++) caja(g, oscuro, -0.7, 0.7, F - 0.3 * (k + 1), F - 0.3 * k - 0.25, -6.2 - k * 0.3, -6.0 - k * 0.3);

  // ── Luces rojas: de la base y lejanas ──
  const bombilla = m(mats.emisor(c, ROJO, 9));
  const halos: THREE.Mesh[] = [];
  const luzRoja = (p: V3, tam: number, I: number) => {
    elipsoide(g, bombilla, p, [0.08, 0.08, 0.08], 10);
    const h = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), m(mats.halo(c, ROJO, I, 0.0005)));
    h.position.set(...p);
    h.frustumCulled = false;
    halos.push(h);
    g.add(h);
  };
  LUCES_BASE.forEach((p) => luzRoja(p, 1.1, 1.0));
  const lejos = m(mats.base(c, '#2e343b'));
  LEJANOS.forEach(([x, z, w, h]) => {
    caja(g, lejos, x - w / 2, x + w / 2, 0, h, z - 6, z + 6);
    for (const s of [-1, 1]) luzRoja([x + (s * w) / 2, h + 0.4, z + 6], 7 + Math.abs(z) * 0.03, 2.4);
  });
  ANTENAS.forEach(([x, z, h]) => {
    barra(g, lejos, [x, 0, z], [x, h, z], 0.4, 6);
    luzRoja([x, h + 0.5, z], 8 + Math.abs(z) * 0.03, 2.8);
    luzRoja([x, h * 0.5, z], 6 + Math.abs(z) * 0.02, 2.0);
  });

  // ── Cuerpo, manos y mitones ──
  const parka = m(mats.base(c, '#8f3420', 'tela'));
  const guante = m(mats.base(c, '#24282e', 'tela'));
  const miton = m(mats.base(c, '#5b6067', 'tela'));
  const brazos = construirBrazos({ guante, hule: m(mats.base(c, '#121315')), manga: m(mats.base(c, '#9a3a22', 'manga')) }, manos);
  const tronco = construirTronco({ traje: parka, manga: parka, arnes: parka, metal: parka, bota: m(mats.base(c, '#222326', 'tela')) });
  tronco.sentado.visible = false;
  tronco.grupo.traverse((o) => {
    if (o instanceof THREE.Mesh && o.geometry instanceof THREE.TorusGeometry) o.visible = false;
  });
  const mitonEn = (grupo: THREE.Object3D) => {
    const me = new THREE.Group();
    elipsoide(me, miton, [0, 0.004, -0.085], [0.058, 0.036, 0.1], 20);
    elipsoide(me, miton, [0.045, -0.006, -0.03], [0.022, 0.02, 0.05], 12);
    barra(me, miton, [0, 0, 0.01], [0, 0, 0.06], 0.05, 16);
    grupo.add(me);
    return me;
  };
  const mitonEnDerecha = mitonEn(brazos.der.g); // lo trae la derecha
  const mitonIzq = mitonEn(brazos.izq.g); // puesto en la izquierda
  const mitonDer = mitonEn(brazos.der.g); // puesto en la derecha
  g.add(brazos.grupo, tronco.grupo);

  // ── Vaho, vapor de la puerta y nieve que vuela ──
  const vapores: Array<{ actualizar: (t: number) => void; malla: THREE.Object3D; mat: THREE.Material }> = [];
  vapores.push(
    nube(mats, c, {
      n: 80,
      color: [1.3, 1.35, 1.45],
      t0: E.abre + 0.15,
      dura: 1.3,
      vida: 2.4,
      origen: () => [0, F + 1.1, PUERTA_Z - 0.2],
      vel: (d) => [(d[0] - 0.5) * 2.2, (d[1] - 0.45) * 1.4, 1.5 + 1.4 * d[2]],
      r0: 0.18,
      r1: 0.95,
    }),
  );
  const salida = camara.pose(E.afuera);
  const fs = adelante(salida.yaw, salida.pitch);
  vapores.push(
    nube(mats, c, {
      n: 40,
      color: [1.2, 1.2, 1.3],
      t0: E.afuera - 0.7,
      dura: 0.7,
      vida: 1.9,
      origen: () => [salida.pos[0] + fs[0] * 0.5, salida.pos[1] - 0.1, salida.pos[2] + fs[2] * 0.5],
      vel: (d) => [(d[0] - 0.5) * 1.6 + 0.6, (d[1] - 0.5) * 0.8, -0.6 - 0.8 * d[2]],
      r0: 0.3,
      r1: 1.0,
    }),
  );
  for (let te = E.afuera + 0.9; te < E.fin; te += 3.1) {
    const k = te;
    vapores.push(
      nube(mats, c, {
        n: 12,
        color: [0.45, 0.46, 0.5],
        t0: k,
        dura: 0.55,
        vida: 2.0,
        origen: (t) => {
          const p = camara.pose(t);
          const f = adelante(p.yaw, p.pitch);
          return [p.pos[0] + f[0] * 0.3, p.pos[1] - 0.2 + f[1] * 0.3, p.pos[2] + f[2] * 0.3];
        },
        vel: (d) => {
          const p = camara.pose(k);
          const f = adelante(p.yaw, p.pitch);
          return [f[0] * 0.45 + (d[0] - 0.5) * 0.25 + 0.5, f[1] * 0.3 + 0.1 + (d[1] - 0.5) * 0.15, f[2] * 0.45 + (d[2] - 0.5) * 0.25];
        },
        r0: 0.03,
        r1: 0.16,
      }),
    );
  }
  vapores.forEach((v) => {
    g.add(v.malla);
    m(v.mat);
  });
  const nieve = nieveVuela(c);
  m(nieve.mat);
  g.add(nieve.malla);

  return {
    grupo: g,
    actualizar: (t, cam) => {
      cielo.position.copy(cam);
      halos.forEach((h) => h.lookAt(cam));
      manija.rotation.z = anguloManija(t);
      puerta.rotation.y = anguloPuerta(t);
      const afuera = t >= E.afuera;
      puerta.visible = !afuera;
      nieve.malla.visible = afuera;
      const k = suave(E.miton, E.miton + 0.6, t);
      mitonEnDerecha.visible = t >= E.manos - 0.4 && t < E.miton;
      mitonEnDerecha.position.set(-0.02, -0.03, -0.12);
      mitonEnDerecha.rotation.set(0.4, 0.3, 0);
      mitonIzq.visible = t >= E.miton;
      mitonIzq.position.set(0, 0, -0.24 * (1 - k));
      mitonDer.visible = t >= E.miton + 0.75;
      vapores.forEach((v) => v.actualizar(t));
      brazos.actualizar(t);
      const cu = manos.cuerpo(t);
      tronco.grupo.position.set(...cu.pos);
      tronco.grupo.rotation.y = (cu.yaw * Math.PI) / 180;
    },
    desechar: () => soltar(g),
  };
};

/** Uniformes de cada cuadro. */
export const alPintar = (c: Comunes, t: number, cam: THREE.PerspectiveCamera) => {
  const afuera = t >= E.afuera;
  c.uFuera.value = afuera ? 1 : 0;
  c.uLampI.value = lampara(t) * 1.3;
  (c.uLampP.value as THREE.Vector3).set(0.22, 0.25, 0.05).applyQuaternion(cam.quaternion).add(cam.position);
  (c.uLampD.value as THREE.Vector3).set(-0.06, -0.12, -1).normalize().applyQuaternion(cam.quaternion);
  c.uAur.value = afuera ? aurora(t) : 0;
  c.uEstr.value = estrellas(t);
  c.uHielo.value = hielo(t);
  const au = aurora(t);
  (c.uVapAmb.value as THREE.Vector3).set(0.004 + 0.004 * au, 0.005 + 0.02 * au, 0.008 + 0.01 * au);
};
