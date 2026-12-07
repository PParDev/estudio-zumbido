// Actuación de Tilo y cámara de "La nube que pesa" (guion, línea de tiempo). Todo en segundos del video.
// El camino de Tilo va en coordenadas del grupo `cama` (escena.ts), que está en (0, ·, PIES): acostado, Tilo queda en
// (0, 0) y el grupo lo gira; parado, el grupo queda quieto y el camino es el mundo menos PIES en z.
import type { ClaveCam } from '../motor/camara';
import type { Curva, V3 } from '../motor/curvas';
import type { Actuacion, ClavePose } from '../tilo/actuacion';
import { POSES, type Parcial } from '../tilo/poses';
import { BASCULA, NUBE } from './parque';
import { CUBITO, GOTA } from './pizarron';
import { R, T } from './tiempos';

/** z de los pies de Tilo acostado (el giro es alrededor de los pies) */
export const PIES = 0.45;
/** acostado → parado */
export const LEVANTA = { desde: T.congelemos + 0.35, dura: 0.55 };

// ── poses acostado (en coordenadas de Tilo: +z al frente = hacia el cielo) ──────────────────────────────────────
const acostado: Parcial = { adelL: 0.1, abreL: 0.55, codoL: 0.4, adelR: 0.1, abreR: 0.55, codoR: 0.4, bocaCurva: 0.02, bocaAncho: 0.08, mirarY: 0.2 };
const apunta = (abre: number): Parcial => ({ ...acostado, adelR: 1.55, abreR: abre, codoR: 0.08, senalaR: 1, manoR: 1, cabY: -abre * 0.4, mirarX: -abre * 0.8, mirarY: 0.5, bocaAbre: 0.25 });
const pellizca: Parcial = { ...acostado, adelR: 1.85, abreR: 0.05, codoR: 0.1, manoR: 0.62, senalaR: 0, mirarY: 0.75, mirarX: 0, ojos: 0.72, bocaChueca: 0.6, bocaCurva: 0.012, bocaAncho: 0.055, cejaAng: -0.1 };
const dudaAcostado: Parcial = { ...POSES.duda, cabZ: 0.1, mirarY: 0.8, mirarX: 0.2 };
const sopla: Parcial = { ...acostado, cabX: -0.15, ojos: 0.85, mirarY: 0.85, bocaAbre: 0.45, bocaAncho: 0.03, bocaCurva: 0, cejaAlto: 0.012 };
const almohada: Parcial = { adelL: 2.75, abreL: 0.85, codoL: 2.3, adelR: 2.75, abreR: 0.85, codoR: 2.3, manoL: 0.4, manoR: 0.4, ojos: 0.55, bocaCurva: 0.026, bocaAncho: 0.09, bocaAbre: 0.3, cejaAlto: 0.01, cabX: 0.06 };

