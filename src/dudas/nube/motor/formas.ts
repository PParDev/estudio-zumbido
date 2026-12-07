// Formas de juguete para el motor de caricatura: todo redondeado (las esquinas duras rompen el contorno y no se ven
// de vinil). Las geometrías se comparten entre mallas; la escala da el tamaño.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { V3 } from './curvas';

const ESFERA = new THREE.SphereGeometry(1, 40, 28);

/** Malla con su material, en una posición. */
export const malla = (geo: THREE.BufferGeometry, mat: THREE.Material, pos: V3 = [0, 0, 0], padre?: THREE.Object3D) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  if (padre) padre.add(m);
  return m;
};

/** Elipsoide (esfera compartida escalada). */
export const elipsoide = (mat: THREE.Material, r: V3, pos: V3 = [0, 0, 0], padre?: THREE.Object3D) => {
  const m = malla(ESFERA, mat, pos, padre);
  m.scale.set(...r);
  return m;
};

export const esfera = (mat: THREE.Material, r: number, pos: V3 = [0, 0, 0], padre?: THREE.Object3D) => elipsoide(mat, [r, r, r], pos, padre);

/** Cápsula a lo largo de y, con la parte recta de `largo` y centrada. */
export const capsula = (mat: THREE.Material, r: number, largo: number, pos: V3 = [0, 0, 0], padre?: THREE.Object3D) =>
  malla(new THREE.CapsuleGeometry(r, largo, 8, 18), mat, pos, padre);

/** Cápsula que cuelga de su punta de arriba (para huesos: el pivote es el origen y baja por −y). */
export const capsulaColgada = (mat: THREE.Material, r: number, largo: number, padre: THREE.Object3D) => {
  const geo = new THREE.CapsuleGeometry(r, largo, 8, 18);
  geo.translate(0, -largo / 2, 0);
  return malla(geo, mat, [0, 0, 0], padre);
};

/** Caja con esquinas redondas, centrada. */
export const cajaRedonda = (mat: THREE.Material, tam: V3, radio: number, pos: V3 = [0, 0, 0], padre?: THREE.Object3D) =>
  malla(new RoundedBoxGeometry(tam[0], tam[1], tam[2], 4, Math.min(radio, Math.min(...tam) / 2 - 1e-4)), mat, pos, padre);

/** Caja redonda entre dos esquinas (x0..x1, y0..y1, z0..z1). */
export const cajaEntre = (mat: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, radio: number, padre?: THREE.Object3D) =>
  cajaRedonda(mat, [x1 - x0, y1 - y0, z1 - z0], radio, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], padre);

/** Cilindro redondeado (tapas con bisel por torno). */
export const cilindro = (mat: THREE.Material, r: number, alto: number, pos: V3 = [0, 0, 0], padre?: THREE.Object3D, bisel = 0.01) => {
  const b = Math.min(bisel, r / 2, alto / 2);
  const perfil: Array<[number, number]> = [
    [0, -alto / 2],
    [r - b, -alto / 2],
    [r - b * 0.3, -alto / 2 + b * 0.3],
    [r, -alto / 2 + b],
    [r, alto / 2 - b],
    [r - b * 0.3, alto / 2 - b * 0.3],
    [r - b, alto / 2],
    [0, alto / 2],
  ];
  const geo = new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), 32);
  geo.computeVertexNormals();
  return malla(geo, mat, pos, padre);
};

/** Silueta por torno (radio, altura) suavizada, alrededor de y. */
export const torno = (perfil: Array<[number, number]>, lados = 36) => {
  const curva = new THREE.SplineCurve(perfil.map(([r, y]) => new THREE.Vector2(r, y)));
  const geo = new THREE.LatheGeometry(curva.getPoints(48), lados);
  geo.computeVertexNormals();
  return geo;
};

/**
 * Tubo de grosor variable que cambia de forma cada cuadro (el remolino de Tilo): número fijo de anillos, se
 * actualizan las posiciones y normales. Las puntas se cierran con media esfera.
 */
