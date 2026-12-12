// Escena del video `unas`: arma el desván, el sótano de gis, a Tilo con su linterna y el remate de sombras, y lo mueve
// todo como función del cuadro.
import * as THREE from 'three';
import { anclas } from '../../_base/anclas';
import { aplicarToma, tomaEn } from '../../_base/motor/camara';
import { nivelCongelado, tiempoMundo } from '../../_base/motor/congelado';
import { clamp, facil, mezcla, pistaV3, rampa } from '../../_base/motor/curvas';
import { cajaRedonda, capsula, cilindro, malla, torno } from '../../_base/motor/formas';
import type { Contexto, Montaje } from '../../_base/motor/Lienzo';
import { crearEstudio, materialContorno, ponerContorno, toon } from '../../_base/motor/toon';
import { evaluarTilo } from '../../_base/tilo/actuacion';
import { crearTilo } from '../../_base/tilo/Tilo';
import { FPS } from '../../_base/Video';
import { alturaTilo, APUNTA, CAMARA, EN_CAJA, PARED_SOMBRA, TILO } from './actuacion';
import { CAJA_LINTERNA, crearDesvan, PARED_Z } from './desvan';
import { crearHaz, crearLuces, crearPolvo, enCono, luzTilo } from './luz';
import { crearSotano } from './sotano';
import { CONGELADO, enSotano, T } from './tiempos';

/** Silueta de la mano de Tilo (tres dedos y pulgar) en unidades de mano; k = 0 normal, 1 garra larga. */
const formaMano = (k: number) => {
  const L = 0.5 * (1 + 1.5 * k);
  const s = new THREE.Shape();
  const dedo = (x0: number, x1: number, y0: number, largo: number, ladeo: number) => {
    const xm = (x0 + x1) / 2;
    const punta = mezcla(0.06, 0.005, k);
    s.lineTo(x1, y0);
    s.quadraticCurveTo(x1 + 0.02, y0 + largo * 0.6, xm + ladeo + punta, y0 + largo - punta);
    s.quadraticCurveTo(xm + ladeo, y0 + largo + punta * 0.6, xm + ladeo - punta, y0 + largo - punta);
    s.quadraticCurveTo(x0 - 0.02, y0 + largo * 0.6, x0, y0);
  };
  s.moveTo(-0.22, -0.8);
  s.lineTo(0.22, -0.8);
  s.lineTo(0.3, -0.25);
  // pulgar
  s.quadraticCurveTo(0.5, -0.15, 0.56 + 0.25 * k, 0.02 + 0.2 * k);
  s.quadraticCurveTo(0.5, 0.12, 0.33, 0.12);
  s.lineTo(0.33, 0.22);
  dedo(0.33, 0.13, 0.22, L * 0.9, 0.06 * k + 0.02);
  s.lineTo(0.1, 0.26);
  dedo(0.1, -0.1, 0.26, L, 0.0);
  s.lineTo(-0.13, 0.22);
  dedo(-0.13, -0.33, 0.22, L * 0.88, -0.06 * k - 0.02);
  s.lineTo(-0.35, -0.2);
  s.lineTo(-0.22, -0.8);
  return s;
};

/** Conejo de sombra: cabeza con ojo, dos orejas, cuello. */
const formasConejo = () => {
  const cabeza = new THREE.Shape();
  cabeza.absellipse(0, 0, 0.4, 0.32, 0, Math.PI * 2, false, 0);
  const ojo = new THREE.Path();
  ojo.absellipse(0.12, 0.06, 0.05, 0.06, 0, Math.PI * 2, true, 0);
  cabeza.holes.push(ojo);
  const oreja = (x: number, giro: number) => {
    const o = new THREE.Shape();
    o.absellipse(x, 0.6, 0.1, 0.42, 0, Math.PI * 2, false, giro);
    return o;
  };
  const cuello = new THREE.Shape();
  cuello.moveTo(-0.3, -0.15);
  cuello.lineTo(0.05, -0.2);
  cuello.lineTo(0.0, -0.9);
  cuello.lineTo(-0.35, -0.9);
  cuello.lineTo(-0.3, -0.15);
  const nariz = new THREE.Shape();
  nariz.absellipse(0.38, -0.06, 0.08, 0.06, 0, Math.PI * 2, false, 0);
  return [cabeza, oreja(-0.12, 0.25), oreja(0.1, -0.15), cuello, nariz];
};

