// Actuación de Tilo y cámara de mar-salado. El camino de Tilo es continuo (sin saltos): el gis se monta donde Tilo se
// asoma al visor (G) y, al volver, el muelle se corre (D) para que Tilo caiga donde termina su camino en el gis.
import type { ClaveCam } from '../../_base/motor/camara';
import { facil, mezclaV3, rampa, type V3 } from '../../_base/motor/curvas';
import type { Actuacion, ClaveCamino } from '../../_base/tilo/actuacion';
import { POSES, type Parcial } from '../../_base/tilo/poses';
import { capaAlto } from './pizarron';
import { CRUCE, R, REGRESO, T } from './tiempos';

/** Origen del gis en el camino de Tilo (donde se asoma al visor). */
export const G: V3 = [0.03, 0, -1.0];
/** Fin del camino en el gis (coordenadas del gis, ya corrido por la balsa). */
const FIN_GIS: [number, number] = [7.7, 0.3];
/** Donde cae Tilo al volver, en coordenadas del muelle. */
const CAE: [number, number] = [0.8, -0.08];
/** Corrimiento del muelle después del regreso. */
export const D: V3 = [G[0] + FIN_GIS[0] - CAE[0], 0, G[2] + FIN_GIS[1] - CAE[1]];

const g = (x: number, z: number) => ({ x: x + G[0], z: z + G[2] });
const d = (x: number, z: number) => ({ x: x + D[0], z: z + D[2] });
const gv = (v: V3): V3 => [v[0] + G[0], v[1], v[2] + G[2]];
const dv = (v: V3): V3 => [v[0] + D[0], v[1], v[2] + D[2]];

