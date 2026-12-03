// Medidas del lugar que comparten la escena, la cámara y las manos (archivo puro, en metros).
// Galería y frente en coordenadas locales (piso en y = 0); en el mundo van en y = Y0.
import type { V3 } from '../_base/util';
import { PASO_ESTACIONES, pisoJaula } from './tiempos';

// ── Ruido de valor (el mismo para la geometría y para poner la mano encima) ───────────────────────────────────────
const hash = (i: number, j: number, s: number) => {
  const x = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453;
  return x - Math.floor(x);
};
const vn = (x: number, y: number, s: number) => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  let fx = x - i;
  let fy = y - j;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = hash(i, j, s);
  const b = hash(i + 1, j, s);
  const c = hash(i, j + 1, s);
  const d = hash(i + 1, j + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
};
/** Relieve de roca: −1…1 aprox. */
export const relieve = (u: number, v: number, s: number) =>
  (vn(u * 1.1, v * 1.1, s) - 0.5) * 1.3 + (vn(u * 2.7, v * 2.7, s + 3) - 0.5) * 0.6;

// ── Jaula (coordenadas de la jaula; el piso baja con pisoJaula) ───────────────────────────────────────────────────
export const JAULA = { x0: -0.75, x1: 0.75, z0: -3.4, z1: -0.4, alto: 2.5 };
export const RIEL = { x: -0.69, y: 1.14 };
/** Donde aprieta la mano derecha el pasamanos (mundo). */
export const pasamanos = (t: number): V3 => [RIEL.x, RIEL.y + pisoJaula(t), -0.7];

// ── Tiro ──────────────────────────────────────────────────────────────────────────────────────────────────────────
export const TIRO = { x: 1.1, zFrente: 0.02, zAtras: -3.8 };
/** Estaciones de nivel: piso de cada una (mundo) y su color, cada vez más cálido. */
export const ESTACIONES = PASO_ESTACIONES.map((t, i) => ({
  y: pisoJaula(t) + 0.15,
  color: ['#e8eeff', '#fff0d8', '#ffe2b8', '#ffd29a', '#ffc27e', '#ffb06a'][i] ?? '#ffb06a',
}));
export const ALTO_ESTACION = 3.0;

// ── Galería y frente (locales) ────────────────────────────────────────────────────────────────────────────────────
export const GAL = { ancho: 1.75, alto: 3.2, baja: [17, 21.5] as [number, number], bajo: 1.78, fondo: 26.5 };
/** Techo (sin relieve) a lo largo de z. */
export const techo = (z: number) => {
  const k = Math.min(1, Math.max(0, (z - GAL.baja[0]) / (GAL.baja[1] - GAL.baja[0])));
  return GAL.alto + (GAL.bajo - GAL.alto) * k * k * (3 - 2 * k);
};
/** Cara de la roca del frente: z de la superficie en (x, y) locales. */
export const caraRoca = (x: number, y: number) => GAL.fondo - 0.09 * relieve(x * 1.6, y * 1.6, 11) - 0.05 * Math.sin(x * 2.1 + y * 0.7);
export const RIELES = [0.2, 0.8];
export const LAMPARAS_GAL: V3[] = [
  [0.1, 3.0, 3.5],
  [0.1, 3.0, 12.5],
  [0.3, 2.6, 19.8],
];
/** Foco de cable del frente (atrás, a la izquierda). */
export const FOCO_FRENTE: V3 = [1.25, 1.35, 21.6];

/** Enfriador: caja a tu derecha junto a la roca, boca que sopla hacia ti. */
export const ENFRIADOR = { x0: -1.62, x1: -1.05, y0: 0.5, y1: 1.5, z0: 25.55, z1: 26.25 };
export const BOCA: V3 = [-0.98, 1.27, 25.98];
const dl = Math.hypot(1, 0.55);
export const CHORRO: V3 = [1 / dl, 0, -0.55 / dl];

/** Punto de la roca donde va el guante (local). */
export const TOQUE = (() => {
  const x = -0.2;
  const y = 1.3;
  return [x, y, caraRoca(x, y)] as V3;
})();
