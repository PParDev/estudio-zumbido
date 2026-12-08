// El puesto de verduras: piso, estructura verde, toldo rosa y blanco, mostrador lateral con molino de manivela,
// la marchanta (solo del pecho para abajo: no tiene cabeza, y el faldón del toldo tapa lo que quede arriba), cortina
// enrollable con pizarrón por dentro, huacales con verduras, foco, papel picado, aventador y el pasillo del mercado.
// Ejes: Tilo en el centro; la cortina (frente del puesto) en z = −1.3; el mostrador a la derecha (x > 0.4).
import * as THREE from 'three';
import { cajaEntre, cajaRedonda, cilindro, elipsoide, esfera, malla, torno } from '../../_base/motor/formas';
import { materialContorno, ponerContorno, sombraContacto, toon, type Estudio } from '../../_base/motor/toon';
import { azar, type V3 } from '../../_base/motor/curvas';

export const CORTINA = { z: -1.3, x0: -1.35, x1: 1.35, arriba: 2.36 };
export const MOSTRADOR = { x0: 0.4, x1: 0.95, z0: -0.6, z1: 0.45, alto: 0.8 };
/** boquilla del molino (por donde sale la cebolla) y eje de la manivela */
export const MOLINO = { boca: [0.3, 0.9, -0.05] as V3, eje: [0.79, 0.93, -0.05] as V3, radio: 0.12, tolva: [0.56, 1.13, -0.05] as V3 };
/** hombros de la marchanta (detrás del faldón) */
export const MARCHANTA = { x: 1.22, z: -0.05, hombroY: 1.3 };
export const TABLA: V3 = [0.68, 0.82, 0.27];
/** clavo del aventador, en el frente del mostrador (a la altura de la mano de Tilo) */
export const CLAVO: V3 = [0.6, 0.66, 0.465];
export const FOCO: V3 = [-0.05, 2.02, -0.25];
/** huacal de cebollas en el piso, junto a Tilo */
export const HUACAL_PISO: V3 = [-0.62, 0, 0.42];
export const AJO_HUACAL: V3 = [-1.0, 0.52, -0.25];

const COLORES = {
  tubo: '#3E9B5B',
  rosa: '#F0457E',
  lona: '#FFF6EE',
  madera: '#C98A52',
  madera2: '#B37443',
  tabla: '#EBCB97',
  hierro: '#2F8A55',
  piel: '#9C6444',
  blusa: '#7DB8DE',
  delantal: '#F28AA0',
  delantal2: '#FFFFFF',
  cebolla: '#F6EEDC',
  rabito: '#C9A46A',
  jitomate: '#E8432F',
  chile: '#3FA34D',
  limon: '#8BCB3A',
  ajo: '#F4EBDD',
  peltre: '#2F6EC0',
  palma: '#D9B36A',
};

/** Palo (cilindro de radio r) que se acomoda entre dos puntos. */
export const crearPalo = (mat: THREE.Material, r: number, padre: THREE.Object3D) => {
  const geo = new THREE.CylinderGeometry(r, r, 1, 14, 1);
  const m = new THREE.Mesh(geo, mat);
  padre.add(m);
  const ya = new THREE.Vector3(0, 1, 0);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  return {
    m,
    entre: (p: V3 | THREE.Vector3, q: V3 | THREE.Vector3) => {
      if (Array.isArray(p)) a.set(...p);
      else a.copy(p);
      if (Array.isArray(q)) b.set(...q);
      else b.copy(q);
      const d = b.clone().sub(a);
      const l = Math.max(1e-4, d.length());
      m.position.copy(a).addScaledVector(d, 0.5);
      m.scale.set(1, l, 1);
      m.quaternion.setFromUnitVectors(ya, d.normalize());
    },
  };
};

/** Cebolla blanca entera (con rabito seco), de radio r, origen en su centro. */
export const crearCebolla = (estudio: Estudio, r: number, mundo = true) => {
  const g = new THREE.Group();
  const cuerpo = malla(
    torno([
      [0.001, -0.95],
      [0.55, -0.82],
      [0.95, -0.35],
      [0.98, 0.1],
      [0.75, 0.55],
      [0.3, 0.88],
      [0.08, 1.05],
      [0.001, 1.12],
    ]),
    toon(estudio, COLORES.cebolla, { mundo, brillo: 0.5 }),
    [0, 0, 0],
    g,
  );
  cuerpo.scale.setScalar(r);
  const rab = cilindro(toon(estudio, COLORES.rabito, { mundo }), r * 0.09, r * 0.45, [0, r * 1.25, 0], g);
  rab.rotation.z = 0.25;
  return g;
};

