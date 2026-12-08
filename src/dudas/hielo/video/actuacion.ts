// Actuación de Tilo y cámara de `hielo`. Todo con los tiempos de tiempos.ts (que salen de la voz).
import { POSES, type Parcial } from '../../_base/tilo/poses';
import type { Actuacion, ClaveCamino, ClavePose } from '../../_base/tilo/actuacion';
import type { ClaveCam } from '../../_base/motor/camara';
import type { V3 } from '../../_base/motor/curvas';
import { DESCONGELA, DUDA, DURACION, MANTEL, REMATE, T } from './tiempos';

/** donde se para Tilo en la cabecera de la mesa (mirando a +x) */
export const EN_MESA = { x: -0.98, z: 0 };
/** junto a la banca, para sacar hielo de la hielera */
export const EN_HIELERA = { x: -1.2, z: 0.24 };
const YAW_HIELERA = -55;
/** donde sirve: un paso atrás, de frente, con la jarra a su izquierda (lejos de la cara) */
const EN_JARRA = { x: -1.1, z: 0.02 };

// ---------------------------------------------------------------- poses de este video

const SUDA: Parcial = { bocaAbre: 0.3, bocaCurva: -0.008, ojos: 0.78, cejaAng: 0.12, cejaAlto: 0.004 };
const ABANICA_A: Parcial = { adelL: 0.35, abreL: 1.15, codoL: 0.9, manoL: 0.85, tuerceL: 0.4 };
const ABANICA_B: Parcial = { adelL: 0.5, abreL: 0.95, codoL: 0.6, manoL: 0.85, tuerceL: -0.3 };
/** brazo derecho sobre el vaso, con un hielo en la mano */
const SOSTIENE: Parcial = { adelR: 1.55, abreR: -0.12, codoR: 0.25, manoR: 0.7, incl: 0.08, cabX: 0.18, mirarY: -0.45 };
const SUELTA: Parcial = { ...SOSTIENE, manoR: 0.05 };
/** el índice sobre el vaso y metido hasta el fondo */
export const HUNDE_ARRIBA: Parcial = { adelR: 1.5, abreR: -0.12, codoR: 0.2, manoR: 1, senalaR: 1, incl: 0.08, cabX: 0.22, mirarY: -0.55 };
export const HUNDE_ABAJO: Parcial = { adelR: 1.16, abreR: -0.12, codoR: 0.05, manoR: 1, senalaR: 1, incl: 0.12, cabX: 0.28, mirarY: -0.7 };
const DOS_ARRIBA: Parcial = { ...HUNDE_ARRIBA, senalaR: 0.5, manoR: 0.6 };
const DOS_ABAJO: Parcial = { ...HUNDE_ABAJO, senalaR: 0.5, manoR: 0.6 };
const MIRA_VASO: Parcial = { cabX: 0.22, mirarY: -0.5, incl: 0.04 };
const DECIDIDO: Parcial = { cejaAng: -0.12, bocaCurva: 0.008, bocaAncho: 0.06, ojos: 0.85 };
const ASOMBRO: Parcial = { ojos: 1.2, pupila: 0.85, cejaAlto: 0.012, bocaAbre: 0.4 };
const DE_LADO: Parcial = { cadY: -0.05, ladeo: 0.12, cabZ: 0.28, cabX: 0.1, mirarY: -0.3, ojos: 0.9, cejaAsim: 0.012 };
const SUELTA_SERVILLETA: Parcial = { adelL: 1.0, abreL: 0.05, codoL: 0.25, manoL: 0.1 };
const TOCA_ARRIBA: Parcial = { adelR: 1.3, abreR: -0.05, codoR: 0.35, senalaR: 1, manoR: 1, incl: 0.06, cabX: 0.3, mirarY: -0.6 };
const TOCA: Parcial = { adelR: 1.05, abreR: -0.05, codoR: 0.05, senalaR: 1, manoR: 1, incl: 0.1, cabX: 0.32, mirarY: -0.7 };
const MIRA_IZQ: Parcial = { cabY: -0.5, mirarX: -0.8 }; // a su derecha: a la izquierda del cuadro cuando ve a cámara
const MIRA_DER: Parcial = { cabY: 0.5, mirarX: 0.8 };
const IGUAL: Parcial = { adelL: 0.55, abreL: 0.55, codoL: 1.3, manoL: 0.0, adelR: 0.55, abreR: 0.55, codoR: 1.3, manoR: 0, cejaAlto: 0.01, bocaCurva: 0.012 };
const EMPUJA: Parcial = { adelL: 1.25, abreL: -0.25, codoL: 0.35, manoL: 0.1, adelR: 1.25, abreR: -0.25, codoR: 0.35, manoR: 0.1, incl: 0.22, cadY: -0.04, ojos: 0.5, bocaAbre: 0.15, cejaAng: -0.1 };
const ABRAZA: Parcial = { adelL: 0.95, abreL: -0.2, codoL: 1.05, manoL: 0.3, adelR: 0.95, abreR: -0.2, codoR: 1.05, manoR: 0.3, cabX: 0.3, mirarY: -0.6, bocaCurva: 0.02 };
const RISA: Parcial = { bocaAbre: 0.55, bocaCurva: 0.025, ojos: 0.35, cabZ: 0.08 };
const APRETADO: Parcial = { adelL: 0.35, abreL: -0.25, codoL: 1.7, adelR: 0.35, abreR: -0.25, codoR: 1.7, cadY: -0.02, ojos: 1.1, bocaCurva: 0.012 };
const ARRIBA_MIRA: Parcial = { cabX: -0.25, mirarY: 0.7, ojos: 1.15 };
const AGACHA_MIRA: Parcial = { cadY: -0.11, incl: 0.12, cabX: -0.15, mirarY: 0.5, adelL: 0.5, adelR: 0.5, codoL: 1.4, codoR: 1.4 };
const SENALA_IZQ: Parcial = { adelL: 1.65, abreL: 0.35, codoL: 0.1, manoL: 1, senalaL: 1 };
const PALMADA_A: Parcial = { adelR: 1.45, abreR: 0.45, codoR: 0.35, manoR: 0.05 };
const PALMADA_B: Parcial = { adelR: 1.2, abreR: 0.45, codoR: 0.55, manoR: 0.05 };
const SALUDA_A: Parcial = { adelL: 2.6, abreL: 0.25, codoL: 0.5, manoL: 0.0 };
const SALUDA_B: Parcial = { adelL: 2.6, abreL: 0.7, codoL: 0.5, manoL: 0.0 };
const UN_OJO: Parcial = { ojos: 0.45, cejaAsim: 0.022, cabZ: 0.16, cabX: 0.26, mirarY: -0.5, bocaAncho: 0.05, bocaCurva: -0.004 };
const AGACHA_HIELERA: Parcial = { cadY: -0.1, incl: 0.3, adelR: 0.8, abreR: 0.05, codoR: 0.15, manoR: 0.3, cabX: 0.2, mirarY: -0.5 };
const SACA: Parcial = { adelR: 1.3, abreR: 0.0, codoR: 0.8, manoR: 0.75, incl: 0.05, cabX: 0.1, mirarY: -0.2 };
const TOMA_JARRA: Parcial = { adelL: 0.3, abreL: 1.15, codoL: 0.45, manoL: 0.8, incl: 0.02, cabX: 0.15, cabY: 0.3, mirarX: 0.6, mirarY: -0.4 };
const SIRVE: Parcial = { adelL: 0.3, abreL: 1.4, codoL: 0.3, manoL: 0.8, tuerceL: 0.2, incl: 0.02, cabX: 0.2, cabY: 0.35, mirarX: 0.7, mirarY: -0.5, ojos: 0.55, bocaAbre: 0.12, bocaAncho: 0.05 };
const BRAZOS_CRUZADOS: Parcial = { adelL: 1.05, abreL: -0.55, codoL: 1.9, manoL: 0.6, adelR: 1.0, abreR: -0.5, codoR: 1.95, manoR: 0.6, cejaAng: -0.06, bocaCurva: 0.006 };
const DUERME: Parcial = { cabZ: 0.32, cabX: 0.25, ojos: 0.04, bocaAbre: 0.2, ladeo: 0.06 };
const TOCA_VASO: Parcial = { adelR: 1.32, abreR: -0.1, codoR: 0.12, manoR: 0.15, incl: 0.08, cabX: 0.2, mirarY: -0.5 };
const UF: Parcial = { bocaAbre: 0.35, ojos: 0.55, cejaAng: 0.16, bocaCurva: -0.01 };
const PIES: Parcial = { cabX: 0.5, mirarY: -0.85, incl: 0.1, ojos: 1.05 };
const ALIVIO: Parcial = { ojos: 0.04, bocaCurva: 0.028, bocaAbre: 0.25, cabX: -0.15, adelL: 0.3, abreL: 0.5, adelR: 0.3, abreR: 0.5 };
const PIE_L: Parcial = { piernaL: 0.55, rodillaL: 0.9, cadY: 0.01 };
const PIE_R: Parcial = { piernaR: 0.55, rodillaR: 0.9, cadY: 0.01 };
const FESTEJO: Parcial = { ...POSES.celebrar, adelL: 1.3, abreL: 1.3, codoL: 0.35, manoL: 1, adelR: 1.3, abreR: 1.3, codoR: 0.35, manoR: 1, cadY: 0.04 };

