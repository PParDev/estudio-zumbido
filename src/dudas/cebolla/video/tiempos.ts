// Tiempos de "cebolla" (alineados el 2026-12-07 con palabras.json y hitos.json; mezcla.wav 92.00 s). Los de la voz salen de public/audio/dudas/cebolla/palabras.json (inicio de la palabra que
// dispara algo); si la voz cambia, se corrigen estos números y nada más.
import type { Congelado } from '../../_base/motor/congelado';

export const FPS = 30;

export const T = {
  // N1–N3: el puesto
  n1: 0.17,
  mm: 4.02,
  pregunta: 4.42,
  n2: 4.57,
  hm: 7.39,
  n3: 8.19,
  // "investigar": la cortina pega en el piso y todo se congela
  clang: 10.64,
  // N5: capas y cajitas
  n5: 11.97,
  capas: 13.13,
  cajitas: 14.81,
  // N6: el huacal-célula
  n6: 17.08,
  enzima1: 20.86,
  separadas: 24.76,
  // N8: se rompe, dos enzimas
  n8: 25.93,
  rompen: 27.67,
  cambia: 29.19,
  segunda: 30.97,
  gas: 32.41,
  // N9
  n9: 33.2,
  ay: 35.88,
  // N10: el ajo
  n10: 36.68,
  ajo: 37.5,
  segunda2: 38.76,
  // N11: el conejito
  n11: 41.37,
  defensa: 42.77,
  morder: 45.19,
  risa: 45.63,
  // N12: el reloj
  n12: 46.23,
  treinta: 47.87,
  // N13: la regla
  n13: 49.74,
  escupe: 51.28,
  sesenta: 53.54,
  glup: 54.64,
  // N14: el ojo
  n14: 55.24,
  cornea: 57.96,
  nervios: 59.26,
  // N15: alarma y llave
  n15: 61.05,
  alarma: 62.13,
  llave: 64.27,
  lavar: 65.69,
  // N16: la respuesta
  n16: 67,
  pica: 69.24,
  lava: 71.72,
  // N17: trucos
  n17: 73.6,
  aire: 74.97,
  enfriarla: 77.56,
  // descongelado y remate
  descongela: 80.65,
  n18: 81.57,
  lado: 83.17,
};

export const DURACION = 92.0;
export const CUADROS = Math.round(DURACION * FPS);

/** Remate (sin voz después de N18): todo cuelga de `R0` (el primer aventón) y del final del video. */
// el primer aventón va en 80.8 (hitos.json de sonido: aventones y ping-pong salen de aquí)
const R0 = 80.8;
export const R = {
  avienta: R0,
  gota1: R0 + 1.6,
  gota2: R0 + 2.4,
  // se esconde el aventador y avienta al revés
  esconde: R0 + 3.2,
  reves: R0 + 3.9,
  // ping-pong: cada aventón (ida y vuelta) más rápido
  ping: R0 + 4.6,
  quita: DURACION - 4.2,
  huacal: DURACION - 2.8,
  escurre: DURACION - 2.2,
};

export const CONGELADO: Congelado[] = [{ desde: T.clang, hasta: T.descongela, entra: 0.12, sale: 0.6 }];
