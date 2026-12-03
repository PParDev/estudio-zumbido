// Lámparas (ninguna luz de three): DataTexture N × 2 (fila 0 = color lineal × intensidad, fila 1 = posición).
import * as THREE from 'three';
import type { V3 } from './util';

/** `color` en hex con intensidad `I`, o `rgb` lineal directo. */
export type Lampara = { p: V3; color?: string; I?: number; rgb?: V3 };

export const crearTexturaLamparas = (n: number) => {
  const tex = new THREE.DataTexture(new Float32Array(n * 2 * 4), n, 2, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
};

const color = new THREE.Color();

/** Sube las lámparas; si hay más que espacios, las más cercanas a la cámara. */
export const subirLamparas = (tex: THREE.DataTexture, lista: ReadonlyArray<Lampara>, cam: THREE.Vector3) => {
  const n = tex.image.width;
  const data = tex.image.data as Float32Array;
  data.fill(0);
  const d2 = (l: Lampara) => (l.p[0] - cam.x) ** 2 + (l.p[1] - cam.y) ** 2 + (l.p[2] - cam.z) ** 2;
  const van = lista.length > n ? [...lista].sort((a, b) => d2(a) - d2(b)).slice(0, n) : lista;
  van.forEach((l, i) => {
    if (l.rgb) data.set([...l.rgb, 1], i * 4);
    else {
      color.set(l.color ?? '#ffffff');
      const I = l.I ?? 1;
      data.set([color.r * I, color.g * I, color.b * I, 1], i * 4);
    }
    data.set([...l.p, 1], (n + i) * 4);
  });
  tex.needsUpdate = true;
};
