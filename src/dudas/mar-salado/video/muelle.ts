// El lugar de mar-salado: muelle de madera en una desembocadura, de día. Río a la izquierda (−x, verde-café, quieto,
// carrizos y piedras), mar a la derecha (+x, azul, olitas, horizonte). Tilo mira a +z; la cámara casi siempre está
// en +z. Objetos propios: tendedero con dos trapos, visor de pedestal (sin monedas ni letreros), cubetita con cuerda y
// el pez del remate.
import * as THREE from 'three';
import { azar, clamp, type V3 } from '../../_base/motor/curvas';
import { cajaEntre, cajaRedonda, capsula, cilindro, elipsoide, esfera, malla, torno } from '../../_base/motor/formas';
import { materialContorno, ponerContorno, sombraContacto, toon, type Estudio } from '../../_base/motor/toon';
/** n números al azar (0–1) con la misma semilla. */const azares = (n: number, semilla: number) => Array.from({ length: n }, (_, i) => azar(i, semilla));

export const AGUA_Y = -0.62;
export const MUELLE = { x: 1.2, z0: 5.5, z1: -7.5 };
/** Tendedero: cuerda a lo largo de z sobre el barandal derecho (lado del mar). */
export const CUERDA = { x: 1.12, y: 0.84, z0: 0.55, z1: -1.25 };
export const TRAPO = { ancho: 0.4, alto: 0.34, zMar: 0.12, zRio: -0.42 };
/** Visor: pedestal en el piso, apunta río arriba (−x). Ocular (donde se asoma Tilo) del lado +x. */
export const VISOR = { x: -0.5, z: -1.0, alto: 0.78 };
export const OCULAR: V3 = [VISOR.x + 0.25, VISOR.alto, VISOR.z];
export const CUBETA = { x: -0.86, z: 0.55 };

const COL = {
  cielo: '#9FD9F3',
  mar: '#3D9AD8',
  marLejos: '#5FB4E4',
  rio: '#7E9056',
  tierra: '#C9B27A',
  pasto: '#8DBE5A',
  monte: '#7C9FBF',
  nieve: '#F4F1EA',
  tabla: '#B98552',
  tabla2: '#A97646',
  poste: '#8E5E3A',
  clavo: '#59606B',
  visor: '#62BBA9',
  visorOscuro: '#3E7F76',
  trapo: '#FFD25A',
  raya: '#3C79D1',
  sal: '#FFFFFF',
  cubeta: '#9AA7B4',
  pez: '#FF8A3D',
  carrizo: '#8E9E4A',
  piedra: '#A49B92',
};

