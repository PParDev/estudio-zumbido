// El baño de Tilo (tarde): azulejo azul cielo con junta blanca, piso de baldosa, tapete verde, cortina de lunares,
// ventanita esmerilada, tina blanca empotrada con agua, cerro de espuma, llave de cromo con su gota, desagüe con tapón
// y cadenita, jabonera con jabón, pato y barquito. Ejes: la tina va a lo largo de x (cabecera en −x, llave en +x), la
// pared de atrás en z = −0.42 y la del extremo en x = +0.57. Todo en metros; el piso en y = 0.
import * as THREE from 'three';
import { azar, type V3 } from '../../_base/motor/curvas';
import { cajaEntre, cajaRedonda, capsula, cilindro, elipsoide, esfera, malla } from '../../_base/motor/formas';
import { materialContorno, ponerContorno, toon, type Estudio } from '../../_base/motor/toon';
import { GOTA_GEO } from '../../_base/piezas/objetos';
import { arrugasPunta, COLOR_ARRUGA, matEspuma } from './tilo-tina';
import { COLOR } from '../../_base/tilo/medidas';

export const TINA = { x0: -0.55, x1: 0.55, z0: -0.4, z1: 0.38, borde: 0.42, grueso: 0.075, fondo: 0.06 };
export const AGUA = 0.28;
export const PARED_Z = -0.42;
export const PARED_X = 0.57;
export const AZULEJO = '#8FD0EE';

const rectRedondo = (x0: number, x1: number, y0: number, y1: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0);
  s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x1, y1 - r);
  s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  s.lineTo(x0 + r, y1);
  s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, y0 + r);
  s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};

