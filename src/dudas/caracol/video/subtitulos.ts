// Altura de los subtítulos por tramo [segundo, 0–1 del alto]: debajo de la cara de Tilo y fuera de lo que se explica
// (y del caracol junto a su cabeza). En el remate, sobre la duela, no sobre el arroz.
import { DESCONGELA, R, T } from './tiempos';

export const ALTURAS: Array<[number, number]> = [
  [0, 0.78],
  [T.n3, 0.8],
  [T.n4, 0.8],
  [T.n6, 0.8],
  [T.n7, 0.8],
  [T.n9, 0.82],
  [T.n11, 0.86],
  [T.n12, 0.8],
  [T.n13, 0.82],
  [T.n14, 0.82],
  [DESCONGELA, 0.8],
  [R.mece, 0.82],
];
