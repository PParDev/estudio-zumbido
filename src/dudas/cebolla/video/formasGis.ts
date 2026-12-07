// Formas de gis de "cebolla": todas en el plano xy local (z = 0), centradas en el origen; el video las pone con un
// grupo padre (en la cortina o en el aire del puesto) y las mueve con él.
import type { V3 } from '../../_base/motor/curvas';

type P2 = [number, number];
const en = (pts: P2[], dx = 0, dy = 0, s = 1): V3[] => pts.map(([x, y]) => [dx + x * s, dy + y * s, 0]);
const arco = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 24): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
const PI = Math.PI;

export const circuloXY = (cx: number, cy: number, r: number, n = 36): V3[] => en(arco(cx, cy, r, r, 0.3, 0.3 + 2 * PI, n));

/** Caja de alambre (w × h × d) con la base en y = 0. */
export const cajaGis = (w: number, h: number, d: number): V3[][] => {
  const x = w / 2;
  const z = d / 2;
  const v = (sx: number, y: number, sz: number): V3 => [sx * x, y, sz * z];
  return [
    [v(-1, 0, 1), v(1, 0, 1), v(1, h, 1), v(-1, h, 1), v(-1, 0, 1)],
    [v(-1, 0, -1), v(1, 0, -1), v(1, h, -1), v(-1, h, -1), v(-1, 0, -1)],
    [v(-1, 0, 1), v(-1, 0, -1)],
    [v(1, 0, 1), v(1, 0, -1)],
    [v(1, h, 1), v(1, h, -1)],
    [v(-1, h, 1), v(-1, h, -1)],
  ];
};

/** Tablitas del huacal: dos rayas por lado al frente. */
export const tablitasGis = (w: number, h: number, d: number): V3[][] => [
  [
    [-w / 2, h * 0.36, d / 2],
    [w / 2, h * 0.36, d / 2],
  ],
  [
    [-w / 2, h * 0.68, d / 2],
    [w / 2, h * 0.68, d / 2],
  ],
];

/** Engrane: contorno con dientes y un círculo al centro. */
export const engrane = (r: number, dientes = 8): V3[][] => {
  const pts: P2[] = [];
  const n = dientes * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 2 * PI;
    const k = i % 4;
    const rr = k === 1 || k === 2 ? r * 1.22 : r;
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  return [en(pts), circuloXY(0, 0, r * 0.32, 18)];
};

/** Maquinita 1: engrane con su manivelita (la manivelita va aparte para girarla). */
export const manivelita = (r: number): V3[][] => [
  en([
    [0, 0],
    [r * 0.9, r * 0.5],
  ]),
  circuloXY(r * 0.9, r * 0.5, r * 0.14, 12),
];

/** Maquinita 2: resorte encima de un fuelle, con su boquita. */
export const maquina2 = (s: number): V3[][] => {
  const resorte: P2[] = [];
  for (let i = 0; i <= 8; i++) resorte.push([(i % 2 ? 0.12 : -0.12) * s, (0.32 + i * 0.05) * s]);
  const fuelle: P2[] = [];
  for (let i = 0; i <= 6; i++) fuelle.push([(i % 2 ? -0.24 : -0.17) * s, (0.32 - i * 0.05) * s]);
  const fuelle2: P2[] = fuelle.map(([x, y]) => [-x, y]);
  return [
    en(resorte),
    en([
      [-0.2 * s, 0.72 * s],
      [0.2 * s, 0.72 * s],
    ]),
    en(fuelle),
    en(fuelle2),
    en([
      [-0.17 * s, 0.32 * s],
      [0.17 * s, 0.32 * s],
    ]),
    en([
      [-0.17 * s, 0.02 * s],
      [0.17 * s, 0.02 * s],
    ]),
    // boquita a la derecha
    en([
      [0.2 * s, 0.17 * s],
      [0.36 * s, 0.2 * s],
      [0.36 * s, 0.1 * s],
      [0.22 * s, 0.12 * s],
    ]),
    // ojitos (simpática)
    circuloXY(-0.07 * s, 0.2 * s, 0.025 * s, 8),
    circuloXY(0.07 * s, 0.2 * s, 0.025 * s, 8),
  ];
};

/** Nubecita de gas: forma de gota con la orilla de nube (bultitos), de alto 2·r. */
export const nubeGota = (r: number): V3[][] => {
  // punta arriba; el cuerpo es un círculo con bultitos que va de 60° a −240° (por la derecha y por abajo)
  const pts: P2[] = [[0, r * 1.1]];
  const n = 36;
  for (let i = 0; i <= n; i++) {
    const a = (PI / 3) * (1 - (i / n) * 5);
    const bulto = 1 + 0.1 * Math.pow(Math.abs(Math.sin(i * (PI / 6))), 0.6);
    pts.push([Math.cos(a) * r * 0.72 * bulto, -r * 0.15 + Math.sin(a) * r * 0.72 * bulto]);
  }
  pts.push([0, r * 1.1]);
  return [en(pts)];
};

