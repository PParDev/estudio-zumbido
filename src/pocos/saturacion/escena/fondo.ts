// Lugar 3: el fondo del mar. Lodo, tubería con la válvula de volante, manguera, nieve marina, burbujas, vapor de agua
// tibia, pez y medusa. Todo sale del segundo de la historia (sin estado entre cuadros).
import * as THREE from 'three';
import { ADITIVO, base, emisor, GLSL_AGUA, halo, material, type Comunes } from './materiales';
import { barra, mulberry, type V3 } from './util';
import { aMundo, cuerpo, manoDer, sostiene } from '../manos';
import { puno, puntoDeAgarre } from './cuerpo';
import { construirCampanaMar } from './campana';
import { CAMPANA_MAR, lodo, TUBERIA, VOLANTE } from '../medidas';
import { jalon, mezcla, suave, ZAMBULLIDA } from '../tiempos';

const N_NIEVE = 3200;
const CAJA_NIEVE = 7;
const PERIODO = 3.7; // respiración
const POR_SOPLO = 64;
const SOPLOS = 4;
const N_VAPOR = 46;
const N_POLVO = 40;

const VERT_NIEVE = /* glsl */ `
${GLSL_AGUA}
attribute vec4 aDato;
varying vec3 vC;
void main() {
  float L = ${CAJA_NIEVE.toFixed(1)};
  vec3 d = vec3(0.05 * sin(uT * 0.3 + aDato.x * 40.0) + 0.03 * uT, -0.045 * uT * (0.6 + aDato.y), 0.05 * cos(uT * 0.27 + aDato.y * 40.0));
  vec3 p = position + d;
  p = mod(p - uCam + L * 0.5, L) - L * 0.5 + uCam;
  float l = length(p - uCam);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float r = 0.0026 + 0.006 * aDato.z * aDato.z;
  gl_PointSize = clamp(r * 1074.0 / max(-mv.z, 0.05), 1.2, 16.0);
  vC = casco(p) * 3.2 * exp(-ABS * l) * smoothstep(0.22, 0.6, l) * (0.35 + 0.65 * aDato.w);
}`;
const FRAG_NIEVE = /* glsl */ `
varying vec3 vC;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float k = 1.0 - smoothstep(0.25, 1.0, r);
  if (k <= 0.0) discard;
  gl_FragColor = vec4(vC * k, 1.0);
}`;

