// Actuación de Tilo y cámara de "El pan que siempre cae mal" (guion, línea de tiempo 1–24).
import type { ClaveCam } from '../motor/camara';
import type { Actuacion } from '../tilo/actuacion';
import { POSES, type Parcial } from '../tilo/poses';
import { T_ENTIENDE } from './tiempos';

const cargar: Parcial = { adelL: 1.25, adelR: 1.25, abreL: 0.02, abreR: 0.02, codoL: 1.0, codoR: 1.0, tuerceL: -0.3, tuerceR: -0.3, manoL: 0.2, manoR: 0.2 };
const alzar: Parcial = { adelL: 2.25, adelR: 2.25, abreL: 0.05, abreR: 0.05, codoL: 0.35, codoR: 0.35, manoL: 0.1, manoR: 0.1, cadY: 0.04 };
const agachado: Parcial = { cadY: -0.075, incl: 0.32, cabX: 0.35, mirarY: -0.75, adelL: 0.5, adelR: 0.5, codoL: 0.9, codoR: 0.9, abreL: 0.2, abreR: 0.2 };
const rascar: Parcial = { adelR: 2.75, abreR: 0.55, codoR: 2.0, manoR: 0.6, cabZ: 0.16, bocaChueca: 0.8, cejaAsim: 0.022, cejaAng: 0.12, mirarX: 0.4, mirarY: 0.6, bocaCurva: -0.004, bocaAncho: 0.05 };
const asomar: Parcial = { incl: 0.22, cabZ: -0.32, cabX: 0.05, ojos: 1.12, mirarX: -0.2, mirarY: -0.1, bocaAbre: 0.2, bocaAncho: 0.045, bocaCurva: 0.005, cejaAlto: 0.015 };
const mirarArriba: Parcial = { cabX: -0.5, incl: -0.12, ojos: 1.2, pupila: 0.85, mirarY: 0.9, bocaAbre: 0.55, bocaAncho: 0.045, bocaCurva: 0, cejaAlto: 0.03, adelL: 0.3, adelR: 0.3, abreL: 0.4, abreR: 0.4 };
const serio: Parcial = { bocaCurva: -0.004, bocaAncho: 0.05, cejaAng: -0.08, cejaAlto: -0.004, ojos: 0.9 };
const untar: Parcial = { cadY: 0.07, adelL: 2.15, adelR: 2.3, abreL: 0.1, abreR: -0.05, codoL: 0.3, codoR: 0.2, manoL: 0.2, manoR: 0.9, ojos: 0.9, mirarY: -0.2, bocaCurva: 0.008, bocaChueca: 0.4 };
const traviesa: Parcial = { cabY: 1.05, cabX: -0.02, ojos: 0.62, mirarX: 0.6, cejaAng: -0.26, cejaAsim: 0.02, bocaCurva: 0.024, bocaAncho: 0.085, bocaChueca: -0.5, adelL: 0.6, adelR: 0.6, codoL: 1.4, codoR: 1.4, manoL: 1, manoR: 1 };
const empuja: Parcial = { cadY: 0.07, adelR: 2.25, abreR: -0.1, codoR: 0.1, senalaR: 1, manoR: 1, adelL: 0.4, mirarY: -0.3, cejaAng: -0.1, bocaCurva: 0.01, bocaChueca: 0.6 };
const recargar: Parcial = { cadY: 0.08, incl: 0.05, adelL: 2.3, adelR: 2.3, abreL: 0.18, abreR: 0.18, codoL: 0.15, codoR: 0.15, manoL: 0, manoR: 0, cabX: -0.12, ojos: 0.7, bocaCurva: 0.026, bocaAncho: 0.09, bocaAbre: 0.3, cejaAlto: 0.015 };
const resbala: Parcial = { cadY: 0.3, incl: 0.35, adelL: 2.6, adelR: 2.6, abreL: 0.5, abreR: 0.5, codoL: 0.05, codoR: 0.05, manoL: 0, manoR: 0, cabX: 0.15, ojos: 1.25, pupila: 0.7, cejaAlto: 0.03, cejaAng: 0.15, bocaAbre: 1, bocaAncho: 0.05, bocaCurva: -0.005 };
const embarrado: Parcial = { cadY: 0.4, incl: 0.7, cabX: 0.3, adelL: 2.4, adelR: 2.4, abreL: 0.6, abreR: 0.6, codoL: 0.2, codoR: 0.2, manoL: 0, manoR: 0, ojos: 0.1, bocaAncho: 0.06, bocaCurva: -0.01, bocaAbre: 0.4 };
const levanta: Parcial = { cadY: 0.0, incl: 0.06, cabX: -0.04, cabY: 0.55, ojos: 0.82, mirarX: 0.5, cejaAng: 0.18, cejaAlto: -0.004, bocaCurva: -0.014, bocaChueca: 0.5, bocaAncho: 0.055, adelL: 0.5, adelR: 0.5, codoL: 1.2, codoR: 1.2, abreL: 0.4, abreR: 0.4, manoL: 0.4, manoR: 0.4 };