/** Cebolla de gis (bulbo con punta, raicitas y dos capas). */
export const cebollaGis = (s: number): V3[][] => [
  en(
    [
      [0, 0.62],
      [-0.08, 0.45],
      [-0.3, 0.32],
      [-0.4, 0.1],
      [-0.34, -0.14],
      [-0.16, -0.3],
      [0, -0.33],
      [0.16, -0.3],
      [0.34, -0.14],
      [0.4, 0.1],
      [0.3, 0.32],
      [0.08, 0.45],
      [0, 0.62],
    ],
    0,
    0,
    s,
  ),
  en(
    [
      [0, 0.52],
      [-0.16, 0.25],
      [-0.2, 0.0],
      [-0.1, -0.26],
    ],
    0,
    0,
    s,
  ),
  en(
    [
      [0, 0.52],
      [0.16, 0.25],
      [0.2, 0.0],
      [0.1, -0.26],
    ],
    0,
    0,
    s,
  ),
  en(
    [
      [-0.06, -0.33],
      [-0.1, -0.45],
    ],
    0,
    0,
    s,
  ),
  en(
    [
      [0, -0.33],
      [0, -0.47],
    ],
    0,
    0,
    s,
  ),
  en(
    [
      [0.06, -0.33],
      [0.1, -0.45],
    ],
    0,
    0,
    s,
  ),
];

/** Capa de cebolla con su cuadrícula de cajitas (vista de frente: una banda curva). Devuelve la banda y las celdas. */
export const capaCuadricula = (ancho: number, alto: number, cols = 7, filas = 3) => {
  const curva = (u: number, v: number): V3 => {
    const x = (u - 0.5) * ancho;
    const y = (v - 0.5) * alto + -0.18 * alto * (1 - Math.pow(2 * u - 1, 2)) * -1;
    return [x, y, 0];
  };
  const contorno: V3[] = [];
  for (let i = 0; i <= 20; i++) contorno.push(curva(i / 20, 0));
  for (let i = 0; i <= 20; i++) contorno.push(curva(1 - i / 20, 1));
  contorno.push(curva(0, 0));
  const lineas: V3[][] = [contorno];
  for (let c = 1; c < cols; c++) lineas.push(Array.from({ length: 6 }, (_, k) => curva(c / cols, k / 5)));
  for (let f = 1; f < filas; f++) lineas.push(Array.from({ length: 21 }, (_, k) => curva(k / 20, f / filas)));
  /** centro de la celda (c, f) */
  const celda = (c: number, f: number) => curva((c + 0.5) / cols, (f + 0.5) / filas);
  return { lineas, celda, w: ancho / cols, h: alto / filas };
};

/** Ajo de gis. */
export const ajoGis = (s: number): V3[][] => [
  en(
    [
      [0, 0.5],
      [-0.06, 0.32],
      [-0.3, 0.18],
      [-0.36, -0.04],
      [-0.24, -0.24],
      [0, -0.3],
      [0.24, -0.24],
      [0.36, -0.04],
      [0.3, 0.18],
      [0.06, 0.32],
      [0, 0.5],
    ],
    0,
    0,
    s,
  ),
  en(arco(-0.12, -0.02, 0.1, 0.24, PI * 0.5, PI * 1.45, 10), 0, 0, s),
  en(arco(0.12, -0.02, 0.1, 0.24, PI * 0.5, -PI * 0.45, 10), 0, 0, s),
];

/** Conejito de perfil (mira a la derecha): cuerpo, cabeza, orejas, ojo, colita. */
export const conejo = (s: number): V3[][] => [
  en(arco(0, 0.18, 0.26, 0.18, 0, 2 * PI, 30), 0, 0, s),
  en(arco(0.27, 0.36, 0.13, 0.12, 0, 2 * PI, 22), 0, 0, s),
  en(
    [
      [0.22, 0.46],
      [0.14, 0.78],
      [0.2, 0.8],
      [0.28, 0.48],
    ],
    0,
    0,
    s,
  ),
  en(
    [
      [0.3, 0.47],
      [0.3, 0.76],
      [0.36, 0.76],
      [0.36, 0.46],
    ],
    0,
    0,
    s,
  ),
  en(arco(0.31, 0.39, 0.018, 0.018, 0, 2 * PI, 8), 0, 0, s),
  en(arco(-0.27, 0.22, 0.05, 0.05, 0, 2 * PI, 10), 0, 0, s),
  en(
    [
      [-0.12, 0.0],
      [-0.16, -0.05],
    ],
    0,
    0,
    s,
  ),
  en(
    [
      [0.14, 0.0],
      [0.18, -0.05],
    ],
    0,
    0,
    s,
  ),
];

