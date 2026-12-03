// Actuación de Tilo y cámara de "La luz que se fue" (guion, línea de tiempo). Todo en segundos del video.
import type { ClaveCam } from '../motor/camara';
import type { Curva } from '../motor/curvas';
import type { Actuacion, ClavePose } from '../tilo/actuacion';
import { POSES, type Parcial } from '../tilo/poses';
import { T_CHOQUE, T_ENTIENDE } from './tiempos';

const VIRAR = { mirarX: 0.2, cabY: -0.35 };
/** mano izquierda en el apagador (de puntitas): arriba, abajo */
const apagArriba: Parcial = { cadY: 0.062, abreL: 2.42, adelL: 0.05, codoL: 0, manoL: 1, senalaL: 1, adelR: 0, abreR: 0.5, codoR: 0.5, cabZ: -0.08 };
const apagAbajo: Parcial = { ...apagArriba, cadY: 0.045, abreL: 2.22, cabZ: -0.02 };
const atento: Parcial = { mirarX: 0.6, mirarY: 0.15, bocaCurva: 0.012, cejaAlto: 0.006 };
const susto: Parcial = { ojos: 1.22, pupila: 0.85, cejaAlto: 0.03, bocaAbre: 0.4, bocaAncho: 0.045, bocaCurva: 0 };
const oscuro: Parcial = { ojos: 1.15, cejaAlto: 0.012, bocaCurva: -0.004, bocaAncho: 0.05, adelL: 0.5, adelR: 0.5, abreL: 0.5, abreR: 0.5, codoL: 0.7, codoR: 0.7, manoL: 0, manoR: 0 };
const mirarArriba: Parcial = { cabX: -0.42, ojos: 1.15, mirarY: 0.85, bocaAbre: 0.35, bocaAncho: 0.045, bocaCurva: 0, cejaAlto: 0.025 };
const tocar: Parcial = { adelL: 1.65, abreL: 0.08, codoL: 0.05, senalaL: 1, manoL: 1, incl: 0.1, ojos: 1.1, mirarX: 0.25, mirarY: -0.1, bocaAbre: 0.15, bocaAncho: 0.05, adelR: -0.1, cejaAlto: 0.015 };
const atras: Parcial = { adelL: -0.2, adelR: -0.2, abreL: 0.3, abreR: 0.3, codoL: 0.6, codoR: 0.6, bocaCurva: 0.006, bocaAncho: 0.055, ojos: 1.08 };
/** mira la bolita mientras rebota */
const ve = (cabY: number, cabX: number): Parcial => ({ ...atras, cabY, cabX, mirarX: cabY > 0 ? 0.7 : cabY < 0 ? -0.7 : 0, mirarY: -cabX * 1.6, cejaAlto: 0.012 });
const dedos: Parcial = { adelL: 1.35, abreL: 0.1, codoL: 1.5, tuerceL: -0.2, adelR: 1.25, abreR: 0.05, codoR: 1.45, tuerceR: -0.2, senalaR: 1, manoR: 1, manoL: 0, cabX: 0.12, mirarY: -0.55, ojos: 0.95, bocaChueca: 0.5, bocaCurva: 0.004, bocaAncho: 0.05, cejaAng: -0.06 };
const peinar: Parcial = { adelR: 2.75, abreR: 0.5, codoR: 1.7, manoR: 0.5, cabZ: 0.12, cabX: -0.04, ojos: 0.75, mirarX: 0.2, bocaCurva: 0.022, bocaAncho: 0.08, cejaAsim: 0.02, cejaAlto: 0.006 };
const enorme: Parcial = { ojos: 1.28, pupila: 0.72, cejaAlto: 0.034, cejaAng: 0.06, bocaAbre: 0.5, bocaAncho: 0.042, bocaCurva: 0, adelL: 0.2, adelR: 0.2, abreL: 0.5, abreR: 0.5, codoL: 0.4, codoR: 0.4, manoL: 0, manoR: 0 };
/** mano derecha en la pared del fondo */
const manoPared: Parcial = { abreR: 1.5, adelR: 0.12, codoR: 0.0, manoR: 0, adelL: 0.1, abreL: 0.35 };
const jarra: Parcial = { adelL: 1.15, abreL: -0.05, codoL: 0.75, manoL: 0.5, adelR: 0.9, abreR: 0.25, codoR: 1.1, manoR: 0.7 };
const alzar: Parcial = { cadY: 0.06, adelL: 2.75, abreL: 0.62, codoL: 0.05, manoL: 0.5, adelR: 0.3, abreR: 0.45, codoR: 0.9, manoR: 0.7, cabX: -0.34, cabY: 0.15, mirarY: 0.8, mirarX: 0.3, ojos: 1.12, bocaCurva: 0.02, bocaAbre: 0.35, bocaAncho: 0.075, cejaAlto: 0.015 };
const tapar: Parcial = { ...jarra, adelR: 1.5, abreR: -0.2, codoR: 0.7, cabX: 0.2, mirarY: -0.5, mirarX: 0.2, ojos: 0.9, bocaCurva: 0.016 };
const traviesa: Parcial = { cabX: 0.02, cabY: -0.05, ojos: 0.64, mirarX: 0.1, cejaAng: -0.26, cejaAsim: 0.02, bocaCurva: 0.024, bocaAncho: 0.085, bocaChueca: -0.5 };
/** frasco al frente, en la mano derecha */
const frente: Parcial = { adelR: 1.2, abreR: -0.12, codoR: 0.75, manoR: 0.5, adelL: 1.1, abreL: 0.0, codoL: 0.9, manoL: 0.6 };
const asoma: Parcial = { ...frente, incl: 0.14, cabX: 0.34, ojos: 1.15, mirarX: 0, mirarY: -0.85, cejaAlto: 0.012, bocaCurva: 0.004, bocaAncho: 0.05 };
const tienta: Parcial = { adelL: 1.45, abreL: 0.3, codoL: 0.15, manoL: 0, adelR: 1.0, abreR: 0.2, codoR: 0.5, manoR: 0.5, ojos: 1.0, bocaCurva: -0.004, bocaAncho: 0.05 };
const sentado: Parcial = { cadY: -0.14, piernaL: -0.15, piernaR: -0.15, rodillaL: -2.4, rodillaR: -2.4, abrePiernas: 0.28, incl: -0.06, adelL: -0.35, adelR: -0.35, abreL: 0.55, abreR: 0.55, codoL: 0.1, codoR: 0.1, manoL: 0, manoR: 0 };

