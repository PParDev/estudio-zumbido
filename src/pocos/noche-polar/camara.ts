// Noche polar: cámara (vestíbulo y afuera) y manos. Archivo puro.
import { crearCamara, type ClaveO } from '../_base/camara';
import { FUERA_D, FUERA_I, agarrar, crearManos, type ClaveMano } from '../_base/manos';
import { suave } from '../_base/tiempos';
import type { V3 } from '../_base/util';
import { E } from './tiempos';

/** Piso del vestíbulo (la base está sobre pilotes). */
export const PISO = 3.2;
const OJO = PISO + 1.65;
const OJO_AFUERA = 1.66;

// ── Puerta: bisagra a la izquierda (x = −0.5), manija de palanca a la derecha ────────────────────────────────────────
export const PUERTA_Z = -6.0;
export const PIVOTE_MANIJA: V3 = [0.42, PISO + 1.05, PUERTA_Z + 0.13];
export const LARGO_MANIJA = 0.26;
/** Ángulo de la manija (rad, hacia abajo) y de la puerta (rad, hacia afuera). */
export const anguloManija = (t: number) => 0.6 * suave(E.manija + 0.45, E.abre, t) * (1 - suave(E.abre + 0.5, E.abre + 0.9, t));
export const anguloPuerta = (t: number) => 1.75 * suave(E.abre, E.abre + 1.3, t);
const puntoManija = (t: number): V3 => {
  const a = anguloManija(t);
  const r = LARGO_MANIJA * 0.7;
  return [PIVOTE_MANIJA[0] - r * Math.cos(a), PIVOTE_MANIJA[1] - r * Math.sin(a), PIVOTE_MANIJA[2] + 0.02];
};

// ── Afuera ───────────────────────────────────────────────────────────────────────────────────────────────────────────
const SALIDA: V3 = [0.6, OJO_AFUERA, -9.9];
const DESTINO: V3 = [-0.4, OJO_AFUERA, -16.5];

const mirarAfuera: ClaveO[] = [
  { t: E.afuera, yaw: 4, pitch: -10 },
  { t: E.n6, yaw: 22, pitch: -20 },
  { t: E.n7 - 1.2, yaw: 48, pitch: -12 },
  { t: E.n7 + 0.4, yaw: 2, pitch: 1 },
  { t: E.n8, yaw: -4, pitch: 0 },
  { t: E.n8 + 1.0, yaw: 172, pitch: 13 },
  { t: E.n9 - 0.2, yaw: 186, pitch: 12 },
  { t: E.n9 + 1.3, yaw: 20, pitch: 48 },
  { t: E.n10, yaw: 8, pitch: 34 },
  { t: E.clic, yaw: 4, pitch: 30 },
  { t: E.historia - 3, yaw: 0, pitch: 30 },
  { t: E.historia, yaw: -12, pitch: 32 },
  { t: E.historia + 3, yaw: -26, pitch: 40 },
  { t: E.n13 - 0.8, yaw: -18, pitch: 38 },
  { t: E.n13 + 0.6, yaw: -10, pitch: -60 },
  { t: E.n14 - 0.4, yaw: -6, pitch: -52 },
  { t: E.n14 + 1.4, yaw: 172, pitch: 12 },
  { t: E.fin, yaw: 182, pitch: 15 },
];

export const camara = crearCamara({
  pistas: [
    {
      desde: 0,
      p: [
        { t: 0, p: [0.3, OJO, -0.8] },
        { t: E.camina, p: [0.3, OJO, -0.8] },
        { t: E.llega, p: [0.08, OJO, -5.0] },
        { t: E.manija, p: [0.05, OJO, -5.4] },
      ],
      o: [
        { t: E.enciende, yaw: 58, pitch: -6 },
        { t: E.manos - 1.6, yaw: 34, pitch: -4 },
        { t: E.manos, yaw: 6, pitch: -42 },
        { t: E.cierre + 0.6, yaw: 2, pitch: -36 },
        { t: E.gogles + 0.6, yaw: 0, pitch: -4 },
        { t: E.camina + 1.6, yaw: 0, pitch: -6 },
        { t: E.llega - 0.6, yaw: -14, pitch: 9 },
        { t: E.manija - 0.2, yaw: -4, pitch: -20 },
        { t: E.abre + 0.3, yaw: -2, pitch: -6 },
      ],
    },
    {
      desde: E.afuera,
      p: [
        { t: E.afuera, p: SALIDA },
        { t: E.caminaA, p: SALIDA },
        { t: E.caminaB, p: DESTINO, lin: true },
      ],
      o: mirarAfuera,
    },
  ],
  cabeza: (t) =>
    t < E.afuera
      ? { amp: 0.7 }
      : { amp: t > E.clic ? 0.55 : 0.8, temblor: t > E.clic ? 0.15 : 0.35, hzPaso: 1.35, respira: 0.55, hzRespira: 0.32 },
  ventanaCuerpo: 0.8,
});

