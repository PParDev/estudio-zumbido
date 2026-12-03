// Cámara del piloto de 90 s: los "Datos para código" de canales/liminal/cintas/turno-siguiente/hoja-de-camara-90.md, armados con el
// mismo módulo de la de 55 s (crearCamara). Archivo puro: lo usan la escena y scripts/curva-luz.mjs.
import { crearCamara, type Clave, type V3 } from '../turno-siguiente/camara';

// yaw SIN envolver (198 = −162, 265 = −95, 350 = −10): se interpola tal cual.
export const CUADROS_CLAVE: ReadonlyArray<Clave> = [
  { t: 0, pos: [1.6, 1.45, -2.7], yaw: -14.6, pitch: 2.9, fov: 15, foco: 12.73 },
  { t: 5.8, pos: [1.6, 1.45, -2.7], yaw: -14.6, pitch: 2.9, fov: 15, foco: 12.73 },
  { t: 7, pos: [1.6, 1.45, -2.7], yaw: 66, pitch: 1, fov: 36.4, foco: 2.6 },
  { t: 8, pos: [1.6, 1.45, -2.7], yaw: 128, pitch: 0, fov: 36.4, foco: 1.9 },
  { t: 9, pos: [1.05, 1.48, -2.5], yaw: 108, pitch: 0, fov: 36.4, foco: 0.9 },
  { t: 9.8, pos: [0.6, 1.5, -2.41], yaw: 93, pitch: 0, fov: 36.4, foco: 0.6 },
  { t: 10.8, pos: [0.533, 1.5, -2.4], yaw: 90, pitch: 0, fov: 36.4, foco: 0.53 },
  { t: 15.2, pos: [0.533, 1.5, -2.4], yaw: 90, pitch: 0, fov: 36.4, foco: 0.53 },
  { t: 16.4, pos: [1.3, 1.45, -2.6], yaw: -15.8, pitch: 2.9, fov: 36.4, foco: 12.9 },
  { t: 17.2, pos: [1.3, 1.45, -2.6], yaw: -15.8, pitch: 2.9, fov: 36.4, foco: 12.9 },
  { t: 18, pos: [1.3, 1.45, -2.6], yaw: -15.8, pitch: 2.9, fov: 28, foco: 12.9 },
  { t: 21, pos: [1.3, 1.45, -2.6], yaw: -15.8, pitch: 2.9, fov: 28, foco: 12.9 },
  { t: 21.77, pos: [1.403, 1.45, -3.202], yaw: -16.1, pitch: 3, fov: 28, foco: 12.29 },
  { t: 22.87, pos: [1.667, 1.45, -4.534], yaw: -22, pitch: 3, fov: 28, foco: 10.94 },
  { t: 23.86, pos: [1.587, 1.45, -5.741], yaw: -60, pitch: -12, fov: 28, foco: 2.6 },
  { t: 24.63, pos: [1.345, 1.45, -6.657], yaw: -42, pitch: 0, fov: 28, foco: 6 },
  { t: 25.4, pos: [1.2, 1.45, -7.25], yaw: -24.9, pitch: 4.3, fov: 28, foco: 8.57 },
  { t: 25.5, pos: [1.2, 1.45, -7.25], yaw: -24.9, pitch: 4.3, fov: 28, foco: 8.57 },
  { t: 26.3, pos: [1.2, 1.45, -7.25], yaw: -24.9, pitch: 4.3, fov: 22, foco: 8.57 },
  { t: 30, pos: [1.2, 1.45, -7.25], yaw: -24.9, pitch: 4.3, fov: 22, foco: 8.57 },
  { t: 30.6, pos: [1.2, 1.5, -7.25], yaw: -90, pitch: 0, fov: 32.6, foco: 0.6 },
  { t: 41, pos: [1.2, 1.5, -7.25], yaw: -90, pitch: 0, fov: 32.6, foco: 0.6 },
  { t: 42, pos: [1.2, 1.5, -7.25], yaw: -141, pitch: 1, fov: 32.6, foco: 9 },
  { t: 42.5, pos: [1.2, 1.5, -7.25], yaw: -141, pitch: 1, fov: 32.6, foco: 9 },
  { t: 43.2, pos: [1.2, 1.5, -7.25], yaw: -38, pitch: 3.5, fov: 32.6, foco: 9 },
  { t: 43.5, pos: [1.2, 1.5, -7.25], yaw: -24.9, pitch: 4, fov: 32.6, foco: 9 },
  { t: 45, pos: [1.2, 1.5, -7.25], yaw: -24.9, pitch: 4, fov: 15, foco: 8.57 },
  { t: 45.8, pos: [1.2, 1.5, -7.25], yaw: -24.9, pitch: 4, fov: 15, foco: 8.57 },
  { t: 46.4, pos: [1.26, 1.47, -7.62], yaw: -6, pitch: 2, fov: 28, foco: 9 },
  { t: 47.3, pos: [1.38, 1.43, -8.6], yaw: 42, pitch: 0.5, fov: 28, foco: 2.5 },
  { t: 48, pos: [1.4, 1.42, -9], yaw: 90, pitch: 0, fov: 13.66, foco: 1.46 },
  { t: 51.8, pos: [1.4, 1.42, -9], yaw: 90, pitch: 0, fov: 13.66, foco: 1.46 },
  { t: 52.6, pos: [2, 1.37, -9], yaw: 90, pitch: 0, fov: 36.4, foco: 2.06 },
  { t: 62.8, pos: [2, 1.37, -9], yaw: 90, pitch: 0, fov: 36.4, foco: 2.06 },
  { t: 64.4, pos: [2.45, 1.25, -8.55], yaw: 198, pitch: -9, fov: 36.4, foco: 1.3 },
  { t: 65.2, pos: [3.025, 0.808, -8.091], yaw: 180, pitch: -8.5, fov: 36.4, foco: 0.53 },
  { t: 69.2, pos: [3.025, 0.808, -8.091], yaw: 180, pitch: -8.5, fov: 36.4, foco: 0.53 },
  { t: 69.6, pos: [3.025, 0.7, -7.9], yaw: 265, pitch: 0, fov: 36.4, foco: 0.53 },
  { t: 70, pos: [3.025, 0.56, -7.72], yaw: 350, pitch: 8.5, fov: 36.4, foco: 7.5 },
  { t: 89.5, pos: [3.025, 0.56, -7.72], yaw: 350, pitch: 8.5, fov: 36.4, foco: 7.5 },
];

