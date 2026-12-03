// Tus manos con guantes, el freno anticaídas y la cola de amarre. Archivo puro (sin three).
// Cada mano tiene cuadros clave en "espacio del cuerpo" (x derecha, y desde el ojo, z adelante negativo; gira con el
// yaw del cuerpo, no con la cabeza, así los vistazos no arrastran las manos) o en el mundo (`m`), para agarrar algo
// que está quieto (rejilla, tapa, anillo). Mientras subes escalera, las manos alternan en los peldaños.
import { yawCuerpo, pose } from './camara';
import { zCable } from './medidas';
import { suave } from './tiempos';

type V3 = [number, number, number];
/** t, posición, rotación (grados, relativa al cuerpo), cierre de la mano 0–1. `m`: posición en el mundo. */
type Clave = { t: number; p: V3; r?: V3; g?: number; m?: boolean };

const FUERA_I: V3 = [-0.24, -0.85, -0.05];
const FUERA_D: V3 = [0.24, -0.85, -0.05];
const PELDANO: V3 = [90, 0, 0];
const APOYO: V3 = [0, 0, 0];
/** Manos sueltas a los lados: dedos abajo, palma hacia el muslo. */
const CUELGA_I: V3 = [-75, 0, 80];
const CUELGA_D: V3 = [-75, 0, -80];
/** Agarrado a la orilla curva del techo (asomado): dedos hacia afuera y abajo, el brazo sube hacia el cuerpo. */
const ORILLA: V3 = [-50, -90, 0];

/** Anillos de anclaje (donde se engancha el mosquetón). */
export const ANILLO_PLATAFORMA: V3 = [0.5, 21.3, -1.88];
export const ANILLO_GONDOLA: V3 = [6.1, 104.86, -1.95];
export const ANILLO_TECHO: V3 = [5.0, 105.04, -0.3];

const IZQ: Clave[] = [
  { t: 0, p: FUERA_I },
  { t: 8.6, p: FUERA_I },
  { t: 9.0, p: [-0.07, -0.47, -0.27], r: [20, 0, 40], g: 0.6 },
  { t: 9.8, p: [-0.06, -0.32, -0.52], r: [40, 0, 30], g: 0.8 },
  { t: 11.6, p: [-0.06, -0.36, -0.52], r: [40, 0, 30], g: 0.8 },
  { t: 12.3, p: [-0.2, -0.6, -0.3], g: 0.5 },
  { t: 13.2, p: [-0.17, 0.05, -0.4], r: PELDANO, g: 1 },
  { t: 19.2, p: [-0.17, 0.2, -0.4], r: PELDANO, g: 1 },
  { t: 20.0, p: [-0.3, 20.03, -1.05], m: true, r: APOYO, g: 0.1 },
  { t: 21.7, p: [-0.3, 20.03, -1.05], m: true, r: APOYO, g: 0.1 },
  { t: 22.3, p: FUERA_I },
  { t: 31.4, p: FUERA_I },
  { t: 37.3, p: [-0.35, 101.06, -0.55], m: true, r: APOYO, g: 0.1 },
  { t: 38.3, p: [-0.35, 101.06, -0.55], m: true, r: APOYO, g: 0.1 },
  { t: 39.0, p: FUERA_I },
  { t: 46.9, p: FUERA_I },
  { t: 47.3, p: [6.33, 103.7, -1.58], m: true, r: PELDANO, g: 1 },
  { t: 48.0, p: [6.33, 104.4, -1.58], m: true, r: PELDANO, g: 1 },
  { t: 50.3, p: [6.33, 104.4, -1.58], m: true, r: PELDANO, g: 1 },
  { t: 50.6, p: [5.6, 104.98, -1.55], m: true, r: [0, 0, 180], g: 0.1 },
  { t: 51.1, p: [5.95, 105.4, -1.55], m: true, r: [-40, 0, 180], g: 0.1 },
  { t: 51.6, p: FUERA_I },
  { t: 53.2, p: FUERA_I },
  { t: 53.6, p: [5.2, 105.03, -0.9], m: true, r: APOYO, g: 0.1 },
  { t: 54.6, p: [5.2, 105.03, -0.9], m: true, r: APOYO, g: 0.1 },
  { t: 55.0, p: FUERA_I },
  { t: 65.2, p: FUERA_I },
  { t: 66.0, p: [3.78, 104.92, -2.06], m: true, r: ORILLA, g: 0.6 },
  { t: 69.4, p: [3.78, 104.92, -2.06], m: true, r: ORILLA, g: 0.65 },
  { t: 70.3, p: FUERA_I },
  { t: 99, p: FUERA_I },
];

