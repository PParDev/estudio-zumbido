// Formas de gis de "caracol": mayúsculas propias (R U I D O H E C +, la E con su espina para que no parezca Ξ), aros
// de ruido, corte del caracol, ondas, nube de pensamiento, oreja en corte con reglita, corazón y dibujitos.
// Todo en un plano (`d` = derecha, `a` = arriba, en el mundo) para que se lea de frente a la cámara.
import type { V3 } from '../../_base/motor/curvas';

export type Linea = V3[];
const X: V3 = [1, 0, 0];
const Y: V3 = [0, 1, 0];

export const enPlano = (c: V3, u: number, v: number, d: V3 = X, a: V3 = Y): V3 => [
  c[0] + d[0] * u + a[0] * v,
  c[1] + d[1] * u + a[1] * v,
  c[2] + d[2] * u + a[2] * v,
];

/** Ejes de un plano de frente a la cámara (de `pos` hacia `mira`). */
export const ejesFrente = (pos: V3, mira: V3): { d: V3; a: V3 } => {
  const f = [mira[0] - pos[0], mira[1] - pos[1], mira[2] - pos[2]];
  const lf = Math.hypot(f[0], f[1], f[2]);
  const fx = f[0] / lf;
  const fy = f[1] / lf;
  const fz = f[2] / lf;
  // derecha = f × y
  let dx = -fz;
  let dz = fx;
  const ld = Math.hypot(dx, dz);
  dx /= ld;
  dz /= ld;
  // arriba = d × f
  const ax = 0 * fz - dz * fy;
  const ay = dz * fx - dx * fz;
  const az = dx * fy - 0 * fx;
  return { d: [dx, 0, dz], a: [ax, ay, az] };
};

const arco = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 16): Array<[number, number]> =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });

// letras en una caja de 0.62 de ancho por 1 de alto (unidades del alto)
const LETRAS: Record<string, Array<Array<[number, number]>>> = {
  R: [
    [[0, 0], [0, 1], [0.34, 1], ...arco(0.34, 0.75, 0.24, 0.25, Math.PI / 2, -Math.PI / 2, 10), [0, 0.5]],
    [[0.3, 0.5], [0.6, 0]],
  ],
  U: [[[0, 1], [0, 0.32], ...arco(0.31, 0.32, 0.31, 0.32, Math.PI, Math.PI * 2, 12), [0.62, 1]]],
  I: [
    [[0.12, 1], [0.5, 1]],
    [[0.31, 1], [0.31, 0]],
    [[0.12, 0], [0.5, 0]],
  ],
  D: [[[0, 0], [0, 1], [0.24, 1], ...arco(0.24, 0.5, 0.38, 0.5, Math.PI / 2, -Math.PI / 2, 16), [0, 0]]],
  O: [arco(0.31, 0.5, 0.33, 0.52, 0, Math.PI * 2, 28)],
  H: [
    [[0, 0], [0, 1]],
    [[0.62, 0], [0.62, 1]],
    [[0, 0.52], [0.62, 0.52]],
  ],
  E: [
    [[0.6, 1], [0, 1], [0, 0], [0.62, 0]],
    [[0, 0.52], [0.46, 0.52]],
  ],
  C: [arco(0.36, 0.5, 0.36, 0.52, Math.PI * 0.27, Math.PI * 1.73, 22)],
  '+': [
    [[0.08, 0.5], [0.54, 0.5]],
    [[0.31, 0.27], [0.31, 0.73]],
  ],
};

/** Mayúsculas de gis centradas en `c` (alto = alto de la letra). */
export const mayus = (texto: string, c: V3, alto: number, d: V3 = X, a: V3 = Y): Linea[] => {
  const paso = 0.84;
  const ancho = [...texto].reduce((s, ch) => s + (ch === ' ' ? 0.45 : paso), 0) - (paso - 0.62);
  let u0 = -ancho / 2;
  const out: Linea[] = [];
  for (const ch of texto) {
    if (ch === ' ') {
      u0 += 0.45;
      continue;
    }
    const g = LETRAS[ch];
    if (g) for (const l of g) out.push(l.map(([u, v]) => enPlano(c, (u0 + u) * alto, (v - 0.5) * alto, d, a)));
    u0 += paso;
  }
  return out;
};

