// Actuación de Tilo y cámaras. Tilo grande vive en la tina (coordenadas del baño, sentado, la espuma hasta los
// hombros; nunca se para ni se resbala dentro de la tina). Tilo chiquito vive en la yema (coordenadas chiquitas del
// grupo `yema`). Las cámaras de la yema también van en coordenadas chiquitas; escena.ts las pasa al mundo.
import type { ClaveCam } from '../../_base/motor/camara';
import type { V3 } from '../../_base/motor/curvas';
import type { Actuacion } from '../../_base/tilo/actuacion';
import { POSES, type Parcial } from '../../_base/tilo/poses';
import { T } from './tiempos';
import { pisoYema } from './yema';

/** sentado con las piernas al frente (bajo la espuma) */
const SENTADO: Parcial = { piernaL: 1.45, piernaR: 1.45, rodillaL: 0.12, rodillaR: 0.12, abrePiernas: 0.12 };
const MIRA_MANO: Parcial = { cabX: 0.22, mirarY: -0.55, mirarX: 0.1, cejaAng: -0.14, cejaAsim: 0.02, bocaChueca: 0.5, bocaCurva: -0.004 };
// el índice derecho en el cachete derecho (medido: la palma fuera de la cara y arriba del borde de la tina)
const PICA: Parcial = { adelR: 2.03, abreR: 0.2, codoR: 0.45, tuerceR: -0.53, senalaR: 1, manoR: 1, cabZ: -0.18, mirarX: -0.45, mirarY: -0.2 };
const PICA_ATRAS: Parcial = { ...PICA, adelR: 2.18, abreR: 0.26, codoR: 0.03, tuerceR: -0.57 };
/** se abraza temblando: manos en el pecho, bajo la espuma */
const BRRR: Parcial = { adelL: 0.16, adelR: 0.12, abreL: -0.15, abreR: -0.22, codoL: 0.6, codoR: 0.73 };
/** el tapón en alto, a un lado de la cabeza (lejos de la cara) */
const TAPON: Parcial = { adelR: 2.52, abreR: 0.94, codoR: 0.02, manoR: 0.9 };
const ESTIRA: Parcial = { incl: 0.34, cabX: -0.12, ojos: 1.18, pupila: 0.9, mirarY: 0.05, cejaAlto: 0.02, bocaAbre: 0.35, bocaAncho: 0.05 };
const TOCA: Parcial = { ...ESTIRA, adelR: 2.35, abreR: -0.12, codoR: 0.1, senalaR: 1, manoR: 1 };
const CHIQUITO: Parcial = { ...POSES.sorpresa, adelL: 1.2, adelR: 1.2, codoL: 1.6, codoR: 1.6, piernaL: 1.2, piernaR: 1.2, rodillaL: 1.6, rodillaR: 1.6 };

/** posición del grande en la tina */
export const TILO_X = -0.2;
export const TILO_YAW = 38;

