// Actuación de Tilo y cámara de "aranas". Tilo nunca cambia: solo se mueve su grupo (acostado en la hamaca, sentado,
// encogido en la viga) desde afuera, con un "porta" que lo envuelve.
import type { ClaveCam } from '../../_base/motor/camara';
import type { Actuacion } from '../../_base/tilo/actuacion';
import { POSES } from '../../_base/tilo/poses';
import { alturaHamaca, HILO_X, VIGA, VIGA_ARRIBA } from './corredor';
import { mx, mx3, pista, rp, sv, type P3 } from './util';
import { T } from './tiempos';

// ---- mundo de la araña: Tilo y el gis chiquitos, encima de la viga, de frente a la cámara (que mira hacia +z) ----
export const ESCALA_A = 0.1;
export const ORIGEN_A: P3 = [0.22, VIGA_ARRIBA, VIGA.z];
/** del mundo de la araña (unidades de Tilo, girado 180°) al mundo */
export const L = (p: P3): P3 => [ORIGEN_A[0] - ESCALA_A * p[0], ORIGEN_A[1] + ESCALA_A * p[1], ORIGEN_A[2] - ESCALA_A * p[2]];

// ---- dónde está la cadera de Tilo en cada momento ----
const CADERA = 0.35; // de los pies a la cadera
const HIP_X = 0.08;
export const HIP_HAMACA: P3 = [HIP_X, alturaHamaca(HIP_X) + 0.22, VIGA.z];
const HIP_VIGA: P3 = [ORIGEN_A[0], ORIGEN_A[1] + CADERA * ESCALA_A, ORIGEN_A[2]];

export type Porta = { pos: P3; reclina: number; yaw: number; escala: number; roll: number; enHamaca: number; gira: number };

const bezier = (a: P3, c: P3, b: P3, u: number): P3 => mx3(mx3(a, c, u), mx3(c, b, u), u);

/** reclina: 0 acostado, π/2 derecho */
export const porta = (t: number): Porta => {
  const reclina = pista(
    [
      [0, 0.7],
      [T.mmf - 0.1, 0.7],
      [T.mmf + 0.3, 0.8],
      [T.n4 - 0.2, 0.8],
      [T.n4 + 0.5, 1.25],
      [T.congela, 1.25],
    ],
    t,
  );
  const subir0 = T.congela + 0.3;
  const subir1 = T.arriba;
  const bajar0 = T.descongela;
  const bajar1 = T.descongela + 1.3;
  if (t < subir0) {
    const gira = pista([[0, 0.6], [T.n4 - 0.2, 0.6], [T.n4 + 0.5, 0.3]], t);
    return { pos: HIP_HAMACA, reclina, yaw: -Math.PI / 2, escala: 1, roll: 0, enHamaca: 1, gira };
  }
  if (t < subir1) {
    const u = sv(rp(t, subir0, subir1));
    return {
      pos: bezier(HIP_HAMACA, [HIP_X + 0.05, 2.3, VIGA.z + 0.05], HIP_VIGA, u),
      reclina: mx(1.25, Math.PI / 2, sv(rp(t, subir0, subir0 + 0.8))),
      yaw: mx(-Math.PI / 2, -Math.PI, sv(rp(t, subir0 + 0.3, subir1))),
      escala: Math.exp(mx(0, Math.log(ESCALA_A), u)),
      roll: 0,
      enHamaca: 1 - u,
      gira: 0,
    };
  }
  if (t < bajar0) {
    // en la viga; se tambalea con los temblores
    const tamb = rp(t, T.n7 + 4.2, T.n7 + 4.5) * (1 - rp(t, T.n7 + 5.6, T.n7 + 6.0));
    return { pos: HIP_VIGA, reclina: Math.PI / 2, yaw: -Math.PI, escala: ESCALA_A, roll: Math.sin(t * 11) * 0.12 * tamb, enHamaca: 0, gira: 0 };
  }
  const reclinaRemate = pista(
    [
      [bajar1, 0.75],
      [T.remate, 0.75],
      [T.remate + 0.6, 0.62],
      [T.mosquito + 0.6, 0.62],
      [T.mosquito + 1.1, 0.75],
      [T.fin, 0.75],
    ],
    t,
  );
  if (t < bajar1) {
    const u = sv(rp(t, bajar0, bajar1));
    return {
      pos: bezier(HIP_VIGA, [HIP_X + 0.1, 2.1, VIGA.z + 0.05], HIP_HAMACA, u),
      reclina: mx(Math.PI / 2, 0.62, sv(rp(t, bajar1 - 0.6, bajar1))),
      yaw: mx(-Math.PI, -Math.PI / 2, sv(rp(t, bajar0, bajar0 + 0.9))),
      escala: Math.exp(mx(Math.log(ESCALA_A), 0, u)),
      roll: 0,
      enHamaca: u,
      gira: 0.6 * sv(rp(t, bajar1 - 0.6, bajar1)),
    };
  }
  // ronquido falso: la hamaca tiembla
  const ronca = rp(t, T.ronquido, T.ronquido + 0.2) * (1 - rp(t, T.ronquido + 2.4, T.ronquido + 2.7));
  const p: P3 = [HIP_HAMACA[0], HIP_HAMACA[1] + Math.sin(t * 38) * 0.008 * ronca, HIP_HAMACA[2]];
  return { pos: p, reclina: reclinaRemate, yaw: -Math.PI / 2, escala: 1, roll: Math.sin(t * 29) * 0.03 * ronca, enHamaca: 1, gira: 0.6 };
};

