// Actuación de Tilo y cámara. Tilo vive dentro de un grupo propio (raíz) que lo lleva de estación en estación del
// terreno de piel y lo encoge en los brincos por la nube de polvo; el camino de Tilo solo da pasos cortos.
import type { ClaveCam } from '../../_base/motor/camara';
import type { Actuacion } from '../../_base/tilo/actuacion';
import { POSES } from '../../_base/tilo/poses';
import { ENTRADA, H, RASCADAS_SONIDO, REGRESO, T } from './tiempos';
import { lerp, lerpV, r01, suave, suma, type V3 } from './util';

// El terreno de piel está lejos del escenario y el set del gancho (micro) más lejos aún
export const TX: V3 = [120, 0, 0];
export const MX: V3 = [-200, 0, 0];
export const tr = (x: number, y: number, z: number): V3 => [TX[0] + x, TX[1] + y, TX[2] + z];

const F = 1 / 30;

// ---------------------------------------------------------------- estaciones del terreno (coordenadas del terreno)
export const SITIO = {
  poroA: [-0.45, 0, -1.9] as V3,
  alfiler: [6, 0, -3] as V3,
  acaroC: [-4.0, 0, 1.0] as V3,
  corte: [-6.5, 0, -7.5] as V3,
  peloE: [1.5, 0, 4.1] as V3,
  acaroF: [4.75, 0, 1.0] as V3,
  reloj: [5.05, 1.75, 0.6] as V3,
  muro: [-1.0, 0, 10.8] as V3,
  pestanas: [-14, 0, 3.0] as V3,
};

// Cortes entre estaciones
export const CORTE = {
  A2: 17.6,
  B: T.n6 - 0.4,
  C: T.n7 - 0.3,
  D: T.n8 - 0.3,
  E: T.n9 - 0.3,
  F: T.n11 - 0.3,
  G: T.n14 - 0.2,
  I: T.n16 - 0.2,
  J: T.n17 - 0.2,
};

