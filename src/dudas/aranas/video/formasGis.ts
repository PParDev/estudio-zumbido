// Formas de gis propias de "aranas". Cada forma es una lista de trazos (cada trazo, una lista de puntos [x, y, z]).
// Casi todas se dibujan en el plano xy (de frente a +z); las del piso, en xz.
import { azar, type P3 } from './util';

export type Linea = P3[];

/** círculo o arco en xy (plano 'xy') o en xz (plano 'xz') */
export const arco = (c: P3, rx: number, ry: number, a0 = 0, a1 = Math.PI * 2, plano: 'xy' | 'xz' = 'xy', n = 40): Linea => {
  const l: Linea = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    l.push(plano === 'xy' ? [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry, c[2]] : [c[0] + Math.cos(a) * rx, c[1], c[2] + Math.sin(a) * ry]);
  }
  return l;
};

export const mover = (lineas: Linea[], d: P3, k = 1): Linea[] => lineas.map((l) => l.map(([x, y, z]) => [d[0] + x * k, d[1] + y * k, d[2] + z * k] as P3));

/** en xy: punta de flecha en b */
export const flechaXY = (a: P3, b: P3, punta = 0.12): Linea[] => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const ux = dx / l;
  const uy = dy / l;
  const p1: P3 = [b[0] - ux * punta - uy * punta * 0.6, b[1] - uy * punta + ux * punta * 0.6, b[2]];
  const p2: P3 = [b[0] - ux * punta + uy * punta * 0.6, b[1] - uy * punta - ux * punta * 0.6, b[2]];
  return [[a, b], [p1, b, p2]];
};

// ---- letras mayúsculas propias (en unidades de alto 1; la E con su palo para que no parezca Ξ) ----
const LETRAS: Record<string, [number, number][][]> = {
  S: [[[0.56, 0.84], [0.42, 1], [0.16, 1], [0.02, 0.86], [0.02, 0.64], [0.16, 0.53], [0.44, 0.47], [0.58, 0.36], [0.58, 0.14], [0.44, 0], [0.14, 0], [0, 0.16]]],
  I: [[[0.2, 0], [0.2, 1]], [[0.02, 1], [0.38, 1]], [[0.02, 0], [0.38, 0]]],
  E: [[[0.55, 1], [0, 1], [0, 0], [0.55, 0]], [[0, 0.52], [0.42, 0.52]]],
  N: [[[0, 0], [0, 1], [0.58, 0], [0.58, 1]]],
  T: [[[0, 1], [0.6, 1]], [[0.3, 1], [0.3, 0]]],
  C: [[[0.58, 0.82], [0.44, 0.98], [0.2, 1], [0.04, 0.82], [0, 0.5], [0.04, 0.18], [0.2, 0], [0.44, 0.02], [0.58, 0.18]]],
  O: [[[0.3, 0], [0.08, 0.1], [0, 0.5], [0.08, 0.9], [0.3, 1], [0.52, 0.9], [0.6, 0.5], [0.52, 0.1], [0.3, 0]]],
  L: [[[0, 1], [0, 0], [0.5, 0]]],
  A: [[[0, 0], [0.3, 1], [0.6, 0]], [[0.12, 0.38], [0.48, 0.38]]],
  P: [[[0, 0], [0, 1], [0.38, 1], [0.56, 0.9], [0.58, 0.72], [0.5, 0.56], [0.36, 0.5], [0, 0.5]]],
  M: [[[0, 0], [0, 1], [0.35, 0.42], [0.7, 1], [0.7, 0]]],
};
const ANCHO_LETRA: Record<string, number> = { I: 0.4, M: 0.7, L: 0.5, T: 0.6 };

export const anchoMayus = (texto: string, alto: number) =>
  [...texto].reduce((s, ch) => s + (ch === ' ' ? 0.5 : (ANCHO_LETRA[ch] ?? 0.6) + 0.24), -0.24) * alto;