/** Sostiene una pose entre dos tiempos. */
const sostiene = (desde: number, hasta: number, p: Parcial | Parcial[], curva?: Curva): ClavePose[] => [
  { t: desde, pose: p, curva },
  { t: hasta, pose: p },
];

const vueltas: ClavePose[] = Array.from({ length: 11 }, (_, i) => {
  const a = (i / 10) * Math.PI * 4 + 1.2;
  const k = 1 - 0.35 * (i / 10);
  return { t: T_CHOQUE + 0.06 + i * 0.07, pose: [sentado, { ojos: 1.2, pupila: 0.8, mirarX: Math.cos(a) * 1.1 * k, mirarY: Math.sin(a) * 1.2 * k, cadY: i < 4 ? -0.14 * (i / 4) : -0.14, cabZ: 0.16 * Math.sin(a) }], curva: 'lineal' as Curva };
});
// mientras cae (primeras claves) las piernas todavía no están dobladas
vueltas.slice(0, 4).forEach((v, i) => {
  const u = i / 4;
  (v.pose as Parcial[]).push({ piernaL: -0.15 * u, piernaR: -0.15 * u, rodillaL: -2.4 * u, rodillaR: -2.4 * u });
});

export const XT = 0.15;
export const ZT = -1.02;

export const TILO: Actuacion = {
  semilla: 5,
  camino: [
    { t: 0, x: XT, z: ZT, yaw: 30 },
    { t: 1.6, x: XT, z: ZT, yaw: 30 },
    { t: 2.1, x: XT, z: ZT, yaw: 4 },
    { t: 3.35, x: XT, z: ZT, yaw: 4 },
    { t: 3.6, x: XT, z: ZT, yaw: -22, curva: 'sale' },
    { t: 4.1, x: XT, z: ZT, yaw: -22 },
    { t: 4.4, x: XT, z: ZT, yaw: 26, curva: 'sale' },
    { t: 5.0, x: XT, z: ZT, yaw: 26 },
    { t: 5.4, x: XT, z: ZT, yaw: -42, curva: 'sale' },
    { t: 6.5, x: XT, z: ZT, yaw: -42 },
    { t: 6.9, x: XT, z: ZT, yaw: -6, curva: 'sale' },
    { t: 7.35, x: XT, z: ZT, yaw: -6 },
    { t: 7.6, x: XT, z: ZT, yaw: 30 },
    { t: 9.5, x: XT, z: ZT, yaw: 30 },
    { t: 9.9, x: XT, z: ZT, yaw: 5 },
    { t: 10.2, x: XT, z: ZT, yaw: -10 },
    { t: 11.7, x: -0.1, z: -0.1, yaw: 10, curva: 'suave' },
    { t: 12.5, x: -0.1, z: -0.1, yaw: 10 },
    { t: 12.9, x: -0.1, z: -0.1, yaw: 0 },
    { t: 13.2, x: -0.1, z: -0.1, yaw: 0 },
    { t: 13.8, x: -0.1, z: -0.1, yaw: -30 },
    { t: 14.2, x: -0.1, z: -0.1, yaw: -30 },
    { t: 15.1, x: -0.1, z: -0.1, yaw: 24 },
    { t: 17.0, x: -0.1, z: -0.1, yaw: 10 },
    { t: 17.6, x: -0.1, z: -0.1, yaw: 24 },
    { t: 17.7, x: -0.1, z: -0.1, yaw: 24 },
    { t: 17.95, x: -0.02, z: -0.04, yaw: 46 },
    { t: 19.15, x: 0.8, z: 0.75, yaw: 46 },
    { t: 19.45, x: 0.8, z: 0.75, yaw: -50 },
    { t: 22.9, x: 0.8, z: 0.75, yaw: -50 },
    { t: 23.4, x: 0.8, z: 0.75, yaw: -92 },
    { t: 26.2, x: 0.8, z: 0.75, yaw: -92 },
    { t: 26.4, x: 0.78, z: 0.72, yaw: -98 },
    { t: 27.2, x: 0, z: 0.35, yaw: -98 },
    { t: 27.5, x: 0, z: 0.35, yaw: -48 },
    { t: 28.55, x: 0, z: 0.35, yaw: -48 },
    { t: 28.75, x: 0, z: 0.35, yaw: 0, curva: 'rapida' },
    { t: 41.6, x: 0, z: 0.35, yaw: 0 },
    { t: 41.9, x: 0, z: 0.3, yaw: -178 },
    { t: 43.3, x: 0.0, z: -1.02, yaw: -170 },
    { t: 43.65, x: 0.0, z: -1.02, yaw: -42 },
    { t: 47.0, x: 0.0, z: -1.02, yaw: -42 },
    { t: 47.5, x: XT, z: ZT, yaw: 30 },
    { t: 48.4, x: XT, z: ZT, yaw: 30 },
    { t: 48.6, x: XT, z: ZT, yaw: -60 },
    { t: 49.25, x: -0.2, z: -0.95, yaw: -92, curva: 'suave' },
    { t: 49.6, x: -0.2, z: -0.95, yaw: -92 },
    { t: 50.25, x: 0, z: -0.5, yaw: 6, curva: 'suave' },
    { t: 52.08, x: 0, z: -0.5, yaw: 6 },
    { t: 52.3, x: 0.08, z: -0.78, yaw: 80, curva: 'lineal' },
    { t: 52.5, x: XT, z: ZT, yaw: 30, curva: 'sale' },
    { t: 52.8, x: XT, z: ZT, yaw: 30 },
    { t: 53.15, x: XT, z: -0.95, yaw: 0 },
    { t: 55.4, x: XT, z: -0.95, yaw: 0 },
    { t: 55.6, x: XT, z: -0.95, yaw: -42 },
    { t: 56.2, x: -0.18, z: -0.74, yaw: -42, curva: 'suave' },
    { t: 56.45, x: -0.18, z: -0.74, yaw: 58 },
    { t: 57.4, x: 0.6, z: -0.7, yaw: 68, curva: 'lineal' },
    { t: 57.8, x: -0.02, z: -0.38, yaw: 12, curva: 'sale' },
  ],
  poses: [
    ...sostiene(0, 0.32, [atento, apagArriba, VIRAR]),
    { t: 0.5, pose: [atento, apagAbajo, VIRAR], curva: 'rapida' },
    { t: 0.9, pose: [apagAbajo, susto, VIRAR] },
    { t: 1.5, pose: [apagAbajo, susto, VIRAR, { mirarX: -0.6 }] },
    ...sostiene(2.1, 3.3, [oscuro, { cabZ: 0.1 }]),
    ...sostiene(3.6, 4.1, [oscuro, { cabY: -0.5, mirarX: -0.8 }], 'sale'),
    ...sostiene(4.4, 5.0, [oscuro, { cabY: 0.5, mirarX: 0.8 }], 'sale'),
    ...sostiene(5.4, 6.5, [oscuro, { cabY: -0.35, cabX: -0.12, mirarX: -0.85, mirarY: 0.45, cejaAlto: 0.025 }], 'sale'),
    ...sostiene(6.95, 7.3, [oscuro, mirarArriba], 'sale'),
    ...sostiene(7.6, 7.66, [atento, apagAbajo, VIRAR]),
    ...sostiene(7.75, 8.1, [POSES.contento, atento, apagArriba, VIRAR], 'rapida'),
    ...sostiene(8.5, 9.22, [apagArriba, { mirarX: 0.8, mirarY: 0.2, ojos: 0.75, cejaAng: -0.16, bocaCurva: 0.008, bocaChueca: 0.6, bocaAncho: 0.055, cabY: 0.1 }]),
    { t: 9.33, pose: [apagAbajo, { mirarX: 0.8, ojos: 0.8, cabY: 0.1, bocaChueca: 0.6, bocaAncho: 0.055 }], curva: 'rapida' },
    ...sostiene(9.8, 10.15, [POSES.sorpresa, { cabX: -0.15, mirarY: 0.5 }], 'rebote'),
    ...sostiene(10.5, 11.3, [POSES.contento, { cabX: -0.12, ojos: 1.15, mirarY: 0.4, bocaAbre: 0.3 }]),
    ...sostiene(11.9, 12.35, [POSES.contento, tocar], 'sale'),
    { t: 12.6, pose: [POSES.contento, { ojos: 1.1, bocaAbre: 0.3, cabX: -0.05 }] },
    ...sostiene(13.0, 13.2, ve(0, -0.25)),
    ...sostiene(13.85, 14.1, ve(-0.6, -0.22)),
    ...sostiene(15.2, 15.3, ve(0.7, -0.22)),
    { t: 15.7, pose: ve(0.25, -0.48) },
    { t: 16.05, pose: ve(-0.6, -0.35) },
    { t: 16.42, pose: ve(-0.2, -0.48) },
    ...sostiene(16.9, 16.95, ve(0.4, 0.25)),
    ...sostiene(17.6, 17.7, ve(0.7, -0.1)),
    ...sostiene(18.2, 18.5, ve(0.2, -0.4)),
    ...sostiene(19.4, 19.75, ve(0.15, -0.45)),
    ...sostiene(20.4, 20.65, ve(0.5, -0.36)),
    ...sostiene(21.25, 21.5, ve(0.25, -0.42)),
    ...sostiene(21.75, 22.7, [POSES.duda, { cabY: 0.3, cabX: -0.36, mirarX: 0.3, mirarY: 0.6 }]),
    ...sostiene(23.3, 24.2, [POSES.duda, { cabX: -0.12 }]),
    ...sostiene(24.6, 24.9, dedos),
    { t: 25.1, pose: [dedos, { adelL: 1.5, manoL: 0.5, cabX: 0.18 }] },
    { t: 25.3, pose: dedos },
    { t: 25.5, pose: [dedos, { adelL: 1.5, manoL: 0.5, cabX: 0.18 }] },
    ...sostiene(25.75, 26.2, [dedos, { cabX: -0.05, mirarY: 0.1, ojos: 1.15, bocaAbre: 0.4, bocaCurva: 0.01 }], 'rebote'),
    ...sostiene(26.6, 27.1, POSES.contento),
    ...sostiene(27.7, 27.8, peinar),
    { t: 27.98, pose: [peinar, { codoR: 2.0, cabZ: 0.18 }] },
    { t: 28.16, pose: peinar },
    { t: 28.34, pose: [peinar, { codoR: 2.0, cabZ: 0.18 }] },
    { t: 28.52, pose: peinar },
    ...sostiene(28.85, 29.6, [POSES.frustracion, { cabX: 0.05, ojos: 0.75, mirarY: 0, cabZ: -0.14 }], 'rebote'),
    ...Array.from({ length: 12 }, (_, i) => ({ t: 30.0 + i * 0.215, pose: [mirarArriba, atras, { cabX: -0.22, cabY: (i % 2 ? -1 : 1) * 0.22, mirarX: (i % 2 ? -1 : 1) * 0.75, mirarY: 0.8 }] as Parcial[] })),
    ...sostiene(32.8, 33.6, [POSES.duda, { cabX: -0.12, mirarX: 0 }]),
    ...sostiene(34.3, 35.1, [mirarArriba, atras, { cabX: -0.2 }]),
    ...sostiene(35.4, 36.6, [enorme, { cabX: -0.1, mirarY: 0.4 }], 'rebote'),
    ...sostiene(37.2, 37.6, [atras, { ojos: 1.1, bocaAncho: 0.055, bocaCurva: 0.004 }]),
    ...sostiene(38.05, 38.2, [atras, { ojos: 0.05, cejaAlto: -0.012, bocaAncho: 0.055, bocaCurva: 0.004 }]),
    ...sostiene(38.6, 39.5, [atras, { ojos: 1.1, bocaAncho: 0.055, bocaCurva: 0.004 }]),
    ...sostiene(39.8, 41.0, [enorme, { cabX: -0.06, mirarY: 0.35 }], 'rebote'),
    ...sostiene(41.4, 41.6, [POSES.duda, { cabX: -0.05 }]),
    ...sostiene(42.0, 43.0, [mirarArriba, atras]),
    ...sostiene(43.75, 44.5, [manoPared, { cabY: 0.45, ojos: 0.9, bocaChueca: 0.5, bocaCurva: 0, cejaAsim: 0.02, mirarX: -0.3 }]),
    { t: 44.75, pose: [manoPared, { cabY: 0.45, cabX: 0.14, ojos: 0.7, cadY: -0.02 }], curva: 'sale' },
    ...sostiene(T_ENTIENDE + 0.1, 46.5, [POSES.entendio, manoPared, { cabY: 0.5 }], 'rebote'),
    ...sostiene(46.8, 47.0, [POSES.contento, manoPared, { cabY: 0.45, ojos: 0.6, bocaCurva: 0.024, bocaAncho: 0.085 }]),
    ...sostiene(47.5, 48.1, [oscuro, apagAbajo, VIRAR]),
    ...sostiene(48.25, 48.4, [POSES.contento, atento, apagArriba, VIRAR], 'rapida'),
    { t: 48.8, pose: POSES.contento },
    ...sostiene(49.3, 49.6, [POSES.contento, jarra, { adelL: 1.3, codoL: 0.3, incl: 0.1, cabX: 0.15, mirarY: -0.4 }]),
    ...sostiene(50.4, 51.2, alzar, 'rebote'),
    ...sostiene(51.5, 51.55, [jarra, { cabX: 0.2, mirarY: -0.5, mirarX: 0.2, adelR: 1.5, codoR: 0.7, abreR: 0.2 }]),
    ...sostiene(51.7, 51.8, tapar, 'rapida'),
    ...sostiene(51.95, 52.08, [jarra, traviesa], 'rebote'),
    ...sostiene(52.45, 52.55, [traviesa, apagArriba, VIRAR, { adelR: 1.0, codoR: 0.9, abreR: 0.2, manoR: 0.6 }]),
    ...sostiene(52.65, 52.8, [traviesa, apagAbajo, VIRAR, { adelR: 1.0, codoR: 0.9, abreR: 0.2, manoR: 0.6 }], 'rapida'),
    ...sostiene(53.15, 53.25, [frente, { ojos: 1.1 }]),
    ...sostiene(53.5, 54.45, asoma),
    { t: 54.6, pose: [asoma, { cabX: 0.28, ojos: 1.2 }], curva: 'rapida' },
    ...sostiene(55.0, 55.4, [frente, { cabX: 0.12, ojos: 0.72, mirarY: -0.2, cejaAng: 0.25, bocaCurva: -0.014, bocaAncho: 0.055 }]),
    ...sostiene(55.7, 56.1, [tienta, { cabY: 0.2, mirarX: -0.5 }]),
    ...sostiene(56.5, 57.2, [tienta, { cabY: -0.6, mirarX: 0.3 }]),
    { t: 57.33, pose: [tienta, { cabY: -0.55, ojos: 1.35, pupila: 0.6, cejaAlto: 0.035, bocaAbre: 0.6 }], curva: 'rapida' },
    ...vueltas,
    ...sostiene(58.3, 58.95, [sentado, { ojos: 1.1, mirarX: 0, mirarY: 0 }]),
    ...sostiene(59.15, 60.6, [sentado, { ojos: 0.85, bocaCurva: -0.002, bocaAncho: 0.05, cabX: 0.02 }]),
    ...sostiene(60.95, 61.5, [sentado, { ojos: 1.1, mirarY: 0.7, mirarX: 0.15, bocaCurva: -0.004, bocaChueca: 0.7, bocaAncho: 0.05, cabZ: 0.1, cabX: -0.04 }], 'rebote'),
    // T7 (61.6–62.5): la boca se mueve con el sonido
    { t: 61.65, pose: [sentado, { ojos: 1.05, mirarY: 0.2, bocaAbre: 0.5, bocaAncho: 0.045, bocaCurva: 0, cabZ: 0.1 }], curva: 'rapida' },
    { t: 61.9, pose: [sentado, { ojos: 1.05, mirarY: 0.2, bocaAbre: 0.2, bocaAncho: 0.06, bocaCurva: 0.004, cabZ: 0.08 }] },
    { t: 62.15, pose: [sentado, { ojos: 1.05, mirarY: 0.1, bocaAbre: 0.55, bocaAncho: 0.05, bocaCurva: 0.004, cabZ: 0.12 }] },
    { t: 62.5, pose: [sentado, { ojos: 1.0, bocaCurva: 0.014, bocaAncho: 0.07, cabZ: 0.1 }] },
  ],
  remolino: [
    { t: 0, estado: 'normal' },
    { t: 2.3, estado: 'duda' },
    { t: T_ENTIENDE, estado: 'entendio' },
    { t: 54.6, estado: 'caido' },
    { t: T_CHOQUE, estado: 'erizado' },
    { t: 58.0, estado: 'caido' },
    { t: 60.2, estado: 'duda' },
  ],
  parpadeos: [2.5, 2.95, 54.2, 59.12, 59.5, 60.2],
};
/** Sin parpadeos automáticos (el parpadeo lento de 37.6 va en las poses) ni al erizarse. */
export const SIN_PARPADEO: Array<[number, number]> = [
  [0.4, 2.3],
  [35.1, 40.2],
  [57.2, 58.2],
];

