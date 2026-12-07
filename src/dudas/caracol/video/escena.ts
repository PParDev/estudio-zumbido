// Escena de "caracol": la sala, Tilo, el caracol (y vaso, plumero, charola), el congelado que dispara el "¡shh!" y
// el gis. Todo es función del cuadro.
import * as THREE from 'three';
import { aplicarToma, tomaEn } from '../../_base/motor/camara';
import { nivelCongelado, tiempoMundo } from '../../_base/motor/congelado';
import { clamp, facil, mezcla, rampa, type V3 } from '../../_base/motor/curvas';
import type { Contexto, Montaje } from '../../_base/motor/Lienzo';
import { crearEstudio } from '../../_base/motor/toon';
import { evaluarTilo } from '../../_base/tilo/actuacion';
import { crearTilo } from '../../_base/tilo/Tilo';
import { anclas } from '../../_base/anclas';
import { AMARILLO, crearPizarron } from '../../_base/pizarron';
import { B, BAJA_SENTADO, BRINCOS, C, CAMARA, D, E, faseBrinco, SENTADO_DESDE, TILO } from './actuacion';
import {
  aros,
  caracolito,
  corazon,
  corteCaracol,
  manita,
  mayus,
  nubePensar,
  onda,
  ondasCortas,
  orejaCorte,
  playita,
  reglita,
  tubosMuro,
  vasito,
  zigzag,
} from './pizarron';
import { crearCaracol, crearPlumero, crearPolvo, crearRemate, crearSala, crearVaso, EN_ESTANTE, LUGAR, VASO_MESA } from './sala';
import { CONGELADO, DESCONGELA, FPS, R, T } from './tiempos';

type Lugar3 = { p: THREE.Vector3; q: THREE.Quaternion };
const qE = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const v = (p: V3) => new THREE.Vector3(...p);
const mezclar = (a: Lugar3, b: Lugar3, u: number): Lugar3 => ({ p: a.p.clone().lerp(b.p, u), q: a.q.clone().slerp(b.q, u) });

/** Pista de "dónde está" un objeto: claves con un modo; cada cambio se mezcla en `dur` segundos. */
type ClaveObj = { t: number; modo: string; dur?: number };
const enPista = (claves: ClaveObj[], t: number, lugar: (modo: string) => Lugar3): Lugar3 => {
  let i = 0;
  while (i < claves.length - 1 && claves[i + 1].t <= t) i++;
  const k = claves[i];
  if (i === 0 || t >= k.t + (k.dur ?? 0.3)) return lugar(k.modo);
  const u = facil(clamp((t - k.t) / (k.dur ?? 0.3)), 'suave');
  return mezclar(lugar(claves[i - 1].modo), lugar(k.modo), u);
};