export const circuloEn = (c: V3, rx: number, ry: number, d: V3 = X, a: V3 = Y, a0 = 0, a1 = Math.PI * 2, n = 40): Linea =>
  arco(0, 0, rx, ry, a0, a1, n).map(([u, v]) => enPlano(c, u, v, d, a));

/** Aros concéntricos alrededor de una fuente de ruido. */
export const aros = (c: V3, radios: Array<[number, number]>, d: V3 = X, a: V3 = Y): Linea[] => radios.map(([rx, ry]) => circuloEn(c, rx, ry, d, a));

/** Onda (seno) de `largo` con `ciclos`, amplitud que puede crecer de amp0 a amp1. */
export const onda = (c: V3, largo: number, amp0: number, amp1: number, ciclos: number, d: V3 = X, a: V3 = Y, n = 60): Linea =>
  Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    return enPlano(c, (k - 0.5) * largo, Math.sin(k * ciclos * Math.PI * 2) * (amp0 + (amp1 - amp0) * k), d, a);
  });

/** Corazón de contorno (alto ≈ tam). */
export const corazon = (c: V3, tam: number, d: V3 = X, a: V3 = Y): Linea =>
  Array.from({ length: 41 }, (_, i) => {
    const t = (i / 40) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return enPlano(c, (x / 34) * tam, (y / 34) * tam + tam * 0.05, d, a);
  });

/**
 * Corte del caracol: espiral de doble raya (pared gruesa) de alto `alto`; la boca queda arriba a la izquierda.
 * Devuelve las paredes y los puntos de la boca y del fondo para los rebotes.
 */
export const corteCaracol = (c: V3, alto: number, d: V3 = X, a: V3 = Y) => {
  const s = alto / 2;
  const espiral = (r0: number, desde: number, hasta: number, k: number, n = 90): Linea =>
    Array.from({ length: n + 1 }, (_, i) => {
      const th = desde + ((hasta - desde) * i) / n;
      const r = r0 * Math.exp(-k * (th - desde));
      return enPlano(c, Math.cos(th) * r * s * 0.82, Math.sin(th) * r * s, d, a);
    });
  const desde = Math.PI * 0.72;
  const hasta = desde + Math.PI * 4.2;
  const paredes = [espiral(0.98, desde, hasta, 0.2), espiral(0.86, desde, hasta - 0.4, 0.2)];
  // labio de la boca y punta de abajo (el caracol es más largo que ancho)
  const boca = enPlano(c, Math.cos(desde) * 0.92 * s * 0.82, Math.sin(desde) * 0.92 * s, d, a);
  const labio: Linea = [enPlano(c, Math.cos(desde) * 0.98 * s * 0.82, Math.sin(desde) * 0.98 * s, d, a), enPlano(c, Math.cos(desde) * 0.86 * s * 0.82 - 0.02, Math.sin(desde) * 0.86 * s + 0.06, d, a)];
  const punta: Linea = [enPlano(c, -0.18 * s, -0.9 * s, d, a), enPlano(c, 0.05 * s, -1.25 * s, d, a), enPlano(c, 0.3 * s, -0.86 * s, d, a)];
  void punta;
  return { lineas: [...paredes, labio], boca };
};

/** Rayitas en zigzag de pared a pared dentro del corte (rebotes). */
export const zigzag = (c: V3, alto: number, vueltas: number, r0: number, r1: number, semilla: number, d: V3 = X, a: V3 = Y): Linea => {
  const s = alto / 2;
  const out: Linea = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const th = Math.PI * 0.72 + (i / n) * vueltas * Math.PI;
    const r = (i % 2 === 0 ? r0 : r1) * Math.exp(-0.2 * (th - Math.PI * 0.72)) + Math.sin(i * 7 + semilla) * 0.02;
    out.push(enPlano(c, Math.cos(th) * r * s * 0.82, Math.sin(th) * r * s, d, a));
  }
  return out;
};