export const TILO_GRANDE: Actuacion = {
  semilla: 5,
  camino: [
    { t: 0, x: TILO_X, z: 0, yaw: TILO_YAW },
    { t: T.n2 - 0.2, x: TILO_X, z: 0, yaw: TILO_YAW },
    { t: T.n2 + 0.4, x: TILO_X, z: 0, yaw: 62 },
    { t: T.pica1 - 0.7, x: TILO_X, z: 0, yaw: 62 },
    { t: T.pica1 - 0.3, x: TILO_X, z: 0, yaw: TILO_YAW },
    { t: T.n3, x: TILO_X, z: 0, yaw: TILO_YAW },
    { t: T.n3 + 0.6, x: TILO_X, z: 0, yaw: 84 },
    { t: T.descongela, x: TILO_X, z: 0, yaw: 84 },
    { t: T.descongela + 0.1, x: TILO_X, z: 0, yaw: TILO_YAW },
    { t: T.aprieta + 1.1, x: TILO_X, z: 0, yaw: TILO_YAW },
    { t: T.pesca - 0.3, x: TILO_X, z: 0, yaw: 70 },
    { t: T.desague + 0.2, x: TILO_X, z: 0, yaw: 70 },
    { t: T.desague + 1.0, x: TILO_X, z: 0, yaw: TILO_YAW },
  ],
  poses: [
    { t: 0, pose: [SENTADO, POSES.contento, { mirarY: -0.4, cabX: 0.1 }] },
    { t: 1.8, pose: [SENTADO, POSES.contento, { mirarY: -0.4, cabX: 0.12 }] },
    { t: 2.8, pose: [SENTADO, MIRA_MANO] },
    { t: T.hmm, pose: [SENTADO, MIRA_MANO, { cabZ: 0.14, cejaAsim: 0.03 }] },
    { t: T.n2 + 0.4, pose: [SENTADO, MIRA_MANO, { cabZ: 0.1, cabY: 0.3, mirarX: 0.5, mirarY: -0.4 }] },
    { t: T.pica1 - 0.6, pose: [SENTADO, { cabY: 0.1, mirarX: 0.2, cejaAlto: 0.01 }] },
    { t: T.pica1 - 0.3, pose: [SENTADO, PICA_ATRAS] },
    { t: T.pica1, pose: [SENTADO, PICA, { ojos: 0.85 }], curva: 'rapida' },
    { t: T.pica1 + 0.25, pose: [SENTADO, PICA_ATRAS], curva: 'rebote' },
    { t: T.pica2, pose: [SENTADO, PICA, { ojos: 0.85 }], curva: 'rapida' },
    { t: T.pica2 + 0.3, pose: [SENTADO, PICA_ATRAS], curva: 'rebote' },
    { t: T.eh - 0.4, pose: [SENTADO, PICA_ATRAS, POSES.duda, PICA_ATRAS] },
    { t: T.eh, pose: [SENTADO, PICA, { ojos: 1.15, cejaAlto: 0.02, bocaAbre: 0.4, bocaAncho: 0.045 }], curva: 'rapida' },
    { t: T.eh + 0.3, pose: [SENTADO, PICA_ATRAS, { ojos: 1.15, cejaAng: 0.1 }], curva: 'rebote' },
    { t: T.eh + 1.0, pose: [SENTADO, PICA, { ojos: 1.1, cejaAsim: 0.03 }] },
    { t: T.n3 - 0.2, pose: [SENTADO, POSES.duda, { mirarX: 0.2 }] },
    { t: T.n3 + 0.6, pose: [SENTADO, { mirarY: 0.15, cabX: -0.05, cejaAlto: 0.01 }] },
    { t: T.quieta, pose: [SENTADO, POSES.sorpresa, { adelL: 0.2, adelR: 0.2, abreL: 0.3, abreR: 0.3 }], curva: 'rapida' },
    { t: T.quieta + 0.9, pose: [SENTADO, ESTIRA] },
    { t: T.cerquita, pose: [SENTADO, ESTIRA, { incl: 0.55, ojos: 1.25 }] },
    { t: T.toca - 0.35, pose: [SENTADO, ESTIRA, { adelR: 2.0, codoR: 0.9, senalaR: 1, manoR: 1 }] },
    { t: T.toca, pose: [SENTADO, TOCA], curva: 'rapida' },
    { t: T.toca + 0.35, pose: [SENTADO, CHIQUITO] },
    { t: T.descongela, pose: [SENTADO, CHIQUITO] },
    { t: T.descongela + 0.1, pose: [SENTADO, POSES.entendio, { adelL: 0.05, adelR: 0.05 }] },
    // remate: menea los dedos como pianista, agarra el jabón (risita), lo enseña y aprieta de más
    ...[0, 1, 2].map((i) => ({
      t: T.risita - 0.75 + i * 0.15,
      pose: [SENTADO, POSES.contento, { adelL: 0.9, adelR: 0.97, codoL: 0.24 + (i % 2) * 0.2, codoR: 0.46 - (i % 2) * 0.2, abreL: -0.13, abreR: -0.14, manoL: i % 2 ? 0.7 : 0, manoR: i % 2 ? 0 : 0.7, mirarY: -0.3 }],
    })),
    { t: T.risita - 0.15, pose: [SENTADO, POSES.contento, { adelR: 0.97, abreR: 0.15, codoR: 0.11, tuerceR: -0.37, manoR: 0.2, mirarX: -0.6, mirarY: -0.4, cabY: -0.25 }] },
    { t: T.risita + 0.15, pose: [SENTADO, POSES.contento, { adelR: 0.97, abreR: 0.15, codoR: 0.11, tuerceR: -0.37, manoR: 0.85, mirarX: -0.6, mirarY: -0.4, cabY: -0.25 }] },
    { t: T.aprieta - 0.3, pose: [SENTADO, POSES.contento, { adelR: 2.18, abreR: 0.5, codoR: 0.09, tuerceR: -0.66, manoR: 0.85, bocaCurva: 0.028, bocaAbre: 0.4, cejaAlto: 0.02, ojos: 0.7 }] },
    { t: T.aprieta, pose: [SENTADO, POSES.contento, { adelR: 2.18, abreR: 0.5, codoR: 0.09, tuerceR: -0.66, manoR: 1, ojos: 0.5, bocaCurva: 0.026, bocaAbre: 0.2 }], curva: 'rapida' },
    { t: T.aprieta + 0.25, pose: [SENTADO, POSES.sorpresa, { adelL: 0.3, abreL: 0.4, adelR: 2.0, codoR: 0.5, manoR: 0, mirarY: 0.6, mirarX: 0.3 }], curva: 'rapida' },
    { t: T.aprieta + 0.9, pose: [SENTADO, POSES.sorpresa, { adelL: 0.2, abreL: 0.3, adelR: 0.4, abreR: 0.3, mirarX: 0.6, mirarY: -0.2 }] },
    // pesca sin mirar, muy seguro… y saca el tapón
    { t: T.pesca - 0.45, pose: [SENTADO, POSES.contento, { incl: 0.32, adelR: 0.7, abreR: 0.05, codoR: 0.1, manoR: 0.4, ojos: 0.55, cabY: -0.4, mirarX: -0.6, cejaAlto: 0.02, bocaCurva: 0.024 }] },
    { t: T.pesca, pose: [SENTADO, POSES.contento, { incl: 0.12, adelR: 2.85, abreR: 0.2, codoR: 0.1, manoR: 0.9, ojos: 0.55, cabY: -0.3, mirarX: -0.6, cejaAlto: 0.02 }], curva: 'rapida' },
    { t: T.pesca + 0.3, pose: [SENTADO, TAPON, { cabZ: 0.12, cabX: -0.1, mirarX: -0.9, mirarY: 0.2, ojos: 1.1, bocaCurva: -0.004, bocaAncho: 0.04 }] },
    { t: T.desague + 0.1, pose: [SENTADO, TAPON, { cabZ: 0.12, cabX: -0.1, mirarX: -0.9, mirarY: 0.2, ojos: 1.15, cejaAng: 0.15, bocaChueca: 0.6, bocaCurva: -0.01 }] },
    { t: T.desague + 0.6, pose: [SENTADO, POSES.sorpresa, { adelL: 0.3, adelR: 0.5, abreL: 0.3, abreR: 0.4, codoR: 0.4, cabX: 0.2, mirarY: -0.7, incl: 0.1 }] },
    { t: T.brrr - 0.3, pose: [SENTADO, POSES.frustracion, BRRR, { cabX: 0.0, mirarY: 0.1 }] },
    { t: T.n13 + 1.2, pose: [SENTADO, POSES.frustracion, BRRR, { cabX: -0.1, mirarY: 0.5, cejaAng: 0.2 }] },
    { t: T.n13 + 2.4, pose: [SENTADO, POSES.frustracion, BRRR, { cabX: 0.05, cabZ: 0.1, mirarY: -0.2, mirarX: 0.4, cejaAng: 0.25 }] },
  ],
  // "!" desde que entiende (gira con el desagüe, ver escena.ts) y erizado de frío al final
  remolino: [
    { t: 0, estado: 'normal' },
    { t: T.mm, estado: 'duda' },
    { t: T.descongela, estado: 'entendio' },
    { t: T.brrr, estado: 'erizado' },
  ],
  parpadeos: [T.eh + 0.2, T.pesca + 0.5],
};