// ── cámara ──────────────────────────────────────────────────────────────────────────────────────────────────────
// Tomas de frente y de la pared derecha definidas por lo que abarcan: centro y alto visible (m) en el plano del sujeto.
const MM = 40;
const lejos = (alto: number) => (alto * MM) / 36;
/** de frente: centro (x, y), alto visible en el plano z */
const f = (t: number, x: number, y: number, alto: number, z: number, curva?: Curva): ClaveCam => ({ t, pos: [x, y + 0.06, z + lejos(alto)], mira: [x, y, z], mm: MM, curva });
/** hacia la pared derecha: centro (z, y), alto visible en el plano x */
const d = (t: number, z: number, y: number, alto: number, x: number, curva?: Curva): ClaveCam => ({ t, pos: [x - lejos(alto), y + 0.03, z], mira: [x, y, z], mm: MM, curva });

export const CAMARA: ClaveCam[] = [
  // 0.0 medio: apagador y lámpara
  f(0, 0.52, 1.02, 3.0, ZT),
  f(1.6, 0.52, 1.02, 2.97, ZT),
  // 2.2 cerrado a los ojos
  f(2.25, XT, 0.93, 1.95, ZT, 'suave'),
  f(3.25, XT, 0.93, 1.9, ZT),
  // 3.3 a oscuras: ventana y foco en cuadro
  f(3.9, -0.22, 1.25, 3.2, ZT),
  f(7.6, -0.22, 1.25, 3.15, ZT),
  // 8.3 cerrado a la mano
  f(8.35, 0.28, 1.0, 1.95, ZT),
  f(9.3, 0.28, 1.0, 1.9, ZT),
  // 9.3 congelado: camina entre las bolitas
  f(9.9, -0.12, 1.15, 2.9, ZT, 'sale'),
  f(10.4, -0.1, 1.12, 2.8, -0.9),
  f(11.8, -0.06, 0.95, 2.35, -0.1),
  f(12.6, -0.06, 0.95, 2.35, -0.1),
  // 13.0 general del cuarto
  { t: 13.3, pos: [0, 1.5, 4.35], mira: [0, 1.5, -0.4], mm: 32 },
  { t: 18.3, pos: [0, 1.5, 4.35], mira: [0, 1.5, -0.4], mm: 32 },
  // 19.0 cerrado a la pared derecha
  d(19.1, 0.75, 1.24, 2.75, 1.25),
  d(22.1, 0.75, 1.24, 2.7, 1.25),
  // 23.2 rejilla y Tilo
  d(23.3, 0.75, 1.24, 2.8, 1.25),
  d(26.2, 0.75, 1.24, 2.75, 1.25),
  // 27 espejos
  f(27.3, 0, 1.36, 3.4, 0.35),
  f(33.0, 0, 1.36, 3.4, 0.35),
  // 33.8 cronómetro
  f(33.9, 0, 1.2, 2.95, 0.35),
  f(36.8, 0, 1.2, 2.9, 0.35),
  // 37.2 cara
  f(37.4, 0, 1.06, 2.15, 0.35),
  f(40.9, 0, 1.06, 2.1, 0.35),
  // 41.4 general
  { t: 41.7, pos: [0, 1.5, 4.35], mira: [0, 1.5, -0.4], mm: 32 },
  { t: 42.9, pos: [0, 1.5, 4.35], mira: [0, 1.5, -0.4], mm: 32 },
  // 43.6 la pared se entibia
  f(43.9, -0.25, 1.2, 3.05, -1.1),
  f(47.1, -0.25, 1.2, 3.0, -1.1),
  // 48.2 prende; frasco
  f(47.6, -0.25, 1.12, 3.0, -0.95),
  f(49.2, -0.25, 1.12, 2.95, -0.95),
  f(50.4, -0.14, 1.12, 2.5, -0.5),
  f(51.6, -0.13, 1.1, 2.4, -0.5),
  f(52.0, -0.04, 1.02, 2.2, -0.5),
  f(52.5, 0.12, 1.0, 2.3, -0.8),
  // 52.6 a oscuras con el frasco
  f(53.3, XT, 0.8, 1.6, -0.95),
  f(55.3, XT, 0.8, 1.55, -0.95),
  // 55.5 camina a oscuras
  f(56.1, -0.12, 0.85, 2.05, -0.75),
  f(56.45, -0.12, 0.85, 2.1, -0.75),
  f(57.35, 0.58, 0.85, 2.55, -0.68, 'lineal'),
  f(57.8, 0.08, 0.66, 2.1, -0.4),
  f(58.3, 0.08, 0.66, 2.1, -0.4),
  // 59.0 remate
  f(58.95, 0.29, 0.72, 2.7, -0.4),
  f(60.6, 0.29, 0.72, 2.65, -0.4),
  f(62.6, 0.28, 0.72, 2.6, -0.4),
];
