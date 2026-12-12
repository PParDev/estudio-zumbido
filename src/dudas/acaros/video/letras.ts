// Mayúsculas de gis propias de este video (el gis de la base confunde la a minúscula con la o y la E mayúscula con Ξ).
// Cada letra en una caja de 0.6 × 1 (x, y), dibujada como trazos sueltos.
type P2 = [number, number];
const ovalo = (cx: number, cy: number, rx: number, ry: number, n = 22): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry];
  });

export const LETRAS: Record<string, { w: number; t: P2[][] }> = {
  A: { w: 0.62, t: [[[0, 0], [0.31, 1], [0.62, 0]], [[0.13, 0.38], [0.49, 0.38]]] },
  D: { w: 0.58, t: [[[0, 0], [0, 1], [0.26, 1], [0.48, 0.88], [0.58, 0.6], [0.58, 0.4], [0.48, 0.12], [0.26, 0], [0, 0]]] },
  E: { w: 0.5, t: [[[0.5, 1], [0, 1], [0, 0], [0.5, 0]], [[0, 0.52], [0.4, 0.52]]] },
  I: { w: 0.36, t: [[[0.18, 0], [0.18, 1]], [[0, 1], [0.36, 1]], [[0, 0], [0.36, 0]]] },
  L: { w: 0.48, t: [[[0, 1], [0, 0], [0.48, 0]]] },
  M: { w: 0.72, t: [[[0, 0], [0, 1], [0.36, 0.42], [0.72, 1], [0.72, 0]]] },
  N: { w: 0.6, t: [[[0, 0], [0, 1], [0.6, 0], [0.6, 1]]] },
  O: { w: 0.62, t: [ovalo(0.31, 0.5, 0.31, 0.5)] },
  P: { w: 0.54, t: [[[0, 0], [0, 1], [0.34, 1], [0.5, 0.92], [0.55, 0.76], [0.5, 0.6], [0.34, 0.52], [0, 0.52]]] },
  S: {
    w: 0.56,
    t: [[[0.54, 0.86], [0.42, 0.98], [0.2, 1], [0.04, 0.9], [0.02, 0.72], [0.14, 0.58], [0.42, 0.46], [0.56, 0.3], [0.54, 0.1], [0.38, 0], [0.14, 0], [0, 0.12]]],
  },
  T: { w: 0.6, t: [[[0, 1], [0.6, 1]], [[0.3, 1], [0.3, 0]]] },
  U: { w: 0.58, t: [[[0, 1], [0, 0.28], [0.08, 0.07], [0.29, 0], [0.5, 0.07], [0.58, 0.28], [0.58, 1]]] },
  '2': { w: 0.56, t: [[[0.02, 0.78], [0.12, 0.95], [0.3, 1], [0.48, 0.93], [0.55, 0.76], [0.48, 0.56], [0, 0], [0.58, 0]]] },
  '8': { w: 0.56, t: [ovalo(0.28, 0.76, 0.22, 0.24), ovalo(0.28, 0.27, 0.28, 0.27)] },
  ' ': { w: 0.3, t: [] },
};

// Texto centrado en (0, 0) con altura de mayúscula 1; devuelve trazos en 2D
export const trazosTexto = (texto: string): P2[][] => {
  const esp = 0.2;
  const chars = [...texto.toUpperCase()].map((c) => LETRAS[c] ?? LETRAS[' ']);
  const ancho = chars.reduce((s, c) => s + c.w, 0) + esp * (chars.length - 1);
  let x = -ancho / 2;
  const out: P2[][] = [];
  chars.forEach((c) => {
    c.t.forEach((tr) => out.push(tr.map(([px, py]) => [x + px, py - 0.5] as P2)));
    x += c.w + esp;
  });
  return out;
};
