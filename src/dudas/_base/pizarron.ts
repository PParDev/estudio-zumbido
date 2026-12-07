// Pizarrón de gis dentro de la escena: cada pieza es un trazo (motor/gis.ts) que se dibuja de `dibuja[0]` a
// `dibuja[1]` y se borra de `borra[0]` a `borra[1]` (segundos del video). Salió de los pizarrones de luz-apagada y
// nube (que no lo usan). Lo que se mueve (objetos de gis que vuelan, crecen o giran) lo anima el video en su propio
// `actualizar`, después de llamar al de aquí. Formas de gis comunes al final (cubo, chispa, círculo).
import * as THREE from 'three';
import { clamp, rampa, type V3 } from './motor/curvas';
import { textoGis, Trazo } from './motor/gis';

export const BLANCO = '#F8F5EC';
export const AMARILLO = '#FFE98A';
export const X: V3 = [1, 0, 0];
export const Y: V3 = [0, 1, 0];
export const Z: V3 = [0, 0, 1];

export type Pieza = { tr: Trazo; dibuja: [number, number]; borra: [number, number]; op: number };
export type OpcionesPieza = { ancho?: number; color?: string; sombra?: boolean; op?: number; padre?: THREE.Object3D };

/** `ancho` y `color`: los de una pieza que no los diga. */
export const crearPizarron = (scene: THREE.Scene, base: { ancho?: number; color?: string } = {}) => {
  const raiz = new THREE.Group();
  scene.add(raiz);
  const piezas: Pieza[] = [];
  const pieza = (lineas: V3[][], dibuja: [number, number], borra: [number, number], o: OpcionesPieza = {}) => {
    const tr = new Trazo(lineas, { ancho: o.ancho ?? base.ancho ?? 0.03, color: o.color ?? base.color ?? BLANCO, semilla: piezas.length + 1, sombra: o.sombra });
    (o.padre ?? raiz).add(tr.grupo);
    const p: Pieza = { tr, dibuja, borra, op: o.op ?? 1 };
    piezas.push(p);
    return p;
  };
  /** Sello de dato: número con unidad escrito con gis (`alto` = alto de las letras en metros); el ancho del trazo
   *  sale del alto si no se dice. Va de frente a la cámara: `derecha` y `arriba` son los ejes del plano donde se escribe. */
  const sello = (
    texto: string,
    centro: V3,
    alto: number,
    dibuja: [number, number],
    borra: [number, number],
    o: OpcionesPieza & { derecha?: V3; arriba?: V3; semilla?: number } = {},
  ) => pieza(textoGis(texto, centro, alto, o.derecha ?? X, o.arriba ?? Y, o.semilla ?? 3), dibuja, borra, { ...o, ancho: o.ancho ?? Math.max(0.01, alto * 0.13) });

  const actualizar = (t: number) => {
    for (const p of piezas) {
      const prog = clamp((t - p.dibuja[0]) / Math.max(1e-3, p.dibuja[1] - p.dibuja[0]));
      const op = 1 - rampa(t, p.borra[0], p.borra[1]);
      p.tr.progreso(op > 0 ? prog : 0);
      p.tr.opacidad(op * p.op);
    }
  };
  return { raiz, piezas, pieza, sello, actualizar };
};

/** Las 12 aristas de un cubo de lado `l` centrado en `c` (cinco trazos). */
export const aristas = (c: V3, l: number): V3[][] => {
  const h = l / 2;
  const v = (sx: number, sy: number, sz: number): V3 => [c[0] + sx * h, c[1] + sy * h, c[2] + sz * h];
  return [
    [v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), v(-1, -1, 1)],
    [v(-1, -1, -1), v(1, -1, -1), v(1, 1, -1), v(-1, 1, -1), v(-1, -1, -1)],
    [v(-1, -1, 1), v(-1, -1, -1)],
    [v(1, -1, 1), v(1, -1, -1)],
    [v(1, 1, 1), v(1, 1, -1)],
    [v(-1, 1, 1), v(-1, 1, -1)],
  ];
};

/** Rayitas alrededor de un golpe, en el plano de e1 y e2. */
export const chispa = (p: V3, e1: V3, e2: V3, r = 0.1): V3[][] =>
  Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    const q = (k: number): V3 => [0, 1, 2].map((e) => p[e] + k * (Math.cos(a) * e1[e] + Math.sin(a) * e2[e])) as V3;
    return [q(r), q(r * 1.65)];
  });

/** Círculo de gis (un trazo) en el plano de e1 y e2. */
export const circulo = (p: V3, r: number, e1: V3, e2: V3): V3[] =>
  Array.from({ length: 49 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2 + 1.2;
    return [0, 1, 2].map((e) => p[e] + r * (Math.cos(a) * e1[e] + Math.sin(a) * e2[e])) as V3;
  });
