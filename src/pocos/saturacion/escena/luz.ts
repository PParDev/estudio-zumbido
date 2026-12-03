// Lámparas de los interiores y de la campana en el mar (DataTexture N × 2, como en aerogenerador: ninguna luz de three).
// La lámpara del casco no está aquí: es un cono con absorción en materiales.ts.
import * as THREE from 'three';
import { CAMPANA_MAR, type V3 } from '../medidas';
import { colorMar, enAgua } from '../tiempos';

export const N_LUCES = 8;

type Lampara = { p: V3; color: string; I: number };

const BARCO: Lampara[] = [
  { p: [0, 0.98, 2.0], color: '#ffdfbd', I: 0.62 },
  { p: [0, 0.98, 0.1], color: '#ffe3c4', I: 0.8 },
  { p: [0, 0.98, -1.8], color: '#ffdfbd', I: 0.7 },
  { p: [0, 0.26, -3.5], color: '#ffc890', I: 0.12 },
];
const CAMP: Lampara[] = [
  { p: [0.1, 0.92, -4.9], color: '#ffd9a6', I: 0.6 },
  { p: [0.62, 0.45, -4.55], color: '#ffc98c', I: 0.3 },
  { p: [0.3, 0.0, -4.35], color: '#ffd9a6', I: 0.22 },
];
export const LUCES_MAR: V3[] = [0, 1, 2].map((i) => {
  const a = i * 2.094 + 0.5;
  return [CAMPANA_MAR[0] + 1.15 * Math.cos(a), CAMPANA_MAR[1] - 1.05, CAMPANA_MAR[2] + 1.15 * Math.sin(a)];
});
const MAR: Lampara[] = [
  ...LUCES_MAR.map((p) => ({ p: [p[0] * 1.2, p[1] - 0.25, CAMPANA_MAR[2] + (p[2] - CAMPANA_MAR[2]) * 1.2] as V3, color: '#ffcf85', I: 0.7 })),
  { p: [CAMPANA_MAR[0], CAMPANA_MAR[1] - 1.5, CAMPANA_MAR[2]], color: '#ffd9a0', I: 0.5 },
];

const color = new THREE.Color();

export const crearTexturaLamparas = () => {
  const tex = new THREE.DataTexture(new Float32Array(N_LUCES * 2 * 4), N_LUCES, 2, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
};

export const actualizarLamparas = (tex: THREE.DataTexture, t: number) => {
  const data = tex.image.data as Float32Array;
  data.fill(0);
  const lista = enAgua(t) ? MAR : t < 34.9 ? [...BARCO, ...CAMP] : CAMP;
  const poner = (i: number, p: V3, r: number, g: number, b: number) => {
    data.set([r, g, b, 1], i * 4);
    data.set([...p, 1], (N_LUCES + i) * 4);
  };
  lista.forEach((l, i) => {
    color.set(l.color);
    poner(i, l.p, color.r * l.I, color.g * l.I, color.b * l.I);
  });
  if (!enAgua(t) && t >= 34.9) {
    const m = colorMar(t);
    poner(lista.length, [0, 0.28, -5.75], m[0] * 0.35, m[1] * 0.35, m[2] * 0.35);
  }
  tex.needsUpdate = true;
};
