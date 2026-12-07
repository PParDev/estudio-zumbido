// Tiempos del video `hielo`. Mandan los de public/audio/dudas/hielo/palabras.json: si la voz cambia, se corrigen los
// números de T (inicio de la palabra que dispara cada cosa) y DURACION, y nada más.
import type { Congelado } from '../../_base/motor/congelado';

export const FPS = 30;
export const DURACION = 95.0;
export const CUADROS = Math.round(DURACION * FPS);

export const T = {
  n1: 0.2,
  finN1: 2.6,
  n2: 4.4,
  hunde: 4.9, // "hunde"
  sale: 5.9, // "sale"
  fondo: 9.6, // "fondo"
  pausa: 11.0, // "Pausa" (congelado)
  finN3: 12.8,
  n4: 14.8,
  burbujitas: 15.6,
  transparente: 17.0,
  igual: 18.9,
  n5: 19.6,
  kilo: 23.6,
  gramos: 27.4,
  n6: 28.4,
  orejas: 31.6,
  revueltos: 33.0,
  apretados: 35.4,
  n7: 36.4,
  vecinos: 38.6,
  manitas: 41.4,
  n8: 42.2,
  anillos: 43.6,
  hueco: 45.0,
  caben: 46.8,
  n9: 48.4,
  crece: 50.4,
  nueve: 51.8,
  espacio: 53.8,
  flota: 54.8,
  n10: 57.0,
  encoge: 60.2,
  hunde10: 61.8,
  n11: 63.8,
  tapa: 66.8,
  cuatroGrados: 69.0,
  peces: 70.4,
  n12: 72.6,
  borde: 75.0,
  derrite: 76.4,
  gota: 78.2,
  apartado: 79.6,
  finN12: 80.8,
  n13: 88.0,
  n14: 90.6,
};

/** el "?" del remolino y la pregunta */
export const DUDA = T.finN1 + 0.8;
export const PREGUNTA = { entra: DUDA + 0.4, sale: T.pausa };
/** el mundo vuelve a correr */
export const DESCONGELA = T.finN12 + 0.4;
export const CONGELADO: Congelado[] = [{ desde: T.pausa, hasta: DESCONGELA, entra: 0.3, sale: 0.3 }];

/** el mantel se vuelve pizarrón y baja al pasto */
export const MANTEL = {
  voltea: T.pausa + 2.3, // Tilo voltea el primer cuadrito
  ola: 0.9, // lo que tarda la ola en cubrir el mantel
  enrolla: T.pausa + 3.3, // empieza a resbalar (se enrolla sobre la madera)
  cae: T.pausa + 3.8, // el rollo cae al pasto
  desenrolla: T.pausa + 4.3, // se desenrolla sobre el pasto
  listo: T.pausa + 5.2,
  // regreso (al descongelar)
  regresa: DESCONGELA - 1.4,
  regresaListo: DESCONGELA + 0.3,
};

/** remate: en el mundo que ya corre */
export const REMATE = {
  idea: DESCONGELA + 0.6,
  saca: DESCONGELA + 1.0, // saca el hielo grande de la hielera
  suelta: DESCONGELA + 1.9, // lo suelta en el vaso
  jarra: DESCONGELA + 2.3, // toma la jarra
  sirve: DESCONGELA + 2.7, // empieza a servir
  lleno: DESCONGELA + 3.6, // al borde
  rapida: DESCONGELA + 3.9, // empieza la cámara rápida
  normal: T.n13 - 0.4, // vuelve la velocidad normal (festejo)
  toca: T.n13 + 1.1, // toca el vaso: tibio
  saca2: T.n13 + 1.6, // otro hielo
  plop: T.n14 - 0.6, // lo suelta: se derrama
  derrite: T.n14 + 0.4, // el "!" se cae
  mira: T.n14 + 1.6, // mira sus tenis
  alivio: T.n14 + 2.0,
  chapotea: T.n14 + 2.6,
};
