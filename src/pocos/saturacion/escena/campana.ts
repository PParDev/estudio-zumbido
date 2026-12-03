// Lugar 2: la campana por dentro (ventana redonda, escotilla del piso con el agua a ras) y su exterior en el mar.
import * as THREE from 'three';
import { base, emisor, halo, material, type Comunes } from './materiales';
import { barra, caja, torno, tubo, type V3 } from './util';
import { manometro, valvulita } from './barco';
import { CAMPANA, CAMPANA_MAR, HUECO, R_ESCOTILLA, VENTANA } from '../medidas';
import { LUCES_MAR } from './luz';
import { colorMar, escotillaPiso, seguros, TOCA_AGUA } from '../tiempos';

const cuenta = () => {
  const mats: THREE.Material[] = [];
  const m = <T extends THREE.Material>(x: T) => {
    mats.push(x);
    return x;
  };
  const desechar = (g: THREE.Object3D) => {
    g.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
    mats.forEach((x) => x.dispose());
  };
  return { m, desechar };
};

/** Interior (mismas coordenadas que la cámara del barco). */
export const construirCampana = (c: Comunes) => {
  const g = new THREE.Group();
  const { m, desechar } = cuenta();
  const D = { side: THREE.DoubleSide };
  const pared = m(base(c, '#d3cfc0', 1, D));
  const piso = m(base(c, '#8b8f8c', 8, D));
  const metal = m(base(c, '#8d9294', 8, D));
  const oscuro = m(base(c, '#2c3033', 8));
  const blanco = m(base(c, '#e9e6dc', 0, D));
  const tinta = m(base(c, '#1b1c1d', 0, D));
  const aguja = m(base(c, '#b3271c', 0, D));
  const amarillo = m(base(c, '#b08a1e', 8));
  const negro = m(base(c, '#17181a', 0));
  const rojo = m(base(c, '#8f352c', 8));
  const azul = m(base(c, '#3e5f7e', 8));
  const verde = m(base(c, '#4d6e55', 8));
  const foco = m(emisor(c, '#ffe0ae', 3.2));
  const Z = CAMPANA.z;

  const casca = new THREE.CylinderGeometry(CAMPANA.r, CAMPANA.r, CAMPANA.techo - CAMPANA.piso, 64, 1, true);
  const mc = new THREE.Mesh(casca, pared);
  mc.position.set(0, (CAMPANA.techo + CAMPANA.piso) / 2, Z);
  g.add(mc);
  const domo = new THREE.Mesh(new THREE.SphereGeometry(CAMPANA.r, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), pared);
  domo.scale.y = 0.35;
  domo.position.set(0, CAMPANA.techo, Z);
  g.add(domo);
  const ringGeo = new THREE.RingGeometry(HUECO.r, 1.2, 56);
  ringGeo.rotateX(-Math.PI / 2);
  const rp = new THREE.Mesh(ringGeo, piso);
  rp.position.set(0, CAMPANA.piso, HUECO.z);
  g.add(rp);
  for (const y of [-0.5, 0.75]) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(CAMPANA.r - 0.01, 0.025, 8, 56), metal);
    t.rotation.x = Math.PI / 2;
    t.position.set(0, y, Z);
    g.add(t);
  }
  // escotilla lateral (de donde llegas)
  const tl = new THREE.Mesh(new THREE.TorusGeometry(R_ESCOTILLA + 0.02, 0.04, 10, 44), metal);
  tl.position.set(0, 0, -4.17);
  g.add(tl);

  // ventana redonda
  const zv = Z - CAMPANA.r;
  const marco = new THREE.Mesh(new THREE.TorusGeometry(VENTANA.r + 0.02, 0.04, 12, 48), metal);
  marco.position.set(0, VENTANA.y, zv + 0.03);
  g.add(marco);
  const cuello = new THREE.CylinderGeometry(VENTANA.r, VENTANA.r, 0.14, 40, 1, true);
  cuello.rotateX(Math.PI / 2);
  const mcu = new THREE.Mesh(cuello, metal);
  mcu.position.set(0, VENTANA.y, zv - 0.04);
  g.add(mcu);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 6), oscuro);
    t.rotation.x = Math.PI / 2;
    t.position.set(Math.cos(a) * (VENTANA.r + 0.022), VENTANA.y + Math.sin(a) * (VENTANA.r + 0.022), zv + 0.075);
    g.add(t);
  }
  const mar = m(material('VENTANA', c, { uMar: { value: new THREE.Vector3() } }));
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), mar);
  pm.position.set(0, VENTANA.y, zv - 0.25);
  g.add(pm);

  // paneles con válvulas, mangueras enrolladas, botellas, banca
  caja(g, metal, -0.62, -0.4, 0.45, 0.85, -5.62, -5.58);
  const mgn = { caja: oscuro, cara: blanco, tinta, aguja };
  const mira = (x: number, y: number): V3 => [x * 0.3, y * 0.6, -4.8];
  manometro(g, [-0.5, 0.74, -5.52], mira(-0.5, 0.74), 0.06, mgn, 70);
  manometro(g, [-0.5, 0.56, -5.52], mira(-0.5, 0.56), 0.05, mgn, 20);
  manometro(g, [0.47, 0.7, -5.64], mira(0.47, 0.7), 0.055, mgn, 120);
  valvulita(g, metal, rojo, [0.42, 0.48, -5.68], mira(0.42, 0.48), 0.045);
  valvulita(g, metal, azul, [0.55, 0.36, -5.6], mira(0.55, 0.36), 0.045);
  valvulita(g, metal, verde, [-0.46, 0.26, -5.66], mira(-0.46, 0.26), 0.05);
  valvulita(g, metal, rojo, [-0.48, 0.06, -5.65], mira(-0.48, 0.06), 0.045);
  g.add(new THREE.Mesh(tubo([[-0.46, 0.26, -5.72], [-0.46, 0.06, -5.72], [-0.5, -0.3, -5.7], [-0.6, -0.8, -5.6]], 0.016, 30), azul));
  g.add(new THREE.Mesh(tubo([[0.42, 0.48, -5.74], [0.4, 0.1, -5.76], [0.45, -0.4, -5.74], [0.5, -1.05, -5.7]], 0.018, 30), amarillo));
  g.add(new THREE.Mesh(tubo([[-0.5, 0.8, -5.62], [-0.2, 0.92, -5.75], [0.2, 0.9, -5.78], [0.45, 0.76, -5.7]], 0.014, 30), metal));
  for (let i = 0; i < 5; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.23 - (i % 2) * 0.015, 0.024, 8, 40), i % 2 ? negro : amarillo);
    t.position.set(0.8 - i * 0.034, -0.25 + (i % 2) * 0.01, -4.95);
    t.rotation.y = Math.PI / 2;
    g.add(t);
  }
  for (const [k, z] of [-5.15, -5.32, -4.98].entries()) {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.4, 5, 18), [verde, metal, metal][k]);
    b.position.set(-0.74 + k * 0.01, -0.72, z);
    g.add(b);
  }
  caja(g, azul, 0.5, 0.86, -0.7, -0.65, -5.35, -4.6);
  for (const z of [-5.3, -4.65]) barra(g, metal, [0.55, -1.1, z], [0.55, -0.7, z], 0.018);
  const f1 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), foco);
  f1.position.set(0.1, 1.1, -4.9);
  g.add(f1);
  const f2 = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), foco);
  f2.position.set(0.66, 0.52, -4.5);
  g.add(f2);

  // hueco del piso: brocal, agua, tapa y seguros
  const br = new THREE.Mesh(new THREE.CylinderGeometry(HUECO.r, HUECO.r, 0.22, 48, 1, true), metal);
  br.position.set(0, CAMPANA.piso - 0.1, HUECO.z);
  g.add(br);
  const labio = new THREE.Mesh(new THREE.TorusGeometry(HUECO.r + 0.015, 0.026, 10, 48), oscuro);
  labio.rotation.x = Math.PI / 2;
  labio.position.set(0, CAMPANA.piso + 0.005, HUECO.z);
  g.add(labio);
  const sup = m(material('SUPERFICIE', c, { uToca: { value: TOCA_AGUA } }));
  const aguaG = new THREE.CircleGeometry(HUECO.r, 48);
  aguaG.rotateX(-Math.PI / 2);
  const ag = new THREE.Mesh(aguaG, sup);
  ag.position.set(0, HUECO.agua, HUECO.z);
  g.add(ag);
  const tapa = new THREE.Group();
  tapa.position.set(0, CAMPANA.piso, HUECO.bisagra);
  const cen = HUECO.z - HUECO.bisagra;
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(HUECO.r + 0.02, HUECO.r + 0.02, 0.05, 48), metal);
  disco.position.set(0, 0.04, cen);
  tapa.add(disco);
  const dom = new THREE.Mesh(new THREE.SphereGeometry(0.27, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), piso);
  dom.scale.y = 0.2;
  dom.position.set(0, 0.062, cen);
  tapa.add(dom);
  for (const r of [0.31, 0.16]) {
    const a2 = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 40), oscuro);
    a2.rotation.x = Math.PI / 2;
    a2.position.set(0, 0.013, cen);
    tapa.add(a2);
  }
  // asa al frente
  barra(tapa, rojo, [-0.17, 0.1, 0.64], [0.17, 0.1, 0.64], 0.014, 10);
  for (const x of [-0.17, 0.17]) barra(tapa, rojo, [x, 0.04, 0.6], [x, 0.1, 0.64], 0.012, 8);
  caja(tapa, oscuro, -0.12, 0.12, 0.0, 0.07, -0.04, 0.06);
  g.add(tapa);
  const segs = [-1, 1].map((s) => {
    const o = new THREE.Group();
    o.position.set(s * 0.25, CAMPANA.piso + 0.06, HUECO.z + 0.3);
    barra(o, oscuro, [0, -0.06, 0], [0, 0.04, 0], 0.022, 10);
    caja(o, amarillo, -0.022, 0.022, 0.015, 0.045, -0.13, 0.04);
    g.add(o);
    return o;
  });

  return {
    grupo: g,
    actualizar: (t: number) => {
      const cm = t < 34.9 ? [0.035, 0.045, 0.045] : colorMar(t);
      (mar.uniforms.uMar.value as THREE.Vector3).set(cm[0], cm[1], cm[2]);
      tapa.rotation.x = (-escotillaPiso(t) * Math.PI) / 180;
      const s = seguros(t);
      segs[0].rotation.y = s * 1.9;
      segs[1].rotation.y = -s * 1.9;
    },
    desechar: () => desechar(g),
  };
};

