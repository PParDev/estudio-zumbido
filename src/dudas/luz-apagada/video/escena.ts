// Escena 3D de "La luz que se fue": arma el cuarto, a Tilo, la luz (bolitas), el pizarrón de gis, el frasco y la
// cámara, y pinta cada cuadro como función pura del segundo del video. Tres estados: prendida, apagada (uNoche del
// material toon; los ojos de Tilo quedan fuera) y congelada (uCongelado).
import * as THREE from 'three';
import { aplicarToma, tomaEn } from '../motor/camara';
import { nivelCongelado } from '../motor/congelado';
import { clamp, facil, mezcla, rampa, type V3 } from '../motor/curvas';
import type { Contexto, Montaje } from '../motor/Lienzo';
import { crearEstudio, materialContorno, type Estudio } from '../motor/toon';
import { evaluarTilo } from '../tilo/actuacion';
import { COLOR } from '../tilo/medidas';
import { crearTilo, type Tilo } from '../tilo/Tilo';
import { CAMARA, SIN_PARPADEO, TILO } from './actuacion';
import { BURO, crearCuarto, crearFrasco, crearPantalla } from './cuarto';
import { crearLuz } from './luz';
import { crearPizarron } from './pizarron';
import { CLICS, CONGELADO, FPS, nivelNoche, T_CHOQUE } from './tiempos';

/** Anclas de las manos (0 = izquierda, 1 = derecha) y tobillos de Tilo, buscados en su esqueleto sin cambiarlo. */
const anclas = (tilo: Tilo) => {
  const manos: THREE.Object3D[] = [];
  const tobillos: THREE.Object3D[] = [];
  tilo.grupo.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || m.userData.esContorno) return;
    const g = m.geometry as THREE.TorusGeometry;
    if (g.type === 'TorusGeometry' && g.parameters.radius === 0.035) {
      const a = new THREE.Object3D();
      a.position.set(0, -0.085 - 0.05, 0);
      m.parent?.add(a);
      manos.push(a);
    }
    if (Math.abs(m.scale.x - 0.072) < 1e-6 && Math.abs(m.scale.z - 0.118) < 1e-6 && m.parent) tobillos.push(m.parent);
  });
  return { manos, tobillos };
};

/** A oscuras: los ojos no se apagan y el pelo se aclara un poco para que se lea la silueta del remolino. */
const prepararNoche = (tilo: Tilo, estudio: Estudio) => {
  const igual = (c: THREE.Color, hex: string) => c.equals(new THREE.Color(hex));
  tilo.grupo.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    // el remolino se ve por su casco: a oscuras ese casco se aclara
    if (m.userData.esContorno) {
      if (m.geometry.userData.dinamica) m.material = materialContorno(estudio, 4.5, false, '#3d5096');
      return;
    }
    const u = (m.material as THREE.ShaderMaterial).uniforms;
    if (!u?.uNocheK) return;
    const c = u.uColor.value as THREE.Color;
    if (u.uPlano.value === 1 && (igual(c, COLOR.ojo) || igual(c, COLOR.pupila))) u.uNocheK.value = 0;
    if (igual(c, COLOR.pelo)) (u.uLuna.value as THREE.Color).set('#28366c');
    if (igual(c, COLOR.piel)) (u.uLuna.value as THREE.Color).set('#10163a');
  });
};