// ---------------------------------------------------------------- Tilo chiquito (coordenadas de la yema)

/** sitios en la yema (x a lo largo del dedo hacia la punta, z hacia el frente) */
export const SITIO = {
  aterriza: [0.0, 0.6] as [number, number],
  poro: [1.55, 0.95] as [number, number],
  salto: [1.2, 0.5] as [number, number],
  orilla: [1.9, -0.2] as [number, number],
  manda: [0.5, -1.2] as [number, number],
  poro2: [-0.05, -0.75] as [number, number],
  reb: [0.3, -0.6] as [number, number],
};

const SENTON: Parcial = { cadY: -0.22, incl: -0.1, piernaL: 1.5, piernaR: 1.5, rodillaL: 0.2, rodillaR: 0.2, adelL: 0.4, adelR: 0.4, abreL: 0.7, abreR: 0.7 };
const PASA_A: Parcial = { adelL: 1.4, adelR: 1.0, abreL: 0.2, abreR: -0.3, codoL: 0.9, codoR: 1.0, manoL: 0.8, manoR: 0.2, giro: 0.35, bocaCurva: 0.026, cejaAng: -0.1, ojos: 0.85 };
const PASA_B: Parcial = { adelL: 1.0, adelR: 1.4, abreL: -0.3, abreR: 0.2, codoL: 1.0, codoR: 0.9, manoL: 0.2, manoR: 0.8, giro: -0.35, bocaCurva: 0.026, cejaAng: -0.1, ojos: 0.85 };
const HOMBROS: Parcial = { adelL: 0.35, adelR: 0.35, abreL: 0.75, abreR: 0.75, codoL: 1.5, codoR: 1.5, tuerceL: 0.8, tuerceR: 0.8, manoL: 0, manoR: 0, cabZ: 0.14, cejaAlto: 0.02, cejaAng: 0.12, bocaCurva: -0.01, bocaChueca: 0.5 };
const MANDA: Parcial = { ...POSES.senalar, adelR: 1.1, codoR: 0.05, cabX: 0.15, cejaAng: -0.35, cejaAlto: -0.01, ojos: 0.75, bocaCurva: -0.012, bocaAbre: 0.1, incl: 0.08 };
const ADIOS = (k: number): Parcial => ({ adelR: 2.75, abreR: 0.35 + 0.35 * k, codoR: 0.5, manoR: 0, cabX: -0.25, mirarY: 0.5, bocaCurva: 0.024, bocaAbre: 0.3 });

