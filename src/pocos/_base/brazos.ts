// Tus manos y brazos: guante de dedos largos y brazo hombro → codo → muñeca (ninguna mano queda suelta en el aire).
// Las poses salen de manos.ts; los materiales los da el video.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { elipsoide, type V3 } from './util';
import { AGARRE, aMundo, ESCALA, girar, type Cuerpo, type Mano } from './manos';

/** Cápsula a lo largo de −z que empieza en z = 0 (una falange). */
const falange = (g: THREE.Object3D, mat: THREE.Material, banda: THREE.Material, r: number, largo: number) => {
  const geo = new THREE.CapsuleGeometry(r, Math.max(0.001, largo - r), 5, 14);
  geo.rotateX(Math.PI / 2);
  geo.translate(0, 0, -largo / 2);
  g.add(new THREE.Mesh(geo, mat));
  // banda de hule en la coyuntura
  const b = new THREE.Mesh(new THREE.TorusGeometry(r * 0.9, r * 0.2, 6, 16), banda);
  b.position.z = -0.002;
  g.add(b);
};

type ManoMalla = { g: THREE.Group; dedos: THREE.Group[]; medios: THREE.Group[]; puntas: THREE.Group[]; pul: THREE.Group; punPul: THREE.Group; brazo: THREE.Mesh; antebrazo: THREE.Mesh; codo: THREE.Mesh; hombro: THREE.Mesh };

const crearMano = (guante: THREE.Material, hule: THREE.Material, manga: THREE.Material, lado: -1 | 1): ManoMalla => {
  const g = new THREE.Group();
  const dedos: THREE.Group[] = [];
  const medios: THREE.Group[] = [];
  const puntas: THREE.Group[] = [];
  // palma: bloque redondeado, más ancha en los nudillos; los dedos apuntan a −z y la palma mira a −y
  const dorso = new THREE.Mesh(new RoundedBoxGeometry(0.084, 0.034, 0.088, 4, 0.016), guante);
  dorso.position.set(0, 0, -0.05);
  g.add(dorso);
  const palma = new THREE.Mesh(new RoundedBoxGeometry(0.074, 0.012, 0.074, 3, 0.006), hule);
  palma.position.set(0, -0.0165, -0.052);
  g.add(palma);
  elipsoide(g, guante, [0, 0.0, -0.014], [0.034, 0.02, 0.03], 16);
  const placa = new THREE.Mesh(new RoundedBoxGeometry(0.058, 0.008, 0.04, 3, 0.004), hule); // refuerzo del dorso
  placa.position.set(0, 0.0175, -0.05);
  g.add(placa);
  // el índice queda junto al pulgar (−lado)
  const xs = [-0.0324, -0.0108, 0.0108, 0.0324].map((x) => x * lado);
  const largos = [0.94, 1.04, 0.98, 0.8];
  xs.forEach((x, k) => {
    const L = largos[k];
    const d = new THREE.Group();
    d.position.set(x, 0.0, -0.09);
    d.rotation.y = -(x / 0.0324) * 0.1;
    falange(d, guante, hule, 0.0112, 0.046 * L);
    const m = new THREE.Group();
    m.position.z = -0.043 * L;
    falange(m, guante, hule, 0.0106, 0.036 * L);
    const p = new THREE.Group();
    p.position.z = -0.033 * L;
    falange(p, guante, hule, 0.01, 0.031 * L);
    m.add(p);
    d.add(m);
    g.add(d);
    dedos.push(d);
    medios.push(m);
    puntas.push(p);
  });
  // pulgar separado
  const pul = new THREE.Group();
  pul.position.set(-lado * 0.034, -0.008, -0.026);
  pul.rotation.set(-0.15, lado * 0.8, 0);
  falange(pul, guante, hule, 0.0145, 0.052);
  const punPul = new THREE.Group();
  punPul.position.z = -0.048;
  falange(punPul, guante, hule, 0.012, 0.036);
  pul.add(punPul);
  g.add(pul);
  // puño del guante que entra en la manga, con su aro
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.044, 0.06, 20), guante);
  p.rotation.x = Math.PI / 2;
  p.position.set(0, 0, 0.018);
  g.add(p);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.0075, 8, 24), hule);
  aro.position.set(0, 0, 0.048);
  g.add(aro);
  g.scale.setScalar(ESCALA);
  const brazo = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.062, 1, 22), manga);
  const antebrazo = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.053, 1, 22), manga);
  const codo = new THREE.Mesh(new THREE.SphereGeometry(0.062, 20, 14), manga);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.08, 22, 16), manga);
  return { g, dedos, medios, puntas, pul, punPul, brazo, antebrazo, codo, hombro: bola };
};

