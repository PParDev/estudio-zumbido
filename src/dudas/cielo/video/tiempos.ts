// Tiempos de "cielo". Mandan los de public/audio/dudas/cielo/palabras.json: aquí se copian los inicios de las
// palabras que disparan algo. Si la voz cambia, se corrigen estos números y nada más.
import type { Congelado } from '../../_base/motor/congelado';

export const FPS = 30;

/** Momentos de la voz (inicio de la palabra, en segundos del video). */
export const T = {
  n1: 0.17,
  azul: 3, // "…se le acaba el azul": se desmorona el gis
  mm: 3.35, // T1, remolino en ?
  pregunta: 3.75,
  n2: 4.57,
  hm: 8.3,
  n3: 9.17, // "Quieto": congelado
  n4: 11.56,
  noHayMar: 15.03,
  n5: 16.8,
  prisma: 21.36,
  n6: 23.33,
  setecientos: 25.79,
  cuatrocientos: 28.45,
  millonesimas: 29.55,
  n7: 31.44,
  largas: 35,
  cortas: 36.96,
  n8: 39.27,
  diez: 40.91,
  mires: 43.07,
  n9: 45.49,
  negro: 47.59,
  barrido: 46.5, // lo negro ya barrido, antes de "negro" (se lee mientras suena N9)
  oh: 48.7,
  n10: 49.54,
  violeta10: 51.32, // "…es la violeta"
  entonces: 55.56,
  n11: 57.15,
  n12: 60.69,
  cien: 63.85,
  n13: 67.77,
  igual: 71.23, // "…ven violeta con azul igual que…"
  n14: 73.17,
  caso: 78.07,
  aaah: 80.4,
  n15: 90.43,
  nube: 93.73, // "…y con nube nueva"
};

/** Duración: la de mezcla.wav (se corrige al llegar la voz final). */
export const DURACION = 95.92;
export const CUADROS = Math.round(DURACION * FPS);

/** Descongelado y remate (sin voz hasta N15): se cuentan desde el sello de la respuesta. */
export const D = 81.86;
export const R = {
  descongela: D,
  pinta: D + 1.2, // toma el morado y pinta todo el cielo
  pintaFin: D + 3.7,
  admira: D + 3.8,
  acuesta: D + 4.6, // se acuesta boca arriba
  angel: D + 5.05,
  levanta: D + 6.25,
  silueta: D + 6.75, // ya de pie: se ve su silueta gris
  hinca: D + 6.95,
  crac: 89.26, // el morado también se desmorona
  blanco: 90.0, // toma el blanco
  rellena: 90.4,
  rellenaFin: T.nube - 0.3,
  rie: 93.4,
};

export const CONGELADO: Congelado[] = [{ desde: T.n3, hasta: D, entra: 0.3, sale: 0.5 }];