/** P1, P2, P3, P4, P5, P11, el giro a la fila 1, P7 y P8 (P4r, P9 y P10 están en P4). */
export const PUNTOS_P: ReadonlyArray<V3> = [
  [1.6, 1.45, -2.7],
  [0.533, 1.5, -2.4],
  [1.3, 1.45, -2.6],
  [1.2, 1.45, -7.25],
  [1.4, 1.42, -9],
  [2, 1.37, -9],
  [2.45, 1.25, -8.55],
  [3.025, 0.808, -8.091],
  [3.025, 0.56, -7.72],
];

export const CURVA_MIEDO: ReadonlyArray<readonly [number, number]> = [
  [0, 0.2], [5.8, 0.18], [11, 0.15], [15, 0.15], [17, 0.2], [21, 0.25], [22.4, 0.3], [26.6, 0.38],
  [30, 0.4], [34.8, 0.52], [35.05, 0.75], [36.6, 0.72], [37.8, 0.58], [41, 0.5], [42, 0.62], [42.5, 0.65],
  [43.5, 0.6], [45, 0.55], [48, 0.45], [51.8, 0.48], [53, 0.5], [54.8, 0.68], [57, 0.72], [57.6, 0.85],
  [62.8, 0.85], [65.2, 0.88], [69.2, 0.9], [72, 0.95], [76, 0.95],
];