/** abanicarse con la servilleta (mano izquierda) de a hasta b */
const abanico = (a: number, b: number, base: Parcial[]): ClavePose[] => {
  const out: ClavePose[] = [];
  for (let t = a, i = 0; t < b; t += 0.17, i++) out.push({ t, pose: [...base, i % 2 ? ABANICA_B : ABANICA_A] });
  return out;
};
const alterna = (a: number, b: number, paso: number, x: Parcial[], y: Parcial[]): ClavePose[] => {
  const out: ClavePose[] = [];
  for (let t = a, i = 0; t < b; t += paso, i++) out.push({ t, pose: i % 2 ? y : x });
  return out;
};

// ---------------------------------------------------------------- tiempos de la actuación

export const SUELTA_HIELO = 1.0;
/** los tres empujones al hielo: [baja, suelta] */
export const EMPUJONES: Array<[number, number]> = [
  [4.75, 5.8], // blub y plop (hitos)
  [7.0, 7.9],
  [10.35, T.pausa - 0.15],
];
export const DEJA_SERVILLETA = 2.1;
export const P_REM = { ...REMATE };

const n2 = T.n2;
const [e1, e2, e3] = EMPUJONES;
const ANTES_N4 = Math.max(T.n4, MANTEL.listo) + 0.5;