// ── Manos ────────────────────────────────────────────────────────────────────────────────────────────────────────────
const dM: V3 = [0, 0.25, -1];
const nM: V3 = [0, -1, -0.25];
const IZQ_VE: V3 = [-0.1, -0.33, -0.36];
const izq: ClaveMano[] = [
  { t: 0, p: FUERA_I },
  { t: E.manos - 0.4, p: FUERA_I },
  { t: E.manos + 0.3, p: IZQ_VE, d: [0.35, 0.12, -1], n: [0.1, -1, 0.1], g: 0.15 },
  { t: E.cierre - 0.4, p: IZQ_VE, d: [0.35, 0.12, -1], n: [0.1, -1, 0.1], g: 0.25 },
  { t: E.cierre, p: FUERA_I },
  { t: E.fin, p: FUERA_I },
];
const der: ClaveMano[] = [
  { t: 0, p: FUERA_D },
  { t: E.manos - 0.3, p: FUERA_D },
  { t: E.manos + 0.4, p: [0.16, -0.36, -0.3], d: [-0.6, 0.2, -1], n: [-0.3, -1, 0], g: 0.6 },
  { t: E.miton, p: [0.0, -0.29, -0.58], d: [-0.9, 0.1, 0.2], n: [0, -1, 0], g: 0.7 },
  { t: E.miton + 0.6, p: [-0.06, -0.31, -0.42], d: [-0.9, 0.1, 0.2], n: [0, -1, 0], g: 0.75 },
  { t: E.miton + 0.9, p: [0.26, -0.78, -0.1], g: 0.4 },
  { t: E.cierre, p: [0.03, -0.62, -0.26], d: [0, 0.3, -1], n: [-1, 0, 0], g: 0.8 },
  { t: E.gogles - 0.3, p: [0.02, -0.3, -0.24], d: [0, 0.4, -1], n: [-1, 0, 0], g: 0.8 },
  { t: E.gogles + 0.2, p: [0.14, 0.02, -0.2], d: [0, 1, -0.3], n: [0, 0, -1], g: 0.5 },
  { t: E.gogles + 0.8, p: FUERA_D },
  { t: E.manija - 0.6, p: FUERA_D },
  { t: E.manija - 0.1, m: true, p: (t) => puntoManija(t).map((v, i) => v + (i === 1 ? 0.1 : 0)) as V3, d: dM, n: nM, g: 0.2 },
  { t: E.manija + 0.3, m: true, p: (t) => agarrar(puntoManija(t), dM, nM), d: dM, n: nM, g: 0.9 },
  { t: E.abre + 0.2, m: true, p: (t) => agarrar(puntoManija(t), dM, nM), d: dM, n: nM, g: 0.9 },
  { t: E.abre + 0.7, p: [0.14, -0.28, -0.56], d: [0, 1, -0.2], n: [0, 0, -1], g: 0.1 },
  { t: E.afuera - 0.1, p: [0.14, -0.28, -0.56], d: [0, 1, -0.2], n: [0, 0, -1], g: 0.1 },
  { t: E.afuera, p: FUERA_D },
  { t: E.mano, p: FUERA_D },
  { t: E.mano + 0.6, p: [0.2, -0.1, -0.34], d: [0, 1, -0.4], n: [-0.3, 0, -1], g: 0.3 },
  { t: E.clic - 0.2, p: [0.2, 0.22, -0.12], d: [0, 1, 0.2], n: [-0.5, 0, -1], g: 0.6 },
  { t: E.clic + 0.3, p: [0.2, 0.22, -0.12], d: [0, 1, 0.2], n: [-0.5, 0, -1], g: 0.6 },
  { t: E.clic + 1.1, p: FUERA_D },
  { t: E.fin, p: FUERA_D },
];

export const manos = crearManos({ izq, der, camara });

/** Lámpara del casco (0–1): roja afuera hasta el clic. */
export const lampara = (t: number) => (t < E.afuera ? 0 : 1 - suave(E.clic, E.clic + 0.06, t));
/** Aurora (0–1) y cuánto se ven las estrellas. */
export const aurora = (t: number) => suave(E.aurora, E.n11 + 0.6, t);
export const estrellas = (t: number) => 0.25 + 0.75 * suave(E.clic + 0.4, E.aurora + 0.6, t);
/** Hielo que se intuye abajo (0–1). */
export const hielo = (t: number) => suave(E.n13 + 1.0, E.n13 + 3.2, t) * (1 - suave(E.n14 + 0.2, E.n14 + 1.2, t));