// ── poses propias ──────────────────────────────────────────────────────────────────────────────────────────────
const ALCANZA: Parcial = { adelL: 2.45, abreL: 0.85, codoL: 0.25, manoL: 0.6, cabY: 0.45, cabX: -0.12, mirarX: 0.6, mirarY: 0.55, cadY: 0.025 };
const SOSTIENE: Parcial = { adelL: 1.35, adelR: 1.35, abreL: -0.32, abreR: -0.32, codoL: 0.7, codoR: 0.7, manoL: 0.75, manoR: 0.75, cabX: 0.12, mirarY: -0.45 };
const UNA_MANO: Parcial = { adelR: 1.3, abreR: -0.15, codoR: 0.7, manoR: 0.8, adelL: 0.9, abreL: 1.05, codoL: 0.25, manoL: 0.1, cabY: 0.6, mirarX: 0.7, mirarY: -0.1 };
const TOCA_MAR: Parcial = { adelR: 1.3, abreR: -0.15, codoR: 0.7, manoR: 0.8, adelL: 1.3, abreL: -0.1, codoL: 0.5, senalaL: 1, manoL: 1, cabX: 0.15, mirarY: -0.4 };
const VOLTEA_IZQ: Parcial = { cabY: 0.75, mirarX: 0.8, cabZ: 0.08 };
const VOLTEA_DER: Parcial = { cabY: -0.75, mirarX: -0.8, cabZ: -0.08 };
const MANIVELA: Parcial = { adelL: 1.25, abreL: 0.35, codoL: 1.3, manoL: 1, adelR: 0.3, abreR: 0.2, codoR: 0.4, incl: 0.08, cadY: 0.03, cabX: 0.02, ojos: 0.75 };
const ASOMADO: Parcial = { ...MANIVELA, incl: 0.12, ojos: 0.15, bocaCurva: 0.012 };
const VUELO: Parcial = { ...POSES.sorpresa, adelL: 2.7, adelR: 2.7, abreL: 0.7, abreR: 0.7, codoL: 0.3, codoR: 0.3, piernaL: 0.6, piernaR: -0.4, rodillaL: 0.8, rodillaR: 0.4 };
const SENTADO: Parcial = { cadY: -0.16, piernaL: 1.5, piernaR: 1.5, rodillaL: 0.15, rodillaR: 0.15, abrePiernas: 0.25, adelL: -0.5, adelR: -0.5, abreL: 0.45, abreR: 0.45, codoL: 0.1, codoR: 0.1, incl: -0.08 };
const AGACHADO: Parcial = { incl: 0.42, cadY: -0.06, piernaL: 0.4, piernaR: 0.4, rodillaL: 0.6, rodillaR: 0.6, cabX: 0.05, adelL: 0.6, adelR: 0.6, abreL: 0.2, abreR: 0.2, codoL: 1.4, codoR: 1.4, manoL: 0.4, manoR: 0.4, ojos: 1.15, mirarY: -0.2, bocaAbre: 0.25, bocaAncho: 0.04 };
const ASOMA_BALSA: Parcial = { incl: 0.38, cabX: 0.35, mirarY: -0.85, adelL: 0.5, adelR: 0.5, abreL: 0.3, abreR: 0.3, codoL: 0.8, codoR: 0.8, rodillaL: 0.4, rodillaR: 0.4, piernaL: 0.25, piernaR: 0.25, ojos: 1.1 };
const SENALA_ARRIBA: Parcial = { ...POSES.senalar, adelR: 2.3, cabX: -0.25, mirarY: 0.7 };
const MAREADO: Parcial = { ojos: 0.55, bocaChueca: 0.8, bocaAbre: 0.3, ladeo: 0.12, cabZ: 0.2, adelL: 0.4, adelR: 0.4, abreL: 0.7, abreR: 0.7 };
const BOCA_ABAJO: Parcial = { adelL: 2.55, adelR: 2.55, abreL: 0.42, abreR: 0.42, codoL: 2.3, codoR: 2.3, manoL: 0.3, manoR: 0.3, cabX: 0.25, piernaL: -0.1, piernaR: -0.1, ojos: 1.2, mirarY: 0.1 };
const PUNADO: Parcial = { adelL: 1.25, adelR: 1.25, abreL: -0.42, abreR: -0.42, codoL: 1.1, codoR: 1.1, manoL: 0.3, manoR: 0.3, cabX: 0.18, mirarY: -0.4, bocaCurva: 0.015 };
const MIRA_ABAJO: Parcial = { cadY: 0.03, incl: 0.18, cabX: 0.45, mirarY: -0.85, ojos: 1.2, bocaAbre: 0.35, bocaAncho: 0.03, adelL: 0.3, adelR: 0.3, abreL: 0.6, abreR: 0.6 };
const SILBA: Parcial = { ...MIRA_ABAJO, bocaAbre: 0.15, bocaAncho: 0.02, cejaAlto: 0.03 };
const RODILLAS: Parcial = { cadY: -0.2, piernaL: 1.3, piernaR: 1.3, rodillaL: 2.1, rodillaR: 2.1, incl: 0.28, adelL: 1.2, adelR: 1.2, abreL: -0.2, abreR: -0.2, codoL: 0.6, codoR: 0.6, manoL: 1, manoR: 1, cabX: 0.2, mirarY: -0.4 };
const EXPRIME: Parcial = { adelL: 1.45, adelR: 1.45, abreL: -0.38, abreR: -0.38, codoL: 1.0, codoR: 1.0, manoL: 1, manoR: 1, ojos: 0.45, bocaChueca: 0.6, cejaAng: -0.2 };
const ORGULLO: Parcial = { ...POSES.contento, incl: -0.1, adelL: -0.15, adelR: -0.15, abreL: 0.55, abreR: 0.55, codoL: 1.9, codoR: 1.9, manoL: 1, manoR: 1, ojos: 0.5, bocaAncho: 0.09, bocaCurva: 0.025 };
const MOJADO: Parcial = { ...POSES.sorpresa, ojos: 1.0, incl: -0.05, cabX: -0.1 };
const MIRA_ARRIBA: Parcial = { cabX: -0.22, mirarY: 0.95, mirarX: 0, ojos: 1.15, bocaAbre: 0.1, bocaAncho: 0.03 };
const PUJA: Parcial = { ...POSES.frustracion, cabX: -0.2, mirarY: 0.9, ojos: 0.35, cejaAng: -0.35, bocaAbre: 0.05, bocaAncho: 0.07, adelL: 0.1, adelR: 0.1, abreL: 0.3, abreR: 0.3 };
const BIZCO: Parcial = { cabX: -0.12, mirarY: -0.35, mirarX: 0, ojos: 1.25, pupila: 0.8, bocaAbre: 0.3, bocaAncho: 0.03, cejaAlto: 0.03, cejaAng: 0.2 };