/** texto en mayúsculas de gis centrado en c, plano xy */
export const mayus = (texto: string, c: P3, alto: number, semilla = 1): Linea[] => {
  const w = anchoMayus(texto, alto);
  let x = c[0] - w / 2;
  const y0 = c[1] - alto / 2;
  const out: Linea[] = [];
  [...texto].forEach((ch, i) => {
    if (ch === ' ') {
      x += 0.5 * alto;
      return;
    }
    const trazos = LETRAS[ch];
    if (trazos) {
      trazos.forEach((tr, k) =>
        out.push(
          tr.map(([u, v], j) => {
            const r = (azar(semilla * 31 + i * 7 + k * 3 + j) - 0.5) * 0.04 * alto;
            return [x + u * alto + r, y0 + v * alto + r * 0.7, c[2]] as P3;
          }),
        ),
      );
    }
    x += ((ANCHO_LETRA[ch] ?? 0.6) + 0.24) * alto;
  });
  return out;
};

// ---- Tilo dormido en contorno (acostado boca arriba, cabeza hacia +x), plano xz, alto ~1 ----
export const contornoDormido = (): Linea[] => {
  const L: Linea[] = [];
  // cabeza
  L.push(arco([0.35, 0, 0], 0.26, 0.25, 0, Math.PI * 2, 'xz', 48));
  // remolino (en forma de rizo, hacia +x)
  L.push([[0.6, 0, 0.02], [0.72, 0, 0.06], [0.8, 0, 0.0], [0.76, 0, -0.07], [0.69, 0, -0.04]]);
  // ojos cerrados y boca abierta
  L.push(arco([0.42, 0, 0.09], 0.05, 0.04, Math.PI * 0.6, Math.PI * 1.4, 'xz', 10));
  L.push(arco([0.42, 0, -0.09], 0.05, 0.04, Math.PI * 0.6, Math.PI * 1.4, 'xz', 10));
  L.push(arco([0.24, 0, 0], 0.04, 0.05, 0, Math.PI * 2, 'xz', 16));
  // cuerpo (frijol)
  L.push([[0.1, 0, 0.16], [-0.05, 0, 0.2], [-0.25, 0, 0.18], [-0.34, 0, 0.1], [-0.36, 0, -0.1], [-0.25, 0, -0.18], [-0.05, 0, -0.2], [0.1, 0, -0.16]]);
  // brazos
  L.push([[0.02, 0, 0.2], [-0.08, 0, 0.3], [-0.2, 0, 0.3]]);
  L.push([[0.02, 0, -0.2], [-0.08, 0, -0.3], [-0.2, 0, -0.3]]);
  // piernas y pies
  L.push([[-0.34, 0, 0.08], [-0.55, 0, 0.1], [-0.62, 0, 0.14], [-0.66, 0, 0.06], [-0.55, 0, 0.03]]);
  L.push([[-0.34, 0, -0.08], [-0.55, 0, -0.1], [-0.62, 0, -0.14], [-0.66, 0, -0.06], [-0.55, 0, -0.03]]);
  return L;
};

// ---- araña de gis (xy, de frente), radio del cuerpo ~0.25 ----
export const aranaGis = (c: P3, k = 1, sinPatasDelanteras = false): Linea[] => {
  const L: Linea[] = [];
  L.push(arco([c[0], c[1], c[2]], 0.26 * k, 0.22 * k, 0, Math.PI * 2, 'xy', 28));
  L.push(arco([c[0], c[1] - 0.3 * k, c[2]], 0.15 * k, 0.12 * k, 0, Math.PI * 2, 'xy', 20));
  // ojos
  [-0.06, 0.06].forEach((dx) => L.push(arco([c[0] + dx * k, c[1] - 0.3 * k, c[2]], 0.035 * k, 0.035 * k, 0, Math.PI * 2, 'xy', 8)));
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      if (sinPatasDelanteras && i === 0) continue;
      const y = c[1] - 0.12 * k + i * 0.09 * k;
      const ang = -0.6 + i * 0.4;
      const rod: P3 = [c[0] + lado * 0.42 * k, y + 0.22 * k - i * 0.03 * k, c[2]];
      const pie: P3 = [c[0] + lado * (0.58 + Math.abs(ang) * 0.1) * k, y - 0.3 * k + i * 0.08 * k, c[2]];
      L.push([[c[0] + lado * 0.13 * k, y - 0.1 * k, c[2]], rod, pie]);
    }
  }
  return L;
};