/** Lagrimita de gis (gota) de alto ~2r. */
export const gotaGis = (r: number, dx = 0, dy = 0): V3[] =>
  en([[0, r * 1.2], ...arco(0, 0, r * 0.7, r * 0.7, PI * 0.15, PI * 0.85 - 2 * PI, 14).map(([x, y]) => [x, y] as P2), [0, r * 1.2]], dx, dy);

/** Puf: tres bolitas de humo. */
export const puf = (r: number): V3[][] => [circuloXY(0, 0, r, 16), circuloXY(r * 1.3, r * 0.5, r * 0.8, 14), circuloXY(-r * 1.2, r * 0.4, r * 0.7, 14)];

/** Carátula de reloj con 12 marcas (las manecillas van aparte). */
export const reloj = (r: number): V3[][] => {
  const out: V3[][] = [circuloXY(0, 0, r, 40)];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * PI;
    const k = i % 3 === 0 ? 0.78 : 0.86;
    out.push(
      en([
        [Math.cos(a) * r * k, Math.sin(a) * r * k],
        [Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95],
      ]),
    );
  }
  out.push(
    en([
      [-0.08 * r, r * 1.02],
      [-0.08 * r, r * 1.14],
      [0.08 * r, r * 1.14],
      [0.08 * r, r * 1.02],
    ]),
  );
  return out;
};

/** Manecilla (apunta a +y). */
export const manecilla = (largo: number): V3[][] => [
  en([
    [0, -largo * 0.12],
    [0, largo],
  ]),
  en([
    [-largo * 0.08, largo * 0.85],
    [0, largo],
    [largo * 0.08, largo * 0.85],
  ]),
];

/** Regla parada: rectángulo de 0 a `alto` m con rayitas cada 10 cm (los números van aparte). */
export const regla = (alto: number, ancho = 0.08): V3[][] => {
  const out: V3[][] = [
    en([
      [0, 0],
      [0, alto],
      [ancho, alto],
      [ancho, 0],
      [0, 0],
    ]),
  ];
  for (let k = 1; k * 0.1 < alto - 0.01; k++) {
    const y = k * 0.1;
    out.push(
      en([
        [0, y],
        [k % 2 === 0 ? ancho * 0.65 : ancho * 0.4, y],
      ]),
    );
  }
  return out;
};

/** Capa de cebolla inflada como globo (con su nudito). */
export const globo = (r: number): V3[][] => [
  en(arco(0, r, r * 0.9, r, -PI / 2 + 0.25, -PI / 2 + 2 * PI - 0.25, 30)),
  en([
    [-r * 0.22, -0.02],
    [0, r * 0.03],
    [r * 0.22, -0.02],
  ]),
  // capitas
  en(arco(0, r, r * 0.55, r * 0.8, PI * 0.6, PI * 1.3, 10)),
];

/** Ojo enorme de lado (mira a la izquierda): globo, domo de la córnea al frente, cristalino y pupila. */
export const ojoLado = (r: number) => {
  const globoOjo = en(arco(0, 0, r, r, PI * 1.22, PI * 2.78, 40));
  // domo de la córnea: arco más chico que sale por la izquierda
  const cornea = en(arco(-r * 0.72, 0, r * 0.42, r * 0.62, PI * 0.5, PI * 1.5, 20));
  const cristalino = en(arco(-r * 0.62, 0, r * 0.1, r * 0.36, 0, 2 * PI, 18));
  const iris = [
    en([
      [-r * 0.72, r * 0.48],
      [-r * 0.6, r * 0.28],
    ]),
    en([
      [-r * 0.72, -r * 0.48],
      [-r * 0.6, -r * 0.28],
    ]),
  ];
  // nervio óptico atrás
  const nervioOptico = en([
    [r * 0.95, 0.1 * r],
    [r * 1.35, 0.12 * r],
  ]);
  const nervioOptico2 = en([
    [r * 0.95, -0.1 * r],
    [r * 1.35, -0.08 * r],
  ]);
  return { lineas: [globoOjo, cornea, cristalino, ...iris, nervioOptico, nervioOptico2], frente: [-r * 1.14, 0] as P2 };
};

/** Rayitas de nervio en la córnea (se encienden en rojo). */
export const nervios = (r: number): V3[][] =>
  Array.from({ length: 7 }, (_, i) => {
    const a = PI * 0.62 + (i / 6) * PI * 0.76;
    const cx = -r * 0.72;
    const p0: P2 = [cx + Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.55];
    const p1: P2 = [cx + Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.32];
    const p2: P2 = [p1[0] + 0.03 * r, p1[1] + (i % 2 ? 0.04 : -0.04) * r];
    return en([p0, p1, p2]);
  });