// ── camino ────────────────────────────────────────────────────────────────────────────────────────────────────
const P0 = { x: CAE[0], z: CAE[1] };
const OJO = { x: 0.03, z: -1.0 };
const camino: ClaveCamino[] = [
  { t: 0, ...P0, yaw: -20 },
  { t: T.n2 - 0.1, ...P0, yaw: -20 },
  { t: T.n2 + 0.4, ...P0, yaw: 12, curva: 'suave' },
  { t: T.delMar - 0.2, ...P0, yaw: 12 },
  { t: T.delMar + 0.3, ...P0, yaw: -20, curva: 'suave' },
  { t: T.n4 - 0.9, ...P0, yaw: -20 },
  { t: T.n4 - 0.5, ...P0, yaw: 10, curva: 'suave' },
  { t: T.n4 + 0.2, ...P0, yaw: -150, curva: 'suave' },
  { t: T.n4 + 1.3, ...OJO, yaw: -150, curva: 'suave' },
  { t: T.n4 + 1.7, ...OJO, yaw: -90, curva: 'suave' },
  // gis: Tilo cae sentado en el origen del gis (= donde estaba), se para y va a la roca
  { t: CRUCE, ...g(0, 0), yaw: -90 },
  { t: CRUCE + 0.3, ...g(0, 0), yaw: 0, curva: 'suave' },
  { t: T.n5 + 6.2, ...g(0, 0), yaw: 0 },
  { t: T.n6 - 0.6, ...g(0.1, 0.05), yaw: 40, curva: 'suave' },
  { t: T.n6 + 0.4, ...g(1.45, 0.45), yaw: 72, curva: 'suave' },
  { t: T.roca + 1.6, ...g(1.45, 0.45), yaw: 72 },
  { t: T.n7 - 0.1, ...g(3.9, 0.35), yaw: 10, curva: 'suave' },
  // en la balsa: el gis pasa, Tilo se queda
  { t: T.n8 - 0.3, ...g(3.9, 0.35), yaw: 10 },
  { t: T.n8 + 0.3, ...g(3.9, 0.35), yaw: 25, curva: 'suave' },
  { t: T.n9 - 0.4, ...g(3.9, 0.35), yaw: 25 },
  { t: T.n9 + 0.2, ...g(3.9, 0.35), yaw: 0, curva: 'suave' },
  { t: T.n10 + 1.2, ...g(3.9, 0.35), yaw: 0 },
  { t: T.n10 + 1.6, ...g(4.2, 0.35), yaw: 75, curva: 'suave' },
  { t: T.n10 + 2.8, ...g(7.4, 0.3), yaw: 75, curva: 'lineal' },
  { t: T.n10 + 3.3, ...g(7.7, 0.3), yaw: 0, curva: 'suave' },
  // el ciclo: da una vuelta completa siguiendo la flecha con el dedo
  { t: T.n11 + 1.0, ...g(7.7, 0.3), yaw: 0 },
  { t: T.n11 + 2.0, ...g(7.7, 0.3), yaw: 90, curva: 'lineal' },
  { t: T.n11 + 3.0, ...g(7.7, 0.3), yaw: 180, curva: 'lineal' },
  { t: T.n11 + 4.0, ...g(7.7, 0.3), yaw: 270, curva: 'lineal' },
  { t: T.juntando - 0.4, ...g(7.7, 0.3), yaw: 360, curva: 'sale' },
  // regreso al muelle: cae donde termina el camino (el muelle se corre D)
  { t: REGRESO, ...d(CAE[0], CAE[1]), yaw: 360 },
  { t: REGRESO + 0.4, ...d(CAE[0], CAE[1]), yaw: 340, curva: 'suave' },
  { t: T.n15 + 0.5, ...d(CAE[0], CAE[1]), yaw: 340 },
  { t: T.n15 + 0.75, ...d(0.62, 0.05), yaw: 260, curva: 'suave' },
  { t: T.n15 + 1.2, ...d(-0.42, 0.42), yaw: 250, curva: 'suave' },
  { t: T.finVoz - 0.1, ...d(-0.42, 0.42), yaw: 250 },
  { t: T.finVoz + 0.25, ...d(-0.42, 0.42), yaw: 380, curva: 'suave' },
];

