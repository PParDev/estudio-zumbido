// La luz como bolitas amarillas con estela corta (guion, "La luz"): ~60 quietas en el aire durante el congelado, la
// protagonista que rebota por el cuarto y las 100 que llegan a la pared.
import * as THREE from 'three';
import { azar, clamp, facil, mezcla, mezclaV3, rampa, type V3 } from '../motor/curvas';
import { materialContorno, type Estudio } from '../motor/toon';
import { CUARTO, FOCO } from './cuarto';

const ESFERA = new THREE.SphereGeometry(1, 20, 14);
const CONO = new THREE.ConeGeometry(1, 1, 14, 1, true);
CONO.translate(0, 0.5, 0);
const ARRIBA = new THREE.Vector3(0, 1, 0);
const AMARILLO = new THREE.Color('#FFDF3D');
const NARANJA = new THREE.Color('#FF8A3C');

/** Bolita con estela: `poner(pos, radio, atras, largo, tibia)`; atras = hacia dónde queda la estela. */
const crearBolita = (estudio: Estudio, padre: THREE.Object3D, contornoPx = 2.6) => {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: AMARILLO.clone() });
  const cuerpo = new THREE.Mesh(ESFERA, mat);
  cuerpo.add(new THREE.Mesh(ESFERA, materialContorno(estudio, contornoPx, false)));
  const nucleo = new THREE.Mesh(ESFERA, new THREE.MeshBasicMaterial({ color: '#FFFBD8' }));
  nucleo.scale.setScalar(0.5);
  nucleo.position.set(-0.25, 0.3, 0.72);
  cuerpo.add(nucleo);
  const matE = new THREE.MeshBasicMaterial({ color: '#FFE96B', transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const estela = new THREE.Mesh(CONO, matE);
  estela.renderOrder = 4;
  g.add(cuerpo, estela);
  padre.add(g);
  const dir = new THREE.Vector3();
  const poner = (pos: V3, r: number, atras: V3, largo: number, tibia = 0) => {
    g.visible = r > 0.0015;
    if (!g.visible) return;
    g.position.set(...pos);
    cuerpo.scale.setScalar(r);
    nucleo.visible = tibia < 0.5;
    mat.color.copy(AMARILLO).lerp(NARANJA, tibia);
    dir.set(...atras);
    estela.visible = largo > 0.004 && dir.lengthSq() > 1e-8;
    if (estela.visible) {
      dir.normalize();
      estela.quaternion.setFromUnitVectors(ARRIBA, dir);
      estela.scale.set(r * 0.85, largo, r * 0.85);
    }
  };
  return { g, poner };
};

const resta = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dist = (a: V3, b: V3) => Math.hypot(...resta(a, b));

// ── recorrido de la protagonista ────────────────────────────────────────────────────────────────────────────────
export type Parada = { t: number; p: V3; pega?: boolean };
/** Rebotes por el cuarto (13.0–18.4): ventana 13.9, pared 15.24, techo 15.68, pared, techo 16.42, piso 16.9, pared 17.6. */
export const RUTA: Parada[] = [
  { t: 13.05, p: [0.02, 1.58, -0.62] },
  { t: 13.9, p: [-0.46, 1.3, -1.17], pega: true },
  { t: 15.24, p: [1.18, 1.62, -0.5], pega: true },
  { t: 15.68, p: [0.35, 2.93, -0.45], pega: true },
  { t: 16.05, p: [-1.18, 2.0, -0.45], pega: true },
  { t: 16.42, p: [-0.45, 2.93, -0.4], pega: true },
  { t: 16.9, p: [0.55, 0.08, -0.3], pega: true },
  { t: 17.6, p: [1.18, 1.25, -0.3], pega: true },
  { t: 18.3, p: [0.2, 2.2, -0.2] },
];
const XW = CUARTO.x - 0.045;
/** Cerrado a la pared derecha (19.0–22.2): en cada rebote sale más chica. */
export const GOLPES: Array<{ t: number; p: V3 }> = [
  { t: 19.55, p: [XW, 1.95, 0.6] },
  { t: 20.45, p: [XW, 1.5, 0.92] },
  { t: 21.3, p: [XW, 1.68, 0.72] },
];
const RUTA2: Parada[] = [
  { t: 18.95, p: [0.7, 2.25, 0.3] },
  { t: 19.55, p: GOLPES[0].p },
  { t: 20.0, p: [0.7, 1.85, 1.15] },
  { t: 20.45, p: GOLPES[1].p },
  { t: 20.9, p: [0.7, 1.75, 0.35] },
  { t: 21.3, p: GOLPES[2].p },
  { t: 22.0, p: [0.7, 2.0, 1.2] },
];
const RADIOS2 = [0.09, 0.09, 0.068, 0.068, 0.05, 0.05, 0.034];

const enRuta = (ruta: Parada[], t: number): { p: V3; atras: V3; largo: number; k: number } => {
  for (let i = 0; i < ruta.length - 1; i++) {
    const a = ruta[i];
    const b = ruta[i + 1];
    if (t < b.t || i === ruta.length - 2) {
      const u = clamp((t - a.t) / (b.t - a.t));
      const p = mezclaV3(a.p, b.p, u);
      return { p, atras: resta(a.p, b.p), largo: Math.min(0.28, dist(p, a.p)), k: i };
    }
  }
  return { p: ruta[0].p, atras: [0, 1, 0], largo: 0, k: 0 };
};

// ── la rejilla de 100 (pared derecha) ───────────────────────────────────────────────────────────────────────────
export const REJILLA = { z: 0.75, y: 1.645, paso: 0.07 };
const orden100 = Array.from({ length: 100 }, (_, i) => i).sort((a, b) => azar(a, 21) - azar(b, 21));
const quedan = new Set(orden100.slice(0, 15));

export const crearLuz = (estudio: Estudio, scene: THREE.Scene, dedo: V3) => {
  const raiz = new THREE.Group();
  scene.add(raiz);

  // quietas en el aire: en todas direcciones desde el foco, sin estorbar el camino de Tilo ni salir del cuarto
  type Q = { p: V3; r: number; muro: V3; i: number };
  const quietas: Q[] = [];
  const orden = Array.from({ length: 900 }, (_, i) => i).sort((a, b) => azar(a, 31) - azar(b, 31));
  for (let i = 0; i < 900 && quietas.length < 60; i++) {
    const j = orden[i];
    const yy = 1 - (2 * (j + 0.5)) / 900;
    const a = j * 2.399963;
    const h = Math.sqrt(1 - yy * yy);
    const d: V3 = [Math.cos(a) * h, yy, Math.sin(a) * h];
    // distancia a la primera pared
    const hasta = Math.min(
      d[0] > 0 ? (CUARTO.x - FOCO[0]) / d[0] : (-CUARTO.x - FOCO[0]) / Math.min(-1e-6, d[0]),
      d[1] > 0 ? (CUARTO.alto - FOCO[1]) / d[1] : -FOCO[1] / Math.min(-1e-6, d[1]),
      d[2] > 0 ? (1.5 - FOCO[2]) / d[2] : (CUARTO.z0 - FOCO[2]) / Math.min(-1e-6, d[2]),
    );
    if (d[2] > 0 && hasta === (1.5 - FOCO[2]) / d[2]) continue;
    const k = mezcla(0.32, hasta * 0.9, azar(i, 3) ** 0.7);
    const p: V3 = [FOCO[0] + d[0] * k, FOCO[1] + d[1] * k, FOCO[2] + d[2] * k];
    if (p[1] < 0.2 || (p[0] < -0.6 && p[1] < 0.6)) continue;
    // camino de Tilo (de (0.15, −1.02) a (−0.1, −0.1)) y espacio entre él y la cámara
    if (p[1] < 1.4 && Math.abs(p[0]) < 0.5 && p[2] > -1.2) continue;
    if (p[2] > 0.6) continue;
    if (quietas.some((q) => dist(q.p, p) < 0.2)) continue;
    const m = Math.min(hasta * 0.985, hasta - 0.01);
    quietas.push({ p, r: 0.03 + 0.012 * azar(i, 9), muro: [FOCO[0] + d[0] * m, FOCO[1] + d[1] * m, FOCO[2] + d[2] * m], i: quietas.length });
  }
  // la que toca Tilo
  quietas.push({ p: dedo, r: 0.042, muro: [1.2, 1.0, dedo[2]], i: quietas.length });
  const bolas = quietas.map(() => crearBolita(estudio, raiz));
  const tibios = quietas.map((q) => {
    const m = new THREE.Mesh(ESFERA, new THREE.MeshBasicMaterial({ color: '#FFA053', transparent: true, opacity: 0.8, depthWrite: false }));
    m.position.set(...q.muro);
    raiz.add(m);
    return m;
  });

  const prota = crearBolita(estudio, raiz, 3.6);
  const manchas = GOLPES.map(({ p }) => {
    const g = new THREE.Group();
    g.position.set(CUARTO.x - 0.004, p[1], p[2]);
    g.rotation.y = -Math.PI / 2;
    [
      [0.1, '#FFC08A', 0.55],
      [0.055, '#FF8A3C', 0.95],
    ].forEach(([r, c, o], i) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(r as number, 32), new THREE.MeshBasicMaterial({ color: c as string, transparent: true, opacity: o as number, depthWrite: false }));
      m.position.z = 0.002 * i;
      m.renderOrder = 3 + i;
      g.add(m);
    });
    raiz.add(g);
    return g;
  });

  const cien = Array.from({ length: 100 }, () => crearBolita(estudio, raiz, 2));

  const actualizar = (t: number) => {
    // quietas
    const aparece = t >= 9.45 && t < 47.7;
    const otra = rampa(t, 18.4, 18.8) * (1 - rampa(t, 41.0, 41.5));
    quietas.forEach((q, i) => {
      let ent = facil(clamp((t - 9.5 - 0.4 * azar(q.i, 4)) / 0.25), 'rebote');
      const tv = 42.2 + 1.2 * azar(q.i, 6);
      const u = facil(clamp((t - tv) / 0.6), 'entra');
      let p = mezclaV3(q.p, q.muro, u);
      if (i === quietas.length - 1) {
        const dt = t - 12.0;
        if (dt > 0 && dt < 1.6) p = [p[0] + 0.02 * Math.exp(-2.6 * dt) * Math.sin(dt * 48), p[1] + 0.014 * Math.exp(-2.6 * dt) * Math.sin(dt * 61), p[2]];
      }
      const fin = rampa(t, tv + 0.55, tv + 0.7);
      if (i === quietas.length - 1) ent *= rampa(t, 10.5, 10.8) * (1 - rampa(t, 12.9, 13.1));
      const r = aparece ? q.r * Math.max(0, ent) * (1 - otra) * (1 - fin) : 0;
      bolas[i].poner(p, r, resta(FOCO, q.muro), 0.13 + 0.12 * u);
      const tb = rampa(t, tv + 0.55, tv + 0.8) * (1 - rampa(t, 46.6, 47.4));
      tibios[i].visible = tb > 0.01 && i < quietas.length - 1;
      tibios[i].scale.setScalar(0.034 * tb);
    });

    // protagonista
    if (t >= 12.8 && t < 18.75) {
      const e = enRuta(RUTA, t);
      prota.poner(e.p, 0.07 * facil(clamp((t - 12.8) / 0.25), 'rebote') * (1 - rampa(t, 18.3, 18.7)), e.atras, t < 13.05 ? 0 : e.largo);
    } else if (t >= 18.95 && t < 22.3) {
      const e = enRuta(RUTA2, t);
      prota.poner(e.p, RADIOS2[e.k + (t >= RUTA2[e.k + 1].t ? 1 : 0)] * (1 - rampa(t, 22.0, 22.25)), e.atras, e.largo);
    } else if (t >= 29.7 && t < 33.2) {
      const e = enRuta(ZIGZAG, t);
      prota.poner(e.p, mezcla(0.05, 0.012, clamp((t - 29.7) / 3)) * (1 - rampa(t, 32.8, 33.1)), e.atras, e.largo);
    } else prota.poner([0, 0, 0], 0, [0, 1, 0], 0);
    manchas.forEach((m, i) => {
      const k = facil(clamp((t - GOLPES[i].t) / 0.4), 'rebote') * (1 - rampa(t, 23.1, 23.5)) * (1 - 0.35 * rampa(t, GOLPES[i].t + 0.4, GOLPES[i].t + 1.2));
      m.visible = t >= GOLPES[i].t && k > 0.01;
      m.scale.setScalar(Math.max(0.01, k * (i === 2 ? 1.5 : 1.1)));
    });

    // las cien
    cien.forEach((b, i) => {
      const col = i % 10;
      const fila = Math.floor(i / 10);
      const meta: V3 = [CUARTO.x - 0.025, REJILLA.y + (4.5 - fila) * REJILLA.paso, REJILLA.z + (col - 4.5) * REJILLA.paso];
      const t0 = 23.5 + 1.05 * ((fila * 10 + ((col * 7) % 10)) / 100);
      const u = facil(clamp((t - t0) / 0.4), 'entra');
      const origen: V3 = [0.0, meta[1] + 0.7, meta[2] - 1.0];
      let p = mezclaV3(origen, meta, u);
      let r = t < t0 ? 0 : 0.022;
      let tibia = 0;
      const tr = 25.45 + 0.25 * azar(i, 12);
      if (quedan.has(i)) {
        tibia = rampa(t, tr, tr + 0.3);
        r *= mezcla(1, 0.95, tibia);
      } else {
        const s = facil(clamp((t - tr) / 0.45), 'rebote');
        p = [p[0] - 0.22 * s, p[1], p[2]];
      }
      r *= 1 - rampa(t, 26.4, 26.75);
      b.poner(p, r, resta(origen, meta), t < t0 + 0.42 ? 0.1 : 0, tibia);
    });
  };
  return { actualizar };
};

// ── zigzag entre los dos espejos ────────────────────────────────────────────────────────────────────────────────
export const ESPEJOS = { x: 0.66, z: 0.35, gira: 0.4, alto: 2.12, fondo: 0.36 };
export const ZIGZAG: Parada[] = Array.from({ length: 15 }, (_, i) => ({
  t: 29.7 + i * 0.215,
  p: [(i % 2 === 0 ? -1 : 1) * (ESPEJOS.x - 0.05), 2.08 - i * 0.047, ESPEJOS.z] as V3,
  pega: true,
}));
