// Objetos genéricos con parámetros (ver ../CATALOGO.md). Los materiales siempre los da el video.
import * as THREE from 'three';
import { barra, caja, type V3 } from '../util';

/** Manómetro que mira a `mira`; carátula sin letras. Devuelve la aguja: gírala con rotation.z (220° = cero, −40° = lleno). */
export const manometro = (g: THREE.Object3D, p: V3, mira: V3, r: number, m: { caja: THREE.Material; cara: THREE.Material; tinta: THREE.Material; aguja: THREE.Material }, ang: number) => {
  const o = new THREE.Group();
  o.position.set(...p);
  o.lookAt(...mira);
  const cu = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.12, r * 1.12, r * 0.5, 32), m.caja);
  cu.rotation.x = Math.PI / 2;
  cu.position.z = -r * 0.26;
  o.add(cu);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(r * 1.06, r * 0.1, 8, 36), m.caja);
  o.add(aro);
  const cara = new THREE.Mesh(new THREE.CircleGeometry(r, 32), m.cara);
  cara.position.z = 0.002;
  o.add(cara);
  for (let i = 0; i <= 20; i++) {
    const a = ((220 - i * 13) * Math.PI) / 180;
    const largo = i % 5 === 0 ? 0.2 : 0.11;
    const t = new THREE.Mesh(new THREE.PlaneGeometry(r * largo, r * 0.035), m.tinta);
    t.position.set(Math.cos(a) * r * (0.93 - largo / 2), Math.sin(a) * r * (0.93 - largo / 2), 0.004);
    t.rotation.z = a;
    o.add(t);
  }
  const ag = new THREE.Group();
  const av = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.85, r * 0.06), m.aguja);
  av.position.set(r * 0.3, 0, 0);
  ag.add(av);
  ag.add(new THREE.Mesh(new THREE.CircleGeometry(r * 0.1, 14), m.tinta));
  ag.position.z = 0.007;
  ag.rotation.z = (ang * Math.PI) / 180;
  o.add(ag);
  g.add(o);
  return ag;
};

/** Llave chica de cuatro brazos (de adorno, en paneles). */
export const valvulita = (g: THREE.Object3D, metal: THREE.Material, color: THREE.Material, p: V3, mira: V3, r = 0.04) => {
  const o = new THREE.Group();
  o.position.set(...p);
  o.lookAt(...mira);
  barra(o, metal, [0, 0, -0.08], [0, 0, 0.02], r * 0.28, 8);
  const a = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.2, 8, 20), color);
  a.position.z = 0.02;
  o.add(a);
  for (let i = 0; i < 2; i++) {
    const s = barra(o, color, [-r, 0, 0.02], [r, 0, 0.02], r * 0.13, 6);
    s.rotation.z += (i * Math.PI) / 2;
  }
  g.add(o);
};

/** Volante para girar con las manos: aro, rayos y cubo en el plano XY (gira con rotation.z). Agarre en el radio `r`. */
export const volante = (mat: THREE.Material, o: { r: number; grueso?: number; rayos?: number; rayo?: number; cubo?: number }) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TorusGeometry(o.r, o.grueso ?? 0.022, 12, 56), mat));
  const n = o.rayos ?? 5;
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n;
    barra(g, mat, [0, 0, 0], [Math.cos(a) * o.r, Math.sin(a) * o.r, 0], o.rayo ?? 0.014, 10);
  }
  const k = o.cubo ?? 0.05;
  const cubo = new THREE.Mesh(new THREE.CylinderGeometry(k, k, k * 1.2, 20), mat);
  cubo.rotation.x = Math.PI / 2;
  g.add(cubo);
  return g;
};

/** Marco redondo de ventana u ojo de buey con tornillos, en el plano XY (mira a +z). El vidrio y lo de afuera van aparte. */
export const marcoRedondo = (marco: THREE.Material, tornillo: THREE.Material, r: number, o: { grueso?: number; tornillos?: number } = {}) => {
  const g = new THREE.Group();
  const gr = o.grueso ?? r * 0.175;
  g.add(new THREE.Mesh(new THREE.TorusGeometry(r + gr * 0.43, gr, 12, 40), marco));
  const n = o.tornillos ?? 10;
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n;
    const t = new THREE.Mesh(new THREE.SphereGeometry(gr * 0.43, 8, 6), tornillo);
    t.position.set(Math.cos(a) * (r + gr * 0.52), Math.sin(a) * (r + gr * 0.52), gr);
    g.add(t);
  }
  return g;
};

/** Escalera marina vertical en el plano XY (peldaños en x), con cable de línea de vida opcional a `cable` metros en +z. */
export const escalera = (mat: THREE.Material, acero: THREE.Material, o: { alto: number; ancho?: number; paso?: number; cable?: number }) => {
  const g = new THREE.Group();
  const w = o.ancho ?? 0.45;
  const paso = o.paso ?? 0.28;
  for (const s of [-1, 1]) barra(g, mat, [(s * w) / 2, 0, 0], [(s * w) / 2, o.alto, 0], 0.022, 6).scale.set(1, 1, 2.2);
  const geo = new THREE.CylinderGeometry(0.016, 0.016, w, 8);
  geo.rotateZ(Math.PI / 2);
  const n = Math.floor(o.alto / paso);
  const inst = new THREE.InstancedMesh(geo, mat, n);
  const mm = new THREE.Matrix4();
  for (let i = 0; i < n; i++) inst.setMatrixAt(i, mm.makeTranslation(0, paso * (i + 0.5), 0));
  g.add(inst);
  if (o.cable !== undefined) {
    barra(g, acero, [0, 0, o.cable], [0, o.alto, o.cable], 0.008, 6);
    for (let y = 1; y < o.alto; y += 8) caja(g, acero, -0.03, 0.03, y - 0.04, y + 0.04, 0, o.cable + 0.01);
  }
  return g;
};

/** Tubo de luz con jaula, a lo largo de z. La luz que da va en la lista de lámparas del video. */
export const lamparaJaula = (foco: THREE.Material, alambre: THREE.Material, largo = 0.33) => {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, largo - 0.07, 4, 12), foco);
  b.rotation.x = Math.PI / 2;
  g.add(b);
  for (const k of [-1, 0, 1]) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.006, 6, 20), alambre);
    t.position.z = k * largo * 0.42;
    g.add(t);
  }
  return g;
};

/** Mosquetón abierto (para un anillo de anclaje) en el plano XY. */
export const mosqueton = (acero: THREE.Material, r = 0.04) => {
  const me = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.175, 8, 18, Math.PI * 1.75), acero);
  me.scale.set(1, 1.6, 1);
  return me;
};

/** Manguera, cable o cuerda que cambia de forma: `poner(puntos)` en cada cuadro. Con el patrón 'franjas' sale rayada. */
export const manguera = (mat: THREE.Material, r = 0.034, segs = 120) => {
  const me = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  me.frustumCulled = false;
  return {
    malla: me,
    poner: (puntos: V3[]) => {
      me.geometry.dispose();
      me.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), segs, r, 10, false);
    },
  };
};