/** Nube de pensamiento: borde de borlas y tres burbujitas hacia `cola`. */
export const nubePensar = (c: V3, w: number, h: number, cola: V3, d: V3 = X, a: V3 = Y): Linea[] => {
  const borde: Linea = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    const p0: [number, number] = [Math.cos(a0) * w, Math.sin(a0) * h];
    const p1: [number, number] = [Math.cos(a1) * w, Math.sin(a1) * h];
    const m: [number, number] = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
    const r = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 2;
    const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
    for (let j = 0; j <= 8; j++) {
      const t = ang + Math.PI + (j / 8) * Math.PI;
      borde.push(enPlano(c, m[0] + Math.cos(t) * r * 1.05, m[1] + Math.sin(t) * r * 1.05, d, a));
    }
  }
  const out: Linea[] = [borde];
  [0.35, 0.6, 0.82].forEach((k, i) => {
    const p: V3 = [c[0] + (cola[0] - c[0]) * (0.55 + k * 0.45), c[1] + (cola[1] - c[1]) * (0.55 + k * 0.45), c[2] + (cola[2] - c[2]) * (0.55 + k * 0.45)];
    const r = 0.035 - i * 0.009;
    out.push(circuloEn(p, r, r, d, a, 0, Math.PI * 2, 16));
  });
  return out;
};

/** Playita dentro de la nube: palmera, sol, toalla con Tilo acostado (cabeza, remolino, cuerpo). */
export const playita = (c: V3, tam: number, d: V3 = X, a: V3 = Y): Linea[] => {
  const p = (u: number, v: number) => enPlano(c, u * tam, v * tam, d, a);
  const out: Linea[] = [];
  // horizonte de arena y olitas
  out.push([p(-0.9, -0.35), p(0.9, -0.35)]);
  out.push(Array.from({ length: 25 }, (_, i) => p(-0.85 + i * 0.07, -0.2 + Math.sin(i * 1.4) * 0.03)));
  // palmera
  out.push(Array.from({ length: 12 }, (_, i) => p(-0.62 + Math.sin(i * 0.15) * 0.08, -0.35 + i * 0.06)));
  const copa = p(-0.52, 0.32);
  for (let k = 0; k < 5; k++) {
    const ang = Math.PI * (0.1 + k * 0.2);
    out.push(Array.from({ length: 8 }, (_, i) => {
      const r = i * 0.045;
      return p(-0.52 + Math.cos(ang) * r, 0.32 + Math.sin(ang) * r * 0.6 - i * i * 0.004);
    }));
  }
  void copa;
  // sol con rayos
  out.push(circuloEn(p(0.6, 0.38), 0.12 * tam, 0.12 * tam, d, a, 0, Math.PI * 2, 18));
  for (let k = 0; k < 8; k++) {
    const ang = (k / 8) * Math.PI * 2;
    out.push([p(0.6 + Math.cos(ang) * 0.17, 0.38 + Math.sin(ang) * 0.17), p(0.6 + Math.cos(ang) * 0.25, 0.38 + Math.sin(ang) * 0.25)]);
  }
  // toalla con Tilo acostado
  out.push([p(-0.3, -0.5), p(0.55, -0.5), p(0.6, -0.36), p(-0.25, -0.36), p(-0.3, -0.5)]);
  out.push(circuloEn(p(-0.12, -0.3), 0.1 * tam, 0.09 * tam, d, a, 0, Math.PI * 2, 16));
  out.push(Array.from({ length: 10 }, (_, i) => p(-0.14 + Math.cos(i * 0.7) * 0.03 * (1 - i / 12), -0.2 + i * 0.012 + Math.sin(i * 0.7) * 0.03)));
  out.push([p(-0.02, -0.33), p(0.4, -0.33), p(0.45, -0.38), p(-0.02, -0.4)]);
  return out;
};

/** Oreja genérica en corte (no la de Tilo): pabellón en C, tubito y tímpano. La boca del tubito queda en `c`. */
export const orejaCorte = (c: V3, largo: number, d: V3 = X, a: V3 = Y) => {
  const p = (u: number, v: number) => enPlano(c, u, v, d, a);
  const g = largo * 0.22;
  const pabellon: Linea = arco(-0.02, 0.02, largo * 0.42, largo * 0.75, Math.PI * 0.32, Math.PI * 1.62, 26).map(([u, v]) => p(u, v));
  const pliegue: Linea = arco(-0.0, 0.04, largo * 0.24, largo * 0.45, Math.PI * 0.4, Math.PI * 1.45, 16).map(([u, v]) => p(u, v));
  const tubo: Linea[] = [
    [p(0, g / 2), p(largo * 0.5, g / 2 + 0.01), p(largo, g / 2 - 0.01)],
    [p(0, -g / 2), p(largo * 0.5, -g / 2 - 0.01), p(largo, -g / 2 + 0.01)],
  ];
  const timpano: Linea = [p(largo + 0.01, g / 2 + 0.02), p(largo + 0.03, 0), p(largo + 0.01, -g / 2 - 0.02)];
  return { lineas: [pabellon, pliegue, ...tubo, timpano], g };
};