export const TILO: Actuacion = {
  semilla: 11,
  camino: [
    { t: 0, x: -1.55, z: 0.95, yaw: 80 },
    { t: 0.8, x: -0.72, z: 0.68, yaw: 130, curva: 'sale' },
    { t: 1.0, x: -0.72, z: 0.68, yaw: 130 },
    { t: 1.25, x: -0.72, z: 0.68, yaw: 190 },
    { t: 1.6, x: -0.72, z: 0.68, yaw: 110, curva: 'rapida' },
    { t: 2.05, x: -0.72, z: 0.68, yaw: 60, curva: 'sale' },
    { t: 9.1, x: -0.72, z: 0.68, yaw: 60 },
    { t: 9.7, x: -0.38, z: 0.98, yaw: 70, curva: 'lineal' },
    { t: 10.3, x: 0.05, z: 0.8, yaw: -133, curva: 'sale' },
    { t: 16.4, x: 0.05, z: 0.8, yaw: -133 },
    { t: 17.1, x: 0.6, z: 1.25, yaw: 60, curva: 'lineal' },
    { t: 17.9, x: 1.2, z: 1.25, yaw: -110, curva: 'sale' },
    { t: 28.4, x: 1.2, z: 1.25, yaw: -110 },
    { t: 28.8, x: 1.2, z: 1.25, yaw: -118 },
    { t: 38.6, x: 1.2, z: 1.25, yaw: -118 },
    { t: 39.3, x: 1.2, z: 1.25, yaw: -8 },
    { t: 49.3, x: 1.2, z: 1.25, yaw: -8 },
    { t: 49.6, x: 1.2, z: 1.25, yaw: -110, curva: 'rapida' },
    { t: 49.9, x: 1.2, z: 1.25, yaw: -110 },
    { t: 50.8, x: 0.88, z: 0.15, yaw: -90, curva: 'sale' },
    { t: 51.75, x: 0.88, z: 0.15, yaw: -90 },
    { t: 51.9, x: 0.88, z: 0.15, yaw: -60 },
    { t: 52.5, x: 0.88, z: 0.15, yaw: -60 },
    { t: 52.7, x: 0.88, z: 0.15, yaw: -90 },
    { t: 54.2, x: 0.88, z: 0.15, yaw: -90 },
    { t: 54.45, x: 0.88, z: 0.15, yaw: -35, curva: 'rapida' },
    { t: 55.45, x: 0.88, z: 0.15, yaw: -35 },
    { t: 55.8, x: 0.88, z: 0.15, yaw: -90 },
    { t: 56.0, x: 0.88, z: 0.15, yaw: -90 },
    { t: 56.35, x: 0.84, z: 0.15, yaw: -90, curva: 'entra' },
    { t: 57.4, x: 0.84, z: 0.15, yaw: -90 },
    { t: 58.0, x: 0.92, z: 0.15, yaw: -55 },
  ],
  poses: [
    { t: 0, pose: [POSES.contento, cargar] },
    { t: 0.55, pose: [POSES.contento, cargar] },
    { t: 0.8, pose: [POSES.contento, alzar] },
    { t: 1.05, pose: [POSES.contento, { mirarX: -0.6, cabY: 0.2 }] },
    { t: 1.5, pose: [POSES.sorpresa, { cabX: 0.2, mirarY: -0.5 }], curva: 'rapida' },
    { t: 1.95, pose: [POSES.sorpresa, { cabX: 0.38, mirarY: -0.85 }] },
    { t: 2.2, pose: [POSES.duda, { adelR: 0.2, codoR: 0.5, cabX: 0.32, mirarY: -0.8, mirarX: 0, cejaAlto: 0.03, ojos: 1.15 }], curva: 'rebote' },
    { t: 2.9, pose: [POSES.duda, { cabX: 0.3, mirarY: -0.75, mirarX: 0 }] },
    { t: 3.4, pose: [POSES.duda, agachado], curva: 'sale' },
    { t: 4.1, pose: [POSES.duda, agachado, { cabX: -0.25, mirarY: 0.8, cabY: 0.25 }] },
    { t: 4.8, pose: [POSES.duda, agachado] },
    { t: 5.4, pose: [POSES.duda, agachado, { cabX: -0.25, mirarY: 0.8, cabY: 0.25 }] },
    { t: 6.1, pose: [POSES.duda, { cabX: 0.1 }] },
    { t: 6.5, pose: rascar },
    { t: 6.75, pose: [rascar, { codoR: 2.25, cabZ: 0.2 }] },
    { t: 7.0, pose: rascar },
    { t: 7.25, pose: [rascar, { codoR: 2.25, cabZ: 0.2 }] },
    { t: 7.6, pose: [POSES.duda, { cabX: -0.15, mirarY: 0.4 }] },
    { t: 9.0, pose: [POSES.sorpresa, { mirarY: 0.2 }], curva: 'rebote' },
    { t: 9.5, pose: [POSES.contento, { ojos: 1.1 }] },
    { t: 10.4, pose: [POSES.contento, asomar] },
    { t: 14.4, pose: asomar },
    { t: 15.2, pose: [asomar, { bocaCurva: 0.018, bocaAbre: 0.1 }] },
    { t: 16.4, pose: POSES.contento },
    { t: 18.0, pose: [POSES.duda, { mirarX: -0.3, mirarY: 0.3 }] },
    { t: 19.0, pose: [POSES.duda, { mirarX: -0.3, mirarY: -0.5, cabX: 0.15 }] },
    { t: 21.7, pose: [POSES.duda, { mirarX: -0.6, mirarY: 0.1, cabX: -0.05 }] },
    { t: 22.3, pose: [POSES.sorpresa, { mirarX: -0.5, mirarY: -0.9, cabX: 0.3 }], curva: 'rapida' },
    { t: 23.4, pose: [POSES.duda, { mirarX: -0.4 }] },
    { t: 28.5, pose: [POSES.senalar, { adelR: 2.15, mirarX: -0.3, mirarY: 0.3, cabX: -0.12 }], curva: 'rebote' },
    { t: 29.9, pose: [POSES.senalar, { adelR: 2.15, mirarX: -0.3, mirarY: 0.3, cabX: -0.12 }] },
    { t: 30.5, pose: [POSES.senalar, { adelR: 1.15, mirarX: -0.3, mirarY: -0.6, cabX: 0.25 }] },
    { t: 31.2, pose: [POSES.anticipa, { cabX: 0.2 }], curva: 'sale' },
    { t: T_ENTIENDE + 0.05, pose: POSES.entendio, curva: 'rebote' },
    { t: 32.8, pose: POSES.entendio },
    { t: 33.6, pose: [POSES.entendio, { cabX: -0.2 }] },
    { t: 35.2, pose: mirarArriba },
    { t: 38.2, pose: mirarArriba },
    { t: 39.2, pose: [POSES.contento, { cabX: -0.05 }] },
    { t: 41.0, pose: [POSES.contento, { cabX: -0.12, mirarY: 0.5, mirarX: 0.4, cabY: 0.3 }] },
    { t: 43.6, pose: [serio, { cabX: 0.0 }] },
    { t: 44.0, pose: [serio, { cabX: 0.22 }] },
    { t: 44.4, pose: [serio, { cabX: -0.02 }] },
    { t: 44.8, pose: [serio, { cabX: 0.22 }] },
    { t: 45.3, pose: serio },
    { t: 48.9, pose: serio },
    { t: 49.3, pose: [POSES.sorpresa, { cabX: 0.25, mirarY: -0.6 }], curva: 'rapida' },
    { t: 49.9, pose: POSES.contento },
    { t: 50.9, pose: untar },
    { t: 51.15, pose: [untar, { adelR: 2.45, codoR: 0.1 }] },
    { t: 51.4, pose: untar },
    { t: 51.7, pose: traviesa, curva: 'rebote' },
    { t: 52.5, pose: traviesa },
    { t: 52.9, pose: empuja },
    { t: 53.15, pose: [empuja, { adelR: 2.0, codoR: 0.5 }], curva: 'sale' },
    { t: 53.35, pose: [empuja, { adelR: 2.4 }], curva: 'rapida' },
    { t: 53.8, pose: [POSES.sorpresa, { cabX: 0.3, mirarY: -0.7, cabY: 0.3 }] },
    { t: 54.25, pose: POSES.anticipa, curva: 'sale' },
    { t: 54.5, pose: [POSES.celebrar, { cadY: 0.08 }], curva: 'rebote' },
    { t: 54.85, pose: POSES.celebrar },
    { t: 55.15, pose: [POSES.celebrar, { cadY: 0.07 }] },
    { t: 55.45, pose: POSES.celebrar },
    { t: 55.85, pose: recargar },
    { t: 56.1, pose: resbala, curva: 'rapida' },
    { t: 56.35, pose: embarrado, curva: 'entra' },
    { t: 57.3, pose: embarrado },
    { t: 57.75, pose: levanta, curva: 'rebote' },
    { t: 58.6, pose: [levanta, { cabY: 0.15, cabX: 0.3, mirarY: -0.7, mirarX: -0.2 }] },
    { t: 59.6, pose: [levanta, { cabY: 0.15, cabX: 0.1, mirarY: 0.6, mirarX: 0.3, cabZ: 0.12, bocaChueca: 0.8 }] },
  ],
  remolino: [
    { t: 0, estado: 'normal' },
    { t: 2.2, estado: 'duda' },
    { t: T_ENTIENDE, estado: 'entendio' },
    { t: 54.4, estado: 'triunfo' },
    { t: 56.2, estado: 'erizado' },
    { t: 57.6, estado: 'caido' },
    { t: 59.5, estado: 'duda' },
  ],
  parpadeos: [57.85, 58.2],
};

