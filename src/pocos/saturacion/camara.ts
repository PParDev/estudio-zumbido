// Cámara de casco: dos pistas de cuadros clave (posición y mirada) por tramo —barco y campana / mar— y, encima, la
// cabeza: deriva, pasos, respiración y vaivén del agua. Copia adaptada de src/pocos/aerogenerador/camara.ts.
// Convención: yaw 0 mira a −z; +90 a −x; −90 (270) a +x; 180 a +z.
import { enAgua, suave } from './tiempos';
import type { V3 } from './medidas';

export type Pose = { pos: V3; yaw: number; pitch: number; roll: number; fov: number };
type ClaveP = { t: number; p: V3 };
type ClaveO = { t: number; yaw: number; pitch: number };

export const FOV = 100;

const P_BARCO: ClaveP[] = [
  { t: 3.2, p: [-0.62, -0.18, 2.4] },
  { t: 5.3, p: [-0.62, -0.17, 2.38] },
  { t: 6.3, p: [-0.3, 0.0, 2.5] },
  { t: 7.2, p: [-0.08, 0.2, 2.62] },
  { t: 8.5, p: [0.0, 0.3, 2.5] },
  { t: 9.3, p: [0, 0.5, 1.9] },
  { t: 10.6, p: [-0.12, 0.46, 0.5] },
  { t: 11.4, p: [-0.42, 0.42, -0.1] },
  { t: 13.8, p: [-0.47, 0.41, -0.1] },
  { t: 14.8, p: [0, 0.48, -0.3] },
  { t: 16.0, p: [0.05, 0.46, -0.1] },
  { t: 17.0, p: [0.5, 0.42, 0.3] },
  { t: 19.7, p: [0.55, 0.41, 0.3] },
  { t: 20.5, p: [0.2, 0.36, -0.9] },
  { t: 24.4, p: [0.2, 0.36, -1.0] },
  { t: 25.2, p: [0.1, 0.45, -1.1] },
  { t: 27.2, p: [-0.2, 0.45, -1.85] },
  { t: 27.9, p: [-0.52, 0.42, -2.1] },
  { t: 29.2, p: [-0.56, 0.42, -2.1] },
  { t: 30.1, p: [-0.02, 0.22, -2.25] },
  { t: 30.7, p: [0, 0.06, -2.6] },
  { t: 31.7, p: [0, 0.02, -3.95] },
  { t: 32.4, p: [0, 0.25, -4.6] },
  { t: 33.1, p: [0, 0.3, -4.7] },
  { t: 34.75, p: [0, 0.29, -4.75] },
  { t: 35.3, p: [0, 0.29, -5.4] },
  { t: 37.4, p: [0.02, 0.28, -5.46] },
  { t: 39.2, p: [0, 0.28, -5.4] },
  { t: 40.0, p: [0, -0.2, -4.52] },
  { t: 45.6, p: [0, -0.2, -4.55] },
  { t: 46.3, p: [0, 0.0, -4.5] },
  { t: 47.0, p: [0, -0.24, -4.58] },
  { t: 48.05, p: [0, -0.24, -4.62] },
  { t: 48.2, p: [0, -0.24, -4.8] },
  { t: 48.4, p: [0, -1.1, -5.1] },
];

const O_BARCO: ClaveO[] = [
  { t: 3.2, yaw: -8, pitch: 74 },
  { t: 4.3, yaw: 5, pitch: 78 },
  { t: 5.3, yaw: -12, pitch: 70 },
  { t: 6.0, yaw: -42, pitch: 8 },
  { t: 7.0, yaw: -4, pitch: -8 },
  { t: 8.4, yaw: 3, pitch: -6 },
  { t: 9.2, yaw: 4, pitch: -14 },
  { t: 10.2, yaw: 40, pitch: -8 },
  { t: 11.2, yaw: 88, pitch: -8 },
  { t: 13.7, yaw: 92, pitch: -10 },
  { t: 14.6, yaw: 160, pitch: -12 },
  { t: 15.9, yaw: 196, pitch: -10 },
  { t: 16.9, yaw: 268, pitch: -10 },
  { t: 19.5, yaw: 272, pitch: -12 },
  { t: 20.4, yaw: 271, pitch: -21 },
  { t: 24.2, yaw: 270, pitch: -24 },
  { t: 25.0, yaw: 300, pitch: -14 },
  { t: 26.0, yaw: 352, pitch: -10 },
  { t: 27.2, yaw: 372, pitch: -9 },
  { t: 27.9, yaw: 446, pitch: -8 },
  { t: 29.1, yaw: 450, pitch: -8 },
  { t: 29.9, yaw: 366, pitch: -8 },
  { t: 30.7, yaw: 360, pitch: -10 },
  { t: 31.6, yaw: 360, pitch: -6 },
  { t: 32.3, yaw: 350, pitch: -12 },
  { t: 33.0, yaw: 364, pitch: -6 },
  { t: 34.75, yaw: 360, pitch: -10 },
  { t: 35.3, yaw: 360, pitch: -8 },
  { t: 37.4, yaw: 358, pitch: -5 },
  { t: 39.2, yaw: 360, pitch: -8 },
  { t: 39.95, yaw: 360, pitch: -62 },
  { t: 40.8, yaw: 360, pitch: -62 },
  { t: 41.9, yaw: 360, pitch: -50 },
  { t: 42.7, yaw: 360, pitch: -62 },
  { t: 44.0, yaw: 359, pitch: -66 },
  { t: 45.6, yaw: 361, pitch: -64 },
  { t: 46.3, yaw: 360, pitch: -30 },
  { t: 47.1, yaw: 360, pitch: -52 },
  { t: 48.05, yaw: 360, pitch: -48 },
  { t: 48.4, yaw: 360, pitch: -70 },
];

