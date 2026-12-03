// Lugar de "mina": boca del tiro (y = 0), jaula que baja, paredes del tiro que la siguen, estaciones de nivel, galería y
// frente en el fondo (y = Y0). Todo con primitivas, en metros.
import * as THREE from 'three';
import { crearMateriales, type Comunes } from '../_base/materiales';
import { construirBrazos } from '../_base/brazos';
import { construirTronco } from '../_base/tronco';
import { lamparaJaula, manguera } from '../_base/piezas/objetos';
import { nube } from '../_base/piezas/agua';
import { almacen, barra, caja, type V3 } from '../_base/util';
import { mezcla } from '../_base/tiempos';
import type { Lampara } from '../_base/luz';
import type { Lugar } from '../_base/Video';
import { ambienteMina } from './ambiente';
import { manos } from './manos';
import {
  ALTO_ESTACION,
  BOCA,
  CHORRO,
  ENFRIADOR,
  ESTACIONES,
  FOCO_FRENTE,
  GAL,
  JAULA,
  LAMPARAS_GAL,
  RIEL,
  RIELES,
  TIRO,
  caraRoca,
  relieve,
  techo,
} from './medidas';
import { F, K, Y0, calor, pisoJaula, reja, velocidad } from './tiempos';

export const N_LUCES = 8;

const PATRONES_MINA = {
  /** malla de alambre por uv (celdas de 1 en uv): agujeros de verdad (discard); de lejos, gris */
  malla: /* glsl */ `
    vec2 g = abs(fract(vUv) - 0.5);
    vec2 fw = fwidth(vUv);
    float k = clamp(1.0 - max(fw.x, fw.y) * 3.0, 0.0, 1.0);
    if (max(g.x, g.y) < 0.43 && k > 0.3) discard;
    a *= mix(0.6, 1.0, k);`,
  /** pared del tiro (roca y concreto con juntas), con borrón vertical uBorron */
  tiro: /* glsl */ `
    float acc = 0.0;
    for (int i = 0; i < 6; i++) {
      float o = uBorron * (float(i) / 5.0 - 0.5);
      vec2 q = vec2(vW.x + vW.z, mod(vW.y, 48.0) + o);
      float r = 0.45 * vn2(q * vec2(2.6, 1.4)) + 0.35 * vn2(q * vec2(9.0, 5.0)) + 0.2 * vn2(q * vec2(27.0, 15.0));
      float junta = 1.0 - 0.55 * smoothstep(0.05, 0.0, abs(fract(q.y / 2.4) - 0.5) - 0.44);
      float mancha = 1.0 - 0.35 * smoothstep(0.55, 0.75, vn2(q * vec2(0.7, 0.25) + 5.0));
      acc += r * junta * mancha;
    }
    a *= 0.15 + 1.5 * pow(acc / 6.0, 1.3);`,
  /** tierra mojada con charcos (plano XZ) */
  tierra: /* glsl */ `
    float p = vn2(vW.xz * 1.3) * 0.6 + vn2(vW.xz * 6.0) * 0.3 + vn2(vW.xz * 25.0) * 0.1;
    a *= 0.55 + 0.6 * p;
    a *= 1.0 - 0.4 * smoothstep(0.6, 0.7, vn2(vW.xz * 0.8 + 3.0));`,
  /** ducto de ventilación con anillos (corre a lo largo de z) */
  ducto: /* glsl */ `
    float an = abs(fract(vW.z * 3.2) - 0.5) * 2.0;
    a *= (0.72 + 0.28 * smoothstep(0.15, 0.5, an)) * (0.85 + 0.2 * vn2(vW.zy * 3.0));`,
  /** manga de overol con costura y franja reflejante cerca de la muñeca */
  mangaFranja: /* glsl */ `
    float c = abs(fract(vUv.x * 2.0 + 0.25) - 0.5);
    a *= 0.82 + 0.2 * vn2(vUv * vec2(8.0, 14.0)) - 0.1 * vn2(vUv * vec2(4.0, 30.0));
    a = mix(vec3(0.012), a, smoothstep(0.02, 0.035, c));
    float fr = smoothstep(0.16, 0.175, vUv.y) - smoothstep(0.25, 0.265, vUv.y);
    a = mix(a, vec3(0.62, 0.63, 0.62), fr);`,
};