/** Trapo: malla que se deforma cada cuadro (u a lo ancho, v hacia abajo). `forma(u, v)` da el punto local. */
const crearTrapo = (estudio: Estudio, tieso: boolean) => {
  const N = 10;
  const M = 9;
  const hacer = (v0: number, v1: number, color: string) => {
    const geo = new THREE.PlaneGeometry(1, 1, N, M);
    geo.userData.dinamica = true;
    const mat = toon(estudio, color, { lados: THREE.DoubleSide, brillo: tieso ? 0.15 : 0 });
    const m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false;
    return { m, geo, v0, v1 };
  };
  const tela = hacer(0, 1, COL.trapo);
  const raya = hacer(0.55, 0.68, COL.raya);
  raya.m.renderOrder = 1;
  (raya.m.material as THREE.ShaderMaterial).polygonOffset = true;
  (raya.m.material as THREE.ShaderMaterial).polygonOffsetFactor = -2;
  const grupo = new THREE.Group();
  grupo.add(tela.m, raya.m);
  // costra blanca en las orillas y escarcha (solo el del mar)
  const costra: THREE.Mesh[] = [];
  if (tieso) {
    const matS = toon(estudio, COL.sal, { brillo: 0.6, plano: false });
    const a = azares(60, 7);
    for (let i = 0; i < 30; i++) {
      const orilla = i % 3;
      const u = orilla === 0 ? a[i] : orilla === 1 ? 0.02 + a[i + 30] * 0.06 : 0.92 + a[i + 30] * 0.06;
      const v = orilla === 0 ? 0.9 + a[i + 30] * 0.09 : a[i];
      const s = esfera(matS, 0.012 + a[(i * 7) % 60] * 0.01, [0, 0, 0], grupo);
      s.userData.uv = [u, v];
      s.userData.sinContorno = true;
      costra.push(s);
    }
  }
  const tmp = new THREE.Vector3();
  /** forma(u, v) → punto local (x a lo ancho, y hacia arriba, z al frente); origen al centro del borde de arriba. */
  const deformar = (forma: (u: number, v: number) => V3) => {
    for (const capa of [tela, raya]) {
      const pos = capa.geo.getAttribute('position') as THREE.BufferAttribute;
      for (let j = 0; j <= M; j++) {
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          const v = capa.v0 + (capa.v1 - capa.v0) * (j / M);
          const p = forma(u, v);
          pos.setXYZ(j * (N + 1) + i, p[0], p[1], p[2] + (capa === raya ? 0.002 : 0));
        }
      }
      pos.needsUpdate = true;
      capa.geo.computeVertexNormals();
    }
    for (const s of costra) {
      const [u, v] = s.userData.uv as [number, number];
      const p = forma(u, v);
      tmp.set(p[0], p[1], p[2] + 0.006);
      s.position.copy(tmp);
    }
  };
  const verCostra = (b: boolean) => costra.forEach((s) => (s.visible = b));
  return { grupo, deformar, verCostra };
};

