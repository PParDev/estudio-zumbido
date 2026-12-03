// Lámparas de la tienda: 6 × 4 tubos en el plafón. Ninguna luz de three.js: viven en una DataTexture (N × 2: fila 0 =
// color lineal × intensidad, fila 1 = posición) y el shader suma las 24 (coseno del emisor × Lambert / (d² + ε)) más
// un rebote. Variación: unas pocas cálidas/frías/verdosas, una apagada, la de la caja parpadea con curvaParpadeo.
import * as THREE from 'three';
import { curvaParpadeo } from '../tiempos';

export const LAMP_Y = 2.94;
export const N_LAMPARAS = 24;

type Tipo = 'normal' | 'calida' | 'fria' | 'verdosa' | 'apagada' | 'parpadea';
const COLOR: Record<Tipo, string> = {
  normal: '#f2f5e8',
  calida: '#fbe9c8',
  fria: '#e2ecfa',
  verdosa: '#e3f2d2',
  apagada: '#000000',
  parpadea: '#f2f5e8',
};

export type Lampara = { x: number; z: number; tipo: Tipo; base: number };

// Tipos a mano (24 lámparas; pocos % de variación). Índice = fila (z) × 6 + columna (x).
const TIPOS: Tipo[] = [
  'normal', 'normal', 'calida', 'normal', 'normal', 'normal', // z = −1 (frente)
  'normal', 'fria', 'normal', 'normal', 'parpadea', 'normal', // z = −3 (la caja: x = 3)
  'normal', 'normal', 'normal', 'verdosa', 'normal', 'normal', // z = −5
  'apagada', 'normal', 'normal', 'normal', 'normal', 'calida', // z = −7 (fondo, refris)
];

export const LAMPARAS: ReadonlyArray<Lampara> = TIPOS.map((tipo, k) => ({
  x: -5 + 2 * (k % 6),
  z: -1 - 2 * Math.floor(k / 6),
  tipo,
  base: tipo === 'apagada' ? 0 : tipo === 'calida' || tipo === 'verdosa' ? 0.9 : 1,
}));

const COLORES = LAMPARAS.map((l) => new THREE.Color(COLOR[l.tipo]));

/** Intensidad de una lámpara en t. Todas bajan un poco en cada parpadeo; la de la caja casi se apaga. */
export const intensidad = (k: number, t: number) => {
  const l = LAMPARAS[k];
  const p = curvaParpadeo(t);
  if (l.tipo === 'parpadea') return l.base * p;
  return l.base * (0.85 + 0.15 * p);
};

export const crearTexturaLamparas = () => {
  const data = new Float32Array(N_LAMPARAS * 2 * 4);
  LAMPARAS.forEach((l, k) => {
    const o = (N_LAMPARAS + k) * 4;
    data[o] = l.x;
    data[o + 1] = LAMP_Y;
    data[o + 2] = l.z;
    data[o + 3] = 1;
  });
  const tex = new THREE.DataTexture(data, N_LAMPARAS, 2, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
};

export const actualizarLamparas = (tex: THREE.DataTexture, t: number) => {
  const data = tex.image.data as Float32Array;
  for (let k = 0; k < N_LAMPARAS; k++) {
    const I = intensidad(k, t);
    const c = COLORES[k];
    data[k * 4] = c.r * I;
    data[k * 4 + 1] = c.g * I;
    data[k * 4 + 2] = c.b * I;
    data[k * 4 + 3] = I;
  }
  tex.needsUpdate = true;
};

/** Normalización: luz directa en el piso al centro de la tienda = 1, con todas a su intensidad base. */
export const normalizacion = () => {
  let suelo = 0;
  let local = 0;
  const p = [0, 0, -4];
  LAMPARAS.forEach((l) => {
    const d = [l.x - p[0], LAMP_Y - p[1], l.z - p[2]];
    const d2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
    const cos = d[1] / Math.sqrt(d2);
    suelo += (l.base * cos * cos) / (d2 + 0.3);
    local += (l.base * cos) / (d2 + 1.0);
  });
  return { suelo, local };
};