// camino corto de Tilo (posición local dentro de su raíz)
const CAMINO: { t: number; x: number; z: number; yaw: number; curva?: 'suave' }[] = [
  { t: 0, x: 0, z: 0, yaw: 12 },
  { t: 7.5, x: 0, z: 0, yaw: 12 },
  { t: 7.95, x: 0, z: 0, yaw: 120, curva: 'suave' },
  { t: 8.3, x: 0, z: 0, yaw: 120 },
  { t: 8.7, x: 0, z: 0, yaw: 15, curva: 'suave' },
  { t: 16.9, x: 0, z: 0, yaw: 15 },
  { t: 17.25, x: 0, z: 0, yaw: 195, curva: 'suave' },
  { t: 17.75, x: -0.15, z: -0.75, yaw: 195, curva: 'suave' },
  { t: 19.8, x: -0.15, z: -0.75, yaw: 195 },
  { t: 20.2, x: -0.1, z: -0.45, yaw: 195, curva: 'suave' },
  { t: CORTE.B - F, x: -0.1, z: -0.45, yaw: 195 },
  { t: CORTE.B, x: -0.1, z: -0.45, yaw: 40 },
  { t: 22.8, x: -0.1, z: -0.45, yaw: 40 },
  { t: 23.3, x: -0.1, z: -0.45, yaw: 52, curva: 'suave' },
  { t: 23.9, x: -0.1, z: -0.45, yaw: 30, curva: 'suave' },
  { t: 24.6, x: -0.1, z: -0.45, yaw: 44, curva: 'suave' },
  { t: CORTE.C - F, x: -0.1, z: -0.45, yaw: 44 },
  { t: CORTE.C, x: -0.1, z: -0.45, yaw: -10 },
  { t: CORTE.D - F, x: -0.1, z: -0.45, yaw: -10 },
  { t: CORTE.D, x: -0.1, z: -0.45, yaw: 5 },
  { t: CORTE.E - F, x: -0.1, z: -0.45, yaw: 5 },
  { t: CORTE.E, x: -0.1, z: -0.45, yaw: 185 },
  { t: 40.6, x: -0.1, z: -0.45, yaw: 185 },
  { t: 41.1, x: 0.12, z: -0.45, yaw: 172, curva: 'suave' },
  { t: 45.5, x: 0.12, z: -0.45, yaw: 172 },
  { t: 46.0, x: 0.12, z: -0.45, yaw: 192, curva: 'suave' },
  { t: CORTE.F - F, x: 0.12, z: -0.45, yaw: 192 },
  { t: CORTE.F, x: 0.12, z: -0.45, yaw: -65 },
  { t: 55.3, x: 0.12, z: -0.45, yaw: -65 },
  { t: 56.2, x: 0.62, z: -1.15, yaw: -65, curva: 'suave' },
  { t: 61.9, x: 0.62, z: -1.15, yaw: -65 },
  { t: 62.8, x: 0.12, z: -0.45, yaw: -60, curva: 'suave' },
  { t: CORTE.G - F, x: 0.12, z: -0.45, yaw: -60 },
  { t: CORTE.G, x: 0.12, z: -0.45, yaw: 0 },
  { t: 72.1, x: 0.12, z: -0.45, yaw: 0 },
  { t: 72.6, x: 0.12, z: -0.45, yaw: -32, curva: 'suave' },
  { t: CORTE.I - F, x: 0.12, z: -0.45, yaw: -32 },
  { t: CORTE.I, x: 0.12, z: -0.45, yaw: 8 },
  { t: CORTE.J - F, x: 0.12, z: -0.45, yaw: 8 },
  { t: CORTE.J, x: 0.12, z: -0.45, yaw: 200 },
  { t: 80.6, x: 0.12, z: -0.45, yaw: 200 },
  { t: 81.0, x: 0.12, z: -0.45, yaw: 214, curva: 'suave' },
  { t: 81.4, x: 0.12, z: -0.45, yaw: 196, curva: 'suave' },
  { t: 81.8, x: 0.12, z: -0.45, yaw: 210, curva: 'suave' },
  { t: 82.2, x: 0.12, z: -0.45, yaw: 200, curva: 'suave' },
  // en el destello del regreso vuelve al centro de su raíz (no se ve)
  { t: REGRESO.flash - F, x: 0.12, z: -0.45, yaw: 200 },
  { t: REGRESO.flash, x: 0, z: 0, yaw: 15 },
  { t: 85.9, x: 0, z: 0, yaw: 15 },
  { t: 86.4, x: 0, z: 0, yaw: -12, curva: 'suave' },
];

// baile de rascadas: un tiempo fuerte cada grupo del 7/8 (2+2+3 corcheas a ~140 por minuto)
export const RASCADAS: number[] = [...RASCADAS_SONIDO];
const YAW_BAILE = [-12, 18, -28, 14, -20, 370, 345, 382, 352, 372, 350];
RASCADAS.forEach((t, i) => {
  if (i === 0) return;
  CAMINO.push({ t, x: 0, z: 0, yaw: YAW_BAILE[Math.min(i, YAW_BAILE.length - 1)], curva: 'suave' });
});
CAMINO.push({ t: H.reflector + 0.35, x: 0, z: 0, yaw: 360 });
CAMINO.push({ t: H.reflector + 0.95, x: 0, z: 0, yaw: 540, curva: 'suave' });

export const localEn = (t: number): [number, number] => {
  let i = 0;
  while (i < CAMINO.length - 1 && CAMINO[i + 1].t <= t) i++;
  const a = CAMINO[i];
  const b = CAMINO[Math.min(i + 1, CAMINO.length - 1)];
  const u = b.t > a.t ? r01(t, a.t, b.t) : 0;
  return [lerp(a.x, b.x, u), lerp(a.z, b.z, u)];
};

// Dónde queda Tilo (los pies) en cada estación, en coordenadas del terreno
const PIES: { t: number; p: V3 }[] = [
  { t: ENTRADA.aterriza, p: [0, 0, 0] },
  { t: CORTE.B, p: [5.0, 0, 0.7] },
  { t: CORTE.C, p: [-3.7, 0, -1.0] },
  { t: CORTE.D, p: [-5.6, 3.2, -7.8] },
  { t: CORTE.E, p: [2.0, 0, 4.65] },
  { t: CORTE.F, p: [5.95, 0, -0.2] },
  { t: CORTE.G, p: [-0.7, 0, 13.5] },
  { t: CORTE.I, p: [-13.6, 0, 6.4] },
  { t: CORTE.J, p: [0.45, 0, 0.3] },
];
// origen de la raíz = pies deseados − paso local en el momento del corte
const ESTACIONES = PIES.map(({ t, p }) => {
  const [lx, lz] = localEn(t);
  return { t, o: tr(p[0] - lx, p[1], p[2] - lz) };
});