const DER: Clave[] = [
  { t: 0, p: FUERA_D },
  { t: 8.6, p: FUERA_D },
  { t: 9.0, p: [0.05, -0.45, -0.27], r: [20, 0, -40], g: 0.8 },
  { t: 9.8, p: [0.0, -0.3, -0.55], r: [40, 0, -30], g: 0.9 },
  { t: 11.0, p: [0.02, -0.5, -0.55], r: [40, 0, -30], g: 1 },
  { t: 11.6, p: [0.02, -0.42, -0.55], r: [40, 0, -30], g: 1 },
  { t: 12.3, p: [0.15, -0.5, -0.35], g: 0.6 },
  { t: 13.2, p: [0.17, 0.2, -0.4], r: PELDANO, g: 1 },
  { t: 19.2, p: [0.17, 0.05, -0.4], r: PELDANO, g: 1 },
  { t: 20.0, p: [0.3, 20.03, -1.05], m: true, r: APOYO, g: 0.1 },
  { t: 21.7, p: [0.3, 20.03, -1.05], m: true, r: APOYO, g: 0.1 },
  { t: 22.3, p: FUERA_D },
  { t: 25.0, p: FUERA_D },
  { t: 25.4, p: [0.36, 20.74, -1.55], m: true, r: [0, 0, -60], g: 0.7 },
  { t: 26.0, p: [-0.1, 20.07, -1.55], m: true, r: APOYO, g: 0.3 },
  { t: 26.5, p: FUERA_D },
  { t: 26.9, p: [0.3, -0.3, -0.3], g: 0.9 },
  { t: 27.3, p: [ANILLO_PLATAFORMA[0] - 0.06, ANILLO_PLATAFORMA[1] - 0.02, ANILLO_PLATAFORMA[2] + 0.08], m: true, r: [60, 0, -20], g: 0.9 },
  { t: 27.6, p: [ANILLO_PLATAFORMA[0] - 0.06, ANILLO_PLATAFORMA[1] - 0.02, ANILLO_PLATAFORMA[2] + 0.08], m: true, r: [60, 0, -20], g: 0.9 },
  { t: 28.0, p: [0.03, 21.2, zCable(21.2) + 0.05], m: true, r: [40, 0, -30], g: 1 },
  { t: 28.3, p: [0.03, 21.2, zCable(21.2) + 0.05], m: true, r: [40, 0, -30], g: 0.4 },
  { t: 28.8, p: FUERA_D },
  { t: 31.4, p: FUERA_D },
  { t: 37.3, p: [0.35, 101.06, -0.55], m: true, r: APOYO, g: 0.1 },
  { t: 38.3, p: [0.35, 101.06, -0.55], m: true, r: APOYO, g: 0.1 },
  { t: 39.0, p: FUERA_D },
  { t: 46.9, p: FUERA_D },
  { t: 47.3, p: [6.33, 103.9, -1.12], m: true, r: PELDANO, g: 1 },
  { t: 47.8, p: [6.33, 104.4, -1.12], m: true, r: PELDANO, g: 1 },
  { t: 48.1, p: [ANILLO_GONDOLA[0] + 0.03, ANILLO_GONDOLA[1] - 0.06, ANILLO_GONDOLA[2] + 0.06], m: true, r: [-60, 0, 160], g: 0.9 },
  { t: 48.6, p: [ANILLO_GONDOLA[0] + 0.03, ANILLO_GONDOLA[1] - 0.06, ANILLO_GONDOLA[2] + 0.06], m: true, r: [-60, 0, 160], g: 0.9 },
  { t: 49.4, p: [5.6, 104.93, -1.35], m: true, r: [-30, 0, 180], g: 1 },
  { t: 49.8, p: [5.6, 104.93, -1.35], m: true, r: [-30, 0, 180], g: 1 },
  { t: 50.6, p: [5.6, 104.98, -1.15], m: true, r: [0, 0, 180], g: 0.1 },
  { t: 51.1, p: [5.95, 105.4, -1.15], m: true, r: [-40, 0, 180], g: 0.1 },
  { t: 51.6, p: FUERA_D },
  { t: 53.3, p: FUERA_D },
  { t: 53.7, p: [5.25, 105.03, -1.65], m: true, r: APOYO, g: 0.1 },
  { t: 54.8, p: [5.25, 105.03, -1.65], m: true, r: APOYO, g: 0.1 },
  { t: 55.5, p: [ANILLO_TECHO[0] + 0.03, ANILLO_TECHO[1] + 0.05, ANILLO_TECHO[2] - 0.03], m: true, r: [50, 0, -20], g: 0.9 },
  { t: 56.3, p: [ANILLO_TECHO[0] + 0.03, ANILLO_TECHO[1] + 0.05, ANILLO_TECHO[2] - 0.03], m: true, r: [50, 0, -20], g: 0.9 },
  { t: 56.9, p: FUERA_D },
  { t: 65.3, p: FUERA_D },
  { t: 66.1, p: [3.3, 104.92, -2.06], m: true, r: ORILLA, g: 0.6 },
  { t: 69.5, p: [3.3, 104.92, -2.06], m: true, r: ORILLA, g: 0.6 },
  { t: 70.3, p: FUERA_D },
  { t: 99, p: FUERA_D },
];

export type Cuerpo = { pos: V3; yaw: number };

/** Marco del cuerpo: posición del ojo y yaw sin vistazos. */
export const cuerpo = (t: number): Cuerpo => ({ pos: pose(t).pos, yaw: yawCuerpo(t) });