const poses: ClavePose[] = [
  ...abanico(0, SUELTA_HIELO - 0.05, [SUDA, SOSTIENE]),
  { t: SUELTA_HIELO, pose: [SUDA, SUELTA, ABANICA_B] },
  { t: SUELTA_HIELO + 0.35, pose: [MIRA_VASO, SUDA, ABANICA_A] },
  ...abanico(SUELTA_HIELO + 0.5, DEJA_SERVILLETA - 0.35, [MIRA_VASO, SUDA]),
  { t: DEJA_SERVILLETA - 0.1, pose: [MIRA_VASO, SUDA, SUELTA_SERVILLETA] },
  { t: DEJA_SERVILLETA + 0.4, pose: [MIRA_VASO, { cejaAlto: 0.01 }] },
  { t: DUDA, pose: [POSES.duda] },
  { t: n2 - 0.1, pose: [POSES.duda] },
  // primer empujón
  { t: e1[0] - 0.35, pose: [HUNDE_ARRIBA, DECIDIDO] },
  { t: e1[0] + 0.35, pose: [HUNDE_ABAJO, DECIDIDO] },
  { t: e1[1] - 0.05, pose: [HUNDE_ABAJO, DECIDIDO] },
  { t: e1[1] + 0.12, pose: [HUNDE_ARRIBA, ASOMBRO], curva: 'rapida' },
  { t: e1[1] + 0.7, pose: [MIRA_VASO, POSES.duda] },
  // segundo, con dos dedos y cara de "esta vez sí"
  { t: e2[0] - 0.35, pose: [DOS_ARRIBA, DECIDIDO, { cejaAng: -0.18 }] },
  { t: e2[0] + 0.35, pose: [DOS_ABAJO, DECIDIDO, { cejaAng: -0.18, bocaAbre: 0.1 }] },
  { t: e2[1] - 0.05, pose: [DOS_ABAJO, DECIDIDO] },
  { t: e2[1] + 0.12, pose: [DOS_ARRIBA, ASOMBRO], curva: 'rapida' },
  // lo mira de lado, a la altura del agua
  { t: e2[1] + 0.8, pose: [DE_LADO] },
  { t: e3[0] - 0.5, pose: [DE_LADO, { cabZ: 0.18 }] },
  // tercero (se congela a medio subir)
  { t: e3[0], pose: [HUNDE_ARRIBA, DECIDIDO] },
  { t: e3[1] - 0.05, pose: [HUNDE_ABAJO, DECIDIDO] },
  { t: e3[1] + 0.12, pose: [HUNDE_ARRIBA, ASOMBRO], curva: 'rapida' },
  { t: T.pausa + 0.35, pose: [POSES.sorpresa] },
  { t: T.pausa + 0.6, pose: [POSES.sorpresa, { cabY: 0.4, mirarX: 0.6 }] },
  { t: T.pausa + 0.95, pose: [POSES.sorpresa, { cabY: -0.3, mirarX: -0.5 }] },
  { t: MANTEL.voltea - 0.7, pose: [MIRA_VASO, { cabX: 0.3, mirarY: -0.65, cejaAlto: 0.008, bocaCurva: 0.01 }] },
  { t: MANTEL.voltea - 0.3, pose: [TOCA_ARRIBA] },
  { t: MANTEL.voltea, pose: [TOCA], curva: 'rapida' },
  { t: MANTEL.voltea + 0.3, pose: [TOCA_ARRIBA, ASOMBRO] },
  { t: MANTEL.voltea + 0.7, pose: [POSES.sorpresa] },
  { t: MANTEL.desenrolla, pose: [POSES.sorpresa, { cabX: 0.25, mirarY: -0.5 }] },
  { t: MANTEL.listo + 0.2, pose: [POSES.contento] },
  // N4: hielo turbio y transparente
  { t: ANTES_N4, pose: [POSES.contento, MIRA_IZQ] },
  { t: T.burbujitas, pose: [MIRA_IZQ, { cabX: 0.05, mirarY: 0.1, ojos: 1.1 }] },
  { t: T.transparente, pose: [MIRA_IZQ, { cabY: -0.35, mirarY: 0.2, cejaAlto: 0.01 }] },
  { t: T.igual, pose: [IGUAL, MIRA_IZQ, { cabY: -0.2 }] },
  { t: T.n5 + 0.3, pose: [POSES.neutral, MIRA_DER] },
  // N5: balanza
  { t: T.kilo + 0.2, pose: [MIRA_DER, { cejaAlto: 0.01 }] },
  { t: T.kilo + 1.6, pose: [EMPUJA] },
  { t: T.kilo + 2.0, pose: [EMPUJA, { cadY: -0.07, incl: 0.28 }] },
  { t: T.gramos - 0.7, pose: [EMPUJA, { cadY: -0.07, incl: 0.28 }] },
  { t: T.gramos - 0.45, pose: [POSES.sorpresa, { cabY: 0.3 }], curva: 'rapida' },
  { t: T.gramos + 0.5, pose: [MIRA_DER, { cabX: -0.1, mirarY: 0.4 }] },
  // N6: moléculas
  { t: T.n6 + 1.0, pose: [ABRAZA, { cabX: 0.1 }] },
  { t: T.n6 + 1.5, pose: [ABRAZA] },
  { t: T.orejas, pose: [ABRAZA, { bocaCurva: 0.025, cabZ: 0.12 }] },
  { t: T.revueltos - 0.2, pose: [ABRAZA, { cabZ: -0.1 }] },
  { t: T.revueltos + 0.3, pose: [POSES.sorpresa] },
  { t: T.revueltos + 0.9, pose: [RISA] },
  { t: T.revueltos + 1.7, pose: [RISA, { cabZ: -0.1 }] },
  { t: T.apretados, pose: [APRETADO] },
  { t: T.n7 + 0.2, pose: [APRETADO, ARRIBA_MIRA] },
  { t: T.n7 + 1.3, pose: [ARRIBA_MIRA, { cabY: 0.4 }] },
  { t: T.n7 + 1.6, pose: [AGACHA_MIRA] },
  { t: T.n7 + 2.2, pose: [AGACHA_MIRA] },
  { t: T.vecinos - 0.1, pose: [MIRA_DER, ARRIBA_MIRA] },
  { t: T.manitas, pose: [MIRA_DER, { cabX: -0.1, bocaCurva: 0.015 }] },
  // N8: anillos y hueco
  { t: T.anillos + 0.4, pose: [POSES.contento, { cabX: -0.05 }] },
  { t: T.hueco, pose: [POSES.contento, { ojos: 1.1, bocaCurva: 0.03, bocaAbre: 0.2 }] },
  { t: T.caben - 0.1, pose: [POSES.contento] },
  { t: T.caben + 0.5, pose: [EMPUJA, { incl: 0.12, adelL: 1.5, adelR: 1.5 }] },
  { t: T.caben + 0.9, pose: [EMPUJA, { incl: 0.18, adelL: 1.35, adelR: 1.35 }] },
  { t: T.n9 - 0.2, pose: [EMPUJA, { incl: 0.16, adelL: 1.4, adelR: 1.4 }] },
  // N9: crece y flota
  { t: T.n9 + 0.4, pose: [POSES.neutral, MIRA_DER] },
  { t: T.crece + 0.4, pose: [MIRA_DER, ASOMBRO] },
  { t: T.crece + 1.0, pose: [ARRIBA_MIRA, ASOMBRO] },
  { t: T.nueve, pose: [MIRA_DER, { bocaCurva: 0.015 }] },
  { t: T.flota, pose: [POSES.entendio] },
  { t: T.flota + 0.4, pose: [SENALA_IZQ, { bocaAbre: 0.5, bocaCurva: 0.03, ojos: 1.1 }] },
  { t: T.flota + 0.65, pose: [SENALA_IZQ, { cabX: 0.15, bocaCurva: 0.03 }] },
  { t: T.flota + 0.85, pose: [SENALA_IZQ, { cabX: -0.08, bocaCurva: 0.03 }] },
  { t: T.flota + 1.05, pose: [SENALA_IZQ, { cabX: 0.15, bocaCurva: 0.03 }] },
  { t: T.n10 + 0.5, pose: [POSES.contento] },
  // N10: los demás se hunden
  { t: T.n10 + 1.6, pose: [MIRA_IZQ, { cejaAlto: 0.008 }] },
  { t: T.hunde10, pose: [MIRA_IZQ, { cabX: 0.25, mirarY: -0.5, ojos: 1.15 }] },
  ...alterna(T.hunde10 + 0.6, T.n11 - 0.3, 0.28, [PALMADA_A, MIRA_IZQ, { bocaCurva: 0.025 }], [PALMADA_B, MIRA_IZQ, { bocaCurva: 0.025 }]),
  { t: T.n11 - 0.2, pose: [POSES.contento] },
  // N11: lago
  { t: T.n11 + 0.8, pose: [MIRA_DER, { cejaAlto: 0.01 }] },
  { t: T.tapa, pose: [MIRA_DER, { cabX: -0.12, mirarY: 0.3 }] },
  { t: T.cuatroGrados - 0.2, pose: [MIRA_DER, { cabX: 0.15, mirarY: -0.3 }] },
  ...alterna(T.peces - 0.3, T.peces + 1.6, 0.25, [SALUDA_A, MIRA_DER, { bocaCurva: 0.02, bocaAbre: 0.3 }], [SALUDA_B, MIRA_DER, { bocaCurva: 0.02, bocaAbre: 0.3 }]),
  { t: T.peces + 1.9, pose: [MIRA_DER, { bocaAbre: 0.45, ojos: 1.1 }] },
  // N12: de vuelta al vaso
  { t: T.n12 + 0.6, pose: [POSES.neutral] },
  { t: T.n12 + 2.0, pose: [MIRA_VASO] },
  { t: T.borde, pose: [UN_OJO] },
  { t: T.derrite, pose: [MIRA_VASO, { ojos: 1.05 }] },
  { t: T.gota, pose: [UN_OJO, { cabZ: 0.22 }] },
  { t: T.apartado, pose: [MIRA_VASO, { bocaCurva: 0.02 }] },
  { t: DESCONGELA, pose: [POSES.sorpresa, { cabX: 0.15 }] },
  // remate
  { t: REMATE.idea, pose: [POSES.entendio] },
  { t: REMATE.saca + 0.3, pose: [AGACHA_HIELERA] },
  { t: REMATE.saca + 0.55, pose: [AGACHA_HIELERA, { manoR: 0.8 }] },
  { t: REMATE.saca + 0.8, pose: [SACA, { bocaCurva: 0.015 }] },
  { t: REMATE.suelta - 0.15, pose: [SOSTIENE] },
  { t: REMATE.suelta, pose: [SUELTA] },
  { t: REMATE.jarra, pose: [TOMA_JARRA] },
  { t: REMATE.sirve, pose: [SIRVE] },
  { t: REMATE.lleno - 0.1, pose: [SIRVE, { tuerceL: 0.35 }] },
  { t: REMATE.lleno + 0.05, pose: [TOMA_JARRA] },
  { t: REMATE.rapida - 0.04, pose: [BRAZOS_CRUZADOS] },
  // cámara rápida
  ...(() => {
    const a = REMATE.rapida;
    const b = REMATE.normal - 0.15;
    const ciclo: Parcial[][] = [
      [BRAZOS_CRUZADOS],
      [ABANICA_A, SUDA],
      [ABANICA_B, SUDA],
      [ABANICA_A, SUDA],
      [MIRA_VASO, { adelR: 1.1, abreR: 0.4, codoR: 0.3 }],
      [MIRA_VASO, { adelR: 0.4, codoR: 1.6, bocaAbre: 0.4 }],
      [DUERME],
      [DUERME, { cabZ: 0.36 }],
      [POSES.sorpresa],
      [MIRA_VASO, UN_OJO],
      [BRAZOS_CRUZADOS],
    ];
    return ciclo.map((pose, i) => ({ t: a + ((b - a) * i) / (ciclo.length - 1), pose }));
  })(),
  { t: REMATE.normal, pose: [FESTEJO] },
  { t: REMATE.normal + 0.2, pose: [FESTEJO, { cadY: 0.0 }] },
  { t: REMATE.normal + 0.36, pose: [FESTEJO, { cadY: 0.05 }] },
  { t: REMATE.toca - 0.15, pose: [POSES.contento, MIRA_VASO] },
  { t: REMATE.toca, pose: [TOCA_VASO, UF] },
  { t: REMATE.saca2 + 0.25, pose: [AGACHA_HIELERA] },
  { t: REMATE.saca2 + 0.55, pose: [AGACHA_HIELERA, { manoR: 0.8 }] },
  { t: REMATE.plop - 0.4, pose: [SOSTIENE] },
  { t: REMATE.plop, pose: [SUELTA] },
  { t: REMATE.plop + 0.4, pose: [MIRA_VASO, ASOMBRO] },
  { t: REMATE.derrite, pose: [POSES.frustracion] },
  { t: REMATE.mira, pose: [PIES] },
  { t: REMATE.alivio, pose: [ALIVIO] },
  ...alterna(REMATE.chapotea, DURACION + 0.5, 0.22, [ALIVIO, PIE_L, { ojos: 0.6, bocaAbre: 0.5 }], [ALIVIO, PIE_R, { ojos: 0.6, bocaAbre: 0.5 }]),
];

