// Tiempos del video `hielo`. Mandan los de public/audio/dudas/hielo/palabras.json: si la voz cambia, se corrigen los
// números de T (inicio de la palabra que dispara cada cosa) y DURACION, y nada más.
import type { Congelado } from '../../_base/motor/congelado';

export const FPS = 30;
export const DURACION = 98.933; // mezcla.wav
export const CUADROS = Math.round(DURACION * FPS);

export const T = {
  n1: 0.17,
  finN1: 2.94,
  n2: 4.37,
  hunde: 4.59, // "hunde"
  sale: 6.05, // "sale"
  fondo: 9.69, // "fondo"
  pausa: 10.97, // "Pausa" (congelado, hito 10.967)
  finN3: 13.38,
  n4: 14.77,
  burbujitas: 15.55,
  transparente: 17.01,
  igual: 19.03,
  n5: 19.98,
  kilo: 24.41,
  gramos: 27.22,
  n6: 28.37,
  orejas: 33.29,
  revueltos: 35.91,
  apretados: 37.87,
  n7: 39.0,
  vecinos: 41.36,
  manitas: 43.84,
  n8: 45.0,
  anillos: 46.18,
  hueco: 47.58,
  caben: 49.14,
  n9: 50.78,
  crece: 52.99,
  nueve: 54.61,
  espacio: 56.97,
  flota: 58.45,
  n10: 59.42,
  encoge: 62.28,
  hunde10: 64.44,
  n11: 66.52,
  tapa: 70.38,
  cuatroGrados: 72.32, // sello en "grados" (hito S5)
  peces: 73.2,
  n12: 75.15,
  borde: 77.47,
  derrite: 79.19, // raya punteada (hito)
  gota: 81.37,
  apartado: 82.93,
  finN12: 83.53,
  n13: 91.18,
  n14: 93.78,
};

/** el "?" del remolino y la pregunta */
export const DUDA = 3.4; // boing del remolino (hito)
export const PREGUNTA = { entra: 3.8, sale: T.pausa };
/** el mundo vuelve a correr */
export const DESCONGELA = 84.415; // hito descongelado
export const CONGELADO: Congelado[] = [{ desde: T.pausa, hasta: DESCONGELA, entra: 0.3, sale: 0.3 }];

/** el mantel se vuelve pizarrón y baja al pasto */
export const MANTEL = {
  voltea: 12.9, // cascada de fichas (hito)
  ola: 0.8, // lo que tarda la ola en cubrir el mantel
  enrolla: 13.7, // fuup: resbala (se enrolla sobre la madera)
  cae: 13.95, // el rollo cae al pasto
  desenrolla: 14.2, // flap en el pasto
  listo: 15.0,
  // regreso (al descongelar)
  regresa: DESCONGELA - 1.4,
  regresaListo: DESCONGELA + 0.3,
};

/** remate: en el mundo que ya corre */
export const REMATE = {
  idea: DESCONGELA + 0.05,
  saca: DESCONGELA + 0.1, // saca el hielo grande de la hielera
  suelta: 85.715, // plop del hielo grande (hito)
  jarra: 86.0, // toma la jarra
  sirve: 86.3, // chorro de la jarra (hito)
  lleno: 87.62, // tip de la última gota (hito 87.665)
  rapida: 87.815, // cámara rápida (hito)
  normal: 90.815, // festejo (hito)
  toca: 91.35, // toca el vaso: tibio
  saca2: 91.75, // otro hielo
  plop: 93.215, // plop del derrame (hito)
  derrite: 94.215, // el "!" se derrite (hito)
  mira: 94.9, // mira sus tenis
  alivio: 95.8, // "aaah" (hito)
  chapotea: 96.3, // chapoteo (hito)
  remolino: 96.615, // el remolino regresa (hito)
};
