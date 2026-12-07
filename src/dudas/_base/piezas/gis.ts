// Formas de gis que ya salieron en un video (ver CATALOGO.md): listas de trazos para `pieza()` del pizarrón.
import type { V3 } from '../motor/curvas';

// ── de nube ─────────────────────────────────────────────────────────────────────────────────────────────────────
/** Silueta de elefante de lado (mira a la derecha), base en (0, 0), alto 1. */
export const ELEFANTE: Array<Array<[number, number]>> = [
  [
    [0.2, 0],
    [0.2, 0.33],
    [0.06, 0.4],
    [0.0, 0.6],
    [0.12, 0.8],
    [0.42, 0.9],
    [0.7, 0.92],
    [0.86, 1.0],
    [1.02, 0.94],
    [1.1, 0.78],
    [1.14, 0.52],
    [1.18, 0.3],
    [1.26, 0.2],
    [1.2, 0.14],
    [1.1, 0.24],
    [1.04, 0.46],
    [0.94, 0.5],
    [0.92, 0],
    [0.76, 0],
    [0.74, 0.3],
    [0.42, 0.3],
    [0.38, 0],
    [0.2, 0],
  ],
  // oreja
  [
    [0.74, 0.86],
    [0.66, 0.66],
    [0.72, 0.5],
    [0.86, 0.56],
    [0.9, 0.78],
  ],
  // cola
  [
    [0.02, 0.58],
    [-0.08, 0.38],
  ],
];
/** Elefante de gis de `alto` m, base en (0, 0, 0) del plano XY, centrado en x; `voltea` lo hace mirar a la izquierda. */
export const elefante = (alto: number, voltea = false): V3[][] =>
  ELEFANTE.map((l) => l.map(([x, y]) => [((voltea ? 1.2 - x : x) - 0.6) * alto, y * alto, 0] as V3));