/** Del espacio del cuerpo al mundo. */
export const aMundo = (c: Cuerpo, p: V3): V3 => {
  const a = (c.yaw * Math.PI) / 180;
  const cs = Math.cos(a);
  const sn = Math.sin(a);
  // rotación en y: x' = x cos + z sin, z' = −x sin + z cos
  return [c.pos[0] + p[0] * cs + p[2] * sn, c.pos[1] + p[1], c.pos[2] - p[0] * sn + p[2] * cs];
};

const ease = (k: number) => k * k * (3 - 2 * k);
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

export type Mano = { pos: V3; rot: V3; yaw: number; g: number };

/** Subida en escalera: las manos alternan en los peldaños (ventanas y ritmo de camara.ts). */
const escalada = (t: number, lado: -1 | 1): Clave | null => {
  let hz = 0;
  let k = 0;
  if (t >= 14.0 && t < 19.2) {
    hz = 1.25;
    k = suave(13.9, 14.3, t) * (1 - suave(18.9, 19.2, t));
  } else if (t >= 31.4 && t < 37.3) {
    hz = 0.9;
    k = 1 - suave(36.9, 37.3, t);
  }
  if (k <= 0) return null;
  // un ciclo = dos peldaños (una mano cada uno)
  const u = (((t * hz) / 2 + (lado > 0 ? 0.5 : 0)) % 1 + 1) % 1;
  let y: number;
  let z = -0.4;
  let g = 1;
  if (u < 0.72) y = mezcla(0.24, -0.14, u / 0.72);
  else {
    const q = ease((u - 0.72) / 0.28);
    y = mezcla(-0.14, 0.24, q);
    z = -0.4 + 0.07 * Math.sin(q * Math.PI);
    g = 1 - 0.8 * Math.sin(q * Math.PI);
  }
  return { t, p: [lado * 0.17, y, z], r: PELDANO, g: k < 1 ? mezcla(1, g, k) : g };
};

const enMundo = (c: Cuerpo, k: Clave): V3 => (k.m ? k.p : aMundo(c, k.p));

const mano = (t: number, claves: Clave[], lado: -1 | 1): Mano => {
  const c = cuerpo(t);
  const esc = escalada(t, lado);
  if (esc) return { pos: aMundo(c, esc.p), rot: esc.r ?? APOYO, yaw: c.yaw, g: esc.g ?? 1 };
  let i = 0;
  while (i < claves.length - 2 && t > claves[i + 1].t) i++;
  const a = claves[i];
  const b = claves[i + 1];
  const k = ease(Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))));
  const pa = enMundo(c, a);
  const pb = enMundo(c, b);
  const reposo = (k: Clave) => k.r ?? (k.p === FUERA_I ? CUELGA_I : k.p === FUERA_D ? CUELGA_D : APOYO);
  const ra = reposo(a);
  const rb = reposo(b);
  return {
    pos: [mezcla(pa[0], pb[0], k), mezcla(pa[1], pb[1], k), mezcla(pa[2], pb[2], k)],
    rot: [mezcla(ra[0], rb[0], k), mezcla(ra[1], rb[1], k), mezcla(ra[2], rb[2], k)],
    yaw: c.yaw,
    g: mezcla(a.g ?? 0.4, b.g ?? 0.4, k),
  };
};

/** Asomado a la orilla del techo para ver el aspa (0–1): el cuerpo queda atrás, sobre el techo. */
export const asomado = (t: number) => suave(65.3, 65.9, t) * (1 - suave(69.7, 70.3, t));

export const manoIzq = (t: number) => mano(t, IZQ, -1);
export const manoDer = (t: number) => mano(t, DER, 1);

// ── Freno anticaídas (en el cable) y mosquetón de la cola de amarre ─────────────────────────────────────────────
/** Dónde va el freno: en la mano derecha (antes de montarlo), en el cable o en el pecho. */
export const freno = (t: number): { donde: 'mano' | 'cable' | 'pecho'; y: number } => {
  const ojo = (s: number) => pose(s).pos[1];
  if (t < 8.6) return { donde: 'pecho', y: 0 };
  if (t < 9.8) return { donde: 'mano', y: 0 };
  if (t < 28.2) return { donde: 'cable', y: ojo(t) - 0.42 - 0.08 * suave(10.8, 11.6, t) * (1 - suave(11.6, 12.2, t)) };
  if (t < 31.4) return { donde: 'cable', y: ojo(28.2) - 0.42 };
  if (t < 38.0) return { donde: 'cable', y: ojo(t) - 0.42 };
  return { donde: 'cable', y: ojo(38.0) - 0.42 };
};

/** Mosquetón: enganchado a un anillo (posición en el mundo) o colgando del arnés (null). */
export const mosqueton = (t: number): V3 | null => {
  if (t >= 27.4 && t < 31.4) return ANILLO_PLATAFORMA;
  if (t >= 48.2 && t < 55.6) return ANILLO_GONDOLA;
  if (t >= 55.6) return ANILLO_TECHO;
  return null;
};