const P_MAR: ClaveP[] = [
  { t: 48.4, p: [0, 7.9, 3.3] },
  { t: 49.3, p: [0, 6.6, 2.0] },
  { t: 51.2, p: [0, 6.2, 1.2] },
  { t: 56.2, p: [0, 6.0, 1.1] },
  { t: 57.6, p: [0, 3.2, -0.4] },
  { t: 58.6, p: [0, 1.6, -1.75] },
  { t: 59.1, p: [0, 1.5, -2.02] },
  { t: 69.5, p: [0, 1.5, -2.02] },
  { t: 70.4, p: [0, 1.55, -1.75] },
  { t: 73.3, p: [0, 1.55, -1.7] },
  { t: 74.3, p: [0, 2.0, -1.5] },
  { t: 75.4, p: [0, 1.55, -1.7] },
  { t: 76.2, p: [0.5, 1.6, -2.2] },
  { t: 77.2, p: [0.95, 1.8, -3.1] },
  { t: 81.6, p: [0.95, 1.8, -3.1] },
  { t: 82.3, p: [0.95, 1.8, -3.1] },
  { t: 85.0, p: [0.75, 3.7, -0.9] },
  { t: 88.0, p: [0.5, 5.9, 1.1] },
];

const O_MAR: ClaveO[] = [
  { t: 48.4, yaw: 180, pitch: 10 },
  { t: 49.2, yaw: 180, pitch: 52 },
  { t: 50.9, yaw: 183, pitch: 50 },
  { t: 51.5, yaw: 172, pitch: -16 },
  { t: 52.6, yaw: 174, pitch: -18 },
  { t: 53.4, yaw: 170, pitch: -6 },
  { t: 54.6, yaw: 176, pitch: 32 },
  { t: 55.9, yaw: 180, pitch: 46 },
  { t: 56.5, yaw: 175, pitch: 8 },
  { t: 57.3, yaw: 70, pitch: -42 },
  { t: 58.0, yaw: 10, pitch: -44 },
  { t: 58.8, yaw: 0, pitch: -32 },
  { t: 59.3, yaw: 0, pitch: -24 },
  { t: 62.2, yaw: 1, pitch: -25 },
  { t: 63.0, yaw: -3, pitch: -14 },
  { t: 64.8, yaw: 0, pitch: 34 },
  { t: 65.6, yaw: 0, pitch: 30 },
  { t: 66.2, yaw: 0, pitch: -9 },
  { t: 66.6, yaw: 0, pitch: -8 },
  { t: 67.1, yaw: 12, pitch: -4 },
  { t: 67.8, yaw: 0, pitch: -24 },
  { t: 69.4, yaw: 1, pitch: -24 },
  { t: 70.6, yaw: 170, pitch: 38 },
  { t: 71.6, yaw: 182, pitch: 46 },
  { t: 73.3, yaw: 178, pitch: 44 },
  { t: 74.3, yaw: 180, pitch: 52 },
  { t: 75.4, yaw: 180, pitch: 40 },
  { t: 76.2, yaw: 176, pitch: 4 },
  { t: 77.2, yaw: 180, pitch: -38 },
  { t: 78.2, yaw: 178, pitch: -30 },
  { t: 79.4, yaw: 182, pitch: 26 },
  { t: 81.4, yaw: 178, pitch: 32 },
  { t: 82.8, yaw: 172, pitch: 42 },
  { t: 84.6, yaw: 170, pitch: 48 },
  { t: 88.0, yaw: 168, pitch: 52 },
];

