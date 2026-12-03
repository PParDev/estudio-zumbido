// Tus manos. Archivo puro (sin three). Cada clave da la muñeca (`p`), hacia dónde apuntan los dedos (`d`) y hacia dónde
// mira la palma (`n`), en espacio del cuerpo (x derecha, y desde el ojo, z adelante negativo; gira con el yaw del cuerpo)
// o en el mundo (`m`). `p`, `d` y `n` pueden ser funciones del tiempo para seguir a un objeto que se mueve.
import type { V3 } from './util';

export const ESCALA = 1.45;
/** Punto de agarre de la mano en su propio espacio (donde queda la barra que aprieta). */
export const AGARRE: V3 = [0, -0.032, -0.082];

/** Vector fijo o función del tiempo. */
export type F = V3 | ((t: number) => V3);
/** `g`: cierre de la mano (0 abierta, 1 puño). `m`: en el mundo. */
export type ClaveMano = { t: number; p: F; d?: F; n?: F; g?: number; m?: boolean };
type Clave = ClaveMano;
const val = (f: F, t: number): V3 => (typeof f === 'function' ? f(t) : f);

/** Reposo fuera de cuadro. */
export const FUERA_I: V3 = [-0.24, -0.85, -0.05];
export const FUERA_D: V3 = [0.24, -0.85, -0.05];

const norm = (v: V3): V3 => {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
/** Muñeca para que el punto de agarre caiga en `q`. */
export const agarrar = (q: V3, d: V3, n: V3): V3 => {
  const a = norm(d);
  const k = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
  const b = norm([n[0] - a[0] * k, n[1] - a[1] * k, n[2] - a[2] * k]);
  const e1 = -AGARRE[2] * ESCALA;
  const e2 = -AGARRE[1] * ESCALA;
  return [q[0] - a[0] * e1 - b[0] * e2, q[1] - a[1] * e1 - b[1] * e2, q[2] - a[2] * e1 - b[2] * e2];
};

export type Cuerpo = { pos: V3; yaw: number };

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

/** Hombro por omisión, en espacio del cuerpo. */
export const HOMBRO = (_t: number, lado: -1 | 1): V3 => [lado * 0.19, -0.33, 0.06];

const ease = (k: number) => k * k * (3 - 2 * k);
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

export type Mano = { pos: V3; a: { d: V3; n: V3 }; b: { d: V3; n: V3 }; k: number; g: number };

/** Reposo: cuelga a los lados (dedos abajo). */
const ABAJO: V3 = [0, -1, -0.2];

const mano = (t: number, claves: Clave[], c: Cuerpo): Mano => {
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

/** Arma las manos de un video: sus claves, la cámara (de camara.ts) y, si hace falta, otro hombro. */
export const crearManos = (cfg: {
  izq: ClaveMano[];
  der: ClaveMano[];
  camara: { pose: (t: number) => { pos: V3 }; yawCuerpo: (t: number) => number };
  hombro?: (t: number, lado: -1 | 1) => V3;
}) => {
  const cuerpo = (t: number): Cuerpo => ({ pos: cfg.camara.pose(t).pos, yaw: cfg.camara.yawCuerpo(t) });
  return {
    cuerpo,
    izq: (t: number) => mano(t, cfg.izq, cuerpo(t)),
    der: (t: number) => mano(t, cfg.der, cuerpo(t)),
    hombro: cfg.hombro ?? HOMBRO,
  };
};
