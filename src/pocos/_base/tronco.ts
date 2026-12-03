// Tu torso con arnés, piernas (de pie o sentado) y botas. Marco del cuerpo: el ojo en el origen, mira a −z.
// Nunca se ve tu cara. El video decide cuándo se ve (`grupo.visible`) y dónde va (aMundo + yaw del cuerpo).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { elipsoide, orientar, type V3 } from './util';

export type MaterialesTronco = { traje: THREE.Material; manga: THREE.Material; arnes: THREE.Material; metal: THREE.Material; bota: THREE.Material };

/** `dePie` y `sentado` son las dos posturas de las piernas: se enciende una o ninguna. */
export const construirTronco = (m: MaterialesTronco) => {
  const tronco = new THREE.Group();
  elipsoide(tronco, m.traje, [0, -0.57, 0.05], [0.2, 0.27, 0.14]);
  for (const s of [-1, 1]) elipsoide(tronco, m.traje, [s * 0.17, -0.36, 0.07], [0.1, 0.085, 0.095], 16);
  elipsoide(tronco, m.traje, [0, -0.88, 0.06], [0.18, 0.17, 0.13]);
  for (const s of [-1, 1]) elipsoide(tronco, m.arnes, [s * 0.09, -0.57, 0.05], [0.03, 0.274, 0.134], 16);
  elipsoide(tronco, m.arnes, [0, -0.52, 0.05], [0.201, 0.026, 0.143], 20);
  elipsoide(tronco, m.arnes, [0, -0.83, 0.06], [0.185, 0.04, 0.135], 20);
  const argolla = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 18), m.metal);
  argolla.position.set(0, -0.5, -0.1);
  argolla.rotation.x = -0.5;
  tronco.add(argolla);
  const dePie = new THREE.Group();
  const sentado = new THREE.Group();
  const hacerBota = (o: THREE.Object3D, x: number, y: number, z: number) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.11, 0.29, 3, 0.045), m.bota);
    b.position.set(x, y, z);
    o.add(b);
    const s = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.03, 0.31, 2, 0.012), m.arnes);
    s.position.set(x, y - 0.06, z);
    o.add(s);
  };
  const tramo = (o: THREE.Object3D, a: V3, b: V3, r0: number, r1: number) => {
    const me = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, 1, 22), m.manga);
    orientar(me, b, a); // arriba del cilindro (r0) en a
    o.add(me);
    elipsoide(o, m.traje, a, [r0, r0, r0], 16);
    elipsoide(o, m.traje, b, [r1, r1, r1], 16);
  };
  for (const s of [-1, 1]) {
    tramo(dePie, [s * 0.1, -0.92, 0.06], [s * 0.11, -1.25, 0.03], 0.095, 0.075);
    tramo(dePie, [s * 0.11, -1.25, 0.03], [s * 0.11, -1.5, 0.05], 0.075, 0.062);
    hacerBota(dePie, s * 0.11, -1.55, 0.0);
    tramo(sentado, [s * 0.11, -0.84, 0.0], [s * 0.14, -0.79, -0.43], 0.1, 0.078);
    tramo(sentado, [s * 0.14, -0.79, -0.43], [s * 0.14, -1.18, -0.47], 0.078, 0.062);
    hacerBota(sentado, s * 0.14, -1.25, -0.53);
  }
  tronco.add(dePie, sentado);
  return { grupo: tronco, dePie, sentado };
};