export const construirFondo = (c: Comunes) => {
  const g = new THREE.Group();
  const mats: THREE.Material[] = [];
  const m = <T extends THREE.Material>(x: T) => {
    mats.push(x);
    return x;
  };
  const D = { side: THREE.DoubleSide };

  // el negro del agua (con el haz)
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), m(material('FONDO', c, {}, { side: THREE.BackSide })));
  g.add(cielo);

  // lodo
  const geo = new THREE.PlaneGeometry(36, 36, 180, 180);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, lodo(pos.getX(i), pos.getZ(i)));
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, m(base(c, '#8a8878', 6))));
  const azar = mulberry(7);
  const piedras = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), m(base(c, '#6d6b60', 4)), 130);
  const mm = new THREE.Matrix4();
  const qq = new THREE.Quaternion();
  for (let i = 0; i < 130; i++) {
    const x = (azar() - 0.5) * 11;
    const z = (azar() - 0.5) * 11 - 1.5;
    const s = 0.012 + azar() * azar() * 0.07;
    qq.setFromEuler(new THREE.Euler(azar() * 6, azar() * 6, azar() * 6));
    mm.compose(new THREE.Vector3(x, lodo(x, z) + s * 0.25, z), qq, new THREE.Vector3(s * 1.3, s * 0.8, s));
    piedras.setMatrixAt(i, mm);
    const k = 0.14 + azar() * 0.16;
    piedras.setColorAt(i, new THREE.Color(k, k * 0.97, k * 0.88));
  }
  g.add(piedras);
  // estrellas de mar
  const estrella = m(base(c, '#c9683a', 9));
  for (const [x, z, s, a] of [[0.42, -2.45, 0.11, 0.3], [-0.95, -2.2, 0.085, 1.1], [1.75, -2.2, 0.1, 0.8]]) {
    const o = new THREE.Group();
    o.position.set(x, lodo(x, z) + 0.012, z);
    o.rotation.y = a;
    for (let i = 0; i < 5; i++) {
      const br = new THREE.Mesh(new THREE.ConeGeometry(s * 0.27, s, 10), estrella);
      br.scale.z = 0.45;
      const gg = new THREE.Group();
      br.rotation.set(Math.PI / 2, 0, 0);
      br.position.z = s * 0.5;
      gg.rotation.y = (i * Math.PI * 2) / 5;
      gg.add(br);
      o.add(gg);
    }
    g.add(o);
  }

  // tubería con soportes, bridas y válvula
  const acero = m(base(c, '#6c6f6a', 5));
  const brida = m(base(c, '#5b5d58', 5));
  const tuerca = m(base(c, '#8a7a5e', 5));
  const concreto = m(base(c, '#7d7c72', 6));
  const volM = m(base(c, '#c0482e', 8));
  barra(g, acero, [-16, TUBERIA.y, TUBERIA.z], [16, TUBERIA.y, TUBERIA.z], TUBERIA.r, 40);
  for (const x of [-4.6, -1.7, 1.75, 4.6]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.55, 0.9), concreto);
    s.position.set(x, 0.15, TUBERIA.z);
    g.add(s);
  }
  const conBrida = (o: THREE.Object3D, x: number, r: number, n: number) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 40), brida);
    b.rotation.z = Math.PI / 2;
    b.position.set(x, TUBERIA.y, TUBERIA.z);
    o.add(b);
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n;
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.13, 6), tuerca);
      t.rotation.z = Math.PI / 2;
      t.position.set(x, TUBERIA.y + Math.cos(a) * (r - 0.045), TUBERIA.z + Math.sin(a) * (r - 0.045));
      o.add(t);
    }
  };
  for (const x of [-0.42, -0.35, 0.35, 0.42]) conBrida(g, x, 0.42, 16);
  for (const x of [-6, -5.93, 6, 5.93]) conBrida(g, x, 0.42, 12);
  const cu = new THREE.Mesh(new THREE.SphereGeometry(0.37, 32, 22), acero);
  cu.position.set(0, TUBERIA.y, TUBERIA.z);
  g.add(cu);
  barra(g, acero, [0, TUBERIA.y, TUBERIA.z], [0, VOLANTE.y - 0.02, TUBERIA.z], 0.17, 28);
  const bon = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 18), acero);
  bon.position.set(0, VOLANTE.y, TUBERIA.z);
  g.add(bon);
  // vástago hacia ti con su brida
  barra(g, acero, [0, VOLANTE.y, TUBERIA.z], [0, VOLANTE.y, VOLANTE.z - 0.14], 0.1, 24);
  const bv = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 32), brida);
  bv.rotation.x = Math.PI / 2;
  bv.position.set(0, VOLANTE.y, VOLANTE.z - 0.17);
  g.add(bv);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + 0.2;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 6), tuerca);
    t.rotation.x = Math.PI / 2;
    t.position.set(Math.cos(a) * 0.135, VOLANTE.y + Math.sin(a) * 0.135, VOLANTE.z - 0.16);
    g.add(t);
  }
  barra(g, tuerca, [0, VOLANTE.y, VOLANTE.z - 0.16], [0, VOLANTE.y, VOLANTE.z + 0.05], 0.032, 14);
  const volante = new THREE.Group();
  volante.position.set(0, VOLANTE.y, VOLANTE.z);
  volante.add(new THREE.Mesh(new THREE.TorusGeometry(VOLANTE.r, 0.022, 12, 56), volM));
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    barra(volante, volM, [0, 0, 0], [Math.cos(a) * VOLANTE.r, Math.sin(a) * VOLANTE.r, 0], 0.014, 10);
  }
  const cubo = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 20), volM);
  cubo.rotation.x = Math.PI / 2;
  volante.add(cubo);
  g.add(volante);
  // anémonas y balanos en la tubería
  const anem = m(base(c, '#d9c8c0', 9));
  const anem2 = m(base(c, '#c98a8f', 9));
  const tent: Array<{ o: THREE.Object3D; f: number }> = [];
  for (const [x, a, s] of [[-0.72, 0.5, 0.07], [-0.95, 0.95, 0.05], [0.78, 0.6, 0.075], [1.35, 0.2, 0.06], [-1.45, 0.3, 0.06], [0.62, 1.1, 0.045]]) {
    const o = new THREE.Group();
    o.position.set(x, TUBERIA.y + Math.cos(a) * TUBERIA.r, TUBERIA.z + Math.sin(a) * TUBERIA.r);
    o.rotation.x = a;
    barra(o, anem2, [0, -0.01, 0], [0, s * 0.9, 0], s * 0.4, 14);
    for (let i = 0; i < 14; i++) {
      const b = (i * Math.PI * 2) / 14;
      const r = s * (0.5 + (i % 2) * 0.2);
      barra(o, anem, [Math.cos(b) * s * 0.3, s * 0.85, Math.sin(b) * s * 0.3], [Math.cos(b) * r * 1.3, s * 1.45, Math.sin(b) * r * 1.3], s * 0.07, 6);
    }
    tent.push({ o, f: x * 5 });
    g.add(o);
  }
  for (let i = 0; i < 70; i++) {
    const x = (azar() - 0.5) * 5;
    const a = (azar() - 0.35) * 2.2;
    const s = 0.012 + azar() * 0.018;
    const b = new THREE.Mesh(new THREE.ConeGeometry(s, s * 1.3, 8), anem);
    b.position.set(x, TUBERIA.y + Math.cos(a) * TUBERIA.r, TUBERIA.z + Math.sin(a) * TUBERIA.r);
    b.rotation.x = a;
    g.add(b);
  }

  const campana = construirCampanaMar(c);
  g.add(campana.grupo);

  // manguera (amarilla y negra)
  const manguera = new THREE.Mesh(new THREE.BufferGeometry(), m(base(c, '#c79a1c', 10)));
  g.add(manguera);

  // nieve marina
  const ng = new THREE.BufferGeometry();
  const np = new Float32Array(N_NIEVE * 3);
  const nd = new Float32Array(N_NIEVE * 4);
  for (let i = 0; i < N_NIEVE; i++) {
    for (let k = 0; k < 3; k++) np[i * 3 + k] = azar() * CAJA_NIEVE;
    for (let k = 0; k < 4; k++) nd[i * 4 + k] = azar();
  }
  ng.setAttribute('position', new THREE.BufferAttribute(np, 3));
  ng.setAttribute('aDato', new THREE.BufferAttribute(nd, 4));
  const nieve = new THREE.Points(ng, m(new THREE.ShaderMaterial({ vertexShader: VERT_NIEVE, fragmentShader: FRAG_NIEVE, uniforms: { ...c }, ...ADITIVO })));
  nieve.frustumCulled = false;
  g.add(nieve);

  // burbujas
  const burb = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), m(material('BURBUJA', c, {}, ADITIVO)), POR_SOPLO * SOPLOS);
  burb.frustumCulled = false;
  g.add(burb);
  const rb = mulberry(99);
  const dB = Array.from({ length: POR_SOPLO * 8 }, () => [rb(), rb(), rb(), rb(), rb()]);
  // vapor del puño y polvo del fondo
  const esf = new THREE.SphereGeometry(1, 16, 12);
  const vapor = new THREE.InstancedMesh(esf, m(material('VAPOR', c, { uColor: { value: new THREE.Vector3(0.075, 0.07, 0.065) } }, ADITIVO)), N_VAPOR);
  const polvo = new THREE.InstancedMesh(esf, m(material('VAPOR', c, { uColor: { value: new THREE.Vector3(0.06, 0.056, 0.047) } }, ADITIVO)), N_POLVO);
  for (const [im, n] of [[vapor, N_VAPOR], [polvo, N_POLVO]] as const) {
    im.frustumCulled = false;
    for (let i = 0; i < n; i++) im.setColorAt(i, new THREE.Color(1, 1, 1));
    g.add(im);
  }

  // pez
  const pez = new THREE.Group();
  const plata = m(base(c, '#8b968c', 9));
  const lomo = m(base(c, '#4f5a48', 9));
  const ojoB = m(base(c, '#f4f0dc', 0));
  const ojoN = m(base(c, '#050505', 0));
  const el = (o: THREE.Object3D, mat: THREE.Material, p: V3, r: V3) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), mat);
    e.position.set(...p);
    e.scale.set(...r);
    o.add(e);
  };
  el(pez, plata, [0, 0, 0], [0.095, 0.05, 0.03]);
  el(pez, lomo, [0.004, 0.018, 0], [0.085, 0.036, 0.027]);
  const cola = new THREE.Group();
  cola.position.set(0.085, 0, 0);
  const aleta = (o: THREE.Object3D, mat: THREE.Material, pts: Array<[number, number]>) => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    o.add(new THREE.Mesh(new THREE.ShapeGeometry(s), mat));
  };
  const fin = m(base(c, '#8d9a72', 9, D));
  aleta(cola, fin, [[0, 0], [0.06, 0.045], [0.045, 0], [0.06, -0.045]]);
  pez.add(cola);
  aleta(pez, fin, [[-0.03, 0.045], [0.03, 0.085], [0.06, 0.03]]);
  aleta(pez, fin, [[-0.01, -0.04], [0.03, -0.075], [0.04, -0.03]]);
  for (const s of [-1, 1]) {
    el(pez, ojoB, [-0.06, 0.012, s * 0.023], [0.0125, 0.0125, 0.007]);
    el(pez, ojoN, [-0.062, 0.012, s * 0.029], [0.0075, 0.0075, 0.004]);
  }
  g.add(pez);

  // medusa diminuta que cruza como satélite
  const med = new THREE.Group();
  const brillo = m(emisor(c, '#8ff4ff', 2.2));
  const dm = new THREE.Mesh(new THREE.SphereGeometry(0.035, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), brillo);
  med.add(dm);
  for (let i = 0; i < 5; i++) barra(med, brillo, [Math.cos(i * 1.257) * 0.022, 0, Math.sin(i * 1.257) * 0.022], [Math.cos(i * 1.257) * 0.016, -0.08, Math.sin(i * 1.257) * 0.016], 0.0025, 5);
  const hm = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), m(halo(c, '#5fe6ff', 0.8, 0.05)));
  med.add(hm);
  g.add(med);

  const M = new THREE.Matrix4();
  const V = new THREE.Vector3();
  const S = new THREE.Vector3();
  const Q0 = new THREE.Quaternion();
  const ocultar = (im: THREE.InstancedMesh, i: number) => im.setMatrixAt(i, M.makeScale(0, 0, 0));

  const actualizarBurbujas = (t: number) => {
    const n = Math.floor((t - 48.0) / PERIODO);
    for (let s = 0; s < SOPLOS; s++) {
      const k = n - s;
      const t0 = 48.0 + k * PERIODO;
      for (let j = 0; j < POR_SOPLO; j++) {
        const i = s * POR_SOPLO + j;
        const d = dB[(((k % 8) + 8) % 8) * POR_SOPLO + j];
        const te = Math.max(ZAMBULLIDA, t0 + 1.2 * d[0]);
        const edad = t - te;
        if (k < 0 || edad <= 0 || edad > 11) {
          ocultar(burb, i);
          continue;
        }
        const cu = cuerpo(te);
        const lado = j % 2 ? 1 : -1;
        const o = aMundo(cu, [lado * (0.2 + 0.1 * d[1]), -0.12 + 0.06 * d[2], -0.12 - 0.25 * d[3]]);
        const r = 0.004 + 0.015 * d[4] * d[4];
        const sube = (0.34 + 0.22 * Math.sqrt(r / 0.02)) * edad;
        const w = 0.03 + 0.05 * Math.min(1, edad * 0.4);
        V.set(o[0] + w * Math.sin(edad * 4.2 + d[1] * 20) + 0.05 * edad * (d[2] - 0.5), o[1] + sube, o[2] + w * Math.cos(edad * 3.7 + d[3] * 20) + 0.05 * edad * (d[0] - 0.5));
        S.set(r * 1.1, r * (0.82 + 0.1 * Math.sin(edad * 9 + j)), r * 1.1);
        burb.setMatrixAt(i, M.compose(V, Q0, S));
      }
    }
    burb.instanceMatrix.needsUpdate = true;
  };

  const puff = (im: THREE.InstancedMesh, n: number, t: number, t0: number, dura: number, vida: number, origen: (te: number) => V3, vel: (d: number[]) => V3, r0: number, r1: number) => {
    const col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const d = dB[i];
      const te = t0 + dura * (i / n);
      const e = t - te;
      if (t < t0 || e <= 0 || e > vida) {
        ocultar(im, i);
        continue;
      }
      const o = origen(te);
      const v = vel(d);
      const fr = (1 - Math.exp(-e * 1.6)) / 1.6;
      V.set(o[0] + v[0] * fr, o[1] + v[1] * fr, o[2] + v[2] * fr);
      const r = mezcla(r0, r1, Math.sqrt(e / vida)) * (0.6 + 0.8 * d[4]);
      S.set(r, r, r);
      im.setMatrixAt(i, M.compose(V, Q0, S));
      const a = Math.min(1, e * 5) * (1 - e / vida);
      im.setColorAt(i, col.setRGB(a, a, a));
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  };

  const actualizarManguera = (t: number) => {
    const cu = cuerpo(t);
    const A: V3 = [CAMPANA_MAR[0] + 0.28, CAMPANA_MAR[1] - 1.0, CAMPANA_MAR[2] - 0.1];
    const k = sostiene(t);
    const cad = aMundo(cu, [0.33, -0.55, 0.2]);
    const lib = aMundo(cu, [0.55, -0.5, 0.05]);
    const ag = puntoDeAgarre(manoDer(t));
    const codo = aMundo(cu, [0.42, -0.38, -0.12]);
    const mix = (a: V3, b: V3, q: number): V3 => [mezcla(a[0], b[0], q), mezcla(a[1], b[1], q), mezcla(a[2], b[2], q)];
    const P = mix(lib, ag, k);
    const R = mix(aMundo(cu, [0.5, -0.4, 0.28]), codo, k);
    const alto = Math.max(0.2, A[1] - P[1]);
    // sale de la campana hacia abajo, hace una panza y llega a ti
    const s = mezcla(0.0, 0.35, k) + 0.05 * alto + 0.06 * Math.sin(t * 0.7);
    const p1: V3 = [A[0] + 0.1, A[1] - 0.25 * Math.min(1.6, alto), A[2] - 0.05];
    const p2: V3 = [mezcla(A[0], P[0], 0.5) + s, mezcla(A[1], P[1], 0.5) - mezcla(0.9, 0.15, k), mezcla(A[2], P[2], 0.45)];
    const p3: V3 = [mezcla(A[0], P[0], 0.88) + s * 0.35, mezcla(A[1], P[1], 0.9) + mezcla(-0.35, 0.05, k), mezcla(A[2], P[2], 0.86)];
    const curva = new THREE.CatmullRomCurve3([A, p1, p2, p3, P, R, cad].map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    manguera.geometry.dispose();
    manguera.geometry = new THREE.TubeGeometry(curva, 120, 0.034, 10, false);
  };

  return {
    grupo: g,
    actualizar: (t: number, cam: THREE.Vector3) => {
      cielo.position.copy(cam);
      campana.actualizar(cam);
      volante.rotation.z = (-jalon(t).vuelta * Math.PI) / 180;
      for (const { o, f } of tent) o.rotation.z = 0.12 * Math.sin(t * 1.1 + f);
      actualizarBurbujas(t);
      actualizarManguera(t);
      puff(vapor, N_VAPOR, t, 51.0, 1.7, 1.3, (te) => puno(manoDer(te)), (d) => [(d[0] - 0.5) * 0.3, 0.18 + 0.3 * d[1], (d[2] - 0.5) * 0.25], 0.012, 0.06);
      puff(polvo, N_POLVO, t, 58.4, 0.5, 3.0, () => [0, 0.05, -2.0], (d) => [(d[0] - 0.5) * 1.3, 0.1 + 0.22 * d[1], (d[2] - 0.6) * 1.2], 0.05, 0.22);
      // pez: quieto un instante frente a ti y huye hacia tu izquierda
      const h = t - 66.52;
      const k = h > 0 ? 1 - Math.exp(-h * 2.2) : 0;
      pez.visible = t > 65.5 && t < 69;
      pez.position.set(0.06 - 1.9 * k * (0.4 + 0.6 * suave(0, 0.8, h)), 1.55 + 0.012 * Math.sin(t * 5) + 0.35 * k, -2.62 - 0.5 * k);
      pez.rotation.set(0, mezcla(0.35, -0.2, suave(0, 0.2, h)), mezcla(0, -0.2, suave(0, 0.2, h)));
      cola.rotation.y = 0.5 * Math.sin(t * (h > 0 ? 38 : 9));
      // medusa
      const q = (t - 78.2) / 5.6;
      med.visible = q > 0 && q < 1;
      med.position.set(-1.6 + 4.6 * q, 3.35 + 0.5 * q + 0.04 * Math.sin(t * 2.4), 0.7);
      const lat = 1 + 0.18 * Math.sin(t * 5);
      dm.scale.set(lat, 2 - lat, lat);
      hm.lookAt(cam);
    },
    desechar: () => {
      campana.desechar();
      g.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) o.geometry.dispose();
      });
      mats.forEach((x) => x.dispose());
    },
  };
};