const ease = (k: number) => k * k * (3 - 2 * k);
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

const posBase = (t: number, mar: boolean): V3 => {
  const P = mar ? P_MAR : P_BARCO;
  if (t <= P[0].t) return P[0].p;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i];
    const b = P[i + 1];
    if (t <= b.t) {
      const k = ease((t - a.t) / (b.t - a.t));
      return [mezcla(a.p[0], b.p[0], k), mezcla(a.p[1], b.p[1], k), mezcla(a.p[2], b.p[2], k)];
    }
  }
  return P[P.length - 1].p;
};

const mirada = (t: number, mar: boolean): { yaw: number; pitch: number } => {
  const O = mar ? O_MAR : O_BARCO;
  if (t <= O[0].t) return O[0];
  for (let i = 0; i < O.length - 1; i++) {
    const a = O[i];
    const b = O[i + 1];
    if (t <= b.t) {
      const kk = (t - a.t) / (b.t - a.t);
      const k = b.t - a.t < 0.5 ? ease(ease(kk)) : ease(kk);
      return { yaw: mezcla(a.yaw, b.yaw, k), pitch: mezcla(a.pitch, b.pitch, k) };
    }
  }
  return O[O.length - 1];
};

/** Hacia dónde mira el cuerpo: el yaw de la mirada sin los vistazos cortos (promedio de ±0.8 s). */
export const yawCuerpo = (t: number) => {
  let s = 0;
  const mar = enAgua(t);
  for (let i = -4; i <= 4; i++) s += mirada(t + i * 0.2, mar).yaw;
  return s / 9;
};

const ruido = (t: number, s: number) =>
  Math.sin(t * 0.73 + s) * 0.5 + Math.sin(t * 1.37 + s * 2.1) * 0.3 + Math.sin(t * 2.91 + s * 3.7) * 0.2;

export const pose = (t: number): Pose => {
  const mar = enAgua(t);
  const p = posBase(t, mar);
  const m = mirada(t, mar);
  const a = posBase(t - 0.05, mar);
  const b = posBase(t + 0.05, mar);
  const v = mar ? 0 : Math.min(1, Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.1 / 0.9);
  const pasoC = Math.sin(t * Math.PI * 2 * 1.9);
  const respira = Math.sin(t * Math.PI * 2 * 0.27) * (mar ? 0.5 : 0.35);
  // golpe del casco al asentarse
  const golpe = t > 33.85 ? Math.exp(-(t - 33.85) * 9) * Math.sin((t - 33.85) * 60) : 0;
  // vaivén: campana bajando y agua
  const baja = suave(35.3, 35.6, t) * (1 - suave(39.2, 39.8, t));
  const agua = mar ? 1 : 0;
  const quieta = 1 - 0.6 * suave(63.0, 63.4, t) * (1 - suave(66.0, 66.3, t));
  const vy = agua * quieta * 0.035 * Math.sin(t * 0.9) + baja * 0.012 * Math.sin(t * 2.1);
  const vx = agua * quieta * 0.03 * Math.sin(t * 0.63 + 1) + baja * 0.02 * Math.sin(t * 1.5);
  const amp = (1 + 0.6 * agua + 0.8 * baja) * quieta;
  return {
    pos: [p[0] + vx, p[1] + v * 0.018 * pasoC + vy, p[2]],
    yaw: m.yaw + ruido(t, 1) * 0.8 * amp + v * 0.5 * Math.sin(t * Math.PI * 1.9),
    pitch: m.pitch + ruido(t, 2) * 0.6 * amp + v * 0.7 * pasoC + respira - golpe * 1.6,
    roll: ruido(t, 3) * 1.5 * amp + v * 0.8 * Math.sin(t * Math.PI * 1.9 + 0.4) + golpe * 1.2,
    fov: FOV,
  };
};

/** Movimiento de la cámara (0–1) para la compresión. */
export const movimiento = (t: number) => {
  const u = enAgua(t) && !enAgua(t - 1 / 30) ? t + 1 / 30 : t;
  const a = pose(u - 1 / 30);
  const b = pose(u);
  const giro = Math.hypot(b.yaw - a.yaw, b.pitch - a.pitch);
  const des = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1], b.pos[2] - a.pos[2]) * 30;
  return Math.min(1, Math.max(0, (giro - 1.2) / 4) + Math.max(0, (des - 1.5) / 3));
};