// ── poses parado ────────────────────────────────────────────────────────────────────────────────────────────────
const mirarArriba: Parcial = { cabX: -0.42, ojos: 1.15, mirarY: 0.85, bocaAbre: 0.35, bocaAncho: 0.045, bocaCurva: 0, cejaAlto: 0.025 };
const enorme: Parcial = { ojos: 1.28, pupila: 0.72, cejaAlto: 0.034, cejaAng: 0.06, bocaAbre: 0.5, bocaAncho: 0.042, bocaCurva: 0, adelL: 0.2, adelR: 0.2, abreL: 0.5, abreR: 0.5, codoL: 0.4, codoR: 0.4, manoL: 0, manoR: 0 };
/** cuenta con los dedos: mano izquierda arriba, la derecha va tocando */
const cuenta = (k: number): Parcial => ({ adelL: 1.25, abreL: -0.1, codoL: 1.4, manoL: 0, tuerceL: 0.3, adelR: 1.1 + (k % 2) * 0.12, abreR: 0.15, codoR: 1.5, senalaR: 1, manoR: 1, cabX: 0.14, cabY: 0.1, mirarY: -0.55, mirarX: 0.15, bocaAbre: (k % 2) * 0.25, bocaAncho: 0.05, bocaCurva: 0.008 });
const sentado: Parcial = { cadY: -0.14, piernaL: -0.15, piernaR: -0.15, rodillaL: -2.4, rodillaR: -2.4, abrePiernas: 0.28, incl: -0.06, adelL: -0.35, adelR: -0.35, abreL: 0.55, abreR: 0.55, codoL: 0.1, codoR: 0.1, manoL: 0, manoR: 0 };
const impaciente = (k: number): Parcial => ({ ...sentado, adelR: 1.0, abreR: 0.1, codoR: 2.2, manoR: 0.8, tuerceR: -0.3, cabZ: 0.12 + 0.05 * (k % 2), cabY: 0.35, cabX: -0.12, mirarX: 0.4, mirarY: 0.3, ojos: 0.7, cejaAng: -0.15, bocaChueca: 0.6, bocaAncho: 0.05, bocaCurva: -0.004 });
/** báscula al frente con las dos manos */
const carga: Parcial = { adelL: 1.15, abreL: -0.02, codoL: 0.85, manoL: 0.6, adelR: 1.15, abreR: -0.02, codoR: 0.85, manoR: 0.6, incl: -0.06, bocaCurva: 0.02, bocaAncho: 0.08, ojos: 1.05 };
const corre: Parcial = { incl: 0.18, adelL: -0.4, adelR: -0.4, codoL: 1.2, codoR: 1.2, manoL: 1, manoR: 1, bocaCurva: 0.024, bocaAncho: 0.085, ojos: 0.9 };
const veAguja: Parcial = { incl: 0.14, cabX: 0.42, mirarY: -0.9, mirarX: 0, adelL: 0.1, adelR: 0.1, abreL: 0.35, abreR: 0.35 };
const fiasco: Parcial = { ...veAguja, ojos: 0.62, cejaAng: 0.25, bocaCurva: -0.016, bocaAncho: 0.055, bocaChueca: 0.6 };
const empapado: Parcial = { cadY: -0.02, incl: 0.08, cabX: 0.1, adelL: -0.05, adelR: -0.05, abreL: 0.42, abreR: 0.42, codoL: 0.1, codoR: 0.1, manoL: 0, manoR: 0, ojos: 0.55, cejaAng: 0.3, cejaAlto: -0.005, bocaCurva: -0.01, bocaAncho: 0.06 };
const lluviaCara: Parcial = { cabX: -0.4, ojos: 0.1, cejaAng: 0.25, bocaCurva: -0.012, bocaAbre: 0.3, bocaAncho: 0.045, adelL: 0.3, adelR: 0.3, abreL: 0.6, abreR: 0.6, codoL: 0.5, codoR: 0.5, manoL: 0, manoR: 0 };

const sostiene = (desde: number, hasta: number, p: Parcial | Parcial[], curva?: Curva): ClavePose[] => [
  { t: desde, pose: p, curva },
  { t: hasta, pose: p },
];

/** del mundo a coordenadas de `cama` (parado) */
const w = (x: number, z: number) => ({ x, z: z - PIES });

const CERCA = w(0.25, -0.2);
const LV = LEVANTA.desde + LEVANTA.dura;

