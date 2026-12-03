// Ayudas de geometría con primitivas, en metros.
import * as THREE from 'three';

export type V3 = [number, number, number];

/** Azar determinista. */
export const mulberry = (s: number) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const caja = (g: THREE.Object3D, m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
  const me = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m);
  me.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  g.add(me);
  return me;
};

/** Cilindro entre dos puntos. */
export const barra = (g: THREE.Object3D, m: THREE.Material, a: V3, b: V3, r: number, lados = 10) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const largo = va.distanceTo(vb);
  const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, largo, lados), m);
  me.position.copy(va).add(vb).multiplyScalar(0.5);
  me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  g.add(me);
  return me;
};

/** Pone un cilindro de alto 1 (CylinderGeometry(r, r, 1)) entre dos puntos (para lo que se mueve cada cuadro). */
export const orientar = (me: THREE.Object3D, a: V3, b: V3) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const largo = Math.max(1e-4, d.length());
  me.position.copy(va).add(vb).multiplyScalar(0.5);
  me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(largo));
  me.scale.set(1, largo, 1);
};

export const tubo = (puntos: V3[], r: number, segs = 64, lados = 8) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p))), segs, r, lados, false);

/** Silueta por torno (radio, altura) suavizada, alrededor de y. */
export const torno = (perfil: Array<[number, number]>, lados = 28) => {
  const curva = new THREE.SplineCurve(perfil.map(([r, y]) => new THREE.Vector2(r, y)));
  const geo = new THREE.LatheGeometry(curva.getPoints(40), lados);
  geo.computeVertexNormals();
  return geo;
};

/** Plano horizontal con un hueco rectangular (forma en planta: x, z). */
export const losaConHueco = (contorno: THREE.Shape, hueco: { x0: number; x1: number; z0: number; z1: number }) => {
  const h = new THREE.Path();
  // la forma se dibuja en (x, −z) porque luego se gira −90° en x
  h.moveTo(hueco.x0, -hueco.z0);
  h.lineTo(hueco.x1, -hueco.z0);
  h.lineTo(hueco.x1, -hueco.z1);
  h.lineTo(hueco.x0, -hueco.z1);
  h.lineTo(hueco.x0, -hueco.z0);
  contorno.holes.push(h);
  const geo = new THREE.ShapeGeometry(contorno, 48);
  geo.rotateX(-Math.PI / 2);
  return geo;
};

export const rectangulo = (x0: number, x1: number, z0: number, z1: number) => {
  const s = new THREE.Shape();
  s.moveTo(x0, -z0);
  s.lineTo(x1, -z0);
  s.lineTo(x1, -z1);
  s.lineTo(x0, -z1);
  s.lineTo(x0, -z0);
  return s;
};

export const circulo = (r: number) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, r, 0, Math.PI * 2, false);
  return s;
};

export const elipsoide = (grupo: THREE.Object3D, mat: THREE.Material, c: V3, r: V3, seg = 24) => {
  const me = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), mat);
  me.scale.set(...r);
  me.position.set(...c);
  grupo.add(me);
  return me;
};

/** Cobija o tela arrugada: plano horizontal con bultos. */
export const arrugas = (w: number, l: number, alto: number, seed: number) => {
  const geo = new THREE.PlaneGeometry(w, l, 24, 40);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const borde = Math.min(1, (w / 2 - Math.abs(x)) / 0.06) * Math.min(1, (l / 2 - Math.abs(z)) / 0.06);
    const h = 0.5 + 0.3 * Math.sin(x * 13 + z * 7 + seed) + 0.25 * Math.sin(z * 19 - x * 9 + seed * 2) + 0.2 * Math.sin(x * 31 + z * 23 + seed);
    p.setY(i, alto * h * borde);
  }
  geo.computeVertexNormals();
  return geo;
};

/** Guarda materiales para soltarlos al final; `soltar(grupo)` también suelta las geometrías. */
export const almacen = () => {
  const mats: THREE.Material[] = [];
  return {
    m: <T extends THREE.Material>(x: T) => {
      mats.push(x);
      return x;
    },
    soltar: (g: THREE.Object3D) => {
      g.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) o.geometry.dispose();
      });
      mats.forEach((x) => x.dispose());
    },
  };
};