// ---------------------------------------------------------------- nube de polvo y brincos
export type Grano = { p: V3; r: number; s: number };
// granos del camino (coordenadas del escenario): sobre cada uno cabe Tilo a escala s
export const GRANOS: Grano[] = [
  { p: [0.0, 0.6, 0.38], r: 0.07, s: 0.45 },
  { p: [-0.14, 0.5, 0.47], r: 0.035, s: 0.22 },
  { p: [-0.23, 0.42, 0.53], r: 0.016, s: 0.1 },
  { p: [-0.28, 0.355, 0.58], r: 0.008, s: 0.05 },
  { p: [-0.3, 0.32, 0.61], r: 0.0045, s: 0.025 },
];
const encima = (g: Grano): V3 => [g.p[0], g.p[1] + g.r * 0.92, g.p[2]];
type Salto = { t0: number; t1: number; a: V3; b: V3; sa: number; sb: number; alto: number };
const PISO: V3 = [0, 0, 0];
const SALTOS_ENTRADA: Salto[] = [
  { t0: ENTRADA.salto, t1: ENTRADA.salto + 0.45, a: PISO, b: encima(GRANOS[0]), sa: 1, sb: 0.45, alto: 0.25 },
  { t0: 13.3, t1: 13.65, a: encima(GRANOS[0]), b: encima(GRANOS[1]), sa: 0.45, sb: 0.22, alto: 0.12 },
  { t0: 14.1, t1: 14.4, a: encima(GRANOS[1]), b: encima(GRANOS[2]), sa: 0.22, sb: 0.1, alto: 0.055 },
  { t0: 14.8, t1: 15.05, a: encima(GRANOS[2]), b: encima(GRANOS[3]), sa: 0.1, sb: 0.05, alto: 0.03 },
  { t0: 15.35, t1: ENTRADA.flash, a: encima(GRANOS[3]), b: encima(GRANOS[4]), sa: 0.05, sb: 0.025, alto: 0.012 },
];
const SALTOS_REGRESO: Salto[] = [
  { t0: REGRESO.flash + 0.12, t1: REGRESO.flash + 0.37, a: encima(GRANOS[3]), b: encima(GRANOS[2]), sa: 0.05, sb: 0.1, alto: 0.03 },
  { t0: REGRESO.flash + 0.47, t1: REGRESO.flash + 0.72, a: encima(GRANOS[2]), b: encima(GRANOS[1]), sa: 0.1, sb: 0.22, alto: 0.05 },
  { t0: REGRESO.flash + 0.8, t1: REGRESO.flash + 1.03, a: encima(GRANOS[1]), b: encima(GRANOS[0]), sa: 0.22, sb: 0.45, alto: 0.1 },
  { t0: REGRESO.flash + 1.1, t1: REGRESO.piso, a: encima(GRANOS[0]), b: PISO, sa: 0.45, sb: 1, alto: 0.12 },
];
// grano grande que flota en el terreno para el regreso
export const GRANO_TERRENO: V3 = [0.75, 2.0, 0.5];

const enSaltos = (t: number, saltos: Salto[]) => {
  for (let i = saltos.length - 1; i >= 0; i--) {
    const s = saltos[i];
    if (t >= s.t0) {
      const u = r01(t, s.t0, s.t1);
      const p = lerpV(s.a, s.b, u);
      p[1] += s.alto * 4 * u * (1 - u);
      return { p, s: lerp(s.sa, s.sb, suave(u)), enAire: u > 0 && u < 1 };
    }
  }
  return null;
};

