// Lámparas del interior (torre y góndola). Como en liminal, ninguna luz de three.js: viven en una DataTexture
// (N × 2: fila 0 = color lineal × intensidad, fila 1 = posición). La torre tiene ~50 lámparas en 100 m, así que cada
// cuadro se suben solo las N_LUCES más cercanas a la cámara (las lejanas casi no alumbran; se ven igual como puntos
// porque su difusor es emisivo). Afuera (después de abrir la trampilla del techo) se apagan: manda el sol.
import * as THREE from 'three';
import { ALTO_TORRE, ANG, radioTorre } from '../medidas';
import { exterior } from '../tiempos';

export const N_LUCES = 16;

type V3 = [number, number, number];
export type Lampara = { p: V3; color: string; I: number; tipo: 'torre' | 'puerta' | 'gondola' };

const lamparasTorre = (): Lampara[] => {
  const out: Lampara[] = [];
  for (let y = 3; y < ALTO_TORRE - 1; y += 4) {
    const r = radioTorre(y) - 0.06;
    out.push({ p: [r * Math.cos(ANG.lamparaA), y, r * Math.sin(ANG.lamparaA)], color: '#dfe9f7', I: 1.7, tipo: 'torre' });
    const y2 = y + 2;
    const r2 = radioTorre(y2) - 0.06;
    out.push({ p: [r2 * Math.cos(ANG.lamparaB), y2, r2 * Math.sin(ANG.lamparaB)], color: '#e6edf5', I: 1.5, tipo: 'torre' });
  }
  return out;
};

const rp = radioTorre(1) - 0.35;
export const LAMPARAS: ReadonlyArray<Lampara> = [
  ...lamparasTorre(),
  // la puerta abierta: luz de día que entra (fría y fuerte)
  { p: [rp * Math.cos(ANG.puerta), 1.2, rp * Math.sin(ANG.puerta)], color: '#f1f4ff', I: 2.6, tipo: 'puerta' },
  // góndola: lámparas de trabajo más cálidas
  { p: [-3.0, 104.6, -0.9], color: '#ffe2bb', I: 2.2, tipo: 'gondola' },
  { p: [0.0, 104.6, -0.9], color: '#ffe0b5', I: 2.4, tipo: 'gondola' },
  { p: [3.0, 104.6, -0.9], color: '#ffe2bb', I: 2.2, tipo: 'gondola' },
  { p: [6.4, 104.6, -0.6], color: '#ffdcae', I: 2.0, tipo: 'gondola' },
  { p: [-1.5, 104.6, 1.2], color: '#ffe2bb', I: 1.8, tipo: 'gondola' },
  { p: [4.5, 104.6, 1.2], color: '#ffe2bb', I: 1.8, tipo: 'gondola' },
];

const COLORES = LAMPARAS.map((l) => new THREE.Color(l.color));

export const crearTexturaLamparas = () => {
  const data = new Float32Array(N_LUCES * 2 * 4);
  const tex = new THREE.DataTexture(data, N_LUCES, 2, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
};

/** Sube las N_LUCES lámparas más cercanas a la cámara. */
export const actualizarLamparas = (tex: THREE.DataTexture, cam: V3, t: number) => {
  const data = tex.image.data as Float32Array;
  const apagar = 1 - exterior(t);
  const orden = LAMPARAS.map((l, k) => ({ k, d: (l.p[0] - cam[0]) ** 2 + (l.p[1] - cam[1]) ** 2 + (l.p[2] - cam[2]) ** 2 }))
    .sort((a, b) => a.d - b.d)
    .slice(0, N_LUCES);
  orden.forEach(({ k }, i) => {
    const l = LAMPARAS[k];
    const c = COLORES[k];
    const I = l.I * apagar;
    data[i * 4] = c.r * I;
    data[i * 4 + 1] = c.g * I;
    data[i * 4 + 2] = c.b * I;
    data[i * 4 + 3] = I;
    const o = (N_LUCES + i) * 4;
    data[o] = l.p[0];
    data[o + 1] = l.p[1];
    data[o + 2] = l.p[2];
    data[o + 3] = 1;
  });
  tex.needsUpdate = true;
};