export const TILO_CHICO: Actuacion = {
  semilla: 9,
  camino: [
    { t: 0, x: SITIO.aterriza[0], z: SITIO.aterriza[1], yaw: 20 },
    { t: T.n4 + 0.3, x: SITIO.aterriza[0], z: SITIO.aterriza[1], yaw: 20 },
    { t: T.poros - 0.3, x: SITIO.poro[0] - 0.55, z: SITIO.poro[1] - 0.1, yaw: 80 },
    { t: T.poros + 1.4, x: SITIO.poro[0] - 0.55, z: SITIO.poro[1] - 0.1, yaw: 80 },
    { t: T.n5 + 0.35, x: SITIO.salto[0], z: SITIO.salto[1], yaw: 10 },
    { t: T.n6 + 0.3, x: SITIO.salto[0], z: SITIO.salto[1], yaw: 10 },
    { t: T.n6 + 0.6, x: SITIO.salto[0], z: SITIO.salto[1], yaw: 135 },
    { t: T.n6 + 2.4, x: SITIO.orilla[0], z: SITIO.orilla[1], yaw: 135 },
    { t: T.n6 + 2.8, x: SITIO.orilla[0], z: SITIO.orilla[1], yaw: 55 },
    { t: T.n7 - 0.7, x: SITIO.orilla[0], z: SITIO.orilla[1], yaw: 55 },
    { t: T.n7 - 0.4, x: SITIO.orilla[0], z: SITIO.orilla[1], yaw: -125 },
    { t: T.n7 + 1.4, x: SITIO.manda[0], z: SITIO.manda[1], yaw: -125 },
    { t: T.n7 + 1.7, x: SITIO.manda[0], z: SITIO.manda[1], yaw: 25 },
    { t: T.n8, x: SITIO.manda[0], z: SITIO.manda[1], yaw: 25 },
    { t: T.n8 + 1.3, x: SITIO.poro2[0] + 0.75, z: SITIO.poro2[1] + 0.05, yaw: -80 },
    { t: T.n9 + 1.0, x: SITIO.poro2[0] + 0.75, z: SITIO.poro2[1] + 0.05, yaw: -80 },
    { t: T.n9 + 1.3, x: SITIO.reb[0] + 0.3, z: SITIO.reb[1], yaw: 10 },
    { t: T.doblar - 0.1, x: SITIO.reb[0] + 0.3, z: SITIO.reb[1], yaw: 10 },
    { t: T.doblar + 0.5, x: SITIO.reb[0], z: SITIO.reb[1], yaw: 10, curva: 'entra' },
    { t: T.finReb + 1.2, x: SITIO.reb[0], z: SITIO.reb[1], yaw: 10 },
  ],
  poses: [
    { t: 0, pose: CHIQUITO },
    { t: T.aterriza, pose: [SENTON, POSES.sorpresa, SENTON] },
    { t: T.uy + 0.4, pose: [SENTON, { ojos: 1.1, bocaAbre: 0.3, cejaAng: 0.15 }] },
    { t: T.n4, pose: POSES.anticipa },
    { t: T.n4 + 0.4, pose: { ...POSES.contento, mirarY: -0.4, cabX: 0.2 } },
    { t: T.poros - 0.2, pose: { ...POSES.contento, mirarY: -0.6, cabX: 0.3 } },
    { t: T.poros + 0.3, pose: { incl: 0.45, cabX: 0.35, mirarY: -0.8, ojos: 1.15, adelL: 0.25, adelR: 0.25, abreL: 0.3, abreR: 0.3, codoL: 0.25, codoR: 0.25, cejaAlto: 0.015, bocaAbre: 0.3, bocaAncho: 0.045 } },
    { t: T.poros + 1.3, pose: { incl: 0.4, cabX: 0.3, mirarY: -0.8, ojos: 1.2, adelL: 0.25, adelR: 0.25, abreL: 0.3, abreR: 0.3, codoL: 0.25, codoR: 0.25, bocaCurva: 0.02 } },
    { t: T.n5, pose: POSES.duda },
    ...[0, 1].flatMap((i) => [
      { t: T.hincha - 0.55 + i * 0.55, pose: { ...POSES.anticipa, cadY: -0.06 } },
      { t: T.hincha - 0.35 + i * 0.55, pose: { cadY: 0.16, adelL: 1.8, adelR: 1.8, abreL: 0.5, abreR: 0.5, manoL: 0, manoR: 0, piernaL: 0.2, piernaR: 0.2, rodillaL: 0.6, rodillaR: 0.6, ojos: 1.1, bocaAbre: 0.4 }, curva: 'sale' as const },
      { t: T.hincha - 0.05 + i * 0.55, pose: { cadY: -0.05, incl: 0.1, adelL: 0.4, adelR: 0.4, mirarY: -0.6 }, curva: 'entra' as const },
    ]),
    { t: T.alcanza - 0.4, pose: { mirarY: -0.7, cabX: 0.25, ojos: 1.0 } },
    { t: T.alcanza, pose: HOMBROS },
    { t: T.n6, pose: POSES.duda },
    { t: T.n6 + 3.0, pose: { ...POSES.neutral, mirarY: -0.4, cabX: 0.15 } },
    { t: T.nervio, pose: { ...POSES.senalar, adelR: 1.4, cabX: 0.12, mirarY: -0.3 } },
    { t: T.arrugaba - 0.6, pose: { cabY: 0.35, mirarX: 0.8, mirarY: -0.3 } },
    { t: T.arrugaba, pose: { ...POSES.sorpresa, cabY: -0.35, mirarX: -0.8, mirarY: -0.3 } },
    { t: T.arrugaba + 1.2, pose: { ...POSES.sorpresa, cabY: 0.3, mirarX: 0.7, mirarY: -0.3, adelL: 0.3, adelR: 0.3, abreL: 0.4, abreR: 0.4 } },
    { t: T.n7, pose: POSES.duda },
    { t: T.mandon - 0.5, pose: { ...MANDA, adelR: 1.5 } },
    { t: T.mandon, pose: MANDA, curva: 'rapida' },
    { t: T.mandon + 0.4, pose: { ...MANDA, adelR: 1.3 } },
    { t: T.mandon + 0.8, pose: MANDA },
    { t: T.mandon + 1.2, pose: { ...POSES.sorpresa, ladeo: 0.25, adelL: 1.4, abreL: 1.2, adelR: 1.0, abreR: 1.1 } },
    { t: T.mandon + 1.6, pose: { ...POSES.sorpresa, ladeo: -0.25, adelL: 1.0, abreL: 1.1, adelR: 1.4, abreR: 1.2 } },
    { t: T.mandon + 2.0, pose: { ...POSES.frustracion, ladeo: 0.1 } },
    { t: T.n8 + 1.4, pose: { incl: 0.2, cabX: 0.35, mirarY: -0.8, ojos: 1.1 } },
    { t: T.aviso - 0.3, pose: { incl: 0.2, cabX: 0.1, mirarY: -0.2, ojos: 1.1 } },
    { t: T.aviso + 0.4, pose: { ...ADIOS(0), cabY: 0.5, mirarX: 0.6 } },
    { t: T.aviso + 0.7, pose: { ...ADIOS(1), cabY: 0.6, mirarX: 0.7 } },
    { t: T.aviso + 1.0, pose: { ...ADIOS(0), cabY: 0.7, mirarX: 0.8 } },
    { t: T.aviso + 1.3, pose: { ...ADIOS(1), cabY: 0.75, mirarX: 0.8 } },
    { t: T.n9 + 0.2, pose: { cabY: 0.6, mirarX: 0.8, mirarY: 0.3, ojos: 1.1 } },
    { t: T.n9 + 1.2, pose: { ...POSES.sorpresa, adelL: 0.6, adelR: 0.6 } },
    { t: T.aprietan - 0.3, pose: { incl: 0.2, cabX: 0.35, mirarY: -0.8, ojos: 1.1 } },
    { t: T.desinfla, pose: { incl: 0.25, cabX: 0.35, mirarY: -0.8, ojos: 1.2, bocaAbre: 0.4, bocaAncho: 0.045 } },
    { t: T.doblar, pose: { ...POSES.sorpresa, adelL: 1.6, adelR: 1.6, abreL: 0.9, abreR: 0.9 } },
    { t: T.doblar + 0.5, pose: [SENTON, POSES.entendio, SENTON, { cejaAlto: 0.025, bocaAbre: 0.7 }] },
    { t: T.finReb, pose: [SENTON, POSES.entendio, SENTON] },
    { t: T.finReb + 0.5, pose: POSES.entendio },
    { t: T.finReb + 1.1, pose: { ...POSES.senalar, cabY: 0.4, mirarX: 0.7, adelL: 0.2 } },
    { t: T.tibia, pose: { ...POSES.contento, cabY: -0.4, mirarX: -0.7, mirarY: 0.2 } },
    { t: T.minutos, pose: { ...POSES.contento, cabY: -0.4, mirarX: -0.7, mirarY: 0.1, bocaAbre: 0.2 } },
    { t: T.n11, pose: { ...POSES.duda } },
    { t: T.llantas, pose: { ...POSES.entendio, mirarY: -0.6, cabX: 0.2 } },
    { t: T.canicas - 0.4, pose: PASA_A },
    ...Array.from({ length: 8 }, (_, i) => ({ t: T.canicas + 0.1 + i * 0.12, pose: i % 2 ? PASA_A : PASA_B })),
    // festeja con los brazos abiertos (el celebrar de la base deja las manos junto a los cachetes)
    { t: T.doce, pose: { ...POSES.celebrar, adelL: 2.53, adelR: 0.4, abreL: 1.17, abreR: 1.8, codoL: 0.26, codoR: 0.34 } },
    { t: T.doce + 1.0, pose: { ...POSES.entendio, bocaCurva: 0.028 } },
    { t: T.n12 + 0.5, pose: { ...POSES.neutral, cabY: 0.4, mirarX: 0.7 } },
    { t: T.cuarenta, pose: { ...POSES.neutral, cabY: 0.5, mirarX: 0.8, ojos: 1.1 } },
    { t: T.diferencia, pose: { ...POSES.neutral, cabY: -0.45, mirarX: -0.8, ojos: 1.1 } },
    { t: T.discute, pose: HOMBROS },
    { t: T.discute + 0.7, pose: { ...HOMBROS, cabZ: -0.14, cejaAsim: -0.02 } },
  ],
  remolino: [
    { t: 0, estado: 'duda' },
    { t: T.doblar, estado: 'entendio' },
    { t: T.doce, estado: 'triunfo' },
    { t: T.doce + 1.2, estado: 'entendio' },
    { t: T.discute, estado: 'caido' },
  ],
  parpadeos: [T.arrugaba + 0.6],
};