export const montarUnas = ({ scene, cam, ancho, alto }: Contexto): Montaje => {
  const estT = crearEstudio(ancho, alto); // Tilo y lo del sótano
  const estM = crearEstudio(ancho, alto); // el desván
  estM.u.uPapel.value.set('#5C6476');
  scene.background = new THREE.Color('#18202F');

  const luces = crearLuces();
  const desvan = crearDesvan(estM, luces, scene);
  const sotano = crearSotano(estT, scene);

  // Tilo (en un grupo que sube y baja: baúl y escalera)
  const tilo = crearTilo(estT);
  const padre = new THREE.Group();
  padre.add(tilo.grupo);
  scene.add(padre);
  const { manoEn } = anclas(tilo);

  // linterna (metal, sin marca); el origen es el agarre y apunta a +y
  const linterna = new THREE.Group();
  scene.add(linterna);
  const mMetal = toon(estT, '#9AA1AB', { mundo: false, brillo: 0.5 });
  const mOscuro = toon(estT, '#5E6470', { mundo: false, brillo: 0.3 });
  cilindro(mMetal, 0.026, 0.15, [0, 0.0, 0], linterna);
  malla(
    torno([
      [0.0, 0.07],
      [0.028, 0.07],
      [0.045, 0.12],
      [0.047, 0.15],
      [0.0, 0.15],
    ]),
    mOscuro,
    [0, 0, 0],
    linterna,
  );
  cilindro(mOscuro, 0.03, 0.02, [0, -0.04, 0], linterna);
  const lente = new THREE.Mesh(new THREE.CircleGeometry(0.04, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFF0C0') }));
  lente.rotation.x = -Math.PI / 2;
  lente.position.y = 0.152;
  lente.userData.sinContorno = true;
  linterna.add(lente);
  ponerContorno(linterna, materialContorno(estT, 1.6, false));
  const haz = crearHaz(3.6, 0.36);
  scene.add(haz.malla);
  const polvo = crearPolvo(luces, 900, [-2.8, 2.8, 0.05, 2.9, -2.55, 1.2], 3);
  polvo.mat.uniforms.uAlto.value = alto;
  scene.add(polvo.puntos);

  // cepillo viejo con un pelo largo atorado
  const cepillo = new THREE.Group();
  scene.add(cepillo);
  const mMango = toon(estT, '#6B4A35', { mundo: false, brillo: 0.2 });
  capsula(mMango, 0.014, 0.09, [0, -0.06, 0], cepillo);
  cajaRedonda(mMango, [0.06, 0.08, 0.025], 0.012, [0, 0.03, 0], cepillo);
  cajaRedonda(toon(estT, '#3A2A24', { mundo: false }), [0.05, 0.07, 0.02], 0.006, [0, 0.03, 0.02], cepillo);
  ponerContorno(cepillo, materialContorno(estT, 1.4, false));
  const curvaPelo = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.05, 0.03), new THREE.Vector3(0.04, 0.12, 0.045), new THREE.Vector3(0.01, 0.19, 0.05), new THREE.Vector3(0.05, 0.25, 0.04)]);
  const matPelo = new THREE.MeshBasicMaterial({ color: new THREE.Color('#3B2A20') });
  const pelo = new THREE.Mesh(new THREE.TubeGeometry(curvaPelo, 24, 0.0045, 6, false), matPelo);
  cepillo.add(pelo);
  const PELO_OSCURO = new THREE.Color('#3B2A20');
  const PELO_LUZ = new THREE.Color('#FFD98A');

  // sombras de mano en la pared (remate)
  const matSombra = new THREE.MeshBasicMaterial({ color: new THREE.Color('#2B2230'), transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const sombraMano = new THREE.Mesh(new THREE.ShapeGeometry(formaMano(0), 6), matSombra);
  sombraMano.renderOrder = 3;
  scene.add(sombraMano);
  const matConejo = matSombra.clone();
  const conejo = new THREE.Mesh(new THREE.ShapeGeometry(formasConejo(), 12), matConejo);
  conejo.renderOrder = 3;
  scene.add(conejo);

  const cadena0 = desvan.cadena.position.y;
  const cuenta0 = desvan.cuenta.position.y;
  const matBrillo = new THREE.MeshBasicMaterial({ color: new THREE.Color('#9CC2FF'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const brillo = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.38), matBrillo);
  brillo.rotation.x = -Math.PI / 2;
  brillo.position.set(-0.6, 0.03, -1.0);
  scene.add(brillo);
  const Y = new THREE.Vector3(0, 1, 0);
  const tmp = new THREE.Vector3();

  return {
    actualizar: (cuadro: number) => {
      const t = cuadro / FPS;
      const tm = tiempoMundo(t, CONGELADO);
      const cong = nivelCongelado(t, CONGELADO);
      estM.u.uCongelado.value = cong;
      estT.u.uCongelado.value = cong;
      const abajo = enSotano(t);

      // luz del mundo
      const rel = t < T.congela ? Math.exp(-Math.pow((t - T.relampago) / 0.4, 2)) * 0.9 : 0;
      luces.uRelampago.value = rel;
      const foco = facil(rampa(t, T.foco, T.foco + 0.7), 'suave') * (1 - rampa(t, T.cadena, T.cadena + 0.06));
      luces.uFoco.value = foco;
      desvan.matBulbo.color.set('#3A3830').lerp(new THREE.Color('#FFF3C8'), foco);
      luzTilo(estT, Math.max(foco, abajo ? 0.35 : 0), rampa(t, T.barbilla, T.barbilla + 0.45), rel);

      // desván
      desvan.grupo.visible = !abajo;
      polvo.puntos.visible = !abajo;
      desvan.vidrio.mat.uniforms.uT.value = tm;
      desvan.vidrio.mat.uniforms.uCongelado.value = cong;
      desvan.pendulo.rotation.z = 0.2 * Math.cos(Math.PI * (tm - T.congela));
      const mec = t - T.mecedora;
      desvan.mecedora.rotation.x = mec > 0 && t < T.congela ? 0.07 * Math.sin(mec * 4.2) * Math.exp(-mec * 1.1) : 0;
      desvan.tapa.rotation.x = mezcla(-1.92, 0, facil(rampa(t, T.cierra, T.cierra + 0.45), 'entra'));
      desvan.trampilla.rotation.z = -1.45 * facil(rampa(t, T.trampilla, T.trampilla + 0.45), 'sale') * (1 - rampa(t, T.cierra, T.cierra + 0.3));
      const jala = t > T.cadena - 0.05 && t < T.cadena + 0.3 ? Math.sin(((t - T.cadena + 0.05) / 0.35) * Math.PI) * 0.06 : 0;
      desvan.cadena.position.y = cadena0 - jala;
      desvan.cuenta.position.y = cuenta0 - jala;
      polvo.mat.uniforms.uT.value = tm;
      matBrillo.opacity = 0.55 * rampa(t, T.trampilla + 0.1, T.trampilla + 0.5) * (1 - rampa(t, T.cierra, T.cierra + 0.3));
      brillo.visible = !abajo;

      // Tilo
      const est = evaluarTilo(TILO, t);
      tilo.aplicar(est);
      padre.position.y = alturaTilo(t, est.x);
      padre.updateMatrixWorld(true);

      // linterna: en la mano izquierda, en la caja o bajo la barbilla
      const enCaja = t >= EN_CAJA[0] && t < EN_CAJA[1];
      const barbilla = rampa(t, T.barbilla - 0.1, T.barbilla + 0.35);
      let dir: THREE.Vector3;
      if (enCaja) {
        linterna.position.set(CAJA_LINTERNA[0], CAJA_LINTERNA[1] + 0.05, CAJA_LINTERNA[2]);
        dir = new THREE.Vector3(...PARED_SOMBRA).sub(linterna.position).normalize();
      } else {
        const m = manoEn(0);
        linterna.position.copy(m);
        const meta = new THREE.Vector3(...pistaV3(APUNTA, t));
        dir = meta.sub(m).normalize();
        if (barbilla > 0) dir.lerp(new THREE.Vector3(0.1, 1, 0.25).normalize(), barbilla).normalize();
        linterna.position.addScaledVector(dir, -0.04);
      }
      linterna.quaternion.setFromUnitVectors(Y, dir);
      const boca = linterna.position.clone().addScaledVector(dir, 0.155);
      luces.uSpot.value.copy(boca);
      luces.uSpotDir.value.copy(dir);
      haz.malla.position.copy(boca);
      haz.malla.quaternion.copy(linterna.quaternion);
      haz.mat.uniforms.uOp.value = (abajo ? 0.1 : 0.15) * (1 - barbilla) * (1 - foco * 0.8);

      // cepillo: en la mano derecha hasta que lo deja en el canto del baúl
      const conCepillo = t < 2.55;
      cepillo.visible = t < T.trampilla;
      if (conCepillo) {
        cepillo.position.copy(manoEn(1));
        cepillo.position.y += 0.02;
        cepillo.rotation.set(0.15, 0.6, 0.35);
      } else {
        cepillo.position.set(-0.14, 0.53, -0.92);
        cepillo.rotation.set(Math.PI / 2, 0, 0.1);
      }
      cepillo.updateMatrixWorld(true);
      pelo.getWorldPosition(tmp);
      tmp.add(new THREE.Vector3(0.02, 0.15, 0.04).applyQuaternion(cepillo.quaternion));
      matPelo.color.copy(PELO_OSCURO).lerp(PELO_LUZ, clamp(enCono(luces, tmp) * 1.4));

      // sombra de la mano en la pared
      const juego = rampa(t, T.remate + 0.7, T.remate + 1.0) * (1 - foco);
      const h = manoEn(1);
      const F = boca;
      // la sombra se proyecta a lo largo del eje del haz: lejos de la linterna, chica; cerca, enorme
      const aMano = h.clone().sub(F);
      const lejos = aMano.dot(dir);
      const choque = dir.z < -0.05 ? (PARED_Z + 0.02 - F.z) / dir.z : 0;
      const s = lejos > 0.12 ? choque / lejos : 0;
      const visibleSombra = enCaja && juego > 0 && s > 1;
      sombraMano.visible = visibleSombra;
      conejo.visible = visibleSombra;
      if (visibleSombra) {
        const lado = aMano.clone().addScaledVector(dir, -lejos);
        const c = F.clone().addScaledVector(dir, choque).addScaledVector(lado, s * 0.6);
        c.z = PARED_Z + 0.02;
        const tam = 0.13 * Math.min(s, 3.4);
        const garra = clamp((s - 2.2) / 1.6);
        sombraMano.geometry.dispose();
        sombraMano.geometry = new THREE.ShapeGeometry(formaMano(garra), 6);
        sombraMano.position.copy(c);
        sombraMano.scale.set(tam, tam * (1 + 0.25 * garra), 1);
        sombraMano.rotation.z = 0.25;
        conejo.position.copy(c);
        conejo.scale.setScalar(tam * 0.95);
        const luz = clamp(2.4 - (lado.length() / (lejos * Math.tan(0.42))) * 1.2);
        const k = rampa(t, T.conejo - 0.1, T.conejo + 0.3);
        matSombra.opacity = 0.92 * juego * luz * (1 - k);
        matConejo.opacity = 0.92 * juego * luz * k;
      }

      sotano.actualizar(t);
      aplicarToma(cam, tomaEn(CAMARA, t), ancho / alto);
    },
    desechar: () => {
      scene.clear();
    },
  };
};
