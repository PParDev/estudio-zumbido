// Cámara de casco: dos pistas de cuadros clave en tiempo de la historia (posición y mirada) y, encima, la cabeza:
// deriva lenta, cabeceo al caminar (~2 Hz) o al subir (al ritmo de los peldaños), respiración, y temblor del viento
// en el techo. Base: src/liminal/cliente-detras/camara.ts (curvas suaves; giros cortos con curva más dura).
// Convención: yaw 0 mira a −z (la escalera); +90 a −x (el buje); −90 a +x (atrás de la góndola).
import { OJO, zSubiendo } from './medidas';
import { suave } from './tiempos';

export type Pose = { pos: [number, number, number]; yaw: number; pitch: number; roll: number; fov: number };
type ClaveP = { t: number; p: [number, number, number]; lin?: boolean };
type ClaveO = { t: number; yaw: number; pitch: number };

/** Campo de visión vertical del render (el paso de casco lo curva: el centro se acerca, la orilla se dobla). */
export const FOV = 100;

const sube = (y: number): [number, number, number] => [0, y, zSubiendo(y)];

const P: ClaveP[] = [
  // base de la torre
  { t: 3.4, p: [0.15, OJO, -1.05] },
  { t: 7.4, p: [0.08, OJO, -1.1] },
  { t: 12.0, p: [0, 1.62, -1.18] },
  { t: 13.6, p: sube(1.75) },
  { t: 14.0, p: sube(1.95) },
  // subida del primer tramo (comprimida: el tramo de 20 m en 5 s)
  { t: 19.0, p: sube(18.5), lin: true },
  { t: 20.6, p: [0, 20.55, zSubiendo(20.5) + 0.1] },
  { t: 22.2, p: [0.05, 20 + OJO, -0.63] },
  { t: 25.0, p: [0.05, 20 + OJO, -0.66] },
  { t: 30.4, p: [0.05, 20 + OJO - 0.03, -0.66] },
  // último tramo
  { t: 31.4, p: sube(92.0) },
  { t: 37.2, p: sube(99.1), lin: true },
  // góndola
  { t: 38.6, p: [0.15, 101 + OJO, -1.15] },
  { t: 40.0, p: [0.3, 101 + OJO, -1.3] },
  { t: 42.0, p: [0.5, 101 + OJO, -1.55] },
  { t: 46.6, p: [5.3, 101 + OJO, -1.55] },
  { t: 47.4, p: [5.75, 103.2, -1.35] },
  { t: 48.0, p: [5.85, 104.0, -1.35] },
  { t: 51.2, p: [5.85, 104.05, -1.35] },
  // asomarse por la trampilla del techo
  { t: 52.4, p: [5.75, 106.0, -1.35] },
  { t: 59.4, p: [5.75, 106.0, -1.35] },
  // de pie en el techo (y el adelanto)
  { t: 60.4, p: [5.0, 105 + OJO, -0.45] },
  { t: 63.6, p: [5.0, 105 + OJO, -0.45] },
  { t: 65.2, p: [4.6, 105 + OJO, -1.4] },
  // asomado a la orilla derecha para ver el aspa de abajo
  { t: 66.0, p: [4.0, 106.45, -2.6] },
  { t: 69.4, p: [4.0, 106.45, -2.6] },
  { t: 70.2, p: [3.6, 106.6, -1.9] },
  { t: 73.5, p: [1.6, 105 + OJO, -1.8] },
  { t: 99, p: [1.6, 105 + OJO, -1.8] },
];

