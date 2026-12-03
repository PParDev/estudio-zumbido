// Escena de prueba del motor y de Tilo (composición DudasTiloPrueba, ~8 s): una cocina sencilla de juguete. Tilo
// entra caminando, se detiene, le entra la duda (remolino "?"), el mundo se congela en tono papel, aparece una
// flecha de gis (la caída del pan) y una línea de medida, Tilo la señala y entiende (remolino "!").
import * as THREE from 'three';
import type { Contexto, Montaje } from '../motor/Lienzo';
import { aplicarToma, tomaEn, type ClaveCam } from '../motor/camara';
import { nivelCongelado, tiempoMundo, type Congelado } from '../motor/congelado';
import { clamp, rampa } from '../motor/curvas';
import { cajaEntre, cajaRedonda, cilindro, esfera } from '../motor/formas';
import { flechaCurva, lineaMedida, textoGis, Trazo } from '../motor/gis';
import { crearEstudio, materialContorno, ponerContorno, sombraContacto, toon } from '../motor/toon';
import { evaluarTilo, type Actuacion } from '../tilo/actuacion';
import { POSES } from '../tilo/poses';
import { crearTilo } from '../tilo/Tilo';

export const FPS = 30;
export const DURACION = 8;

const CONGELADO: Congelado[] = [{ desde: 4.5, hasta: 99, entra: 0.4 }];

const ACT: Actuacion = {
  camino: [
    { t: 0, x: -1.35, z: -0.3, yaw: 72 },
    { t: 3.0, x: -0.22, z: 0.06, yaw: 72, curva: 'sale' },
    { t: 3.5, x: -0.22, z: 0.06, yaw: 38 },
    { t: 5.6, x: -0.22, z: 0.06, yaw: 38 },
    { t: 6.0, x: -0.22, z: 0.06, yaw: 85 },
    { t: 6.6, x: -0.22, z: 0.06, yaw: 85 },
    { t: 7.0, x: -0.22, z: 0.06, yaw: 25, curva: 'rebote' },
  ],
  poses: [
    { t: 0, pose: POSES.contento },
    { t: 3.0, pose: [POSES.contento, { mirarX: 0.3 }] },
    { t: 3.25, pose: [POSES.anticipa, { ojos: 1 }], curva: 'sale' },
    { t: 3.6, pose: POSES.duda, curva: 'rebote' },
    { t: 4.9, pose: [POSES.duda, { mirarX: -0.2, mirarY: 0.1, cabY: -0.15 }] },
    { t: 5.6, pose: [POSES.duda, { mirarX: -0.6, mirarY: -0.4, cabY: -0.3, cabX: 0.1 }] },
    { t: 6.0, pose: [POSES.senalar, { mirarX: -0.5, mirarY: -0.2 }], curva: 'rebote' },
    { t: 6.55, pose: [POSES.senalar, { mirarX: -0.3 }] },
    { t: 6.75, pose: POSES.anticipa, curva: 'sale' },
    { t: 7.0, pose: POSES.entendio, curva: 'rebote' },
    { t: 7.45, pose: POSES.celebrar, curva: 'rebote' },
  ],
  remolino: [
    { t: 0, estado: 'normal' },
    { t: 3.45, estado: 'duda' },
    { t: 7.0, estado: 'entendio' },
  ],
};

const CAM: ClaveCam[] = [
  { t: 0, pos: [-0.55, 1.25, 2.7], mira: [-1.0, 0.6, -0.2], mm: 40 },
  { t: 3.0, pos: [0.25, 1.2, 2.6], mira: [-0.1, 0.62, 0], mm: 40, curva: 'sale' },
  { t: 3.9, pos: [-0.08, 1.08, 2.0], mira: [-0.24, 0.93, 0.06], mm: 50 },
  { t: 4.7, pos: [-0.06, 1.08, 1.95], mira: [-0.23, 0.93, 0.06], mm: 50 },
  { t: 5.5, pos: [0.2, 1.12, 2.65], mira: [0.2, 0.55, -0.2], mm: 35 },
  { t: 6.7, pos: [0.18, 1.12, 2.6], mira: [0.18, 0.56, -0.2], mm: 35 },
  { t: 7.5, pos: [0.02, 1.05, 1.75], mira: [-0.05, 0.75, -0.05], mm: 42 },
];