/** las dos patas delanteras de la araña de gis (para levantarlas aparte) */
export const patasDelanteras = (c: P3, k = 1): Linea[] =>
  [-1, 1].map((lado) => [
    [c[0] + lado * 0.1 * k, c[1] - 0.3 * k, c[2]],
    [c[0] + lado * 0.3 * k, c[1] - 0.18 * k, c[2]],
    [c[0] + lado * 0.46 * k, c[1] - 0.48 * k, c[2]],
  ]);

/** arañita de gis chiquita (para la tarjeta y el plano) */
export const aranita = (c: P3, k: number, plano: 'xy' | 'xz' = 'xy'): Linea[] => {
  const p = (x: number, y: number): P3 => (plano === 'xy' ? [c[0] + x * k, c[1] + y * k, c[2]] : [c[0] + x * k, c[1], c[2] - y * k]);
  const L: Linea[] = [];
  const cuerpo: Linea = [];
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    cuerpo.push(p(Math.cos(a) * 0.3, Math.sin(a) * 0.36));
  }
  L.push(cuerpo);
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const y = 0.2 - i * 0.14;
      L.push([p(lado * 0.25, y), p(lado * 0.6, y + 0.22), p(lado * 0.82, y - 0.18 - i * 0.06)]);
    }
  }
  return L;
};

/** lupa: aro y mango (xy) */
export const lupa = (c: P3, r: number): Linea[] => [
  arco(c, r, r, 0, Math.PI * 2, 'xy', 48),
  arco(c, r * 1.08, r * 1.08, Math.PI * 1.1, Math.PI * 1.6, 'xy', 12),
  [[c[0] + r * 0.72, c[1] - r * 0.72, c[2]], [c[0] + r * 1.35, c[1] - r * 1.35, c[2]]],
  [[c[0] + r * 0.82, c[1] - r * 0.62, c[2]], [c[0] + r * 1.45, c[1] - r * 1.25, c[2]]],
];

/** pata vista con lupa: dos segmentos gruesos y una coyuntura (xy) */
export const pataLupa = (c: P3, r: number): Linea[] => {
  const k = r;
  return [
    [[c[0] - 0.95 * k, c[1] - 0.55 * k, c[2]], [c[0] - 0.12 * k, c[1] + 0.02 * k, c[2]]],
    [[c[0] - 0.85 * k, c[1] - 0.75 * k, c[2]], [c[0] - 0.02 * k, c[1] - 0.18 * k, c[2]]],
    arco([c[0] - 0.02 * k, c[1] - 0.08 * k, c[2]], 0.16 * k, 0.16 * k, 0, Math.PI * 2, 'xy', 20),
    [[c[0] + 0.1 * k, c[1] + 0.02 * k, c[2]], [c[0] + 0.9 * k, c[1] - 0.25 * k, c[2]]],
    [[c[0] + 0.08 * k, c[1] - 0.2 * k, c[2]], [c[0] + 0.86 * k, c[1] - 0.45 * k, c[2]]],
  ];
};

/** ranuras: rayitas paralelas junto a la coyuntura (xy) */
export const ranuras = (c: P3, r: number): Linea[] => {
  const L: Linea[] = [];
  for (let i = 0; i < 5; i++) {
    const x = c[0] + (0.2 + i * 0.09) * r;
    const y = c[1] + (-0.05 - i * 0.03) * r;
    L.push([[x - 0.02 * r, y + 0.07 * r, c[2]], [x + 0.02 * r, y - 0.07 * r, c[2]]]);
  }
  return L;
};