/** centro de la cabeza y hacia dónde mira la cara (en la hamaca: cabeza hacia +x) */
export const cabezaEnHamaca = (reclina: number) => {
  const c: P3 = [HIP_X + 0.35 * Math.cos(reclina), HIP_HAMACA[1] + 0.35 * Math.sin(reclina), VIGA.z];
  const n: P3 = [-Math.sin(reclina), Math.cos(reclina), 0];
  return { c, n };
};

// ---- Tilo: poses, remolino y parpadeos ----
const ojosCerrados = (a: number, b: number) => {
  const l: number[] = [];
  for (let x = a; x < b; x += 0.06) l.push(Math.round(x * 100) / 100);
  return l;
};
const conBoca = (pose: typeof POSES.neutral, bocaAbre: number) => ({ ...pose, bocaAbre });

export const TILO: Actuacion = {
  semilla: 11,
  camino: [
    { t: 0, x: 0, z: 0, yaw: 0 },
    // en el plano de la casa (mundo de la araña): entra caminando y sigue un caminito
    { t: T.n10 + 0.4, x: 0, z: 0, yaw: 0 },
    { t: T.n10 + 1.0, x: 0, z: -0.3, yaw: 180, curva: 'suave' },
    { t: T.n10 + 3.0, x: 0.2, z: -1.3, yaw: 170, curva: 'suave' },
    { t: T.n10 + 5.2, x: -0.3, z: -2.4, yaw: 200, curva: 'suave' },
    { t: T.n11 - 0.2, x: -0.3, z: -2.4, yaw: 0, curva: 'suave' },
    // regresa a la viga
    { t: T.s2 + 2.3, x: -0.3, z: -2.4, yaw: 0 },
    { t: T.s2 + 2.8, x: -0.3, z: -2.3, yaw: 160, curva: 'suave' },
    { t: T.n12 + 1.6, x: 0, z: -0.1, yaw: 170, curva: 'suave' },
    { t: T.n12 + 2.2, x: 0, z: 0, yaw: 0, curva: 'suave' },
    // voltea a ver la moneda y regresa
    { t: T.n15 + 0.9, x: 0, z: 0, yaw: 0 },
    { t: T.n15 + 1.4, x: 0, z: 0, yaw: 35, curva: 'suave' },
    { t: T.n16 - 0.4, x: 0, z: 0, yaw: 35 },
    { t: T.n16 + 0.3, x: 0, z: 0, yaw: 0, curva: 'suave' },
  ],
  poses: [
    { t: 0, pose: { ...POSES.neutral, ojos: 0, bocaAbre: 0.62, bocaCurva: 0 } },
    { t: T.despierta - 0.25, pose: { ...POSES.neutral, ojos: 0, bocaAbre: 0.62, bocaCurva: 0 } },
    { t: T.despierta, pose: conBoca(POSES.sorpresa, 0.4) },
    { t: T.mmf, pose: { ...POSES.sorpresa, bocaAbre: 0, adelL: 2.4, adelR: 2.4, codoL: 1.2, codoR: 1.2, abreL: -0.35, abreR: -0.35, manoL: 0, manoR: 0 } },
    { t: T.mmf + 0.6, pose: { ...POSES.duda, bocaAbre: 0, adelL: 2.4, adelR: 2.4, codoL: 1.2, codoR: 1.2, abreL: -0.35, abreR: -0.35, manoL: 0, manoR: 0 } },
    { t: T.glup + 0.6, pose: { ...POSES.duda, bocaAbre: 0, adelL: 2.4, adelR: 2.4, codoL: 1.2, codoR: 1.2, abreL: -0.35, abreR: -0.35, manoL: 0, manoR: 0 } },
    { t: T.n4 - 0.2, pose: conBoca(POSES.duda, 0) },
    { t: T.n4, pose: conBoca(POSES.sorpresa, 0.1) },
    { t: T.n4 + 1.2, pose: conBoca(POSES.neutral, 0) },
    { t: T.nunca + 0.4, pose: conBoca(POSES.frustracion, 0.35) },
    { t: T.nunca + 0.9, pose: conBoca(POSES.sorpresa, 0) },
    { t: T.toque - 0.4, pose: POSES.senalar },
    { t: T.congela + 0.2, pose: POSES.anticipa },
    { t: T.arriba - 0.3, pose: conBoca(POSES.sorpresa, 0.4) },
    { t: T.arriba + 0.7, pose: POSES.contento },
    { t: T.n6, pose: POSES.duda },
    { t: T.n7, pose: POSES.senalar },
    { t: T.n7 + 2.0, pose: POSES.duda },
    { t: T.n7 + 4.2, pose: conBoca(POSES.sorpresa, 0.3) },
    { t: T.n7 + 5.8, pose: POSES.duda },
    { t: T.n8, pose: POSES.senalar },
    { t: T.ranuras + 0.6, pose: POSES.duda },
    { t: T.ranuras + 1.6, pose: POSES.contento },
    { t: T.n9, pose: POSES.sorpresa },
    { t: T.peligro, pose: POSES.anticipa },
    { t: T.n10, pose: POSES.contento },
    { t: T.rincones, pose: POSES.senalar },
    { t: T.rincones + 1.8, pose: POSES.contento },
    { t: T.n11, pose: POSES.duda },
    { t: T.s2, pose: POSES.senalar },
    { t: T.s2 + 0.7, pose: POSES.contento },
    { t: T.s2 + 1.3, pose: POSES.senalar },
    { t: T.s2 + 2.2, pose: POSES.contento },
    { t: T.n12 + 0.5, pose: POSES.duda },
    { t: T.cueva + 0.9, pose: conBoca(POSES.contento, 0.3) },
    { t: T.n13, pose: POSES.anticipa },
    { t: T.cara, pose: conBoca(POSES.sorpresa, 0.3) },
    { t: T.cara + 1.2, pose: POSES.duda },
    { t: T.n14, pose: POSES.duda },
    { t: T.excl - 0.3, pose: POSES.anticipa },
    { t: T.excl, pose: POSES.entendio },
    { t: T.excl + 1.4, pose: POSES.celebrar },
    { t: T.n15, pose: POSES.senalar },
    { t: T.n15 + 1.2, pose: POSES.duda },
    { t: T.n16, pose: POSES.neutral },
    { t: T.n16 + 1.4, pose: POSES.senalar },
    { t: T.n16 + 2.4, pose: POSES.duda },
    { t: T.inventada - 0.3, pose: conBoca(POSES.neutral, 0) },
    { t: T.descongela, pose: conBoca(POSES.sorpresa, 0.3) },
    { t: T.descongela + 1.2, pose: conBoca(POSES.frustracion, 0.2) },
    { t: T.n17, pose: POSES.contento },
    { t: T.remate, pose: { ...POSES.neutral, ojos: 0, bocaAbre: 0.55, bocaCurva: 0 } },
    { t: T.ronquido + 0.3, pose: { ...POSES.neutral, ojos: 0, bocaAbre: 0.2, bocaCurva: 0 } },
    { t: T.ronquido + 0.7, pose: { ...POSES.neutral, ojos: 0, bocaAbre: 0.7, bocaCurva: 0 } },
    { t: T.ronquido + 1.1, pose: { ...POSES.neutral, ojos: 0, bocaAbre: 0.2, bocaCurva: 0 } },
    { t: T.ronquido + 1.5, pose: { ...POSES.neutral, ojos: 0, bocaAbre: 0.7, bocaCurva: 0 } },
    { t: T.ronquido + 2.2, pose: { ...POSES.neutral, ojos: 0, bocaAbre: 0.3, bocaCurva: 0 } },
    { t: T.ronquido + 2.6, pose: conBoca(POSES.contento, 0) },
    { t: T.mosquito, pose: conBoca(POSES.duda, 0) },
    { t: T.mosquito + 0.7, pose: conBoca(POSES.frustracion, 0) },
    { t: T.mosquito + 1.2, pose: conBoca(POSES.sorpresa, 0) },
    { t: T.mosquito + 1.7, pose: conBoca(POSES.frustracion, 0) },
    { t: T.atrapa - 0.4, pose: conBoca(POSES.sorpresa, 0) },
    { t: T.atrapa + 0.6, pose: conBoca(POSES.contento, 0) },
    { t: T.pulgar, pose: conBoca(POSES.celebrar, 0) },
    { t: T.pulgar + 1.3, pose: conBoca(POSES.contento, 0) },
  ],
  remolino: [
    { t: 0, estado: 'normal' },
    { t: T.mmf + 0.1, estado: 'duda' },
    { t: T.excl, estado: 'entendio' },
    { t: T.n15 + 1.8, estado: 'normal' },
    { t: T.mosquito + 0.1, estado: 'erizado' },
    { t: T.atrapa + 0.4, estado: 'normal' },
  ],
  parpadeos: [
    5.4,
    8.1,
    T.n4 + 1.3,
    ...ojosCerrados(T.nunca - 0.1, T.nunca + 0.4),
    17.6,
    21.0,
    25.2,
    30.4,
    34.6,
    38.0,
    42.0,
    45.9,
    51.2,
    54.8,
    57.3,
    62.0,
    67.4,
    71.0,
    74.4,
    80.2,
    86.0,
    90.3,
  ],
};