/** Campana de alarma (de frente) con su badajo y la base. */
export const campana = (s: number): V3[][] => [
  en(
    [
      [-0.3, 0],
      [-0.24, 0.08],
      [-0.2, 0.42],
      [-0.1, 0.56],
      [0, 0.58],
      [0.1, 0.56],
      [0.2, 0.42],
      [0.24, 0.08],
      [0.3, 0],
      [-0.3, 0],
    ],
    0,
    0,
    s,
  ),
  en(arco(0, -0.05, 0.06, 0.06, 0, 2 * PI, 12), 0, 0, s),
  en(
    [
      [0, 0.58],
      [0, 0.66],
    ],
    0,
    0,
    s,
  ),
];

/** Rayitas de sonido a los lados de la campana. */
export const timbre = (s: number): V3[][] =>
  [-1, 1].flatMap((lado) =>
    [0, 1, 2].map((i) =>
      en(
        [
          [lado * (0.36 + i * 0.03), 0.42 - i * 0.12],
          [lado * (0.5 + i * 0.04), 0.48 - i * 0.14],
        ],
        0,
        0,
        s,
      ),
    ),
  );

/** Llave de agua de gis (la manija va aparte): caño y tubo que sube `subir` m y luego avanza `ir` m (negativo = izq.). */
export const llaveAgua = (subir: number, ir: number): V3[][] => [
  // tubo: sube, da vuelta y llega encima del ojo
  en([
    [0.04, 0.06],
    [0.04, subir],
    [ir, subir],
    [ir, subir - 0.12],
  ]),
  en([
    [-0.04, 0.06],
    [-0.04, subir - 0.08],
    [ir + 0.08, subir - 0.08],
    [ir + 0.08, subir - 0.12],
  ]),
  // cuerpo de la llave
  en([
    [-0.08, -0.06],
    [0.08, -0.06],
    [0.08, 0.06],
    [-0.08, 0.06],
    [-0.08, -0.06],
  ]),
  // caño que no se usa (abajo)
  en([
    [0.08, -0.02],
    [0.16, -0.02],
    [0.16, -0.08],
  ]),
];

/** Manija en cruz de la llave. */
export const manija = (r: number): V3[][] => [
  en([
    [-r, 0],
    [r, 0],
  ]),
  en([
    [0, -r],
    [0, r],
  ]),
  circuloXY(0, 0, r * 0.25, 10),
];

/** Carita de perfil (mira a la derecha) para la flecha de viento. */
export const caraPerfil = (s: number): V3[][] => [
  en(arco(0, 0, 0.22, 0.26, PI * 0.42, PI * 0.42 + 2 * PI - 0.3, 26), 0, 0, s),
  en(
    [
      [0.2, 0.04],
      [0.27, -0.02],
      [0.2, -0.05],
    ],
    0,
    0,
    s,
  ),
  en(arco(0.1, 0.08, 0.02, 0.02, 0, 2 * PI, 8), 0, 0, s),
];

/** Flecha de viento ondulada (de izquierda a derecha). */
export const vientoGis = (largo: number, amp = 0.04): V3[][] => {
  const pts: P2[] = Array.from({ length: 25 }, (_, i) => {
    const u = i / 24;
    return [u * largo, Math.sin(u * 2 * PI * 1.5) * amp];
  });
  const fin = pts[pts.length - 1];
  return [
    en(pts),
    en([
      [fin[0] - 0.07, fin[1] + 0.05],
      [fin[0], fin[1]],
      [fin[0] - 0.07, fin[1] - 0.05],
    ]),
  ];
};

/** Copo de nieve de 6 brazos. */
export const copo = (r: number): V3[][] =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * 2 * PI + PI / 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const m: P2 = [c * r * 0.6, s * r * 0.6];
    const rama = (b: number): P2 => [m[0] + Math.cos(a + b) * r * 0.28, m[1] + Math.sin(a + b) * r * 0.28];
    return en([[0, 0], m, rama(0.7), m, rama(-0.7), m, [c * r, s * r]]);
  });

/** Tache (X). */
export const tache = (w: number): V3[][] => [
  en([
    [-w / 2, -w / 2],
    [w / 2, w / 2],
  ]),
  en([
    [-w / 2, w / 2],
    [w / 2, -w / 2],
  ]),
];

/** Agua que cae (tres hilos ondulados de `alto` m). */
export const chorro = (alto: number): V3[][] =>
  [-0.06, 0, 0.06].map((dx, k) =>
    en(
      Array.from({ length: 12 }, (_, i) => {
        const v = i / 11;
        return [dx + Math.sin(v * 9 + k) * 0.015, -v * alto] as P2;
      }),
    ),
  );

/** Línea en el plano (de a a b), útil para el "cable" del nervio. */
export const linea = (pts: P2[]): V3[] => en(pts);
