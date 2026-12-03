// Actuación de Tilo: lo que hace en cada momento, escrito como pistas de cuadros clave (camino, poses, remolino) y
// convertido en un estado completo con `evaluarTilo(act, t)`. Encima de las claves van el caminado (por velocidad),
// la inercia (al frenar la cabeza sigue un poco; el remolino rebota con cada paso), el agacharse sin hundir los pies
// y el parpadeo cada 2–4 s. Todo es función del tiempo: no hay estado entre cuadros (las tablas en caché solo
// guardan cálculos puros).
import { azar, clamp, facil, inercia, mezcla, pista, rad, rampa, type Curva, type V3 } from '../motor/curvas';
import { caminar, rebote, ZANCADA } from './caminar';
import { MED } from './medidas';
import { mezclarPose, pose, type Parcial, type Pose } from './poses';
import { formaRemolino, type ClaveRemolino, type FormaRemolino } from './remolino';

/** Dónde está y hacia dónde mira (yaw en grados: 0 mira a +z, 90 a +x). */
export type ClaveCamino = { t: number; x: number; z: number; yaw: number; curva?: Curva };
export type ClavePose = { t: number; pose: Parcial | Parcial[]; curva?: Curva };

export type Actuacion = {
  camino: ClaveCamino[];
  poses: ClavePose[];
  remolino: ClaveRemolino[];
  /** parpadeos extra (además de los automáticos y de cada cambio de remolino) */
  parpadeos?: number[];
  semilla?: number;
};

export type EstadoTilo = {
  x: number;
  z: number;
  /** radianes */
  yaw: number;
  pose: Pose;
  /** 0 abiertos, 1 cerrados */
  parpadeo: number;
  remolino: FormaRemolino;
};

type Raiz = { x: number; z: number; yaw: number };

export const raizEn = (act: Actuacion, t: number): Raiz => {
  const c = act.camino;
  if (t <= c[0].t) return { x: c[0].x, z: c[0].z, yaw: c[0].yaw };
  for (let i = 0; i < c.length - 1; i++) {
    const a = c[i];
    const b = c[i + 1];
    if (t < b.t) {
      const u = facil((t - a.t) / (b.t - a.t), b.curva);
      return { x: mezcla(a.x, b.x, u), z: mezcla(a.z, b.z, u), yaw: mezcla(a.yaw, b.yaw, u) };
    }
  }
  const z = c[c.length - 1];
  return { x: z.x, z: z.z, yaw: z.yaw };
};

const PASO = 1 / 120;
const tablas = new WeakMap<ClaveCamino[], Float64Array>();

/** Distancia caminada hasta t (tabla en caché por camino; es un cálculo puro). */
const distancia = (act: Actuacion, t: number) => {
  let tabla = tablas.get(act.camino);
  if (!tabla) {
    const fin = act.camino[act.camino.length - 1].t + 1;
    const n = Math.ceil(fin / PASO) + 2;
    tabla = new Float64Array(n);
    let prev = raizEn(act, 0);
    for (let i = 1; i < n; i++) {
      const r = raizEn(act, i * PASO);
      tabla[i] = tabla[i - 1] + Math.hypot(r.x - prev.x, r.z - prev.z);
      prev = r;
    }
    tablas.set(act.camino, tabla);
  }
  const k = clamp(t / PASO, 0, tabla.length - 1);
  const i = Math.min(tabla.length - 2, Math.floor(k));
  return mezcla(tabla[i], tabla[i + 1], k - i);
};

const velocidad = (act: Actuacion, t: number) => {
  const h = 0.04;
  const a = raizEn(act, t - h);
  const b = raizEn(act, t + h);
  return Math.hypot(b.x - a.x, b.z - a.z) / (2 * h);
};

const pesoCaminar = (act: Actuacion, t: number) => rampa(velocidad(act, t), 0.04, 0.3);

const poseClaves = (act: Actuacion, t: number): Pose =>
  pista(
    act.poses.map((k) => ({ t: k.t, v: pose(...(Array.isArray(k.pose) ? k.pose : [k.pose])), curva: k.curva })),
    t,
    mezclarPose,
  );

