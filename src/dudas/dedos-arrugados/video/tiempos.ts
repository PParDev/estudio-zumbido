// Tiempos de "Los dedos de pasita". Mandan los de public/audio/dudas/dedos-arrugados/palabras.json (voz del
// 2026-12-05, 94.12 s): aquí se copia el inicio de las palabras que disparan algo. Los momentos sin narrador (el
// "bloop", el descongelado y el remate) siguen los efectos de scripts/dudas/sonido-dedos-arrugados.cjs, que se
// cuelgan del fin de N1, N3, N12 y del inicio de N13. Si la voz cambia, se corrigen estos números.
import type { Congelado } from '../../_base/motor/congelado';

export const FPS = 30;

// palabras.json
const P = {
  n1: 0.27,
  finN1: 4.03,
  n2: 4.8,
  cachetes: 7.1,
  lisitos: 7.94,
  n3: 10.93,
  quieta: 12.19,
  cerquita: 14.19,
  finN3: 14.72,
  n4: 17.49,
  poros: 21.57,
  n5: 23.83,
  hincha: 24.67,
  esponja: 25.55,
  alcanza: 27.05,
  n6: 28.02,
  nervio: 32.15,
  dedo2: 34.24,
  arrugaba: 34.88,
  n7: 37.09,
  sola: 38.65,
  cuerpo: 39.93,
  nadie: 42.77,
  n8: 43.68,
  poros8: 46.3,
  sal: 47.5,
  nervios: 48.72,
  n9: 50.28,
  aprietan: 52.96,
  desinfla: 54.18,
  doblar: 58.08,
  n10: 58.99,
  finReb: 60.3, // la toma de la rebanada y el sello NERVIOS se quedan hasta aquí (después de "doblar" la voz sigue de inmediato)
  palmas: 59.91,
  plantas: 60.43,
  tibia: 63.31,
  minutos: 64.89,
  n11: 65.92,
  llantas: 67.54,
  dosMil13: 69.22,
  canicas: 72.83,
  doce: 73.87,
  n12: 76.01,
  equipo: 77.85,
  cuarenta: 78.92,
  diferencia: 80.7,
  discute: 82.34,
  finN12: 82.85,
  n13: 89.82,
};

export const T = {
  ...P,
  hmm: P.finN1 + 0.1, // T2 "¿mm?"
  mm: P.finN1 + 0.8, // remolino en ? (boing)
  pregunta: P.n1 + 3.5, // golpecito de la pregunta
  pica1: P.cachetes - 0.6,
  pica2: P.cachetes - 0.1,
  eh: P.lisitos + 0.5,
  toca: P.finN3 + 0.35, // bloop
  baja: P.finN3 + 0.85,
  aterriza: P.finN3 + 2.05, // revienta (plip)
  uy: P.finN3 + 2.2,
  mandon: P.sola + 0.45,
  aviso: P.nervios - 0.1,
  descongela: P.finN12 + 0.7,
  risita: P.n13 - 5.2,
  aprieta: P.n13 - 4.5, // jabón disparado
  pesca: P.n13 - 2.55, // pop del tapón
  desague: P.n13 - 2.1,
  cabeza: P.n13 - 0.75, // jabón en la cabeza
  brrr: P.n13 - 0.4,
};

/** duración de mezcla.wav (s) */
export const DURACION = 94.12;
export const CUADROS = Math.round(DURACION * FPS);

export const CONGELADO: Congelado[] = [{ desde: T.quieta, hasta: T.descongela, entra: 0.3, sale: 0.6 }];