export const crearMuelle = (estudio: Estudio, scene: THREE.Scene) => {
  const grupo = new THREE.Group();
  scene.add(grupo);
  const m = (hex: string, o: Parameters<typeof toon>[2] = {}) => toon(estudio, hex, o);
  const contorno = materialContorno(estudio, 3.2, true);
  const conContorno = new THREE.Group();
  grupo.add(conContorno);

  // ── agua y tierra ──────────────────────────────────────────────────────────────────────────────────────────
  const plano = (w: number, h: number, mat: THREE.Material, pos: V3) => {
    const g = new THREE.PlaneGeometry(w, h);
    g.rotateX(-Math.PI / 2);
    const me = malla(g, mat, pos, grupo);
    me.userData.sinContorno = true;
    return me;
  };
  plano(900, 900, m(COL.mar, { plano: true }), [150, AGUA_Y, -200]);
  // río: canal que baja desde las montañas (−x) y entra junto al muelle
  const forma = new THREE.Shape();
  const orillaLejos = (x: number) => -9.5 + Math.sin(x * 0.11) * 1.6 + Math.max(0, -x - 30) * 0.05;
  forma.moveTo(-1.18, 6);
  forma.lineTo(-1.18, -6);
  forma.quadraticCurveTo(-1.6, -10.5, -6, -11);
  for (let x = -6; x >= -300; x -= 6) forma.lineTo(x, orillaLejos(x));
  forma.lineTo(-300, 6);
  forma.lineTo(-1.18, 6);
  const geoRio = new THREE.ShapeGeometry(forma);
  geoRio.rotateX(Math.PI / 2);
  const rio = malla(geoRio, m(COL.rio, { plano: true, lados: THREE.DoubleSide }), [0, AGUA_Y + 0.01, 0], grupo);
  rio.userData.sinContorno = true;
  // orilla de enfrente (pasto) y la de acá (arena), bajitas
  const tierra = m(COL.pasto, { plano: false });
  const lejos = new THREE.Shape();
  lejos.moveTo(-6.6, -11.4);
  for (let x = -6.6; x >= -300; x -= 6) lejos.lineTo(x, orillaLejos(x) - 0.4);
  lejos.lineTo(-300, -400);
  lejos.lineTo(-10, -400);
  lejos.quadraticCurveTo(-4, -60, -6.6, -11.4);
  const geoLejos = new THREE.ExtrudeGeometry(lejos, { depth: 0.5, bevelEnabled: false });
  geoLejos.rotateX(Math.PI / 2);
  malla(geoLejos, tierra, [0, AGUA_Y + 0.35, 0], grupo).userData.sinContorno = true;
  cajaEntre(m(COL.tierra, { cuadro: 0.9, color2: '#BFA56C' }), -300, 300, AGUA_Y - 0.5, AGUA_Y + 0.3, 5.6, 80, 0.05, grupo).userData.sinContorno = true;
  // montañas al fondo, río arriba
  const montes: Array<[number, number, number, number]> = [
    [-150, -40, 55, 70],
    [-190, -95, 75, 95],
    [-120, 30, 40, 52],
    [-210, 15, 60, 80],
  ];
  for (const [x, z, alto, r] of montes) {
    const cono = malla(new THREE.ConeGeometry(r, alto, 7), m(COL.monte, { umbrales: [0.2, -0.4] }), [x, AGUA_Y + alto / 2, z], grupo);
    cono.userData.sinContorno = true;
    const pico = malla(new THREE.ConeGeometry(r * 0.32, alto * 0.32, 7), m(COL.nieve), [x, AGUA_Y + alto * 0.84 + 0.2, z], grupo);
    pico.userData.sinContorno = true;
  }
  // carrizos y piedras redondas en las orillas del río
  const az = azares(200, 11);
  const matCarrizo = m(COL.carrizo);
  const matPunta = m('#7A4E2E');
  const matPiedra = m(COL.piedra, { brillo: 0.1 });
  for (let i = 0; i < 26; i++) {
    const x = -2.6 - az[i] * 16;
    const z = i % 2 === 0 ? orillaLejos(x) - 0.2 - az[i + 40] * 0.6 : 5.4 + az[i + 40] * 0.4;
    const alto = 0.9 + az[i + 80] * 0.7;
    const c = cilindro(matCarrizo, 0.025, alto, [x, AGUA_Y + alto / 2, z], conContorno);
    c.rotation.z = (az[i + 120] - 0.5) * 0.25;
    capsula(matPunta, 0.05, 0.14, [x - c.rotation.z * alto * 0.5, AGUA_Y + alto, z], conContorno);
  }
  for (let i = 0; i < 18; i++) {
    const x = -2.2 - az[i + 150] * 14;
    const z = i % 2 === 0 ? orillaLejos(x) + 0.1 : 5.3;
    const r = 0.18 + az[i + 170] * 0.25;
    elipsoide(matPiedra, [r * 1.3, r * 0.7, r], [x, AGUA_Y + 0.05, z], conContorno);
  }

  // ── muelle ─────────────────────────────────────────────────────────────────────────────────────────────────
  const tablas = [m(COL.tabla, { brillo: 0.05 }), m(COL.tabla2, { brillo: 0.05 })];
  const matClavo = m(COL.clavo, { brillo: 0.5 });
  let k = 0;
  for (let z = MUELLE.z0; z > MUELLE.z1; z -= 0.31) {
    cajaRedonda(tablas[k % 2], [MUELLE.x * 2, 0.08, 0.28], 0.02, [0, -0.04, z - 0.14], conContorno);
    for (const x of [-MUELLE.x + 0.1, MUELLE.x - 0.1]) esfera(matClavo, 0.014, [x, 0.002, z - 0.14], grupo);
    k++;
  }
  const matPoste = m(COL.poste);
  for (let z = MUELLE.z0 - 0.2; z > MUELLE.z1; z -= 2.1) {
    for (const x of [-MUELLE.x + 0.08, MUELLE.x - 0.08]) cilindro(matPoste, 0.1, 2.4, [x, -1.25, z], conContorno);
  }
  // barandal: postes y dos travesaños por lado
  const ALTO_B = 0.62;
  const postes: number[] = [];
  for (let z = MUELLE.z0 - 0.3; z > MUELLE.z1 + 0.2; z -= 1.5) postes.push(z);
  for (const lado of [-1, 1]) {
    const x = lado * (MUELLE.x - 0.06);
    for (const z of postes) cajaRedonda(matPoste, [0.09, ALTO_B, 0.09], 0.015, [x, ALTO_B / 2, z], conContorno);
    cajaEntre(matPoste, x - 0.04, x + 0.04, ALTO_B - 0.04, ALTO_B + 0.03, MUELLE.z1 + 0.2, MUELLE.z0 - 0.3, 0.015, conContorno);
    cajaEntre(matPoste, x - 0.03, x + 0.03, 0.27, 0.33, MUELLE.z1 + 0.2, MUELLE.z0 - 0.3, 0.012, conContorno);
  }
  // tendedero: dos postes más altos sobre el barandal y la cuerda
  for (const z of [CUERDA.z0, CUERDA.z1]) cajaRedonda(matPoste, [0.07, CUERDA.y + 0.1, 0.07], 0.012, [CUERDA.x, (CUERDA.y + 0.1) / 2, z], conContorno);
  const puntosCuerda: THREE.Vector3[] = [];
  for (let i = 0; i <= 16; i++) {
    const s = i / 16;
    puntosCuerda.push(new THREE.Vector3(CUERDA.x, CUERDA.y - Math.sin(s * Math.PI) * 0.035, CUERDA.z0 + (CUERDA.z1 - CUERDA.z0) * s));
  }
  malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntosCuerda), 32, 0.006, 6), m('#F3EEDF'), [0, 0, 0], grupo);
  const yCuerda = (z: number) => CUERDA.y - Math.sin(clamp((z - CUERDA.z0) / (CUERDA.z1 - CUERDA.z0)) * Math.PI) * 0.035;

  // trapos y pinzas
  const trapoRio = crearTrapo(estudio, false);
  const trapoMar = crearTrapo(estudio, true);
  grupo.add(trapoRio.grupo, trapoMar.grupo);
  const matPinza = m('#D9B27C');
  const pinzas = [0, 1, 2, 3].map(() => {
    const p = cajaRedonda(matPinza, [0.02, 0.06, 0.014], 0.006, [0, 0, 0], conContorno);
    return p;
  });

  // ── visor de pedestal (verde agua, sin ranura ni letreros) ─────────────────────────────────────────────────
  const visor = new THREE.Group();
  visor.position.set(VISOR.x, 0, VISOR.z);
  conContorno.add(visor);
  const mv = m(COL.visor, { brillo: 0.45 });
  const mvo = m(COL.visorOscuro, { brillo: 0.3 });
  malla(torno([[0.16, 0], [0.15, 0.03], [0.07, 0.07], [0.045, 0.2], [0.04, 0.52], [0.06, 0.6]]), mv, [0, 0, 0], visor);
  const cabezaV = new THREE.Group();
  cabezaV.position.set(0, VISOR.alto - 0.02, 0);
  visor.add(cabezaV);
  // cuerpo horizontal a lo largo de x
  const cuerpo = capsula(mv, 0.1, 0.26, [0, 0, 0], cabezaV);
  cuerpo.rotation.z = Math.PI / 2;
  cuerpo.scale.set(1, 1, 0.82);
  for (const s of [-1, 1]) {
    // lentes grandes adelante (−x) y oculares atrás (+x)
    const lente = cilindro(mvo, 0.065, 0.1, [-0.2, 0.02, s * 0.06], cabezaV, 0.02);
    lente.rotation.z = Math.PI / 2;
    const ocular = cilindro(mvo, 0.034, 0.09, [0.22, 0.02, s * 0.055], cabezaV, 0.01);
    ocular.rotation.z = Math.PI / 2;
  }
  // vidrio de los oculares: azul de pizarrón (por ahí se entra al gis); no se congela
  const matVidrio = toon(estudio, '#2B5574', { plano: true, mundo: false });
  for (const s of [-1, 1]) {
    const d = malla(new THREE.CircleGeometry(0.026, 24), matVidrio, [0.2655, 0.02, s * 0.055], cabezaV);
    d.rotation.y = Math.PI / 2;
    d.userData.sinContorno = true;
  }
  // manivela del lado derecho del visor (+z)
  const manivela = new THREE.Group();
  manivela.position.set(0.02, 0, 0.1);
  cabezaV.add(manivela);
  cilindro(mvo, 0.012, 0.06, [0, 0, 0.03], manivela).rotation.x = Math.PI / 2;
  cajaRedonda(mvo, [0.015, 0.1, 0.015], 0.006, [0, 0.05, 0.06], manivela);
  cilindro(m('#E8553E'), 0.016, 0.05, [0, 0.1, 0.085], manivela).rotation.x = Math.PI / 2;

  // ── cubetita con cuerda (amarrada al barandal del río) ─────────────────────────────────────────────────────
  const cubeta = new THREE.Group();
  conContorno.add(cubeta);
  const mc = m(COL.cubeta, { brillo: 0.5, lados: THREE.DoubleSide });
  malla(torno([[0.075, 0], [0.08, 0.005], [0.1, 0.16], [0.103, 0.165]]), mc, [0, 0, 0], cubeta);
  const aguaCubeta = malla(new THREE.CircleGeometry(0.095, 24), m(COL.rio, { plano: true }), [0, 0.14, 0], cubeta);
  aguaCubeta.rotation.x = -Math.PI / 2;
  aguaCubeta.userData.sinContorno = true;
  const asa = malla(new THREE.TorusGeometry(0.1, 0.006, 6, 24, Math.PI), m('#59606B'), [0, 0.165, 0], cubeta);
  asa.userData.sinContorno = true;
  const cuerdaCubeta = malla(new THREE.CylinderGeometry(0.006, 0.006, 1, 6), m('#D8C9A0'), [0, 0, 0], grupo);
  cuerdaCubeta.userData.sinContorno = true;

  // ── sol, olitas ────────────────────────────────────────────────────────────────────────────────────────────
  const sol = esfera(m('#FFF1A8', { plano: true }), 6, [40, 30, -90], grupo);
  sol.userData.sinContorno = true;
  const halo = esfera(m('#FFF8D6', { plano: true }), 9, [0, 0, -2], sol);
  halo.userData.sinContorno = true;
  halo.scale.set(1.5, 1.5, 0.2);
  const matOla = m('#E9F6FF', { plano: true });
  const olas: Array<{ me: THREE.Mesh; x: number; z: number; f: number }> = [];
  const ao = azares(240, 5);
  for (let i = 0; i < 70; i++) {
    const x = 1.6 + ao[i] * ao[i] * 40;
    const z = 6 - ao[i + 70] * 46;
    const me = malla(new THREE.TorusGeometry(0.22 + ao[i + 140] * 0.2, 0.025, 4, 12, Math.PI * 0.8), matOla, [x, AGUA_Y + 0.02, z], grupo);
    me.rotation.x = -Math.PI / 2;
    me.rotation.z = Math.PI * 0.1;
    me.userData.sinContorno = true;
    olas.push({ me, x, z, f: ao[i + 200] * 6.28 });
  }
  // brillitos del río (líneas quietas)
  const matBrillo = m('#A7B77E', { plano: true });
  for (let i = 0; i < 18; i++) {
    const me = malla(new THREE.PlaneGeometry(0.5 + az[i] * 0.6, 0.04), matBrillo, [-1.8 - az[i + 20] * 9, AGUA_Y + 0.02, 4 - az[i + 60] * 13], grupo);
    me.rotation.x = -Math.PI / 2;
    me.userData.sinContorno = true;
  }

  // ── pez del remate ─────────────────────────────────────────────────────────────────────────────────────────
  const pez = new THREE.Group();
  conContorno.add(pez);
  const mp = m(COL.pez, { brillo: 0.35 });
  elipsoide(mp, [0.16, 0.11, 0.07], [0, 0, 0], pez);
  const cola = malla(new THREE.ConeGeometry(0.08, 0.12, 4), mp, [-0.2, 0, 0], pez);
  cola.rotation.z = Math.PI / 2;
  cola.scale.set(1, 1, 0.3);
  for (const s of [-1, 1]) {
    const aleta = elipsoide(m('#FFB36B'), [0.05, 0.03, 0.01], [0.0, -0.06, s * 0.065], pez);
    aleta.rotation.z = 0.5;
    esfera(m('#FFFFFF', { plano: true }), 0.026, [0.1, 0.035, s * 0.05], pez);
    esfera(m('#16121A', { plano: true }), 0.013, [0.115, 0.037, s * 0.07], pez);
  }
  pez.visible = false;

  ponerContorno(conContorno, contorno);

  // sombras de contacto del visor y la cubeta
  const sv = sombraContacto(estudio, 0.35);
  sv.scale.set(0.5, 1, 0.4);
  sv.position.set(VISOR.x, 0.005, VISOR.z);
  grupo.add(sv);
  const sc = sombraContacto(estudio, 0.35);
  sc.scale.set(0.3, 1, 0.3);
  grupo.add(sc);

  /** Trapo colgado de la cuerda en z = zc (cara hacia −x, hacia el muelle). */
  const colgar = (trapo: ReturnType<typeof crearTrapo>, zc: number, forma: (u: number, v: number) => V3, pinzasDe: number) => {
    trapo.grupo.position.set(CUERDA.x - 0.01, yCuerda(zc) - 0.01, zc);
    trapo.grupo.rotation.set(0, -Math.PI / 2, 0);
    trapo.deformar(forma);
    for (const i of [0, 1]) {
      const z = zc + (i === 0 ? 1 : -1) * TRAPO.ancho * 0.38;
      pinzas[pinzasDe + i].visible = true;
      pinzas[pinzasDe + i].position.set(CUERDA.x - 0.012, yCuerda(z) - 0.012, z);
    }
  };

  /** Trapo suave (del río): ondea con el viento; `fuerza` 0–1. */
  const formaSuave = (tm: number, fuerza: number, mojado = 0) => (u: number, v: number): V3 => {
    const w = TRAPO.ancho;
    const onda = Math.sin(u * 5.5 - tm * 3.1) * 0.035 + Math.sin(u * 2.3 + v * 3 - tm * 2.2) * 0.02;
    return [(u - 0.5) * w, -v * TRAPO.alto * (1 + mojado * 0.12), onda * v * (0.4 + fuerza)];
  };
  /** Trapo tieso (del mar): rígido; `doblez` 0–1 lo dobla por la mitad vertical como cartón. */
  const formaTiesa = (doblez: number, temblor: number) => (u: number, v: number): V3 => {
    const w = TRAPO.ancho;
    const x = (u - 0.5) * w;
    const ang = doblez * 0.9;
    const xr = Math.sign(x) * Math.abs(x) * Math.cos(ang);
    const z = Math.abs(x) * Math.sin(ang) + 0.015 * Math.sin(u * 3.1) + temblor * Math.sin(u * 40 + v * 30) * 0.004;
    return [xr, -v * TRAPO.alto, z];
  };

  return {
    grupo,
    sol,
    olas,
    visor,
    manivela,
    cubeta,
    sombraCubeta: sc,
    cuerdaCubeta,
    pez,
    pinzas,
    trapoRio,
    trapoMar,
    colgar,
    formaSuave,
    formaTiesa,
    COL,
  };
};

export type Muelle = ReturnType<typeof crearMuelle>;
