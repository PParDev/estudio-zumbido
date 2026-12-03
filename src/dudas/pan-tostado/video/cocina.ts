// La cocina de Tilo (guion de pan-tostado, "Lugar"): diorama de mañana. Piso de mosaico crema y verde pálido (30 cm),
// pared amarillo mantequilla clara, zoclo blanco, ventana a la izquierda con sol cálido que entra de lado y polvo en
// el rayo, maceta con planta redonda, barra al fondo con tostador genérico y frasco, mesa color miel de 1.2 × 0.8 m y
// 75 cm de alto, silla de madera, plato blanco con borde azul, cuchillo de punta redonda y mantequilla en su platito.
// Nada de texto ni marcas. Medidas en metros; la mesa está centrada en el origen y su orilla del frente en z = 0.4.
import * as THREE from 'three';
import { cajaEntre, cajaRedonda, cilindro, elipsoide, esfera, malla, torno } from '../motor/formas';
import { materialContorno, ponerContorno, sombraContacto, toon, type Estudio } from '../motor/toon';

export const MESA = { x0: -0.6, x1: 0.6, z0: -0.4, z1: 0.4, alto: 0.75, grueso: 0.04 };
export const PARED_Z = -1.6;

export type Cocina = ReturnType<typeof crearCocina>;

