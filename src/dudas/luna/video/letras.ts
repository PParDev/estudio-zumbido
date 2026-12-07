// Letras de gis que la base no tiene (mayúsculas S, I, E, M, P, T): sin cambiar motor/gis.ts. `textoMixto` escribe
// un texto con las letras de la base y estas juntas, centrado igual que `textoGis`.
// Lo que no tiene ninguna de las dos (á é í ó ú ñ salvo la ú de la base) no se usa en este video.
import { azar, type V3 } from '../../_base/motor/curvas';
import { textoGis } from '../../_base/motor/gis';

type P2 = [number, number];
type Glifo = { ancho: number; trazos: P2[][] };

const arc = (cx: number, cy: number, rx: number, ry: number, g0: number, g1: number, n = 16): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((g0 + ((g1 - g0) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as P2;
  });

const PROPIAS: Record<string, Glifo> = {
  S: { ancho: 0.6, trazos: [[...arc(0.3, 0.75, 0.25, 0.24, 25, 270, 14), ...arc(0.3, 0.26, 0.27, 0.26, 90, -155, 14)]] },
  I: { ancho: 0.32, trazos: [[[0.16, 1], [0.16, 0]], [[0.03, 1], [0.29, 1]], [[0.03, 0], [0.29, 0]]] },
  E: { ancho: 0.56, trazos: [[[0.54, 1], [0.06, 1], [0.06, 0], [0.54, 0]], [[0.06, 0.52], [0.44, 0.52]]] },
  M: { ancho: 0.84, trazos: [[[0.05, 0], [0.08, 1], [0.42, 0.34], [0.76, 1], [0.79, 0]]] },
  P: { ancho: 0.6, trazos: [[[0.06, 0], [0.06, 1], [0.28, 1], ...arc(0.3, 0.74, 0.26, 0.26, 90, -90, 14), [0.06, 0.48]]] },
  T: { ancho: 0.62, trazos: [[[0.01, 1], [0.61, 1]], [[0.31, 1], [0.31, 0]]] },
};

const ESP = 0.12;
const ESPACIO = 0.32;

const sumar = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

type Pedazo = { tipo: 'espacio' } | { tipo: 'propia'; g: Glifo; i: number } | { tipo: 'base'; texto: string; lineas: V3[][]; x0: number; x1: number };

/** Texto con gis en el plano (derecha, arriba), centrado en `centro`; `alto` = alto de un número (como textoGis). */
export const textoMixto = (texto: string, centro: V3, alto: number, derecha: V3 = [1, 0, 0], arriba: V3 = [0, 1, 0], semilla = 3): V3[][] => {
  const pedazos: Pedazo[] = [];
  let corrida = '';
  const cerrar = () => {
    if (!corrida) return;
    const lineas = textoGis(corrida, [0, 0, 0], 1, [1, 0, 0], [0, 1, 0], semilla + pedazos.length);
    let x0 = Infinity;
    let x1 = -Infinity;
    for (const l of lineas) for (const p of l) {
      x0 = Math.min(x0, p[0]);
      x1 = Math.max(x1, p[0]);
    }
    pedazos.push({ tipo: 'base', texto: corrida, lineas, x0, x1 });
    corrida = '';
  };
  [...texto].forEach((ch, i) => {
    if (ch === ' ') {
      cerrar();
      pedazos.push({ tipo: 'espacio' });
    } else if (PROPIAS[ch]) {
      cerrar();
      pedazos.push({ tipo: 'propia', g: PROPIAS[ch], i });
    } else corrida += ch;
  });
  cerrar();

  const anchoDe = (p: Pedazo) => (p.tipo === 'espacio' ? ESPACIO : p.tipo === 'propia' ? p.g.ancho : p.x1 - p.x0 + 0.06);
  const total = pedazos.reduce((a, p) => a + anchoDe(p) + ESP, -ESP);
  const out: V3[][] = [];
  let x = -total / 2;
  const enPlano = (px: number, py: number): V3 => sumar(sumar(centro, derecha, px * alto), arriba, py * alto);
  for (const p of pedazos) {
    if (p.tipo === 'propia') {
      const gira = (azar(p.i, semilla) - 0.5) * 0.08;
      const dy = (azar(p.i + 50, semilla) - 0.5) * 0.06;
      for (const tr of p.g.trazos) {
        out.push(
          tr.map(([gx, gy]) => {
            const cx = gx - p.g.ancho / 2;
            const cy = gy - 0.5;
            const rx = cx * Math.cos(gira) - cy * Math.sin(gira) + p.g.ancho / 2;
            const ry = cx * Math.sin(gira) + cy * Math.cos(gira) + 0.5 + dy;
            return enPlano(x + rx, ry - 0.5);
          }),
        );
      }
    } else if (p.tipo === 'base') {
      // textoGis centra en 0 con la línea base en −0.5: se corre a su lugar
      for (const l of p.lineas) out.push(l.map((q) => enPlano(x + 0.03 + (q[0] - p.x0), q[1])));
    }
    x += anchoDe(p) + ESP;
  }
  return out;
};