// dónde está el caracol
const PISO_N6: V3 = [B.x + 0.35, 0, B.z + 0.3];
const PISO_N12: V3 = [D.x + 0.32, 0, D.z + 0.3];
const PISO_REMATE: V3 = [E.x + 0.38, 0, E.z + 0.22];
export const CARACOL: ClaveObj[] = [
  { t: 0, modo: 'estante' },
  { t: 1.45, modo: 'manos', dur: 0.2 },
  { t: 2.3, modo: 'oreja', dur: 0.35 },
  { t: T.aqui - 0.4, modo: 'manoL', dur: 0.3 },
  { t: T.n3 - 0.3, modo: 'oreja', dur: 0.3 },
  { t: T.n4 + 0.4, modo: 'manoL', dur: 0.4 },
  { t: T.n5 - 1.0, modo: 'oreja', dur: 0.35 },
  { t: T.n5 + 0.25, modo: 'manos', dur: 0.3 },
  { t: T.apago - 0.3, modo: 'oreja', dur: 0.3 },
  { t: T.apago + 0.2, modo: 'manoL', dur: 0.3 },
  { t: T.n6a, modo: 'bocaAbajo', dur: 0.35 },
  { t: T.polvo + 0.4, modo: 'manoL', dur: 0.3 },
  { t: T.n6 + 1.5, modo: 'pisoN6', dur: 0.3 },
  { t: T.callado - 0.6, modo: 'manoL', dur: 0.3 },
  { t: T.callado - 0.1, modo: 'oreja', dur: 0.3 },
  { t: T.n7 + 0.2, modo: 'manoL', dur: 0.35 },
  { t: T.atrapa - 0.6, modo: 'oreja', dur: 0.4 },
  { t: T.n9 + 1.0, modo: 'oreja', dur: 0.3 },
  { t: T.apagan - 0.4, modo: 'manoL', dur: 0.35 },
  { t: T.n11 - 0.3, modo: 'oreja', dur: 0.35 },
  { t: T.n12 - 0.7, modo: 'pisoN12', dur: 0.35 },
  { t: T.n14 + 0.3, modo: 'manoL', dur: 0.3 },
  { t: T.n14 + 0.7, modo: 'oreja', dur: 0.3 },
  { t: R.sale - 0.3, modo: 'pisoRemate', dur: 0.3 },
  { t: R.mece - 0.6, modo: 'oreja', dur: 0.4 },
];
// el vaso
const CASTILLO: V3 = [E.x - 0.3, 0, E.z + 0.32];
const PISO_VASO: V3 = [-0.72, 0.017, 0.76];
export const VASO: ClaveObj[] = [
  { t: 0, modo: 'mesa' },
  { t: T.vaso - 0.65, modo: 'manoR', dur: 0.25 },
  { t: T.vaso - 0.3, modo: 'orejaR', dur: 0.3 },
  { t: T.mano - 0.05, modo: 'manoR', dur: 0.25 },
  { t: T.distinto - 1.0, modo: 'orejaR', dur: 0.25 },
  { t: T.distinto + 0.3, modo: 'manoR', dur: 0.3 },
  { t: T.n13 - 0.35, modo: 'piso', dur: 0.3 },
  { t: R.vasoToma, modo: 'manoR', dur: 0.3 },
  { t: R.voltea, modo: 'volteado', dur: 0.4 },
  { t: R.levanta, modo: 'levantado', dur: 0.3 },
  { t: R.desmorona + 0.4, modo: 'piso2', dur: 0.35 },
];