export const crearCocina = (estudio: Estudio, scene: THREE.Scene) => {
  const mundo = new THREE.Group();
  scene.add(mundo);
  const w = (hex: string, brillo = 0) => toon(estudio, hex, { brillo });

  // piso, paredes y zoclo (sin contorno)
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), toon(estudio, '#F4EAD0', { cuadro: 0.3, color2: '#CFE2C4' }));
  piso.rotation.x = -Math.PI / 2;
  piso.userData.sinContorno = true;
  mundo.add(piso);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), toon(estudio, '#F8E6A6', { plano: true }));
  pared.position.set(0, 3, PARED_Z);
  mundo.add(pared);
  const paredIzq = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), toon(estudio, '#F1DA92', { plano: true }));
  paredIzq.rotation.y = Math.PI / 2;
  paredIzq.position.set(-2.6, 3, 0);
  mundo.add(paredIzq);
  for (const m of [pared, paredIzq]) m.userData.sinContorno = true;
  const zoclo = cajaEntre(w('#FFFFFF'), -2.6, 6, 0, 0.1, PARED_Z, PARED_Z + 0.025, 0.008, mundo);
  zoclo.userData.sinContorno = true;
  const zoclo2 = cajaEntre(w('#FFFFFF'), -2.6, -2.575, 0, 0.1, PARED_Z, 6, 0.008, mundo);
  zoclo2.userData.sinContorno = true;

  const objetos = new THREE.Group();
  mundo.add(objetos);

  // ventana (izquierda del fondo) con cielo de mañana
  const marco = w('#FFFFFF', 0.1);
  cajaEntre(marco, -1.75, -0.65, 0.95, 1.75, PARED_Z, PARED_Z + 0.05, 0.02, objetos);
  const cielo = cajaEntre(toon(estudio, '#BFE6F7', { plano: true }), -1.68, -0.72, 1.02, 1.68, PARED_Z + 0.04, PARED_Z + 0.055, 0.004, objetos);
  cielo.userData.sinContorno = true;
  cajaEntre(marco, -1.22, -1.18, 1.0, 1.7, PARED_Z + 0.05, PARED_Z + 0.07, 0.01, objetos);
  cajaEntre(marco, -1.8, -0.6, 0.9, 0.95, PARED_Z, PARED_Z + 0.12, 0.015, objetos);

  // barra al fondo (derecha), tostador genérico y frasco
  const mueble = w('#F6F0E2', 0.1);
  cajaEntre(mueble, 0.1, 2.6, 0.08, 0.86, PARED_Z, PARED_Z + 0.58, 0.035, objetos);
  cajaEntre(w('#9FC6D8', 0.25), 0.05, 2.65, 0.86, 0.91, PARED_Z, PARED_Z + 0.62, 0.015, objetos);
  for (let i = 0; i < 4; i++) {
    cajaEntre(w('#EADFC8', 0.1), 0.16 + i * 0.6, 0.68 + i * 0.6, 0.16, 0.8, PARED_Z + 0.58, PARED_Z + 0.6, 0.02, objetos);
    esfera(w('#B07A4C', 0.3), 0.018, [0.6 + i * 0.6, 0.7, PARED_Z + 0.61], objetos);
  }
  const tostador = new THREE.Group();
  tostador.position.set(1.15, 0.91, PARED_Z + 0.3);
  objetos.add(tostador);
  cajaRedonda(w('#F3E4C4', 0.35), [0.3, 0.2, 0.18], 0.06, [0, 0.1, 0], tostador);
  cajaEntre(w('#5A4636'), -0.1, 0.1, 0.199, 0.205, -0.03, 0.03, 0.004, tostador);
  cajaRedonda(w('#7A6656', 0.3), [0.03, 0.02, 0.05], 0.008, [0.17, 0.12, 0], tostador);
  const frasco = malla(torno([[0, 0], [0.055, 0.0], [0.06, 0.03], [0.06, 0.14], [0.045, 0.165], [0, 0.17]]), w('#F2A65A', 0.45), [0.62, 0.91, PARED_Z + 0.3], objetos);
  void frasco;
  cilindro(w('#E46F55', 0.3), 0.047, 0.035, [0.62, 0.91 + 0.19, PARED_Z + 0.3], objetos, 0.01);

  // maceta con planta redonda (esquina izquierda)
  const maceta = malla(torno([[0, 0], [0.13, 0.0], [0.17, 0.3], [0.18, 0.32], [0, 0.32]]), w('#D9774E', 0.2), [-2.15, 0, -1.15], objetos);
  void maceta;
  const hoja = w('#6DB86B', 0.15);
  esfera(hoja, 0.26, [-2.15, 0.6, -1.15], objetos);
  esfera(hoja, 0.17, [-2.0, 0.82, -1.05], objetos);
  esfera(hoja, 0.15, [-2.3, 0.78, -1.25], objetos);

  // mesa color miel
  const miel = w('#D69A55', 0.18);
  cajaEntre(miel, MESA.x0, MESA.x1, MESA.alto - MESA.grueso, MESA.alto, MESA.z0, MESA.z1, 0.018, objetos);
  for (const x of [MESA.x0 + 0.06, MESA.x1 - 0.06]) for (const z of [MESA.z0 + 0.06, MESA.z1 - 0.06]) cilindro(miel, 0.03, MESA.alto - MESA.grueso, [x, (MESA.alto - MESA.grueso) / 2, z], objetos, 0.012);

  // silla de madera a un lado (detrás de la mesa, a la derecha; Tilo nunca se sube)
  const silla = new THREE.Group();
  silla.position.set(0.95, 0, -0.75);
  objetos.add(silla);
  const madera = w('#B9824A', 0.15);
  cajaRedonda(madera, [0.42, 0.04, 0.42], 0.015, [0, 0.45, 0], silla);
  for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.18]) cilindro(madera, 0.022, 0.45, [x, 0.225, z], silla, 0.008);
  for (const x of [-0.18, 0.18]) cilindro(madera, 0.022, 0.5, [x, 0.7, -0.18], silla, 0.008);
  cajaRedonda(madera, [0.42, 0.12, 0.035], 0.015, [0, 0.88, -0.18], silla);

  // mantequilla en su platito y cuchillo de untar (punta redonda)
  const platito = new THREE.Group();
  platito.position.set(0.3, MESA.alto, -0.2);
  objetos.add(platito);
  cilindro(w('#FFFFFF', 0.3), 0.07, 0.012, [0, 0.006, 0], platito, 0.005);
  cajaRedonda(toon(estudio, '#FFE36A', { brillo: 0.5 }), [0.09, 0.04, 0.05], 0.01, [0, 0.032, 0], platito);
  const cuchillo = new THREE.Group();
  objetos.add(cuchillo);
  cajaRedonda(w('#C9D2DA', 0.6), [0.09, 0.004, 0.022], 0.0019, [0.045, 0, 0], cuchillo);
  cajaRedonda(w('#6B4A35', 0.2), [0.08, 0.014, 0.018], 0.006, [-0.04, 0, 0], cuchillo);

  // plato blanco con borde azul
  const plato = new THREE.Group();
  objetos.add(plato);
  cilindro(w('#FFFFFF', 0.3), 0.1, 0.012, [0, 0.006, 0], plato, 0.006);
  const borde = malla(new THREE.TorusGeometry(0.094, 0.006, 8, 48), w('#4E86D6', 0.3), [0, 0.012, 0], plato);
  borde.rotation.x = Math.PI / 2;

  ponerContorno(objetos, materialContorno(estudio, 3.2, true));

  // sombras de contacto
  const sm = (x: number, z: number, sx: number, sz: number, o = 0.4) => {
    const s = sombraContacto(estudio, o);
    s.position.set(x, 0.003, z);
    s.scale.set(sx, 1, sz);
    mundo.add(s);
    return s;
  };
  sm(0, 0, 1.55, 1.1, 0.3);
  sm(0.95, -0.75, 0.6, 0.6, 0.3);
  sm(-2.15, -1.15, 0.5, 0.5, 0.35);

  // rayo de sol de la ventana y su mancha en el piso, con polvo (el polvo se queda quieto en el congelado)
  const luzMat = new THREE.MeshBasicMaterial({ color: '#FFF4C8', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const rayo = new THREE.BufferGeometry();
  const ventana = [
    [-1.68, 1.68, PARED_Z + 0.05],
    [-0.72, 1.68, PARED_Z + 0.05],
    [-0.72, 1.02, PARED_Z + 0.05],
    [-1.68, 1.02, PARED_Z + 0.05],
  ];
  // el sol baja de izquierda a derecha hacia el frente
  const dir = new THREE.Vector3(0.55, -0.62, 0.56).normalize();
  const alPiso = (p: number[]) => {
    const k = -p[1] / dir.y;
    return [p[0] + dir.x * k, 0.004, p[2] + dir.z * k];
  };
  const ab = [ventana[0], ventana[1], alPiso(ventana[1]), alPiso(ventana[0])];
  rayo.setAttribute('position', new THREE.Float32BufferAttribute(ab.flat(), 3));
  rayo.setIndex([0, 1, 2, 0, 2, 3]);
  const rayoM = new THREE.Mesh(rayo, luzMat);
  rayoM.renderOrder = 5;
  mundo.add(rayoM);
  const manchaG = new THREE.BufferGeometry();
  const mancha = ventana.map(alPiso);
  manchaG.setAttribute('position', new THREE.Float32BufferAttribute(mancha.flat(), 3));
  manchaG.setIndex([0, 2, 1, 0, 3, 2]);
  const manchaMat = new THREE.MeshBasicMaterial({ color: '#FFF6D6', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const manchaM = new THREE.Mesh(manchaG, manchaMat);
  manchaM.renderOrder = 2;
  mundo.add(manchaM);
  const N_POLVO = 60;
  const polvoBase: number[] = [];
  for (let i = 0; i < N_POLVO; i++) {
    const u = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const v = (Math.sin(i * 78.233) * 12543.11) % 1;
    const k = (Math.sin(i * 39.425) * 9631.7) % 1;
    const p = ventana[0].map((_, e) => ventana[0][e] + (ventana[1][e] - ventana[0][e]) * Math.abs(u) + (ventana[3][e] - ventana[0][e]) * Math.abs(v));
    const kk = Math.abs(k) * 0.8;
    polvoBase.push(p[0] + dir.x * kk * 1.4, p[1] + dir.y * kk * 1.4, p[2] + dir.z * kk * 1.4);
  }
  const polvoG = new THREE.BufferGeometry();
  polvoG.setAttribute('position', new THREE.Float32BufferAttribute(polvoBase.slice(), 3));
  const polvo = new THREE.Points(polvoG, new THREE.PointsMaterial({ color: '#FFFBEA', size: 0.012, transparent: true, opacity: 0.85, depthWrite: false }));
  mundo.add(polvo);

  const actualizarLuz = (tm: number, congelado: number) => {
    const pos = polvoG.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < N_POLVO; i++) {
      pos.setXYZ(
        i,
        polvoBase[i * 3] + 0.03 * Math.sin(tm * 0.5 + i),
        polvoBase[i * 3 + 1] + 0.03 * Math.sin(tm * 0.37 + i * 2.1),
        polvoBase[i * 3 + 2] + 0.02 * Math.cos(tm * 0.43 + i * 1.3),
      );
    }
    pos.needsUpdate = true;
    luzMat.opacity = 0.16 * (1 - 0.6 * congelado);
    manchaMat.opacity = 0.35 * (1 - 0.7 * congelado);
  };

  return { mundo, objetos, plato, cuchillo, platito, actualizarLuz, sombra: sm };
};

/** Mancha de mantequilla que deja el pan del remate: franja que crece de z0 a z1 sobre la mesa. */
export const crearEmbarrada = (estudio: Estudio, x: number) => {
  const g = new THREE.Group();
  const mat = toon(estudio, '#FFE14D', { brillo: 0.6 });
  const franja = cajaRedonda(mat, [0.085, 0.003, 1], 0.0014, [0, 0, 0], g);
  franja.userData.sinContorno = true;
  const gota = elipsoide(mat, [0.05, 0.003, 0.03], [0, 0, 0], g);
  gota.userData.sinContorno = true;
  g.position.set(x, MESA.alto + 0.0016, 0);
  const poner = (z0: number, z1: number) => {
    const largo = Math.max(0.001, z1 - z0);
    franja.scale.z = largo;
    franja.position.z = (z0 + z1) / 2;
    gota.position.z = z1;
    g.visible = largo > 0.005;
  };
  poner(0, 0);
  return { grupo: g, poner };
};