export const montarLuzApagada = ({ scene, ancho, alto, cam }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  estudio.u.uPapel.value.set('#8EA6CC');
  const fondo = new THREE.Color('#D3C4F0');
  const fondoPapel = new THREE.Color('#6F86AD');
  const fondoNoche = new THREE.Color('#141a33');
  scene.background = fondo.clone();

  const tilo = crearTilo(estudio);
  scene.add(tilo.grupo);
  prepararNoche(tilo, estudio);
  const { manos, tobillos } = anclas(tilo);

  const poner = (t: number) => {
    const e = evaluarTilo(TILO, t);
    if (SIN_PARPADEO.some(([a, b]) => t >= a && t < b)) e.parpadeo = 0;
    // bajo la pantalla el remolino queda escondido; a 60.9 sale por arriba
    const sale = t < T_CHOQUE + 0.1 ? 1 : facil(clamp((t - 60.85) / 0.5), 'rebote');
    if (sale < 1) {
      const r0 = e.remolino.puntos[0];
      e.remolino.puntos = e.remolino.puntos.map((p) => [0, 1, 2].map((k) => mezcla(r0[k] - (k === 1 ? 0.05 : 0), p[k], Math.max(0.02, sale))) as V3);
      e.remolino.radios = e.remolino.radios.map((r) => r * clamp(sale * 2, 0.05, 1));
      e.remolino.rPunto *= clamp(sale);
    }
    tilo.aplicar(e);
    // de puntitas: los pies apuntan abajo cuando la cadera sube
    const pt = clamp(e.pose.cadY / 0.06) * 0.5;
    tobillos.forEach((g) => (g.rotation.x += pt));
    tilo.grupo.updateMatrixWorld(true);
    return e;
  };
  const manoEn = (i: number): V3 => {
    const v = new THREE.Vector3();
    manos[i].getWorldPosition(v);
    return [v.x, v.y, v.z];
  };

  // el apagador y la bolita que toca Tilo se ponen donde llega su mano
  poner(0.2);
  const m0 = manoEn(0);
  poner(0.52);
  const m1 = manoEn(0);
  const apagador = { x: (m0[0] + m1[0]) / 2 + 0.02, y: (m0[1] + m1[1]) / 2 };
  poner(12.1);
  const dedo = manoEn(0);
  const yawT = tilo.grupo.rotation.y;
  const tocada: V3 = [dedo[0] + Math.sin(yawT) * 0.075, dedo[1] + 0.02, dedo[2] + Math.cos(yawT) * 0.075];

  const cuarto = crearCuarto(estudio, scene, apagador);
  const luz = crearLuz(estudio, scene, tocada);
  const pizarron = crearPizarron(estudio, scene);

  // la pantalla de la lámpara en la cabeza (remate)
  const sombrero = crearPantalla(estudio, false);
  sombrero.position.set(0, 0.072, -0.005);
  sombrero.rotation.set(-0.07, 0, 0.07);
  sombrero.scale.set(0.95, 1.05, 1);
  tilo.craneo.add(sombrero);

  const frasco = crearFrasco(estudio);
  scene.add(frasco.grupo, frasco.tapa);
  const sombraFrasco = cuarto.sombra(0, 0, 0.26, 0.26, 0.35);

  const aspecto = ancho / alto;

  return {
    actualizar: (cuadro: number) => {
      const t = cuadro / FPS;
      const cong = nivelCongelado(t, [CONGELADO]);
      const noche = nivelNoche(t);
      estudio.u.uCongelado.value = cong;
      estudio.u.uNoche.value = noche;
      (scene.background as THREE.Color).copy(fondo).lerp(fondoPapel, cong).lerp(fondoNoche, noche);

      // palanca: arriba prendida, abajo apagada; en el congelado se queda a medias
      let pal = 1;
      for (const [tc, on] of CLICS) if (t >= tc - 0.04) pal = mezcla(on ? -1 : 1, on ? 1 : -1, rampa(t, tc - 0.04, tc + 0.05));
      if (t >= CONGELADO.desde && t < CONGELADO.hasta + 0.06) pal = t < CONGELADO.hasta ? mezcla(1, 0, rampa(t, 9.26, 9.34)) : mezcla(0, -1, rampa(t, CONGELADO.hasta, CONGELADO.hasta + 0.06));
      const prendido = (1 - noche) * (1 - rampa(t, 9.28, 9.4) * (t < 48 ? 1 : 0));
      cuarto.luz(prendido, pal);

      poner(t);

      // lámpara: en su lugar hasta que, ya a oscuras, queda recargada en la pared; a 59.0 termina de empujar la palanca
      const caida = t >= 58.2;
      cuarto.recargada(caida, rampa(t, 58.85, 59.0), t - T_CHOQUE);
      sombrero.visible = t >= T_CHOQUE + 0.12;

      // frasco: en el buró, en la mano izquierda, luego en la derecha y al final en el piso
      const buro: V3 = [BURO.x - 0.05, BURO.alto, BURO.z + 0.02];
      const izq = manoEn(0);
      const der = manoEn(1);
      const yaw = tilo.grupo.rotation.y;
      const ade: V3 = [Math.sin(yaw), 0, Math.cos(yaw)];
      const lado: V3 = [Math.cos(yaw), 0, -Math.sin(yaw)];
      const enMano = (m: V3, s: number): V3 => [m[0] + ade[0] * 0.05 - lado[0] * 0.05 * s, m[1] - 0.05, m[2] + ade[2] * 0.05 - lado[2] * 0.05 * s];
      const uI = rampa(t, 49.32, 49.5);
      const uD = rampa(t, 52.0, 52.25);
      const pI = enMano(izq, 0);
      const pD = enMano(der, 0);
      let pos: V3 = [0, 1, 2].map((k) => mezcla(mezcla(buro[k], pI[k], uI), pD[k], uD)) as V3;
      const alzado = rampa(t, 49.9, 50.35) * (1 - rampa(t, 51.2, 51.45));
      pos = [pos[0] + lado[0] * 0.03 * alzado, pos[1] + 0.045 * alzado, pos[2] + lado[2] * 0.03 * alzado];
      const piso = t >= T_CHOQUE;
      if (piso) pos = [0.42, 0.016, -0.02];
      frasco.grupo.position.set(...pos);
      // tapa: sobre el frasco, en la mano derecha mientras lo alza, la pone a 51.7 y la quita a 53.3
      const tapaCerrada: V3 = [pos[0], pos[1] + 0.165, pos[2]];
      const fuera1 = rampa(t, 49.45, 49.65) * (1 - rampa(t, 51.58, 51.7));
      const fuera2 = rampa(t, 53.2, 53.4);
      const enDer: V3 = [der[0] + ade[0] * 0.03, der[1] - 0.01, der[2] + ade[2] * 0.03];
      const enIzq: V3 = [izq[0] + ade[0] * 0.03, izq[1] - 0.01, izq[2] + ade[2] * 0.03];
      let pt: V3 = [0, 1, 2].map((k) => mezcla(mezcla(tapaCerrada[k], enDer[k], fuera1), enIzq[k], fuera2)) as V3;
      if (piso) pt = [0.56, 0.016, 0.1];
      frasco.tapa.position.set(...pt);
      frasco.lleno(rampa(t, 50.3, 50.7) * (1 - noche) * (t < 53 ? 1 : 0));
      sombraFrasco.visible = piso;
      sombraFrasco.position.set(pos[0], 0.017, pos[2]);

      luz.actualizar(t);
      pizarron.actualizar(t);
      aplicarToma(cam, tomaEn(CAMARA, t), aspecto);
      cam.near = 0.05;
      cam.far = 40;
    },
    desechar: () => {
      scene.clear();
    },
  };
};