/** Centro de la cabeza (aproximado, sin brazos ni cara) para la inercia del remolino. */
const cabezaAprox = (act: Actuacion, t: number): V3 => {
  const r = raizEn(act, t);
  const p = poseClaves(act, t);
  const w = pesoCaminar(act, t);
  const y = MED.cuello.y + MED.cabeza.sobreCuello + p.cadY + rebote(distancia(act, t) / ZANCADA) * w;
  const adelante = Math.sin(p.incl + 0.08 * w) * 0.5;
  const yaw = rad(r.yaw);
  return [r.x + adelante * Math.sin(yaw), y, r.z + adelante * Math.cos(yaw)];
};

/** Parpadeo: cierra en 0.06 s, queda 0.03 s, abre en 0.08 s. */
const cierre = (dt: number) => (dt < 0 || dt > 0.17 ? 0 : dt < 0.06 ? dt / 0.06 : dt < 0.09 ? 1 : 1 - (dt - 0.09) / 0.08);

const parpadeo = (act: Actuacion, t: number) => {
  const sem = act.semilla ?? 7;
  let v = 0;
  let tp = 0.9 + azar(0, sem) * 1.2;
  for (let n = 1; tp < t + 0.2 && n < 400; n++) {
    v = Math.max(v, cierre(t - tp));
    tp += 2 + 2 * azar(n, sem);
  }
  for (const e of act.parpadeos ?? []) v = Math.max(v, cierre(t - e));
  for (const k of act.remolino.slice(1)) v = Math.max(v, cierre(t - (k.t - 0.04)));
  return v;
};

/** Dobla rodillas y cadera para que los pies no se hundan cuando Tilo se agacha. */
const agachar = (p: Pose): Pose => {
  if (p.cadY >= 0) return p;
  const a = MED.muslo.largo;
  const b = MED.pantorrilla.largo;
  const d = Math.max(0.05, a + b + p.cadY);
  const k = Math.acos(clamp((d * d - a * a - b * b) / (2 * a * b), -1, 1));
  const alfa = Math.atan2(b * Math.sin(k), a + b * Math.cos(k));
  return { ...p, piernaL: p.piernaL + alfa, piernaR: p.piernaR + alfa, rodillaL: p.rodillaL + k, rodillaR: p.rodillaR + k };
};

export const evaluarTilo = (act: Actuacion, t: number): EstadoTilo => {
  const r = raizEn(act, t);
  const yaw = rad(r.yaw);
  const w = pesoCaminar(act, t);
  let p = caminar(poseClaves(act, t), distancia(act, t) / ZANCADA, w);

  // al frenar, la cabeza y el torso siguen un poco (resorte sobre la aceleración de la raíz)
  const dr = inercia((tt) => {
    const q = raizEn(act, tt);
    return [q.x, 0, q.z];
  }, t, { frec: 2.0, amort: 0.32, ventana: 1.4 });
  const adelante = dr[0] * Math.sin(yaw) + dr[2] * Math.cos(yaw);
  const lado = dr[0] * Math.cos(yaw) - dr[2] * Math.sin(yaw);
  p = { ...p, cabX: p.cabX + adelante * 7, incl: p.incl + adelante * 3.2, cabZ: p.cabZ - lado * 3 };
  p = agachar(p);

  // remolino: resorte con retraso sobre el movimiento de la cabeza, en coordenadas de la cabeza
  const dh = inercia((tt) => cabezaAprox(act, tt), t, { frec: 3.2, amort: 0.26, ventana: 1.0 });
  const k = 2.2;
  const local: V3 = [
    (dh[0] * Math.cos(yaw) - dh[2] * Math.sin(yaw)) * k,
    dh[1] * k * 1.3,
    (dh[0] * Math.sin(yaw) + dh[2] * Math.cos(yaw)) * k,
  ];
  return { x: r.x, z: r.z, yaw, pose: p, parpadeo: parpadeo(act, t), remolino: formaRemolino(act.remolino, t, local) };
};