/** Ondas cortitas que entran por un tubito (paréntesis que crecen). */
export const ondasCortas = (c: V3, n: number, sep: number, r0: number, r1: number, d: V3 = X, a: V3 = Y): Linea[] =>
  Array.from({ length: n }, (_, i) => {
    const r = r0 + ((r1 - r0) * i) / Math.max(1, n - 1);
    return circuloEn(enPlano(c, i * sep - r, 0, d, a), r, r * 1.2, d, a, -Math.PI / 3, Math.PI / 3, 10);
  });

/** Dibujitos: caracolito, vasito y manita ahuecada (alto ≈ tam). */
export const caracolito = (c: V3, tam: number, d: V3 = X, a: V3 = Y): Linea[] => {
  const sp: Linea = Array.from({ length: 50 }, (_, i) => {
    const th = (i / 49) * Math.PI * 4.5;
    const r = tam * 0.45 * Math.exp(-0.16 * th);
    return enPlano(c, Math.cos(th) * r, Math.sin(th) * r, d, a);
  });
  return [sp, [enPlano(c, tam * 0.45, 0, d, a), enPlano(c, tam * 0.55, -tam * 0.4, d, a), enPlano(c, -tam * 0.1, -tam * 0.45, d, a)]];
};
export const vasito = (c: V3, tam: number, d: V3 = X, a: V3 = Y): Linea[] => {
  const p = (u: number, v: number) => enPlano(c, u * tam, v * tam, d, a);
  return [[p(-0.3, 0.5), p(-0.24, -0.5), p(0.24, -0.5), p(0.3, 0.5)], circuloEn(p(0, 0.5), 0.3 * tam, 0.07 * tam, d, a, 0, Math.PI * 2, 18)];
};
export const manita = (c: V3, tam: number, d: V3 = X, a: V3 = Y): Linea[] => {
  const p = (u: number, v: number) => enPlano(c, u * tam, v * tam, d, a);
  const palma: Linea = arco(0, 0, 0.32, 0.5, Math.PI * 0.45, Math.PI * 1.55, 16).map(([u, v]) => p(u, v));
  const dedos: Linea[] = [0.32, 0.12, -0.08, -0.26].map((v) => [p(-0.04, v + 0.08), p(0.18, v + 0.12), p(0.26, v + 0.04), p(0.06, v)]);
  return [palma, ...dedos, [p(-0.12, -0.5), p(-0.12, -0.75)], [p(0.12, -0.46), p(0.12, -0.75)]];
};

/** Dos tubos del agua dentro del muro, como rayos X (doble raya con codos). */
export const tubosMuro = (x: number, z: number): Linea[] => {
  const out: Linea[] = [];
  [
    [x - 0.12, 0.05],
    [x + 0.12, 0.05],
  ].forEach(([cx, g], i) => {
    for (const s of [-1, 1]) {
      const xx = cx + s * g * 0.5;
      const codo = i === 0 ? 1.55 : 1.25;
      out.push([
        [xx, 0.05, z],
        [xx, codo - s * g * 0.5 * (i === 0 ? 1 : -1), z],
        [xx + (i === 0 ? -0.45 : 0.45), codo - s * g * 0.5 * (i === 0 ? 1 : -1), z],
      ]);
    }
  });
  return out;
};

/** Reglita con rayitas (de `a0` a `a1` sobre el eje `d`). */
export const reglita = (c: V3, largo: number, d: V3 = X, a: V3 = Y): Linea[] => {
  const p = (u: number, v: number) => enPlano(c, u, v, d, a);
  const out: Linea[] = [[p(0, 0), p(largo, 0)]];
  for (let i = 0; i <= 10; i++) out.push([p((largo * i) / 10, 0), p((largo * i) / 10, i % 5 === 0 ? 0.05 : 0.028)]);
  return out;
};
