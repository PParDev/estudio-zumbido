// Mayúsculas de gis para "cebolla" (GAS QUE PICA, AJO). Mismo arreglo que el de "cielo" (copiado, no importado), con
// las letras que faltaban: G Q E P I C X. La E lleva el palo vertical completo y tres brazos de largo distinto, para
// que no se lea como Ξ.
import type { V3 } from '../../_base/motor/curvas';

type Glifo = { ancho: number; trazos: Array<Array<[number, number]>> };
const arco = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 16): Array<[number, number]> =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });

const MAYUS: Record<string, Glifo> = {
  S: {
    ancho: 0.56,
    trazos: [
      [
        [0.5, 0.84],
        [0.4, 0.96],
        [0.24, 0.99],
        [0.1, 0.92],
        [0.06, 0.76],
        [0.14, 0.62],
        [0.3, 0.54],
        [0.44, 0.45],
        [0.52, 0.3],
        [0.48, 0.1],
        [0.33, 0.01],
        [0.16, 0.02],
        [0.04, 0.14],
      ],
    ],
  },
  O: { ancho: 0.74, trazos: [arco(0.37, 0.5, 0.33, 0.5, 95, 455, 30)] },
  J: {
    ancho: 0.56,
    trazos: [
      [
        [0.14, 1],
        [0.52, 1],
      ],
      [[0.38, 1], [0.38, 0.28], ...arco(0.21, 0.28, 0.17, 0.27, 0, -170, 10)],
    ],
  },
  U: { ancho: 0.62, trazos: [[[0.07, 1], ...arco(0.31, 0.3, 0.24, 0.3, 180, 360, 14), [0.55, 1]]] },
  A: {
    ancho: 0.64,
    trazos: [
      [
        [0.03, 0],
        [0.32, 1],
        [0.61, 0],
      ],
      [
        [0.14, 0.36],
        [0.5, 0.36],
      ],
    ],
  },
  G: {
    ancho: 0.7,
    trazos: [
      [
        ...arco(0.37, 0.5, 0.32, 0.5, 40, 330, 26),
        [0.66, 0.42],
        [0.4, 0.42],
      ],
    ],
  },
  Q: {
    ancho: 0.76,
    trazos: [
      arco(0.37, 0.52, 0.33, 0.48, 95, 455, 30),
      [
        [0.46, 0.2],
        [0.74, -0.06],
      ],
    ],
  },
  // E: un solo trazo en forma de C cuadrada (palo continuo) y el brazo de en medio más corto
  E: {
    ancho: 0.54,
    trazos: [
      [
        [0.5, 1],
        [0.07, 1],
        [0.07, 0],
        [0.5, 0],
      ],
      [
        [0.07, 0.52],
        [0.4, 0.52],
      ],
      // el palo otra vez, para que nunca se lea como Ξ
      [
        [0.09, 0.02],
        [0.09, 0.98],
      ],
    ],
  },
  P: {
    ancho: 0.58,
    trazos: [[[0.08, 0], [0.08, 1], [0.32, 1], ...arco(0.32, 0.76, 0.22, 0.24, 90, -90, 12), [0.08, 0.52]]],
  },
  I: {
    ancho: 0.36,
    trazos: [
      [
        [0.18, 0],
        [0.18, 1],
      ],
      [
        [0.04, 1],
        [0.32, 1],
      ],
      [
        [0.04, 0],
        [0.32, 0],
      ],
    ],
  },
  C: { ancho: 0.66, trazos: [arco(0.37, 0.5, 0.32, 0.5, 45, 315, 24)] },
  X: {
    ancho: 0.6,
    trazos: [
      [
        [0.04, 0],
        [0.56, 1],
      ],
      [
        [0.04, 1],
        [0.56, 0],
      ],
    ],
  },
  N: { ancho: 0.62, trazos: [[[0.07, 0], [0.07, 1], [0.55, 0], [0.55, 1]]] },
  Z: { ancho: 0.58, trazos: [[[0.06, 1], [0.52, 1], [0.06, 0], [0.54, 0]]] },
  M: { ancho: 0.78, trazos: [[[0.06, 0], [0.08, 1], [0.39, 0.38], [0.7, 1], [0.72, 0]]] },
  ' ': { ancho: 0.3, trazos: [] },
};

/** Letras mayúsculas de gis centradas en `centro`, de alto `alto`, en el plano de `derecha` y `arriba`. */
export const mayusculas = (texto: string, centro: V3, alto: number, derecha: V3 = [1, 0, 0], arriba: V3 = [0, 1, 0]): V3[][] => {
  const hueco = 0.14;
  const glifos = [...texto].map((c) => MAYUS[c] ?? MAYUS[' ']);
  const total = glifos.reduce((s, g) => s + g.ancho, 0) + hueco * (glifos.length - 1);
  const out: V3[][] = [];
  let x = -total / 2;
  glifos.forEach((g) => {
    g.trazos.forEach((tr) =>
      out.push(
        tr.map(([u, v]) => {
          const a = (x + u) * alto;
          const b = (v - 0.5) * alto;
          return [centro[0] + derecha[0] * a + arriba[0] * b, centro[1] + derecha[1] * a + arriba[1] * b, centro[2] + derecha[2] * a + arriba[2] * b];
        }),
      ),
    );
    x += g.ancho + hueco;
  });
  return out;
};
