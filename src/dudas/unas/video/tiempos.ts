// Tiempos del video `unas`. Los momentos de la voz (T) salen de public/audio/dudas/unas/palabras.json y hitos.json;
// (alineados el 2026-12-08 con la voz de 94.9 s). Si la voz cambia, se corrigen estos números y nada más.
import type { Congelado } from '../../_base/motor/congelado';
import { FPS } from '../../_base/Video';

export const T = {
  n1: 0.37,
  n2: 2.37,
  pregunta: 3,
  duda: 3.5,
  n3: 5.37,
  relampago: 6.6,
  manos: 7.6,
  n4: 11.67,
  mecedora: 12.6,
  trampilla: 15.4,
  congela: 16,
  salta: 16.55,
  hunde: 17.15,
  corte1: 17.75,
  abajo: 19.6,
  n5: 19.97,
  raiz: 22.11,
  n6: 25.3,
  empuja: 27.32,
  mueren: 31.12,
  toca: 32,
  n7: 33.77,
  cm: 37.47,
  n8: 38.88,
  mm: 42.98,
  n9: 45.17,
  seis: 48.05,
  n10: 50.77,
  oxigeno: 53.31,
  n11: 55.97,
  interruptor: 55.7,
  paran: 60.15,
  n12: 61.77,
  no: 63.89,
  n13: 67.47,
  encoge: 69.45,
  entiende: 71.59,
  n14: 74.27,
  pasa: 76.19,
  n15: 77.97,
  ultima: 80.3,
  sube: 81,
  descongela: 82.3,
  corte2: 82.6,
  n16: 82.97,
  cierra: 83.5,
  remate: 85.6,
  garra: 87.1,
  risa: 89.1,
  conejo: 89.6,
  foco: 90.5,
  cadena: 91.9,
  barbilla: 92.3,
  fin: 94.9,
};

export const DURACION = 94.9;
export const CUADROS = Math.round(DURACION * FPS);

export const CONGELADO: Congelado[] = [{ desde: T.congela, hasta: T.descongela, entra: 0.3, sale: 0.3 }];

/** el sótano de gis está a la vista (y el desván no) entre los dos cortes */
export const enSotano = (t: number) => t >= T.corte1 && t < T.corte2;
