// Tiempos de "¿Se oye el mar en un caracol?". Mandan los de public/audio/dudas/caracol/palabras.json: aquí van copiados
// los inicios de las palabras que disparan algo. Lo que no es voz (gags, remate) cuelga de estos números.
import type { Congelado } from '../../_base/motor/congelado';

export const FPS = 30;

// copiados de public/audio/dudas/caracol/palabras.json (sonido renumeró: N6a es su N6, y así hasta N16)
export const T = {
  n1: 0.17,
  caracol: 1,
  n2: 4.53,
  oreja: 5.39,
  mar: 6.89,
  aqui: 7.29,
  sala: 8.35,
  n3: 9.28,
  ruido: 11.64,
  shh: 12.35,
  n4: 13.13,
  caso: 15.45,
  n5: 17.42,
  apago: 18.44,
  n6a: 19.55,
  polvo: 23.55,
  n6: 24.37,
  sangre: 25.73,
  brinca: 28.95,
  callado: 30.59,
  n7: 31.92,
  pocoMar: 34.46,
  n8: 36.09,
  atrapa: 37.97,
  refri: 40.13,
  viento: 41.11,
  tubos: 41.99,
  n9: 43.48,
  rebota: 44.02,
  apagan: 46.66,
  crecen: 47.64,
  resonar: 49.02,
  n10: 50.07,
  graves: 51.47,
  olas: 53.01,
  n11: 54.52,
  playa: 55.78,
  resto: 57.18,
  sopla: 57.84,
  n12: 58.96,
  vaso: 59.12,
  mano: 59.78,
  distinto: 63.02,
  n13: 64.35,
  tubito: 65.43,
  medio: 67.23,
  voz: 69.55,
  n14: 70.81,
  no: 71.85,
  casa: 73.31,
  hueco: 74.57,
  n15: 90.99,
  arena: 93.03,
};

/** Descongelado: el de hitos.json de sonido (gis a polvo, regresa el color). */
export const DESCONGELA = 76.79;
/** Duración de mezcla.wav. */
export const DURACION = 95.24;
export const CUADROS = Math.round(DURACION * FPS);

/** El "¡shh!" congela 0.3 s después de que Tilo lo hace. */
export const CONGELA = T.shh + 0.3;
export const CONGELADO: Congelado[] = [{ desde: CONGELA, hasta: DESCONGELA, entra: 0.15, sale: 0.5 }];

/** Remate: los golpes vienen de hitos.json de sonido. */
export const R = {
  oye: 77.9,
  sale: 78.8,
  vuelve: 80.2,
  vacia: 80.99, // arrozCae (hitos.json)
  sienta: 81.4,
  mece: 81.99, // mecer
  ola: 86.79, // olaArroz
  abre: 87.39,
  vasoToma: 87.9,
  voltea: 88.6,
  levanta: 89.2,
  desmorona: 89.79, // castillo
  hombros: 90.5,
  recarga: 91.4,
};