/** Cabeza de ajo (dientes alrededor), radio r. */
export const crearAjo = (estudio: Estudio, r: number, mundo = true) => {
  const g = new THREE.Group();
  const mat = toon(estudio, COLORES.ajo, { mundo, brillo: 0.35 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const d = elipsoide(mat, [r * 0.42, r * 0.85, r * 0.42], [Math.cos(a) * r * 0.5, 0, Math.sin(a) * r * 0.5], g);
    d.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
  }
  esfera(mat, r * 0.62, [0, 0, 0], g);
  cilindro(toon(estudio, COLORES.rabito, { mundo }), r * 0.1, r * 0.5, [0, r * 0.95, 0], g);
  return g;
};

/** Tazón de peltre azul con orilla negra; origen en el fondo. Trae su montoncito de cebolla picada. */
export const crearTazon = (estudio: Estudio) => {
  const g = new THREE.Group();
  const perfil: Array<[number, number]> = [
    [0.001, 0],
    [0.07, 0.004],
    [0.11, 0.035],
    [0.13, 0.085],
    [0.132, 0.095],
    [0.12, 0.092],
    [0.1, 0.045],
    [0.06, 0.016],
    [0.001, 0.014],
  ];
  const geo = new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), 36);
  geo.computeVertexNormals();
  malla(geo, toon(estudio, COLORES.peltre, { mundo: false, brillo: 0.6, lados: THREE.DoubleSide }), [0, 0, 0], g);
  const orilla = malla(new THREE.TorusGeometry(0.128, 0.007, 8, 40), toon(estudio, '#1A1822', { mundo: false }), [0, 0.094, 0], g);
  orilla.rotation.x = Math.PI / 2;
  orilla.userData.sinContorno = true;
  // montoncito de cebolla picada (crece con `llenar`)
  const monton = new THREE.Group();
  g.add(monton);
  const matP = toon(estudio, COLORES.cebolla, { mundo: false });
  for (let i = 0; i < 14; i++) {
    const a = azar(i, 41) * Math.PI * 2;
    const rr = Math.sqrt(azar(i, 42)) * 0.075;
    const p = cajaRedonda(matP, [0.026, 0.02, 0.026], 0.006, [Math.cos(a) * rr, 0.03 + azar(i, 43) * 0.02, Math.sin(a) * rr], monton);
    p.rotation.set(azar(i, 44) * 3, azar(i, 45) * 3, 0);
    p.userData.sinContorno = true;
  }
  ponerContorno(g, materialContorno(estudio, 3, false));
  return {
    grupo: g,
    llenar: (k: number) => {
      monton.visible = k > 0.02;
      monton.scale.set(1, Math.max(0.05, k), 1);
    },
  };
};

/** Aventador de palma tejida (origen en el mango). */
export const crearAventador = (estudio: Estudio) => {
  const g = new THREE.Group();
  const forma = new THREE.Shape();
  forma.moveTo(-0.11, 0.05);
  forma.quadraticCurveTo(-0.15, 0.24, 0, 0.27);
  forma.quadraticCurveTo(0.15, 0.24, 0.11, 0.05);
  forma.quadraticCurveTo(0, 0.02, -0.11, 0.05);
  const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.012, bevelEnabled: false, curveSegments: 18 });
  geo.translate(0, 0, -0.006);
  malla(geo, toon(estudio, COLORES.palma, { mundo: false, lados: THREE.DoubleSide }), [0, 0, 0], g);
  // tejido: rayitas cruzadas (bandas un poco más oscuras)
  const matT = toon(estudio, '#B98E45', { mundo: false, plano: true });
  for (let i = 0; i < 4; i++) {
    const b = cajaRedonda(matT, [0.2 - Math.abs(i - 1.5) * 0.03, 0.008, 0.016], 0.003, [0, 0.09 + i * 0.045, 0], g);
    b.userData.sinContorno = true;
  }
  cilindro(toon(estudio, '#8A5A2E', { mundo: false }), 0.012, 0.11, [0, 0, 0], g);
  ponerContorno(g, materialContorno(estudio, 2.5, false));
  return g;
};

