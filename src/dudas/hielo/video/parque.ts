// El lugar de `hielo`: mesa de picnic en un parque al mediodía, con su mantel de cuadritos, la hielera, la jarra, el
// plato de sandía, el vaso y los hielos. Todo de este video; la geometría sale de las formas de la base.
import * as THREE from 'three';
import { type Estudio, toon, materialContorno, ponerContorno } from '../../_base/motor/toon';
import { cajaEntre, cajaRedonda, cilindro, elipsoide, esfera, malla, torno } from '../../_base/motor/formas';
import { azar, type V3 } from '../../_base/motor/curvas';

export const MESA = { x0: -0.8, x1: 0.8, z0: -0.38, z1: 0.38, y: 0.34 };
export const MANTEL_MESA = { x0: -0.82, x1: 0.82, z0: -0.43, z1: 0.43, nx: 8, nz: 4, y: MESA.y + 0.003 };
/** el mantel-pizarrón tendido en el pasto */
export const MANTEL_PASTO = { x0: -2.45, x1: 1.55, z0: 0.85, z1: 2.65, y: 0.006 };
export const VASO = { r: 0.058, alto: 0.13, fondo: 0.014, rIn: 0.05 };
export const HIELO = 0.042;
export const HIELO_GRANDE: V3 = [0.06, 0.11, 0.06];
export const AGUA0 = 0.065; // agua del vaso al empezar (sobre el fondo)

export const COLOR = {
  pasto: '#9fd36b',
  pastoOscuro: '#7fbf55',
  cielo: '#a6dcf5',
  madera: '#e3b77a',
  maderaOscura: '#b98b52',
  rojo: '#e2474a',
  blanco: '#fbf6ee',
  pizarron: '#2b3a35',
  hielera: '#86cdf0',
  tapa: '#f6f8fa',
  hielo: '#e4f6ff',
  agua: '#8fd0f2',
  sandia: '#f0565e',
  cascara: '#5aa64a',
};

// ---------------------------------------------------------------- vidrio y agua (transparentes, con filo oscuro)