/** Momentos en que Tilo actúa en segundos del VIDEO, sin el ritmo apretado: el mito de la mantequilla (N11) y "no es siempre" (N12). */
const asomado: Parcial[] = [asomar, { bocaCurva: 0.018, bocaAbre: 0.1 }];
export const INSERTOS: Array<{ desde: number; hasta: number; act: Actuacion }> = [
  {
    desde: 15.0,
    hasta: 19.6,
    act: {
      semilla: 11,
      camino: [{ t: 0, x: 0.05, z: 0.8, yaw: -133 }],
      poses: [
        { t: 15.0, pose: asomado },
        { t: 15.6, pose: [asomar, { mirarX: -0.5, mirarY: 0.1, cejaAsim: 0.022, bocaChueca: 0.8, bocaAbre: 0 }] },
        { t: 16.9, pose: [asomar, { mirarX: -0.5, mirarY: 0.1, cejaAsim: 0.022, bocaChueca: 0.8, bocaAbre: 0, cabX: 0.12 }] },
        { t: 17.35, pose: [asomar, { ojos: 1.25, cejaAlto: 0.03, bocaAbre: 0.6, bocaCurva: 0, cabX: -0.1 }], curva: 'rebote' },
        { t: 17.9, pose: [asomar, { cabY: 0.3, cejaAlto: 0.01 }] },
        { t: 18.25, pose: [asomar, { cabY: -0.3, cejaAlto: 0.01 }] },
        { t: 18.6, pose: [asomar, { cabY: 0.22, cejaAlto: 0.01 }] },
        { t: 19.4, pose: asomado },
      ],
      remolino: [{ t: 2.2, estado: 'duda' }],
    },
  },
  {
    desde: 46.7,
    hasta: 50.9,
    act: {
      semilla: 11,
      camino: [{ t: 0, x: 1.2, z: 1.25, yaw: -8 }],
      poses: [
        { t: 46.7, pose: serio },
        { t: 47.1, pose: [serio, { cabY: 0.35 }] },
        { t: 47.45, pose: [serio, { cabY: -0.35 }] },
        { t: 47.8, pose: [serio, { cabY: 0.2 }] },
        { t: 48.4, pose: [POSES.contento, { cabX: -0.08 }], curva: 'rebote' },
        { t: 49.0, pose: [POSES.contento, { cabX: 0.18 }] },
        { t: 49.35, pose: [POSES.contento, { cabX: -0.08 }] },
        { t: 49.7, pose: [POSES.contento, { cabX: 0.18 }] },
        { t: 50.2, pose: POSES.contento },
        { t: 50.85, pose: serio },
      ],
      remolino: [{ t: 2.2, estado: 'entendio' }],
    },
  },
];