export const montarCaracol = ({ scene, cam, ancho, alto }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  estudio.u.uLuz.value.set(0.45, 0.82, 0.6).normalize();
  estudio.u.uTinte.value.set(1.0, 0.95, 0.86);
  estudio.u.uPapel.value.set('#B7A07C');
  scene.background = new THREE.Color('#BFE6CF');

  const sala = crearSala(estudio, scene);
  const tilo = crearTilo(estudio);
  scene.add(tilo.grupo);
  const { manoEn, sombra } = anclas(tilo);
  const sombraY = sombra ? sombra.position.y : 0;

  const caracol = crearCaracol(estudio, false);
  scene.add(caracol);
  const vaso = crearVaso(estudio);
  scene.add(vaso.grupo);
  const plumero = crearPlumero(estudio);
  scene.add(plumero);
  const remate = crearRemate(estudio, scene);
  const polvos = new THREE.Group();
  scene.add(polvos);
  const polvoPlumero = crearPolvo(estudio, polvos, 14);
  const polvoSoplo = crearPolvo(estudio, polvos, 12);
  const polvoMano = crearPolvo(estudio, polvos, 16);
  const pelusa = crearPolvo(estudio, polvos, 4, '#B8B8C4');

  // --- gis
  const piz = crearPizarron(scene, { ancho: 0.022 });
  const grupo = (p: V3 = [0, 0, 0]) => {
    const g = new THREE.Group();
    g.position.set(...p);
    scene.add(g);
    return g;
  };

  // corazón de gis frente al pecho (N6)
  const gCorazon = grupo();
  piz.pieza([corazon([0, 0, 0], 0.16)], [T.n6 + 0.1, T.n6 + 0.6], [T.n7 - 0.2, T.n7 + 0.2], { ancho: 0.016, color: '#FF9CA8', padre: gCorazon });

  // S1: poco ruido = poco mar (N7)
  piz.sello('poco ruido', [0.5, 1.88, 0.3], 0.15, [T.pocoMar - 0.5, T.pocoMar + 0.2], [T.atrapa, T.atrapa + 0.3]);
  piz.sello('= poco mar', [0.5, 1.62, 0.3], 0.15, [T.pocoMar, T.pocoMar + 0.7], [T.atrapa, T.atrapa + 0.3], { color: AMARILLO });

  // N8: aros de ruido (refri, viento, tubos) y los tubos en rayos X
  const Z_AROS = -1.4;
  type Fuente = { c: V3; radios: Array<[number, number]>; toca: number; etiqueta: string; et: V3 };
  const FUENTES: Fuente[] = [
    { c: [-0.8, 1.0, Z_AROS], radios: [[0.27, 0.27], [0.54, 0.54], [0.8, 0.8]], toca: T.refri, etiqueta: 'refri', et: [-0.8, 2.05, Z_AROS] },
    { c: [0.85, 1.5, Z_AROS], radios: [[0.18, 0.4], [0.32, 0.7], [0.45, 1.0]], toca: T.viento, etiqueta: 'viento', et: [1.42, 2.25, Z_AROS] },
    { c: [1.65, 0.85, Z_AROS], radios: [[0.16, 0.16], [0.32, 0.32], [0.48, 0.48]], toca: T.tubos, etiqueta: 'tubos', et: [1.95, 1.5, Z_AROS] },
  ];
  const AROS_DIBUJA = T.atrapa - 0.1;
  const AROS_BORRA: [number, number] = [T.n9 + 0.3, T.n9 + 0.9];
  const anillos = FUENTES.map((f, i) => {
    const [rx, ry] = f.radios[f.radios.length - 1];
    const lista = f.radios.map(([a], j) => {
      const g = grupo(f.c);
      const base = a / rx;
      g.scale.setScalar(base);
      const p = piz.pieza(aros([0, 0, 0], [[rx, ry]]), [AROS_DIBUJA + i * 0.35 + j * 0.12, AROS_DIBUJA + i * 0.35 + j * 0.12 + 0.5], AROS_BORRA, { ancho: 0.028 / base, padre: g });
      return { g, base, p };
    });
    piz.sello(f.etiqueta, f.et, 0.11, [AROS_DIBUJA + i * 0.35 + 0.4, AROS_DIBUJA + i * 0.35 + 0.9], AROS_BORRA);
    return { f, lista };
  });
  piz.pieza(tubosMuro(LUGAR.tubos.x, LUGAR.fondo + 0.02), [AROS_DIBUJA + 0.7, AROS_DIBUJA + 1.4], AROS_BORRA, { ancho: 0.018 });

  // N9: corte del caracol junto a Tilo; ondas que entran, rebotan; unas se apagan y otras crecen
  const CC: V3 = [C.x + 0.85, 0.72, C.z];
  const corte = corteCaracol(CC, 1.0);
  const fin11: [number, number] = [T.olas + 0.3, T.olas + 0.7];
  piz.pieza(corte.lineas, [T.n9, T.n9 + 1.2], fin11, { ancho: 0.026 });
  const gEntran = grupo();
  const entranLineas = [0, 1, 2].map((i) => {
    const r = 0.07 + i * 0.03;
    return Array.from({ length: 9 }, (_, k): V3 => {
      const a = -Math.PI / 3 + (k / 8) * ((Math.PI * 2) / 3);
      return [Math.cos(a) * r + i * 0.06, Math.sin(a) * r, 0];
    });
  });
  piz.pieza(entranLineas, [T.n9 + 0.3, T.n9 + 0.7], [T.rebota + 0.4, T.rebota + 0.7], { ancho: 0.02, padre: gEntran });
  [0, 1, 2].forEach((i) => piz.pieza([zigzag(CC, 1.0, 1.6 + i * 0.6, 0.97 - i * 0.02, 0.87, i)], [T.rebota + i * 0.2, T.rebota + 1.2 + i * 0.2], [T.apagan, T.apagan + 0.7], { ancho: 0.01 }));
  [0, 1].forEach((i) => piz.pieza([zigzag(CC, 1.0, 2.4 + i * 0.8, 0.95, 0.88, 5 + i)], [T.rebota + 0.3 + i * 0.2, T.rebota + 1.6 + i * 0.2], fin11, { ancho: 0.03, color: AMARILLO }));
  const dirSale: V3 = [-0.6, 0.8, 0];
  const perp: V3 = [0.8, 0.6, 0];
  const salen = [0, 1].map((i): V3 => [corte.boca[0] - 0.6 * (0.22 + i * 0.12), corte.boca[1] + 0.8 * (0.22 + i * 0.12), CC[2]]);
  salen.forEach((c, i) => piz.pieza([onda(c, 0.3, 0.015, 0.05 + i * 0.015, 2, dirSale, perp)], [T.crecen + i * 0.25, T.crecen + 0.7 + i * 0.25], [T.n10 + 0.3, T.n10 + 0.7], { ancho: 0.03, color: AMARILLO }));
  piz.sello('resonar', [CC[0] + 0.12, 1.36, CC[2]], 0.11, [T.resonar, T.resonar + 0.6], fin11, { color: AMARILLO });

  // N10: dos ondas que se parecen
  const OY = 1.6;
  piz.pieza([onda([C.x + 0.1, OY, C.z], 0.6, 0.07, 0.07, 1.5)], [T.n10, T.n10 + 0.8], fin11, { ancho: 0.03, color: AMARILLO });
  piz.sello('caracol', [C.x + 0.1, OY + 0.24, C.z], 0.09, [T.n10 + 0.3, T.n10 + 0.9], fin11);
  piz.pieza([onda([C.x + 0.95, OY, C.z], 0.6, 0.07, 0.07, 1.5)], [T.graves, T.graves + 0.8], fin11, { ancho: 0.03, color: '#9FD8FF' });
  piz.sello('mar', [C.x + 0.95, OY + 0.24, C.z], 0.09, [T.graves + 0.3, T.graves + 0.9], fin11);

  // N11: nube de pensamiento (se va con un soplido)
  const gNube = grupo();
  const NC: V3 = [D.x + 0.04, 1.4, D.z];
  const soplo: [number, number] = [T.sopla, T.sopla + 0.35];
  piz.pieza(nubePensar(NC, 0.34, 0.16, [D.x + 0.02, 1.08, D.z]), [T.n11 + 0.3, T.n11 + 1.2], soplo, { ancho: 0.016, padre: gNube });
  piz.pieza(playita([NC[0], NC[1] + 0.01, NC[2]], 0.25), [T.n11 + 0.9, T.playa], soplo, { ancho: 0.011, color: AMARILLO, padre: gNube });

  // N12: S2 y dibujitos
  const S2Y = 1.6;
  const finS2: [number, number] = [T.distinto + 2.85, T.distinto + 3.2];
  piz.sello('cualquier hueco', [D.x - 0.09, S2Y, D.z], 0.095, [T.distinto, T.distinto + 0.7], finS2, { color: AMARILLO });
  piz.sello('cada uno con su tono', [D.x - 0.09, S2Y - 0.15, D.z], 0.055, [T.distinto + 0.4, T.distinto + 1.0], finS2);
  piz.pieza(caracolito([D.x - 0.39, S2Y + 0.22, D.z], 0.12), [T.distinto - 0.3, T.distinto + 0.2], finS2, { ancho: 0.014 });
  piz.pieza(vasito([D.x - 0.09, S2Y + 0.22, D.z], 0.12), [T.distinto - 0.2, T.distinto + 0.3], finS2, { ancho: 0.014 });
  piz.pieza(manita([D.x + 0.21, S2Y + 0.22, D.z], 0.12), [T.distinto - 0.1, T.distinto + 0.4], finS2, { ancho: 0.014 });

  // N13: oreja de gis en corte (no la de Tilo), reglita y S3
  const OC: V3 = [D.x + 0.48, 0.8, D.z];
  const oreja = orejaCorte(OC, 0.2);
  const finN13: [number, number] = [T.n14 + 0.2, T.n14 + 0.6];
  piz.pieza(oreja.lineas, [T.distinto + 2.6, T.distinto + 3.5], finN13, { ancho: 0.016 });
  piz.pieza(reglita([OC[0], OC[1] - oreja.g / 2 - 0.07, OC[2]], 0.2), [T.tubito + 0.5, T.medio - 0.1], finN13, { ancho: 0.01, color: AMARILLO });
  piz.sello('2.5 cm', [OC[0] + 0.08, 0.55, OC[2]], 0.1, [T.medio, T.medio + 0.6], finN13, { color: AMARILLO });
  piz.sello('tubito de la oreja', [OC[0] - 0.02, 0.42, OC[2]], 0.045, [T.medio + 0.4, T.medio + 1.0], finN13);
  piz.pieza(ondasCortas([OC[0] + 0.04, OC[1], OC[2]], 4, 0.05, 0.015, 0.045), [T.medio + 1.0, T.voz + 0.2], finN13, { ancho: 0.01, color: '#9FD8FF' });

  // N14: S4, la respuesta (y alrededor, el corte y los aros chiquitos)
  const S4Z = D.z + 0.1;
  const finS4: [number, number] = [DESCONGELA + 0.8, DESCONGELA + 1.2];
  piz.pieza(mayus('RUIDO +', [D.x + 0.11, 1.9, S4Z], 0.17), [T.hueco, T.hueco + 0.6], finS4, { ancho: 0.024, color: AMARILLO });
  piz.pieza(mayus('HUECO', [D.x + 0.11, 1.63, S4Z], 0.17), [T.hueco + 0.3, T.hueco + 0.9], finS4, { ancho: 0.024, color: AMARILLO });
  piz.sello('= mar de sala', [D.x + 0.11, 1.41, S4Z], 0.07, [T.hueco + 0.7, T.hueco + 1.2], finS4);
  const chico = corteCaracol([D.x - 0.33, 0.38, D.z + 0.05], 0.36);
  piz.pieza(chico.lineas, [T.casa, T.casa + 0.6], [DESCONGELA - 0.05, DESCONGELA + 0.35], { ancho: 0.012 });
  piz.pieza(aros([D.x + 0.38, 0.4, D.z + 0.05], [[0.05, 0.05], [0.1, 0.1], [0.15, 0.15]]), [T.no, T.no + 0.6], [DESCONGELA - 0.05, DESCONGELA + 0.35], { ancho: 0.012 });


  // --- poses de objetos
  const tmpQ = new THREE.Quaternion();
  let yaw = 0;
  const cab = (x: number, y: number, z: number) => tilo.craneo.localToWorld(new THREE.Vector3(x, y, z));
  const qCab = () => tilo.craneo.getWorldQuaternion(tmpQ).clone();
  const qYaw = (extra: THREE.Quaternion = new THREE.Quaternion()) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw).multiply(extra);
  const medio = () => manoEn(0).add(manoEn(1)).multiplyScalar(0.5);

  const lugarCaracol = (modo: string): Lugar3 => {
    switch (modo) {
      case 'estante':
        return { p: v(EN_ESTANTE), q: qE(0, Math.PI, 0) };
      case 'manos':
      case 'manoL':
        // abajo, a su lado izquierdo, con la boca hacia afuera: nunca frente a la cara
        return { p: manoEn(0).add(new THREE.Vector3(0.03, -0.01, 0.05).applyQuaternion(qYaw())), q: qYaw(qE(0, 0, 0.15)) };
      case 'bocaAbajo':
        return { p: manoEn(0).add(new THREE.Vector3(0.04, 0.03, 0.04).applyQuaternion(qYaw())), q: qYaw(qE(0, 0, -Math.PI / 2)) };
      case 'oreja':
        return { p: cab(0.37, -0.035, -0.075), q: qCab().multiply(qE(0, Math.PI, 0.22)) };
      case 'pisoN6':
        return { p: v(PISO_N6).add(new THREE.Vector3(0, 0.1, 0)), q: qE(0, 0.5, Math.PI / 2) };
      case 'pisoN12':
        return { p: v(PISO_N12).add(new THREE.Vector3(0, 0.1, 0)), q: qE(0, 0.3, Math.PI / 2) };
      default:
        return { p: v(PISO_REMATE).add(new THREE.Vector3(0, 0.1, 0)), q: qE(0, -0.4, Math.PI / 2) };
    }
  };
  const lugarVaso = (modo: string): Lugar3 => {
    switch (modo) {
      case 'mesa':
        return { p: v(VASO_MESA), q: new THREE.Quaternion() };
      case 'manoR':
        return { p: manoEn(1).add(new THREE.Vector3(0, -0.06, 0)), q: qYaw() };
      case 'orejaR':
        return { p: cab(-0.405, -0.02, -0.055), q: qCab().multiply(qE(0, 0, -Math.PI / 2)) };
      case 'piso':
        return { p: v(PISO_VASO), q: new THREE.Quaternion() };
      case 'volteado':
        return { p: v(CASTILLO).add(new THREE.Vector3(0, 0.152, 0)), q: qE(Math.PI, 0, 0) };
      case 'levantado':
        return { p: v(CASTILLO).add(new THREE.Vector3(0, 0.36, 0)), q: qE(Math.PI, 0, 0.2) };
      default:
        return { p: v([CASTILLO[0] - 0.12, 0.017, CASTILLO[2] - 0.1]), q: new THREE.Quaternion() };
    }
  };
  const colocar = (o: THREE.Object3D, l: Lugar3) => {
    o.position.copy(l.p);
    o.quaternion.copy(l.q);
  };

  // latido del corazón: frecuencia que sube con los brincos (fase integrada, pura)
  const faseLatido = (t: number) => {
    let f = 0;
    const paso = 1 / 60;
    for (let s = T.n6; s < t; s += paso) {
      const hz = 1.2 + 1.9 * rampa(s, BRINCOS.desde, BRINCOS.hasta) - 1.2 * rampa(s, BRINCOS.hasta + 0.5, T.n7);
      f += hz * paso;
    }
    return f;
  };

  const polvoEn = (lista: ReturnType<typeof crearPolvo>, t: number, t0: number, dur: number, origen: THREE.Vector3, dir: V3, abre: number) => {
    const u = (t - t0) / dur;
    lista.forEach(({ m, dx, dy, dz, r }, i) => {
      const ui = u - (i / lista.length) * 0.25;
      if (ui <= 0 || ui >= 1) {
        m.visible = false;
        return;
      }
      m.visible = true;
      const k = facil(ui, 'sale');
      m.position.set(origen.x + (dir[0] + dx * abre) * k, origen.y + (dir[1] + (dy - 0.3) * abre) * k - 0.08 * ui * ui, origen.z + (dir[2] + dz * abre) * k);
      m.scale.setScalar(r * (1 + ui * 1.5) * (1 - ui * ui));
    });
  };

  return {
    actualizar: (cuadro: number) => {
      const t = cuadro / FPS;
      const tm = tiempoMundo(t, CONGELADO);
      estudio.u.uCongelado.value = nivelCongelado(t, CONGELADO);

      // mundo: cortina, libro que cae, lucecita del refri
      sala.moverCortina(tm);
      sala.libro.rotation.z = 0;
      sala.libro.rotation.x = -1.35 * facil(rampa(tm, 0.8, 1.05), 'entra');
      sala.luzRefri.scale.setScalar(0.018 * (1 + 0.25 * Math.sin(tm * 9)));

      // Tilo (brinca en N6; sentado en el remate)
      const est = evaluarTilo(TILO, t);
      yaw = est.yaw;
      tilo.aplicar(est);
      const fb = faseBrinco(t);
      const salto = fb >= 0 ? Math.sin(fb * Math.PI) * 0.09 : 0;
      const sentado = facil(rampa(t, SENTADO_DESDE, SENTADO_DESDE + 0.5), 'suave');
      tilo.grupo.position.y = salto - BAJA_SENTADO * sentado;
      if (sombra) {
        sombra.position.y = sombraY - salto + BAJA_SENTADO * sentado;
        sombra.scale.setScalar(1 - salto * 2);
      }
      tilo.grupo.updateMatrixWorld(true);

      // objetos
      colocar(caracol, enPista(CARACOL, t, lugarCaracol));
      colocar(vaso.grupo, enPista(VASO, t, lugarVaso));
      vaso.relleno(rampa(t, R.vasoToma + 0.2, R.voltea - 0.1) * (1 - rampa(t, R.levanta, R.levanta + 0.05)));

      // plumero: en la mano izquierda hasta que lo deja en el librero
      if (t < 1.2) {
        const p = manoEn(0);
        plumero.position.copy(p);
        plumero.quaternion.copy(qYaw(qE(0.5, 0, -0.15)));
      } else {
        plumero.position.set(2.2, LUGAR.librero.tablas[2] + 0.06, -1.35);
        plumero.quaternion.copy(qE(Math.PI / 2, 0, 0.1));
      }

      // polvo del plumero, del soplido y del caracol sacudido
      polvoEn(polvoPlumero, t, 0.1, 1.2, v([2.0, 0.72, -1.0]), [-0.15, 0.1, 0.25], 0.5);
      polvoEn(polvoSoplo, t, 1.95, 0.9, caracol.position.clone().add(new THREE.Vector3(0, 0.08, 0)), [0.15, 0.12, 0.25], 0.35);
      polvoEn(polvoMano, t, T.polvo - 0.05, 1.0, caracol.position.clone().add(new THREE.Vector3(0, -0.12, 0)), [0.03, -0.2, 0.06], 0.3);
      // pelusa del plumero: flota (se queda en el aire en el congelado) y cae después
      pelusa.forEach(({ m, dx, dz }, i) => {
        const vis = t > 0.6 && t < DESCONGELA + 3;
        m.visible = vis;
        const s = Math.max(0, tm - 0.6);
        m.position.set(2.0 - s * 0.05 + dx * 0.03, Math.max(0.03, 0.95 + Math.sin(s * 1.3) * 0.05 - s * 0.003 - Math.max(0, tm - 13.5) * 0.25) + i * 0.012, -1.0 + s * 0.035 + dz * 0.03);
        m.scale.setScalar(0.012 + (i % 2) * 0.005);
      });

      // corazón: frente al pecho, late más rápido con los brincos
      const base = new THREE.Vector3(est.x, 0.5 + salto, est.z).add(new THREE.Vector3(0.36, 0, 0.3).applyQuaternion(qYaw()));
      gCorazon.position.copy(base);
      const fl = faseLatido(t) % 1;
      gCorazon.scale.setScalar(1 + 0.22 * Math.exp(-fl * 7) + 0.1 * Math.exp(-Math.max(0, fl - 0.25) * 9) * (fl > 0.25 ? 1 : 0));

      // ondas que entran al corte
      const ue = facil(rampa(t, T.n9 + 0.5, T.rebota + 0.4), 'suave');
      gEntran.position.set(mezcla(C.x - 0.25, corte.boca[0] - 0.05, ue), mezcla(1.45, corte.boca[1], ue), C.z);

      // la nube se va con el soplido
      const us = rampa(t, soplo[0], soplo[1]);
      gNube.position.set(us * 0.25, us * 0.12, 0);

      // gis
      piz.actualizar(t);
      // aros que se descongelan al tocarlos: salen en ondas
      anillos.forEach(({ f, lista }) => {
        if (t < f.toca) return;
        const vivo = 1 - rampa(t, AROS_BORRA[0], AROS_BORRA[1]);
        lista.forEach(({ g, base: b, p }) => {
          const k = (b + (t - f.toca) * 0.55) % 1;
          g.scale.setScalar(0.25 + k * 0.95);
          p.tr.opacidad(vivo * Math.min(1, (1 - k) * 4, k * 6));
        });
      });

      // remate: charola, bolsa, chorro, ola y castillo
      const hayCharola = t > R.vuelve - 0.7;
      remate.charola.visible = hayCharola;
      remate.bolsa.visible = hayCharola && t < R.sienta + 0.1;
      if (hayCharola) {
        const enPiso = t > R.vacia - 0.2 && t < R.sienta + 0.2;
        const mece = rampa(t, R.mece, R.mece + 0.4) * (0.08 + 0.2 * rampa(t, R.mece, R.ola));
        const roll = Math.sin(((t - R.mece) / 0.94) * Math.PI * 2) * mece * (1 - rampa(t, R.ola + 0.2, R.abre));
        const pitch = 0.35 * Math.sin(Math.PI * rampa(t, R.ola - 0.35, R.ola + 0.35));
        if (enPiso) {
          remate.charola.position.set(E.x + 0.02, 0.02, E.z + 0.36);
          remate.charola.quaternion.copy(qYaw());
        } else {
          const m = medio().add(new THREE.Vector3(0, -0.02, 0));
          remate.charola.position.copy(m);
          remate.charola.quaternion.copy(qYaw(qE(pitch, 0, roll)));
        }
        const nivel = rampa(t, R.vacia, R.vacia + 0.7) * (1 - 0.65 * rampa(t, R.ola - 0.2, R.ola + 0.3));
        remate.arrozEn(nivel, roll, Math.sin(((t - R.mece) / 0.94) * Math.PI * 2 - 0.8) * mece * 4);
        // bolsa: en las manos (sobre la charola) y luego vaciándose sobre la charola en el piso
        const ub = rampa(t, R.vacia - 0.2, R.vacia + 0.1);
        if (t < R.vacia - 0.2) {
          remate.bolsa.position.copy(medio().add(new THREE.Vector3(0.13, 0.03, 0.06).applyQuaternion(qYaw())));
          remate.bolsa.quaternion.copy(qYaw(qE(Math.PI / 2, 0, 0)));
        } else {
          remate.bolsa.position.set(E.x + 0.02, 0.34, E.z + 0.28);
          remate.bolsa.quaternion.copy(qYaw(qE(2.1 * ub, 0, 0)));
        }
        const chorro = t > R.vacia && t < R.vacia + 0.45;
        remate.chorro.visible = chorro;
        if (chorro) {
          remate.chorro.position.set(E.x + 0.02, 0.2, E.z + 0.36);
          remate.chorro.scale.set(1, 0.3, 1);
        }
      } else {
        remate.chorro.visible = false;
      }
      const uo = facil(rampa(t, R.ola - 0.25, R.ola + 0.45), 'sale');
      remate.ola.visible = uo > 0;
      remate.ola.position.set(E.x + 0.02, 0.017, mezcla(E.z + 0.42, E.z + 0.36, uo));
      remate.ola.scale.set(0.05 + 0.22 * uo, 0.02 + 0.06 * uo, 0.05 + 0.2 * uo);
      const uc = rampa(t, R.desmorona, R.desmorona + 0.3);
      remate.castillo.visible = t > R.levanta && uc < 1;
      remate.castillo.position.set(CASTILLO[0], 0.017 + 0.055 * (1 - uc * 0.7), CASTILLO[2]);
      remate.castillo.scale.set(1 + uc * 0.5, 1 - uc * 0.8, 1 + uc * 0.5);
      remate.monton.visible = uc > 0;
      remate.monton.position.set(CASTILLO[0], 0.017 + 0.035 * uc, CASTILLO[2]);
      remate.monton.scale.setScalar(Math.max(0.01, uc));

      aplicarToma(cam, tomaEn(CAMARA, t), ancho / alto);
    },
    desechar: () => {
      scene.clear();
    },
  };
};

