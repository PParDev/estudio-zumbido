// Escena de "Los dedos de pasita": todo es función del cuadro. Baño (mundo) → gota-lupa → yema (grupo a escala 1/K
// pegado a la mano) → regreso a la tina y remate jabón → tapón → desagüe.
import * as THREE from 'three';
import { aplicarToma, tomaEn, type ClaveCam, type Toma } from '../../_base/motor/camara';
import { nivelCongelado, tiempoMundo } from '../../_base/motor/congelado';
import { clamp, facil, mezcla, mezclaV3, pistaV3, rampa, type V3 } from '../../_base/motor/curvas';
import type { Contexto, Montaje } from '../../_base/motor/Lienzo';
import { crearEstudio } from '../../_base/motor/toon';
import { evaluarTilo, raizEn } from '../../_base/tilo/actuacion';
import { crearTilo } from '../../_base/tilo/Tilo';
import { anclas } from '../../_base/anclas';
import { crearPizarron } from '../../_base/pizarron';
import { AGUA, crearBano, crearPie, PARED_X, PARED_Z, TINA } from './bano';
import { CAM_REMATE, CAM_TINA, CAM_YEMA, DIR_VIAJE, SITIO, TILO_CHICO, TILO_GRANDE, TILO_X } from './actuacion';
import { montarGis } from './pizarron';
import { CONGELADO, FPS, T } from './tiempos';
import { vestirParaTina } from './tilo-tina';
import { alturaYema, crearLomo, crearMano, crearPoro, crearRebanada, K, normalYema, pisoYema, REB } from './yema';

const PORT_Y = -0.16;
const MANO_P: V3 = [-0.05, 0.37, 0.17];
/** radio de la gota (escala de GOTA_GEO) al congelarse y al llegar a la yema; tamaño de Tilo dentro */
const R0 = 0.03;
const R1 = 1.25 / K;
const S0 = 0.035;
const S1 = 1 / K;
const OMEGA = 8;

