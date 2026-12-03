// Cámara de tercera persona por cuadros clave: posición, punto al que mira y lente (mm, cámara de 35 mm). Cada tramo
// lleva su curva (por omisión "suave": arranca y frena). `seguir` suaviza un objetivo que se mueve (Tilo) promediando
// su posición en una ventana pasada, así la cámara lo sigue con calma y nunca tiembla. Todo es función del tiempo.
import * as THREE from 'three';
import { facil, mezcla, mezclaV3, type Curva, type V3 } from './curvas';

export type ClaveCam = { t: number; pos: V3; mira: V3; mm?: number; curva?: Curva };
export type Toma = { pos: V3; mira: V3; mm: number };

/** Lente en mm (35 mm de cine) → campo de visión vertical en un cuadro vertical 9:16. */
export const fovVertical = (mm: number, aspecto: number) => {
  // el lente se mide en el lado largo del negativo (36 mm), que aquí es el alto del cuadro vertical
  const h = aspecto < 1 ? 36 : 24;
  return (2 * Math.atan(h / 2 / mm) * 180) / Math.PI;
};

export const tomaEn = (claves: ClaveCam[], t: number): Toma => {
  const mm = (c: ClaveCam) => c.mm ?? 40;
  if (t <= claves[0].t) return { pos: claves[0].pos, mira: claves[0].mira, mm: mm(claves[0]) };
  for (let i = 0; i < claves.length - 1; i++) {
    const a = claves[i];
    const b = claves[i + 1];
    if (t < b.t) {
      const u = facil((t - a.t) / (b.t - a.t), b.curva);
      return { pos: mezclaV3(a.pos, b.pos, u), mira: mezclaV3(a.mira, b.mira, u), mm: mezcla(mm(a), mm(b), u) };
    }
  }
  const z = claves[claves.length - 1];
  return { pos: z.pos, mira: z.mira, mm: mm(z) };
};

/** Promedio (ponderado hacia lo reciente) de un objetivo en los últimos `ventana` segundos. */
export const seguir = (objetivo: (t: number) => V3, t: number, ventana = 0.6, muestras = 16): V3 => {
  const out: V3 = [0, 0, 0];
  let suma = 0;
  for (let i = 0; i < muestras; i++) {
    const k = i / (muestras - 1);
    const w = 1 - k * 0.7;
    const p = objetivo(t - k * ventana);
    out[0] += p[0] * w;
    out[1] += p[1] * w;
    out[2] += p[2] * w;
    suma += w;
  }
  return [out[0] / suma, out[1] / suma, out[2] / suma];
};

export const aplicarToma = (cam: THREE.PerspectiveCamera, toma: Toma, aspecto: number) => {
  cam.fov = fovVertical(toma.mm, aspecto);
  cam.position.set(...toma.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(...toma.mira);
};
