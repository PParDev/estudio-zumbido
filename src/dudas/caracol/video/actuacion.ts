// Actuación de Tilo y cámara de "caracol". Las poses de brazo salen de una búsqueda numérica sobre el esqueleto de la
// base (mano en el punto pedido): así el caracol, el vaso y la mano quedan por fuera, contra el lado de la cabeza.
import type { ClaveCam } from '../../_base/motor/camara';
import type { V3 } from '../../_base/motor/curvas';
import type { Actuacion, ClaveCamino, ClavePose } from '../../_base/tilo/actuacion';
import { POSES, type Parcial } from '../../_base/tilo/poses';
import { DESCONGELA, R, T } from './tiempos';

// --- brazos (L = izquierda de Tilo, +x; R = derecha). Los valores R son el espejo de los L (mismos números).
const brazo = (lado: 'L' | 'R', adel: number, abre: number, codo: number, tuerce: number, mano?: number): Parcial => ({
  [`adel${lado}`]: adel,
  [`abre${lado}`]: abre,
  [`codo${lado}`]: codo,
  [`tuerce${lado}`]: tuerce,
  ...(mano === undefined ? {} : { [`mano${lado}`]: mano }),
});
/** mano junto a la oreja (por fuera, abajo del caracol) */
const OREJA = (l: 'L' | 'R', mano = 0.55) => brazo(l, 2.3, 0.5, 1.2, 0.8, mano);
/** sostiene algo frente al pecho */
const PECHO = (l: 'L' | 'R') => brazo(l, 1.0, -0.45, 0.75, 0.4, 0.55);
/** lleva el caracol abajo, a su lado (lejos de la cara) */
const LLEVA: Parcial = brazo('L', -0.5, 0.75, 1.05, 0.8, 0.6);
/** las dos manos al frente y arriba (al librero) */
const ALCANZA = (l: 'L' | 'R') => brazo(l, 1.75, -0.15, 0.15, -0.4, 0.3);
/** brazo arriba y a un lado (plumero, tocar un aro) */
const ARRIBA_A = (l: 'L' | 'R') => brazo(l, 2.65, 1.2, 0.9, 0, 0.2);
/** brazo estirado de lado (toca un aro) */
const TOCA = (l: 'L' | 'R') => brazo(l, 0.3, 1.45, 0.1, 0, 0.1);
const LADO_B = (l: 'L' | 'R') => brazo(l, 1.7, 1.3, 0.9, 0, 0.6);
/** abajo y a un lado (la mesa, el piso) */
const ABAJO = (l: 'L' | 'R') => brazo(l, -0.5, 0.75, 1.05, 0.8, 0.3);
/** caracol boca abajo sobre la otra mano */
const SACUDE = (l: 'L' | 'R') => brazo(l, 1.15, -0.3, 0.9, -0.4, 0.6);
/** "¡shh!": índice frente a la boca (por fuera) */
const SHH: Parcial = { ...brazo('R', 1.9, -0.45, 0.05, -0.4, 1), senalaR: 1, cabX: 0.12, mirarY: 0.3, bocaAncho: 0.035, bocaAbre: 0.15, bocaCurva: -0.004, ojos: 0.75, cejaAng: -0.18 };
/** sentado: piernas al frente (el video baja el grupo) */
const SENTADO: Parcial = { piernaL: 1.5, piernaR: 1.5, rodillaL: 0.1, rodillaR: 0.1, cadY: 0 };
const CHAROLA = (l: 'L' | 'R') => brazo(l, 1.3, 0.15, 0.15, -0.8, 0.5);
const RECARGA = (l: 'L' | 'R') => brazo(l, -0.5, 0.15, 0, -0.8, 0.2);

const ESCUCHA: Parcial = { ...OREJA('L'), cabZ: 0.14, mirarX: 0.3, mirarY: 0.1 };
const HOMBRO: Parcial = { cabZ: 0.36, ladeo: 0.04 };
const CONTENTO = POSES.contento;
const DUDA_CARA: Parcial = { cejaAsim: 0.022, cejaAng: 0.12, bocaChueca: 0.7, bocaCurva: -0.004, bocaAncho: 0.05, mirarY: 0.35 };
const OJOS_CERRADOS: Parcial = { ojos: 0.04 };
const ENOJO: Parcial = { cejaAng: -0.28, cejaAlto: -0.008, ojos: 0.72, bocaChueca: 0.6, bocaCurva: -0.012 };
const SORPRESA_CARA: Parcial = { ojos: 1.22, pupila: 0.8, cejaAlto: 0.028, bocaAncho: 0.04, bocaAbre: 0.7, bocaCurva: 0 };

// --- lugares donde está Tilo
export const A = { x: 1.8, z: -1.0 }; // frente al librero
export const B = { x: 0.55, z: 0.3 }; // brincos, sobre la alfombra
export const RA = { x: 0.3, z: -0.95 }; // toca el aro del refri (der.) y el del viento (izq.)
export const RB = { x: 0.85, z: -0.95 }; // toca el de los tubos
export const C = { x: 0.35, z: -0.15 }; // junto al corte del caracol
export const D = { x: -0.66, z: 0.5 }; // junto a la mesa
export const E = { x: -0.2, z: 0.5 }; // remate, sentado en la alfombra