export const TILO: Actuacion = {
  semilla: 8,
  camino,
  poses: [
    { t: 0, pose: ALCANZA },
    { t: 0.55, pose: ALCANZA },
    { t: 0.85, pose: SOSTIENE },
    { t: T.crunch1 + 0.1, pose: { ...SOSTIENE, ojos: 1.2, cejaAlto: 0.02, bocaAbre: 0.3, bocaAncho: 0.03 } },
    { t: T.crunch1 + 0.5, pose: [SOSTIENE, POSES.duda, { adelR: 1.35, codoR: 0.7, abreR: -0.32 }] },
    { t: T.n2 + 0.1, pose: SOSTIENE },
    { t: T.n2 + 0.5, pose: UNA_MANO },
    { t: T.n2 + 1.3, pose: { ...UNA_MANO, bocaCurva: 0.02, ojos: 0.6 } },
    { t: T.delMar, pose: { ...UNA_MANO, bocaCurva: 0.0 } },
    { t: T.delMar + 0.5, pose: TOCA_MAR },
    { t: T.crunch2 + 0.15, pose: { ...TOCA_MAR, ojos: 1.2, adelL: 1.0 } },
    { t: T.n3, pose: { ...SOSTIENE, ...VOLTEA_IZQ } },
    { t: T.n3 + 0.9, pose: { ...SOSTIENE, ...VOLTEA_IZQ } },
    { t: T.n3 + 1.5, pose: { ...SOSTIENE, ...VOLTEA_DER } },
    { t: T.n3 + 2.2, pose: [SOSTIENE, POSES.duda, { adelR: 1.35, codoR: 0.7 }] },
    { t: T.n4 - 0.9, pose: [SOSTIENE, POSES.duda, { adelR: 1.35, codoR: 0.7 }] },
    { t: T.n4 - 0.5, pose: ALCANZA },
    { t: T.n4 + 0.1, pose: ALCANZA },
    { t: T.n4 + 0.4, pose: POSES.contento },
    { t: T.n4 + 1.5, pose: MANIVELA },
    { t: T.n4 + 2.6, pose: { ...MANIVELA, codoL: 1.0 } },
    { t: T.jala - 0.6, pose: ASOMADO },
    { t: T.jala + 0.3, pose: ASOMADO },
    { t: T.jala + 0.55, pose: VUELO },
    { t: T.n5 - 0.2, pose: VUELO },
    { t: T.n5 + 0.3, pose: { ...SENTADO, ...POSES.sorpresa, ...{ cadY: -0.16, adelL: -0.5, adelR: -0.5, abreL: 0.45, abreR: 0.45, codoL: 0.1, codoR: 0.1 } } },
    { t: T.n5 + 1.2, pose: { ...SENTADO, mirarY: 0.8, cabX: -0.2 } },
    { t: T.gas, pose: { ...SENTADO, mirarY: 0.4, mirarX: -0.4, cabY: -0.2, ojos: 1.15 } },
    { t: T.n5 + 5.6, pose: { ...SENTADO, mirarY: 0.6, cabX: -0.15 } },
    { t: T.n5 + 6.3, pose: POSES.neutral },
    { t: T.n6 + 0.5, pose: { ...POSES.neutral, mirarY: 0.5 } },
    { t: T.n6 + 1.0, pose: AGACHADO },
    { t: T.roca - 0.4, pose: { ...AGACHADO, cabX: 0.12 } },
    { t: T.roca + 0.2, pose: { ...POSES.contento, cabX: -0.25, mirarY: 0.7 } },
    { t: T.n7 - 1.0, pose: POSES.contento },
    { t: T.n7 + 0.6, pose: { ...POSES.celebrar, adelL: 1.2, adelR: 1.2 } },
    { t: T.n7 + 1.4, pose: { ...POSES.contento, ojos: 0.5, bocaAbre: 0.5, bocaAncho: 0.08 } },
    { t: T.cuatro, pose: { ...SENALA_ARRIBA } },
    { t: T.n8 - 0.4, pose: { ...POSES.contento, ojos: 1.15 } },
    { t: T.n8 + 0.5, pose: ASOMA_BALSA },
    { t: T.n9 - 1.2, pose: ASOMA_BALSA },
    { t: T.n9 - 0.3, pose: POSES.neutral },
    { t: T.n9 + 1.0, pose: { ...POSES.neutral, cabY: 0.55, mirarX: 0.7, ojos: 1.15 } },
    { t: T.treinta - 0.3, pose: { ...POSES.neutral, cabY: -0.55, mirarX: -0.7, ojos: 1.15 } },
    { t: T.treinta + 1.5, pose: { ...POSES.sorpresa, cabY: -0.3 } },
    { t: T.n10 + 0.6, pose: POSES.contento },
    { t: T.n10 + 3.3, pose: { ...POSES.neutral, cabY: -0.5, mirarX: -0.7, mirarY: 0.5 } },
    { t: T.evapora - 0.4, pose: { ...POSES.duda } },
    { t: T.queda - 0.4, pose: { ...POSES.duda, ojos: 1.15 } },
    { t: T.queda, pose: POSES.entendio },
    { t: T.n11 + 0.6, pose: POSES.entendio },
    { t: T.n11 + 1.0, pose: SENALA_ARRIBA },
    { t: T.juntando - 0.4, pose: SENALA_ARRIBA },
    { t: T.juntando + 0.2, pose: MAREADO },
    { t: T.juntando + 0.9, pose: { ...MAREADO, ladeo: -0.12, cabZ: -0.2 } },
    { t: T.n12 - 0.3, pose: POSES.neutral },
    { t: T.n12 + 0.2, pose: BOCA_ABAJO },
    { t: T.n13 - 0.5, pose: BOCA_ABAJO },
    { t: T.n13, pose: POSES.neutral },
    { t: T.n13 + 0.5, pose: PUNADO },
    { t: T.ochenta + 1.5, pose: { ...PUNADO, ojos: 1.2, bocaAbre: 0.4 } },
    { t: T.sodio + 0.8, pose: { ...POSES.contento, cabX: 0.15 } },
    { t: T.sodio + 1.5, pose: { ...POSES.contento, cabX: -0.05 } },
    { t: T.n14 + 0.4, pose: { ...POSES.sorpresa, adelL: 0.9, adelR: 0.9 } },
    { t: T.ciento - 0.8, pose: { ...POSES.neutral, cadY: 0.02 } },
    { t: T.ciento + 0.3, pose: MIRA_ABAJO },
    { t: T.descongela - 1.0, pose: SILBA },
    { t: T.descongela - 0.2, pose: SILBA },
    { t: T.descongela + 0.1, pose: VUELO },
    { t: REGRESO + 0.35, pose: VUELO },
    { t: REGRESO + 0.55, pose: { ...POSES.sorpresa, cadY: -0.04 } },
    { t: T.n15 + 0.1, pose: POSES.contento },
    { t: T.n15 + 0.3, pose: ALCANZA },
    { t: T.n15 + 0.55, pose: SOSTIENE },
    { t: T.n15 + 1.2, pose: SOSTIENE },
    { t: T.n15 + 1.45, pose: RODILLAS },
    { t: T.n15 + 2.1, pose: { ...RODILLAS, adelL: 0.9, adelR: 0.9 } },
    { t: T.n15 + 2.3, pose: SOSTIENE },
    { t: T.n15 + 2.5, pose: EXPRIME },
    { t: T.n15 + 2.8, pose: { ...EXPRIME, tuerceL: 0.6, tuerceR: -0.6 } },
    { t: T.finVoz - 0.4, pose: { ...SOSTIENE, adelL: 1.7, adelR: 1.7 } },
    { t: T.finVoz, pose: ORGULLO },
    { t: R.moja - 0.05, pose: ORGULLO },
    { t: R.moja + 0.1, pose: MOJADO },
    { t: R.sol0, pose: { ...POSES.neutral, ojos: 0.7, bocaCurva: -0.01 } },
    { t: R.seco + 0.2, pose: MIRA_ARRIBA },
    { t: R.intenta, pose: PUJA },
    { t: R.crack - 0.05, pose: { ...PUJA, ojos: 0.2 } },
    { t: R.crack + 0.15, pose: BIZCO },
  ],
  remolino: [
    { t: 0, estado: 'normal' },
    { t: 3.0, estado: 'duda' },
    { t: T.queda, estado: 'entendio' },
    { t: T.n11 + 2.0, estado: 'normal' },
    { t: R.moja + 0.05, estado: 'caido' },
  ],
  parpadeos: [T.n3 + 1.2, T.n9 + 0.8, T.n13 + 1.5, T.finVoz + 0.1],
};