// ---------------------------------------------------------------- cámaras

/** dirección (mundo) de la gota a la cámara en el viaje hacia la yema */
export const DIR_VIAJE: V3 = [0.32, 0.5, 0.8];

// Tilo grande en reposo: centro de la cabeza (mundo) y hacia dónde está la cámara de frente (dentro del baño: la
// pared del extremo está en x = 0.57, así que ninguna cámara pasa de x = 0.5)
const CAB: V3 = [-0.17, 0.58, 0.03];
const DIR_FRENTE: V3 = [0.251, 0.251, 0.935];
/** toma de frente a Tilo en la tina: a `d` m de la cabeza, mirando `alto` m arriba de ella (corrida `lado`) */
const frente = (t: number, d: number, alto: number, mm = 40, dir: V3 = DIR_FRENTE, lado: V3 = [0, 0, 0], curva?: ClaveCam['curva']): ClaveCam => ({
  t,
  pos: [CAB[0] + dir[0] * d, CAB[1] + dir[1] * d, CAB[2] + dir[2] * d],
  mira: [CAB[0] + lado[0], CAB[1] + alto + lado[1], CAB[2] + lado[2]],
  mm,
  curva,
});

/** cámaras del baño antes del viaje (mundo); la del macro inicial y la de la gota se arman en escena.ts.
 *  Mientras está la pregunta (hasta "quieta") Tilo va abajo del centro para que el "?" no llegue a la pregunta. */