export type Raiz = { p: V3; s: number; inclina: number; meneo?: number; mundo: 'micro' | 'escenario' | 'terreno' };
export const raizEn = (t: number): Raiz => {
  if (t < ENTRADA.salto) {
    const inclina = 0.08 * (1 - r01(t, 3.0, 3.8));
    return { p: [0, 0, 0], s: 1, inclina, mundo: 'escenario' };
  }
  if (t < ENTRADA.flash) {
    const r = enSaltos(t, SALTOS_ENTRADA);
    return { p: r ? r.p : PISO, s: r ? r.s : 1, inclina: 0, mundo: 'escenario' };
  }
  if (t < ENTRADA.aterriza) {
    const u = r01(t, ENTRADA.flash, ENTRADA.aterriza);
    const [lx, lz] = localEn(t);
    return { p: tr(-lx, 2.9 * (1 - u * u), 0.3 * (1 - u) - lz), s: 1, inclina: 0, mundo: 'terreno' };
  }
  if (t < REGRESO.salto) {
    let o = ESTACIONES[0].o;
    for (const e of ESTACIONES) if (t >= e.t) o = e.o;
    return { p: o, s: 1, inclina: 0, mundo: 'terreno' };
  }
  if (t < REGRESO.flash) {
    const oJ = ESTACIONES[ESTACIONES.length - 1].o;
    const [lx, lz] = localEn(t);
    const u = r01(t, REGRESO.salto, REGRESO.flash);
    const destino = suma(tr(GRANO_TERRENO[0], GRANO_TERRENO[1] + 0.45, GRANO_TERRENO[2]), [-lx, 0, -lz]);
    const p = lerpV(oJ, destino, u);
    p[1] += 0.8 * 4 * u * (1 - u);
    return { p, s: 1, inclina: 0, mundo: 'terreno' };
  }
  if (t < REGRESO.piso) {
    const r = enSaltos(t, SALTOS_REGRESO);
    return { p: r ? r.p : encima(GRANOS[3]), s: r ? r.s : 0.05, inclina: 0, mundo: 'escenario' };
  }
  // remate: rebote del baile y caravana
  let bota = 0;
  let meneo = 0;
  RASCADAS.forEach((b) => {
    if (t >= b && t < b + 0.3) bota = Math.max(bota, Math.sin(((t - b) / 0.3) * Math.PI) * 0.035);
    // sacudida corta de comezón en cada rascada
    if (t >= b && t < b + 0.4) meneo = Math.sin((t - b) * 2 * Math.PI * 9) * 0.05 * (1 - (t - b) / 0.4);
  });
  const caravana = r01(t, H.caravana - 0.15, H.caravana + 0.35) * (1 - r01(t, H.caravana + 0.9, H.caravana + 1.3));
  return { p: [0, bota, 0], s: 1, inclina: -0.42 * suave(caravana), meneo, mundo: 'escenario' };
};