// ── traslado: vuelos, sentado, boca abajo, balsa y la capa (encima del camino, sin tocar a Tilo) ────────────────
export type Traslado = { pos: V3; rot: V3; sombra: boolean };
const arco = (a: V3, b: V3, alto: number, u: number): V3 => {
  const p = mezclaV3(a, b, u);
  return [p[0], p[1] + Math.sin(u * Math.PI) * alto, p[2]];
};
export const traslado = (t: number): Traslado => {
  const quieto: Traslado = { pos: [0, 0, 0], rot: [0, 0, 0], sombra: true };
  const yank = T.jala + 0.55;
  // jalado hacia el visor: sale volando río arriba (−x) dando vueltas
  if (t >= yank && t < CRUCE) {
    const u = facil(rampa(t, yank, CRUCE - 0.1), 'entra');
    const p = arco([0, 0, 0], [-5.5, 0.6, -0.3], 1.6, u);
    return { pos: p, rot: [u * 9, 0, u * 5], sombra: false };
  }
  // en el gis: llega volando por detrás de la cámara y cae sentado
  const cae = T.n5 + 0.2;
  if (t >= CRUCE && t < cae) {
    const u = facil(rampa(t, CRUCE, cae), 'sale');
    const p = mezclaV3([9.5, 1.6, 0.9], [0, 0, 0], u);
    p[1] += Math.sin(u * Math.PI) * 0.6;
    const giro = (1 - u) * 14;
    return { pos: p, rot: [giro, 0, giro * 0.5], sombra: u > 0.9 };
  }
  if (t >= cae && t < T.n5 + 6.4) {
    const rebote = Math.abs(Math.sin(rampa(t, cae, cae + 0.4) * Math.PI)) * 0.08 * (1 - rampa(t, cae, cae + 0.4));
    return { pos: [0, rebote, 0], rot: [0, 0, 0], sombra: true };
  }
  // en la balsa
  if (t >= T.n7 - 0.1 && t < T.n10 + 1.25) return { pos: [0, 0.03, 0], rot: [0, 0, 0], sombra: true };
  // boca abajo sobre el mar de vidrio (asomado al fondo)
  const ab0 = T.n12 - 0.2;
  const ab1 = T.n13 - 0.3;
  if (t >= ab0 && t < ab1 + 0.5) {
    const k = facil(rampa(t, ab0, ab0 + 0.5), 'suave') * (1 - facil(rampa(t, ab1, ab1 + 0.5), 'suave'));
    return { pos: [0, k * 0.2, k * -0.35], rot: [k * Math.PI * 0.5, 0, 0], sombra: k < 0.5 };
  }
  // la capa de sal sube con Tilo arriba
  if (t >= T.n14 && t < T.descongela) return { pos: [0, capaAlto(t), 0], rot: [0, 0, 0], sombra: true };
  // regreso: sale disparado del ocular y cae de pie
  if (t >= T.descongela && t < REGRESO + 0.45) {
    if (t < REGRESO) {
      const u = rampa(t, T.descongela, REGRESO);
      return { pos: [0, capaAlto(t) + u * 1.5, 0], rot: [u * 3, 0, 0], sombra: false };
    }
    const u = facil(rampa(t, REGRESO, REGRESO + 0.45), 'sale');
    const ocular: V3 = [-0.25 - CAE[0], 0.55, -1.0 - CAE[1]];
    const p = arco(ocular, [0, 0, 0], 0.6, u);
    return { pos: p, rot: [(1 - u) * 6.28, 0, 0], sombra: u > 0.85 };
  }
  return quieto;
};