const O: ClaveO[] = [
  { t: 3.4, yaw: -32, pitch: -6 },
  { t: 4.4, yaw: -24, pitch: -2 },
  { t: 7.4, yaw: -4, pitch: 72 },
  { t: 8.2, yaw: 0, pitch: 70 },
  { t: 8.9, yaw: 0, pitch: -50 },
  { t: 10.4, yaw: 3, pitch: -42 },
  { t: 12.0, yaw: 0, pitch: -38 },
  { t: 13.0, yaw: 0, pitch: -6 },
  { t: 14.0, yaw: 0, pitch: 2 },
  { t: 15.4, yaw: 0, pitch: 6 },
  { t: 16.0, yaw: 0, pitch: 55 },
  { t: 16.7, yaw: 0, pitch: 50 },
  { t: 17.3, yaw: -72, pitch: 2 },
  { t: 18.0, yaw: -8, pitch: 8 },
  { t: 19.0, yaw: 0, pitch: 38 },
  { t: 20.6, yaw: 0, pitch: 10 },
  { t: 21.4, yaw: 0, pitch: -35 },
  { t: 22.2, yaw: 0, pitch: -6 },
  { t: 24.4, yaw: 14, pitch: 4 },
  { t: 25.2, yaw: 0, pitch: -58 },
  { t: 26.4, yaw: 0, pitch: -55 },
  { t: 27.0, yaw: -20, pitch: -15 },
  { t: 27.6, yaw: -19, pitch: -16 },
  { t: 28.0, yaw: 0, pitch: -50 },
  { t: 28.5, yaw: 0, pitch: -45 },
  { t: 29.2, yaw: 0, pitch: 62 },
  { t: 30.4, yaw: 2, pitch: 64 },
  // último tramo
  { t: 31.4, yaw: 0, pitch: 38 },
  { t: 32.6, yaw: 0, pitch: 30 },
  { t: 33.4, yaw: 0, pitch: 6 },
  { t: 34.0, yaw: -65, pitch: 18 },
  { t: 35.0, yaw: -5, pitch: 8 },
  { t: 36.4, yaw: 0, pitch: 30 },
  { t: 37.2, yaw: 0, pitch: 45 },
  // góndola: de izquierda (frente) a derecha (atrás)
  { t: 38.6, yaw: 60, pitch: 2 },
  { t: 39.4, yaw: 90, pitch: -2 },
  { t: 41.6, yaw: -90, pitch: -4 },
  { t: 42.0, yaw: -90, pitch: -6 },
  { t: 44.0, yaw: -70, pitch: -4 },
  { t: 46.0, yaw: -95, pitch: 0 },
  { t: 46.6, yaw: -90, pitch: 25 },
  { t: 47.6, yaw: -90, pitch: 62 },
  { t: 48.0, yaw: -29, pitch: 54 },
  { t: 48.6, yaw: -32, pitch: 54 },
  { t: 49.2, yaw: -90, pitch: 78 },
  { t: 51.2, yaw: -90, pitch: 82 },
  // afuera
  { t: 52.0, yaw: 0, pitch: 30 },
  { t: 52.6, yaw: 70, pitch: 6 },
  { t: 53.4, yaw: 80, pitch: -30 },
  { t: 54.4, yaw: 95, pitch: 5 },
  { t: 55.4, yaw: 137, pitch: -42 },
  { t: 56.4, yaw: 135, pitch: -40 },
  { t: 57.2, yaw: 100, pitch: 0 },
  { t: 59.0, yaw: 95, pitch: 3 },
  { t: 59.6, yaw: 105, pitch: -62 },
  { t: 60.2, yaw: 105, pitch: -55 },
  { t: 60.8, yaw: 110, pitch: 10 },
  { t: 63.4, yaw: 112, pitch: 9 },
  { t: 65.0, yaw: 88, pitch: 8 },
  { t: 65.5, yaw: 100, pitch: -15 },
  { t: 66.0, yaw: 104.6, pitch: -25 },
  { t: 69.0, yaw: 104.6, pitch: -80 },
  { t: 69.4, yaw: 104, pitch: -78 },
  // mirando al mástil: un poco hacia abajo, para que el mástil quede arriba de los subtítulos
  { t: 70.4, yaw: 98, pitch: -14 },
  { t: 73.5, yaw: 96, pitch: -14 },
  { t: 75.6, yaw: 96, pitch: -13 },
  { t: 77.5, yaw: 26, pitch: 20 },
  { t: 79.0, yaw: 8, pitch: 27 },
  { t: 82.4, yaw: 8, pitch: 28 },
  // final: un poco más abajo, para que el mástil quede arriba de los subtítulos
  { t: 84.2, yaw: 110, pitch: -16 },
  { t: 99, yaw: 112, pitch: -16 },
];

const ease = (k: number) => k * k * (3 - 2 * k);
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