// ---------------------------------------------------------------- actuación
const P = POSES;
const poses: Actuacion['poses'] = [
  { t: 0, pose: P.neutral },
  { t: 3.4, pose: P.duda },
  { t: 5.5, pose: P.sorpresa },
  { t: 6.6, pose: P.neutral },
  { t: 7.5, pose: P.anticipa },
  { t: 8.4, pose: P.senalar },
  { t: 9.3, pose: P.frustracion },
  { t: 9.95, pose: P.neutral },
  { t: 10.25, pose: P.senalar },
  { t: 10.65, pose: P.anticipa },
  { t: 10.95, pose: { ...P.sorpresa, bocaAbre: 0.5 } },
  { t: 11.9, pose: P.duda },
  { t: 12.1, pose: P.anticipa },
];
// brincos: se agacha antes, se estira en el aire, cae
const brincos = (despegues: number[], aterrizajes: number[]) => {
  despegues.forEach((d, i) => {
    poses.push({ t: d - 0.16, pose: P.anticipa });
    poses.push({ t: d + 0.05, pose: P.celebrar });
    poses.push({ t: aterrizajes[i], pose: P.anticipa });
    poses.push({ t: aterrizajes[i] + 0.18, pose: P.neutral });
  });
};
brincos(
  SALTOS_ENTRADA.map((s) => s.t0),
  SALTOS_ENTRADA.map((s) => s.t1),
);
poses.push({ t: ENTRADA.aterriza, pose: P.anticipa });
poses.push(
  { t: ENTRADA.aterriza + 0.25, pose: P.neutral },
  { t: 16.6, pose: P.duda },
  { t: 17.1, pose: P.neutral },
  { t: 18.2, pose: P.duda },
  { t: 19.85, pose: { ...P.sorpresa, bocaAbre: 0.6 } },
  { t: 20.35, pose: P.frustracion },
  // alfiler
  { t: CORTE.B + 0.1, pose: P.sorpresa },
  { t: 21.9, pose: P.senalar },
  { t: 23.0, pose: P.senalar },
  { t: 23.7, pose: P.duda },
  { t: 24.5, pose: P.senalar },
  { t: 25.2, pose: P.frustracion },
  // ácaro de perfil
  { t: CORTE.C + 0.1, pose: P.sorpresa },
  { t: 26.9, pose: P.senalar },
  { t: 28.2, pose: P.contento },
  { t: 29.2, pose: P.senalar },
  { t: 30.6, pose: P.contento },
  { t: 31.1, pose: P.neutral },
  // poro partido
  { t: CORTE.D + 0.1, pose: P.duda },
  { t: 32.6, pose: P.sorpresa },
  { t: 34.0, pose: P.duda },
  { t: 35.3, pose: P.sorpresa },
  { t: 37.05, pose: { ...P.frustracion, bocaAbre: 0.55 } },
  { t: 37.8, pose: P.neutral },
  { t: 38.1, pose: P.duda },
  // noche
  { t: CORTE.E + 0.1, pose: P.duda },
  { t: 39.7, pose: P.sorpresa },
  { t: 40.9, pose: P.anticipa },
  { t: 42.1, pose: P.duda },
  { t: 43.3, pose: P.sorpresa },
  { t: 44.45, pose: { ...P.frustracion, bocaAbre: 0.4 } },
  { t: 45.3, pose: P.duda },
  { t: 46.7, pose: P.anticipa },
  { t: 48.1, pose: P.sorpresa },
  { t: 49.5, pose: P.duda },
  // reloj y globo
  { t: CORTE.F + 0.1, pose: P.duda },
  { t: 51.6, pose: P.senalar },
  { t: 52.6, pose: P.contento },
  { t: 53.6, pose: P.duda },
  { t: 54.6, pose: P.sorpresa },
  { t: 55.4, pose: P.anticipa },
  { t: 56.8, pose: P.frustracion },
  { t: 59.05, pose: { ...P.sorpresa, bocaAbre: 0.6 } },
  { t: 59.6, pose: P.anticipa },
  { t: 61.0, pose: P.sorpresa },
  { t: 62.1, pose: P.contento },
  { t: 63.0, pose: P.frustracion },
  // diecinueve
  { t: CORTE.G + 0.1, pose: P.neutral },
  { t: 64.6, pose: P.duda },
  { t: 66.0, pose: P.sorpresa },
  { t: 67.3, pose: P.duda },
  { t: 68.4, pose: P.anticipa },
  { t: T.exclama, pose: P.entendio },
  { t: T.exclama + 0.8, pose: P.contento },
  // bebés
  { t: T.n15 + 0.9, pose: P.duda },
  { t: 73.4, pose: P.senalar },
  { t: 75.5, pose: P.contento },
  { t: 75.9, pose: P.frustracion },
  // pestañas
  { t: CORTE.I + 0.1, pose: P.sorpresa },
  { t: 76.8, pose: P.frustracion },
  { t: 77.5, pose: { ...P.sorpresa, bocaAbre: 0.7 } },
  // regreso a los poros
  { t: CORTE.J + 0.1, pose: P.neutral },
  { t: 79.6, pose: P.duda },
  { t: 80.5, pose: P.senalar },
  { t: 82.0, pose: P.contento },
  { t: REGRESO.salto - 0.25, pose: P.anticipa },
  { t: REGRESO.salto + 0.05, pose: P.celebrar },
);
brincos(
  SALTOS_REGRESO.map((s) => s.t0),
  SALTOS_REGRESO.map((s) => s.t1),
);
poses.push({ t: REGRESO.flash, pose: P.neutral });
poses.push({ t: REGRESO.piso + 0.25, pose: P.neutral }, { t: 86.0, pose: P.duda });
const BAILE = [P.duda, P.celebrar, P.senalar, P.frustracion, P.duda, P.contento, P.senalar, P.celebrar, P.duda, P.frustracion, P.senalar];
// cada rascada: la mano va y viene dos veces (duda = mano a la cara) con la sacudida del cuerpo
RASCADAS.forEach((t, i) => {
  const otra = BAILE[(i + 1) % BAILE.length];
  poses.push({ t, pose: P.duda }, { t: t + 0.13, pose: otra }, { t: t + 0.26, pose: P.duda }, { t: t + 0.42, pose: otra });
});
poses.push(
  { t: H.reflector, pose: { ...P.sorpresa, bocaAbre: 0.5 } },
  { t: H.reflector + 0.25, pose: P.duda },
  { t: H.reflector + 0.85, pose: P.sorpresa },
  { t: H.caravana - 0.3, pose: P.anticipa },
  { t: H.caravana, pose: P.contento },
);
poses.sort((a, b) => a.t - b.t);