export const crearBano = (estudio: Estudio, scene: THREE.Scene) => {
  const contorno = materialContorno(estudio, 3.4, true);
  const fino = materialContorno(estudio, 2, true);
  const raiz = new THREE.Group();
  scene.add(raiz);

  // piso, paredes con azulejo (junta blanca de 10 cm), ventanita, cortina y tapete
  const fijo = new THREE.Group();
  raiz.add(fijo);
  cajaRedonda(toon(estudio, '#FBFBF8', { cuadro: 0.22, color2: '#E3E6EC' }), [5, 0.1, 5], 0.02, [0, -0.05, 0.8], fijo);
  const azul = toon(estudio, AZULEJO, { umbrales: [0.0, -0.6] });
  cajaEntre(azul, -2.5, PARED_X + 0.05, 0, 2.6, PARED_Z - 0.05, PARED_Z, 0.005, fijo);
  cajaEntre(azul, PARED_X, PARED_X + 0.05, 0, 2.6, PARED_Z - 0.05, 2.5, 0.005, fijo);
  const junta = toon(estudio, '#FFFFFF', { plano: true });
  const tiras: THREE.Mesh[] = [];
  for (let i = 0; i <= 26; i++) {
    const y = i * 0.1;
    tiras.push(cajaEntre(junta, -2.5, PARED_X, y - 0.004, y + 0.004, PARED_Z, PARED_Z + 0.003, 0.001, fijo));
    tiras.push(cajaEntre(junta, PARED_X - 0.003, PARED_X, y - 0.004, y + 0.004, PARED_Z, 2.5, 0.001, fijo));
  }
  for (let i = 0; i <= 31; i++) {
    const x = PARED_X - i * 0.1;
    tiras.push(cajaEntre(junta, x - 0.004, x + 0.004, 0, 2.6, PARED_Z, PARED_Z + 0.003, 0.001, fijo));
    const z = PARED_Z + i * 0.1;
    tiras.push(cajaEntre(junta, PARED_X - 0.003, PARED_X, 0, 2.6, z - 0.004, z + 0.004, 0.001, fijo));
  }
  tiras.forEach((t) => (t.userData.sinContorno = true));
  // ventanita esmerilada (luz de tarde)
  const marco = toon(estudio, '#FFFFFF');
  cajaEntre(marco, -0.62, -0.18, 1.08, 1.5, PARED_Z, PARED_Z + 0.03, 0.012, fijo);
  const vidrio = toon(estudio, '#FFE6B0', { plano: true });
  const v = cajaEntre(vidrio, -0.6, -0.2, 1.1, 1.48, PARED_Z + 0.02, PARED_Z + 0.04, 0.004, fijo);
  v.userData.sinContorno = true;
  cajaEntre(marco, -0.41, -0.39, 1.1, 1.48, PARED_Z + 0.03, PARED_Z + 0.045, 0.004, fijo);
  // tapete redondo
  cilindro(toon(estudio, '#BFE3B4'), 0.3, 0.012, [0.15, 0.006, 0.9], fijo, 0.005);
  // cortina corrida a la cabecera, con lunares amarillos
  const tela = toon(estudio, '#FFFFFF', { umbrales: [0.2, -0.4] });
  const lunar = toon(estudio, '#FFD84A', { plano: true });
  const barra = cilindro(toon(estudio, '#D9DEE3', { brillo: 0.6 }), 0.012, 1.25, [0, 1.62, TINA.z1 + 0.02], fijo);
  barra.rotation.set(0, 0, Math.PI / 2);
  for (let i = 0; i < 6; i++) {
    const x = -0.62 + i * 0.045;
    const pl = capsula(tela, 0.035, 1.05, [x, 1.07, TINA.z1 + 0.02 + (i % 2) * 0.02], fijo);
    for (let k = 0; k < 7; k++) {
      const m = elipsoide(lunar, [0.012, 0.012, 0.003], [0, -0.45 + k * 0.15 + (i % 2) * 0.07, 0.035], pl);
      m.userData.sinContorno = true;
    }
  }

  // la tina: aro redondeado (extruido con bisel) y su fondo
  const blanco = toon(estudio, '#F8F8F4', { brillo: 0.35 });
  const r = 0.11;
  const forma = rectRedondo(TINA.x0, TINA.x1, -TINA.z1, -TINA.z0, r);
  forma.holes.push(rectRedondo(TINA.x0 + TINA.grueso, TINA.x1 - TINA.grueso, -TINA.z1 + TINA.grueso, -TINA.z0 - TINA.grueso, r - 0.05));
  const geoTina = new THREE.ExtrudeGeometry(forma, { depth: TINA.borde - 0.05, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.025, bevelSegments: 5, curveSegments: 14 });
  geoTina.rotateX(-Math.PI / 2);
  geoTina.translate(0, 0.025, 0);
  const tina = malla(geoTina, blanco, [0, 0, 0], fijo);
  cajaEntre(blanco, TINA.x0 + 0.05, TINA.x1 - 0.05, 0.01, TINA.fondo, TINA.z0 + 0.05, TINA.z1 - 0.05, 0.02, fijo);
  void tina;

  ponerContorno(fijo, contorno);

  // agua (sube y baja con el nivel)
  const agua = cajaEntre(toon(estudio, '#86D3EE', { umbrales: [0.2, -0.5] }), TINA.x0 + 0.06, TINA.x1 - 0.06, 0, 1, TINA.z0 + 0.06, TINA.z1 - 0.06, 0.01, raiz);
  agua.userData.sinContorno = true;
  const nivelAgua = (y: number) => {
    const h = Math.max(0.002, y - TINA.fondo);
    agua.scale.y = h;
    agua.position.y = TINA.fondo + h / 2;
    agua.visible = y > TINA.fondo + 0.004;
  };

  // cerro de espuma: bolitas con altura sobre el agua; más alto junto a la cabecera (Tilo)
  const espumaMat = matEspuma(estudio, true);
  const cerro = new THREE.Group();
  raiz.add(cerro);
  const bolitas: Array<{ m: THREE.Mesh; alto: number; r: number }> = [];
  for (let i = 0; i < 95; i++) {
    const x = TINA.x0 + 0.1 + azar(i, 3) * (TINA.x1 - TINA.x0 - 0.2);
    const z = TINA.z0 + 0.1 + azar(i, 4) * (TINA.z1 - TINA.z0 - 0.2);
    if (Math.hypot(x - 0.0, z - 0.17) < 0.17) continue;
    const cerca = Math.max(0, 1 - Math.hypot(x + 0.2, z * 0.9) / 0.45);
    const alto = 0.02 + cerca * 0.07 + azar(i, 5) * 0.03;
    const rr = 0.05 + azar(i, 6) * 0.04 + cerca * 0.02;
    bolitas.push({ m: esfera(espumaMat, rr, [x, AGUA + alto, z], cerro), alto, r: rr });
  }
  ponerContorno(cerro, materialContorno(estudio, 3, true));
  /** k: 1 = cerro completo, 0 = se fue con el agua */
  const espuma = (nivel: number, k: number) => {
    for (const b of bolitas) {
      b.m.position.y = nivel + b.alto * k;
      b.m.scale.setScalar(Math.max(1e-3, b.r * (0.2 + 0.8 * k)));
      b.m.visible = k > 0.02;
    }
  };

  // llave de cromo con cuello curvo; el pico se pone en `ponerLlave`
  const cromo = toon(estudio, '#CCD6DE', { brillo: 0.9, umbrales: [0.25, -0.3] });
  const llave = new THREE.Group();
  raiz.add(llave);
  const ponerLlave = (pico: V3) => {
    llave.clear();
    const base: V3 = [PARED_X, pico[1] + 0.09, pico[2]];
    cilindro(cromo, 0.035, 0.03, [PARED_X - 0.01, base[1], base[2]], llave).rotation.z = Math.PI / 2;
    const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...base), new THREE.Vector3(pico[0] - 0.01, base[1] + 0.07, pico[2]), new THREE.Vector3(pico[0], pico[1] + 0.012, pico[2]));
    malla(new THREE.TubeGeometry(curva, 30, 0.017, 14, false), cromo, [0, 0, 0], llave);
    cilindro(cromo, 0.021, 0.03, [pico[0], pico[1] + 0.01, pico[2]], llave, 0.006);
    for (const dz of [-0.13, 0.13]) {
      cilindro(cromo, 0.022, 0.03, [PARED_X - 0.015, base[1] + 0.03, base[2] + dz], llave).rotation.z = Math.PI / 2;
      esfera(cromo, 0.024, [PARED_X - 0.04, base[1] + 0.03, base[2] + dz], llave);
    }
    ponerContorno(llave, contorno);
  };

  // gota: torno de la base (punta arriba), transparente y con brillo; sirve también de burbuja-lupa
  const gota = new THREE.Group();
  raiz.add(gota);
  const matGota = new THREE.MeshBasicMaterial({ color: '#9FDDF6', transparent: true, opacity: 0.55, depthWrite: false });
  const cuerpoGota = malla(GOTA_GEO, matGota, [0, 0, 0], gota);
  cuerpoGota.renderOrder = 5;
  const contGota = new THREE.Mesh(GOTA_GEO, materialContorno(estudio, 3, false));
  contGota.userData.esContorno = true;
  cuerpoGota.add(contGota);
  const brillo = esfera(new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), 0.22, [-0.38, 0.3, 0.6], gota);
  brillo.scale.set(0.2, 0.3, 0.12);
  brillo.renderOrder = 6;
  // ojo enorme que se ve a través de la gota (lupa)
  const ojo = new THREE.Group();
  gota.add(ojo);
  const blancoOjo = elipsoide(toon(estudio, COLOR.ojo, { mundo: false, plano: true }), [0.62, 0.82, 0.1], [0, -0.05, 0], ojo);
  elipsoide(toon(estudio, COLOR.pupila, { mundo: false, plano: true }), [0.36, 0.5, 0.1], [0.05, -0.1, 0.05], ojo);
  elipsoide(toon(estudio, '#FFFFFF', { mundo: false, plano: true }), [0.12, 0.15, 0.05], [0.17, 0.12, 0.1], ojo);
  ponerContorno(ojo, materialContorno(estudio, 3, false));
  void blancoOjo;

  // jabonera con jabón rosa, pato, barquito
  const jabonera = cajaRedonda(blanco, [0.13, 0.025, 0.09], 0.012, [0, 0, 0], raiz);
  const jabon = cajaRedonda(toon(estudio, '#FF9EC0', { brillo: 0.7, mundo: false }), [0.075, 0.03, 0.048], 0.014, [0, 0, 0], raiz);
  jabon.scale.setScalar(1.3); // que se lea en la cabeza de Tilo a tamaño de celular
  const pato = new THREE.Group();
  raiz.add(pato);
  const amarillo = toon(estudio, '#FFD23F', { brillo: 0.4 });
  elipsoide(amarillo, [0.06, 0.042, 0.045], [0, 0.02, 0], pato);
  esfera(amarillo, 0.033, [0.035, 0.075, 0], pato);
  elipsoide(amarillo, [0.022, 0.012, 0.03], [-0.06, 0.04, 0], pato).rotation.z = 0.6;
  elipsoide(toon(estudio, '#FF8A3D'), [0.022, 0.008, 0.016], [0.07, 0.07, 0], pato);
  for (const s of [1, -1]) esfera(toon(estudio, '#17121C', { plano: true }), 0.006, [0.05, 0.088, s * 0.02], pato);
  ponerContorno(pato, fino);
  const barco = new THREE.Group();
  raiz.add(barco);
  elipsoide(toon(estudio, '#E8483B', { brillo: 0.4 }), [0.07, 0.025, 0.035], [0, 0.012, 0], barco);
  cilindro(toon(estudio, '#FFFFFF'), 0.004, 0.08, [0, 0.06, 0], barco, 0.002);
  const vela = new THREE.Shape();
  vela.moveTo(0, 0);
  vela.lineTo(0.045, 0);
  vela.lineTo(0, 0.065);
  malla(new THREE.ShapeGeometry(vela), toon(estudio, '#FFFFFF', { lados: THREE.DoubleSide }), [0.004, 0.035, 0], barco);
  ponerContorno(barco, fino);

  // desagüe, tapón de hule y cadenita de bolitas (se ponen en escena)
  const rejilla = cilindro(cromo, 0.03, 0.006, [0, 0, 0], raiz, 0.002);
  const hueco = cilindro(toon(estudio, '#2B2F3A', { plano: true }), 0.022, 0.007, [0, 0, 0], raiz, 0.002);
  const tapon = new THREE.Group();
  raiz.add(tapon);
  const hule = toon(estudio, '#3A3F4C', { brillo: 0.3, mundo: false });
  cilindro(hule, 0.03, 0.028, [0, 0.014, 0], tapon, 0.008);
  const argolla = malla(new THREE.TorusGeometry(0.012, 0.0035, 8, 20), cromo, [0, 0.036, 0], tapon);
  void argolla;
  tapon.scale.setScalar(1.35);
  ponerContorno(tapon, fino);
  const cadena: THREE.Mesh[] = [];
  const cromoTilo = toon(estudio, '#CCD6DE', { brillo: 0.9, mundo: false });
  const grupoCadena = new THREE.Group();
  raiz.add(grupoCadena);
  for (let i = 0; i < 40; i++) cadena.push(esfera(cromoTilo, 0.0075, [0, 0, 0], grupoCadena));
  ponerContorno(grupoCadena, fino);
  /** cadenita de a (tapón) a b (borde), colgando */
  const ponerCadena = (a: V3, b: V3, comba: number) => {
    cadena.forEach((m, i) => {
      const u = i / (cadena.length - 1);
      m.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - comba * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u);
    });
  };

  // remolino del desagüe: embudo de agua con rayas que giran
  const embudo = new THREE.Group();
  raiz.add(embudo);
  const conoGeo = new THREE.ConeGeometry(0.16, 0.12, 40, 1, true);
  conoGeo.rotateX(Math.PI);
  conoGeo.translate(0, 0.06, 0);
  malla(conoGeo, toon(estudio, '#5FBCE0', { lados: THREE.DoubleSide, mundo: false }), [0, 0, 0], embudo).userData.sinContorno = true;
  const rayas = new THREE.Group();
  embudo.add(rayas);
  const blancoRaya = toon(estudio, '#E9FAFF', { plano: true, mundo: false });
  for (let k = 0; k < 4; k++) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const a = k * (Math.PI / 2) + u * 4.2;
      const rr = 0.155 * (1 - u) + 0.01;
      pts.push(new THREE.Vector3(Math.cos(a) * rr, 0.12 * (1 - u) + 0.004, Math.sin(a) * rr));
    }
    malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.005, 5, false), blancoRaya, [0, 0, 0], rayas).userData.sinContorno = true;
  }

  return { raiz, nivelAgua, espuma, ponerLlave, gota, cuerpoGota, ojo, jabonera, jabon, pato, barco, rejilla, hueco, tapon, ponerCadena, embudo, rayas, cadena };
};

export type Bano = ReturnType<typeof crearBano>;

/** Pie descalzo que sale de la espuma (dedos arriba, con arrugas en las yemas). Origen en el talón. */
export const crearPie = (estudio: Estudio) => {
  const g = new THREE.Group();
  const piel = toon(estudio, COLOR.piel, { brillo: 0.12, mundo: false });
  const arruga = toon(estudio, COLOR_ARRUGA, { plano: true, mundo: false });
  elipsoide(piel, [0.05, 0.1, 0.04], [0, 0.08, 0], g);
  for (let i = 0; i < 3; i++) {
    const d = new THREE.Group();
    d.position.set(-0.028 + i * 0.028, 0.185, 0.005);
    g.add(d);
    esfera(piel, 0.019, [0, 0, 0], d);
    const a = new THREE.Group();
    a.position.set(0, 0.019, 0);
    a.rotation.x = Math.PI;
    d.add(a);
    arrugasPunta(arruga, 0.019, a, 2, 30 + i);
  }
  ponerContorno(g, materialContorno(estudio, 3.4, false));
  return g;
};
