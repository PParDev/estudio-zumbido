// Tú: guantes de trabajo gris oscuro con palma de hule, mangas de overol azul marino liso, arnés amarillo/negro con
// argolla de esternón, botas de seguridad; freno anticaídas en el cable y cola de amarre con mosquetón.
// Nunca se ve tu cara (la cámara es el casco). Las poses salen de manos.ts.
import * as THREE from 'three';
import { base, type Comunes } from './materiales';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { barra, caja, orientar, type V3 } from './util';
import { aMundo, asomado, cuerpo, freno, manoDer, manoIzq, mosqueton, type Mano } from '../manos';
import { zCable } from '../medidas';

const elipsoide = (grupo: THREE.Object3D, mat: THREE.Material, c: V3, r: V3, seg = 24) => {
  const me = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), mat);
  me.scale.set(...r);
  me.position.set(...c);
  grupo.add(me);
  return me;
};

/** Cápsula a lo largo de −z que empieza en z = 0 (un segmento de dedo). */
const segmento = (r: number, largo: number) => {
  const geo = new THREE.CapsuleGeometry(r, Math.max(0.001, largo - 2 * r), 4, 10);
  geo.rotateX(Math.PI / 2);
  geo.translate(0, 0, -largo / 2 + r * 0.6);
  return geo;
};

type ManoMalla = { g: THREE.Group; dedos: THREE.Group[]; puntas: THREE.Group[]; pul: THREE.Group; punPul: THREE.Group; manga: THREE.Mesh };

const crearMano = (guante: THREE.Material, palma: THREE.Material, puno: THREE.Material, manga: THREE.Material, lado: -1 | 1): ManoMalla => {
  const g = new THREE.Group();
  const dedos: THREE.Group[] = [];
  const puntas: THREE.Group[] = [];
  // dorso y palma redondeados (los dedos apuntan a −z, la palma mira a −y); un poco más ancho en los nudillos
  elipsoide(g, guante, [0, 0.004, -0.05], [0.045, 0.019, 0.058], 20); // dorso, se angosta hacia la muñeca
  elipsoide(g, guante, [0, 0.005, -0.086], [0.046, 0.016, 0.022], 16); // línea de los nudillos
  elipsoide(g, palma, [0, -0.007, -0.056], [0.042, 0.013, 0.054], 18); // palma de hule
  // nudillos: bultos en el dorso
  // índice junto al pulgar: el pulgar va del lado de adentro (−lado)
  const xs = [-0.0315, -0.0105, 0.0105, 0.0315].map((x) => x * lado);
  const largos = [0.9, 1.0, 0.93, 0.76]; // índice, medio, anular, meñique
  xs.forEach((x, k) => {
    elipsoide(g, guante, [x, 0.016, -0.092], [0.0112, 0.008, 0.011], 10);
    const d = new THREE.Group();
    d.position.set(x, 0.003, -0.099);
    d.rotation.y = -(x / 0.0315) * 0.05;
    const L = largos[k];
    d.add(new THREE.Mesh(segmento(0.0104, 0.056 * L), guante));
    const p = new THREE.Group();
    p.position.z = -0.05 * L;
    p.add(new THREE.Mesh(segmento(0.0096, 0.044 * L), guante));
    d.add(p);
    g.add(d);
    dedos.push(d);
    puntas.push(p);
  });
  // pulgar separado, del lado de adentro, un poco abajo de la palma
  const pul = new THREE.Group();
  pul.position.set(-lado * 0.04, -0.006, -0.028);
  pul.rotation.set(-0.2, lado * 0.85, -lado * 0.35);
  pul.add(new THREE.Mesh(segmento(0.0125, 0.04), guante));
  const punPul = new THREE.Group();
  punPul.position.z = -0.036;
  punPul.add(new THREE.Mesh(segmento(0.0112, 0.03), guante));
  pul.add(punPul);
  elipsoide(g, guante, [-lado * 0.03, -0.004, -0.03], [0.018, 0.016, 0.026], 12); // base del pulgar
  g.add(pul);
  // puño del guante con su tira y manga
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.046, 0.07, 18), puno);
  p.rotation.x = Math.PI / 2;
  p.position.set(0, 0.004, 0.03);
  g.add(p);
  const tira = new THREE.Mesh(new THREE.CylinderGeometry(0.0455, 0.0465, 0.022, 18), palma); // tira del puño
  tira.rotation.x = Math.PI / 2;
  tira.position.set(0, 0.004, 0.022);
  g.add(tira);
  g.scale.setScalar(1.22);
  // manga: de la muñeca al hombro (v3), en el mundo; radio de abajo = muñeca
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.06, 1, 18), manga);
  return { g, dedos, puntas, pul, punPul, manga: m };
};