export const crearPuesto = (estudio: Estudio, scene: THREE.Scene) => {
  const mundo = new THREE.Group();
  scene.add(mundo);
  const contorno = materialContorno(estudio, 3.2, true);

  // ---------------------------------------------------------------- piso y pasillo
  cajaEntre(toon(estudio, '#D8CDB8', { cuadro: 0.4, color2: '#CFC2AA' }), -6, 6, -0.1, 0, -14, 6, 0.02, mundo);
  // otros puestos del pasillo (lejos, colores pálidos: flores, frutas, ollas de barro)
  const lejos = new THREE.Group();
  mundo.add(lejos);
  const puestosLejos: Array<{ x: number; z: number; col: string; carga: string[] }> = [
    { x: -2.2, z: -5.2, col: '#9CC9A6', carga: ['#F7A8C4', '#FFE28A', '#F48AA8', '#FFFFFF'] },
    { x: 0.2, z: -5.6, col: '#A7C1E3', carga: ['#FFB25C', '#F7DD5A', '#E86B4A', '#9ED46A'] },
    { x: 2.5, z: -5.0, col: '#E9C29A', carga: ['#C9805A', '#B86A44', '#D79468'] },
  ];
  puestosLejos.forEach((p, i) => {
    const m = toon(estudio, p.col, { umbrales: [0.1, -0.5] });
    cajaEntre(m, p.x - 1.0, p.x + 1.0, 0, 0.85, p.z - 0.4, p.z + 0.4, 0.05, lejos);
    cajaEntre(toon(estudio, '#EDE4D4'), p.x - 1.1, p.x + 1.1, 2.2, 2.3, p.z - 0.8, p.z + 0.6, 0.04, lejos);
    for (const s of [-1, 1]) cilindro(toon(estudio, p.col), 0.04, 2.25, [p.x + s * 1.05, 1.12, p.z + 0.5], lejos);
    for (let k = 0; k < 9; k++) {
      const c = p.carga[k % p.carga.length];
      const r = i === 2 ? 0.17 : 0.12;
      if (i === 2) cilindro(toon(estudio, c), r, 0.32, [p.x - 0.8 + k * 0.2, 1.0, p.z], lejos, 0.06);
      else esfera(toon(estudio, c), r, [p.x - 0.8 + k * 0.2, 0.95 + (k % 2) * 0.08, p.z + ((k * 7) % 3) * 0.08 - 0.08], lejos);
    }
  });
  // luz de tragaluz: un rectángulo de luz pálida al fondo
  malla(new THREE.PlaneGeometry(14, 6), toon(estudio, '#F6EFDF', { plano: true }), [0, 3, -9], mundo).userData.sinContorno = true;

  // ---------------------------------------------------------------- estructura del puesto
  const tubo = toon(estudio, COLORES.tubo, { brillo: 0.4 });
  const postes: V3[] = [
    [CORTINA.x0, 0, CORTINA.z],
    [CORTINA.x1, 0, CORTINA.z],
    [1.5, 0, 0.45],
  ];
  postes.forEach(([x, , z]) => cilindro(tubo, 0.035, 2.6, [x, 1.3, z], mundo));
  const travesano = cilindro(tubo, 0.032, CORTINA.x1 - CORTINA.x0 + 0.1, [0, 2.55, CORTINA.z], mundo);
  travesano.rotation.z = Math.PI / 2;
  const travesano2 = cilindro(tubo, 0.03, 1.2, [1.0, 2.55, 0.45], mundo);
  travesano2.rotation.z = Math.PI / 2;

  // toldo de lona a rayas sobre el frente (sale hacia el pasillo)
  const toldo = new THREE.Group();
  toldo.position.set(0, 2.55, CORTINA.z);
  toldo.rotation.x = 0.32;
  mundo.add(toldo);
  for (let i = 0; i < 10; i++) {
    const x0 = -1.45 + i * 0.29;
    cajaEntre(toon(estudio, i % 2 ? COLORES.lona : COLORES.rosa), x0, x0 + 0.29, -0.02, 0.02, -1.0, 0.05, 0.01, toldo);
  }
  // faldón del toldo sobre el mostrador (cuelga de un tubo; tapa lo que hay arriba de la marchanta)
  const faldon = new THREE.Group();
  faldon.position.set(0, 0, 0.47);
  mundo.add(faldon);
  const rayas = 8;
  for (let i = 0; i < rayas; i++) {
    const x0 = 0.4 + i * 0.16;
    const m = toon(estudio, i % 2 ? COLORES.lona : COLORES.rosa, { lados: THREE.DoubleSide });
    cajaEntre(m, x0, x0 + 0.16, 1.24, 2.55, -0.012, 0.012, 0.004, faldon);
    // pico de abajo (orilla de olanes)
    const pico = elipsoide(m, [0.08, 0.075, 0.012], [x0 + 0.08, 1.24, 0], faldon);
    pico.scale.y = 0.075;
  }

  // papel picado: banderitas de colores con picos (sin dibujos)
  const papel = new THREE.Group();
  mundo.add(papel);
  const coloresPapel = ['#FF5FA2', '#FFD23F', '#3EC1D3', '#8BD45A', '#FF8A3D', '#B07CF0'];
  for (let i = 0; i < 11; i++) {
    const x = -1.25 + i * 0.235;
    const y = 2.4 - 0.05 * Math.sin((i / 10) * Math.PI);
    const forma = new THREE.Shape();
    forma.moveTo(-0.09, 0);
    forma.lineTo(0.09, 0);
    forma.lineTo(0.09, -0.15);
    for (let k = 0; k < 4; k++) {
      forma.lineTo(0.09 - (k + 0.5) * 0.045, -0.19);
      forma.lineTo(0.09 - (k + 1) * 0.045, -0.15);
    }
    forma.lineTo(-0.09, 0);
    const geo = new THREE.ShapeGeometry(forma);
    const ban = malla(geo, toon(estudio, coloresPapel[i % coloresPapel.length], { plano: true, lados: THREE.DoubleSide }), [x, y, -0.95], papel);
    ban.rotation.y = 0.05 * Math.sin(i * 2.1);
    ban.userData.sinContorno = true;
    // rombo calado (agujero falso: un rombo blanco crema)
    const rombo = malla(new THREE.CircleGeometry(0.03, 4), toon(estudio, '#FFF4E0', { plano: true, lados: THREE.DoubleSide }), [x, y - 0.075, -0.948], papel);
    rombo.userData.sinContorno = true;
  }
  const hilo = crearPalo(toon(estudio, '#6B5A4A', { plano: true }), 0.004, papel);
  hilo.entre([-1.35, 2.41, -0.95], [1.35, 2.41, -0.95]);
  hilo.m.userData.sinContorno = true;

  // foco desnudo
  const cable = crearPalo(toon(estudio, '#2A2430', { plano: true }), 0.006, mundo);
  cable.entre([FOCO[0], 2.55, FOCO[2]], [FOCO[0], FOCO[1] + 0.06, FOCO[2]]);
  cilindro(toon(estudio, '#3A3440'), 0.025, 0.05, [FOCO[0], FOCO[1] + 0.05, FOCO[2]], mundo);
  esfera(toon(estudio, '#FFF2B0', { plano: true, mundo: false }), 0.045, FOCO, mundo);

  // ---------------------------------------------------------------- mostrador lateral
  const mad = toon(estudio, COLORES.madera, { brillo: 0.15 });
  const M = MOSTRADOR;
  cajaEntre(mad, M.x0, M.x1, M.alto - 0.05, M.alto, M.z0, M.z1, 0.015, mundo);
  cajaEntre(toon(estudio, COLORES.madera2), M.x0 + 0.03, M.x1 - 0.03, 0, M.alto - 0.05, M.z0 + 0.03, M.z1 - 0.03, 0.01, mundo);
  // tablas del frente (rayitas de madera)
  for (let i = 0; i < 4; i++) cajaEntre(mad, M.x0 + 0.02, M.x0 + 0.03, 0.08 + i * 0.18, 0.2 + i * 0.18, M.z0 + 0.06, M.z1 - 0.06, 0.004, mundo);
  // tabla de picar (madera clara)
  cajaRedonda(toon(estudio, COLORES.tabla, { brillo: 0.2 }), [0.3, 0.025, 0.24], 0.01, TABLA, mundo);
  // huacal de jitomates y de chiles sobre el mostrador (al fondo)
  const huacalMostrador = (c: V3, color: string, n: number, rr: number, semilla: number, forma: 'bola' | 'chile') => {
    const g = new THREE.Group();
    g.position.set(...c);
    mundo.add(g);
    const tablitas = toon(estudio, '#D7A665');
    for (const s of [-1, 1]) {
      cajaEntre(tablitas, -0.2, 0.2, 0, 0.14, s * 0.15 - 0.012, s * 0.15 + 0.012, 0.005, g);
      cajaEntre(tablitas, s * 0.2 - 0.012, s * 0.2 + 0.012, 0, 0.14, -0.15, 0.15, 0.005, g);
    }
    const mat = toon(estudio, color, { brillo: 0.7 });
    for (let i = 0; i < n; i++) {
      const p: V3 = [(azar(i, semilla) - 0.5) * 0.3, 0.12 + azar(i, semilla + 1) * 0.06, (azar(i, semilla + 2) - 0.5) * 0.22];
      if (forma === 'bola') esfera(mat, rr, p, g);
      else {
        const ch = elipsoide(mat, [rr * 0.5, rr * 1.4, rr * 0.5], p, g);
        ch.rotation.set(1.2, azar(i, semilla + 3) * 3, 0.3);
      }
    }
    return g;
  };
  huacalMostrador([0.68, M.alto, -0.38], COLORES.jitomate, 9, 0.05, 11, 'bola');

  // ---------------------------------------------------------------- tarima de huacales a la izquierda
  const tarima = toon(estudio, '#A9784A');
  cajaEntre(tarima, -1.32, -0.82, 0, 0.4, -1.0, 0.35, 0.02, mundo);
  const huacalT = (c: V3, color: string, forma: 'bola' | 'chile' | 'cebolla' | 'ajo', semilla: number) => {
    const g = new THREE.Group();
    g.position.set(...c);
    mundo.add(g);
    const tablitas = toon(estudio, '#D7A665');
    for (const s of [-1, 1]) {
      cajaEntre(tablitas, -0.22, 0.22, 0, 0.13, s * 0.15 - 0.012, s * 0.15 + 0.012, 0.005, g);
      cajaEntre(tablitas, s * 0.22 - 0.012, s * 0.22 + 0.012, 0, 0.13, -0.15, 0.15, 0.005, g);
    }
    const mat = toon(estudio, color, { brillo: 0.7 });
    for (let i = 0; i < 8; i++) {
      const p: V3 = [(azar(i, semilla) - 0.5) * 0.32, 0.12 + azar(i, semilla + 1) * 0.07, (azar(i, semilla + 2) - 0.5) * 0.2];
      if (forma === 'bola') esfera(mat, 0.045, p, g);
      else if (forma === 'chile') {
        const ch = elipsoide(mat, [0.022, 0.07, 0.022], p, g);
        ch.rotation.set(1.3, azar(i, semilla + 3) * 3, 0.4);
      } else if (forma === 'cebolla') {
        const ce = crearCebolla(estudio, 0.055);
        ce.position.set(...p);
        ce.rotation.z = (azar(i, semilla + 4) - 0.5) * 1.2;
        g.add(ce);
      } else {
        const aj = crearAjo(estudio, 0.045);
        aj.position.set(...p);
        g.add(aj);
      }
    }
    g.rotation.y = 0.5 * Math.PI;
    return g;
  };
  huacalT([-1.07, 0.4, -0.72], COLORES.limon, 'bola', 21);
  huacalT([-1.07, 0.4, -0.25], COLORES.ajo, 'ajo', 31);
  huacalT([-1.07, 0.4, 0.2], COLORES.chile, 'chile', 41);
  // huacal de cebollas en el piso, junto a Tilo
  const piso = huacalT(HUACAL_PISO, COLORES.cebolla, 'cebolla', 51);
  piso.rotation.y = 0.3;

  // ---------------------------------------------------------------- molino de manivela
  const molino = new THREE.Group();
  mundo.add(molino);
  const hierro = toon(estudio, COLORES.hierro, { brillo: 0.6 });
  const B = MOLINO.boca;
  const cuerpo = cilindro(hierro, 0.065, 0.42, [0.53, B[1] + 0.03, B[2]], molino, 0.02);
  cuerpo.rotation.z = Math.PI / 2;
  // tolva (embudo) arriba
  const tolva = malla(
    torno([
      [0.035, 0],
      [0.05, 0.05],
      [0.1, 0.13],
      [0.11, 0.15],
    ]),
    toon(estudio, COLORES.hierro, { brillo: 0.5, lados: THREE.DoubleSide }),
    [0.56, B[1] + 0.06, B[2]],
    molino,
  );
  tolva.userData.tolva = true;
  // boquilla con su placa
  const placa = cilindro(toon(estudio, '#256F45'), 0.07, 0.03, [B[0] + 0.01, B[1] + 0.03, B[2]], molino, 0.01);
  placa.rotation.z = Math.PI / 2;
  // prensa al mostrador
  cajaEntre(hierro, 0.5, 0.62, M.alto - 0.16, B[1] - 0.02, B[2] - 0.04, B[2] + 0.04, 0.01, molino);
  cajaEntre(hierro, 0.48, 0.64, M.alto - 0.2, M.alto - 0.14, B[2] - 0.05, B[2] + 0.05, 0.01, molino);
  // manivela (gira alrededor del eje x)
  const manivela = new THREE.Group();
  manivela.position.set(...MOLINO.eje);
  molino.add(manivela);
  const brazo = cajaRedonda(hierro, [0.02, MOLINO.radio + 0.03, 0.03], 0.008, [0.03, MOLINO.radio / 2, 0], manivela);
  brazo.userData.brazo = true;
  const perilla = cilindro(toon(estudio, '#8A4F27', { brillo: 0.4 }), 0.02, 0.08, [0.08, MOLINO.radio, 0], manivela);
  perilla.rotation.z = Math.PI / 2;
  // una cebolla esperando en la tolva
  const enTolva = crearCebolla(estudio, 0.05);
  enTolva.position.set(0.56, B[1] + 0.18, B[2]);
  molino.add(enTolva);

  // ---------------------------------------------------------------- la marchanta (del pecho para abajo, sin cabeza)
  const marchanta = new THREE.Group();
  marchanta.position.set(MARCHANTA.x, 0, MARCHANTA.z);
  mundo.add(marchanta);
  const blusa = toon(estudio, COLORES.blusa);
  const torso = malla(new THREE.CapsuleGeometry(0.22, 0.5, 8, 20), blusa, [0, 1.05, 0], marchanta);
  torso.scale.set(1, 1, 1.05);
  // delantal (frente hacia −x) con cuadritos y bolsa
  const del = new THREE.Group();
  del.position.set(-0.2, 0.98, 0);
  marchanta.add(del);
  cajaRedonda(toon(estudio, COLORES.delantal), [0.05, 0.48, 0.36], 0.02, [0, 0, 0], del);
  const blanco = toon(estudio, COLORES.delantal2, { plano: true });
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 3; k++) {
      if ((i + k) % 2) continue;
      const c = cajaRedonda(blanco, [0.006, 0.09, 0.09], 0.003, [-0.027, 0.16 - i * 0.11, -0.11 + k * 0.11], del);
      c.userData.sinContorno = true;
    }
  cajaRedonda(toon(estudio, '#E06C86'), [0.02, 0.1, 0.18], 0.01, [-0.035, -0.08, 0], del);
  const manga = toon(estudio, COLORES.blusa);
  const piel = toon(estudio, COLORES.piel, { brillo: 0.3 });
  const brazos = [0, 1].map(() => ({ sup: crearPalo(manga, 0.04, mundo), puno: crearPalo(manga, 0.036, mundo), inf: crearPalo(piel, 0.028, mundo) }));
  const manos = [0, 1].map(() => {
    const g = new THREE.Group();
    mundo.add(g);
    elipsoide(piel, [0.048, 0.04, 0.052], [0, 0, 0], g);
    // pulgar
    elipsoide(piel, [0.018, 0.025, 0.018], [0.0, 0.022, 0.042], g);
    return g;
  });
  /** Pone las manos de la marchanta (0 izquierda, más cerca de la cortina; 1 derecha, la de la manivela). */
  const ponerManos = (p0: V3, p1: V3) => {
    [p0, p1].forEach((p, i) => {
      const s = i === 0 ? -1 : 1;
      const hombro: V3 = [MARCHANTA.x - 0.05, MARCHANTA.hombroY, MARCHANTA.z + s * 0.22];
      const codo: V3 = [(hombro[0] + p[0]) / 2 + 0.08, (hombro[1] + p[1]) / 2 - 0.03, (hombro[2] + p[2]) / 2 + s * 0.06];
      brazos[i].sup.entre(hombro, codo);
      brazos[i].inf.entre(codo, p);
      // manga 3/4: cubre el primer tramo del antebrazo
      brazos[i].puno.entre(codo, [codo[0] + (p[0] - codo[0]) * 0.4, codo[1] + (p[1] - codo[1]) * 0.4, codo[2] + (p[2] - codo[2]) * 0.4]);
      manos[i].position.set(...p);
    });
  };

  // ---------------------------------------------------------------- cortina enrollable (pizarrón por dentro)
  const cortina = new THREE.Group();
  mundo.add(cortina);
  const rollo = cilindro(toon(estudio, '#8E9AA6', { brillo: 0.3 }), 0.12, CORTINA.x1 - CORTINA.x0, [0, CORTINA.arriba + 0.04, CORTINA.z - 0.02], cortina, 0.02);
  rollo.rotation.z = Math.PI / 2;
  // la cara interior: pizarrón (no pierde color al congelarse)
  const hoja = new THREE.Group();
  cortina.add(hoja);
  const cara = malla(new THREE.PlaneGeometry(1, 1), toon(estudio, '#24302B', { mundo: false, plano: true }), [0, 0, 0], hoja);
  cara.userData.sinContorno = true;
  const reves = malla(new THREE.PlaneGeometry(1, 1), toon(estudio, '#9AA7B3', { lados: THREE.BackSide }), [0, 0, -0.01], hoja);
  reves.userData.sinContorno = true;
  // rayitas de la lámina (muy tenues, por dentro)
  const costillas: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const c = malla(new THREE.PlaneGeometry(1, 0.012), toon(estudio, '#2C3934', { mundo: false, plano: true }), [0, 0, 0.002], cortina);
    c.userData.sinContorno = true;
    costillas.push(c);
  }
  const barra = cajaRedonda(toon(estudio, '#5E6B78', { brillo: 0.5 }), [CORTINA.x1 - CORTINA.x0, 0.06, 0.06], 0.02, [0, 0, CORTINA.z], cortina);
  const jaladera = cajaRedonda(toon(estudio, '#3A3440'), [0.12, 0.03, 0.03], 0.012, [0, 0, 0], cortina);
  const cordon = crearPalo(toon(estudio, '#E8D9B5'), 0.008, cortina);
  const cuerdaPunta = esfera(toon(estudio, '#E8D9B5'), 0.02, [0, 0, 0], cortina);
  /** Baja la cortina hasta `y` (y = arriba: enrollada). La jaladera y el cordón cuelgan de la barra. */
  const JX = -0.55;
  const ponerCortina = (y: number, puntaCordon?: THREE.Vector3) => {
    const alto = Math.max(0.001, CORTINA.arriba - y);
    hoja.visible = alto > 0.02;
    hoja.position.set(0, y + alto / 2, CORTINA.z + 0.01);
    hoja.scale.set(CORTINA.x1 - CORTINA.x0, alto, 1);
    costillas.forEach((c, i) => {
      const yy = y + 0.1 + i * 0.2;
      c.visible = yy < CORTINA.arriba && alto > 0.1;
      c.position.set(0, yy, CORTINA.z + 0.013);
      c.scale.set(CORTINA.x1 - CORTINA.x0, 1, 1);
    });
    barra.position.set(0, y, CORTINA.z + 0.02);
    jaladera.position.set(JX, y - 0.035, CORTINA.z + 0.06);
    const arriba = new THREE.Vector3(JX, y - 0.05, CORTINA.z + 0.06);
    const punta = puntaCordon ?? new THREE.Vector3(JX, Math.max(0.02, y - 1.1), CORTINA.z + 0.08);
    cordon.entre(arriba, punta);
    cuerdaPunta.position.copy(punta);
  };

  // ---------------------------------------------------------------- aventador colgado del clavo
  esfera(toon(estudio, '#555'), 0.012, [CLAVO[0], CLAVO[1], CLAVO[2] - 0.01], mundo);

  ponerContorno(mundo, contorno);
  // sombra de contacto de la marchanta no hace falta (el mostrador la tapa)
  const sombra = sombraContacto(estudio, 0.3);
  sombra.scale.set(0.5, 1, 0.4);
  sombra.position.set(MOSTRADOR.x0 + 0.27, 0.002, 0.12);
  mundo.add(sombra);

  return { mundo, manivela, ponerManos, ponerCortina, enTolva, lejos, JX };
};
