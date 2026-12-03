// Tú: guantes gruesos de buzo (dedos largos con bandas de hule), mangas con costuras, arnés negro, piernas y botas.
// Nunca se ve tu cara. Copia adaptada de src/pocos/aerogenerador/escena/cuerpo.ts: los brazos salen siempre del hombro
// (hombro → codo → muñeca), ninguna mano queda suelta. Las poses salen de manos.ts.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { base, lin, type Comunes } from './materiales';
import { barra, orientar, type V3 } from './util';
import { AGARRE, aMundo, cuerpo, ESCALA, girar, hombro, manoDer, manoIzq, type Cuerpo, type Mano } from '../manos';
import { conTraje, enAgua } from '../tiempos';

const elipsoide = (grupo: THREE.Object3D, mat: THREE.Material, c: V3, r: V3, seg = 24) => {
  const me = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), mat);
  me.scale.set(...r);
  me.position.set(...c);
  grupo.add(me);
  return me;
};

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

export const construirCuerpo = (c: Comunes) => {
  const g = new THREE.Group();
  const mats: THREE.Material[] = [];
  const m = <T extends THREE.Material>(x: T) => {
    mats.push(x);
    return x;
  };
  const guante = m(base(c, '#3a3e42', 9));
  const hule = m(base(c, '#17191b', 0));
  const manga = m(base(c, '#66201b', 12));
  const rojo = m(base(c, '#66201b', 9));
  const negro = m(base(c, '#141517', 0));
  const acero = m(base(c, '#9aa0a3', 0));
  const bota = m(base(c, '#26282a', 9));

  const izq = crearMano(guante, hule, manga, -1);
  const der = crearMano(guante, hule, manga, 1);
  for (const h of [izq, der]) g.add(h.g, h.brazo, h.antebrazo, h.codo, h.hombro);

  // lápiz (solo mientras marcas la raya)
  const lapiz = new THREE.Group();
  const amar = m(base(c, '#c9962a', 0));
  const punta = m(base(c, '#1a1a1a', 0));
  const made = m(base(c, '#c8a071', 0));
  barra(lapiz, amar, [0, 0, 0.07], [0, 0, -0.075], 0.006, 6);
  const cono = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.018, 6), made);
  cono.rotation.x = -Math.PI / 2;
  cono.position.z = -0.084;
  lapiz.add(cono);
  const pt = new THREE.Mesh(new THREE.SphereGeometry(0.0016, 6, 5), punta);
  pt.position.z = -0.093;
  lapiz.add(pt);
  lapiz.position.set(-0.026, -0.02, -0.085);
  lapiz.rotation.set(0.05, -0.05, 0);
  der.g.add(lapiz);

  // torso y arnés (marco del cuerpo: ojo en el origen, mira a −z)
  const tronco = new THREE.Group();
  elipsoide(tronco, rojo, [0, -0.57, 0.05], [0.2, 0.27, 0.14]);
  for (const s of [-1, 1]) elipsoide(tronco, rojo, [s * 0.17, -0.36, 0.07], [0.1, 0.085, 0.095], 16);
  elipsoide(tronco, rojo, [0, -0.88, 0.06], [0.18, 0.17, 0.13]);
  for (const s of [-1, 1]) elipsoide(tronco, negro, [s * 0.09, -0.57, 0.05], [0.03, 0.274, 0.134], 16);
  elipsoide(tronco, negro, [0, -0.52, 0.05], [0.201, 0.026, 0.143], 20);
  elipsoide(tronco, negro, [0, -0.83, 0.06], [0.185, 0.04, 0.135], 20);
  const argolla = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 18), acero);
  argolla.position.set(0, -0.5, -0.1);
  argolla.rotation.x = -0.5;
  tronco.add(argolla);
  const deps = new THREE.Group();
  const sentado = new THREE.Group();
  const hacerBota = (o: THREE.Object3D, x: number, y: number, z: number) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.11, 0.29, 3, 0.045), bota);
    b.position.set(x, y, z);
    o.add(b);
    const s = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.03, 0.31, 2, 0.012), negro);
    s.position.set(x, y - 0.06, z);
    o.add(s);
  };
  const tramo = (o: THREE.Object3D, a: V3, b: V3, r0: number, r1: number) => {
    const me = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, 1, 22), manga);
    orientar(me, b, a); // arriba del cilindro (r0) en a
    o.add(me);
    elipsoide(o, rojo, a, [r0, r0, r0], 16);
    elipsoide(o, rojo, b, [r1, r1, r1], 16);
  };
  for (const s of [-1, 1]) {
    tramo(deps, [s * 0.1, -0.92, 0.06], [s * 0.11, -1.25, 0.03], 0.095, 0.075);
    tramo(deps, [s * 0.11, -1.25, 0.03], [s * 0.11, -1.5, 0.05], 0.075, 0.062);
    hacerBota(deps, s * 0.11, -1.55, 0.0);
    tramo(sentado, [s * 0.11, -0.84, 0.0], [s * 0.14, -0.79, -0.43], 0.1, 0.078);
    tramo(sentado, [s * 0.14, -0.79, -0.43], [s * 0.14, -1.18, -0.47], 0.078, 0.062);
    hacerBota(sentado, s * 0.14, -1.25, -0.53);
  }
  tronco.add(deps, sentado);
  g.add(tronco);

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
    const S = new THREE.Vector3(...aMundo(cu, hombro(t, lado)));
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
    grupo: g,
    actualizar: (t: number) => {
      const cu = cuerpo(t);
      const traje = conTraje(t);
      (guante.uniforms.uColor.value as THREE.Color).copy(lin(traje ? '#3a3e42' : '#b9b4a6'));
      (hule.uniforms.uColor.value as THREE.Color).copy(lin(traje ? '#17191b' : '#7d7a72'));
      (manga.uniforms.uColor.value as THREE.Color).copy(lin(traje ? '#66201b' : '#3d5068'));
      ponerMano(izq, manoIzq(t), cu, t, -1);
      ponerMano(der, manoDer(t), cu, t, 1);
      lapiz.visible = t > 16.5 && t < 19.8;
      tronco.visible = t >= 39.5;
      const sienta = (t >= 46.3 && !enAgua(t)) || t >= 76.6;
      sentado.visible = sienta;
      deps.visible = !sienta && enAgua(t);
      // hincado o sentado en la campana: el pecho queda más atrás (inclinado), no tapa la escotilla
      tronco.position.set(...aMundo(cu, [0, 0, !enAgua(t) ? (sienta ? 0.06 : 0.2) : 0]));
      tronco.rotation.set(0, (cu.yaw * Math.PI) / 180, 0);
    },
    desechar: () => {
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      mats.forEach((x) => x.dispose());
    },
  };
};