export class TuboVariable {
  readonly geo: THREE.BufferGeometry;
  private readonly n: number;
  private readonly lados: number;
  private readonly tapa: number;

  constructor(anillos: number, lados = 12, tapa = 4) {
    this.n = anillos;
    this.lados = lados;
    this.tapa = tapa;
    const total = anillos + 2 * tapa;
    const pos = new Float32Array(total * lados * 3);
    const nor = new Float32Array(total * lados * 3);
    const idx: number[] = [];
    for (let i = 0; i < total - 1; i++) {
      for (let j = 0; j < lados; j++) {
        const a = i * lados + j;
        const b = i * lados + ((j + 1) % lados);
        const c = (i + 1) * lados + j;
        const d = (i + 1) * lados + ((j + 1) % lados);
        idx.push(a, c, b, b, c, d);
      }
    }
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    this.geo.setIndex(idx);
    this.geo.userData.dinamica = true;
  }

  /** puntos: el eje (n puntos); radios: uno por punto. */
  actualizar(puntos: V3[], radios: number[]) {
    const n = this.n;
    const L = this.lados;
    const P = puntos.map((p) => new THREE.Vector3(...p));
    // tangentes y marcos por transporte paralelo
    const T: THREE.Vector3[] = P.map((_, i) => {
      const a = P[Math.max(0, i - 1)];
      const b = P[Math.min(n - 1, i + 1)];
      return b.clone().sub(a).normalize();
    });
    const N: THREE.Vector3[] = [];
    let ref = Math.abs(T[0].z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
    for (let i = 0; i < n; i++) {
      const nn = ref.clone().sub(T[i].clone().multiplyScalar(ref.dot(T[i])));
      if (nn.lengthSq() < 1e-10) nn.set(1, 0, 0);
      nn.normalize();
      N.push(nn);
      ref = nn;
    }
    const pos = this.geo.getAttribute('position') as THREE.BufferAttribute;
    const nor = this.geo.getAttribute('normal') as THREE.BufferAttribute;
    const anillo = (k: number, c: THREE.Vector3, t: THREE.Vector3, nn: THREE.Vector3, r: number, inclina: number) => {
      const b = t.clone().cross(nn);
      for (let j = 0; j < L; j++) {
        const a = (j / L) * Math.PI * 2;
        const dir = nn.clone().multiplyScalar(Math.cos(a)).add(b.clone().multiplyScalar(Math.sin(a)));
        const p = c.clone().add(dir.clone().multiplyScalar(r));
        const no = dir.clone().multiplyScalar(Math.cos(inclina)).add(t.clone().multiplyScalar(Math.sin(inclina))).normalize();
        pos.setXYZ(k * L + j, p.x, p.y, p.z);
        nor.setXYZ(k * L + j, no.x, no.y, no.z);
      }
    };
    const tp = this.tapa;
    // tapa del inicio (de la punta hacia el primer anillo)
    for (let k = 0; k < tp; k++) {
      const ang = (Math.PI / 2) * (1 - k / tp);
      const r0 = radios[0];
      const c = P[0].clone().sub(T[0].clone().multiplyScalar(r0 * Math.sin(ang)));
      anillo(k, c, T[0], N[0], Math.max(1e-4, r0 * Math.cos(ang)), -ang);
    }
    for (let i = 0; i < n; i++) anillo(tp + i, P[i], T[i], N[i], radios[i], 0);
    for (let k = 1; k <= tp; k++) {
      const ang = (Math.PI / 2) * (k / tp);
      const r1 = radios[n - 1];
      const c = P[n - 1].clone().add(T[n - 1].clone().multiplyScalar(r1 * Math.sin(ang)));
      anillo(tp + n - 1 + k, c, T[n - 1], N[n - 1], Math.max(1e-4, r1 * Math.cos(ang)), ang);
    }
    pos.needsUpdate = true;
    nor.needsUpdate = true;
    this.geo.computeBoundingSphere();
  }
}