export const mats = crearMateriales({ nLuces: N_LUCES, ambiente: ambienteMina(N_LUCES, Y0), patrones: PATRONES_MINA });

/** Superficie por función (u, v) → punto en el mundo; para roca irregular. */
const superficie = (nu: number, nv: number, f: (u: number, v: number) => V3) => {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      pos.push(...f(i / nu, j / nv));
      uv.push(i / nu, j / nv);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      idx.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
/** Plano con uv en celdas (para la malla). */
const mallaPlano = (w: number, h: number, celda: number) => {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / celda, (uv.getY(i) * h) / celda);
  return g;
};
/** Caja de alto 1 que se estira entre y0 y y1 cada cuadro. */
const estirar = (me: THREE.Object3D, y0: number, y1: number) => {
  me.visible = y1 > y0 + 0.01;
  me.scale.y = Math.max(0.01, y1 - y0);
  me.position.y = (y0 + y1) / 2;
};

const tibio = (k: number): V3 => [mezcla(0.9, 1.0, k), mezcla(0.93, 0.74, k), mezcla(1.0, 0.48, k)];

export const lamparas = (t: number): Lampara[] => {
  const cy = pisoJaula(t);
  const kc = calor(t);
  const l: Lampara[] = [
    { p: [-1.0, 3.1, 0.7], color: '#eef2ff', I: 5 },
    { p: [1.0, 3.1, 0.7], color: '#eef2ff', I: 5 },
    { p: [0, 3.3, 4.2], color: '#f4f4ff', I: 4 },
    { p: [0, 2.32 + cy, -1.9], rgb: tibio(kc).map((x) => x * 1.2) as V3 },
    { p: [0, 2.5 + cy, -0.2], rgb: tibio(kc).map((x) => x * 0.8) as V3 }, // foco de la jaula hacia la pared
  ];
  ESTACIONES.forEach((e) => l.push({ p: [0, e.y + 2.6, 1.2], color: e.color, I: 3.5 }));
  LAMPARAS_GAL.forEach((p, i) => l.push({ p: [p[0], p[1] - 0.15 + Y0, p[2]], color: '#ffdcac', I: i === 2 ? 2.2 : 3 }));
  l.push({ p: [FOCO_FRENTE[0], FOCO_FRENTE[1] + Y0, FOCO_FRENTE[2]], color: '#ffd7a0', I: 1.2 });
  return l;
};

