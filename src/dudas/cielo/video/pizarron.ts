// Gis de "cielo": letras mayúsculas propias (el gis de la base solo trae C A L O R en mayúsculas), la ola de mar
// tachada, el triángulo, el sol de la ventana negra, el ojo grande, el igual y la medida de los listones.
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
  L: {
    ancho: 0.52,
    trazos: [
      [
        [0.07, 1],
        [0.07, 0],
        [0.5, 0],
      ],
    ],
  },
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
  N: {
    ancho: 0.62,
    trazos: [
      [
        [0.07, 0],
        [0.07, 1],
        [0.55, 0],
        [0.55, 1],
      ],
    ],
  },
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
  '+': {
    ancho: 0.6,
    trazos: [
      [
        [0.06, 0.48],
        [0.54, 0.48],
      ],
      [
        [0.3, 0.24],
        [0.3, 0.72],
      ],
    ],
  },
  ' ': { ancho: 0.3, trazos: [] },
};

/** Letras mayúsculas de gis (S O L J U N A +), centradas en `centro`, de alto `alto`. */
export const mayusculas = (texto: string, centro: V3, alto: number, derecha: V3 = [1, 0, 0], arriba: V3 = [0, 1, 0]): V3[][] => {
  const hueco = 0.12;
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

/** Un punto en el plano (u a la derecha, v arriba) alrededor de `c`. */
export const enPlano = (c: V3, u: number, v: number, derecha: V3 = [1, 0, 0], arriba: V3 = [0, 1, 0]): V3 => [
  c[0] + derecha[0] * u + arriba[0] * v,
  c[1] + derecha[1] * u + arriba[1] * v,
  c[2] + derecha[2] * u + arriba[2] * v,
];

/** Ola de mar (tres crestas) con una flecha hacia el cielo. */
export const olaConFlecha = (c: V3, ancho: number): V3[][] => {
  const ola: V3[] = Array.from({ length: 61 }, (_, i) => {
    const u = i / 60;
    const x = (u - 0.5) * ancho;
    const y = Math.sin(u * Math.PI * 6) * ancho * 0.07 + (Math.sin(u * Math.PI * 6) > 0 ? Math.sin(u * Math.PI * 6) * ancho * 0.03 : 0);
    return enPlano(c, x, y);
  });
  const ola2: V3[] = Array.from({ length: 61 }, (_, i) => {
    const u = i / 60;
    return enPlano(c, (u - 0.5) * ancho * 0.8, -ancho * 0.18 + Math.sin(u * Math.PI * 5 + 1) * ancho * 0.04);
  });
  const a = enPlano(c, 0, ancho * 0.15);
  const b = enPlano(c, 0, ancho * 0.75);
  const p = ancho * 0.12;
  return [ola, ola2, [a, b], [enPlano(c, -p, ancho * 0.75 - p), b, enPlano(c, p, ancho * 0.75 - p)]];
};

/** Tache: dos rayas en equis sobre un rectángulo. */
export const tache = (c: V3, w: number, h: number): V3[][] => [
  [enPlano(c, -w / 2, h / 2), enPlano(c, w / 2, -h / 2)],
  [enPlano(c, w / 2, h / 2), enPlano(c, -w / 2, -h / 2)],
];

/** Sol de gis: circulito con rayos. */
export const solGis = (c: V3, r: number): V3[][] => {
  const circ: V3[] = Array.from({ length: 33 }, (_, i) => enPlano(c, Math.cos((i / 32) * Math.PI * 2) * r, Math.sin((i / 32) * Math.PI * 2) * r));
  const rayos: V3[][] = Array.from({ length: 8 }, (_, k) => {
    const a = (k / 8) * Math.PI * 2 + 0.2;
    return [enPlano(c, Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.4), enPlano(c, Math.cos(a) * r * 1.9, Math.sin(a) * r * 1.9)];
  });
  return [circ, ...rayos];
};

/** Ojo grande de gis: contorno de almendra, iris y pupila (un círculo chico relleno de rayitas). */
export const ojoGis = (c: V3, ancho: number, derecha: V3 = [1, 0, 0], arriba: V3 = [0, 1, 0]): V3[][] => {
  const h = ancho * 0.32;
  const sup: V3[] = Array.from({ length: 25 }, (_, i) => {
    const u = i / 24;
    return enPlano(c, (u - 0.5) * ancho, Math.sin(u * Math.PI) * h, derecha, arriba);
  });
  const inf: V3[] = Array.from({ length: 25 }, (_, i) => {
    const u = i / 24;
    return enPlano(c, (u - 0.5) * ancho, -Math.sin(u * Math.PI) * h * 0.85, derecha, arriba);
  });
  const ri = h * 0.8;
  const iris: V3[] = Array.from({ length: 29 }, (_, i) => enPlano(c, Math.cos((i / 28) * Math.PI * 2) * ri, Math.sin((i / 28) * Math.PI * 2) * ri, derecha, arriba));
  const rp = ri * 0.42;
  const pupila: V3[] = [];
  for (let k = 0; k < 5; k++) {
    const rr = rp * (1 - k / 5);
    for (let i = 0; i <= 16; i++) pupila.push(enPlano(c, Math.cos((i / 16) * Math.PI * 2) * rr, Math.sin((i / 16) * Math.PI * 2) * rr, derecha, arriba));
  }
  return [sup, inf, iris, pupila];
};

/** Signo igual de dos rayas. */
export const igual = (c: V3, w: number, derecha: V3 = [1, 0, 0], arriba: V3 = [0, 1, 0]): V3[][] => [
  [enPlano(c, -w / 2, w * 0.22, derecha, arriba), enPlano(c, w / 2, w * 0.22, derecha, arriba)],
  [enPlano(c, -w / 2, -w * 0.22, derecha, arriba), enPlano(c, w / 2, -w * 0.22, derecha, arriba)],
];

/** Contorno de un cuadrado (para los cuadritos de color). */
export const cuadro = (c: V3, l: number, derecha: V3 = [1, 0, 0], arriba: V3 = [0, 1, 0]): V3[][] => [
  [
    enPlano(c, -l / 2, -l / 2, derecha, arriba),
    enPlano(c, l / 2, -l / 2, derecha, arriba),
    enPlano(c, l / 2, l / 2, derecha, arriba),
    enPlano(c, -l / 2, l / 2, derecha, arriba),
    enPlano(c, -l / 2, -l / 2, derecha, arriba),
  ],
];

/** Vector "a la derecha" para que un letrero en `p` quede de frente a una cámara en `cam` (vertical). */
export const deFrente = (cam: V3, p: V3): V3 => {
  const fx = p[0] - cam[0];
  const fz = p[2] - cam[2];
  const n = Math.hypot(fx, fz) || 1;
  return [-fz / n, 0, fx / n];
};