export const CAM_TINA: ClaveCam[] = [
  frente(2.6, 2.3, 0.22),
  frente(T.n2 - 0.4, 2.15, 0.22),
  frente(T.n2 + 0.5, 2.15, 0.2, 40, DIR_FRENTE, [0.12, 0, 0.04]),
  frente(T.pica1 - 1.0, 2.15, 0.2, 40, DIR_FRENTE, [0.12, 0, 0.04]),
  frente(T.pica1 - 0.35, 2.15, 0.25),
  frente(T.n3 - 0.2, 2.1, 0.25),
];

/** cámaras del remate (mundo) */
export const CAM_REMATE: ClaveCam[] = [
  frente(T.descongela + 0.8, 2.0, 0.1),
  frente(T.aprieta - 0.2, 1.8, 0.08),
  { t: T.aprieta + 0.3, pos: [0.3, 1.2, 2.4], mira: [0.05, 0.6, -0.05], mm: 32, curva: 'rapida' },
  { t: T.pesca - 0.4, pos: [0.3, 1.2, 2.4], mira: [0.05, 0.6, -0.05], mm: 32 },
  frente(T.pesca + 0.15, 1.7, 0.05, 40, DIR_FRENTE, [-0.12, 0, 0.05]),
  frente(T.desague, 1.7, 0.05, 40, DIR_FRENTE, [-0.12, 0, 0.05]),
  // desde arriba y adelante: la cabeza de Tilo a la izquierda y el remolino del desagüe a la derecha
  { t: T.desague + 0.45, pos: [0.42, 1.45, 0.95], mira: [0.04, 0.24, 0.0], mm: 24 },
  { t: T.brrr - 0.4, pos: [0.42, 1.45, 0.95], mira: [0.04, 0.24, 0.0], mm: 24 },
  frente(T.brrr + 0.1, 1.9, 0.12, 40, [0.2, 0.349, 0.915]),
  frente(T.n13 + 4, 1.75, 0.12, 40, [0.2, 0.349, 0.915]),
];