/** triángulo de peligro con ! (xy) */
export const peligro = (c: P3, l: number): Linea[] => [
  [[c[0], c[1] + l * 0.55, c[2]], [c[0] + l * 0.55, c[1] - l * 0.4, c[2]], [c[0] - l * 0.55, c[1] - l * 0.4, c[2]], [c[0], c[1] + l * 0.55, c[2]]],
  [[c[0], c[1] + l * 0.28, c[2]], [c[0], c[1] - l * 0.1, c[2]]],
  arco([c[0], c[1] - l * 0.24, c[2]], l * 0.03, l * 0.03, 0, Math.PI * 2, 'xy', 8),
];

/** zigzag vertical (ronquido) de a hacia arriba */
export const zigzag = (a: P3, alto: number, ancho: number, n: number): Linea => {
  const l: Linea = [];
  for (let i = 0; i <= n; i++) l.push([a[0] + (i % 2 ? ancho : -ancho), a[1] + (alto * i) / n, a[2]]);
  return l;
};

/** línea ondulada (viento) en xy */
export const onda = (a: P3, b: P3, amp: number, vueltas: number): Linea => {
  const l: Linea = [];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  for (let i = 0; i <= 30; i++) {
    const u = i / 30;
    const s = Math.sin(u * Math.PI * 2 * vueltas) * amp;
    l.push([a[0] + dx * u + nx * s, a[1] + dy * u + ny * s, a[2]]);
  }
  return l;
};

/** plano de la casa visto desde arriba (xz, y = 0), de z = 0 hacia z = -prof */
export const planoCasa = (ancho: number, prof: number) => {
  const w = ancho / 2;
  const muros: Linea[] = [
    [[-w, 0, 0], [w, 0, 0]],
    [[-w, 0, 0], [-w, 0, -prof]],
    [[w, 0, 0], [w, 0, -prof]],
    [[-w, 0, -prof], [w, 0, -prof]],
    [[-w * 0.15, 0, 0], [-w * 0.15, 0, -prof * 0.38]],
    [[-w * 0.15, 0, -prof * 0.62], [-w * 0.15, 0, -prof]],
    [[-w, 0, -prof * 0.5], [-w * 0.35, 0, -prof * 0.5]],
  ];
  // telarañas de rincón (cuarto de círculo)
  const rincones: [number, number, number, number][] = [
    [-w, 0, 1, -1],
    [w, 0, -1, -1],
    [-w, -prof, 1, 1],
    [w, -prof, -1, 1],
    [-w * 0.15, -prof, 1, 1],
    [-w, -prof * 0.5, 1, -1],
  ];
  const telas: Linea[] = [];
  rincones.forEach(([x, z, sx, sz]) => {
    const r = 0.32;
    for (let k = 1; k <= 3; k++) {
      const l: Linea = [];
      for (let i = 0; i <= 8; i++) {
        const a = (i / 8) * (Math.PI / 2);
        l.push([x + sx * Math.cos(a) * r * (k / 3), 0, z + sz * Math.sin(a) * r * (k / 3)]);
      }
      telas.push(l);
    }
    telas.push([[x, 0, z], [x + sx * r * 0.7, 0, z + sz * r * 0.7]]);
  });
  // cama (en el cuarto grande de la derecha)
  const cx = w * 0.45;
  const cz = -prof * 0.5;
  const cama: Linea[] = [
    [[cx - 0.4, 0, cz + 0.6], [cx + 0.4, 0, cz + 0.6], [cx + 0.4, 0, cz - 0.6], [cx - 0.4, 0, cz - 0.6], [cx - 0.4, 0, cz + 0.6]],
    [[cx - 0.3, 0, cz - 0.38], [cx + 0.3, 0, cz - 0.38], [cx + 0.3, 0, cz - 0.55], [cx - 0.3, 0, cz - 0.55], [cx - 0.3, 0, cz - 0.38]],
  ];
  // caminitos punteados de rincón a rincón que rodean la cama
  const caminos: Linea[] = [];
  const ruta = (pts: [number, number][]) => {
    // punteado: trozos cortos
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i];
      const [x1, z1] = pts[i + 1];
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.14));
      for (let k = 0; k < n; k += 2) {
        const u0 = k / n;
        const u1 = Math.min(1, (k + 1) / n);
        caminos.push([[x0 + (x1 - x0) * u0, 0, z0 + (z1 - z0) * u0], [x0 + (x1 - x0) * u1, 0, z0 + (z1 - z0) * u1]]);
      }
    }
  };
  ruta([[w - 0.25, -0.25], [w - 0.15, cz + 0.2], [cx + 0.55, cz - 0.1], [w - 0.2, -prof + 0.25]]);
  ruta([[-w * 0.15 + 0.25, -0.2], [cx - 0.6, cz + 0.3], [cx - 0.6, cz - 0.4], [-w * 0.15 + 0.25, -prof + 0.25]]);
  ruta([[-w + 0.25, -0.25], [-w * 0.55, -prof * 0.3], [-w + 0.25, -prof * 0.5 + 0.25]]);
  // moscas de gis en los rincones (equis chiquitas)
  const moscas: Linea[] = [];
  rincones.slice(0, 4).forEach(([x, z, sx, sz]) => {
    const p: P3 = [x + sx * 0.14, 0, z + sz * 0.14];
    moscas.push([[p[0] - 0.04, 0, p[2] - 0.04], [p[0] + 0.04, 0, p[2] + 0.04]]);
    moscas.push([[p[0] - 0.04, 0, p[2] + 0.04], [p[0] + 0.04, 0, p[2] - 0.04]]);
  });
  return { muros, telas, cama, caminos, moscas, cama0: [cx, 0, cz] as P3 };
};

