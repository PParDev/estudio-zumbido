// Cámara de casco: cuadros clave de posición y de mirada por pista y, encima, la cabeza (deriva, pasos, respiración,
// vaivén, escalera, viento). Archivo puro.
// Convención: yaw 0 mira a −z; +90 a −x; −90 (270) a +x; 180 a +z. pitch + arriba. Grados y metros.
import { suave } from './tiempos';
import type { V3 } from './util';

export type Pose = { pos: V3; yaw: number; pitch: number; roll: number; fov: number };
/** `lin`: tramo a velocidad constante (elevador, subir escalera). */
export type ClaveP = { t: number; p: V3; lin?: boolean };
export type ClaveO = { t: number; yaw: number; pitch: number };
/** Una pista por lugar: vale desde `desde` hasta la siguiente (el corte queda tapado por negro, burbujas, etc.). */
export type Pista = { desde: number; p: ClaveP[]; o: ClaveO[] };

/** Estado de la cabeza en el segundo t; todo es opcional. */
export type Cabeza = {
  /** Amplitud de la deriva (1 normal; 0.4 casi quieto; 1.6 flotando). */
  amp?: number;
  /** 0 apaga el balanceo de los pasos (flotando). Por omisión sale de la velocidad. */
  pasos?: number;
  /** Pasos por segundo y su tamaño (1 = 1.8 cm). */
  hzPaso?: number;
  respira?: number;
  hzRespira?: number;
  /** Desplazamiento extra en x, y (metros): vaivén del agua, de un vehículo. */
  vaiven?: [number, number];
  /** Subiendo escalera: 0–1 y peldaños por segundo. */
  escalera?: { k: number; hz: number };
  /** Temblor rápido (viento, motor): 0–1. */
  temblor?: number;
  /** Grados extra (golpes). */
  dPitch?: number;
  dRoll?: number;
  dFov?: number;
};

const ease = (k: number) => k * k * (3 - 2 * k);
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
const ruido = (t: number, s: number) =>
  Math.sin(t * 0.73 + s) * 0.5 + Math.sin(t * 1.37 + s * 2.1) * 0.3 + Math.sin(t * 2.91 + s * 3.7) * 0.2;
const ruidoRapido = (t: number, s: number) =>
  Math.sin(t * 7.3 + s) * 0.45 + Math.sin(t * 11.9 + s * 1.7) * 0.35 + Math.sin(t * 17.3 + s * 2.9) * 0.2;

const enPos = (P: ClaveP[], t: number): V3 => {
  if (t <= P[0].t) return P[0].p;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i];
    const b = P[i + 1];
    if (t <= b.t) {
      const kk = (t - a.t) / (b.t - a.t);
      const k = b.lin ? kk : ease(kk);
      return [mezcla(a.p[0], b.p[0], k), mezcla(a.p[1], b.p[1], k), mezcla(a.p[2], b.p[2], k)];
    }
  }
  return P[P.length - 1].p;
};
const enMirada = (O: ClaveO[], t: number, brusco: number): { yaw: number; pitch: number } => {
  if (t <= O[0].t) return O[0];
  for (let i = 0; i < O.length - 1; i++) {
    const a = O[i];
    const b = O[i + 1];
    if (t <= b.t) {
      const kk = (t - a.t) / (b.t - a.t);
      const k = b.t - a.t < brusco ? ease(ease(kk)) : ease(kk);
      return { yaw: mezcla(a.yaw, b.yaw, k), pitch: mezcla(a.pitch, b.pitch, k) };
    }
  }
  return O[O.length - 1];
};