const posBase = (t: number): [number, number, number] => {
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

const mirada = (t: number): { yaw: number; pitch: number } => {
  if (t <= O[0].t) return O[0];
  for (let i = 0; i < O.length - 1; i++) {
    const a = O[i];
    const b = O[i + 1];
    if (t <= b.t) {
      const kk = (t - a.t) / (b.t - a.t);
      const k = b.t - a.t < 0.7 ? ease(ease(kk)) : ease(kk);
      return { yaw: mezcla(a.yaw, b.yaw, k), pitch: mezcla(a.pitch, b.pitch, k) };
    }
  }
  return O[O.length - 1];
};

/** Hacia dónde mira el cuerpo: el yaw de la mirada sin los vistazos cortos (promedio de ±1.2 s). */
export const yawCuerpo = (t: number) => {
  let s = 0;
  for (let i = -6; i <= 6; i++) s += mirada(t + i * 0.2).yaw;
  return s / 13;
};

const ruido = (t: number, s: number) =>
  Math.sin(t * 0.73 + s) * 0.5 + Math.sin(t * 1.37 + s * 2.1) * 0.3 + Math.sin(t * 2.91 + s * 3.7) * 0.2;
const ruidoRapido = (t: number, s: number) =>
  Math.sin(t * 7.3 + s) * 0.45 + Math.sin(t * 11.9 + s * 1.7) * 0.35 + Math.sin(t * 17.3 + s * 2.9) * 0.2;

/** Subiendo escalera: ventanas y ritmo (peldaños por segundo). */
const subiendo = (t: number) => {
  if (t >= 14.0 && t < 19.4) return { k: suave(13.8, 14.2, t) * (1 - suave(19.0, 19.4, t)), hz: 1.25 };
  if (t >= 31.4 && t < 37.6) return { k: 1 - suave(37.0, 37.6, t), hz: 0.9 };
  return { k: 0, hz: 1 };
};

export const pose = (t: number): Pose => {
  const p = posBase(t);
  const m = mirada(t);
  const a = posBase(t - 0.05);
  const b = posBase(t + 0.05);
  const v = Math.min(1, Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.1 / 0.9);
  const sub = subiendo(t);
  const pasoC = Math.sin(t * Math.PI * 2 * 2.0);
  const peldano = Math.sin(t * Math.PI * 2 * sub.hz);
  // respiración: más honda al llegar a la plataforma (28.5–30.4) y al final del último tramo
  const resp = 0.35 + 1.1 * suave(28.3, 28.8, t) * (1 - suave(30.2, 30.4, t)) + 0.6 * suave(31.4, 32, t) * (1 - suave(38, 40, t));
  const respira = Math.sin(t * Math.PI * 2 * 0.28) * resp;
  // viento en el techo: temblor rápido con ráfagas (más a 51.2 y a 71.0); casi quieto en "el momento"
  const fuera = suave(51.2, 51.5, t);
  const rafaga = 0.5 + 0.5 * Math.max(0, Math.sin(t * 0.9 + 1.3)) + 1.2 * Math.exp(-Math.abs(t - 51.4) * 2.5) + 1.0 * Math.exp(-Math.abs(t - 71.0) * 2.0);
  const momento = 1 - 0.55 * suave(60.6, 61.2, t) * (1 - suave(65.6, 66.2, t));
  const viento = fuera * rafaga * momento;
  const deriva = 1 - 0.5 * suave(60.6, 61.2, t) * (1 - suave(65.6, 66.2, t));
  const dYaw = ruido(t, 1) * 0.7 * deriva + v * 0.45 * Math.sin(t * Math.PI * 2.0) + sub.k * 0.9 * peldano + viento * 0.35 * ruidoRapido(t, 4);
  const dPitch = ruido(t, 2) * 0.5 * deriva + v * 0.7 * pasoC + sub.k * 1.1 * Math.abs(peldano) + respira + viento * 0.3 * ruidoRapido(t, 5);
  const roll = ruido(t, 3) * 1.4 * deriva + v * 0.8 * Math.sin(t * Math.PI * 2.0 + 0.4) + sub.k * 1.6 * peldano + viento * 0.5 * ruidoRapido(t, 6);
  return {
    pos: [p[0] + sub.k * 0.02 * peldano, p[1] + v * 0.022 * pasoC + sub.k * 0.03 * Math.abs(peldano), p[2]],
    yaw: m.yaw + dYaw,
    pitch: m.pitch + dPitch,
    roll,
    fov: FOV,
  };
};

/** Movimiento de la cámara (0–1) para la compresión: giro en grados por cuadro y desplazamiento. */
export const movimiento = (t: number) => {
  const a = pose(t - 1 / 30);
  const b = pose(t);
  const giro = Math.hypot(b.yaw - a.yaw, b.pitch - a.pitch);
  const des = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1], b.pos[2] - a.pos[2]) * 30;
  return Math.min(1, Math.max(0, (giro - 1.2) / 4) + Math.max(0, (des - 1.5) / 3));
};