/** hoja de calendario (xy) con aros arriba y cuadrícula */
export const hojaCalendario = (c: P3, w: number, h: number): Linea[] => {
  const L: Linea[] = [
    [[c[0] - w / 2, c[1] + h / 2, c[2]], [c[0] + w / 2, c[1] + h / 2, c[2]], [c[0] + w / 2, c[1] - h / 2, c[2]], [c[0] - w / 2, c[1] - h / 2, c[2]], [c[0] - w / 2, c[1] + h / 2, c[2]]],
    [[c[0] - w / 2, c[1] + h * 0.28, c[2]], [c[0] + w / 2, c[1] + h * 0.28, c[2]]],
  ];
  for (let i = 1; i < 4; i++) L.push([[c[0] - w / 2 + (w * i) / 4, c[1] + h * 0.28, c[2]], [c[0] - w / 2 + (w * i) / 4, c[1] - h / 2, c[2]]]);
  for (let j = 1; j < 3; j++) L.push([[c[0] - w / 2, c[1] + h * 0.28 - (h * 0.78 * j) / 3, c[2]], [c[0] + w / 2, c[1] + h * 0.28 - (h * 0.78 * j) / 3, c[2]]]);
  return L;
};
export const arosCalendario = (c: P3, w: number, h: number): Linea[] =>
  [-0.3, 0, 0.3].map((f) => arco([c[0] + f * w, c[1] + h / 2, c[2]], 0.05, 0.08, 0, Math.PI * 2, 'xy', 12));