const v3 = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];
const resta = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const suma = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const largo = (a: V3) => Math.hypot(...a);
const unit = (a: V3): V3 => {
  const l = largo(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const geo = (a: number, b: number, u: number) => a * (b / a) ** u;

/** Vuelo con zoom parejo: la distancia al centro cambia en escala logarítmica (macro ↔ general sin frenones). */
const vueloLog = (a: Toma, b: Toma, c: V3, u: number): Toma => {
  const oa = resta(a.pos, c);
  const ob = resta(b.pos, c);
  const ma = resta(a.mira, c);
  const mb = resta(b.mira, c);
  const d = geo(largo(oa), largo(ob), u);
  const dm = geo(largo(ma) + 1e-6, largo(mb) + 1e-6, u);
  return {
    pos: suma(c, unit(mezclaV3(unit(oa), unit(ob), u)), d),
    mira: suma(c, unit(mezclaV3(unit(ma), unit(mb), u)), dm),
    mm: mezcla(a.mm, b.mm, u),
  };
};

/** valores calculados al montar (para revisar sin renderizar) */
export const DEPURA: Record<string, unknown> = {};

export const montarDedos = ({ scene, ancho, alto, cam }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  estudio.u.uPapel.value = new THREE.Color('#7E9DC6');
  scene.background = new THREE.Color('#8FD0EE');

  const bano = crearBano(estudio, scene);
  const mano = crearMano(estudio);
  scene.add(mano.grupo);
  const pie = crearPie(estudio);
  scene.add(pie);

  // Tilo grande (tina) y chiquito (yema)
  const tiloG = crearTilo(estudio);
  const portG = new THREE.Group();
  portG.add(tiloG.grupo);
  scene.add(portG);
  const vestG = vestirParaTina(tiloG, estudio, 1);
  const { manoEn, manos } = anclas(tiloG);
  const tiloC = crearTilo(estudio);
  const portC = new THREE.Group();
  portC.add(tiloC.grupo);
  mano.yema.add(portC);
  const vestC = vestirParaTina(tiloC, estudio, 2);

  // la yema: poros grandes, lomo, rebanada
  const ponerEnSuelo = (o: THREE.Object3D, x: number, z: number, h = 0) => {
    const n = new THREE.Vector3(...normalYema(x, z));
    o.position.set(x, alturaYema(x, z) + h, z);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    mano.yema.add(o);
  };
  const poro1 = crearPoro(estudio, 0.24);
  ponerEnSuelo(poro1.grupo, SITIO.poro[0], SITIO.poro[1], 0.03);
  const poro2 = crearPoro(estudio, 0.2);
  ponerEnSuelo(poro2.grupo, SITIO.poro2[0], SITIO.poro2[1], 0.03);
  const lomo = crearLomo(estudio);
  lomo.position.set(SITIO.manda[0], pisoYema(SITIO.manda[0], SITIO.manda[1]) - 0.05, SITIO.manda[1]);
  mano.yema.add(lomo);
  const reb = crearRebanada(estudio);
  mano.yema.add(reb.grupo);
  const pisoReb = pisoYema(SITIO.reb[0], SITIO.reb[1]);

  const piz = crearPizarron(scene);
  const gis = montarGis(piz, mano.yema);

  // ---------------------------------------------------------------- mano de utilería
  const ponerMano = (t: number) => {
    const sube = rampa(t, 2.5, 3.1) * (1 - rampa(t, T.n2 - 0.2, T.n2 + 0.4));
    const hunde = rampa(t, T.descongela + 0.6, T.descongela + 1.0);
    mano.grupo.position.set(MANO_P[0] + 0.03 * sube, MANO_P[1] + 0.03 * sube - 0.12 * hunde, MANO_P[2] + 0.04 * sube);
    mano.grupo.rotation.set(0, 0, 1.15 * sube);
    mano.grupo.visible = hunde < 0.99;
    mano.grupo.updateMatrixWorld(true);
  };
  const enMundo = (p: V3): V3 => v3(mano.yema.localToWorld(new THREE.Vector3(...p)));
  const tomaMundo = (tk: Toma): Toma => ({ pos: enMundo(tk.pos), mira: enMundo(tk.mira), mm: tk.mm });

  // ---------------------------------------------------------------- Tilo grande: tina → gota → yema
  const q: V3 = [TILO_X, 0.42, 0];
  const lean = (t: number) =>
    // se acerca a mirar (el ojo queda ~6 cm detrás de la gota) y al tocarla se termina de inclinar
    (0.055 * rampa(t, T.quieta + 0.6, T.cerquita) + 0.145 * rampa(t, T.toca - 0.35, T.toca)) * (1 - rampa(t, T.descongela, T.descongela + 0.05)) + 0.08 * rampa(t, T.pesca - 0.6, T.pesca - 0.2) * (1 - rampa(t, T.desague, T.desague + 0.6));
  let D: V3 = [0.25, 0.5, 0];
  let L: V3 = [0, 0, 0];
  const camino = (v: number) => {
    const r = geo(R0, R1, v);
    const Lc = suma(L, [0, R1, 0]);
    return { r, p: suma(Lc, resta(D, Lc), (r - R1) / (R0 - R1)), s: geo(S0, S1, v) };
  };
  const ponerGrande = (t: number) => {
    const e = evaluarTilo(TILO_GRANDE, t);
    tiloG.aplicar(e);
    const tiembla = t > T.brrr ? Math.sin(t * 63) * 0.004 * (1 - rampa(t, T.n13 + 2, T.n13 + 3)) : 0;
    const encoge = rampa(t, T.toca + 0.1, T.baja);
    if (t < T.toca + 0.1 || t >= T.descongela) {
      portG.position.set(lean(t) + tiembla, PORT_Y, 0);
      portG.scale.setScalar(1);
    } else if (t < T.baja) {
      const c0 = suma([lean(t), PORT_Y, 0], q);
      const s = geo(1, S0, encoge);
      portG.scale.setScalar(s);
      portG.position.set(...suma(mezclaV3(c0, D, encoge), q, -s));
    } else {
      const { p, s } = camino(facil(rampa(t, T.baja, T.aterriza), 'suave'));
      portG.scale.setScalar(s);
      portG.position.set(...suma(p, q, -s));
    }
    // el "!" se ladea y gira con el agua del desagüe; al erizarse vuelve a su lugar
    const gira = t >= T.desague && t < T.brrr;
    vestG.girarRemolino(gira ? OMEGA * (t - T.desague) : 0, gira ? 0.38 * rampa(t, T.desague, T.desague + 0.4) * (1 - rampa(t, T.brrr - 0.3, T.brrr)) : 0);
    portG.updateMatrixWorld(true);
  };
  const cabezaObj = vestG.remolino?.parent ?? tiloG.grupo;
  const cabezaG = () => v3(cabezaObj.getWorldPosition(new THREE.Vector3()));
  /** punto en coordenadas de la cabeza de Tilo grande → mundo */
  const enCabeza = (p: V3): V3 => v3(cabezaObj.localToWorld(new THREE.Vector3(...p)));
  const puntaDedo = () => {
    const palma = manoEn(1);
    const codo = (manos[1].parent as THREE.Object3D).getWorldPosition(new THREE.Vector3());
    const dir = palma.clone().sub(codo).normalize();
    return { p: v3(palma.addScaledVector(dir, 0.05)), dir: v3(dir) };
  };

  // dónde queda la gota: justo frente al índice cuando la toca; la llave encima
  ponerMano(T.quieta);
  ponerGrande(T.toca);
  const pd = puntaDedo();
  D = suma(pd.p, pd.dir, R0 * 0.9);
  const pico: V3 = [D[0], D[1] + R0 * 1.25 + 0.002, D[2]];
  bano.ponerLlave(pico);
  ponerGrande(T.cerquita);
  const cabezaCerca = cabezaG();
  const ojoDerecho = enCabeza([-0.09, 0.02, 0.21]);
  L = enMundo([SITIO.aterriza[0], pisoYema(SITIO.aterriza[0], SITIO.aterriza[1]), SITIO.aterriza[1]]);
  // jabonera junto a la mano derecha cuando agarra el jabón; desagüe bajo la llave
  ponerGrande(T.risita + 0.15);
  const manoJabon = v3(manoEn(1));
  const jabonera: V3 = [clamp(manoJabon[0], -0.3, 0.3), TINA.borde + 0.012, TINA.z1 - TINA.grueso / 2];
  bano.jabonera.position.set(...jabonera);
  ponerGrande(T.aprieta);
  const manoAprieta = v3(manoEn(1));
  const desague: V3 = [clamp(D[0], 0.1, 0.38), TINA.fondo, 0.02];
  bano.rejilla.position.set(desague[0], desague[1] + 0.003, desague[2]);
  bano.hueco.position.set(desague[0], desague[1] + 0.004, desague[2]);
  bano.embudo.position.set(desague[0], desague[1], desague[2]);
  const ancla: V3 = [TINA.x1 - TINA.grueso - 0.01, TINA.borde - 0.05, -0.2];
  const vueloJabon = [
    { t: T.aprieta + 0.05, v: manoAprieta },
    { t: T.aprieta + 0.35, v: [-0.05, 0.95, PARED_Z + 0.03] as V3, curva: 'lineal' as const },
    { t: T.aprieta + 0.6, v: [PARED_X - 0.03, 0.72, -0.12] as V3, curva: 'lineal' as const },
    { t: T.aprieta + 0.85, v: [0.4, TINA.borde + 0.03, TINA.z1 - 0.04] as V3, curva: 'lineal' as const },
    { t: T.aprieta + 1.15, v: [desague[0] + 0.07, AGUA + 0.01, desague[2] + 0.06] as V3, curva: 'lineal' as const },
    { t: T.aprieta + 1.4, v: [desague[0] + 0.07, AGUA - 0.06, desague[2] + 0.06] as V3 },
  ];

  // ---------------------------------------------------------------- cámaras del baño antes del viaje
  ponerMano(0);
  const yTop = enMundo([0, 0, 0]);
  // la gota-lupa en línea con el ojo derecho: la cámara cerca (la pared está detrás) con lente abierto, para que la
  // gota quede en ~45 % del ancho con su contorno, su brillo y el ojo grande adentro, y la cara alrededor
  const ojoCam = suma(D, unit(resta(D, ojoDerecho)), 0.14);
  const camGota: Toma = { pos: suma(D, DIR_VIAJE, (R0 * 5.5) / largo(DIR_VIAJE)), mira: suma(D, resta(L, D), 0.05), mm: 40 };
  const CAM_GOTA: ClaveCam[] = [
    ...CAM_TINA,
    { t: T.n3 + 0.7, pos: suma(D, [0.12, 0.03, 0.27]), mira: D, mm: 50 },
    { t: T.quieta + 0.7, pos: suma(D, [0.12, 0.03, 0.27]), mira: D, mm: 50 },
    { t: T.quieta + 1.5, pos: ojoCam, mira: D, mm: 22 },
    { t: T.toca - 0.15, pos: ojoCam, mira: D, mm: 22 },
    { t: T.toca + 0.45, pos: suma(D, DIR_VIAJE, (R0 * 10) / largo(DIR_VIAJE)), mira: suma(D, [0, -0.01, 0]), mm: 40 },
    { t: T.baja, pos: camGota.pos, mira: camGota.mira, mm: 40 },
  ];
  const finViaje = camino(1);
  const camLlega: Toma = { pos: suma(finViaje.p, DIR_VIAJE, (R1 * 5.5) / largo(DIR_VIAJE)), mira: suma(finViaje.p, resta(L, finViaje.p), 0.5), mm: 40 };
  const local = (p: V3): V3 => v3(mano.yema.worldToLocal(new THREE.Vector3(...p)));
  const camYema: ClaveCam[] = [{ t: T.aterriza, pos: local(camLlega.pos), mira: local(camLlega.mira), mm: 40 }, ...CAM_YEMA];
  const T_REGRESO = T.descongela + 0.8;
  Object.assign(DEPURA, { D, pico, cabezaCerca, ojoDerecho, L, yTop, manoJabon, manoAprieta, ojoCam, camLlega, puntaDedo, manoEn, cabezaObj: vestG.remolino?.parent, cabezaChico: vestC.remolino?.parent, manoChico: anclas(tiloC).manoEn, bano });

  const camara = (t: number): Toma => {
    if (t < 2.6) {
      const a: Toma = { pos: suma(yTop, [0.004, 0.02, 0.011]), mira: suma(yTop, [0.001, 0, 0]), mm: 40 };
      return vueloLog(a, tomaEn(CAM_TINA, 2.6), yTop, facil(rampa(t, 0.25, 2.6), 'suave'));
    }
    if (t < T.baja) return tomaEn(CAM_GOTA, t);
    if (t < T.aterriza) {
      const v = facil(rampa(t, T.baja, T.aterriza), 'suave');
      const { p, r } = camino(v);
      return { pos: suma(p, DIR_VIAJE, (r * 5.5) / largo(DIR_VIAJE)), mira: suma(p, resta(L, p), mezcla(0.05, 0.5, v * v)), mm: 40 };
    }
    if (t < T.descongela) return tomaMundo(tomaEn(camYema, t));
    if (t < T_REGRESO) {
      const centro = enMundo([SITIO.reb[0], pisoReb + 0.5, SITIO.reb[1]]);
      return vueloLog(tomaMundo(tomaEn(camYema, T.descongela)), tomaEn(CAM_REMATE, T_REGRESO), centro, facil(rampa(t, T.descongela, T_REGRESO), 'suave'));
    }
    return tomaEn(CAM_REMATE, t);
  };

  return {
    actualizar: (cuadro: number) => {
      const t = cuadro / FPS;
      const tm = tiempoMundo(t, CONGELADO);
      estudio.u.uCongelado.value = nivelCongelado(t, CONGELADO);
      ponerMano(t);

      // cámara primero (decide qué Tilo se ve en el regreso)
      const toma = camara(t);
      const dCam = largo(resta(toma.pos, toma.mira));
      const enYema = t >= T.aterriza && (t < T.descongela || largo(resta(toma.pos, enMundo([SITIO.reb[0], pisoReb, SITIO.reb[1]]))) < 0.07);

      // Tilo grande
      ponerGrande(t);
      portG.visible = !enYema;

      // Tilo chiquito sobre la yema (o sobre la rebanada / el lomo)
      tiloC.aplicar(evaluarTilo(TILO_CHICO, t));
      const r = raizEn(TILO_CHICO, t);
      const subeReb = rampa(t, T.n9 + 1.3, T.n9 + 2.1) * (1 - rampa(t, T.finReb - 0.1, T.finReb + 0.6));
      const pAprieta = rampa(t, T.aprietan - 0.2, T.aprietan + 0.5);
      const pDesinfla = rampa(t, T.desinfla - 0.2, T.desinfla + 0.8);
      const pDobla = facil(rampa(t, T.doblar - 0.6, T.doblar + 0.3), 'sale') * (1 - rampa(t, T.finReb + 0.2, T.finReb + 0.6));
      reb.poner(pAprieta, pDesinfla, pDobla);
      reb.grupo.visible = subeReb > 0.01;
      const yReb = pisoReb - 1.6 + 2.6 * subeReb;
      reb.grupo.position.set(SITIO.reb[0], yReb, SITIO.reb[1]);
      const lomoK = rampa(t, T.cuerpo, T.cuerpo + 0.4) * (1 - rampa(t, T.n8 - 0.6, T.n8));
      lomo.scale.set(1, Math.max(1e-3, lomoK), 1);
      lomo.visible = lomoK > 0.01;
      let y = pisoYema(r.x, r.z);
      if (lomoK > 0 && Math.hypot(r.x - SITIO.manda[0], r.z - SITIO.manda[1]) < 0.6) y += 0.4 * lomoK;
      const dxReb = r.x - SITIO.reb[0];
      if (reb.grupo.visible && Math.abs(dxReb) < REB.ancho / 2 && Math.abs(r.z - SITIO.reb[1]) < REB.fondo / 2) y = Math.max(y, yReb + reb.cima(pDobla, dxReb));
      portC.position.set(0, y, 0);
      portC.visible = enYema;
      vestC.girarRemolino(0);

      // la gota: gotea (mundo), se congela, es lupa, se lleva a Tilo y revienta en la yema
      const g = bano.gota;
      bano.ojo.visible = false;
      if (t < T.quieta || t >= T.descongela) {
        const k = (((tm - T.quieta) / 2 + 0.8) % 1 + 1) % 1;
        const s = k < 0.8 ? R0 * (0.35 + 0.65 * (k / 0.8)) : R0;
        const caida = k < 0.8 ? 0 : 4.9 * ((k - 0.8) * 2) ** 2;
        g.position.set(pico[0], pico[1] - s * 1.25 - 0.002 - caida, pico[2]);
        g.scale.setScalar(s);
        g.visible = g.position.y > AGUA + 0.08;
      } else if (t < T.baja) {
        const bloop = t > T.toca ? 1 + 0.18 * Math.sin((t - T.toca) * 30) * Math.exp(-(t - T.toca) * 5) : 1;
        g.position.set(...D);
        g.scale.set(R0 * bloop, R0 / bloop, R0 * bloop);
        g.visible = true;
        bano.ojo.visible = t > T.quieta + 1.3 && t < T.toca;
        bano.ojo.lookAt(new THREE.Vector3(...toma.pos));
      } else {
        const { p, r: rr } = camino(facil(rampa(t, T.baja, T.aterriza), 'suave'));
        const pop = rampa(t, T.aterriza - 0.02, T.aterriza + 0.12);
        g.position.set(...p);
        g.scale.setScalar(rr * (1 + pop * 0.6));
        g.visible = pop < 0.95;
      }

      // pie que sale de la espuma
      const piePos = rampa(t, T.n2 - 0.1, T.n2 + 0.3) * (1 - rampa(t, T.pica1 - 1.2, T.pica1 - 0.8));
      pie.position.set(0.33, AGUA - 0.12 + 0.13 * piePos, 0.12);
      pie.rotation.set(0.25 + Math.sin(t * 9) * 0.12 * piePos, -0.6, Math.sin(t * 7) * 0.08 * piePos);
      pie.visible = piePos > 0.01;

      // agua, espuma, pato, barco
      const baja = facil(rampa(t, T.desague, T.brrr - 0.2), 'suave');
      const nivel = mezcla(AGUA, TINA.fondo + 0.004, baja);
      bano.nivelAgua(nivel);
      bano.espuma(nivel, 1 - facil(rampa(t, T.desague + 0.2, T.brrr - 0.3), 'suave'));
      const giro = (base: V3, fase: number) => {
        const rr0 = Math.hypot(base[0] - desague[0], base[2] - desague[2]);
        const a0 = Math.atan2(base[2] - desague[2], base[0] - desague[0]);
        const w = rampa(t, T.desague, T.desague + 0.8);
        const rr = mezcla(rr0, 0.06 + fase * 0.03, w);
        const a = a0 + OMEGA * 0.8 * Math.max(0, t - T.desague) * w;
        return [desague[0] + Math.cos(a) * rr, Math.max(TINA.fondo + 0.01, nivel) + Math.sin(tm * 2 + fase * 3) * 0.004, desague[2] + Math.sin(a) * rr] as V3;
      };
      bano.pato.position.set(...giro([0.22, 0, 0.14], 1));
      bano.pato.rotation.y = t > T.desague ? -OMEGA * 0.8 * (t - T.desague) : -0.5 + Math.sin(tm * 1.3) * 0.15;
      bano.barco.position.set(...giro([0.0, 0, -0.22], 0));
      bano.barco.rotation.y = t > T.desague ? -OMEGA * 0.8 * (t - T.desague) + 1 : 0.4;
      const embudoK = rampa(t, T.desague, T.desague + 0.3) * (1 - rampa(t, T.brrr - 0.4, T.brrr - 0.1));
      bano.embudo.visible = embudoK > 0.01;
      bano.embudo.scale.set(embudoK, Math.max(0.05, (nivel - TINA.fondo) / 0.12) * embudoK, embudoK);
      bano.rayas.rotation.y = -OMEGA * (t - T.desague);

      // jabón: jabonera → mano → vuela, rebota → al agua → gira → a la cabeza de Tilo
      const sobreJabonera: V3 = [jabonera[0], jabonera[1] + 0.027, jabonera[2]];
      let pj: V3 = sobreJabonera;
      let giroJ = 0;
      if (t >= T.risita - 0.15 && t < T.aprieta + 0.05) pj = mezclaV3(sobreJabonera, v3(manoEn(1)), rampa(t, T.risita - 0.15, T.risita + 0.15));
      else if (t >= T.aprieta + 0.05 && t < T.desague) {
        pj = pistaV3(vueloJabon, t);
        giroJ = (t - T.aprieta) * 14;
      } else if (t >= T.desague && t < T.cabeza - 0.5) {
        pj = giro([desague[0] + 0.07, 0, desague[2] + 0.06], 2);
        giroJ = OMEGA * (t - T.desague);
      } else if (t >= T.cabeza - 0.5) {
        const cab = enCabeza([0.07, 0.235, 0.08]);
        const u = rampa(t, T.cabeza - 0.5, T.cabeza);
        const desde = giro([desague[0] + 0.07, 0, desague[2] + 0.06], 2);
        pj = suma(mezclaV3(desde, cab, u), [0, Math.sin(u * Math.PI) * 0.35, 0]);
        giroJ = (1 - u) * 9;
      }
      bano.jabon.position.set(...pj);
      bano.jabon.rotation.set(giroJ, giroJ * 0.6, 0);

      // tapón y cadenita
      const sacado = t >= T.pesca;
      const pt: V3 = sacado ? v3(manoEn(1)) : [desague[0], desague[1] + 0.006, desague[2]];
      bano.tapon.position.set(...pt);
      bano.tapon.rotation.set(sacado ? Math.PI : 0, 0, 0);
      bano.ponerCadena(suma(pt, [0, sacado ? -0.04 : 0.036, 0]), ancla, sacado ? 0.02 : 0.05);

      gis.actualizar(t);
      piz.actualizar(t);

      aplicarToma(cam, toma, ancho / alto);
      cam.near = Math.max(1e-5, dCam * 0.03);
      cam.far = Math.min(60, Math.max(8, dCam * 4000));
    },
    desechar: () => {
      scene.clear();
    },
  };
};