export const RESPIRACION_AGUANTADA: readonly [number, number] = [35.2, 36.6];

export const CACERIAS_AF: ReadonlyArray<readonly [number, number, number, number]> = [
  [0, 1, 3, 11.1], [1.1, 1.6, 11.1, 30], [1.7, 2.4, 30, 200], [2.5, 3.2, 200, 12.73],
  [15.2, 15.85, 0.53, 4], [15.9, 16.25, 4, 30], [16.35, 16.7, 30, 12.9],
  [41.05, 41.8, 0.6, 25], [41.9, 42.1, 25, 9],
  [43.5, 43.9, 9, 3.5], [44, 44.3, 3.5, 8.57], [44.35, 44.6, 8.57, 20], [44.7, 45, 20, 8.57],
  [55, 55.5, 2.06, 4], [55.6, 56.1, 4, 1.4], [56.25, 57, 1.4, 3.2],
  [69.45, 69.9, 0.53, 14], [70, 70.3, 14, 7.5],
];
/**
 * Dónde manda la cacería. La de la franja (AF5) se alarga de 57.0 a 57.3: el desgarro corta el motor andando y el foco
 * se queda donde iba hasta 57.3, cuando cambia debajo del ruido a 2.06 (hoja de cámara, "Eventos de cinta").
 */
export const VENTANAS_AF: ReadonlyArray<readonly [number, number]> = [[0, 3.2], [15.2, 16.7], [41.0, 42.1], [43.5, 45], [55, 57.3], [69.45, 70.3]];
export const TICS_AF: ReadonlyArray<number> = [1, 1.6, 2.4, 3.2, 15.85, 16.25, 16.7, 41.8, 42.1, 43.9, 44.3, 44.6, 45, 55.5, 56.1, 69.9, 70.3];

export const PASOS: ReadonlyArray<number> = [8.35, 9.1, 15.65, 16.15, 21.28, 21.88, 22.49, 23.09, 23.7, 24.3, 24.91, 46.05, 46.6, 47.15, 47.7, 52.15, 64.45, 64.9];
export const PASOS_SUAVES: ReadonlyArray<number> = [52.5, 63.7];

export const CAMARA_90 = crearCamara({
  cuadrosClave: CUADROS_CLAVE,
  puntosP: PUNTOS_P,
  curvaMiedo: CURVA_MIEDO,
  aguantada: RESPIRACION_AGUANTADA,
  caceriasAF: CACERIAS_AF,
  ventanasAF: VENTANAS_AF,
  pasos: [...PASOS, ...PASOS_SUAVES].sort((a, b) => a - b),
  ventanasLectura: [[10.8, 15], [30.6, 34.8], [47.7, 52.1], [65.2, 69.2]],
  ventanasPantalla: [[0, 5.8], [16.7, 21], [25.4, 30], [43.3, 46]],
  factorLectura: 0.15,
  factorPantalla: 0.4,
  rampa: 0.3,
  sobresalto: [35.02, 35.08],
  soltar: [69.6, 70.0],
  rollApoyo: 1.5,
  mecidas: [
    { t: 70, pitch: 0.4, roll: 0.2, y: 0, hz: 6, tau: 0.08 },
    { t: 70.2, pitch: 0.9, roll: 0.45, y: 0.004, hz: 3.2, tau: 0.18 },
    { t: 76, pitch: 0.7, roll: 0.35, y: 0.003, hz: 3.2, tau: 0.18 },
  ],
  topeTemblor: 0.36,
  respiracion: {
    exhalacionTermina: 20.9,
    duracion: 90,
    guion: { sobresalto: [35.02, 35.2], aguantada: [35.2, 36.6], exhalacionLarga: [36.6, 37.8] },
    reinicios: [57.6],
    bajas: [[51.8, 57, 0.4]],
  },
});