/** Brincos de tijera: fase 0–1 de cada brinco (o −1 si no brinca). */
export const BRINCOS = { desde: T.n6 + 1.95, hasta: T.brinca + 0.6, n: 7 };
export const faseBrinco = (t: number) => {
  if (t < BRINCOS.desde || t > BRINCOS.hasta) return -1;
  return (((t - BRINCOS.desde) / (BRINCOS.hasta - BRINCOS.desde)) * BRINCOS.n) % 1;
};

/** Sentado (remate): cuánto se baja el grupo de Tilo (0 parado → 1 sentado). */
export const SENTADO_DESDE = R.sienta;
export const BAJA_SENTADO = 0.17;

const camino: ClaveCamino[] = [
  { t: 0, x: A.x, z: A.z, yaw: 35 },
  { t: 1.15, x: A.x, z: A.z, yaw: 38 },
  { t: 1.35, x: A.x, z: A.z, yaw: 62 },
  { t: 1.6, x: A.x, z: A.z, yaw: 60 },
  { t: 1.95, x: A.x, z: A.z, yaw: 12 },
  { t: T.sala - 1.6, x: A.x, z: A.z, yaw: 10 },
  { t: T.aqui - 0.1, x: A.x, z: A.z, yaw: -115 },
  { t: T.sala + 0.4, x: A.x, z: A.z, yaw: -115 },
  { t: T.sala + 0.8, x: A.x, z: A.z, yaw: 12 },
  { t: T.polvo + 0.7, x: A.x, z: A.z, yaw: 10 },
  { t: T.n6 + 1.3, x: B.x, z: B.z, yaw: -30 },
  { t: T.n6 + 1.45, x: B.x, z: B.z, yaw: 0 },
  // N8: a los aros (de frente a la cámara, los toca de lado)
  { t: T.atrapa - 0.4, x: B.x, z: B.z, yaw: 0 },
  { t: T.refri - 0.5, x: RA.x, z: RA.z, yaw: -20 },
  { t: T.refri - 0.3, x: RA.x, z: RA.z, yaw: 0 },
  { t: T.viento + 0.15, x: RA.x, z: RA.z, yaw: 0 },
  { t: T.tubos - 0.15, x: RB.x, z: RB.z, yaw: 10 },
  { t: T.tubos + 0.5, x: RB.x, z: RB.z, yaw: 0 },
  // N9–N10: junto al corte
  { t: T.n9 + 0.9, x: C.x, z: C.z, yaw: 10 },
  { t: T.apagan, x: C.x, z: C.z, yaw: 25 },
  { t: T.n10 + 0.4, x: C.x, z: C.z, yaw: 15 },
  { t: T.olas + 0.2, x: C.x, z: C.z, yaw: 0 },
  { t: T.n11 - 0.1, x: D.x, z: D.z, yaw: 0 },
  { t: T.n12 - 1.3, x: D.x, z: D.z, yaw: 0 },
  { t: T.vaso - 0.8, x: D.x, z: D.z, yaw: -15 },
  { t: T.vaso + 0.3, x: D.x, z: D.z, yaw: 5 },
  { t: T.n13, x: D.x, z: D.z, yaw: 8 },
  { t: T.medio, x: D.x, z: D.z, yaw: 18 },
  { t: T.n14, x: D.x, z: D.z, yaw: 6 },
  { t: DESCONGELA + 0.3, x: D.x, z: D.z, yaw: 6 },
  { t: R.oye - 0.2, x: E.x, z: E.z, yaw: 5 },
  // sale corriendo a la cocina (fuera de cuadro a la izquierda) y vuelve con la charola y el arroz
  { t: R.sale - 0.1, x: E.x, z: E.z, yaw: -40 },
  { t: R.sale, x: E.x, z: E.z, yaw: -90 },
  { t: R.sale + 0.7, x: -1.05, z: E.z - 0.1, yaw: -90 },
  { t: R.vuelve - 0.6, x: -1.05, z: E.z - 0.1, yaw: 90 },
  { t: R.vuelve, x: E.x, z: E.z, yaw: 60 },
  { t: R.vuelve + 0.3, x: E.x, z: E.z, yaw: 8 },
  { t: 99, x: E.x, z: E.z, yaw: 8 },
];