const VERT_VIDRIO = /* glsl */ `
varying vec3 vN; varying vec3 vV;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
const FRAG_VIDRIO = /* glsl */ `
uniform vec3 uColor, uPapel, uFilo;
uniform float uA0, uA1, uCongelado, uOpac;
varying vec3 vN; varying vec3 vV;
void main() {
  float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  float k = pow(f, 2.2);
  float a = mix(uA0, uA1, k) * uOpac;
  vec3 c = mix(uColor, uFilo, k * 0.85);
  c = mix(c, uPapel * (0.5 + 0.6 * (1.0 - k)), uCongelado * 0.85);
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`;

export const materialVidrio = (estudio: Estudio, hex: string, a0: number, a1: number, filo = '#28485c') =>
  new THREE.ShaderMaterial({
    vertexShader: VERT_VIDRIO,
    fragmentShader: FRAG_VIDRIO,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(hex) },
      uFilo: { value: new THREE.Color(filo) },
      uPapel: estudio.u.uPapel,
      uCongelado: estudio.u.uCongelado,
      uA0: { value: a0 },
      uA1: { value: a1 },
      uOpac: { value: 1 },
    },
  });

/** Vaso con agua: el origen va en el centro del fondo, sobre la mesa. */
export const crearVaso = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const perfil: Array<[number, number]> = [
    [0.0, 0.0],
    [VASO.r - 0.004, 0.0],
    [VASO.r, 0.01],
    [VASO.r, VASO.alto],
    [VASO.rIn + 0.002, VASO.alto],
    [VASO.rIn, VASO.alto - 0.01],
    [VASO.rIn, VASO.fondo + 0.004],
    [0.0, VASO.fondo],
  ];
  const vidrio = malla(torno(perfil, 40), materialVidrio(estudio, '#eef9ff', 0.1, 0.9), [0, 0, 0], grupo);
  vidrio.renderOrder = 3;
  // agua: cilindro con base en el fondo; se escala en y para subir el nivel
  const geoAgua = new THREE.CylinderGeometry(VASO.rIn - 0.001, VASO.rIn - 0.003, 1, 36);
  geoAgua.translate(0, 0.5, 0);
  const matAgua = materialVidrio(estudio, COLOR.agua, 0.42, 0.75, '#2b6f99');
  const agua = malla(geoAgua, matAgua, [0, VASO.fondo, 0], grupo);
  agua.renderOrder = 2;
  const nivel = (h: number) => {
    agua.scale.y = Math.max(0.001, h);
  };
  nivel(AGUA0);
  // filo del borde (anillo oscuro fino para que el vaso se lea a tamaño de celular)
  const anillo = malla(new THREE.TorusGeometry(VASO.r - 0.004, 0.0035, 6, 48), new THREE.MeshBasicMaterial({ color: '#3d5f73' }), [0, VASO.alto, 0], grupo);
  anillo.rotation.x = Math.PI / 2;
  return { grupo, agua, nivel, matAgua };
};

/** Jarra de plástico transparente con agua y asa (origen en el centro del fondo). */
export const crearJarra = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const perfil: Array<[number, number]> = [
    [0, 0],
    [0.06, 0],
    [0.066, 0.02],
    [0.064, 0.15],
    [0.07, 0.18],
    [0.064, 0.18],
    [0.058, 0.15],
    [0.06, 0.02],
    [0, 0.012],
  ];
  const cuerpo = malla(torno(perfil, 36), materialVidrio(estudio, '#f2fbff', 0.12, 0.85), [0, 0, 0], grupo);
  cuerpo.renderOrder = 3;
  const geoAgua = new THREE.CylinderGeometry(0.056, 0.057, 1, 30);
  geoAgua.translate(0, 0.5, 0);
  const agua = malla(geoAgua, materialVidrio(estudio, COLOR.agua, 0.45, 0.75, '#2b6f99'), [0, 0.014, 0], grupo);
  agua.renderOrder = 2;
  agua.scale.y = 0.12;
  const matAsa = toon(estudio, '#d8eef8', { brillo: 0.3 });
  const asa = malla(new THREE.TorusGeometry(0.045, 0.011, 10, 24, Math.PI * 1.1), matAsa, [-0.066, 0.1, 0], grupo);
  asa.rotation.z = Math.PI / 2 + 0.1;
  ponerContorno(asa, materialContorno(estudio, 2.5));
  // pico
  const pico = elipsoide(matAsa, [0.02, 0.008, 0.018], [0.066, 0.178, 0], grupo);
  ponerContorno(pico, materialContorno(estudio, 2));
  return { grupo, agua };
};

/** Hielera azul cielo con tapa blanca que se abre (bisagra del lado +x). Origen en el centro del fondo. */
export const crearHielera = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const cont = materialContorno(estudio, 3);
  cajaRedonda(toon(estudio, COLOR.hielera, { brillo: 0.35 }), [0.2, 0.15, 0.17], 0.025, [0, 0.075, 0], grupo);
  const bisagra = new THREE.Group();
  bisagra.position.set(0.1, 0.15, 0);
  grupo.add(bisagra);
  cajaRedonda(toon(estudio, COLOR.tapa, { brillo: 0.3 }), [0.212, 0.035, 0.182], 0.015, [-0.106, 0.0175, 0], bisagra);
  // asa de la tapa
  cajaRedonda(toon(estudio, '#5fb5e0'), [0.07, 0.014, 0.024], 0.006, [-0.106, 0.04, 0], bisagra);
  ponerContorno(grupo, cont);
  return { grupo, bisagra };
};

/** Plato con tres rebanadas de sandía (origen en el centro del plato). */
export const crearSandia = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const cont = materialContorno(estudio, 2.5);
  const plato = cilindro(toon(estudio, '#ffffff', { brillo: 0.2 }), 0.11, 0.012, [0, 0.006, 0], grupo, 0.005);
  ponerContorno(plato, cont);
  const rebanadas: THREE.Group[] = [];
  const matR = toon(estudio, COLOR.sandia);
  const matV = toon(estudio, COLOR.cascara);
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const verde = malla(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 16, 1, false, 0, Math.PI / 3.2), matV, [0, 0.022, 0], g);
    const roja = malla(new THREE.CylinderGeometry(0.073, 0.073, 0.026, 16, 1, false, 0.02, Math.PI / 3.2 - 0.04), matR, [0, 0.025, 0], g);
    ponerContorno(verde, cont);
    ponerContorno(roja, cont);
    g.rotation.y = i * 2.1 + 0.3;
    g.position.set(Math.cos(i * 2.1) * 0.015, 0, Math.sin(i * 2.1) * 0.015);
    grupo.add(g);
    rebanadas.push(g);
  }
  return { grupo, rebanadas };
};

/** Mesa de picnic de madera con sus dos bancas. */
const crearMesa = (estudio: Estudio, padre: THREE.Object3D) => {
  const grupo = new THREE.Group();
  padre.add(grupo);
  const mad = toon(estudio, COLOR.madera, { brillo: 0.15 });
  const madO = toon(estudio, COLOR.maderaOscura);
  const cubierta = cajaEntre(mad, MESA.x0, MESA.x1, MESA.y - 0.035, MESA.y, MESA.z0, MESA.z1, 0.012, grupo);
  for (const s of [1, -1]) {
    // patas en A
    for (const x of [-0.62, 0.62]) {
      const pata = cajaRedonda(mad, [0.045, 0.46, 0.07], 0.012, [x, 0.155, s * 0.3], grupo);
      pata.rotation.x = -s * 0.8;
    }
    // banca
    cajaEntre(mad, MESA.x0, MESA.x1, 0.145, 0.17, s > 0 ? 0.48 : -0.68, s > 0 ? 0.68 : -0.48, 0.01, grupo);
  }
  for (const x of [-0.62, 0.62]) cajaEntre(mad, x - 0.025, x + 0.025, 0.11, 0.142, -0.68, 0.68, 0.008, grupo);
  ponerContorno(grupo, materialContorno(estudio, 3));
  // rendijas entre tablones (sin contorno)
  for (const z of [-0.19, 0, 0.19]) {
    const r = cajaEntre(madO, MESA.x0 + 0.01, MESA.x1 - 0.01, MESA.y - 0.001, MESA.y + 0.0012, z - 0.004, z + 0.004, 0.001, grupo);
    r.userData.sinContorno = true;
  }
  return { grupo, cubierta, mad };
};

/** Mantel de cuadritos sobre la mesa: cada cuadrito se voltea como ficha (cara de abajo: pizarrón). */
const crearMantelMesa = (estudio: Estudio, padre: THREE.Object3D) => {
  const grupo = new THREE.Group();
  padre.add(grupo);
  const M = MANTEL_MESA;
  const ax = (M.x1 - M.x0) / M.nx;
  const az = (M.z1 - M.z0) / M.nz;
  const geo = new THREE.PlaneGeometry(ax * 0.999, az * 0.999);
  geo.rotateX(-Math.PI / 2);
  const geoAtras = geo.clone();
  geoAtras.rotateX(Math.PI);
  const matRojo = toon(estudio, COLOR.rojo);
  const matBlanco = toon(estudio, COLOR.blanco);
  const matPiz = toon(estudio, COLOR.pizarron, { mundo: false, plano: true });
  const cuadros: Array<{ g: THREE.Group; x: number; z: number }> = [];
  for (let i = 0; i < M.nx; i++)
    for (let k = 0; k < M.nz; k++) {
      const g = new THREE.Group();
      const x = M.x0 + ax * (i + 0.5);
      const z = M.z0 + az * (k + 0.5);
      g.position.set(x, M.y, z);
      malla(geo, (i + k) % 2 === 0 ? matRojo : matBlanco, [0, 0.0005, 0], g);
      malla(geoAtras, matPiz, [0, -0.0005, 0], g);
      grupo.add(g);
      cuadros.push({ g, x, z });
    }
  // faldas que cuelgan por las orillas
  const caida = 0.075;
  const faldas: Array<{ m: THREE.Mesh; x: number; z: number }> = [];
  const matFalda = toon(estudio, COLOR.rojo, { lados: THREE.DoubleSide });
  const matFaldaPiz = toon(estudio, COLOR.pizarron, { mundo: false, plano: true, lados: THREE.DoubleSide });
  const lados: Array<[number, number, number, number]> = [
    // x, z, largo, giro
    [0, M.z1, M.x1 - M.x0, 0],
    [0, M.z0, M.x1 - M.x0, 0],
    [M.x1, 0, M.z1 - M.z0, Math.PI / 2],
    [M.x0, 0, M.z1 - M.z0, Math.PI / 2],
  ];
  for (const [x, z, largo, giro] of lados) {
    const m = malla(new THREE.PlaneGeometry(largo, caida), matFalda, [x, M.y - caida / 2, z], grupo);
    m.rotation.y = giro;
    m.userData.piz = matFaldaPiz;
    m.userData.normal = matFalda;
    faldas.push({ m, x, z });
  }
  return { grupo, cuadros, faldas, matPiz };
};

/** Fondo: pasto, cielo, árbol con su sombra, estanque con patos, caminito y cerros. */
export const crearParque = (estudio: Estudio, scene: THREE.Scene) => {
  const raiz = new THREE.Group();
  scene.add(raiz);
  const cont = materialContorno(estudio, 3);
  const contFino = materialContorno(estudio, 2);

  // cielo
  const cielo = malla(new THREE.SphereGeometry(60, 32, 16), toon(estudio, COLOR.cielo, { plano: true, lados: THREE.BackSide }), [0, 0, 0], raiz);
  cielo.userData.sinContorno = true;
  // pasto
  const pastoGeo = new THREE.CircleGeometry(60, 48);
  pastoGeo.rotateX(-Math.PI / 2);
  malla(pastoGeo, toon(estudio, COLOR.pasto, { plano: true }), [0, 0, 0], raiz);

  // cerros y copas azuladas al fondo
  const matCerro = toon(estudio, '#97bfd9', { plano: true });
  const matCerro2 = toon(estudio, '#86b3cf', { plano: true });
  const matCopa = toon(estudio, '#7db59a', { umbrales: [0.2, -0.4] });
  const r = (i: number) => azar(i, 11);
  [
    [-14, -26, 12, 5],
    [4, -30, 16, 6.5],
    [20, -24, 10, 4],
    [-30, -14, 12, 4.5],
  ].forEach(([x, z, a, h], i) => elipsoide(i % 2 ? matCerro : matCerro2, [a, h, 4], [x, -0.6, z], raiz));
  for (let i = 0; i < 16; i++) {
    const x = -12 + i * 1.7 + r(i) * 0.8;
    const z = -11 - r(i + 20) * 3;
    const copa = esfera(matCopa, 0.9 + r(i + 40) * 0.6, [x, 0.6 + r(i + 60) * 0.4, z], raiz);
    ponerContorno(copa, contFino);
  }

  // caminito de tierra
  const matCamino = toon(estudio, '#dcc38d', { plano: true });
  for (let i = 0; i < 14; i++) {
    const u = i / 13;
    const x = -2.6 - u * 5 + Math.sin(u * 3) * 0.8;
    const z = 2.0 - u * 11;
    const d = malla(new THREE.CircleGeometry(1, 20), matCamino, [x, 0.002, z], raiz);
    d.rotation.x = -Math.PI / 2;
    d.scale.set(0.55, 1.0, 1);
    d.rotation.z = 0.35;
  }

  // estanque con orilla de piedras y dos patos
  const est = malla(new THREE.CircleGeometry(1, 40), toon(estudio, '#6fc3e6', { plano: true }), [-3.6, 0.004, -5.2], raiz);
  est.rotation.x = -Math.PI / 2;
  est.scale.set(1.8, 1.1, 1);
  const matPiedra = toon(estudio, '#b9b4a7');
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const p = elipsoide(matPiedra, [0.16 + r(i) * 0.06, 0.08, 0.13], [-3.6 + Math.cos(a) * 1.85, 0.03, -5.2 + Math.sin(a) * 1.15], raiz);
    ponerContorno(p, contFino);
  }
  const patos: THREE.Group[] = [];
  const matPato = toon(estudio, '#ffffff', { brillo: 0.2 });
  const matPico = toon(estudio, '#ffa63d');
  for (const [x, z, giro] of [
    [-3.2, -5.4, 0.6],
    [-4.1, -4.9, -2.2],
  ]) {
    const g = new THREE.Group();
    g.position.set(x, 0.02, z);
    g.rotation.y = giro;
    elipsoide(matPato, [0.11, 0.08, 0.16], [0, 0.06, 0], g);
    esfera(matPato, 0.06, [0, 0.16, 0.1], g);
    elipsoide(matPico, [0.03, 0.012, 0.04], [0, 0.155, 0.17], g);
    ponerContorno(g, contFino);
    raiz.add(g);
    patos.push(g);
  }

  // árbol grande y su sombra (no alcanza la mesa hasta la cámara rápida)
  const arbol = new THREE.Group();
  arbol.position.set(2.7, 0, -2.4);
  raiz.add(arbol);
  cilindro(toon(estudio, '#8a5a3a'), 0.18, 1.9, [0, 0.95, 0], arbol, 0.03);
  const matHoja = toon(estudio, '#5fa64d', { brillo: 0.1 });
  [
    [0, 2.3, 0, 1.05],
    [-0.7, 2.0, 0.2, 0.75],
    [0.7, 2.05, -0.1, 0.8],
    [0.1, 2.85, -0.1, 0.75],
  ].forEach(([x, y, z, rr]) => esfera(matHoja, rr, [x, y, z], arbol));
  ponerContorno(arbol, cont);
  const sombraArbol = malla(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#2f5a2a', transparent: true, opacity: 0.28, depthWrite: false }), [2.2, 0.008, -1.9], raiz);
  sombraArbol.rotation.x = -Math.PI / 2;
  sombraArbol.scale.set(1.45, 1.05, 1);

  // matitas
  const matMata = toon(estudio, COLOR.pastoOscuro);
  for (let i = 0; i < 40; i++) {
    const x = -5 + r((i * 2) % 80) * 9;
    const z = -6 + r((i * 2 + 1) % 80) * 10;
    if (Math.abs(x + 0.4) < 2.4 && z > -1.2 && z < 3.2) continue; // nada en la zona de la mesa y el mantel
    if (Math.hypot(x + 3.6, (z + 5.2) * 1.6) < 2.3) continue;
    const m = elipsoide(matMata, [0.07, 0.05, 0.07], [x, 0.02, z], raiz);
    ponerContorno(m, contFino);
  }

  const mesa = crearMesa(estudio, raiz);
  const mantel = crearMantelMesa(estudio, raiz);
  return { raiz, mesa, mantel, patos, sombraArbol, arbol };
};
