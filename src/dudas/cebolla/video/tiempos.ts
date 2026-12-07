// Tiempos de "cebolla". Los de la voz salen de public/audio/dudas/cebolla/palabras.json (inicio de la palabra que
// dispara algo); si la voz cambia, se corrigen estos números y nada más.
import type { Congelado } from '../../_base/motor/congelado';

export const FPS = 30;

export const T = {
  // N1–N3: el puesto
  n1: 0.2,
  mm: 3.2,
  pregunta: 3.6,
  n2: 4.6,
  hm: 7.4,
  n3: 8.2,
  // "investigar": la cortina pega en el piso y todo se congela
  clang: 10.4,
  // N5: capas y cajitas
  n5: 12.0,
  capas: 13.4,
  cajitas: 14.8,
  // N6: el huacal-célula
  n6: 17.0,
  enzima1: 20.0,
  separadas: 22.2,
  // N8: se rompe, dos enzimas
  n8: 23.4,
  rompen: 24.4,
  cambia: 25.6,
  segunda: 27.6,
  gas: 28.9,
  // N9
  n9: 29.8,
  ay: 32.6,
  // N10: el ajo
  n10: 33.4,
  ajo: 34.4,
  segunda2: 36.0,
  // N11: el conejito
  n11: 38.6,
  defensa: 40.2,
  morder: 42.4,
  risa: 43.4,
  // N12: el reloj
  n12: 44.0,
  treinta: 46.4,
  // N13: la regla
  n13: 48.4,
  escupe: 50.2,
  sesenta: 52.2,
  glup: 53.4,
  // N14: el ojo
  n14: 54.0,
  cornea: 55.8,
  nervios: 57.2,
  // N15: alarma y llave
  n15: 59.8,
  alarma: 60.6,
  llave: 62.2,
  lavar: 63.8,
  // N16: la respuesta
  n16: 65.4,
  pica: 68.2,
  lava: 71.2,
  // N17: trucos
  n17: 73.6,
  aire: 74.6,
  enfriarla: 77.0,
  // descongelado y remate
  descongela: 79.8,
  n18: 81.6,
  lado: 83.2,
};

export const DURACION = 92.0;
export const CUADROS = Math.round(DURACION * FPS);

/** Remate (sin voz después de N18): todo cuelga de `R0` (el primer aventón) y del final del video. */
const R0 = T.n18 - 0.8;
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