export const TILO: Actuacion = {
  semilla: 11,
  camino: [
    { t: 0, x: 0, z: 0, yaw: 0 },
    { t: LV, x: 0, z: 0, yaw: 0 },
    // camina un poco hacia la nube y voltea hacia arriba
    { t: LV + 0.3, x: 0, z: 0, yaw: -160 },
    { t: LV + 1.4, ...w(0.35, -0.55), yaw: -160, curva: 'suave' },
    { t: LV + 1.7, ...w(0.35, -0.55), yaw: 200 },
    { t: T.n4 - 0.6, ...w(0.35, -0.55), yaw: 200 },
    // N4: junto al cubito, de frente a la cámara
    { t: T.n4 - 0.3, ...w(0.35, -0.55), yaw: 360 - 20 },
    { t: T.n4 + 0.6, ...CERCA, yaw: 360 - 20, curva: 'suave' },
    { t: T.n8 - 0.6, ...CERCA, yaw: 340 },
    // N8–N9: un paso atrás para ver la nube
    { t: T.n8 - 0.2, ...CERCA, yaw: 330 },
    { t: T.n8 + 0.6, ...w(0.55, 0.3), yaw: 330 },
    { t: T.descongela + 0.15, ...w(0.55, 0.3), yaw: 330 },
    // descongelado: sale corriendo a la derecha y regresa con la báscula
    { t: T.descongela + 0.35, ...w(0.55, 0.3), yaw: 450 },
    { t: T.descongela + 0.9, ...w(2.2, 0.3), yaw: 450, curva: 'lineal' },
    { t: T.descongela + 1.3, ...w(2.2, 0.3), yaw: 630 },
    { t: R.pone - 0.1, ...w(BASCULA[0], BASCULA[2] - 0.45), yaw: 630, curva: 'suave' },
    { t: R.pone + 0.15, ...w(BASCULA[0], BASCULA[2] - 0.45), yaw: 720 },
    { t: R.sube, ...w(BASCULA[0], BASCULA[2] - 0.02), yaw: 720, curva: 'suave' },
    { t: R.fin, ...w(BASCULA[0], BASCULA[2] - 0.02), yaw: 720 },
  ],
  poses: [
    // N1: señala nubes, luego la pellizca
    ...sostiene(0, 0.25, apunta(0.5)),
    { t: 0.6, pose: apunta(-0.3) },
    { t: 1.0, pose: apunta(0.15) },
    ...sostiene(1.4, T.pesara - 0.1, pellizca),
    ...sostiene(T.pesara + 0.15, T.n2 - 0.2, dudaAcostado, 'rebote'),
    // N2: sopla la nube; luego se la pone de almohada
    ...sostiene(T.n2 + 0.05, T.almohada - 0.5, sopla, 'rapida'),
    ...sostiene(T.almohada - 0.1, T.congelemos, almohada),
    // congelado: se levanta de golpe
    ...sostiene(T.congelemos + 0.15, LEVANTA.desde, [almohada, { ojos: 1.2, bocaAbre: 0.6, bocaAncho: 0.045, bocaCurva: 0 }], 'rapida'),
    ...sostiene(LV, LV + 0.3, POSES.sorpresa, 'rebote'),
    ...sostiene(LV + 1.6, T.kilometro - 0.3, [mirarArriba, POSES.duda, { cabX: -0.35, mirarY: 0.9 }]),
    ...sostiene(T.kilometro + 0.1, T.n4 - 0.6, [POSES.sorpresa, mirarArriba], 'rebote'),
    // N4: el cubito y las gotas
    ...sostiene(T.n4 + 0.8, T.gotitas - 0.2, [POSES.duda, { cabY: -0.5, mirarX: -0.8, mirarY: 0.3 }]),
    ...sostiene(T.gotitas + 0.1, T.diezGotas - 0.6, [POSES.contento, { cabY: -0.55, mirarX: -0.85, mirarY: 0.1, ojos: 1.12, bocaAbre: 0.2 }]),
    ...Array.from({ length: 6 }, (_, k) => ({ t: T.diezGotas - 0.5 + k * 0.2, pose: cuenta(k) })),
    ...sostiene(T.diezGotas + 0.9, T.n5 - 0.1, [POSES.contento, { cabY: 0.1, ojos: 1.1, bocaAbre: 0.3 }]),
    // N5: ojos enormes
    ...sostiene(T.n5 + 0.3, T.toneladas - 0.2, [mirarArriba, { cabY: -0.2 }]),
    ...sostiene(T.toneladas + 0.05, T.elefantes - 0.2, [enorme, { cabX: -0.25, mirarY: 0.6 }], 'rebote'),
    ...sostiene(T.elefantes + 0.1, T.n6 - 0.2, [enorme, { cabX: -0.05, mirarY: 0.2, cabY: -0.2, mirarX: -0.4, ojos: 1.35 }], 'rebote'),
    // N6: se sienta a esperar a la gotita
    ...sostiene(T.n6 + 0.2, T.despacito, [POSES.duda, { cabY: -0.4, mirarX: -0.7, mirarY: 0.5 }]),
    { t: T.despacito + 0.5, pose: impaciente(0), curva: 'suave' },
    ...Array.from({ length: 10 }, (_, k) => ({ t: T.despacito + 0.9 + k * 0.45, pose: impaciente(k + 1) })),
    // N7: el aire la sube: se para contento
    ...sostiene(T.n7 + 1.0, T.empuja, [sentado, { cabY: -0.35, cabX: -0.3, mirarX: -0.6, mirarY: 0.8, ojos: 1.15, bocaAbre: 0.3, bocaAncho: 0.05 }]),
    ...sostiene(T.empuja + 0.6, T.n8 - 0.3, [POSES.contento, POSES.senalar, { cabY: -0.3, cabX: -0.25, adelR: 2.2, abreR: -0.4 }], 'rebote'),
    // N8: ve la balanza
    ...sostiene(T.n8 + 0.8, T.dosMil - 0.2, [POSES.duda, mirarArriba, { mirarX: 0.3, cabY: 0.1 }]),
    ...sostiene(T.dosMil + 0.1, T.n9 - 0.2, [enorme, { cabX: -0.3, mirarY: 0.7 }], 'rebote'),
    // N9: entiende
    ...sostiene(T.n9 + 0.3, T.cienElefantes - 0.3, [mirarArriba, { cabY: -0.1 }]),
    ...sostiene(T.cienElefantes, T.carga, [POSES.entendio, { cabX: -0.25, mirarY: 0.5 }], 'rebote'),
    ...sostiene(T.carga + 0.3, T.descongela, [POSES.celebrar, { ojos: 0.7 }], 'rebote'),
    // descongelado: corre por la báscula y la trae
    ...sostiene(T.descongela + 0.3, T.descongela + 1.0, corre),
    ...sostiene(T.descongela + 1.3, R.pone - 0.2, carga),
    ...sostiene(R.pone + 0.1, R.sube - 0.15, [POSES.anticipa, { adelL: 0.6, adelR: 0.6, codoL: 0.5, codoR: 0.5 }]),
    { t: R.sube, pose: [POSES.contento, { cadY: 0.075, adelL: 0.2, adelR: 0.2, abreL: 0.4, abreR: 0.4 }], curva: 'rebote' },
    ...sostiene(R.aguja0 - 0.2, R.aguja0 + 0.1, [veAguja, { cadY: 0.075, ojos: 1.15 }]),
    ...sostiene(R.aguja0 + 0.5, R.bajaNube + 0.2, [fiasco, { cadY: 0.075 }]),
    ...sostiene(R.bajaNube + 0.3, R.llueve - 0.05, [mirarArriba, { cadY: 0.075, cabX: -0.5 }]),
    ...sostiene(R.llueve + 0.3, R.sacude - 0.35, [lluviaCara, { cadY: 0.075 }]),
    ...sostiene(R.sacude - 0.1, R.sacude, [empapado, { cadY: 0.075 }]),
    ...Array.from({ length: 6 }, (_, k) => ({ t: R.sacude + 0.1 + k * 0.08, pose: [empapado, { cadY: 0.075, cabZ: (k % 2 ? -1 : 1) * 0.22, ladeo: (k % 2 ? 1 : -1) * 0.08, ojos: 0.2 }] as Parcial[] })),
    ...sostiene(R.sacude + 0.75, T.n11 - 0.2, [empapado, { cadY: 0.075 }]),
    ...sostiene(T.n11 + 0.2, R.fin, [empapado, veAguja, { cadY: 0.075, ojos: 0.5, bocaCurva: -0.006 }]),
  ],
  remolino: [
    { t: 0, estado: 'normal' },
    { t: T.pesara, estado: 'duda' },
    { t: T.cienElefantes, estado: 'entendio' },
    { t: T.carga + 0.3, estado: 'triunfo' },
    { t: T.descongela + 0.6, estado: 'entendio' },
    { t: R.aguja0 + 0.4, estado: 'caido' },
    { t: R.duda, estado: 'duda' },
  ],
  parpadeos: [1.3, LV + 0.4, R.aguja0 + 0.2],
};