/** La campana desde afuera, en el mar: cápsula en un marco con tres luces amarillas y su cable. */
export const construirCampanaMar = (c: Comunes) => {
  const g = new THREE.Group();
  const { m, desechar } = cuenta();
  const blanco = m(base(c, '#c9c6b8', 8));
  const marco = m(base(c, '#b98d1c', 8));
  const metal = m(base(c, '#6f7577', 8));
  const negro = m(base(c, '#1b1c1e', 0));
  const foco = m(emisor(c, '#ffd27a', 5));
  const calido = m(emisor(c, '#ffc679', 0.9));
  const hl = m(halo(c, '#ffc76a', 0.34, 0.06));
  const hg = m(halo(c, '#9a9c80', 0.028, 0.04));
  const b = new THREE.Group();
  b.position.set(...CAMPANA_MAR);
  g.add(b);
  b.add(new THREE.Mesh(torno([[0.0, -0.95], [0.5, -0.95], [0.9, -0.75], [0.95, -0.4], [0.95, 0.5], [0.85, 0.85], [0.45, 1.1], [0.0, 1.15]], 40), blanco));
  for (const y of [-0.45, 0.5]) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.965, 0.035, 8, 48), metal);
    t.rotation.x = Math.PI / 2;
    t.position.y = y;
    b.add(t);
  }
  // boca de abajo con la luz de adentro
  const boca = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 40, 1, true), m(base(c, '#8b8f8c', 8, { side: THREE.DoubleSide })));
  boca.position.y = -1.05;
  b.add(boca);
  const luz = new THREE.Mesh(new THREE.CircleGeometry(0.36, 36), calido);
  luz.rotation.x = Math.PI / 2;
  luz.position.y = -1.12;
  b.add(luz);
  // ventana
  const v = new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), calido);
  v.position.set(0, 0.15, -0.965);
  v.rotation.y = Math.PI;
  b.add(v);
  const av = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 8, 32), metal);
  av.position.set(0, 0.15, -0.96);
  b.add(av);
  // marco
  for (const y of [-1.25, 1.35]) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.06, 10, 4), marco);
    t.rotation.set(Math.PI / 2, 0, Math.PI / 4);
    t.position.y = y;
    b.add(t);
  }
  for (const x of [-0.88, 0.88]) for (const z of [-0.88, 0.88]) barra(b, marco, [x, -1.25, z], [x, 1.35, z], 0.055, 10);
  for (const x of [-0.88, 0.88]) barra(b, marco, [x, 1.35, -0.88], [0, 1.75, 0], 0.04, 8);
  for (const x of [-0.88, 0.88]) barra(b, marco, [x, 1.35, 0.88], [0, 1.75, 0], 0.04, 8);
  // botellas
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + 0.3;
    const bo = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.9, 5, 16), i % 2 ? metal : blanco);
    bo.position.set(Math.cos(a) * 1.07, 0.05, Math.sin(a) * 1.07);
    b.add(bo);
  }
  barra(b, negro, [0, 1.7, 0], [0.3, 40, 0.4], 0.035, 8);
  barra(b, negro, [0.35, 1.2, 0.2], [0.8, 40, 0.6], 0.05, 8);
  // luces y halos
  const halos: THREE.Mesh[] = [];
  for (const p of LUCES_MAR) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), foco);
    f.position.set(...p);
    g.add(f);
    const tapaL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.14, 16), negro);
    tapaL.position.set(p[0], p[1] + 0.11, p[2]);
    g.add(tapaL);
    const h = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.0), hl);
    h.position.set(...p);
    g.add(h);
    halos.push(h);
  }
  const hh = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), hg);
  hh.position.set(CAMPANA_MAR[0], CAMPANA_MAR[1] - 0.8, CAMPANA_MAR[2]);
  g.add(hh);
  halos.push(hh);
  const hb = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), m(halo(c, '#ffbf70', 0.12, 0.06)));
  hb.position.set(CAMPANA_MAR[0], CAMPANA_MAR[1] - 1.2, CAMPANA_MAR[2]);
  g.add(hb);
  halos.push(hb);
  return {
    grupo: g,
    actualizar: (cam: THREE.Vector3) => halos.forEach((h) => h.lookAt(cam)),
    desechar: () => desechar(g),
  };
};