const camino: ClaveCamino[] = [
  { t: 0, x: EN_MESA.x, z: EN_MESA.z, yaw: 90 },
  { t: MANTEL.voltea + 0.5, x: EN_MESA.x, z: EN_MESA.z, yaw: 90 },
  { t: MANTEL.voltea + 1.0, x: EN_MESA.x - 0.08, z: 0.02, yaw: 70 },
  { t: MANTEL.desenrolla, x: EN_MESA.x - 0.1, z: 0.05, yaw: 25 },
  { t: MANTEL.listo, x: -1.3, z: 0.55, yaw: 5 },
  { t: MANTEL.listo + 0.9, x: -0.95, z: 1.45, yaw: -45, curva: 'sale' },
  // N5
  { t: T.n5 + 0.2, x: -0.95, z: 1.45, yaw: -45 },
  { t: T.n5 + 0.8, x: -0.95, z: 1.45, yaw: 35 },
  { t: T.kilo + 0.9, x: -0.95, z: 1.45, yaw: 35 },
  { t: T.kilo + 1.6, x: -0.6, z: 1.12, yaw: 90 },
  { t: T.gramos - 0.6, x: -0.6, z: 1.12, yaw: 90 },
  { t: T.gramos + 0.4, x: -0.85, z: 1.45, yaw: 30 },
  // N6–N8
  { t: T.n6 + 0.2, x: -0.85, z: 1.45, yaw: 30 },
  { t: T.n6 + 1.1, x: -0.3, z: 1.45, yaw: 0 },
  { t: T.n7 + 1.4, x: -0.3, z: 1.45, yaw: 0 },
  { t: T.n7 + 1.9, x: -0.3, z: 1.6, yaw: 0 },
  { t: T.anillos - 0.1, x: -0.3, z: 1.6, yaw: 0 },
  { t: T.anillos + 0.6, x: -0.3, z: 1.22, yaw: 0 },
  { t: T.caben - 0.2, x: -0.3, z: 1.22, yaw: 0 },
  { t: T.caben + 0.5, x: 0.15, z: 1.5, yaw: 75 },
  // N9
  { t: T.n9 + 0.1, x: 0.15, z: 1.5, yaw: 75 },
  { t: T.n9 + 1.0, x: -0.5, z: 1.55, yaw: 40 },
  { t: T.n10 + 0.3, x: -0.5, z: 1.55, yaw: 40 },
  // N10
  { t: T.n10 + 1.4, x: -0.95, z: 1.45, yaw: -45 },
  { t: T.n11 + 0.3, x: -0.95, z: 1.45, yaw: -45 },
  // N11
  { t: T.n11 + 0.9, x: -0.95, z: 1.45, yaw: 35 },
  { t: T.n12 + 0.3, x: -0.95, z: 1.45, yaw: 35 },
  // N12: de regreso a la mesa
  { t: T.n12 + 0.9, x: -1.3, z: 0.75, yaw: 200 },
  { t: T.n12 + 1.7, x: EN_MESA.x, z: EN_MESA.z, yaw: 90, curva: 'sale' },
  // remate
  { t: REMATE.saca - 0.05, x: EN_MESA.x, z: EN_MESA.z, yaw: 90 },
  { t: REMATE.saca + 0.3, x: EN_HIELERA.x, z: EN_HIELERA.z, yaw: YAW_HIELERA },
  { t: REMATE.saca + 0.72, x: EN_HIELERA.x, z: EN_HIELERA.z, yaw: YAW_HIELERA },
  { t: REMATE.suelta - 0.12, x: EN_MESA.x, z: EN_MESA.z, yaw: 90 },
  { t: REMATE.suelta + 0.08, x: EN_MESA.x, z: EN_MESA.z, yaw: 90 },
  { t: REMATE.jarra + 0.15, x: EN_JARRA.x, z: EN_JARRA.z, yaw: 0 },
  { t: REMATE.lleno + 0.15, x: EN_JARRA.x, z: EN_JARRA.z, yaw: 0 },
  { t: REMATE.rapida + 0.35, x: EN_MESA.x, z: EN_MESA.z, yaw: 90 },
  { t: REMATE.saca2, x: EN_MESA.x, z: EN_MESA.z, yaw: 90 },
  { t: REMATE.saca2 + 0.3, x: EN_HIELERA.x, z: EN_HIELERA.z, yaw: YAW_HIELERA },
  { t: REMATE.saca2 + 0.75, x: EN_HIELERA.x, z: EN_HIELERA.z, yaw: YAW_HIELERA },
  { t: REMATE.plop - 0.35, x: EN_MESA.x, z: EN_MESA.z, yaw: 90 },
  // un paso atrás: que se vea el chorrito entre la mesa y Tilo
  { t: REMATE.plop + 0.5, x: EN_MESA.x - 0.08, z: EN_MESA.z, yaw: 90 },
  { t: REMATE.mira - 0.3, x: EN_MESA.x - 0.08, z: EN_MESA.z, yaw: 90 },
  { t: REMATE.alivio - 0.1, x: EN_MESA.x - 0.04, z: EN_MESA.z + 0.1, yaw: 30 },
];