// ---- cámara ----
const ARANA0: P3 = [HILO_X, 2.0, VIGA.z];
export const CAMARA: ClaveCam[] = [
  // contrapicado: la araña baja contra la luna
  { t: 0, pos: [0.21, 1.66, -0.8], mira: [0.11, 2.02, -0.43], mm: 34 },
  { t: 2.2, pos: [0.21, 1.4, -0.8], mira: [0.11, 1.72, -0.43], mm: 34, curva: 'suave' },
  // baja siguiendo el hilo hasta la boca de Tilo (de lado y un poco arriba: la araña queda arriba de la boca, no encima de la cara)
  { t: 3.4, pos: [-0.62, 2.2, 0.62], mira: [0.2, 1.3, -0.28], mm: 30, curva: 'suave' },
  { t: 7.4, pos: [-0.58, 2.15, 0.58], mira: [0.2, 1.3, -0.28], mm: 31, curva: 'suave' },
  // plano medio desde los pies de la hamaca
  { t: 7.7, pos: [-1.45, 1.5, 0.95], mira: [0.2, 1.3, -0.3], mm: 30, curva: 'paso' },
  { t: 10.2, pos: [-1.38, 1.5, 0.9], mira: [0.2, 1.3, -0.3], mm: 31, curva: 'suave' },
  // de frente, sentado muy derecho
  { t: 10.4, pos: [-1.2, 1.6, 0.2], mira: [0.15, 1.32, VIGA.z], mm: 28, curva: 'suave' },
  { t: T.congela, pos: [-1.15, 1.62, 0.22], mira: [0.15, 1.38, VIGA.z], mm: 28, curva: 'suave' },
  // sube con él mientras se encoge
  { t: T.congela + 1.0, pos: [-1.2, 1.75, 0.6], mira: [0.1, 1.55, VIGA.z], mm: 28, curva: 'suave' },
  { t: T.congela + 2.0, pos: [-0.35, 2.35, 0.45], mira: [0.18, 2.25, VIGA.z], mm: 30, curva: 'suave' },
  { t: T.arriba, pos: L([0.2, 1.1, 4.0]), mira: L([0, 0.6, 0]), mm: 34, curva: 'suave' },
  { t: T.n6 - 0.4, pos: L([0.3, 1.1, 3.6]), mira: L([0, 0.6, 0]), mm: 34, curva: 'suave' },
  // desde la viga: abajo, el contorno dormido es un cerro
  { t: T.n6, pos: [0.6, 3.25, 0.6], mira: [0.15, 1.7, -0.35], mm: 24, curva: 'suave' },
  { t: T.n7 - 0.2, pos: [0.6, 3.22, 0.58], mira: [0.15, 1.72, -0.35], mm: 24, curva: 'suave' },
  // anillos que suben por el aire hasta la viga (se ven la hamaca abajo y la viga con Tilo arriba)
  { t: T.n7 + 0.8, pos: [0.75, 1.8, 0.85], mira: [0.15, 1.8, VIGA.z], mm: 22, curva: 'suave' },
  { t: T.n7 + 2.3, pos: [0.72, 1.9, 0.8], mira: [0.15, 1.9, VIGA.z], mm: 22, curva: 'suave' },
  { t: T.n7 + 3.0, pos: L([0.4, 1.2, 4.0]), mira: L([-0.3, 0.6, 0]), mm: 36, curva: 'suave' },
  // la araña de gis, la lupa y las ranuras
  { t: T.n8 + 0.3, pos: L([0, 2.0, 7.0]), mira: L([0, 2.0, -0.8]), mm: 34, curva: 'suave' },
  { t: T.n9 + 3.4, pos: L([0, 2.0, 7.2]), mira: L([-0.2, 2.0, -0.8]), mm: 34, curva: 'suave' },
  // el plano de la casa, desde arriba
  { t: T.n10 + 1.0, pos: L([0, 5.6, 3.4]), mira: L([0.2, 0, -2.3]), mm: 32, curva: 'suave' },
  { t: T.n11 - 0.2, pos: L([0, 5.4, 3.0]), mira: L([0.3, 0.2, -2.5]), mm: 32, curva: 'suave' },
  { t: T.n11 + 0.8, pos: L([0, 3.4, 4.2]), mira: L([0.3, 1.4, -2.5]), mm: 32, curva: 'suave' },
  { t: T.n12 - 0.4, pos: L([0, 3.4, 4.4]), mira: L([0.3, 1.4, -2.5]), mm: 32, curva: 'suave' },
  // la boca-cueva
  { t: T.n12 + 0.6, pos: L([0, 2.2, 6.4]), mira: L([0.3, 2.2, -1.6]), mm: 34, curva: 'suave' },
  { t: T.n14 - 0.4, pos: L([0, 2.2, 6.6]), mira: L([0.3, 2.2, -1.6]), mm: 34, curva: 'suave' },
  // la respuesta: tarjeta y Tilo
  { t: T.n14 + 0.2, pos: L([0, 2.3, 6.8]), mira: L([0.15, 2.3, -1.4]), mm: 34, curva: 'suave' },
  { t: T.excl - 0.4, pos: L([0, 2.3, 6.8]), mira: L([0.15, 2.3, -1.4]), mm: 34, curva: 'suave' },
  { t: T.excl + 0.4, pos: L([0, 1.6, 5.0]), mira: L([0.1, 1.9, -1.0]), mm: 34, curva: 'suave' },
  { t: T.n15 - 0.2, pos: L([0, 1.6, 5.0]), mira: L([0.1, 1.9, -1.0]), mm: 34, curva: 'suave' },
  // la moneda
  { t: T.n15 + 0.6, pos: L([-0.6, 1.2, 4.2]), mira: L([0.4, 0.8, 0]), mm: 36, curva: 'suave' },
  { t: T.n16 - 0.3, pos: L([-0.6, 1.2, 4.0]), mira: L([0.4, 0.8, 0]), mm: 36, curva: 'suave' },
  // la revista
  { t: T.n16 + 0.4, pos: L([0, 2.0, 6.6]), mira: L([0.15, 2.0, -1.4]), mm: 34, curva: 'suave' },
  { t: T.inventada - 0.5, pos: L([0, 1.8, 5.4]), mira: L([0.1, 1.7, -1.4]), mm: 34, curva: 'suave' },
  { t: T.inventada + 0.2, pos: L([0, 0.95, 2.6]), mira: L([0, 0.75, 0]), mm: 36, curva: 'suave' },
  { t: T.descongela, pos: L([0, 0.95, 2.6]), mira: L([0, 0.75, 0]), mm: 36, curva: 'suave' },
  // descongelado: baja por el hilo creciendo
  { t: T.descongela + 1.2, pos: [-1.1, 1.65, 0.85], mira: [0.15, 1.35, VIGA.z], mm: 36, curva: 'suave' },
  // remate
  { t: T.remate, pos: [-1.35, 1.7, 1.05], mira: [0.15, 1.3, VIGA.z], mm: 30, curva: 'suave' },
  { t: T.mosquito - 0.2, pos: [-1.35, 1.7, 1.05], mira: [0.15, 1.35, VIGA.z], mm: 30, curva: 'suave' },
  { t: T.atrapa - 0.3, pos: [-1.25, 1.7, 0.98], mira: [0.15, 1.4, VIGA.z], mm: 32, curva: 'suave' },
  { t: T.fin, pos: [-1.25, 1.72, 0.98], mira: [0.15, 1.42, VIGA.z], mm: 32, curva: 'suave' },
];
export { ARANA0 };
