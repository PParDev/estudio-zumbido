// Escena 3D de "El pan que siempre cae mal": arma la cocina, a Tilo, los dos panes, el pizarrón de gis y la cámara,
// y pinta cada cuadro como función pura del segundo del video.
import * as THREE from 'three';
import { aplicarToma, tomaEn } from '../motor/camara';
import { nivelCongelado, tiempoMundo } from '../motor/congelado';
import { clamp, facil, mezcla, rampa, type V3 } from '../motor/curvas';
import { elipsoide } from '../motor/formas';
import type { Contexto, Montaje } from '../motor/Lienzo';
import { crearEstudio, toon } from '../motor/toon';
import { evaluarTilo, raizEn } from '../tilo/actuacion';
import { crearTilo, enCabeza } from '../tilo/Tilo';
import { CAMARA, INSERTOS, TILO } from './actuacion';
import { crearCocina, crearEmbarrada, MESA } from './cocina';
import { COLOR_MANTEQUILLA, crearPan, DURA_CAIDA, poseCaida, ponerPan, type Caida } from './pan';
import { CAIDA1, crearPizarron } from './pizarron';
import { CONGELADO, FPS, historia, PAN1 } from './tiempos';

const X2 = 0.5;
const CAIDA2: Caida = { canto: [X2, MESA.alto, 0.41], giro0: Math.PI };
const Z2 = 0.02;

/** Dónde está el plato: en las manos de Tilo, luego en la mesa; el codo lo empuja un poco. */
const platoEn = (t: number): V3 => {
  const mesa: V3 = [CAIDA1.canto[0], MESA.alto, 0.31];
  const r = raizEn(TILO, Math.min(t, 0.75));
  const yaw = (r.yaw * Math.PI) / 180;
  const manos: V3 = [r.x + Math.sin(yaw) * 0.26, 0.6, r.z + Math.cos(yaw) * 0.26];
  if (t < 0.75) return manos;
  const u = facil(clamp((t - 0.75) / 0.22), 'sale');
  const p: V3 = [mezcla(manos[0], mesa[0], u), mezcla(manos[1], mesa[1], u) + 0.05 * Math.sin(Math.PI * u), mezcla(manos[2], mesa[2], u)];
  p[2] += 0.025 * facil(clamp((t - 1.05) / 0.2), 'sale');
  return p;
};

/** tau de la caída del pan de la duda en el segundo t del video (cae, regresa en reversa, se congela, termina). */
const tauPan1 = (t: number) => {
  const tierra = DURA_CAIDA(CAIDA1.canto[1]) + 0.02;
  const [r0, r1] = PAN1.rebobina;
  if (t < PAN1.suelta) return -1;
  if (t < r0) return t - PAN1.suelta;
  if (t < r1) return mezcla(tierra, PAN1.tauCongelado, facil((t - r0) / (r1 - r0), 'suave'));
  if (t < PAN1.sigue) return PAN1.tauCongelado;
  return PAN1.tauCongelado + (t - PAN1.sigue);
};