export const TILO: Actuacion = {
  camino,
  poses,
  remolino: [
    { t: 0, estado: 'normal' },
    { t: DUDA, estado: 'duda' },
    { t: T.flota, estado: 'entendio' },
    { t: REMATE.normal, estado: 'triunfo' },
    { t: REMATE.derrite, estado: 'caido' },
    { t: REMATE.remolino, estado: 'normal' },
  ],
  parpadeos: [5.2, 16.9, 24.0, 30.4, 40.2, 50.0, 60.4, 66.0, 74.0],
  semilla: 7,
};

// ---------------------------------------------------------------- cámara

/** toma de la explicación: frente al mantel, centrada en x */
const ex = (t: number, cx: number, dist = 3.3, alto = 1.05, mm = 34, curva: ClaveCam['curva'] = 'suave'): ClaveCam => ({
  t,
  pos: [cx, alto, 1.3 + dist],
  mira: [cx, 0.62, 1.15],
  mm,
  curva,
});
const GANCHO: { pos: V3; mira: V3; mm: number } = { pos: [0.32, 0.86, 0.98], mira: [-0.82, 0.55, 0.05], mm: 30 };
const CERCA: { pos: V3; mira: V3; mm: number } = { pos: [0.2, 0.82, 1.1], mira: [-0.8, 0.9, 0.06], mm: 34 };
const MEDIO: { pos: V3; mira: V3; mm: number } = { pos: [0.34, 0.8, 1.2], mira: [-0.82, 0.84, 0.06], mm: 32 };

