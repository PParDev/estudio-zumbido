// Lugar 1: la cámara del barco (cilindro a lo largo de z) y el túnel hacia la campana. Todo con primitivas.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { base, emisor, type Comunes } from './materiales';
import { barra, caja, mulberry, tubo, type V3 } from './util';
import { ESCLUSA, LITERA, MANOMETRO, OJO_BUEY, PISO, RAYAS, R_ESCOTILLA, R_TUBO, Z_ATRAS, Z_FONDO } from '../medidas';
import { posCharola } from '../manos';
import { puertaEsclusa, suave, volanteEsclusa } from '../tiempos';

/** Punto sobre la pared curva a un ángulo (grados; 0 = +x, 90 = arriba). */
const enPared = (ang: number, z: number, r = R_TUBO): V3 => [r * Math.cos((ang * Math.PI) / 180), r * Math.sin((ang * Math.PI) / 180), z];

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

/** Cobija o tela arrugada: plano con bultos. */
const arrugas = (w: number, l: number, alto: number, seed: number) => {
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

export const construirBarco = (c: Comunes) => {
  const g = new THREE.Group();
  const mats: THREE.Material[] = [];
  const m = <T extends THREE.Material>(x: T) => {
    mats.push(x);
    return x;
  };
  const D = { side: THREE.DoubleSide };
  const pared = m(base(c, '#cfc8b4', 1, D));
  const costilla = m(base(c, '#b9b19c', 8));
  const metal = m(base(c, '#8d9294', 8));
  const oscuro = m(base(c, '#33373a', 8));
  const rejilla = m(base(c, '#7a7f80', 2, D));
  const colchon = m(base(c, '#4d6378', 11));
  const cobija = m(base(c, '#5c6a58', 11, D));
  const cobija2 = m(base(c, '#7a5a44', 11, D));
  const almohada = m(base(c, '#b8b5aa', 11));
  const cortina = m(base(c, '#3f5a60', 9, D));
  const azul = m(base(c, '#3e5f7e', 8));
  const verde = m(base(c, '#4d6e55', 8));
  const ocre = m(base(c, '#a08136', 8));
  const rojo = m(base(c, '#8f352c', 8));
  const blanco = m(base(c, '#e9e6dc', 0, D));
  const tinta = m(base(c, '#1b1c1d', 0, D));
  const aguja = m(base(c, '#b3271c', 0, D));
  const lapiz = m(base(c, '#2e2d2c', 0, D));
  const foco = m(emisor(c, '#ffe2b4', 3.2));
  const vidrio = m(emisor(c, '#a9bfc4', 0.55));
  const sombra = m(emisor(c, '#0c1013', 1));
  const casco = m(emisor(c, '#b5622a', 0.28));
  const mgn = { caja: metal, cara: blanco, tinta, aguja };

  // casco del tubo y tapas
  const casca = new THREE.CylinderGeometry(R_TUBO, R_TUBO, Z_ATRAS - Z_FONDO, 64, 1, true);
  casca.rotateX(Math.PI / 2);
  g.add(new THREE.Mesh(casca, pared));
  for (const z of [Z_FONDO, Z_ATRAS]) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(R_TUBO, 48), pared);
    d.position.z = z;
    g.add(d);
  }
  for (let z = -2.7; z <= 2.8; z += 1.1) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(R_TUBO - 0.015, 0.032, 8, 64), costilla);
    t.position.z = z;
    g.add(t);
  }
  // piso de rejilla
  const medio = Math.sqrt(R_TUBO * R_TUBO - PISO * PISO);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(medio * 2, Z_ATRAS - Z_FONDO), rejilla);
  piso.rotation.x = -Math.PI / 2;
  piso.position.set(0, PISO, 0);
  g.add(piso);
  caja(g, oscuro, -0.4, 0.4, PISO - 0.3, PISO - 0.25, Z_FONDO, Z_ATRAS);

  // literas: dos por lado
  for (const s of [-1, 1])
    for (const [k, y] of [LITERA.abajo, LITERA.arriba].entries()) {
      const x0 = s < 0 ? -LITERA.x1 : LITERA.x0;
      const x1 = s < 0 ? -LITERA.x0 : LITERA.x1;
      const cz = (LITERA.z0 + LITERA.z1) / 2;
      const cx = (x0 + x1) / 2;
      caja(g, colchon, x0, x1, y - 0.146, y - 0.115, LITERA.z0, LITERA.z1);
      caja(g, costilla, x0, x0 + 0.03, y - 0.17, y - 0.1, LITERA.z0, LITERA.z1);
      caja(g, costilla, x1 - 0.03, x1, y - 0.17, y - 0.1, LITERA.z0, LITERA.z1);
      const col = new THREE.Mesh(new RoundedBoxGeometry(x1 - x0 - 0.02, 0.115, LITERA.z1 - LITERA.z0 - 0.02, 4, 0.04), colchon);
      col.position.set(cx, y - 0.058, cz);
      g.add(col);
      // costuras del colchón (se ven desde abajo en la litera de arriba: travesaños)
      for (let z = LITERA.z0 + 0.2; z < LITERA.z1; z += 0.38) caja(g, metal, x0, x1, y - 0.165, y - 0.15, z, z + 0.035);
      for (let q = 0; q < 7; q++) barra(g, metal, [x0 + 0.05 + q * 0.087, y - 0.153, LITERA.z0], [x0 + 0.05 + q * 0.087, y - 0.153, LITERA.z1], 0.004, 5);
      barra(g, metal, [s * LITERA.x0, y - 0.03, LITERA.z0], [s * LITERA.x0, y - 0.03, LITERA.z1], 0.016);
      barra(g, metal, [s * LITERA.x0, y + 0.1, LITERA.z0 + 0.35], [s * LITERA.x0, y + 0.1, LITERA.z1 - 0.5], 0.011);
      const cob = new THREE.Mesh(arrugas(x1 - x0 - 0.04, 1.1, 0.07, k * 3 + s), k ? cobija2 : cobija);
      cob.position.set(cx, y + 0.005, LITERA.z0 + 0.6);
      g.add(cob);
      const al = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.1, 0.3, 4, 0.045), almohada);
      al.position.set(cx, y + 0.02, LITERA.z1 - 0.19);
      if (!(s < 0 && k === 0)) g.add(al);
    }
  for (const s of [-1, 1]) for (const z of [LITERA.z0, LITERA.z1]) barra(g, metal, [s * LITERA.x0, PISO, z], [s * LITERA.x0, 0.75, z], 0.018);
  // cortinas a medio correr
  const tela = (x: number, z0: number, z1: number, y0: number, y1: number) => {
    const geo = new THREE.PlaneGeometry(z1 - z0, y1 - y0, 40, 1);
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.022 * Math.sin(p.getX(i) * 75));
    geo.computeVertexNormals();
    const me = new THREE.Mesh(geo, cortina);
    me.rotation.y = Math.PI / 2;
    me.position.set(x, (y0 + y1) / 2, (z0 + z1) / 2);
    g.add(me);
  };
  tela(LITERA.x0 - 0.03, 2.1, 2.7, -0.4, 0.2);
  tela(LITERA.x0 - 0.03, 0.75, 1.1, 0.3, 0.95);
  tela(-LITERA.x0 + 0.03, 0.75, 1.0, -0.4, 0.2);
  barra(g, metal, [LITERA.x0 - 0.03, 0.95, 0.7], [LITERA.x0 - 0.03, 0.95, 2.75], 0.007);
  barra(g, metal, [LITERA.x0 - 0.03, 0.2, 0.7], [LITERA.x0 - 0.03, 0.2, 2.75], 0.007);

  // lámparas cálidas con jaula
  for (const z of [2.0, 0.1, -1.8]) {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.26, 4, 12), foco);
    b.rotation.x = Math.PI / 2;
    b.position.set(0, 1.07, z);
    g.add(b);
    for (const dz of [-0.14, 0, 0.14]) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.006, 6, 20), oscuro);
      t.position.set(0, 1.07, z + dz);
      g.add(t);
    }
  }
  // tubería a lo largo
  const linea = (ang: number, r: number, mat: THREE.Material, z0 = Z_FONDO, z1 = Z_ATRAS) => barra(g, mat, enPared(ang, z0, R_TUBO - r - 0.02), enPared(ang, z1, R_TUBO - r - 0.02), r, 14);
  linea(62, 0.035, azul);
  linea(57, 0.022, ocre);
  linea(118, 0.032, verde);
  linea(124, 0.02, metal);
  linea(112, 0.018, rojo);
  linea(72, 0.02, metal);
  linea(195, 0.024, ocre, Z_FONDO, 0.6);
  linea(202, 0.024, azul, Z_FONDO, 0.6);
  for (const z of [-2.3, -1.2, -0.3, 0.5]) {
    g.add(new THREE.Mesh(tubo([enPared(118, z, 1.08), enPared(140, z + 0.02, 1.08), enPared(152, z, 1.1)], 0.014, 24), verde));
    g.add(new THREE.Mesh(tubo([enPared(62, z, 1.08), enPared(48, z - 0.03, 1.08), enPared(35, z, 1.1)], 0.014, 24), azul));
  }
  // panel de manómetros y válvulas (pared izquierda)
  manometro(g, MANOMETRO, [0, 0.3, -0.1], 0.115, mgn, 0);
  const grande = g.children[g.children.length - 1].children[g.children[g.children.length - 1].children.length - 1];
  manometro(g, [-1.02, 0.43, -0.4], [0, 0.35, -0.4], 0.06, mgn, 130);
  manometro(g, [-1.04, 0.43, 0.22], [0, 0.35, 0.2], 0.06, mgn, 60);
  manometro(g, [-0.9, 0.62, -1.0], [0, 0.4, -1.0], 0.07, mgn, 20);
  manometro(g, [-0.9, 0.62, -0.78], [0, 0.4, -0.8], 0.055, mgn, 150);
  manometro(g, [0.9, 0.62, -2.2], [0, 0.4, -2.2], 0.07, mgn, 100);
  for (const [k, z] of [-0.55, -0.1, 0.25].entries()) valvulita(g, metal, [rojo, azul, verde][k], [-1.06, -0.14, z], [0, -0.14, z], 0.055);
  for (const [k, z] of [-1.3, -1.15, -0.9].entries()) valvulita(g, metal, [ocre, verde, rojo][k], [-1.05, 0.28, z], [0, 0.25, z], 0.04);
  for (const [k, z] of [-0.55, -0.4, -2.3].entries()) valvulita(g, metal, [azul, rojo, ocre][k], [0.98, 0.48, z], [0, 0.4, z], 0.04);
  g.add(new THREE.Mesh(tubo([[-1.11, 0.22, -0.08], [-1.1, 0.1, -0.1], [-1.1, -0.14, -0.1]], 0.012, 16), metal));
  // extintor-botella y repisa, del lado izquierdo
  for (const z of [-0.75, -0.95, -1.15]) {
    const bo = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.42, 5, 18), z === -0.95 ? verde : metal);
    bo.position.set(-0.83, -0.46, z);
    g.add(bo);
  }
  // toalla colgada y bolsa (vida adentro)
  const toalla = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4, 10, 1), cobija2);
  toalla.position.set(-1.0, 0.3, 0.52);
  toalla.rotation.y = Math.PI / 2;
  g.add(toalla);

  // rayitas de lápiz: 28 días, en grupos de 5 (pared derecha)
  const rayas: THREE.Mesh[] = [];
  const azar = mulberry(28);
  for (let i = 0; i < 28; i++) {
    const gr = Math.floor(i / 5);
    const k = i % 5;
    const col = gr % 3;
    const fila = Math.floor(gr / 3);
    const z0 = RAYAS.z + (col - 1) * 0.17;
    const y = RAYAS.y + 0.075 - fila * 0.17 + (azar() - 0.5) * 0.012;
    const z = z0 + (k < 4 ? (k - 1.5) * 0.026 + (azar() - 0.5) * 0.006 : 0);
    const largo = k < 4 ? 0.1 + azar() * 0.02 : 0.15;
    const me = new THREE.Mesh(new THREE.PlaneGeometry(0.0062, largo), lapiz);
    const r = R_TUBO - 0.004;
    me.position.set(Math.sqrt(r * r - y * y), y, z);
    me.lookAt(0, 0, z);
    me.rotateZ(k < 4 ? (azar() - 0.5) * 0.16 : 1.0);
    g.add(me);
    rayas.push(me);
  }
  const ult = rayas[27];

  // esclusa de comida (pared derecha)
  const anillo = (r: number, tub: number, x: number, mat: THREE.Material) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(r, tub, 10, 40), mat);
    t.rotation.y = Math.PI / 2;
    t.position.set(x, ESCLUSA.y, ESCLUSA.z);
    g.add(t);
  };
  const manguito = (r: number, x0: number, x1: number, mat: THREE.Material) => {
    const geo = new THREE.CylinderGeometry(r, r, x1 - x0, 40, 1, true);
    geo.rotateZ(Math.PI / 2);
    const me = new THREE.Mesh(geo, mat);
    me.position.set((x0 + x1) / 2, ESCLUSA.y, ESCLUSA.z);
    g.add(me);
  };
  const liso = m(base(c, '#c4beab', 8, D));
  manguito(ESCLUSA.r + 0.03, ESCLUSA.x, 1.2, liso);
  manguito(ESCLUSA.r, ESCLUSA.x, 1.5, liso);
  const tapa = new THREE.Mesh(new THREE.CircleGeometry(ESCLUSA.r, 32), liso);
  tapa.rotation.y = -Math.PI / 2;
  tapa.position.set(1.5, ESCLUSA.y, ESCLUSA.z);
  g.add(tapa);
  anillo(ESCLUSA.r + 0.015, 0.022, ESCLUSA.x, metal);
  const puerta = new THREE.Group();
  puerta.position.set(ESCLUSA.x, ESCLUSA.y, ESCLUSA.z - ESCLUSA.r - 0.02);
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(ESCLUSA.r + 0.025, ESCLUSA.r + 0.025, 0.05, 40), costilla);
  disco.rotation.z = Math.PI / 2;
  disco.position.set(-0.03, 0, ESCLUSA.r + 0.02);
  puerta.add(disco);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), metal);
    t.position.set(-0.056, Math.sin(a) * 0.19, ESCLUSA.r + 0.02 + Math.cos(a) * 0.19);
    puerta.add(t);
  }
  caja(puerta, metal, -0.06, 0.0, -0.07, 0.07, -0.03, 0.05);
  const volE = new THREE.Group();
  volE.position.set(-0.1, 0, ESCLUSA.r + 0.02);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.014, 10, 36), rojo);
  aro.rotation.y = Math.PI / 2;
  volE.add(aro);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    barra(volE, rojo, [0, 0, 0], [0, Math.sin(a) * 0.115, Math.cos(a) * 0.115], 0.008, 8);
  }
  barra(volE, metal, [-0.015, 0, 0], [0.08, 0, 0], 0.02, 12);
  puerta.add(volE);
  g.add(puerta);
  // charola con plato y vaso
  const ch = new THREE.Group();
  const plast = m(base(c, '#8ba0a6', 0));
  const loza = m(base(c, '#ece8dc', 0));
  const arroz = m(base(c, '#efe6cc', 11));
  const carne = m(base(c, '#7b4426', 11));
  const verdura = m(base(c, '#4f8a3a', 11));
  const jugo = m(base(c, '#d98a2b', 0));
  const base0 = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.018, 0.24, 2, 0.008), plast);
  ch.add(base0);
  for (const z of [-0.115, 0.115]) caja(ch, plast, -0.145, 0.145, 0, 0.022, z - 0.006, z + 0.006);
  const plato = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.06, 0.02, 28), loza);
  plato.position.set(0.02, 0.02, -0.025);
  ch.add(plato);
  const bocado = (mat: THREE.Material, x: number, z: number, r: V3) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mat);
    b.scale.set(...r);
    b.position.set(0.02 + x, 0.032, -0.025 + z);
    ch.add(b);
  };
  bocado(arroz, 0.025, -0.03, [0.036, 0.022, 0.032]);
  bocado(carne, -0.028, -0.008, [0.034, 0.018, 0.04]);
  bocado(verdura, 0.03, 0.035, [0.03, 0.018, 0.024]);
  const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.08, 20, 1, true), loza);
  vaso.position.set(-0.04, 0.05, 0.08);
  ch.add(vaso);
  const liq = new THREE.Mesh(new THREE.CircleGeometry(0.0285, 20), jugo);
  liq.rotation.x = -Math.PI / 2;
  liq.position.set(-0.04, 0.078, 0.08);
  ch.add(liq);
  g.add(ch);
  caja(g, metal, 0.62, 1.1, -0.18, -0.165, -1.2, -0.8);

  // ojo de buey (pared izquierda) y quien saluda afuera
  const bo = new THREE.Group();
  const xo = -Math.sqrt(R_TUBO * R_TUBO - OJO_BUEY.y * OJO_BUEY.y);
  bo.position.set(xo + 0.02, OJO_BUEY.y, OJO_BUEY.z);
  bo.lookAt(0, OJO_BUEY.y * 0.4, OJO_BUEY.z);
  bo.add(new THREE.Mesh(new THREE.TorusGeometry(OJO_BUEY.r + 0.015, 0.035, 12, 40), metal));
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), oscuro);
    t.position.set(Math.cos(a) * (OJO_BUEY.r + 0.018), Math.sin(a) * (OJO_BUEY.r + 0.018), 0.035);
    bo.add(t);
  }
  g.add(bo);
  const fuera = new THREE.Group();
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), vidrio);
  fondo.rotation.y = Math.PI / 2;
  fondo.position.set(-3.2, 0.4, OJO_BUEY.z);
  fuera.add(fondo);
  const gris = m(emisor(c, '#6d8086', 0.5));
  for (const z of [-3.1, -1.2, -0.6]) caja(fuera, gris, -3.1, -3.05, -1, 2, OJO_BUEY.z + z + 1.2, OJO_BUEY.z + z + 1.32);
  const per = new THREE.Group();
  per.position.set(-1.72, 0.34, OJO_BUEY.z - 0.04);
  const el = (mat: THREE.Material, p: V3, r: V3) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), mat);
    e.position.set(...p);
    e.scale.set(...r);
    per.add(e);
  };
  el(sombra, [0, 0.1, 0], [0.09, 0.115, 0.085]); // cabeza
  el(casco, [0, 0.16, 0], [0.112, 0.085, 0.105]); // casco de obra
  el(casco, [0.06, 0.135, 0], [0.09, 0.012, 0.11]);
  el(sombra, [0, -0.2, 0], [0.13, 0.2, 0.21]); // torso
  el(sombra, [0, -0.03, 0], [0.06, 0.09, 0.05]);
  const brazo = new THREE.Group();
  brazo.position.set(0.05, -0.1, 0.19);
  barra(brazo, sombra, [0, 0, 0], [0, -0.02, 0.1], 0.045, 10);
  const ante = new THREE.Group();
  ante.position.set(0, -0.02, 0.1);
  barra(ante, sombra, [0, 0, 0], [0, 0.22, 0], 0.036, 10);
  const palma = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.09, 0.075, 3, 0.012), sombra);
  palma.position.set(0, 0.26, 0);
  ante.add(palma);
  for (let i = 0; i < 4; i++) barra(ante, sombra, [0, 0.29, -0.027 + i * 0.018], [0, 0.37, -0.036 + i * 0.024], 0.0085, 6);
  barra(ante, sombra, [0, 0.24, -0.03], [0, 0.29, -0.075], 0.009, 6);
  brazo.add(ante);
  per.add(brazo);
  fuera.add(per);
  g.add(fuera);

  // escotilla del fondo: aro, tornillos, puerta gruesa abierta y el túnel
  const ring = (z: number, r: number, tub: number, mat: THREE.Material) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(r, tub, 12, 48), mat);
    t.position.z = z;
    g.add(t);
  };
  ring(Z_FONDO + 0.02, R_ESCOTILLA + 0.045, 0.06, metal);
  ring(Z_FONDO + 0.075, R_ESCOTILLA + 0.02, 0.02, oscuro);
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 6), oscuro);
    t.rotation.x = Math.PI / 2;
    t.position.set(Math.cos(a) * 0.49, Math.sin(a) * 0.49, Z_FONDO + 0.03);
    g.add(t);
  }
  const hoja = new THREE.Group();
  hoja.position.set(0.5, 0, Z_FONDO + 0.08);
  hoja.rotation.y = (-102 * Math.PI) / 180;
  const dh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.09, 48), costilla);
  dh.rotation.x = Math.PI / 2;
  dh.position.set(-0.44, 0, 0.05);
  hoja.add(dh);
  const vh = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.017, 10, 36), rojo);
  vh.position.set(-0.44, 0, 0.15);
  hoja.add(vh);
  for (let i = 0; i < 2; i++) {
    const b = barra(hoja, rojo, [-0.6, 0, 0.15], [-0.28, 0, 0.15], 0.01, 8);
    if (i) b.rotation.z += Math.PI / 2;
  }
  barra(hoja, metal, [-0.44, 0, 0.09], [-0.44, 0, 0.16], 0.03, 12);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const t = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.06, 0.04, 2, 0.01), metal);
    t.position.set(-0.44 + Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0.105);
    hoja.add(t);
  }
  g.add(hoja);
  const tun = new THREE.CylinderGeometry(R_ESCOTILLA, R_ESCOTILLA, 1.1, 48, 1, true);
  tun.rotateX(Math.PI / 2);
  const mt = new THREE.Mesh(tun, liso);
  mt.position.z = -3.55;
  g.add(mt);
  for (const z of [-3.25, -3.55, -3.85]) ring(z, R_ESCOTILLA - 0.005, 0.014, costilla);
  const ft = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), foco);
  ft.position.set(0, 0.33, -3.5);
  g.add(ft);

  return {
    grupo: g,
    actualizar: (t: number) => {
      puerta.rotation.y = (-puertaEsclusa(t) * 112 * Math.PI) / 180;
      volE.rotation.x = (volanteEsclusa(t) * Math.PI) / 180;
      ch.position.set(...posCharola(t));
      ch.visible = t > 20.2;
      grande.rotation.z = ((-5 + 1.2 * Math.sin(t * 3.1) + 5 * Math.exp(-Math.abs(t - 12.6) * 9)) * Math.PI) / 180;
      ult.visible = t >= 18.2;
      ult.scale.y = Math.max(0.02, suave(18.2, 18.62, t));
      ante.rotation.x = 0.35 + 0.4 * Math.sin(t * 8.5) * suave(27.4, 27.9, t);
      fuera.visible = t > 24;
    },
    desechar: () => {
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      mats.forEach((x) => x.dispose());
    },
  };
};
