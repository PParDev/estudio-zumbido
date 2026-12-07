// Tiempos de `luna`, copiados de public/audio/dudas/luna/palabras.json (voz plancton, 2026-12-05; puestos al día con la versión final de 94.17 s, con N8 completa) y de los efectos
// que pone scripts/dudas/sonido-luna.cjs (pelotazos, toc, nuca: relativos al descongelado). Si la voz cambia, se
// corrigen estos números y nada más.
import type { Congelado } from '../../_base/motor/congelado';

export const FPS = 30;
/** la de mezcla.wav */
export const DURACION = 94.17;
export const CUADROS = Math.round(DURACION * FPS);

export const T = {
  // N1 "Tilo avienta la pelota para arriba… y siempre regresa." (fup / pof del sonido)
  n1: 0.27,
  atrapa1: 1.27,
  lanza2: 1.57,
  atrapa2: 2.57,
  mira: 2.8,
  duda: 3.69,
  pregunta: 4.09,
  // N2 "Pero la Luna lleva toda la tarde ahí, colgada de nada. ¿Quién la sostiene?"
  n2: 4.49,
  /** suelta la pelota (rebote del sonido) */
  colgada: 5.4,
  quien: 6.9,
  eh: 8.08,
  // N3 "Alto ahí, pelota. Y que el patio se haga chiquito."
  alto: 9.55,
  chiquito: 12.3,
  // N4 "Primero, un mito: que allá arriba no hay gravedad. Sí hay: más débil, pero la Tierra jala a la Luna…"
  n4: 17.08,
  gravedad: 19.46,
  siHay: 20.57,
  jala: 22.46,
  // N5 "Nomás que está lejísimos: a unos trescientos ochenta y cuatro mil kilómetros. Caben treinta Tierras en fila."
  n5: 24.81,
  kilometros: 27.95,
  fila: 30.15,
  toc1: 30.72,
  toc2: 31.12,
  sopla: 31.42,
  // N6 "Entonces, ¿por qué no se viene para acá? Hace siglos, un científico se imaginó esto."
  n6: 32.17,
  esto: 37.79,
  // N7 "Una montaña altísima, y algo que sale disparado de lado. Despacito, cae cerca. Más fuerte, más lejos."
  n7: 38.5,
  despacito: 42.3,
  fuerte: 44.48,
  // N8 "Y a casi ocho kilómetros por segundo, … cae y cae… pero el suelo se curva igual de rápido."
  n8: 46.19,
  ocho: 46.67,
  vuelve: 52.73,
  // N9 "Eso es la Luna: sí se está cayendo, todo el tiempo… pero va tan rápido de lado que nunca le atina a la Tierra."
  n9: 55.23,
  cayendo: 57.11,
  deLado: 59.85,
  atina: 60.87,
  // N10 "Va a un kilómetro por segundo. Y en cada segundo cae poquito más de un milímetro: …"
  n10: 63.39,
  kmSeg: 63.87,
  milimetro: 67.79,
  // N11 "Así da la vuelta completa en unas veintisiete noches."
  n11: 70.59,
  noches: 72.53,
  // N12 "Y cada año se aleja casi cuatro centímetros… más o menos lo que crece una uña."
  n12: 73.67,
  centimetros: 75.39,
  una: 77.77,
  // descongelado y remate (sin voz; efectos del sonido a partir del descongelado)
  descongela: 78.81,
  cae: 80.61,
  empujon: 81.81,
  agacha1: 83.21,
  agacha2: 84.01,
  agacha3: 84.61,
  toc: 85.21,
  desenrolla: 85.51,
  sacude: 86.01,
  nuca: 87.21,
  // N13 "La Luna: más de cuatro mil millones de años sin atinarle. La pelota: cuatro vueltas."
  n13: 88.18,
  fin: 93.19,
};

/** la pelota sube 0.55 s antes del "Alto" (fup del sonido) y baja 0.55 s después del descongelado, a las manos */
export const SUBE3 = 0.55;
export const CONGELADO: Congelado[] = [{ desde: T.alto, hasta: T.cae - SUBE3, entra: 0.3, sale: 0.3 }];

/** el mundo se encoge (crecer: el "fiuuu" del sonido) y vuelve (descongelado) */
export const CRECE: [number, number] = [T.chiquito, T.chiquito + 3.4];
export const ATERRIZA = 16.18;
export const REGRESA: [number, number] = [T.descongela + 0.3, T.cae - SUBE3 - 0.05];
