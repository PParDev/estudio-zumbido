// Tus manos. Archivo puro (sin three). Cada clave da la muñeca (`p`), hacia dónde apuntan los dedos (`d`) y hacia dónde
// mira la palma (`n`), en espacio del cuerpo (x derecha, y desde el ojo, z adelante negativo; gira con el yaw del cuerpo)
// o en el mundo (`m`). `p`, `d` y `n` pueden ser funciones del tiempo para seguir a un objeto que se mueve.
import { pose, yawCuerpo } from './camara';
import { ESCLUSA, HUECO, VOLANTE, type V3 } from './medidas';
import { charola, escotillaPiso, jalon, puertaEsclusa, suave, volanteEsclusa } from './tiempos';

export const ESCALA = 1.45;
/** Punto de agarre de la mano en su propio espacio (donde queda la barra que aprieta). */
export const AGARRE: V3 = [0, -0.032, -0.082];

type F = V3 | ((t: number) => V3);
type Clave = { t: number; p: F; d?: F; n?: F; g?: number; m?: boolean };
const val = (f: F, t: number): V3 => (typeof f === 'function' ? f(t) : f);

const FUERA_I: V3 = [-0.24, -0.85, -0.05];
const FUERA_D: V3 = [0.24, -0.85, -0.05];

const norm = (v: V3): V3 => {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
/** Muñeca para que el punto de agarre caiga en `q`. */
const agarrar = (q: V3, d: V3, n: V3): V3 => {
  const a = norm(d);
  const k = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
  const b = norm([n[0] - a[0] * k, n[1] - a[1] * k, n[2] - a[2] * k]);
  const e1 = -AGARRE[2] * ESCALA;
  const e2 = -AGARRE[1] * ESCALA;
  return [q[0] - a[0] * e1 - b[0] * e2, q[1] - a[1] * e1 - b[1] * e2, q[2] - a[2] * e1 - b[2] * e2];
};

// ── Esclusa de comida ──
const VOL_E = 0.115;
/** Punto del volante de la esclusa (ángulo en grados desde +z hacia arriba), con la puerta en su giro. */
export const puntoEsclusa = (ang: number, t: number): V3 => {
  const a = (ang * Math.PI) / 180;
  const f = (puertaEsclusa(t) * 112 * Math.PI) / 180;
  const u = ESCLUSA.r + 0.02 + VOL_E * Math.cos(a); // desde la bisagra, sobre la puerta
  const w = 0.1; // hacia adentro del tubo
  const zb = ESCLUSA.z - ESCLUSA.r - 0.02;
  return [ESCLUSA.x - u * Math.sin(f) - w * Math.cos(f), ESCLUSA.y + VOL_E * Math.sin(a), zb + u * Math.cos(f) - w * Math.sin(f)];
};
const D_E: V3 = [0.9, 0.1, -0.3];
const N_E: V3 = [0.1, -0.5, -0.85];
const manoEsclusa = (t: number): V3 => {
  const gira = t < 21.06 ? volanteEsclusa(t) : volanteEsclusa(t) - 80;
  return agarrar(puntoEsclusa(55 - gira, t), D_E, N_E);
};
export const posCharola = (t: number): V3 => {
  const k = charola(t);
  const a = Math.min(1, k);
  const b = Math.max(0, k - 1);
  return [1.14 - 0.42 * a + 0.06 * b, ESCLUSA.y - 0.09 + 0.02 * a - 0.17 * b, ESCLUSA.z];
};
const manoCharola = (lado: 1 | -1) => (t: number): V3 => {
  const c = posCharola(t);
  return [c[0] - 0.16, c[1] - 0.035, c[2] + lado * 0.1];
};

// ── Escotilla del piso ──
export const puntoTapa = (u: number, w: number, x: number, t: number): V3 => {
  const f = (escotillaPiso(t) * Math.PI) / 180;
  return [x, -1.1 + w * Math.cos(f) + u * Math.sin(f), HUECO.bisagra + u * Math.cos(f) - w * Math.sin(f)];
};
const manoTapa = (lado: 1 | -1) => (t: number): V3 => agarrar(puntoTapa(0.64, 0.1, lado * 0.1, t), [0, -0.45, -0.9], [0, -0.9, 0.45]);

// ── Volante de la válvula: agarre a las 2 y a las 10, se mueve con el jalón ──
const angMano = (lado: 1 | -1, t: number) => ((lado > 0 ? 28 : 152) - jalon(t).ang + 10) * (Math.PI / 180);
const radial = (lado: 1 | -1, t: number): V3 => [Math.cos(angMano(lado, t)), Math.sin(angMano(lado, t)), 0];
const dVol = (lado: 1 | -1) => (t: number): V3 => {
  const r = radial(lado, t);
  return [-r[0] * 0.1, -r[1] * 0.1 + 0.15, -1];
};
const nVol = (lado: 1 | -1) => (t: number): V3 => {
  const r = radial(lado, t);
  return [-r[0], -r[1], -0.15];
};
const manoVol = (lado: 1 | -1) => (t: number): V3 => {
  const r = radial(lado, t);
  const s = 1 + 0.18 * jalon(t).suelta;
  return agarrar([r[0] * VOLANTE.r * s, VOLANTE.y + r[1] * VOLANTE.r * s, VOLANTE.z + 0.03 * jalon(t).suelta], dVol(lado)(t), nVol(lado)(t));
};

const vol = (lado: 1 | -1, t: number, g = 0.66): Clave => ({ t, p: manoVol(lado), d: dVol(lado), n: nVol(lado), g, m: true });

/** Agarre de la manguera con la derecha: pulgar arriba. */
const DM: V3 = [0.05, 0.25, -1];
const NM: V3 = [-1, 0, -0.1];

const IZQ: Clave[] = [
  { t: 0, p: FUERA_I },
  { t: 3.2, p: [-0.62, 0.0, 1.95], d: [0.1, 0.3, 1], n: [0, 1, 0], g: 0.2, m: true },
  { t: 3.9, p: [-0.6, 0.145, 2.1], d: [0.12, 0.12, 1], n: [0, 1, 0], g: 0.0, m: true },
  { t: 4.9, p: [-0.6, 0.145, 2.1], d: [0.12, 0.12, 1], n: [0, 1, 0], g: 0.0, m: true },
  { t: 5.6, p: [-0.62, -0.1, 1.8], d: [0.1, 0.0, 1], n: [0, 1, 0], g: 0.2, m: true },
  { t: 6.0, p: FUERA_I },
  { t: 22.9, p: FUERA_I },
  { t: 23.4, p: manoCharola(-1), d: [1, 0, 0.15], n: [0, 1, 0.2], g: 0.25, m: true },
  { t: 24.9, p: manoCharola(-1), d: [1, 0, 0.15], n: [0, 1, 0.2], g: 0.25, m: true },
  { t: 25.4, p: FUERA_I },
  { t: 29.9, p: FUERA_I },
  { t: 30.3, p: [-0.16, -0.27, -2.86], d: [0.05, -0.1, -1], n: [0, -1, 0], g: 0.4, m: true },
  { t: 30.85, p: [-0.16, -0.27, -2.86], d: [0.05, -0.1, -1], n: [0, -1, 0], g: 0.4, m: true },
  { t: 31.2, p: FUERA_I },
  { t: 39.7, p: FUERA_I },
  { t: 40.2, p: [-0.21, -1.02, -4.74], d: [0.15, -0.35, -1], n: [0, -1, 0.3], g: 0.15, m: true },
  { t: 40.75, p: [-0.21, -1.02, -4.74], d: [0.15, -0.35, -1], n: [0, -1, 0.3], g: 0.15, m: true },
  { t: 40.95, p: manoTapa(-1), d: [0, -0.45, -0.9], n: [0, -0.9, 0.45], g: 0.9, m: true },
  { t: 41.7, p: manoTapa(-1), d: [0, 0.2, -0.9], n: [0, -0.9, -0.2], g: 0.8, m: true },
  { t: 42.2, p: FUERA_I },
  { t: 42.5, p: FUERA_I },
  { t: 43.1, p: [-0.36, -1.06, -4.68], d: [0.1, 0, -1], n: [0, -1, 0], g: 0.15, m: true },
  { t: 45.8, p: [-0.36, -1.06, -4.68], d: [0.1, 0, -1], n: [0, -1, 0], g: 0.15, m: true },
  { t: 48.05, p: [-0.36, -1.06, -4.66], d: [0.1, 0, -1], n: [0, -1, 0], g: 0.15, m: true },
  { t: 48.35, p: [-0.26, -0.3, -0.35], d: [0, 0.3, -1], n: [0, -1, -0.3], g: 0.2 },
  { t: 49.2, p: FUERA_I },
  { t: 56.5, p: FUERA_I },
  { t: 57.2, p: [-0.2, -0.3, -0.42], d: [-0.2, 0.1, -1], n: [0.2, -1, 0], g: 0.15 },
  { t: 58.4, p: [-0.2, -0.28, -0.42], d: [-0.2, 0.1, -1], n: [0.2, -1, 0], g: 0.15 },
  vol(-1, 59.0),
  vol(-1, 69.5),
  { t: 70.1, p: FUERA_I },
  { t: 76.6, p: FUERA_I },
  { t: 77.2, p: [-0.15, -0.64, -0.3], d: [0.1, -0.15, -1], n: [0, -1, 0.1], g: 0.2 },
  { t: 99, p: [-0.15, -0.64, -0.3], d: [0.1, -0.15, -1], n: [0, -1, 0.1], g: 0.2 },
];

const DER: Clave[] = [
  { t: 0, p: FUERA_D },
  { t: 10.6, p: FUERA_D },
  { t: 11.2, p: [-1.09, 0.16, -0.36], d: [-0.05, 1, 0.12], n: [-1, 0, 0], g: 0.0, m: true },
  { t: 12.0, p: [-1.09, 0.16, -0.36], d: [-0.05, 1, 0.12], n: [-1, 0, 0], g: 0.0, m: true },
  { t: 12.35, p: [-0.86, 0.2, -0.26], d: [-0.7, 0.4, 0.5], n: [0.1, -0.8, -0.5], g: 0.3, m: true },
  { t: 12.6, p: [-0.89, 0.215, -0.24], d: [-0.7, 0.4, 0.5], n: [0.1, -0.8, -0.5], g: 0.3, m: true },
  { t: 12.8, p: [-0.86, 0.2, -0.26], d: [-0.7, 0.4, 0.5], n: [0.1, -0.8, -0.5], g: 0.3, m: true },
  { t: 13.0, p: [-0.89, 0.215, -0.24], d: [-0.7, 0.4, 0.5], n: [0.1, -0.8, -0.5], g: 0.3, m: true },
  { t: 13.4, p: [-0.86, 0.2, -0.26], d: [-0.7, 0.4, 0.5], n: [0.1, -0.8, -0.5], g: 0.3, m: true },
  { t: 14.0, p: FUERA_D },
  { t: 16.8, p: FUERA_D },
  { t: 17.5, p: [0.87, 0.16, 0.6], d: [0.9, 0.3, -0.3], n: [-0.1, -0.8, -0.6], g: 0.7, m: true },
  { t: 18.2, p: [0.9, 0.18, 0.59], d: [0.9, 0.3, -0.3], n: [-0.1, -0.8, -0.6], g: 0.7, m: true },
  { t: 18.65, p: [0.9, 0.09, 0.595], d: [0.9, 0.3, -0.3], n: [-0.1, -0.8, -0.6], g: 0.7, m: true },
  { t: 19.1, p: [0.86, 0.03, 0.63], d: [0.9, 0.2, -0.3], n: [-0.1, -0.8, -0.6], g: 0.7, m: true },
  { t: 19.6, p: FUERA_D },
  { t: 20.2, p: FUERA_D },
  { t: 20.6, p: manoEsclusa, d: D_E, n: N_E, g: 0.9, m: true },
  { t: 22.05, p: manoEsclusa, d: D_E, n: N_E, g: 0.9, m: true },
  { t: 22.6, p: manoCharola(1), d: [1, 0, -0.15], n: [0, 1, -0.2], g: 0.25, m: true },
  { t: 24.9, p: manoCharola(1), d: [1, 0, -0.15], n: [0, 1, -0.2], g: 0.25, m: true },
  { t: 25.4, p: FUERA_D },
  { t: 29.9, p: FUERA_D },
  { t: 30.3, p: [0.16, -0.27, -2.86], d: [-0.05, -0.1, -1], n: [0, -1, 0], g: 0.4, m: true },
  { t: 30.85, p: [0.16, -0.27, -2.86], d: [-0.05, -0.1, -1], n: [0, -1, 0], g: 0.4, m: true },
  { t: 31.2, p: FUERA_D },
  { t: 39.7, p: FUERA_D },
  { t: 40.2, p: [0.21, -1.02, -4.74], d: [-0.15, -0.35, -1], n: [0, -1, 0.3], g: 0.5, m: true },
  { t: 40.5, p: [0.27, -1.02, -4.76], d: [-0.35, -0.35, -1], n: [0, -1, 0.3], g: 0.5, m: true },
  { t: 40.75, p: [0.21, -1.02, -4.74], d: [-0.15, -0.35, -1], n: [0, -1, 0.3], g: 0.5, m: true },
  { t: 40.95, p: manoTapa(1), d: [0, -0.45, -0.9], n: [0, -0.9, 0.45], g: 0.9, m: true },
  { t: 41.7, p: manoTapa(1), d: [0, 0.2, -0.9], n: [0, -0.9, -0.2], g: 0.8, m: true },
  { t: 42.2, p: FUERA_D },
  { t: 43.4, p: FUERA_D },
  { t: 44.0, p: [0.07, -1.06, -4.9], d: [-0.05, -0.75, -0.75], n: [0, -0.7, 0.7], g: 0.1, m: true },
  { t: 44.5, p: [0.03, -1.06, -4.93], d: [-0.2, -0.7, -0.75], n: [0, -0.7, 0.7], g: 0.1, m: true },
  { t: 45.0, p: [0.1, -1.06, -4.9], d: [0.1, -0.7, -0.75], n: [0, -0.7, 0.7], g: 0.1, m: true },
  { t: 45.6, p: [0.36, -1.06, -4.68], d: [-0.1, 0, -1], n: [0, -1, 0], g: 0.15, m: true },
  { t: 48.05, p: [0.36, -1.06, -4.66], d: [-0.1, 0, -1], n: [0, -1, 0], g: 0.15, m: true },
  { t: 48.35, p: [0.26, -0.3, -0.35], d: [0, 0.3, -1], n: [0, -1, -0.3], g: 0.2 },
  { t: 49.2, p: FUERA_D },
  { t: 50.7, p: FUERA_D },
  { t: 51.3, p: [0.06, -0.16, -0.43], d: [-0.8, 0.5, -0.15], n: [0.1, -0.25, -1], g: 0.3 },
  { t: 52.6, p: [0.05, -0.15, -0.43], d: [-0.8, 0.52, -0.15], n: [0.1, -0.25, -1], g: 0.15 },
  { t: 53.2, p: [0.13, -0.14, -0.42], d: DM, n: NM, g: 0.9 },
  { t: 54.0, p: [0.13, -0.12, -0.42], d: DM, n: NM, g: 0.9 },
  { t: 54.8, p: [0.1, 0.06, -0.42], d: DM, n: NM, g: 0.92 },
  { t: 56.0, p: [0.1, 0.14, -0.42], d: DM, n: NM, g: 0.92 },
  { t: 56.6, p: FUERA_D },
  { t: 57.2, p: [0.22, -0.28, -0.42], d: [0.2, 0.1, -1], n: [-0.2, -1, 0], g: 0.15 },
  { t: 58.4, p: [0.22, -0.28, -0.42], d: [0.2, 0.1, -1], n: [-0.2, -1, 0], g: 0.15 },
  vol(1, 59.0),
  vol(1, 62.3),
  { t: 62.75, p: [0.36, -0.2, -0.34], d: [-0.1, 1, -0.1], n: [-0.8, 0, 0.5], g: 0.45 },
  { t: 63.0, p: [0.36, -0.05, -0.1], d: [-0.1, 1, 0.1], n: [-0.8, 0, 0.5], g: 0.45 },
  { t: 66.4, p: [0.36, -0.05, -0.1], d: [-0.1, 1, 0.1], n: [-0.8, 0, 0.5], g: 0.45 },
  { t: 66.7, p: [0.26, -0.3, -0.3], d: [0, 0.3, -1], n: [-0.5, -1, 0], g: 0.4 },
  vol(1, 67.4),
  vol(1, 69.5),
  { t: 70.1, p: FUERA_D },
  { t: 72.4, p: FUERA_D },
  { t: 73.1, p: [0.11, 0.14, -0.42], d: DM, n: NM, g: 0.92 },
  { t: 74.3, p: [0.11, 0.05, -0.42], d: DM, n: NM, g: 0.92 },
  { t: 75.3, p: [0.11, 0.1, -0.42], d: DM, n: NM, g: 0.92 },
  { t: 76.0, p: FUERA_D },
  { t: 76.6, p: FUERA_D },
  { t: 77.2, p: [0.15, -0.64, -0.3], d: [-0.1, -0.15, -1], n: [0, -1, 0.1], g: 0.2 },
  { t: 79.0, p: [0.15, -0.64, -0.3], d: [-0.1, -0.15, -1], n: [0, -1, 0.1], g: 0.2 },
  { t: 79.6, p: FUERA_D },
  { t: 82.0, p: FUERA_D },
  { t: 82.7, p: [0.12, 0.16, -0.44], d: DM, n: NM, g: 0.92 },
  { t: 83.9, p: [0.12, 0.02, -0.38], d: DM, n: NM, g: 0.92 },
  { t: 84.9, p: [0.12, 0.16, -0.44], d: DM, n: NM, g: 0.92 },
  { t: 86.2, p: [0.12, 0.02, -0.38], d: DM, n: NM, g: 0.92 },
  { t: 87.4, p: [0.12, 0.16, -0.44], d: DM, n: NM, g: 0.92 },
  { t: 99, p: [0.12, 0.1, -0.42], d: DM, n: NM, g: 0.92 },
];

/** La derecha sostiene la manguera (0–1): la manguera pasa por la mano. */
export const sostiene = (t: number) => suave(52.8, 53.2, t) * (1 - suave(56.0, 56.3, t)) + suave(72.7, 73.1, t) * (1 - suave(75.4, 75.7, t)) + suave(82.3, 82.7, t);

export type Cuerpo = { pos: V3; yaw: number };
export const cuerpo = (t: number): Cuerpo => ({ pos: pose(t).pos, yaw: yawCuerpo(t) });

export const girar = (c: Cuerpo, p: V3): V3 => {
  const a = (c.yaw * Math.PI) / 180;
  const cs = Math.cos(a);
  const sn = Math.sin(a);
  return [p[0] * cs + p[2] * sn, p[1], -p[0] * sn + p[2] * cs];
};
/** Del espacio del cuerpo al mundo. */
export const aMundo = (c: Cuerpo, p: V3): V3 => {
  const r = girar(c, p);
  return [c.pos[0] + r[0], c.pos[1] + r[1], c.pos[2] + r[2]];
};

/** Hombro en espacio del cuerpo: al gatear por el túnel va más alto y atrás (no atraviesa el piso del túnel). */
export const hombro = (t: number, lado: -1 | 1): V3 => {
  const g = suave(29.8, 30.4, t) * (1 - suave(31.8, 32.3, t));
  // acostado: el hombro queda hacia los pies, no debajo del ojo
  const a = 1 - suave(5.3, 6.0, t);
  return [lado * 0.19, -0.33 + 0.16 * g + 0.25 * a, 0.06 + 0.12 * g - 0.66 * a];
};

const ease = (k: number) => k * k * (3 - 2 * k);
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

export type Mano = { pos: V3; a: { d: V3; n: V3 }; b: { d: V3; n: V3 }; k: number; g: number };

/** Reposo: cuelga a los lados (dedos abajo). */
const ABAJO: V3 = [0, -1, -0.2];

const mano = (t: number, claves: Clave[]): Mano => {
  const c = cuerpo(t);
  let i = 0;
  while (i < claves.length - 2 && t > claves[i + 1].t) i++;
  const a = claves[i];
  const b = claves[i + 1];
  const k = ease(Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))));
  const pos = (q: Clave): V3 => (q.m ? val(q.p, t) : aMundo(c, val(q.p, t)));
  const dir = (f: F, q: Clave): V3 => {
    const v = val(f, t);
    return q.m ? v : girar(c, v);
  };
  const o = (q: Clave) => ({ d: dir(q.d ?? ABAJO, q), n: dir(q.n ?? [0, 0, 1], q) });
  const pa = pos(a);
  const pb = pos(b);
  return {
    pos: [mezcla(pa[0], pb[0], k), mezcla(pa[1], pb[1], k), mezcla(pa[2], pb[2], k)],
    a: o(a),
    b: o(b),
    k,
    g: mezcla(a.g ?? 0.4, b.g ?? 0.4, k),
  };
};

export const manoIzq = (t: number) => mano(t, IZQ);
export const manoDer = (t: number) => mano(t, DER);