export const construirLugar = (c: Comunes): Lugar => {
  const { m, soltar } = almacen();
  const g = new THREE.Group();
  const D2 = { side: THREE.DoubleSide };
  // materiales
  const acero = m(mats.base(c, '#7d8186'));
  const aceroOsc = m(mats.base(c, '#3e4246'));
  const pisoAcero = m(mats.base(c, '#5f6467', 'antiderrapante'));
  const amarillo = m(mats.base(c, '#a8872a', 'pinturaSucia'));
  const malla = m(mats.base(c, '#5f6467', 'malla', D2));
  const mallaTecho = m(mats.base(c, '#3a3d3f', 'malla', D2));
  const cable = m(mats.base(c, '#2a2a28'));
  const tiro = m(mats.base(c, '#8f8273', 'tiro'));
  const foco = m(mats.emisor(c, '#fff4e0', 2.2));
  const negro = m(mats.base(c, '#0c0c0c'));
  const tierra = m(mats.base(c, '#4e4234', 'tierra'));
  const madera = m(mats.base(c, '#4a3826'));
  const riel = m(mats.base(c, '#8e8a84'));
  const ducto = m(mats.base(c, '#8c5a30', 'ducto', D2));
  const aislado = m(mats.base(c, '#c4c1b5', 'tela'));
  const tuboAgua = m(mats.base(c, '#3d5b6e'));
  const carro = m(mats.base(c, '#6b6056', 'pinturaSucia'));
  const enfriador = m(mats.base(c, '#71848c', 'pinturaSucia'));
  const rejilla = m(mats.base(c, '#2c3236', 'rejilla'));
  const led = m(mats.emisor(c, '#62ff8a', 1.4));
  const gota = m(mats.emisor(c, '#e8f2ff', 2.4));
  const roca = (hex: string, moja: number, vetas: number) =>
    m(mats.material('ROCA', c, { uColor: { value: new THREE.Color(hex) }, uMoja: { value: moja }, uVetas: { value: vetas } }, D2));
  const rocaTiro = roca('#4d4740', 0.15, 0.2);
  const rocaGal = roca('#5a5047', 0.25, 0.35);
  const rocaFrente = roca('#2b2622', 1.0, 1.0);
  const halos: THREE.Mesh[] = [];
  const halo = (p: V3, hex: string, fuerza: number, r = 1.4) => {
    const h = new THREE.Mesh(new THREE.PlaneGeometry(r, r), m(mats.halo(c, hex, fuerza, 0.05)));
    h.position.set(...p);
    g.add(h);
    halos.push(h);
  };

  // ── 1. Arriba: plataforma, barandal, castillo, focos ──────────────────────────────────────────────────────────
  caja(g, pisoAcero, -4, 4, -0.1, 0, 0.02, 7);
  caja(g, pisoAcero, -4, -TIRO.x, -0.1, 0, -5, 0.02);
  caja(g, pisoAcero, TIRO.x, 4, -0.1, 0, -5, 0.02);
  caja(g, pisoAcero, -4, 4, -0.1, 0, -6, TIRO.zAtras);
  caja(g, amarillo, -TIRO.x, TIRO.x, -0.1, 0.005, -0.36, 0.02); // labio frente a la jaula
  const barandal = (a: V3, b: V3) => {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.5));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const x = mezcla(a[0], b[0], k);
      const z = mezcla(a[2], b[2], k);
      barra(g, amarillo, [x, 0, z], [x, 1.1, z], 0.025, 8);
    }
    for (const y of [0.55, 1.1]) barra(g, amarillo, [a[0], y, a[2]], [b[0], y, b[2]], 0.022, 8);
  };
  barandal([-1.3, 0, -0.2], [-1.3, 0, -4.2]);
  barandal([1.3, 0, -0.2], [1.3, 0, -4.2]);
  barandal([-3.8, 0, 6.5], [-3.8, 0, -5.5]);
  barandal([3.8, 0, 6.5], [3.8, 0, -5.5]);
  // castillo de acero
  for (const x of [-1.5, 1.5]) for (const z of [-0.15, -4.1]) caja(g, acero, x - 0.1, x + 0.1, 0, 16, z - 0.1, z + 0.1);
  for (const y of [3.4, 7.5, 12]) {
    caja(g, acero, -1.6, 1.6, y - 0.09, y + 0.09, -0.25, -0.05);
    caja(g, acero, -1.6, 1.6, y - 0.09, y + 0.09, -4.2, -4.0);
    for (const x of [-1.5, 1.5]) caja(g, acero, x - 0.08, x + 0.08, y - 0.09, y + 0.09, -4.1, -0.15);
  }
  for (const x of [-1.5, 1.5]) barra(g, acero, [x, 3.4, -0.15], [x, 7.5, -4.1], 0.05);
  // focos de trabajo colgados
  for (const p of [
    [-1.0, 3.25, 0.7],
    [1.0, 3.25, 0.7],
    [0, 3.45, 4.2],
  ] as V3[]) {
    const f = lamparaJaula(foco, aceroOsc, 0.6);
    f.position.set(...p);
    f.rotation.y = Math.PI / 2;
    g.add(f);
    barra(g, cable, [p[0], p[1] + 0.05, p[2]], [p[0], 5.5, p[2]], 0.008, 6);
    halo(p, '#eef2ff', 0.9, 1.6);
  }
  // campana de señales (sin letras)
  const campana = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m(mats.base(c, '#8a2a1a')));
  campana.rotation.x = Math.PI;
  campana.position.set(1.42, 2.1, 0.0);
  g.add(campana);

  // ── 2. La jaula (baja con pisoJaula) ──────────────────────────────────────────────────────────────────────────
  const jaula = new THREE.Group();
  const { x0, x1, z0, z1, alto } = JAULA;
  caja(jaula, pisoAcero, x0, x1, -0.12, 0, z0, z1);
  caja(jaula, aceroOsc, x0 - 0.02, x1 + 0.02, alto, alto + 0.07, z0 - 0.02, z1 + 0.02);
  for (const x of [x0, x1]) {
    for (const z of [z0, (z0 + z1) / 2, z1]) caja(jaula, acero, x - 0.03, x + 0.03, 0, alto, z - 0.03, z + 0.03);
    for (const y of [0.04, 1.0, alto - 0.03]) caja(jaula, acero, x - 0.025, x + 0.025, y - 0.025, y + 0.025, z0, z1);
    caja(jaula, aceroOsc, x - 0.012, x + 0.012, 0, 0.3, z0, z1); // zoclo
    const lado = new THREE.Mesh(mallaPlano(z1 - z0, alto, 0.05), malla);
    lado.rotation.y = Math.PI / 2;
    lado.position.set(x, alto / 2, (z0 + z1) / 2);
    jaula.add(lado);
  }
  const fondo = new THREE.Mesh(mallaPlano(x1 - x0, alto, 0.05), malla);
  fondo.position.set(0, alto / 2, z0);
  jaula.add(fondo);
  caja(jaula, acero, x0, x1, alto - 0.06, alto, z1 - 0.03, z1 + 0.03); // dintel
  // pasamanos a la derecha (mirando a la reja)
  barra(jaula, amarillo, [RIEL.x, RIEL.y, -0.5], [RIEL.x, RIEL.y, -3.2], 0.021, 12);
  for (const z of [-0.5, -1.9, -3.2]) barra(jaula, amarillo, [RIEL.x, RIEL.y, z], [x0, RIEL.y, z], 0.015, 8);
  const fj = lamparaJaula(foco, aceroOsc, 0.5);
  fj.position.set(0, alto - 0.08, -1.9);
  jaula.add(fj);
  for (const x of [-0.28, 0.28]) barra(jaula, cable, [x, alto + 0.07, -1.9], [x, 420, -1.9], 0.024, 8);
  // reja corrediza (sube y baja frente a la jaula)
  const reja3 = new THREE.Group();
  const rm = new THREE.Mesh(mallaPlano(x1 - x0, alto - 0.08, 0.06), malla);
  rm.position.set(0, (alto - 0.08) / 2, 0);
  reja3.add(rm);
  for (const y of [0.02, (alto - 0.08) / 2, alto - 0.1]) caja(reja3, amarillo, x0, x1, y - 0.025, y + 0.025, -0.02, 0.02);
  for (const x of [x0 + 0.02, 0, x1 - 0.02]) caja(reja3, amarillo, x - 0.02, x + 0.02, 0, alto - 0.08, -0.02, 0.02);
  reja3.position.z = z1 - 0.02;
  jaula.add(reja3);
  g.add(jaula);

  // ── Tiro: paredes que siguen a la jaula ───────────────────────────────────────────────────────────────────────
  const unidad = new THREE.BoxGeometry(1, 1, 1);
  const PANEL = 0.5;
  const NP = 90;
  const paneles = new THREE.InstancedMesh(new THREE.BoxGeometry(2 * TIRO.x + 0.2, PANEL, 0.12), tiro, NP);
  paneles.frustumCulled = false;
  g.add(paneles);
  const largas: Array<{ me: THREE.Mesh }> = [];
  const larga = (mat: THREE.Material, xa: number, xb: number, za: number, zb: number) => {
    const me = new THREE.Mesh(unidad, mat);
    me.scale.set(xb - xa, 1, zb - za);
    me.position.set((xa + xb) / 2, 0, (za + zb) / 2);
    me.frustumCulled = false;
    g.add(me);
    largas.push({ me });
  };
  larga(tiro, -TIRO.x - 0.12, -TIRO.x, TIRO.zAtras, TIRO.zFrente);
  larga(tiro, TIRO.x, TIRO.x + 0.12, TIRO.zAtras, TIRO.zFrente);
  larga(tiro, -TIRO.x, TIRO.x, TIRO.zAtras - 0.12, TIRO.zAtras);
  larga(acero, -0.92, -0.84, -2.0, -1.8); // guías
  larga(acero, 0.84, 0.92, -2.0, -1.8);
  larga(m(mats.base(c, '#3a3f3c')), -0.82, -0.66, -0.08, 0.02); // tubos en la pared
  larga(m(mats.base(c, '#5c5f63')), 0.56, 0.66, -0.07, 0.02);
  const NV = 12;
  const vigas = new THREE.InstancedMesh(new THREE.BoxGeometry(2 * TIRO.x, 0.18, 0.16), aceroOsc, NV);
  vigas.frustumCulled = false;
  g.add(vigas);
  const huecos = [...ESTACIONES.map((e) => e.y), Y0];
  const enHueco = (ya: number, yb: number) => huecos.some((h) => yb > h - 0.12 && ya < h + ALTO_ESTACION + 0.1);
  const M = new THREE.Matrix4();
  const S = new THREE.Vector3();
  const Q = new THREE.Quaternion();
  const P = new THREE.Vector3();
  const TOPE = -0.35;

  // ── Estaciones de nivel ───────────────────────────────────────────────────────────────────────────────────────
  ESTACIONES.forEach((e) => {
    const y = e.y;
    caja(g, tiro, -1.6, 1.6, y - 0.2, y, TIRO.zFrente, 7);
    caja(g, rocaTiro, -1.6, 1.6, y + ALTO_ESTACION, y + ALTO_ESTACION + 0.2, TIRO.zFrente, 7);
    caja(g, rocaTiro, -1.8, -1.6, y, y + ALTO_ESTACION, TIRO.zFrente, 7);
    caja(g, rocaTiro, 1.6, 1.8, y, y + ALTO_ESTACION, TIRO.zFrente, 7);
    caja(g, negro, -1.6, 1.6, y, y + ALTO_ESTACION, 7, 7.2);
    caja(g, aceroOsc, -TIRO.x, TIRO.x, y - 0.12, y, TIRO.zFrente - 0.1, TIRO.zFrente + 0.1);
    caja(g, aceroOsc, -TIRO.x, TIRO.x, y + ALTO_ESTACION - 0.15, y + ALTO_ESTACION, TIRO.zFrente - 0.1, TIRO.zFrente + 0.1);
    barandal([-1.0, y, 0.6], [1.0, y, 0.6]);
    const f = lamparaJaula(m(mats.emisor(c, e.color, 2.4)), aceroOsc, 0.6);
    f.position.set(0, y + 2.75, 1.2);
    f.rotation.y = Math.PI / 2;
    g.add(f);
    halo([0, y + 2.75, 1.2], e.color, 1.3, 2.2);
  });

  // ── 3. Galería y 4. frente (en el fondo) ──────────────────────────────────────────────────────────────────────
  const gal = new THREE.Group();
  gal.position.y = Y0;
  g.add(gal);
  const W = GAL.ancho;
  caja(gal, tierra, -W, W, -0.1, 0, TIRO.zFrente - 0.4, GAL.fondo + 0.3);
  caja(gal, aceroOsc, -TIRO.x, TIRO.x, -0.1, 0.01, -0.38, TIRO.zFrente + 0.05); // placa de paso
  const B = 21.5; // donde empieza el frente
  const pared = (lado: -1 | 1, za: number, zb: number, mat: THREE.Material) =>
    gal.add(new THREE.Mesh(superficie(120, 24, (u, v) => {
      const z = mezcla(za, zb, u);
      const y = v * (techo(z) + 0.2);
      return [lado * (W + 0.05 - 0.08 * (relieve(z * 1.3, y * 1.3, lado + 2) + 0.6)), y, z];
    }), mat));
  for (const lado of [-1, 1] as const) {
    pared(lado, TIRO.zFrente, B, rocaGal);
    pared(lado, B - 0.02, GAL.fondo + 0.1, rocaFrente);
  }
  const cielo = (za: number, zb: number, mat: THREE.Material, amp: number, nz: number) =>
    gal.add(new THREE.Mesh(superficie(40, nz, (u, v) => {
      const x = mezcla(-W - 0.1, W + 0.1, u);
      const z = mezcla(za, zb, v);
      return [x, techo(z) + amp * relieve(x * 1.4, z * 1.4, 5), z];
    }), mat));
  cielo(TIRO.zFrente, B, rocaGal, 0.06, 90);
  cielo(B - 0.02, GAL.fondo + 0.1, rocaFrente, 0.09, 60);
  gal.add(new THREE.Mesh(superficie(90, 50, (u, v) => {
    const x = mezcla(-W - 0.05, W + 0.05, u);
    const y = v * (GAL.bajo + 0.25);
    return [x, y, caraRoca(x, y)];
  }), rocaFrente));
  // pared arriba de la entrada (lado del tiro)
  caja(gal, rocaTiro, -W - 0.1, W + 0.1, ALTO_ESTACION, GAL.alto + 0.3, TIRO.zFrente, TIRO.zFrente + 0.15);
  caja(gal, rocaTiro, -W - 0.1, -TIRO.x, 0, ALTO_ESTACION, TIRO.zFrente, TIRO.zFrente + 0.15);
  caja(gal, rocaTiro, TIRO.x, W + 0.1, 0, ALTO_ESTACION, TIRO.zFrente, TIRO.zFrente + 0.15);
  // malla y pernos del techo
  const mt = new THREE.Mesh(mallaPlano(2 * W - 0.3, 16.5, 0.1), mallaTecho);
  mt.rotation.x = Math.PI / 2;
  mt.position.set(0, GAL.alto - 0.1, 0.4 + 8.25);
  gal.add(mt);
  const pernos = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 0.02, 0.15), aceroOsc, 3 * 14);
  for (let i = 0; i < 42; i++) pernos.setMatrixAt(i, M.makeTranslation(-1.15 + (i % 3) * 1.15, GAL.alto - 0.115, 1 + Math.floor(i / 3) * 1.2));
  gal.add(pernos);
  // rieles y durmientes
  for (const x of RIELES) caja(gal, riel, x - 0.025, x + 0.025, 0.06, 0.15, 0.1, 24.5);
  const ND = 40;
  const durm = new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, 0.07, 0.14), madera, ND);
  for (let i = 0; i < ND; i++) durm.setMatrixAt(i, M.makeTranslation(0.5, 0.03, 0.4 + i * 0.6));
  gal.add(durm);
  // ducto de ventilación colgado (izquierda), con comba entre colgadores
  const pd: THREE.Vector3[] = [];
  for (let z = 0.3; z <= 19.5; z += 0.5) pd.push(new THREE.Vector3(0.95, 2.62 - 0.06 * Math.sin((Math.PI * ((z - 0.3) % 3)) / 3), z));
  gal.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pd), 120, 0.4, 20, false), ducto));
  for (let z = 0.3; z <= 19.5; z += 3) barra(gal, cable, [0.95, 3.02, z], [0.95, 3.18, z], 0.008, 4);
  // tubos de agua (derecha)
  barra(gal, tuboAgua, [-W + 0.12, 1.02, 0.1], [-W + 0.12, 1.02, GAL.fondo - 0.1], 0.05, 10);
  barra(gal, tuboAgua, [-W + 0.14, 1.26, 0.1], [-W + 0.14, 1.26, GAL.fondo - 0.1], 0.035, 10);
  // focos del túnel
  LAMPARAS_GAL.forEach((p) => {
    const f = lamparaJaula(m(mats.emisor(c, '#ffe2b8', 2.2)), aceroOsc, 0.5);
    f.position.set(...p);
    f.rotation.y = Math.PI / 2;
    gal.add(f);
    halo([p[0], p[1] + Y0, p[2]], '#ffdcac', 0.9, 1.6);
  });
  // carro de mina vacío sobre los rieles
  const cz = 9.4;
  caja(gal, carro, 0.02, 0.98, 0.32, 0.38, cz - 0.65, cz + 0.65);
  for (const x of [0.02, 0.94]) caja(gal, carro, x, x + 0.04, 0.32, 1.1, cz - 0.65, cz + 0.65);
  for (const z of [cz - 0.65, cz + 0.61]) caja(gal, carro, 0.02, 0.98, 0.32, 1.1, z, z + 0.04);
  for (const x of RIELES)
    for (const z of [cz - 0.4, cz + 0.4]) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 16), aceroOsc);
      r.rotation.z = Math.PI / 2;
      r.position.set(x, 0.2, z);
      gal.add(r);
    }
  // puntales del frente
  for (const [x, z] of [
    [1.3, 22.3],
    [1.35, 24.9],
    [-1.35, 22.6],
  ] as Array<[number, number]>)
    caja(gal, madera, x - 0.08, x + 0.08, 0, techo(z) + 0.1, z - 0.08, z + 0.08);
  // foco de cable del frente (colgado)
  const ff = lamparaJaula(m(mats.emisor(c, '#ffd7a0', 1.6)), aceroOsc, 0.4);
  ff.position.set(...FOCO_FRENTE);
  ff.rotation.y = 0.6;
  gal.add(ff);
  const cf = manguera(cable, 0.009, 40);
  cf.poner([FOCO_FRENTE, [FOCO_FRENTE[0] + 0.05, 1.62, FOCO_FRENTE[2] - 0.3], [1.2, techo(20.5) - 0.05, 20.5], [1.1, 2.9, 15]]);
  gal.add(cf.malla);
  halo([FOCO_FRENTE[0], FOCO_FRENTE[1] + Y0, FOCO_FRENTE[2]], '#ffd7a0', 0.6, 0.9);
  // enfriador: caja, rejilla, boca y ducto aislado que se va por el techo hacia atrás
  const E = ENFRIADOR;
  caja(gal, enfriador, E.x0, E.x1, E.y0, E.y1, E.z0, E.z1);
  caja(gal, rejilla, E.x1, E.x1 + 0.01, E.y0 + 0.1, E.y0 + 0.55, E.z0 + 0.08, E.z1 - 0.08);
  for (const z of [E.z0 + 0.06, E.z1 - 0.06]) caja(gal, aceroOsc, E.x0 + 0.05, E.x1 - 0.05, 0, E.y0, z - 0.03, z + 0.03);
  const boca = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.22, 20, 1, true), m(mats.base(c, '#55636a', undefined, D2)));
  boca.position.set(BOCA[0] - CHORRO[0] * 0.1, BOCA[1], BOCA[2] - CHORRO[2] * 0.1);
  boca.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...CHORRO));
  gal.add(boca);
  const ledM = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), led);
  ledM.position.set(E.x1 + 0.005, E.y1 - 0.12, E.z1 - 0.1);
  gal.add(ledM);
  const pa: V3[] = [[-1.33, E.y1 - 0.05, 25.9], [-1.33, techo(25.7) - 0.2, 25.55], [-1.33, techo(23) - 0.2, 23]];
  for (let z = 21.5; z >= 0.5; z -= 1) pa.push([-1.3, techo(z) - 0.24, z]);
  gal.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pa.map((p) => new THREE.Vector3(...p))), 160, 0.14, 14, false), aislado));
  // neblina fría del enfriador (nube de la base, con el VAPOR de este ambiente)
  const neblina = nube(mats, c, {
    n: 1600,
    color: [0.45, 0.5, 0.56],
    t0: F.N11,
    dura: K.fin - F.N11,
    vida: 1.6,
    origen: (te) => [BOCA[0] + 0.02 * Math.sin(te * 13), BOCA[1] + Y0 + 0.02 * Math.sin(te * 7), BOCA[2]],
    vel: (d) => {
      const v = 1.0 + 0.7 * d[0];
      return [CHORRO[0] * v + 0.35 * (d[1] - 0.5), 0.3 * (d[2] - 0.5) - 0.08, CHORRO[2] * v + 0.35 * (d[3] - 0.5)];
    },
    r0: 0.02,
    r1: 0.13,
  });
  m(neblina.mat);
  g.add(neblina.malla);
  // gotas del techo del frente: la del momento cae en el haz; otras cada tanto
  const gotas = [
    { x: -0.02, z: 26.3, t0: K.gotas, cada: 0 },
    { x: -0.55, z: 25.2, t0: 0, cada: 2.3 },
    { x: 0.7, z: 24.3, t0: 0.9, cada: 3.1 },
    { x: 0.25, z: 23.4, t0: 1.6, cada: 2.7 },
  ];
  const gm = gotas.map(() => {
    const me = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), gota);
    me.scale.y = 2.4;
    gal.add(me);
    return me;
  });

  // tú: brazos y tronco
  const ropa = {
    guante: m(mats.base(c, '#8a7650', 'tela')),
    hule: m(mats.base(c, '#5e4f36', 'tela')),
    manga: m(mats.base(c, '#a4541f', 'mangaFranja')),
    traje: m(mats.base(c, '#a4541f', 'tela')),
    arnes: m(mats.base(c, '#1e1d1b', 'tela')),
    metal: acero,
    bota: m(mats.base(c, '#1b1813', 'tela')),
  };
  const brazos = construirBrazos(ropa, manos);
  const tronco = construirTronco(ropa);
  tronco.sentado.visible = false;
  g.add(brazos.grupo, tronco.grupo);

  return {
    grupo: g,
    actualizar: (t, cam) => {
      const cy = pisoJaula(t);
      jaula.position.y = cy;
      reja3.position.y = reja(t) * (alto - 0.05);
      // paredes del tiro alrededor de la jaula
      const y0 = cy - 22;
      const y1 = Math.min(cy + 22, TOPE);
      for (const { me } of largas) estirar(me, y0, y1);
      const base = Math.floor(cy / PANEL) * PANEL - (NP / 2) * PANEL;
      for (let i = 0; i < NP; i++) {
        const ya = base + i * PANEL;
        const ok = ya + PANEL <= TOPE && !enHueco(ya, ya + PANEL);
        P.set(0, ya + PANEL / 2, TIRO.zFrente + 0.06);
        S.set(ok ? 1 : 0, ok ? 1 : 0, ok ? 1 : 0);
        paneles.setMatrixAt(i, M.compose(P, Q, S));
      }
      paneles.instanceMatrix.needsUpdate = true;
      const borron = Math.abs(velocidad(t)) / 60;
      const vb = Math.floor(cy / 6) * 6 - 30;
      for (let i = 0; i < NV; i++) {
        const y = vb + i * 6;
        const ok = y < TOPE - 0.5 && !enHueco(y - 0.1, y + 0.1);
        P.set(0, y, -0.06);
        S.set(ok ? 1 : 0, ok ? 1 + borron / 0.18 : 0, ok ? 1 : 0);
        vigas.setMatrixAt(i, M.compose(P, Q, S));
      }
      vigas.instanceMatrix.needsUpdate = true;
      for (const h of halos) h.lookAt(cam);
      neblina.actualizar(t);
      gotas.forEach((d, i) => {
        const me = gm[i];
        const yTecho = techo(d.z) - 0.05;
        const e = d.cada === 0 ? t - d.t0 : (((t - d.t0) % d.cada) + d.cada) % d.cada;
        const y = yTecho - 0.5 * 9.8 * Math.max(0, e - 0.25) ** 2;
        me.visible = (d.cada > 0 || (e > -3 && e < 0.85)) && y > 0.02 && t > F.N11;
        me.position.set(d.x, y, d.z);
      });
      brazos.actualizar(t);
      const cu = manos.cuerpo(t);
      tronco.grupo.position.set(...cu.pos);
      tronco.grupo.rotation.y = (cu.yaw * Math.PI) / 180;
    },
    desechar: () => {
      unidad.dispose();
      soltar(g);
    },
  };
};
