// Línea de tiempo de "La nube que pesa" (canales/dudas/videos/nube/guion.md). Todo en segundos del video, ajustado a
// la voz (public/audio/dudas/nube/palabras.json manda: la animación se ajusta a la voz, no al revés). Alineado el
// 2026-12-03 con palabras.json; el descongelado y el remate siguen los efectos de scripts/dudas/sonido-nube.cjs.

export const FPS = 30;
export const DURACION = 62.0;
export const CUADROS = Math.round(DURACION * FPS);

/** Momentos de la voz (inicio de la palabra que dispara cada cosa). */
export const T = {
  // N1 "Una nube tan esponjosa... ¿cuánto pesará?"
  n1: 0.367,
  pesara: 2.567,
  // N2 "¿Nada? ¿Lo que pesa una almohada?"
  n2: 3.471,
  almohada: 5.091,
  // N3 "Congelemos el cielo. ... mide como un kilómetro por lado."
  congelemos: 7.002,
  chiquitas: 9.702,
  kilometro: 11.742,
  // N4 "Por dentro es casi puro aire. El agua va en gotitas ... medio gramo: unas diez gotas."
  n4: 13.115,
  gotitas: 15.475,
  medioGramo: 17.915,
  diezGotas: 19.215,
  // N5 "Pero en esta nube caben mil millones ... ¡y salen unas quinientas toneladas! Como cien elefantes."
  n5: 20.271,
  milMillones: 21.391,
  sumalos: 23.351,
  toneladas: 25.351,
  elefantes: 26.871,
  // N6 "¿Y cómo no se cae? Sí se cae, pero muy despacito: cada gotita baja apenas unos treinta metros en una hora."
  n6: 27.908,
  despacito: 30.608,
  treinta: 33.468,
  unaHora: 34.788,
  // N7 "Y desde abajo sube aire tibio que la empuja más rápido de lo que ella baja."
  n7: 35.396,
  empuja: 37.436,
  // N8 "Además, el aire de ese mismo cubo pesa como dos mil veces más que el agua."
  n8: 39.742,
  dosMil: 42.482,
  // N9 "Así que sí: una nube pesa como cien elefantes. Solo que en gotitas, y el aire las carga."
  n9: 44.459,
  cienElefantes: 46.719,
  carga: 49.859,
  // fin del congelado y remate
  descongela: 51.5,
  n10: 52.401,
  n11: 59.556,
};

export const CONGELADO = { desde: T.congelemos, hasta: T.descongela, entra: 0.3, sale: 0.25 };

export const PREGUNTA = { entra: 1.5, sale: T.congelemos };

/** Remate (efectos de sonido-nube.cjs): tb = fin de N10 + 0.35 pone la báscula; se sube, la aguja marca 0, baja la
 * nubecita, llueve hasta 1.25 s antes de N11 (la aguja sube con tics), se sacude y al final el remolino se hace ?. */
const TB = 53.561 + 0.35;
export const R = {
  pone: TB,
  sube: TB + 0.55,
  aguja0: TB + 0.9,
  bajaNube: TB + 2.3,
  llueve: TB + 2.8,
  agujaSube: TB + 3.3,
  escampa: T.n11 - 1.25,
  sacude: T.n11 - 1.45,
  duda: 61.095 - 0.35,
  fin: DURACION,
};