export const montarPanTostado = ({ scene, ancho, alto, cam }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  // congelado en "papel azul plano"
  estudio.u.uPapel.value.set('#8EA6CC');
  const fondo = new THREE.Color('#F8E6A6');
  const fondoPapel = new THREE.Color('#6F86AD');
  scene.background = fondo.clone();
  const cocina = crearCocina(estudio, scene);
  const tilo = crearTilo(estudio);
  scene.add(tilo.grupo);

  // mantequilla en la cara de Tilo (remate): accesorio del video, Tilo no cambia
  const embarre = new THREE.Group();
  tilo.craneo.add(embarre);
  const mantMat = toon(estudio, COLOR_MANTEQUILLA, { mundo: false, brillo: 0.8 });
  for (const [x, y, r] of [
    [0, -0.032, [0.024, 0.02, 0.022]],
    [-0.125, -0.06, [0.05, 0.034, 0.007]],
    [-0.155, -0.005, [0.026, 0.02, 0.006]],
    [0.06, -0.135, [0.03, 0.016, 0.006]],
  ] as Array<[number, number, V3]>) {
    const c = enCabeza(x, y, 0.004);
    const m = elipsoide(mantMat, r, [c.p.x, c.p.y, c.p.z], embarre);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), c.n);
    m.userData.sinContorno = true;
  }

  // panes
  const pan1 = crearPan(estudio);
  const pan2 = crearPan(estudio);
  scene.add(pan1.grupo, pan2.grupo);
  const estela = [0.35, 0.2, 0.1].map((o) => {
    const p = crearPan(estudio);
    p.grupo.traverse((x) => {
      const m = x as THREE.Mesh;
      if (m.isMesh) m.material = new THREE.MeshBasicMaterial({ color: x.userData.esContorno ? '#FFFFFF' : '#FFE9A8', transparent: true, opacity: o, depthWrite: false });
    });
    scene.add(p.grupo);
    return p;
  });
  // mantequilla aplastada bajo el pan que cayó boca abajo
  const splat = elipsoide(toon(estudio, COLOR_MANTEQUILLA, { brillo: 0.6, mundo: false }), [0.07, 0.003, 0.06], [0, 0.002, 0]);
  splat.userData.sinContorno = true;
  scene.add(splat);
  const embarrada = crearEmbarrada(estudio, X2);
  scene.add(embarrada.grupo);
  const sombraPan1 = cocina.sombra(0, 0, 0.13, 0.13, 0.3);
  const sombraPan2 = cocina.sombra(0, 0, 0.13, 0.13, 0.3);

  const pizarron = crearPizarron(scene);
  const aspecto = ancho / alto;

  return {
    actualizar: (cuadro: number) => {
      const v = cuadro / FPS;
      const t = historia(v);
      const tm = tiempoMundo(t, CONGELADO);
      const cong = nivelCongelado(t, CONGELADO);
      estudio.u.uCongelado.value = cong;
      (scene.background as THREE.Color).copy(fondo).lerp(fondoPapel, cong);
      cocina.actualizarLuz(tm, cong);

      // plato y pan de la duda
      const pl = platoEn(t);
      cocina.plato.position.set(...pl);
      const tau = tauPan1(t);
      if (tau < 0) {
        ponerPan(pan1, { pos: [pl[0], pl[1] + 0.012 + 0.006, pl[2] + 0.095], giro: 0 });
      } else {
        ponerPan(pan1, poseCaida(CAIDA1, tau));
      }
      const tierra = DURA_CAIDA(CAIDA1.canto[1]);
      splat.visible = tau >= tierra && !(t > PAN1.rebobina[0] && t < PAN1.sigue + tierra);
      const piso1 = poseCaida(CAIDA1, 99).pos;
      splat.position.set(piso1[0], 0.002, piso1[2]);
      sombraPan1.position.set(pan1.grupo.position.x, 0.003, pan1.grupo.position.z);
      sombraPan1.visible = tau >= 0;
      sombraPan1.scale.setScalar(0.14 + 0.1 * clamp(pan1.grupo.position.y / 0.8));
      // estela del rebobinado
      estela.forEach((e, i) => {
        const [r0, r1] = PAN1.rebobina;
        const activo = t > r0 + 0.05 && t < r1 - 0.1;
        e.grupo.visible = activo;
        if (activo) ponerPan(e, poseCaida(CAIDA1, tauPan1(t - 0.045 * (i + 1))));
      });

      // pan del remate (con mantequilla untada, volteado, empujado, cae con la mantequilla arriba)
      pan2.grupo.visible = t >= 50.25;
      const crece = rampa(t, 50.6, 51.2);
      pan2.mantequilla.scale.set(Math.max(0.01, crece), 1, Math.max(0.01, crece));
      pan2.mantequilla.visible = crece > 0.01;
      const yMesa = MESA.alto + 0.006;
      let zEmb = -1;
      if (t < 51.25) {
        const pop = facil(clamp((t - 50.25) / 0.25), 'rebote');
        ponerPan(pan2, { pos: [X2, yMesa + 0.05 * (1 - pop), Z2], giro: 0 });
      } else if (t < 51.6) {
        const u = facil((t - 51.25) / 0.35, 'suave');
        ponerPan(pan2, { pos: [X2, yMesa + 0.07 * Math.sin(Math.PI * u), Z2], giro: Math.PI * u });
      } else if (t < 52.95) {
        ponerPan(pan2, { pos: [X2, yMesa, Z2], giro: Math.PI });
      } else if (t < 53.4) {
        const z = mezcla(Z2, CAIDA2.canto[2] + 0.01, facil((t - 52.95) / 0.45, 'suave'));
        ponerPan(pan2, { pos: [X2, yMesa, z], giro: Math.PI });
        zEmb = z - 0.035;
      } else {
        ponerPan(pan2, poseCaida(CAIDA2, t - 53.4));
        zEmb = CAIDA2.canto[2] - 0.03;
      }
      embarrada.poner(Z2 - 0.03, zEmb);
      sombraPan2.visible = pan2.grupo.visible && pan2.grupo.position.y < 0.3;
      sombraPan2.position.set(pan2.grupo.position.x, 0.003, pan2.grupo.position.z);

      // cuchillo: unta de 50.6 a 51.2, si no, descansa junto a la mantequilla
      if (t > 50.5 && t < 51.25) {
        cocina.cuchillo.position.set(X2 + 0.035 * Math.sin((t - 50.5) * 14), yMesa + 0.03, Z2 + 0.005);
        cocina.cuchillo.rotation.set(0, 0.4, -0.08);
      } else {
        cocina.cuchillo.position.set(0.32, MESA.alto + 0.004, -0.06);
        cocina.cuchillo.rotation.set(0, 0.5, 0);
      }

      // Tilo
      const ins = INSERTOS.find((x) => v >= x.desde && v < x.hasta);
      tilo.aplicar(ins ? evaluarTilo(ins.act, v) : evaluarTilo(TILO, t));
      // el pan real se quita mientras lo cuentan los panes de gis (antes se encimaban)
      pan1.grupo.visible = !(t > 24.65 && t < 38.6);
      embarre.visible = t >= 56.4;

      pizarron.actualizar(t, v);
      aplicarToma(cam, tomaEn(CAMARA, t), aspecto);
      cam.near = 0.03;
      cam.far = 60;
    },
    desechar: () => {
      scene.clear();
    },
  };
};
