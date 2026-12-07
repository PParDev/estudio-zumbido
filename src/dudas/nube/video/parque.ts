// El parque de "La nube que pesa": loma de pasto de día, cielo azul claro, lomas al fondo, un árbol de copa redonda,
// la cobija de cuadros, las nubes de caricatura (esferas blancas juntas) y la báscula de baño genérica.
// Medidas en metros. Tilo se acuesta sobre la cobija con la cabeza hacia −z; la nube protagonista flota encima.
import * as THREE from 'three';
import { azar, type V3 } from '../motor/curvas';
import { cajaRedonda, cilindro, elipsoide, esfera, malla } from '../motor/formas';
import { materialContorno, ponerContorno, sombraContacto, toon, type Estudio } from '../motor/toon';

export const CIELO = '#9AD6F2';
export const COBIJA = { x: 0, z: -0.15, ancho: 1.2, largo: 1.6 };
/** la nube protagonista (centro) y el lado del cubo de gis que la encierra */
export const NUBE: V3 = [0.2, 3.5, -3.4];
export const CUBO = 2.7;
/** donde queda la báscula (bajo la nubecita) */
export const BASCULA: V3 = [0.15, 0, 0.05];

/** Nube de caricatura: esferas blancas juntas (base plana, panza redonda). */
export const crearNube = (estudio: Estudio, padre: THREE.Object3D, tam: number, semilla: number, mundo = true) => {
  const g = new THREE.Group();
  padre.add(g);
  const mat = toon(estudio, '#FFFFFF', { mundo, umbrales: [0.12, -0.35] });
  // la sombra de la nube tira a azul (no a morado)
  mat.uniforms.uSombra.value = new THREE.Vector3(0.62, 0.7, 0.92);
  mat.uniforms.uMedio.value = new THREE.Vector3(0.84, 0.88, 0.98);
  const bolas: Array<[number, number, number, number]> = [
    [0, 0.05, 0, 0.55],
    [-0.52, -0.08, 0.05, 0.4],
    [0.55, -0.06, -0.02, 0.43],
    [-0.22, 0.38, -0.05, 0.42],
    [0.27, 0.33, 0.04, 0.4],
    [0.02, 0.62, -0.02, 0.3],
    [-0.88, -0.2, 0, 0.26],
    [0.92, -0.2, 0.02, 0.27],
    [-0.1, -0.12, 0.35, 0.36],
    [0.3, -0.1, -0.35, 0.34],
  ];
  bolas.forEach(([x, y, z, r], i) => {
    const k = 0.92 + azar(i, semilla) * 0.16;
    elipsoide(mat, [r * k * tam, r * k * tam * 0.92, r * k * tam], [x * tam, y * tam, z * tam], g);
  });
  ponerContorno(g, materialContorno(estudio, 3.4, mundo));
  return g;
};

/** Báscula de baño redonda, carátula de aguja grande inclinada hacia el frente (sin marca). Origen en el piso. */
export const crearBascula = (estudio: Estudio, mundo = true) => {
  const g = new THREE.Group();
  const cuerpo = toon(estudio, '#F4F1EA', { mundo, brillo: 0.3 });
  cilindro(cuerpo, 0.24, 0.07, [0, 0.035, 0], g, 0.03);
  cilindro(toon(estudio, '#9FB4C8', { mundo }), 0.2, 0.012, [0, 0.074, 0.0], g, 0.004);
  // carátula: caja redonda inclinada al frente
  const car = new THREE.Group();
  car.position.set(0, 0.09, 0.2);
  car.rotation.x = -0.75;
  g.add(car);
  cajaRedonda(cuerpo, [0.24, 0.17, 0.05], 0.02, [0, 0, 0], car);
  const fondo = malla(new THREE.CircleGeometry(0.075, 40), toon(estudio, '#FFFDF5', { mundo, plano: true }), [0, 0, 0.026], car);
  fondo.userData.sinContorno = true;
  // rayitas de la escala (de −100° a 100°) y el 0 marcado en rojo
  const rayas = new THREE.Group();
  rayas.position.set(0, 0, 0.028);
  car.add(rayas);
  for (let i = 0; i <= 10; i++) {
    const a = ((-100 + i * 20) * Math.PI) / 180;
    const m = malla(new THREE.PlaneGeometry(0.006, i % 5 === 0 ? 0.022 : 0.013), new THREE.MeshBasicMaterial({ color: i === 0 ? '#E8553E' : '#2E3A5C' }), [Math.sin(a) * 0.06, Math.cos(a) * 0.06, 0], rayas);
    m.rotation.z = -a;
    m.userData.sinContorno = true;
  }
  const aguja = new THREE.Group();
  aguja.position.set(0, 0, 0.031);
  car.add(aguja);
  const ag = malla(new THREE.PlaneGeometry(0.009, 0.066), new THREE.MeshBasicMaterial({ color: '#E8553E' }), [0, 0.03, 0], aguja);
  ag.userData.sinContorno = true;
  const eje = malla(new THREE.CircleGeometry(0.01, 16), new THREE.MeshBasicMaterial({ color: '#2E3A5C' }), [0, 0, 0.001], aguja);
  eje.userData.sinContorno = true;
  ponerContorno(g, materialContorno(estudio, 3.0, mundo));
  /** ángulo de la aguja: 0 = en el cero (arriba a la izquierda del todo) … 1 = una rayita */
  const marcar = (k: number) => {
    aguja.rotation.z = ((100 - k * 20) * Math.PI) / 180;
  };
  marcar(0);
  return { grupo: g, marcar };
};

