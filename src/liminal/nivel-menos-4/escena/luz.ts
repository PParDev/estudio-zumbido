// Lámparas del nivel: 3 columnas × 9 filas de tubos a lo largo de z, en una DataTexture (fila 0 = color × intensidad,
// fila 1 = posición). Cada nivel tiene su tabla de cuáles sirven; en −4 solo cuatro, que se apagan hacia ti.
import * as THREE from 'three';
import { APAGONES, curvaParpadeo, nivel, type Nivel } from '../tiempos';
import { LAMP_Y } from './medidas';

const XS = [-5.4, 0, 5.4];
const FILAS = 9;
export const N_LAMPARAS = XS.length * FILAS;

export const LAMPARAS = Array.from({ length: N_LAMPARAS }, (_, k) => ({ x: XS[k % 3], z: -2 - 3.8 * Math.floor(k / 3) }));

// una letra por lámpara: # prende, + tenue, . muerta, p parpadea, 1–4 las de −4 en orden de apagado.
// Filas de z = −2 (cerca) a −32.4 (fondo).
const TABLAS: Record<Nivel, string[]> = {
  1: ['##.', '###', '.##', '###', '##p', '###', '.##', '###', '##.'],
  2: ['.#.', '##.', '.##', '##.', '.#.', '##+', '.#.', '+##', '+##'],
  3: ['.+.', '...', '+#.', '...', '.+.', '..+', '.p.', '+#.', '.+.'],
  4: ['...', '...', '.4.', '...', '.3.', '.2.', '...', '.1.', '...'],
};
const FUERZA: Record<Nivel, number> = { 1: 0.95, 2: 0.85, 3: 0.72, 4: 0.42 };
const COLOR: Record<Nivel, THREE.Color> = {
  1: new THREE.Color('#f2f4e8'),
  2: new THREE.Color('#eef2e6'),
  3: new THREE.Color('#e6ebdc'),
  4: new THREE.Color('#e4e9e2'),
};

const intensidad = (k: number, t: number) => {
  const n = nivel(t);
  const ch = TABLAS[n][Math.floor(k / 3)][k % 3];
  const p = curvaParpadeo(t);
  if (ch === '.') return 0;
  if (ch === '#') return FUERZA[n] * (0.88 + 0.12 * p);
  if (ch === '+') return FUERZA[n] * 0.45;
  if (ch === 'p') return FUERZA[n] * p;
  const cual = Number(ch) - 1;
  if (t >= APAGONES[cual]) return 0;
  return FUERZA[n] * (cual === 1 ? p : 0.9 + 0.1 * p);
};

export const crearTexturaLamparas = () => {
  const data = new Float32Array(N_LAMPARAS * 2 * 4);
  LAMPARAS.forEach((l, k) => data.set([l.x, LAMP_Y, l.z, 1], (N_LAMPARAS + k) * 4));
  const tex = new THREE.DataTexture(data, N_LAMPARAS, 2, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
};

export const actualizarLamparas = (tex: THREE.DataTexture, t: number) => {
  const data = tex.image.data as Float32Array;
  const c = COLOR[nivel(t)];
  for (let k = 0; k < N_LAMPARAS; k++) {
    const I = intensidad(k, t);
    data.set([c.r * I, c.g * I, c.b * I, I], k * 4);
  }
  tex.needsUpdate = true;
};

/** Normalización: luz directa en el piso del carril = 1 con todas prendidas. */
export const normalizacion = () => {
  let suelo = 0;
  let local = 0;
  LAMPARAS.forEach((l) => {
    const d = [l.x, LAMP_Y, l.z + 15.3];
    const d2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
    const cos = d[1] / Math.sqrt(d2);
    suelo += (cos * cos) / (d2 + 0.3);
    local += cos / (d2 + 1.0);
  });
  return { suelo, local };
};