/** cara grande de frente con boca de cueva (xy) */
export const caraCueva = (c: P3, r: number) => {
  const cabeza = arco(c, r, r * 0.92, 0, Math.PI * 2, 'xy', 64);
  const rizo: Linea = [
    [c[0], c[1] + r * 0.92, c[2]],
    [c[0] + r * 0.08, c[1] + r * 1.22, c[2]],
    [c[0] + r * 0.3, c[1] + r * 1.3, c[2]],
    [c[0] + r * 0.38, c[1] + r * 1.15, c[2]],
    [c[0] + r * 0.24, c[1] + r * 1.08, c[2]],
  ];
  const ojoI = arco([c[0] - r * 0.38, c[1] + r * 0.22, c[2]], r * 0.17, r * 0.1, Math.PI * 1.05, Math.PI * 1.95, 'xy', 12);
  const ojoD = arco([c[0] + r * 0.38, c[1] + r * 0.22, c[2]], r * 0.17, r * 0.1, Math.PI * 1.05, Math.PI * 1.95, 'xy', 12);
  // boca: arco de cueva
  const boca: Linea[] = [
    [
      [c[0] - r * 0.36, c[1] - r * 0.62, c[2]],
      [c[0] - r * 0.34, c[1] - r * 0.3, c[2]],
      [c[0] - r * 0.2, c[1] - r * 0.12, c[2]],
      [c[0], c[1] - r * 0.08, c[2]],
      [c[0] + r * 0.2, c[1] - r * 0.12, c[2]],
      [c[0] + r * 0.34, c[1] - r * 0.3, c[2]],
      [c[0] + r * 0.36, c[1] - r * 0.62, c[2]],
    ],
    // piedritas de la entrada
    [[c[0] - r * 0.44, c[1] - r * 0.62, c[2]], [c[0] + r * 0.44, c[1] - r * 0.62, c[2]]],
  ];
  const ojoAbierto: Linea[] = [
    arco([c[0] + r * 0.38, c[1] + r * 0.22, c[2]], r * 0.2, r * 0.24, 0, Math.PI * 2, 'xy', 28),
    arco([c[0] + r * 0.34, c[1] + r * 0.18, c[2]], r * 0.08, r * 0.09, 0, Math.PI * 2, 'xy', 14),
  ];
  return { cabeza: [cabeza, rizo, ojoI], ojoD: [ojoD], boca, ojoAbierto };
};

/** marco rectangular (xy) */
export const marco = (c: P3, w: number, h: number): Linea => [
  [c[0] - w / 2, c[1] + h / 2, c[2]],
  [c[0] + w / 2, c[1] + h / 2, c[2]],
  [c[0] + w / 2, c[1] - h / 2, c[2]],
  [c[0] - w / 2, c[1] - h / 2, c[2]],
  [c[0] - w / 2, c[1] + h / 2, c[2]],
];

/** revista abierta (xy) con renglones ondulados; deja libre el renglón del autor */
export const revista = (c: P3, w: number, h: number): Linea[] => {
  const L: Linea[] = [marco(c, w, h), [[c[0], c[1] + h / 2, c[2]], [c[0], c[1] - h / 2, c[2]]]];
  for (const lado of [-1, 1]) {
    const x0 = c[0] + (lado < 0 ? -w / 2 + 0.12 : 0.12);
    const x1 = x0 + w / 2 - 0.24;
    for (let i = 0; i < 6; i++) {
      const y = c[1] + h / 2 - 0.22 - i * 0.2;
      if (lado > 0 && i < 2) continue; // aquí va el renglón del autor
      const l: Linea = [];
      for (let k = 0; k <= 14; k++) l.push([x0 + ((x1 - x0) * k) / 14, y + Math.sin(k * 2.3 + i) * 0.02, c[2]]);
      L.push(l);
    }
  }
  return L;
};

/** garabato de letras sin sentido (xy) en un renglón: la "firma" revuelta */
export const garabato = (c: P3, w: number, alto: number, semilla: number): Linea[] => {
  const L: Linea[] = [];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const x = c[0] - w / 2 + (w * (i + 0.5)) / n;
    const l: Linea = [];
    const tipo = Math.floor(azar(semilla * 13 + i) * 4);
    for (let k = 0; k <= 6; k++) {
      const u = k / 6;
      const dx = (u - 0.5) * (w / n) * 0.8;
      const dy =
        tipo === 0 ? Math.sin(u * Math.PI * 2) * alto * 0.5 : tipo === 1 ? (k % 2 ? alto * 0.5 : -alto * 0.5) : tipo === 2 ? Math.cos(u * Math.PI) * alto * 0.5 : (azar(semilla + i * 7 + k) - 0.5) * alto;
      l.push([x + dx, c[1] + dy, c[2]]);
    }
    L.push(l);
  }
  return L;
};