// Cámara (guion: 40 mm, a la altura de la cabeza de Tilo o un poco arriba; sin temblor)
export const CAMARA: ClaveCam[] = [
  // 1. llega con el plato
  { t: 0, pos: [0.15, 1.05, 2.55], mira: [-0.9, 0.72, 0.5], mm: 40 },
  { t: 1.15, pos: [0.2, 1.0, 2.25], mira: [-0.5, 0.72, 0.45], mm: 40 },
  // 2. baja rápido a la orilla
  { t: 1.45, pos: [0.25, 0.82, 1.25], mira: [-0.3, 0.68, 0.45], mm: 45, curva: 'rapida' },
  // 3. cerrado al piso
  { t: 1.85, pos: [0.05, 0.5, 1.4], mira: [-0.3, 0.06, 0.6], mm: 45, curva: 'rapida' },
  { t: 2.15, pos: [0.05, 0.48, 1.38], mira: [-0.3, 0.06, 0.6], mm: 45 },
  // 4. cara de Tilo mirando abajo, la pregunta arriba
  { t: 2.3, pos: [0.86, 1.05, 1.74], mira: [-0.72, 1.02, 0.68], mm: 40, curva: 'rapida' },
  { t: 2.95, pos: [0.84, 1.05, 1.72], mira: [-0.72, 1.02, 0.68], mm: 40 },
  // 5–6. plano medio: se agacha, se rasca
  { t: 3.4, pos: [0.45, 1.0, 3.0], mira: [-0.42, 0.76, 0.55], mm: 40 },
  { t: 6.9, pos: [0.4, 1.02, 2.95], mira: [-0.42, 0.8, 0.55], mm: 40 },
  // 7. rebobinado: sube con el pan
  { t: 7.6, pos: [0.25, 0.55, 1.55], mira: [-0.3, 0.3, 0.55], mm: 42 },
  { t: 8.9, pos: [0.3, 0.92, 1.6], mira: [-0.3, 0.72, 0.45], mm: 42 },
  // 8. congelado, plano medio a 1.1 m
  { t: 9.6, pos: [0.65, 1.1, 2.1], mira: [-0.25, 0.68, 0.55], mm: 40 },
  // 9–10. de lado, cerrado a la orilla
  { t: 10.4, pos: [-1.35, 0.86, 0.55], mira: [-0.3, 0.74, 0.5], mm: 45 },
  { t: 16.3, pos: [-1.3, 0.85, 0.55], mira: [-0.3, 0.74, 0.5], mm: 45 },
  // 11–12. plano general de lado, cámara a 0.8 m
  { t: 17.6, pos: [-3.75, 0.8, 0.32], mira: [-0.3, 0.6, 0.32], mm: 35 },
  { t: 24.3, pos: [-3.75, 0.8, 0.32], mira: [-0.3, 0.6, 0.32], mm: 35 },
  // 13–14. se acerca a la trayectoria
  { t: 25.2, pos: [-2.15, 0.62, 0.62], mira: [-0.3, 0.52, 0.62], mm: 38 },
  { t: 32.6, pos: [-2.1, 0.62, 0.62], mira: [-0.3, 0.52, 0.62], mm: 38 },
  // 15. plano general, sube despacio hasta los 3 m
  { t: 33.6, pos: [-4.1, 1.0, 0.35], mira: [-0.3, 0.95, 0.35], mm: 35 },
  { t: 36.4, pos: [-4.1, 1.75, 0.35], mira: [-0.3, 1.75, 0.35], mm: 35 },
  { t: 38.3, pos: [-4.1, 1.75, 0.35], mira: [-0.3, 1.75, 0.35], mm: 35 },
  // 16–17. de frente a Tilo con la lluvia detrás
  { t: 39.6, pos: [1.0, 1.15, 3.55], mira: [1.0, 1.18, 0], mm: 40 },
  { t: 49.0, pos: [1.0, 1.12, 3.45], mira: [1.0, 1.17, 0], mm: 40 },
  // 18. descongelado
  { t: 49.6, pos: [1.25, 0.95, 2.55], mira: [0.1, 0.5, 0.5], mm: 40, curva: 'rapida' },
  // 19. remate: plano medio a la altura de la mesa
  { t: 50.6, pos: [1.0, 0.9, 1.75], mira: [0.62, 0.74, 0.2], mm: 40 },
  { t: 52.7, pos: [1.0, 0.9, 1.7], mira: [0.62, 0.74, 0.2], mm: 40 },
  // 20. cerrado a la orilla
  { t: 53.1, pos: [1.2, 0.8, 1.7], mira: [0.58, 0.55, 0.4], mm: 40 },
  { t: 53.95, pos: [1.2, 0.8, 1.75], mira: [0.58, 0.32, 0.5], mm: 40 },
  { t: 54.45, pos: [1.2, 0.78, 1.7], mira: [0.58, 0.3, 0.5], mm: 40 },
  // 21–22. celebra y resbala
  { t: 54.75, pos: [0.35, 1.05, 2.0], mira: [0.72, 0.85, 0.15], mm: 40, curva: 'rapida' },
  { t: 56.9, pos: [0.35, 1.03, 1.95], mira: [0.68, 0.84, 0.15], mm: 40 },
  // 23. cerrado: la cara con mantequilla
  { t: 57.5, pos: [0.62, 1.1, 1.55], mira: [0.92, 0.94, 0.15], mm: 40 },
  { t: 61, pos: [0.64, 1.1, 1.5], mira: [0.92, 0.95, 0.15], mm: 40 },
];