export const construirCuerpo = (c: Comunes) => {
  const g = new THREE.Group();
  const mats: THREE.Material[] = [];
  const m = <T extends THREE.Material>(x: T) => {
    mats.push(x);
    return x;
  };
  const guante = m(base(c, '#5a5e63', 9));
  const palma = m(base(c, '#1e2023', 0));
  const puno = m(base(c, '#2b2d30', 0));
  const azul = m(base(c, '#24304e', 9));
  const amarillo = m(base(c, '#d8b21a', 0));
  const negro = m(base(c, '#121314', 0));
  const acero = m(base(c, '#9aa0a3', 0));
  const bota = m(base(c, '#3a3029', 9));
  const suela = m(base(c, '#151413', 0));
  const cuerda = m(base(c, '#c2541c', 0));

  const izq = crearMano(guante, palma, puno, azul, -1);
  const der = crearMano(guante, palma, puno, azul, 1);
  g.add(izq.g, der.g, izq.manga, der.manga);

  // torso, arnés, piernas y botas (marco del cuerpo: ojo en el origen, mira a −z). Formas redondas: desde el casco
  // se ve el pecho con las correas amarillas, la argolla del esternón y, más allá, las punteras de las botas.
  const tronco = new THREE.Group();
  elipsoide(tronco, azul, [0, -0.57, 0.03], [0.19, 0.27, 0.13]); // pecho
  for (const s of [-1, 1]) elipsoide(tronco, azul, [s * 0.165, -0.37, 0.06], [0.095, 0.08, 0.09], 16); // hombros
  elipsoide(tronco, azul, [0, -0.93, 0.04], [0.17, 0.18, 0.12]); // cadera
  for (const s of [-1, 1]) elipsoide(tronco, amarillo, [s * 0.085, -0.57, 0.03], [0.026, 0.273, 0.123], 16); // tirantes
  elipsoide(tronco, negro, [0, -0.5, 0.03], [0.189, 0.02, 0.132], 20); // correa de pecho
  elipsoide(tronco, negro, [0, -0.87, 0.04], [0.163, 0.032, 0.117], 20); // cinturón
  const argolla = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 18), acero);
  argolla.position.set(0, -0.455, -0.1);
  argolla.rotation.x = -0.5;
  tronco.add(argolla);
  for (const x of [-0.1, 0.1]) {
    const pierna = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.5, 4, 14), azul);
    pierna.position.set(x, -1.25, 0.02);
    tronco.add(pierna);
    const pernera = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 20), amarillo);
    pernera.rotation.x = Math.PI / 2;
    pernera.position.set(x, -1.05, 0.02);
    tronco.add(pernera);
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.12, 0.29, 3, 0.045), bota);
    b.position.set(x, -1.58, -0.06);
    tronco.add(b);
    const sl = new THREE.Mesh(new RoundedBoxGeometry(0.125, 0.03, 0.3, 2, 0.012), suela);
    sl.position.set(x, -1.64, -0.06);
    tronco.add(sl);
  }
  g.add(tronco);

  // freno anticaídas (del tamaño de un puño) y cola de amarre con mosquetón
  const fr = new THREE.Group();
  caja(fr, acero, -0.035, 0.035, -0.06, 0.06, -0.03, 0.03);
  caja(fr, amarillo, -0.03, 0.03, 0.0, 0.03, 0.03, 0.045);
  barra(fr, acero, [0, -0.06, 0.03], [0, -0.1, 0.06], 0.008, 6);
  g.add(fr);
  const lineaFreno = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), negro);
  g.add(lineaFreno);
  const mosq = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.007, 8, 18, Math.PI * 1.75), acero);
  mosq.scale.set(1, 1.6, 1);
  g.add(mosq);
  const cola = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1, 6), cuerda);
  g.add(cola);

  const ejeY = new THREE.Vector3(0, 1, 0);
  /** hombro: de dónde sale el brazo, en el mundo (así ninguna mano queda suelta). */
  const ponerMano = (h: ManoMalla, mano: Mano, hombro: V3) => {
    h.g.position.set(...mano.pos);
    const e = new THREE.Euler((mano.rot[0] * Math.PI) / 180, (mano.rot[1] * Math.PI) / 180, (mano.rot[2] * Math.PI) / 180, 'YXZ');
    const qb = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (mano.yaw * Math.PI) / 180);
    h.g.quaternion.copy(qb.multiply(new THREE.Quaternion().setFromEuler(e)));
    const muneca = new THREE.Vector3(0, 0.004, 0.045).multiplyScalar(1.22).applyQuaternion(h.g.quaternion).add(h.g.position);
    const brazo = new THREE.Vector3(...hombro).sub(muneca);
    h.manga.scale.set(1, brazo.length(), 1);
    h.manga.position.copy(muneca).addScaledVector(brazo, 0.5);
    h.manga.quaternion.setFromUnitVectors(ejeY, brazo.normalize());
    h.dedos.forEach((d, i) => {
      const extra = 1 + i * 0.06; // el meñique cierra un poco más
      d.rotation.x = -0.12 - i * 0.04 - mano.g * 0.95 * extra;
      h.puntas[i].rotation.x = -0.15 - mano.g * 1.25 * extra;
    });
    h.pul.rotation.x = -0.2 - mano.g * 0.55;
    h.punPul.rotation.x = -0.1 - mano.g * 0.7;
  };

  return {
    grupo: g,
    actualizar: (t: number) => {
      const cu = cuerpo(t);
      // asomado a la orilla del techo (65.3–70.3): la cabeza sale del techo y el cuerpo queda atrás, fuera de cuadro
      const asoma = asomado(t);
      const hombro = (l: -1 | 1) => aMundo(cu, [l * 0.165, -0.37, 0.06]);
      ponerMano(izq, manoIzq(t), hombro(-1));
      const md = manoDer(t);
      ponerMano(der, md, hombro(1));
      tronco.position.set(...cu.pos);
      tronco.visible = !(t >= 65.3 && t < 70.3);
      for (const h of [izq, der]) h.g.visible = h.manga.visible = tronco.visible; // asomado: vista limpia del aspa
      cola.visible = tronco.visible;
      tronco.rotation.set(0, (cu.yaw * Math.PI) / 180, 0);
      const pecho = aMundo(cu, [0, -0.46, -0.1]);
      // freno
      const f = freno(t);
      let pf: V3;
      if (f.donde === 'mano') pf = [md.pos[0], md.pos[1] - 0.02, md.pos[2] - 0.05];
      else if (f.donde === 'cable') pf = [0, f.y, zCable(f.y) + 0.035];
      else pf = aMundo(cu, [0, -0.56, -0.15]);
      fr.position.set(...pf);
      fr.rotation.set(0, f.donde === 'cable' ? 0 : (cu.yaw * Math.PI) / 180, 0);
      const conectado = t < 28.2 || (t >= 31.4 && t < 38.0);
      lineaFreno.visible = conectado;
      if (conectado) orientar(lineaFreno, [pf[0], pf[1] - 0.08, pf[2] + 0.05], pecho);
      // mosquetón y cola
      const an = mosqueton(t);
      const pm: V3 = an ?? aMundo(cu, [0.08, -0.88, -0.11]);
      mosq.position.set(pm[0], pm[1] - (an ? 0.04 : 0), pm[2]);
      mosq.rotation.set(0, (cu.yaw * Math.PI) / 180, 0.3);
      const ca = aMundo(cu, [0.03, -0.47, -0.11]);
      const cb = aMundo(cu, [-0.5, -0.35, 0.2]);
      const pc: V3 = [ca[0] + (cb[0] - ca[0]) * asoma, ca[1] + (cb[1] - ca[1]) * asoma, ca[2] + (cb[2] - ca[2]) * asoma];
      orientar(cola, pc, [pm[0], pm[1] - 0.06, pm[2]]);
    },
    desechar: () => {
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      mats.forEach((x) => x.dispose());
    },
  };
};