/** Sin parpadeos automáticos en momentos con los ojos actuando. */
export const SIN_PARPADEO: Array<[number, number]> = [
  [R.llueve, R.agujaSube + 1.0],
  [T.cienElefantes - 0.2, T.cienElefantes + 0.8],
];

/** Dónde Tilo carga la báscula (desde que la toma hasta que la pone en el pasto). */
export const CARGA = { toma: T.descongela + 1.1, pone: R.pone };

// ── cámara ──────────────────────────────────────────────────────────────────────────────────────────────────────
const c = (t: number, pos: V3, mira: V3, mm: number, curva?: Curva): ClaveCam => ({ t, pos, mira, mm, curva });
const corte = (t: number, pos: V3, mira: V3, mm: number): ClaveCam[] => [c(t, pos, mira, mm, 'paso')];

const [, , NZ] = NUBE;
const [gx, gy, gz] = GOTA;
const [kx, , kz] = CUBITO.c;
const DIAL: V3 = [BASCULA[0], 0.1, BASCULA[2] + 0.2];
const GENERAL_POS: V3 = [1.9, 1.3, 5.3];
const GENERAL_MIRA: V3 = [0.25, 2.3, NZ + 1.2];

export const CAMARA: ClaveCam[] = [
  // N1: medio cenital, Tilo acostado señalando nubes
  c(0, [0.1, 2.2, 1.45], [0, 0.1, -0.15], 30),
  c(1.3, [0.1, 2.15, 1.4], [0, 0.1, -0.15], 30),
  // contrapicado desde los pies: Tilo pellizca la nube
  ...corte(1.33, [0.3, 0.8, 1.95], [0.0, 1.75, -2.6], 24),
  c(T.almohada - 0.4, [0.28, 0.8, 1.8], [0.0, 1.8, -2.6], 24),
  // la almohada: de lado, cerca de la cara
  ...corte(T.almohada - 0.37, [1.4, 0.95, 0.15], [0.0, 0.22, -0.35], 30),
  c(T.congelemos + 0.25, [1.35, 0.92, 0.1], [0.0, 0.22, -0.35], 30),
  // congelado: general, se levanta, el cubo se dibuja
  ...corte(T.congelemos + 0.28, [2.2, 1.2, 4.6], [0.1, 1.9, -1.6], 28),
  c(T.kilometro + 0.2, GENERAL_POS, GENERAL_MIRA, 28),
  c(T.n4 - 0.4, GENERAL_POS, GENERAL_MIRA, 28),
  // N4: cerrado, Tilo y el cubito
  c(T.n4 + 0.6, [-0.3, 1.1, 3.3], [(kx + 0.25) / 2, 0.9, kz], 26),
  c(T.n5 - 0.2, [-0.32, 1.1, 3.15], [(kx + 0.25) / 2, 0.9, kz], 26),
  // N5: general
  c(T.milMillones, GENERAL_POS, GENERAL_MIRA, 28),
  c(T.n6 - 0.2, [1.8, 1.25, 5.1], GENERAL_MIRA, 28),
  // N6: zoom a la gotita gigante
  c(T.n6 + 0.8, [-0.25, 1.25, 3.0], [gx + 0.45, gy - 0.2, gz], 32),
  c(T.n7, [-0.27, 1.2, 2.85], [gx + 0.45, gy - 0.25, gz], 32),
  // N7: aire tibio desde el pasto
  c(T.n7 + 0.6, [-0.3, 1.0, 3.2], [gx + 0.45, gy - 0.45, gz], 30),
  c(T.n8 - 0.3, [-0.3, 1.0, 3.15], [gx + 0.45, gy - 0.4, gz], 30),
  // N8: el cubo y la balanza
  c(T.n8 + 0.4, GENERAL_POS, GENERAL_MIRA, 28),
  c(T.cienElefantes - 0.3, [1.8, 1.25, 5.0], GENERAL_MIRA, 28),
  // N9: Tilo entiende (contrapicado con la nube de elefantes detrás)
  ...corte(T.cienElefantes - 0.27, [1.3, 0.45, 3.1], [0.35, 1.9, -1.2], 28),
  c(T.descongela, [1.25, 0.47, 3.0], [0.35, 1.9, -1.2], 28),
  // descongelado: medio de frente, corre y vuelve con la báscula
  ...corte(T.descongela + 0.03, [0.55, 1.0, 3.8], [0.3, 0.75, 0.0], 30),
  c(R.aguja0 - 0.35, [0.5, 1.0, 3.6], [0.2, 0.7, 0.0], 30),
  // la aguja en 0
  ...corte(R.aguja0 - 0.32, [DIAL[0] + 0.05, 0.42, DIAL[2] + 0.42], DIAL, 30),
  c(R.aguja0 + 0.9, [DIAL[0] + 0.05, 0.41, DIAL[2] + 0.4], DIAL, 30),
  // baja la nubecita y le llueve
  ...corte(R.aguja0 + 0.93, [0.45, 1.25, 3.7], [0.15, 1.15, 0.0], 30),
  c(R.agujaSube + 0.6, [0.45, 1.22, 3.5], [0.15, 1.1, 0.0], 30),
  // la aguja sí subió
  ...corte(R.agujaSube + 0.63, [DIAL[0] + 0.05, 0.42, DIAL[2] + 0.42], DIAL, 30),
  c(R.agujaSube + 1.7, [DIAL[0] + 0.05, 0.41, DIAL[2] + 0.4], DIAL, 30),
  // N11: Tilo escurriendo
  ...corte(R.agujaSube + 1.73, [0.3, 0.95, 2.4], [0.15, 0.8, 0.0], 34),
  c(R.fin, [0.3, 0.93, 2.25], [0.15, 0.8, 0.0], 34),
];