export const CAMARA: ClaveCam[] = [
  { t: 0, ...GANCHO },
  { t: T.finN1 - 0.2, ...GANCHO },
  { t: T.finN1 + 0.3, ...CERCA, curva: 'suave' },
  { t: T.n2 - 0.1, ...CERCA },
  { t: T.n2 + 0.4, ...MEDIO, curva: 'suave' },
  { t: T.pausa + 1.6, ...MEDIO },
  // general: la mesa, Tilo y el mantel que baja al pasto
  { t: MANTEL.voltea - 0.2, pos: [0.15, 1.15, 1.6], mira: [-0.75, 0.38, 0.1], mm: 30, curva: 'suave' },
  { t: MANTEL.voltea + 0.6, pos: [0.15, 1.15, 1.6], mira: [-0.75, 0.38, 0.1], mm: 30 },
  { t: MANTEL.desenrolla + 0.3, pos: [-0.65, 1.5, 3.7], mira: [-0.6, 0.35, 0.75], mm: 28, curva: 'suave' },
  { t: MANTEL.listo + 0.4, pos: [-0.75, 1.5, 3.7], mira: [-0.85, 0.4, 0.85], mm: 28 },
  // N4
  ex(Math.max(T.n4, MANTEL.listo) + 1.0, -1.48, 3.7),
  ex(T.n5, -1.48, 3.7),
  // N5
  ex(T.n5 + 1.0, -0.2, 4.0),
  ex(T.n6 + 0.4, -0.2, 4.0),
  // N6–N8
  ex(T.n6 + 1.4, -0.3, 3.9),
  ex(T.n7 + 0.2, -0.3, 3.9),
  ex(T.n7 + 1.2, -0.28, 4.1, 1.15),
  ex(T.caben, -0.28, 4.1, 1.15),
  // N9
  ex(T.n9 + 0.6, 0.15, 3.8, 1.1),
  ex(T.flota + 0.2, 0.18, 3.8, 1.1),
  ex(T.flota + 1.0, 0.12, 3.1, 1.0, 34),
  ex(T.n10 + 0.2, 0.12, 3.1, 1.0, 34),
  // N10
  ex(T.n10 + 1.4, -1.48, 3.7),
  ex(T.n11, -1.48, 3.7),
  // N11
  ex(T.n11 + 1.0, -0.18, 4.1),
  ex(T.n12 + 0.3, -0.18, 4.1),
  // N12: el vaso de verdad
  { t: T.n12 + 1.8, pos: [0.45, 0.9, 1.5], mira: [-0.57, 0.58, 0.1], mm: 29, curva: 'suave' },
  { t: DESCONGELA, pos: [0.45, 0.9, 1.5], mira: [-0.57, 0.58, 0.1], mm: 29 },
  // remate
  { t: REMATE.idea + 0.4, pos: [0.3, 0.9, 1.3], mira: [-1.0, 0.46, 0.22], mm: 30, curva: 'suave' },
  { t: REMATE.normal, pos: [0.3, 0.9, 1.3], mira: [-1.0, 0.46, 0.22], mm: 30 },
  // derrame: baja al lado de la mesa, con la hielera fuera del cuadro
  { t: REMATE.plop - 0.5, pos: [-0.84, 0.72, 1.5], mira: [-0.88, 0.42, 0.08], mm: 27, curva: 'suave' },
  { t: DURACION, pos: [-0.85, 0.7, 1.46], mira: [-0.9, 0.4, 0.08], mm: 27 },
];

/** altura de los subtítulos por tramo (0 arriba, 1 abajo) */
export const ALTURAS: Array<[number, number]> = [
  [0, 0.74],
  [T.n4 - 0.5, 0.79],
  [T.n12 + 1.0, 0.76],
  [DESCONGELA, 0.78],
];