const poses: ClavePose[] = [
  // 0–1.2: sacude el librero de puntitas con el plumero (izquierda)
  { t: 0, pose: [CONTENTO, ARRIBA_A('L'), { cadY: 0.03, cabY: 0.45, mirarX: 0.7 }] },
  ...[0.22, 0.44, 0.66, 0.88].map((t, i): ClavePose => ({ t, pose: [CONTENTO, i % 2 ? ARRIBA_A('L') : LADO_B('L'), { cadY: 0.03, cabY: 0.45, mirarX: 0.7 }] })),
  { t: 1.05, pose: [ARRIBA_A('L'), SORPRESA_CARA, { cadY: 0.02, cabY: 0.4, mirarX: 0.8, bocaAbre: 0.4 }] },
  { t: 1.4, pose: [ALCANZA('L'), ALCANZA('R'), { cabY: 0.05, cabX: 0.05, ojos: 1.1, bocaCurva: 0.015 }] },
  { t: 1.75, pose: [LLEVA, { cabX: 0.18, ojos: 1.05, bocaCurva: 0.016 }] },
  { t: 1.95, pose: [LLEVA, { cabX: 0.12, cabY: 0.45, mirarX: 0.9, ojos: 0.7, bocaAbre: 0.35, bocaAncho: 0.028, bocaCurva: 0 }] },
  { t: 2.25, pose: [LLEVA, { cabX: 0.1, ojos: 0.9, bocaCurva: 0.012 }] },
  { t: 2.55, pose: [ESCUCHA, { ojos: 1 }] },
  { t: 3.5, pose: [ESCUCHA, SORPRESA_CARA, { bocaAbre: 0.45 }] },
  { t: 4.1, pose: [ESCUCHA, DUDA_CARA, { ojos: 1.1 }] },
  { t: T.oreja, pose: [ESCUCHA, DUDA_CARA, { cabZ: 0.2, ojos: 1.0 }] },
  { t: T.mar, pose: [ESCUCHA, { bocaCurva: 0.02, ojos: 1.15, cejaAlto: 0.02, mirarY: 0.4 }] },
  { t: T.aqui - 0.3, pose: [LLEVA, { cabY: -0.2, cabX: -0.05, mirarX: -0.6, ojos: 1.1 }] },
  { t: T.sala + 0.3, pose: [LLEVA, { cabY: -0.2, mirarX: -0.6 }] },
  { t: T.sala + 0.6, pose: [LLEVA, DUDA_CARA, { cabX: 0.2, mirarY: -0.4 }] },
  // N3: se lo pega más, la casa hace ruido
  { t: T.n3 - 0.2, pose: [ESCUCHA, { cabZ: 0.24, ojos: 0.8 }] },
  { t: T.n3 + 0.6, pose: [ESCUCHA, ENOJO, { cabZ: 0.2, cabY: -0.45, mirarX: -0.9 }] },
  { t: T.n3 + 1.3, pose: [ESCUCHA, ENOJO, { cabZ: 0.18, cabY: 0.35, mirarX: 0.9, mirarY: 0.4 }] },
  { t: T.ruido, pose: [ESCUCHA, ENOJO, { cabZ: 0.2, cabX: 0.12, mirarY: -0.6 }] },
  { t: T.shh - 0.35, pose: [ESCUCHA, POSES.anticipa, ENOJO, brazo('R', 0.6, -0.2, 1.2, 0)] },
  { t: T.shh - 0.05, pose: [ESCUCHA, SHH] },
  { t: T.shh + 0.5, pose: [ESCUCHA, SHH] },
  // N4: el mundo se calló
  { t: T.n4 - 0.1, pose: [ESCUCHA, SORPRESA_CARA, { bocaAbre: 0.3, cabZ: 0.05 }] },
  { t: T.n4 + 0.8, pose: [LLEVA, { cabY: -0.6, mirarX: -0.9, ojos: 1.1 }] },
  { t: T.n4 + 1.7, pose: [LLEVA, { cabY: 0.55, mirarX: 0.9, ojos: 1.1, cejaAlto: 0.015 }] },
  { t: T.caso, pose: [LLEVA, CONTENTO, { bocaCurva: 0.03, bocaAncho: 0.09, ojos: 0.7, cabZ: -0.08 }] },
  // N5: oye... nada
  { t: T.n5 - 0.9, pose: [ESCUCHA, CONTENTO, OJOS_CERRADOS] },
  { t: T.n5 - 0.6, pose: [ESCUCHA, CONTENTO, OJOS_CERRADOS] },
  { t: T.n5 - 0.25, pose: [ESCUCHA, DUDA_CARA, { ojos: 1.15, bocaAbre: 0.3 }] },
  { t: T.n5 + 0.4, pose: [LLEVA, DUDA_CARA, { cabX: 0.2, cabY: 0.35, mirarX: 0.9, mirarY: -0.5 }] },
  { t: T.apago - 0.2, pose: [ESCUCHA, DUDA_CARA, { cabZ: 0.25, ojos: 0.9 }] },
  { t: T.apago + 0.3, pose: [LLEVA, ENOJO, { cabX: 0.2, mirarY: -0.5 }] },
  ...[0.55, 0.7, 0.85, 1.0].map((dt, i): ClavePose => ({ t: T.apago + dt, pose: [LLEVA, brazo('R', 1.0, -0.45, i % 2 ? 0.95 : 0.55, 0.4, 1), ENOJO, { cabX: 0.2, mirarY: -0.5 }] })),
  // N6a: lo sacude boca abajo sobre la mano
  { t: T.n6a + 0.1, pose: [LLEVA, DUDA_CARA, { cabX: 0.2, cabY: 0.35, mirarX: 0.9, mirarY: -0.6 }] },
  ...Array.from({ length: 10 }, (_, i): ClavePose => ({ t: T.n6a + 0.6 + i * 0.22, pose: [brazo('L', -0.5 + (i % 2 ? 0.25 : -0.1), 0.75, 1.05, 0.8, 0.6), DUDA_CARA, { cabX: 0.2, cabY: 0.35, mirarX: 0.9, mirarY: -0.6 }] })),
  { t: T.polvo - 0.1, pose: [LLEVA, { cabX: 0.25, mirarY: -0.7, ojos: 1.15 }] },
  { t: T.polvo + 0.3, pose: [LLEVA, ENOJO, { cabX: 0.15, ojos: 0.5, bocaChueca: -0.8 }] },
  ...[0.5, 0.62, 0.74, 0.86].map((dt, i): ClavePose => ({ t: T.polvo + dt, pose: [LLEVA, brazo('R', 0.6, i % 2 ? 0.7 : 0.3, 0.6, 0, 0), ENOJO, { ojos: 0.6 }] })),
  { t: T.polvo + 1.0, pose: [LLEVA, { mirarX: -0.4 }] },
  { t: T.n6 + 1.5, pose: [ABAJO('L'), { cadY: -0.06, incl: 0.25, cabX: 0.2, mirarY: -0.7 }] },
  { t: T.n6 + 1.85, pose: [CONTENTO, { cejaAlto: 0.01 }] },
  // N6: brincos de tijera (el video agrega el brinco en y)
  ...Array.from({ length: BRINCOS.n * 2 + 1 }, (_, i): ClavePose => {
    const arriba = i % 2 === 1;
    return {
      t: BRINCOS.desde + (i * (BRINCOS.hasta - BRINCOS.desde)) / (BRINCOS.n * 2),
      pose: arriba
        ? [{ adelL: 2.75, abreL: 0.9, codoL: 0.3, adelR: 2.75, abreR: 0.9, codoR: 0.3, manoL: 0, manoR: 0, abrePiernas: 0.2, bocaAbre: 0.5, bocaCurva: 0.02, ojos: 0.9 }]
        : [{ adelL: 0.1, abreL: 0.25, codoL: 0.3, adelR: 0.1, abreR: 0.25, codoR: 0.3, abrePiernas: 0.03, bocaAbre: 0.3, bocaCurva: 0.015, ojos: 0.9 }],
      curva: 'lineal',
    };
  }),
  { t: T.callado - 1.0, pose: [{ incl: 0.22, cadY: -0.03, cabX: 0.1, bocaAbre: 0.65, bocaAncho: 0.06, ojos: 0.6, adelL: -0.1, adelR: -0.1 }] },
  { t: T.callado - 0.5, pose: [ABAJO('L'), { cadY: -0.06, incl: 0.25, cabX: 0.2, bocaAbre: 0.5, ojos: 0.6 }] },
  { t: T.callado, pose: [ESCUCHA, { bocaAbre: 0.35, ojos: 0.9 }] },
  { t: T.callado + 0.6, pose: [ESCUCHA, ENOJO, { bocaAbre: 0.2 }] },
  { t: T.n7 - 0.4, pose: [ESCUCHA, ENOJO, { bocaAbre: 0.55, bocaAncho: 0.03, ojos: 0.5 }] },
  // N7: la pista
  { t: T.n7 + 0.4, pose: [LLEVA, DUDA_CARA, { cabX: 0.2, mirarY: -0.5 }] },
  { t: T.n7 + 1.5, pose: [LLEVA, DUDA_CARA, { cabY: -0.35, mirarX: -0.8 }] },
  { t: T.pocoMar - 0.3, pose: [LLEVA, { cabX: -0.15, mirarY: 0.9, ojos: 1.1 }] },
  { t: T.n8 - 0.2, pose: [LLEVA, { cabX: -0.12, mirarY: 0.8, ojos: 1.0, bocaCurva: 0.015 }] },
  // N8: aros; se pone el caracol entre la cabeza y el hombro para tener las dos manos
  { t: T.n8 + 0.6, pose: [LLEVA, SORPRESA_CARA, { bocaAbre: 0.3, cabY: -0.3, mirarX: -0.8 }] },
  { t: T.atrapa - 0.5, pose: [HOMBRO, { cabY: 0.1, bocaCurva: 0.015 }] },
  { t: T.refri - 0.35, pose: [HOMBRO, TOCA('R'), { mirarX: -0.8 }] },
  { t: T.refri + 0.15, pose: [HOMBRO, TOCA('R'), { ojos: 1.15, mirarX: -0.8, bocaAbre: 0.25 }] },
  { t: T.viento - 0.3, pose: [HOMBRO, TOCA('L'), { mirarX: 0.8, mirarY: 0.5 }] },
  { t: T.viento + 0.15, pose: [HOMBRO, TOCA('L'), { ojos: 1.15, mirarX: 0.8, mirarY: 0.5, bocaCurva: 0.02 }] },
  { t: T.tubos - 0.3, pose: [HOMBRO, TOCA('L'), { mirarX: 0.8 }] },
  { t: T.tubos + 0.2, pose: [HOMBRO, TOCA('L'), { ojos: 1.1, mirarX: 0.8, bocaCurva: 0.025 }] },
  { t: T.tubos + 0.8, pose: [ESCUCHA, CONTENTO, { ojos: 0.5 }] },
  // N9: se asoma al corte
  { t: T.n9 + 1.0, pose: [ESCUCHA, { cabY: 0.4, mirarX: 0.9 }] },
  { t: T.apagan - 0.2, pose: [LLEVA, { incl: 0.2, cabY: 0.5, cabX: 0.05, mirarX: 1, ojos: 1.15 }] },
  { t: T.crecen, pose: [LLEVA, { incl: 0.24, cabY: 0.55, mirarX: 1, ojos: 1.2, bocaCurva: 0.02 }] },
  { t: T.resonar, pose: [LLEVA, { cabY: 0.2, cabX: -0.2, mirarY: 0.8, mirarX: 0.5, bocaCurva: 0.02 }] },
  // N10: compara las dos ondas moviendo la mano como ola
  { t: T.n10 + 0.3, pose: [LLEVA, brazo('R', 2.4, 0.8, 0.6, 0, 0.1), { cabX: -0.25, mirarY: 1 }] },
  ...Array.from({ length: 8 }, (_, i): ClavePose => ({ t: T.n10 + 0.6 + i * 0.32, pose: [LLEVA, brazo('R', 2.4 + (i % 2 ? 0.25 : -0.15), 0.6 + (i % 2 ? 0.35 : -0.1), 0.5, 0, 0.1), { cabX: -0.25, mirarY: 1, mirarX: i < 4 ? -0.3 : 0.6, bocaCurva: 0.02 }] })),
  { t: T.olas + 0.2, pose: [LLEVA, CONTENTO, { cabX: -0.1, mirarY: 0.6 }] },
  // N11: ojos cerrados, la cabeza pone la playa; abre un ojo y sopla
  { t: T.n11 + 0.1, pose: [ESCUCHA, CONTENTO, OJOS_CERRADOS] },
  { t: T.playa, pose: [ESCUCHA, CONTENTO, OJOS_CERRADOS, { bocaCurva: 0.03, bocaAncho: 0.09, cabZ: 0.2 }] },
  { t: T.sopla - 0.45, pose: [ESCUCHA, { ojos: 0.04, cejaAsim: -0.03, bocaCurva: 0.025, cabX: -0.1 }] },
  { t: T.sopla - 0.05, pose: [ESCUCHA, { ojos: 0.5, cejaAsim: 0.03, cabX: -0.2, mirarY: 1, bocaAbre: 0.35, bocaAncho: 0.025, bocaCurva: 0 }] },
  { t: T.sopla + 0.45, pose: [ESCUCHA, { ojos: 1, cabX: -0.15, mirarY: 0.6, bocaCurva: 0.024, bocaAncho: 0.085 }] },
  // N12: deja el caracol, vaso (der.) y mano ahuecada (izq.)
  { t: T.n12 - 0.6, pose: [ABAJO('L'), { cadY: -0.05, incl: 0.2, cabX: 0.15 }] },
  { t: T.vaso - 0.7, pose: [ABAJO('R'), { incl: 0.12, cabY: -0.3, mirarX: -0.8 }] },
  { t: T.vaso, pose: [OREJA('R'), { cabZ: -0.14, ojos: 0.6, cejaAng: 0.1, bocaAncho: 0.04, bocaCurva: 0.004, mirarX: -0.4 }] },
  { t: T.mano - 0.1, pose: [OREJA('R'), { cabZ: -0.14, ojos: 0.5, bocaChueca: -0.5, cejaAsim: -0.02 }] },
  { t: T.mano + 0.3, pose: [OREJA('L', 0.5), PECHO('R'), { cabZ: 0.14, ojos: 0.85, bocaCurva: 0.02, mirarX: 0.4 }] },
  { t: T.mano + 1.4, pose: [OREJA('L', 0.5), PECHO('R'), { cabZ: 0.16, ojos: 0.3, bocaCurva: 0.025 }] },
  { t: T.distinto - 0.9, pose: [OREJA('R'), { cabZ: -0.14, ojos: 0.6, bocaChueca: -0.5 }] },
  { t: T.distinto - 0.2, pose: [OREJA('R'), OREJA('L', 0.5), { ojos: 1.1, bocaAbre: 0.3 }] },
  { t: T.distinto + 0.5, pose: [PECHO('R'), { cabX: -0.2, mirarY: 1, ojos: 1.1, bocaCurva: 0.02 }] },
  { t: T.n13 - 0.4, pose: [ABAJO('R'), { cadY: -0.05, incl: 0.2, cabX: 0.15, cabY: -0.2 }] },
  // N13: la oreja de gis; se toca el lado de la cabeza por fuera
  { t: T.n13 + 0.3, pose: [{ cabY: 0.35, mirarX: 1, ojos: 1.1 }] },
  { t: T.tubito, pose: [OREJA('L', 0.2), { cabY: 0.3, mirarX: 1, cabZ: 0.08 }] },
  { t: T.medio + 0.4, pose: [OREJA('L', 0.2), { cabY: 0.25, mirarX: 1, mirarY: -0.3, ojos: 1.15, bocaAbre: 0.3 }] },
  { t: T.voz, pose: [{ cabY: 0.1, mirarX: 0.5, bocaCurva: 0.02 }] },
  // N14: recoge el caracol, la respuesta
  { t: T.n14 + 0.2, pose: [ABAJO('L'), { cadY: -0.06, incl: 0.25, cabX: 0.2 }] },
  { t: T.n14 + 0.8, pose: [ESCUCHA, { ojos: 0.9 }] },
  { t: T.no, pose: [ESCUCHA, DUDA_CARA, { cabZ: 0.18 }] },
  { t: T.casa, pose: [ESCUCHA, { cabY: -0.25, mirarX: -0.9, ojos: 1.1 }] },
  { t: T.hueco - 0.2, pose: [ESCUCHA, POSES.anticipa, { ojos: 0.9 }] },
  { t: T.hueco + 0.2, pose: [ESCUCHA, POSES.entendio, OREJA('L')] },
  { t: T.hueco + 0.7, pose: [ESCUCHA, POSES.entendio, OREJA('L'), { bocaAbre: 0.9 }] },
  { t: T.hueco + 1.2, pose: [ESCUCHA, CONTENTO, { cabX: 0.12, ojos: 0.6, bocaCurva: 0.03 }] },
  { t: T.hueco + 1.6, pose: [ESCUCHA, CONTENTO, { cabX: -0.06, ojos: 0.6, bocaCurva: 0.03 }] },
  { t: T.hueco + 2.0, pose: [ESCUCHA, CONTENTO, { cabX: 0.12, ojos: 0.6, bocaCurva: 0.03 }] },
  // descongelado y remate
  { t: DESCONGELA + 0.4, pose: [ESCUCHA, { ojos: 1.1, cabY: -0.2 }] },
  { t: R.oye, pose: [ESCUCHA, { cabZ: 0.3, ojos: 0.7, bocaCurva: 0.02 }] },
  { t: R.oye + 0.5, pose: [ESCUCHA, { cabZ: 0.3, cabY: -0.45, mirarX: -1, cejaAlto: 0.025, bocaCurva: 0.03, bocaAncho: 0.09 }] },
  { t: R.sale - 0.15, pose: [ABAJO('L'), { cadY: -0.05, incl: 0.2 }] },
  { t: R.sale + 0.1, pose: [CONTENTO, { incl: 0.12 }] },
  { t: R.vuelve - 0.6, pose: [PECHO('L'), PECHO('R'), CONTENTO] },
  { t: R.vuelve + 0.2, pose: [PECHO('L'), PECHO('R'), CONTENTO, { bocaCurva: 0.03 }] },
  { t: R.vacia - 0.1, pose: [ABAJO('L'), ABAJO('R'), { cadY: -0.06, incl: 0.25, cabX: 0.25 }] },
  { t: R.vacia + 0.15, pose: [SACUDE('L'), SACUDE('R'), { incl: 0.12, cabX: 0.3, mirarY: -0.8, bocaCurva: 0.02 }] },
  { t: R.sienta - 0.15, pose: [SACUDE('L'), SACUDE('R'), { incl: 0.12, cabX: 0.3, mirarY: -0.8 }] },
  { t: R.sienta + 0.25, pose: [SENTADO, CHAROLA('L'), CHAROLA('R'), { cabX: 0.2, mirarY: -0.6 }] },
  { t: R.mece - 0.15, pose: [SENTADO, CHAROLA('L'), CHAROLA('R'), HOMBRO, { cabX: 0.1, ojos: 0.04, bocaCurva: 0.03 }] },
  ...Array.from({ length: 9 }, (_, i): ClavePose => ({
    t: R.mece + 0.25 + i * 0.47,
    pose: [SENTADO, CHAROLA('L'), CHAROLA('R'), HOMBRO, { ladeo: (i % 2 ? 1 : -1) * (0.05 + i * 0.012), ojos: 0.04, bocaCurva: 0.03, bocaAncho: 0.085 }],
  })),
  { t: R.ola + 0.15, pose: [SENTADO, CHAROLA('L'), CHAROLA('R'), HOMBRO, SORPRESA_CARA, { ojos: 0.04, bocaAbre: 0.6 }] },
  { t: R.abre, pose: [SENTADO, CHAROLA('L'), CHAROLA('R'), HOMBRO, { ojos: 1.15, cabX: 0.3, mirarY: -0.9, bocaAbre: 0.2 }] },
  { t: R.vasoToma, pose: [SENTADO, CHAROLA('L'), brazo('R', 0.7, 0.6, 0, -0.4, 0.4), HOMBRO, { cabX: 0.25, cabY: -0.2, mirarY: -0.7 }] },
  { t: R.voltea, pose: [SENTADO, CHAROLA('L'), brazo('R', 1.0, 0.3, 0.15, 0, 0.5), HOMBRO, { cabX: 0.2, mirarY: -0.5, bocaCurva: 0.02 }] },
  { t: R.levanta, pose: [SENTADO, CHAROLA('L'), brazo('R', 1.5, 0.3, 0.6, 0, 0.5), HOMBRO, { cabX: 0.25, mirarY: -0.7, ojos: 1.15, bocaCurva: 0.03 }] },
  { t: R.desmorona + 0.2, pose: [SENTADO, CHAROLA('L'), PECHO('R'), HOMBRO, { cabX: 0.25, mirarY: -0.7, ojos: 0.8, bocaCurva: -0.01, cejaAng: 0.2 }] },
  { t: R.hombros, pose: [SENTADO, brazo('L', 0.6, 0.8, 1.4, 0.8, 0), brazo('R', 0.6, 0.8, 1.4, 0.8, 0), HOMBRO, { bocaChueca: 0.5, cejaAlto: 0.02 }] },
  { t: R.recarga, pose: [SENTADO, RECARGA('L'), RECARGA('R'), HOMBRO, CONTENTO, { incl: -0.3, ojos: 0.5, bocaCurva: 0.03 }] },
  { t: 99, pose: [SENTADO, RECARGA('L'), RECARGA('R'), HOMBRO, CONTENTO, { incl: -0.3, ojos: 0.5, bocaCurva: 0.03 }] },
];