// mesa y pan
const MESA = { x0: 0.15, x1: 0.77, z0: -0.72, z1: -0.2, alto: 0.75 };
const PAN: [number, number, number] = [0.27, MESA.alto + 0.016, -0.3];

export const montarCocina = ({ scene, ancho, alto, cam }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  const mundo = new THREE.Group();
  scene.add(mundo);
  const fondo = new THREE.Color('#F7E7C6');
  const fondoPapel = new THREE.Color('#A8916C');
  scene.background = fondo.clone();
  const w = (hex: string, brillo = 0) => toon(estudio, hex, { brillo });

  // piso de mosaico y paredes (sin contorno)
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), toon(estudio, '#F3D7A6', { cuadro: 0.36, color2: '#E7B57C' }));
  piso.rotation.x = -Math.PI / 2;
  piso.userData.sinContorno = true;
  mundo.add(piso);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), w('#F8E8C8'));
  pared.position.set(0, 3, -2.0);
  pared.userData.sinContorno = true;
  mundo.add(pared);
  const zoc = cajaEntre(w('#EBA982'), -7, 7, 0, 0.12, -2.02, -1.98, 0.01, mundo);
  zoc.userData.sinContorno = true;

  const objetos = new THREE.Group();
  mundo.add(objetos);
  // muebles bajos, cubierta y alacenas
  const mostaza = w('#F2C14E', 0.1);
  const perilla = w('#8A5A3C', 0.3);
  for (let i = 0; i < 6; i++) {
    const x0 = -1.2 + i * 0.6;
    cajaEntre(mostaza, x0 + 0.01, x0 + 0.59, 0.1, 0.86, -1.98, -1.42, 0.04, objetos);
    esfera(perilla, 0.025, [x0 + 0.5, 0.74, -1.4], objetos);
    cajaEntre(mostaza, x0 + 0.02, x0 + 0.58, 1.55, 2.2, -1.98, -1.66, 0.04, objetos);
    esfera(perilla, 0.022, [x0 + 0.5, 1.62, -1.64], objetos);
  }
  cajaEntre(w('#FBF6EC', 0.2), -1.25, 2.4, 0.86, 0.92, -2.0, -1.38, 0.02, objetos);
  // ventana
  const marco = w('#FFFFFF');
  cajaEntre(marco, -1.15, -0.25, 1.0, 1.5, -2.0, -1.96, 0.02, objetos);
  const vidrio = cajaEntre(toon(estudio, '#A6DBF4', { plano: true }), -1.09, -0.31, 1.05, 1.45, -1.97, -1.95, 0.005, objetos);
  vidrio.userData.sinContorno = true;
  cajaEntre(marco, -0.72, -0.68, 1.04, 1.46, -1.96, -1.94, 0.01, objetos);
  // refrigerador (sin marca)
  cajaEntre(w('#BCD8EE', 0.25), -1.95, -1.27, 0, 1.75, -1.98, -1.32, 0.07, objetos);
  cajaEntre(w('#E9F2F9', 0.3), -1.36, -1.32, 0.9, 1.35, -1.32, -1.27, 0.015, objetos);
  // tostador en la cubierta, con su pan que salta
  const tost = w('#E98F74', 0.35);
  cajaRedonda(tost, [0.3, 0.2, 0.18], 0.06, [0.9, 1.02, -1.68], objetos);
  cajaEntre(w('#3A2A30'), 0.79, 1.01, 1.115, 1.125, -1.73, -1.69, 0.004, objetos);
  const panTost = new THREE.Group();
  objetos.add(panTost);
  cajaRedonda(w('#D9A05E'), [0.17, 0.15, 0.025], 0.012, [0, 0, 0], panTost);
  // mesa
  const madera = w('#C98B5A', 0.15);
  cajaEntre(madera, MESA.x0 - 0.04, MESA.x1 + 0.04, MESA.alto - 0.045, MESA.alto, MESA.z0 - 0.04, MESA.z1 + 0.04, 0.02, objetos);
  for (const x of [MESA.x0 + 0.04, MESA.x1 - 0.04]) for (const z of [MESA.z0 + 0.04, MESA.z1 - 0.04]) cilindro(madera, 0.03, MESA.alto - 0.04, [x, (MESA.alto - 0.04) / 2, z], objetos, 0.01);
  // el pan con mantequilla, en la orilla
  const pan = new THREE.Group();
  pan.position.set(...PAN);
  objetos.add(pan);
  cajaRedonda(w('#B87440', 0.1), [0.15, 0.026, 0.14], 0.012, [0, 0, 0], pan);
  cajaRedonda(w('#F2D398'), [0.128, 0.008, 0.118], 0.004, [0, 0.012, 0], pan);
  cajaRedonda(w('#FFE27A', 0.4), [0.05, 0.014, 0.04], 0.006, [0.01, 0.02, 0.005], pan);
  ponerContorno(objetos, materialContorno(estudio, 3.2, true));

  // sombras de contacto
  const sm = (x: number, z: number, sx: number, sz: number, o = 0.4) => {
    const s = sombraContacto(estudio, o);
    s.position.set(x, 0.003, z);
    s.scale.set(sx, 1, sz);
    mundo.add(s);
  };
  sm((MESA.x0 + MESA.x1) / 2, (MESA.z0 + MESA.z1) / 2, 0.95, 0.8, 0.32);
  sm(-1.61, -1.62, 0.95, 0.85, 0.3);

  const tilo = crearTilo(estudio);
  scene.add(tilo.grupo);

  // gis: la caída del pan (flecha curva) y la altura de la mesa (línea de medida y número)
  const caida = new Trazo(flechaCurva([PAN[0] - 0.08, PAN[1] + 0.06, PAN[2] + 0.04], [-0.06, 0.98, -0.12], [0.02, 0.05, -0.04], 0.085), { ancho: 0.017, semilla: 2 });
  const medida = new Trazo(lineaMedida([MESA.x1 + 0.1, 0.02, MESA.z1], [MESA.x1 + 0.1, MESA.alto, MESA.z1], [1, 0, 0], 0.05), { ancho: 0.014, semilla: 5 });
  const numero = new Trazo(textoGis('75 cm', [(MESA.x0 + MESA.x1) / 2 + 0.03, 0.36, MESA.z1 + 0.02], 0.1), { ancho: 0.013, semilla: 9 });
  for (const tr of [caida, medida, numero]) scene.add(tr.grupo);

  const aspecto = ancho / alto;
  return {
    actualizar: (cuadro: number) => {
      const t = cuadro / FPS;
      const tm = tiempoMundo(t, CONGELADO);
      const cong = nivelCongelado(t, CONGELADO);
      estudio.u.uCongelado.value = cong;
      (scene.background as THREE.Color).copy(fondo).lerp(fondoPapel, cong);

      // el pan del tostador salta (y se queda en el aire al congelarse)
      const sube = rampa(tm, 3.95, 4.35);
      panTost.position.set(0.9, 1.0 + 0.2 * sube - 0.04 * rampa(tm, 4.35, 4.8), -1.68);

      tilo.aplicar(evaluarTilo(ACT, t));

      caida.progreso(clamp((t - 4.95) / 0.75));
      medida.progreso(clamp((t - 5.65) / 0.5));
      numero.progreso(clamp((t - 6.05) / 0.55));

      aplicarToma(cam, tomaEn(CAM, t), aspecto);
      cam.near = 0.05;
      cam.far = 60;
    },
    desechar: () => {
      scene.remove(mundo);
      scene.remove(tilo.grupo);
      for (const tr of [caida, medida, numero]) scene.remove(tr.grupo);
    },
  };
};