// ---------------------------------------------------------------- cámaras de la yema

/** Encuadre en la yema (coordenadas chiquitas): mira a `alto` sobre el suelo en (x, z), desde el azimut `az` (grados,
 *  0 = desde +z, 90 = desde +x), a `d` y con elevación `el`. `lado` corre el centro a la derecha del cuadro (Tilo queda a
 *  la izquierda y el gis a la derecha); con lente de 34 mm el alto visible es ~1.06·d, así que d ≈ 3.3 deja a Tilo
 *  (con remolino, ~1.3) en ~1/3 del alto. */
export type Encuadre = { x: number; z: number; az: number; d: number; el: number; lado?: number; alto?: number; mm?: number };
const GR = Math.PI / 180;
const miraDe = (e: Encuadre): V3 => {
  const a = e.az * GR;
  const lado = e.lado ?? 0;
  return [e.x + Math.cos(a) * lado, pisoYema(e.x, e.z) + (e.alto ?? 0.8), e.z - Math.sin(a) * lado];
};
const posDe = (e: Encuadre): V3 => {
  const m = miraDe(e);
  const a = e.az * GR;
  const el = e.el * GR;
  return [m[0] + e.d * Math.sin(a) * Math.cos(el), m[1] + e.d * Math.sin(el), m[2] + e.d * Math.cos(a) * Math.cos(el)];
};
const toma = (t: number, e: Encuadre, curva?: ClaveCam['curva']): ClaveCam => ({ t, pos: posDe(e), mira: miraDe(e), mm: e.mm ?? 34, curva });
/** pizarrón de un encuadre: centrado en lo que mira la cámara, 0.2 detrás, de frente a ella (b = 0 a la altura de la mira) */
export const tablero = (e: Encuadre): { c: V3; hacia: V3 } => {
  const m = miraDe(e);
  const a = e.az * GR;
  return { c: [m[0] - Math.sin(a) * 0.2, m[1], m[2] - Math.cos(a) * 0.2], hacia: posDe(e) };
};