export const TILO: Actuacion = {
  semilla: 7,
  camino,
  poses,
  remolino: [
    { t: 0, estado: 'normal' },
    { t: 4.14, estado: 'duda' },
    { t: T.shh + 0.35, estado: 'erizado' },
    { t: T.n4 + 0.6, estado: 'duda' },
    { t: T.hueco, estado: 'entendio' },
    { t: R.ola + 0.2, estado: 'duda' },
    { t: R.hombros, estado: 'normal' },
  ],
  parpadeos: [6.2, 14.6, 31.8, 44.0, 61.2, 69.0],
};

// --- cámara
const K = (t: number, pos: V3, mira: V3, mm = 40, curva?: ClaveCam['curva']): ClaveCam => ({ t, pos, mira, mm, curva });
/** corte seco: dos claves casi en el mismo instante */
const corte = (t: number, pos: V3, mira: V3, mm = 40): ClaveCam[] => [K(t, pos, mira, mm, 'paso'), K(t + 0.001, pos, mira, mm, 'paso')];

export const CAMARA: ClaveCam[] = [
  K(0, [1.25, 1.02, 1.45], [1.85, 0.72, -1.0], 32),
  K(1.9, [1.38, 1.0, 1.2], [1.82, 0.74, -1.0], 34, 'suave'),
  K(2.6, [1.6, 0.98, 0.75], [1.8, 0.91, -1.0], 40, 'suave'),
  K(T.aqui - 0.5, [1.58, 0.98, 0.8], [1.8, 0.92, -1.0], 40),
  // la ventana: azoteas, tinacos, ni una playa
  ...corte(T.aqui - 0.2, [0.5, 1.35, 0.7], [0.5, 1.42, -3.0], 36),
  K(T.sala + 0.6, [0.5, 1.35, 0.45], [0.5, 1.42, -3.0], 36, 'lineal'),
  ...corte(T.sala + 0.62, [1.6, 0.98, 0.8], [1.8, 0.92, -1.0], 40),
  // N3: medio, la casa hace ruido (se ve la ventana atrás)
  K(T.n3 - 0.3, [1.5, 1.0, 1.0], [1.65, 0.92, -1.0], 38, 'suave'),
  K(T.shh - 0.6, [1.62, 0.96, 0.6], [1.8, 0.9, -1.0], 38, 'suave'),
  K(T.shh + 0.4, [1.66, 0.95, 0.5], [1.8, 0.88, -1.0], 40, 'suave'),
  // N4: medio general, nada se mueve (cortina inflada, pelusa)
  K(T.n4 + 0.4, [1.1, 1.15, 1.6], [1.6, 0.9, -1.1], 32, 'suave'),
  K(T.n5 - 1.0, [1.2, 1.1, 1.4], [1.65, 0.85, -1.0], 34, 'suave'),
  // N5: medio cerrado
  K(T.n5 - 0.2, [1.55, 0.95, 0.55], [1.8, 0.82, -1.0], 42, 'suave'),
  K(T.n6a, [1.55, 0.95, 0.5], [1.8, 0.8, -1.0], 42),
  // N6a: sacude el caracol (medio)
  K(T.n6a + 0.8, [1.6, 0.85, 0.6], [1.8, 0.62, -1.0], 40, 'suave'),
  K(T.polvo + 0.4, [1.6, 0.85, 0.6], [1.8, 0.65, -1.0], 40),
  // N6: camina a la alfombra y brinca (corazón)
  K(T.n6 + 1.3, [0.6, 1.0, 2.6], [0.55, 0.65, 0.3], 34, 'suave'),
  K(T.callado, [0.6, 0.95, 2.4], [0.55, 0.65, 0.3], 36, 'suave'),
  // N7: general del cuarto congelado
  K(T.n7 + 0.3, [0.5, 1.35, 3.4], [0.45, 1.05, -0.6], 30, 'suave'),
  K(T.n8, [0.45, 1.35, 3.5], [0.4, 1.1, -0.8], 30),
  // N8: general de los aros y recorrido
  K(T.n8 + 1.0, [0.4, 1.3, 3.5], [0.45, 1.15, -1.4], 28, 'suave'),
  K(T.atrapa + 0.4, [0.35, 1.2, 3.1], [0.4, 1.05, -1.4], 28, 'suave'),
  K(T.refri, [0.0, 1.1, 2.0], [-0.15, 0.95, -1.4], 30, 'suave'),
  K(T.viento + 0.2, [0.5, 1.15, 2.1], [0.55, 1.05, -1.4], 30, 'suave'),
  K(T.tubos + 0.2, [0.95, 1.05, 2.1], [1.05, 0.9, -1.4], 30, 'suave'),
  K(T.n9 - 0.2, [0.9, 1.05, 2.3], [0.95, 0.9, -0.9], 30, 'suave'),
  // N9–N10: el corte del caracol, a su lado
  K(T.n9 + 1.2, [0.86, 1.08, 2.85], [0.86, 0.95, -0.15], 30, 'suave'),
  K(T.n10, [0.86, 1.15, 2.9], [0.86, 1.05, -0.15], 30, 'suave'),
  K(T.olas, [0.86, 1.2, 2.95], [0.86, 1.12, -0.15], 30, 'suave'),
  // N11: cerrado, nube de pensamiento
  K(T.n11 + 0.1, [-0.64, 1.02, 2.05], [-0.65, 0.98, 0.5], 36, 'suave'),
  K(T.n12 - 1.6, [-0.64, 1.02, 2.0], [-0.65, 0.98, 0.5], 36),
  // N12: medio, vaso y mano
  K(T.vaso - 0.1, [-0.75, 1.05, 2.45], [-0.75, 0.98, 0.5], 34, 'suave'),
  K(T.distinto + 2.8, [-0.72, 1.05, 2.5], [-0.72, 1.0, 0.5], 34),
  // N13: oreja de gis
  K(T.distinto + 3.8, [-0.42, 0.95, 2.6], [-0.42, 0.8, 0.5], 30, 'suave'),
  K(T.voz, [-0.42, 0.95, 2.55], [-0.42, 0.8, 0.5], 30),
  // N14: la respuesta
  K(T.n14 + 0.8, [-0.55, 1.15, 2.75], [-0.55, 1.1, 0.5], 34, 'suave'),
  K(T.hueco, [-0.55, 1.16, 2.72], [-0.55, 1.11, 0.5], 34, 'suave'),
  K(DESCONGELA, [-0.55, 1.15, 2.68], [-0.55, 1.1, 0.5], 34),
  // remate
  K(R.oye, [-0.25, 1.0, 2.4], [-0.22, 0.72, 0.5], 36, 'suave'),
  K(R.sale - 0.2, [-0.2, 0.98, 2.1], [-0.2, 0.78, 0.5], 44, 'suave'),
  K(R.vuelve - 0.4, [-0.2, 0.98, 2.1], [-0.2, 0.7, 0.5], 44),
  K(R.vacia, [-0.15, 1.0, 2.5], [-0.18, 0.5, 0.5], 36, 'suave'),
  K(R.mece, [-0.15, 0.85, 2.2], [-0.18, 0.5, 0.55], 36, 'suave'),
  K(R.ola - 1.2, [-0.05, 0.95, 2.6], [-0.12, 0.47, 0.6], 32, 'suave'),
  K(R.abre, [0.0, 0.95, 2.6], [-0.1, 0.47, 0.65], 32),
  K(R.voltea, [0.0, 0.85, 2.25], [-0.18, 0.45, 0.7], 36, 'suave'),
  K(R.hombros, [0.0, 0.88, 2.3], [-0.15, 0.47, 0.65], 36),
  K(R.hombros + 3.2, [0.4, 1.35, 3.8], [-0.1, 0.62, 0.0], 32, 'suave'),
  K(99, [0.45, 1.4, 4.0], [-0.1, 0.65, 0.0], 32, 'lineal'),
];