const Q = (d: V3, n: V3) => {
  const z = new THREE.Vector3(...d).normalize().negate();
  const y = new THREE.Vector3(...n).negate();
  y.addScaledVector(z, -y.dot(z)).normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
};

/** Punto que aprieta una mano, en el mundo. */
export const puntoDeAgarre = (m: Mano): V3 => {
  const q = Q(m.a.d, m.a.n).slerp(Q(m.b.d, m.b.n), m.k);
  const v = new THREE.Vector3(...AGARRE).multiplyScalar(ESCALA).applyQuaternion(q);
  return [m.pos[0] + v.x, m.pos[1] + v.y, m.pos[2] + v.z];
};
/** Muñeca (puño del traje), en el mundo. */
export const puno = (m: Mano): V3 => {
  const q = Q(m.a.d, m.a.n).slerp(Q(m.b.d, m.b.n), m.k);
  const v = new THREE.Vector3(0, 0.02, 0.06).multiplyScalar(ESCALA).applyQuaternion(q);
  return [m.pos[0] + v.x, m.pos[1] + v.y, m.pos[2] + v.z];
};

const HUESO = 0.315;

export type MaterialesBrazo = { guante: THREE.Material; hule: THREE.Material; manga: THREE.Material };
export type Manos = { izq: (t: number) => Mano; der: (t: number) => Mano; cuerpo: (t: number) => Cuerpo; hombro: (t: number, lado: -1 | 1) => V3 };

/** Las dos manos con sus brazos. `izq.g` y `der.g` sirven para colgar algo de la mano (un lápiz, una herramienta). */
export const construirBrazos = (mats: MaterialesBrazo, manos: Manos) => {
  const grupo = new THREE.Group();
  const izq = crearMano(mats.guante, mats.hule, mats.manga, -1);
  const der = crearMano(mats.guante, mats.hule, mats.manga, 1);
  for (const h of [izq, der]) grupo.add(h.g, h.brazo, h.antebrazo, h.codo, h.hombro);
  const ejeY = new THREE.Vector3(0, 1, 0);
  const tubo = (me: THREE.Mesh, desde: THREE.Vector3, hasta: THREE.Vector3) => {
    const d = desde.clone().sub(hasta);
    const l = Math.max(1e-4, d.length());
    me.scale.set(1, l, 1);
    me.position.copy(desde).add(hasta).multiplyScalar(0.5);
    me.quaternion.setFromUnitVectors(ejeY, d.divideScalar(l)); // arriba (radio grueso) hacia `desde`
  };
  const ponerMano = (h: ManoMalla, mano: Mano, cu: Cuerpo, t: number, lado: -1 | 1) => {
    h.g.position.set(...mano.pos);
    h.g.quaternion.copy(Q(mano.a.d, mano.a.n)).slerp(Q(mano.b.d, mano.b.n), mano.k);
    const muneca = new THREE.Vector3(0, 0, 0.045).multiplyScalar(ESCALA).applyQuaternion(h.g.quaternion).add(h.g.position);
    const S = new THREE.Vector3(...aMundo(cu, manos.hombro(t, lado)));
    const eje = muneca.clone().sub(S);
    const dist = eje.length();
    eje.normalize();
    // codo: hacia abajo y afuera
    const polo = new THREE.Vector3(...girar(cu, [lado * 0.55, -1, 0.25]));
    polo.addScaledVector(eje, -polo.dot(eje)).normalize();
    const alto = Math.sqrt(Math.max(0.0004, HUESO * HUESO - (dist * dist) / 4));
    const C = S.clone().addScaledVector(eje, dist / 2).addScaledVector(polo, alto);
    tubo(h.brazo, S, C);
    tubo(h.antebrazo, C, muneca);
    h.codo.position.copy(C);
    h.hombro.position.copy(S);
    h.dedos.forEach((d, i) => {
      const e = 1 + i * 0.05;
      d.rotation.x = -0.1 - i * 0.03 - mano.g * 0.85 * e;
      h.medios[i].rotation.x = -0.14 - mano.g * 1.05 * e;
      h.puntas[i].rotation.x = -0.1 - mano.g * 0.75 * e;
    });
    h.pul.rotation.x = -0.15 - mano.g * 0.6;
    h.punPul.rotation.x = -0.08 - mano.g * 0.6;
  };

  return {
    grupo,
    izq,
    der,
    actualizar: (t: number) => {
      const cu = manos.cuerpo(t);
      ponerMano(izq, manos.izq(t), cu, t, -1);
      ponerMano(der, manos.der(t), cu, t, 1);
    },
  };
};