const parpadeos: number[] = [];
for (let t = 1.2; t < 94; t += 2.7) parpadeos.push(t);

export const TILO: Actuacion = {
  semilla: 5,
  camino: CAMINO.map((c) => ({ t: c.t, x: c.x, z: c.z, yaw: c.yaw, ...(c.curva ? { curva: c.curva } : {}) })),
  poses,
  remolino: [
    { t: 0, estado: 'normal' },
    { t: H.duda, estado: 'duda' },
    { t: T.exclama, estado: 'entendio' },
    { t: T.n15 + 2.0, estado: 'normal' },
    { t: 77.6, estado: 'erizado' },
    { t: 78.6, estado: 'normal' },
    { t: H.caravana, estado: 'entendio' },
  ],
  parpadeos,
};

// ---------------------------------------------------------------- cámara
const c = (t: number, pos: V3, mira: V3, mm: number, curva?: 'suave'): ClaveCam => ({ t, pos, mira, mm, ...(curva ? { curva } : {}) });
export const CAMARA: ClaveCam[] = [
  // gancho: de la cara de Tilo hacia atrás (tapado por la toma micro hasta ~1.7 s)
  c(0, [-0.72, 0.92, 1.45], [0.05, 0.72, 0.1], 42),
  c(1.6, [-0.75, 0.92, 1.5], [0.05, 0.72, 0.1], 42),
  c(3.7, [-1.25, 1.0, 1.9], [0.12, 0.76, 0.2], 32, 'suave'),
  c(7.4, [-1.1, 1.0, 1.75], [0.1, 0.7, 0.15], 33, 'suave'),
  c(10.2, [-0.85, 0.98, 1.45], [0.14, 0.68, 0.32], 34, 'suave'),
  c(11.6, [-0.8, 0.96, 1.38], [0.14, 0.7, 0.38], 34, 'suave'),
  c(12.2, [-0.8, 0.96, 1.38], [0.14, 0.7, 0.38], 34),
  // terreno: caída
  c(ENTRADA.flash, tr(1.8, 4.6, 3.6), tr(0, 1.6, 0), 30),
  c(16.6, tr(1.2, 1.5, 3.0), tr(0, 0.55, 0), 33, 'suave'),
  c(CORTE.A2 - F, tr(1.05, 1.45, 2.8), tr(0, 0.55, 0), 33, 'suave'),
  // A: del otro lado del poro
  c(CORTE.A2, tr(0.25, 0.95, -4.1), tr(-0.3, 0.55, -1.2), 35),
  c(CORTE.B - F, tr(0.2, 0.9, -3.7), tr(-0.3, 0.55, -1.2), 35, 'suave'),
  // B: alfiler
  c(CORTE.B, tr(4.2, 1.15, 4.6), tr(5.6, 2.0, -2.4), 24),
  c(CORTE.C - F, tr(4.25, 1.15, 4.2), tr(5.6, 2.0, -2.4), 24, 'suave'),
  // C: ácaro de perfil
  c(CORTE.C, tr(-4.0, 0.95, 3.2), tr(-3.95, 0.75, 0.0), 30),
  c(CORTE.D - F, tr(-4.0, 0.92, 2.95), tr(-3.95, 0.75, 0.0), 30, 'suave'),
  // D: poro partido
  c(CORTE.D, tr(-6.15, 3.3, -1.7), tr(-6.05, 2.75, -7.5), 30),
  c(CORTE.E - F, tr(-6.15, 3.25, -2.2), tr(-6.05, 2.75, -7.5), 30, 'suave'),
  // E: noche
  c(CORTE.E, tr(1.4, 3.0, -1.9), tr(1.45, 0.7, 3.0), 28),
  c(CORTE.F - F, tr(1.4, 2.9, -1.4), tr(1.45, 0.7, 3.0), 28, 'suave'),
  // F: reloj de arena y globo
  c(CORTE.F, tr(5.1, 1.5, 4.7), tr(5.25, 1.25, 0.3), 30),
  c(CORTE.G - F, tr(5.1, 1.45, 4.3), tr(5.25, 1.25, 0.3), 30, 'suave'),
  // G: diecinueve caras y respuesta
  c(CORTE.G, tr(-0.95, 2.1, 18.0), tr(-0.95, 1.25, 10.8), 30),
  c(T.diecinueve - 0.2, tr(-0.95, 2.1, 17.8), tr(-0.95, 1.25, 10.8), 30, 'suave'),
  c(T.exclama - 0.1, tr(-0.75, 1.8, 17.3), tr(-0.75, 1.15, 12.0), 30, 'suave'),
  c(T.n15 + 0.5, tr(-0.75, 1.8, 17.3), tr(-0.75, 1.15, 12.0), 30),
  c(T.n15 + 1.2, tr(-1.25, 1.9, 17.6), tr(-1.3, 1.2, 11.5), 30, 'suave'),
  c(CORTE.I - F, tr(-1.25, 1.9, 17.3), tr(-1.3, 1.2, 11.5), 30, 'suave'),
  // I: pestañas
  c(CORTE.I, tr(-13.6, 1.5, 11.2), tr(-13.75, 2.2, 3.5), 26),
  c(CORTE.J - F, tr(-13.6, 1.5, 10.7), tr(-13.75, 2.2, 3.5), 26, 'suave'),
  // J: vuelven a los poros
  c(CORTE.J, tr(0.45, 1.15, -3.5), tr(0.0, 0.55, -0.2), 32),
  c(REGRESO.salto, tr(0.45, 1.15, -3.2), tr(0.0, 0.55, -0.2), 32, 'suave'),
  c(REGRESO.flash, tr(1.6, 2.2, -2.6), tr(0.6, 2.0, 0.4), 34, 'suave'),
  // escenario: rascadas, telón y caravana
  c(REGRESO.piso, [-0.85, 0.95, 1.6], [0.05, 0.62, 0.2], 35),
  c(86.3, [-1.05, 1.0, 1.95], [0.0, 0.68, 0.1], 35, 'suave'),
  c(H.telon - 0.15, [-0.95, 1.0, 1.82], [0.0, 0.7, 0.1], 35, 'suave'),
  c(H.telon + 0.5, [-1.45, 1.55, 2.75], [0.0, 1.15, -0.5], 30, 'suave'),
  c(H.reflector + 0.8, [-1.45, 1.55, 2.75], [0.0, 1.15, -0.5], 30),
  c(H.reflector + 0.8 + F, [0.25, 1.0, -3.4], [0, 0.72, 0.2], 38),
  c(95, [0.2, 0.95, -3.0], [0, 0.72, 0.2], 38, 'suave'),
];

// cámara que sigue a Tilo en los brincos: la distancia va con su escala (Tilo siempre del mismo tamaño)
export const camaraBrinco = (p: V3, s: number) => ({
  pos: [p[0] - 0.95 * s, p[1] + 0.9 * s, p[2] + 1.55 * s] as V3,
  mira: [p[0], p[1] + 0.5 * s, p[2]] as V3,
});
export const pesoBrinco = (t: number) => {
  if (t < ENTRADA.flash) return suave(r01(t, 12.0, 12.6));
  if (t >= REGRESO.flash && t < REGRESO.piso + 0.5) return 1 - suave(r01(t, REGRESO.piso - 0.05, REGRESO.piso + 0.4));
  return 0;
};