export const ENC = {
  aterriza: { x: 0.0, z: 0.6, az: 15, d: 3.0, el: 16 },
  poro: { x: 1.0, z: 0.85, az: 0, d: 3.0, el: 18, lado: 0.3 },
  // del otro lado del poro, para verle la cara mientras se asoma
  poroCerca: { x: 1.3, z: 0.9, az: 75, d: 2.5, el: 18, alto: 0.5 },
  salto: { x: 1.2, z: 0.5, az: 10, d: 3.2, el: 15, lado: 0.4 },
  orilla: { x: 1.9, z: -0.2, az: 5, d: 3.3, el: 14, lado: 0.45 },
  manda: { x: 0.5, z: -1.2, az: 20, d: 3.2, el: 16, lado: -0.35 },
  poro2: { x: 0.3, z: -0.72, az: -15, d: 2.9, el: 26, alto: 0.4 },
  aviso: { x: 0.45, z: -0.65, az: 10, d: 3.6, el: 18, lado: -0.55 },
  reb: { x: 0.3, z: -0.6, az: 0, d: 3.7, el: 12, alto: 1.3 },
  frente: { x: 0.3, z: -0.6, az: 0, d: 3.3, el: 14 },
  llantas: { x: 0.3, z: -0.6, az: 0, d: 3.4, el: 40, alto: 0.5 },
  final: { x: 0.3, z: -0.6, az: 0, d: 3.5, el: 14 },
} satisfies Record<string, Encuadre>;

/** cámaras de la yema (coordenadas chiquitas); la primera clave la pone escena.ts (donde termina el viaje) */
export const CAM_YEMA: ClaveCam[] = [
  toma(T.n4 - 0.2, ENC.aterriza),
  toma(T.n4 + 0.8, ENC.aterriza),
  toma(T.poros - 0.6, ENC.poro),
  toma(T.poros + 0.3, ENC.poroCerca),
  toma(T.n5 - 0.3, ENC.poroCerca),
  toma(T.n5 + 0.6, ENC.salto),
  toma(T.n6 + 0.4, ENC.salto),
  toma(T.n6 + 2.2, ENC.orilla),
  toma(T.n7 - 0.5, ENC.orilla),
  toma(T.n7 + 1.8, ENC.manda),
  toma(T.n8 - 0.1, ENC.manda),
  toma(T.n8 + 1.4, ENC.poro2),
  toma(T.aviso - 0.2, ENC.poro2),
  toma(T.aviso + 0.8, ENC.aviso),
  toma(T.n9 + 0.5, ENC.aviso),
  toma(T.n9 + 1.2, ENC.reb),
  toma(T.finReb - 0.1, ENC.reb),
  toma(T.finReb + 0.7, ENC.frente),
  toma(T.n11 - 0.2, ENC.frente),
  toma(T.n11 + 0.8, ENC.llantas),
  toma(T.dosMil13 + 0.8, ENC.llantas),
  toma(T.canicas - 1.6, ENC.frente),
  toma(T.n12 + 0.2, ENC.frente),
  toma(T.discute + 0.6, ENC.final),
];

/** cámara del baño al terminar el viaje (a dónde llega la cámara que se aleja de la yema) */
export const CAM_REGRESO = CAM_REMATE[0];