// ── cámara ───────────────────────────────────────────────────────────────────────────────────────────────────
export const CAMARA: ClaveCam[] = [
  { t: 0, pos: [-0.75, 0.98, 2.2], mira: [0.72, 0.7, -0.1], mm: 35 },
  { t: T.n2, pos: [-0.62, 0.96, 2.0], mira: [0.75, 0.72, -0.15], mm: 35, curva: 'suave' },
  { t: T.n2 + 0.6, pos: [-0.5, 0.95, 1.8], mira: [0.85, 0.74, -0.2], mm: 36, curva: 'suave' },
  { t: T.n3 - 0.2, pos: [-0.45, 0.95, 1.75], mira: [0.85, 0.74, -0.2], mm: 36 },
  { t: T.n3 + 0.5, pos: [-0.4, 6.6, 4.3], mira: [-0.4, 0, -2.4], mm: 26, curva: 'suave' },
  { t: T.n4 - 0.2, pos: [-0.35, 6.4, 4.1], mira: [-0.35, 0, -2.4], mm: 26 },
  { t: T.n4 + 0.6, pos: [-1.85, 1.08, -2.45], mira: [0.1, 0.84, -0.75], mm: 32, curva: 'suave' },
  { t: T.jala, pos: [-1.55, 1.02, -2.15], mira: [0.0, 0.86, -1.0], mm: 35, curva: 'suave' },
  { t: T.jala + 0.6, pos: [-1.55, 1.02, -2.15], mira: [0.0, 0.86, -1.0], mm: 35 },
  { t: T.jala + 0.85, pos: [0.65, 0.88, -0.95], mira: [-0.3, 0.8, -0.95], mm: 40, curva: 'suave' },
  { t: CRUCE - 0.05, pos: [-0.105, 0.8, -0.945], mira: [-1, 0.8, -0.945], mm: 110, curva: 'entra' },
  // gis (coordenadas del gis + G)
  { t: CRUCE, pos: gv([13, 2.0, 1.4]), mira: gv([8, 1.3, 0.5]), mm: 34 },
  { t: T.n5 - 1.1, pos: gv([5.5, 1.8, 3.0]), mira: gv([0.6, 1.3, -0.4]), mm: 32, curva: 'lineal' },
  { t: T.n5 + 0.3, pos: gv([0.6, 1.3, 3.7]), mira: gv([0.1, 1.55, -1.0]), mm: 30, curva: 'sale' },
  { t: T.n6 - 0.8, pos: gv([0.6, 1.3, 3.7]), mira: gv([0.1, 1.55, -1.0]), mm: 30 },
  { t: T.n6 + 0.3, pos: gv([2.3, 1.5, 4.8]), mira: gv([2.35, 1.5, -0.2]), mm: 30, curva: 'suave' },
  { t: T.n6 + 0.9, pos: gv([2.3, 1.45, 4.7]), mira: gv([2.35, 1.45, -0.2]), mm: 30 },
  { t: T.n6 + 1.6, pos: gv([2.1, 0.95, 2.3]), mira: gv([1.85, 0.75, -0.1]), mm: 35, curva: 'suave' },
  { t: T.roca - 1.0, pos: gv([2.1, 0.95, 2.3]), mira: gv([1.85, 0.75, -0.1]), mm: 35 },
  { t: T.roca - 0.3, pos: gv([2.3, 1.55, 5.0]), mira: gv([2.35, 1.6, -0.2]), mm: 30, curva: 'suave' },
  { t: T.n7 - 1.2, pos: gv([2.5, 1.55, 5.0]), mira: gv([2.55, 1.6, -0.2]), mm: 30 },
  { t: T.n7, pos: gv([3.9, 1.6, 5.2]), mira: gv([3.9, 1.35, -0.3]), mm: 30, curva: 'suave' },
  { t: T.n8 + 0.2, pos: gv([3.9, 1.6, 5.2]), mira: gv([3.9, 1.35, -0.3]), mm: 30 },
  { t: T.n8 + 0.9, pos: gv([3.15, 0.95, 2.7]), mira: gv([4.05, 0.35, 0.0]), mm: 34, curva: 'suave' },
  { t: T.n9 - 0.6, pos: gv([3.15, 0.95, 2.7]), mira: gv([4.05, 0.35, 0.0]), mm: 34 },
  { t: T.n9 + 0.2, pos: gv([3.9, 1.3, 4.6]), mira: gv([3.9, 0.9, -0.5]), mm: 30, curva: 'suave' },
  { t: T.n10 + 0.6, pos: gv([3.9, 1.3, 4.6]), mira: gv([3.9, 0.9, -0.5]), mm: 30 },
  { t: T.n10 + 1.6, pos: gv([5.4, 1.6, 5.2]), mira: gv([5.6, 1.5, -0.5]), mm: 30, curva: 'suave' },
  { t: T.n10 + 3.5, pos: gv([8.35, 1.7, 5.2]), mira: gv([8.35, 1.85, -0.5]), mm: 30, curva: 'suave' },
  { t: T.queda - 0.9, pos: gv([8.35, 1.7, 5.2]), mira: gv([8.35, 1.85, -0.5]), mm: 30 },
  { t: T.queda - 0.1, pos: gv([7.95, 0.95, 2.3]), mira: gv([7.7, 0.82, 0.3]), mm: 40, curva: 'suave' },
  { t: T.n11 + 0.2, pos: gv([7.95, 0.95, 2.3]), mira: gv([7.7, 0.82, 0.3]), mm: 40 },
  { t: T.n11 + 1.0, pos: gv([8.45, 1.9, 6.3]), mira: gv([8.45, 2.0, -0.6]), mm: 30, curva: 'suave' },
  { t: T.n12 - 0.3, pos: gv([8.45, 1.9, 6.3]), mira: gv([8.45, 2.0, -0.6]), mm: 30 },
  { t: T.n12 + 0.5, pos: gv([9.4, -2.3, 3.0]), mira: gv([8.0, -1.0, -0.1]), mm: 30, curva: 'suave' },
  { t: T.n13 - 0.3, pos: gv([9.4, -2.3, 3.0]), mira: gv([8.0, -1.0, -0.1]), mm: 30 },
  { t: T.n13 + 0.4, pos: gv([8.3, 1.3, 4.6]), mira: gv([8.3, 1.05, -0.3]), mm: 28, curva: 'suave' },
  { t: T.n14 - 0.1, pos: gv([8.3, 1.3, 4.6]), mira: gv([8.3, 1.05, -0.3]), mm: 28 },
  { t: T.n14 + 0.5, pos: gv([8.6, 1.7, 6.4]), mira: gv([8.6, 1.5, 0]), mm: 28, curva: 'suave' },
  { t: T.ciento + 1.0, pos: gv([8.6, 4.4, 9.0]), mira: gv([8.6, 2.85, -0.3]), mm: 28, curva: 'suave' },
  { t: T.ciento + 2.4, pos: gv([8.6, 4.4, 9.0]), mira: gv([8.6, 2.85, -0.3]), mm: 28 },
  { t: T.ciento + 3.2, pos: gv([7.95, 5.25, 3.3]), mira: gv([7.7, 4.65, 0.3]), mm: 32, curva: 'suave' },
  { t: REGRESO - 0.01, pos: gv([7.95, 5.4, 3.6]), mira: gv([7.7, 5.0, 0.3]), mm: 32 },
  // de vuelta en el muelle (coordenadas del muelle + D)
  { t: REGRESO, pos: dv([1.9, 1.05, 1.3]), mira: dv([0.1, 0.62, -0.7]), mm: 30 },
  { t: T.n15 + 0.6, pos: dv([1.7, 1.05, 1.5]), mira: dv([0.3, 0.6, -0.3]), mm: 30, curva: 'suave' },
  { t: T.n15 + 1.3, pos: dv([0.85, 1.05, 2.3]), mira: dv([-0.3, 0.55, 0.1]), mm: 32, curva: 'suave' },
  { t: R.pez - 0.2, pos: dv([0.75, 1.02, 2.45]), mira: dv([-0.3, 0.75, 0.2]), mm: 29, curva: 'suave' },
  { t: R.seco - 0.3, pos: dv([0.75, 1.02, 2.45]), mira: dv([-0.3, 0.8, 0.2]), mm: 29 },
  { t: R.seco + 0.4, pos: dv([-0.1, 1.05, 1.6]), mira: dv([-0.42, 0.97, 0.42]), mm: 42, curva: 'suave' },
];