export const crearParque = (estudio: Estudio, scene: THREE.Scene) => {
  const mundo = new THREE.Group();
  scene.add(mundo);
  const w = (hex: string, brillo = 0) => toon(estudio, hex, { brillo });

  // loma principal (la cima en la cobija) y lomas del fondo
  const pasto = toon(estudio, '#7ED36A', { umbrales: [0.55, 0.0] });
  elipsoide(pasto, [40, 4, 40], [0, -4, -0.5], mundo);
  const fondo = new THREE.Group();
  mundo.add(fondo);
  elipsoide(toon(estudio, '#9EDC7E'), [16, 3.2, 8], [-10, -1.4, -22], fondo);
  elipsoide(toon(estudio, '#8FD475'), [18, 3.8, 9], [12, -1.8, -26], fondo);
  elipsoide(toon(estudio, '#B3E58F'), [30, 4.5, 10], [0, -2.2, -38], fondo);
  ponerContorno(fondo, materialContorno(estudio, 3.0, true));

  // matitas de pasto (conos chatos) y florecitas
  const mata = toon(estudio, '#5FBF55');
  const matas = new THREE.Group();
  mundo.add(matas);
  for (let i = 0; i < 46; i++) {
    const a = azar(i, 3) * Math.PI * 2;
    const r = 1.3 + azar(i, 4) * 5.5;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 0.5;
    if (Math.abs(x - BASCULA[0]) < 0.7 && Math.abs(z - BASCULA[2]) < 0.9) continue;
    const m = malla(new THREE.ConeGeometry(0.06, 0.12, 6), mata, [x, 0.03 - (r * r) / 2000, z], matas);
    m.rotation.y = azar(i, 5);
    if (i % 5 === 0) esfera(w(i % 10 === 0 ? '#FFE14D' : '#FF9FB2'), 0.035, [x + 0.08, 0.04, z + 0.05], matas);
  }

  // árbol de copa redonda
  const arbol = new THREE.Group();
  arbol.position.set(-2.4, 0, -2.0);
  mundo.add(arbol);
  cilindro(w('#8A5A3B'), 0.13, 1.5, [0, 0.75, 0], arbol, 0.04);
  const copa = w('#3FAE5A');
  esfera(copa, 0.85, [0, 1.95, 0], arbol);
  esfera(copa, 0.6, [-0.6, 1.65, 0.15], arbol);
  esfera(copa, 0.62, [0.58, 1.7, -0.05], arbol);
  esfera(copa, 0.55, [0.1, 2.55, 0.1], arbol);
  ponerContorno(arbol, materialContorno(estudio, 3.2, true));

  // cobija de cuadros (los cuadros salen en planta, del material toon)
  const cobija = cajaRedonda(toon(estudio, '#F07C6C', { cuadro: 0.2, color2: '#FFF3E0' }), [COBIJA.ancho, 0.03, COBIJA.largo], 0.012, [COBIJA.x, 0.012, COBIJA.z], mundo);
  cobija.rotation.y = 0.04;
  ponerContorno(cobija, materialContorno(estudio, 2.6, true));

  // sombras de contacto
  const sm = (x: number, z: number, sx: number, sz: number, o = 0.35) => {
    const s = sombraContacto(estudio, o);
    s.position.set(x, 0.02, z);
    s.scale.set(sx, 1, sz);
    mundo.add(s);
    return s;
  };
  sm(-2.4, -2.0, 1.4, 1.2, 0.3);

  // nubes del fondo
  const lejanas = new THREE.Group();
  mundo.add(lejanas);
  (
    [
      [-7, 7.5, -20, 2.6],
      [8, 8.5, -24, 3.0],
      [-2, 10, -30, 2.2],
      [13, 5.5, -18, 1.8],
      [-12, 4.8, -16, 1.6],
    ] as Array<[number, number, number, number]>
  ).forEach(([x, y, z, s], i) => {
    const n = crearNube(estudio, lejanas, s, 20 + i);
    n.position.set(x, y, z);
  });

  return { mundo, sombra: sm };
};