export const crearCamara = (cfg: {
  pistas: Pista[];
  fov?: number;
  cabeza?: (t: number) => Cabeza;
  /** Giros más cortos que esto (s) arrancan y frenan de golpe. */
  brusco?: number;
  /** El cuerpo sigue la mirada promediada en ± esta ventana (s): los vistazos cortos no arrastran las manos. */
  ventanaCuerpo?: number;
}) => {
  const FOV = cfg.fov ?? 100;
  const brusco = cfg.brusco ?? 0.5;
  const n = Math.round((cfg.ventanaCuerpo ?? 0.8) / 0.2);
  const cual = (t: number) => {
    let k = 0;
    cfg.pistas.forEach((p, i) => {
      if (t >= p.desde - 1e-6) k = i;
    });
    return k;
  };
  const yawCuerpo = (t: number) => {
    const O = cfg.pistas[cual(t)].o;
    let s = 0;
    for (let i = -n; i <= n; i++) s += enMirada(O, t + i * 0.2, brusco).yaw;
    return s / (2 * n + 1);
  };
  const pose = (t: number): Pose => {
    const { p: P, o: O } = cfg.pistas[cual(t)];
    const h = cfg.cabeza?.(t) ?? {};
    const p = enPos(P, t);
    const m = enMirada(O, t, brusco);
    const a = enPos(P, t - 0.05);
    const b = enPos(P, t + 0.05);
    const v = h.pasos === 0 ? 0 : Math.min(1, Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.1 / 0.9) * (h.pasos ?? 1);
    const hz = h.hzPaso ?? 1.9;
    const pasoC = Math.sin(t * Math.PI * 2 * hz);
    const respira = Math.sin(t * Math.PI * 2 * (h.hzRespira ?? 0.27)) * (h.respira ?? 0.35);
    const amp = h.amp ?? 1;
    const e = h.escalera ?? { k: 0, hz: 1 };
    const pel = Math.sin(t * Math.PI * 2 * e.hz);
    const w = h.temblor ?? 0;
    const [vx, vy] = h.vaiven ?? [0, 0];
    return {
      pos: [p[0] + vx + e.k * 0.02 * pel, p[1] + v * 0.018 * pasoC + vy + e.k * 0.03 * Math.abs(pel), p[2]],
      yaw: m.yaw + ruido(t, 1) * 0.8 * amp + v * 0.5 * Math.sin(t * Math.PI * hz) + e.k * 0.9 * pel + w * 0.35 * ruidoRapido(t, 4),
      pitch: m.pitch + ruido(t, 2) * 0.6 * amp + v * 0.7 * pasoC + respira + (h.dPitch ?? 0) + e.k * 1.1 * Math.abs(pel) + w * 0.3 * ruidoRapido(t, 5),
      roll: ruido(t, 3) * 1.5 * amp + v * 0.8 * Math.sin(t * Math.PI * hz + 0.4) + (h.dRoll ?? 0) + e.k * 1.6 * pel + w * 0.5 * ruidoRapido(t, 6),
      fov: FOV + (h.dFov ?? 0),
    };
  };
  /** Movimiento de la cámara (0–1) para la compresión. */
  const movimiento = (t: number) => {
    const u = cual(t) !== cual(t - 1 / 30) ? t + 1 / 30 : t;
    const a = pose(u - 1 / 30);
    const b = pose(u);
    const giro = Math.hypot(b.yaw - a.yaw, b.pitch - a.pitch);
    const des = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1], b.pos[2] - a.pos[2]) * 30;
    return Math.min(1, Math.max(0, (giro - 1.2) / 4) + Math.max(0, (des - 1.5) / 3));
  };
  return { pose, yawCuerpo, movimiento };
};
export type Camara = ReturnType<typeof crearCamara>;

/** Vaivén suave (agua, barco): metros. */
export const vaivenAgua = (t: number, k = 1): [number, number] => [k * 0.03 * Math.sin(t * 0.63 + 1), k * 0.035 * Math.sin(t * 0.9)];
/** Ventana 0→1→0 con subida y bajada suaves. */
export const ventana = (a: number, b: number, t: number, sube = 0.4, baja = 0.4) => suave(a, a + sube, t) * (1 - suave(b - baja, b, t));
