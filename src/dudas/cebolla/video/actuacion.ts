// Actuación de Tilo y cámara de "cebolla". Todo cuelga de los tiempos de la voz (T) y del remate (R).
import type { ClaveCam } from '../../_base/motor/camara';
import { rampa, facil } from '../../_base/motor/curvas';
import type { Actuacion, ClavePose } from '../../_base/tilo/actuacion';
import { POSES, type Parcial } from '../../_base/tilo/poses';
import { DURACION, R, T } from './tiempos';

/** Lugares de Tilo en el piso */
export const L = {
  gancho: { x: 0.07, z: -0.18 },
  cordon: { x: -0.45, z: -0.98 },
  pieza: { x: -0.05, z: -0.05 },
  bolitas: { x: -0.78, z: -0.72 },
  cerrojo: { x: -0.36, z: -0.5 },
  mira: { x: -0.5, z: -0.25 },
  ajo: { x: -0.62, z: -0.12 },
  ajoVer: { x: -0.32, z: 0.02 },
  conejo: { x: 0.2, z: -0.3 },
  reloj: { x: -0.62, z: -0.25 },
  regla: { x: -0.52, z: -0.6 },
  campana: { x: -0.25, z: -0.3 },
  llave: { x: 0.02, z: -0.72 },
  respuesta: { x: -0.1, z: -0.35 },
  poste: { x: 0.34, z: 0.8 },
  final: { x: -0.12, z: -0.02 },
};

// ---------------------------------------------------------------- poses propias
const SOSTIENE: Parcial = { adelL: 1.0, adelR: 1.0, abreL: -0.22, abreR: -0.22, codoL: 0.85, codoR: 0.85, manoL: 0.25, manoR: 0.25, tuerceL: 0.2, tuerceR: 0.2 };
const SERIO: Parcial = { bocaCurva: -0.008, bocaAncho: 0.05, cejaAng: 0.16, cejaAlto: 0.006 };
const LLORA: Parcial = { ojos: 0.5, bocaCurva: -0.016, bocaAbre: 0.25, bocaAncho: 0.06, cejaAng: 0.34, cejaAlto: 0.01 };
const OFENDIDO: Parcial = { cabX: 0.22, mirarY: -0.7, cejaAng: -0.3, bocaChueca: 0.7, bocaCurva: -0.012, ojos: 0.85 };
const REVISA: Parcial = { adelL: 1.0, adelR: 1.0, codoL: 0.85, codoR: 0.85, abreL: -0.2, abreR: -0.2, cabX: 0.22, mirarY: -0.65, incl: 0.1, cejaAsim: 0.02 };
const AGACHA: Parcial = { cadY: -0.2, incl: 0.5, rodillaL: 0.9, rodillaR: 0.9, piernaL: 0.45, piernaR: 0.45, adelL: 0.75, adelR: 0.75, codoL: 0.25, codoR: 0.25, abreL: -0.1, abreR: -0.1, cabX: 0.1 };
const ALCANZA: Parcial = { adelL: 2.9, abreL: 0.05, codoL: 0.05, manoL: 1, adelR: 0.4, abreR: 0.5, cabX: -0.25, mirarY: 0.7, mirarX: 0.2, bocaAbre: 0.3 };
const JALA: Parcial = { adelL: 1.0, abreL: 0.1, codoL: 0.7, manoL: 1, incl: 0.22, cadY: -0.06, cabX: 0.1, cejaAng: -0.2, bocaAbre: 0.4 };
const TOCA: Parcial = { adelR: 1.45, abreR: 0.15, codoR: 0.25, senalaR: 1, manoR: 1, cabX: 0.05, mirarX: -0.3, ojos: 1.1, bocaAbre: 0.2, bocaAncho: 0.04 };
const LEVANTA_PIEZA: Parcial = { adelR: 0.95, abreR: 1.55, codoR: 0.35, manoR: 0.85, cabY: -0.25, mirarX: -0.5, cabX: -0.32, mirarY: 0.85, cejaAlto: 0.014 };
const EMPUJA: Parcial = { adelR: 1.45, abreR: -0.05, codoR: 0.15, manoR: 0, incl: 0.25, cadY: -0.06, cabX: 0.12, mirarY: -0.4 };
const PALMA: Parcial = { adelL: 0.4, adelR: 0.4, abreL: 0.65, abreR: 0.65, codoL: 1.5, codoR: 1.5, tuerceL: 1.2, tuerceR: 1.2, manoL: 0, manoR: 0, cabZ: 0.18, cejaAlto: 0.02, bocaChueca: 0.6 };
const OREJAS: Parcial = { adelL: 1.6, adelR: 1.6, abreL: 1.15, abreR: 1.15, codoL: 2.0, codoR: 2.0, manoL: 0, manoR: 0, ojos: 0.35, bocaAbre: 0.5, bocaAncho: 0.06, cejaAng: 0.3 };
const LLAVE: Parcial = { adelL: 1.35, adelR: 1.35, abreL: -0.15, abreR: -0.15, codoL: 0.6, codoR: 0.6, manoL: 0.9, manoR: 0.9, incl: 0.12, cabX: -0.05, cejaAng: -0.15, bocaAbre: 0.2 };
const HUELE: Parcial = { adelR: 1.0, abreR: 0.8, codoR: 1.1, cabY: -0.3, mirarX: -0.6, manoR: 0.85, cabX: 0.08, ojos: 0.55, bocaAncho: 0.05, cejaAlto: 0.01 };
const MANO_PLANA: Parcial = { adelL: 1.55, abreL: 0.85, codoL: 0.2, manoL: 0, tuerceL: -1.4, cabY: 0.35, mirarX: 0.6 };
const SE_RIE: Parcial = { ...POSES.duda, mirarX: -0.3, mirarY: 0.3, ojos: 0.45, bocaCurva: 0.026, bocaAbre: 0.5, bocaChueca: 0, cejaAsim: 0, cejaAng: 0.05, cabZ: 0.1 };
const AVIENTA_A: Parcial = { adelR: 1.9, abreR: 0.55, codoR: 0.4, manoR: 1, giro: -0.25, incl: 0.05, cejaAng: -0.2, bocaCurva: -0.004 };
const AVIENTA_B: Parcial = { adelR: 1.2, abreR: -0.25, codoR: 0.6, manoR: 1, giro: 0.15, incl: 0.08, cejaAng: -0.2 };
const ESCONDE: Parcial = { adelR: -0.65, abreR: 0.05, codoR: 0.5, manoR: 1, adelL: -0.5, codoL: 0.6, cabY: -0.25, mirarX: 0.8, ojos: 0.9, bocaCurva: -0.004, bocaAncho: 0.04, cejaAng: 0.2 };
const RESIGNADO: Parcial = { ...SOSTIENE, ojos: 0.6, cejaAng: 0.3, bocaCurva: -0.01, bocaAncho: 0.05, cabX: 0.12, incl: 0.06 };

const p = (t: number, pose: Parcial | Parcial[], curva?: ClavePose['curva']): ClavePose => ({ t, pose, curva });

/** Sollozos: hipitos cortos alternando dos poses (cada `paso` s). */
const sollozos = (t0: number, t1: number, a: Parcial[], b: Parcial[], paso = 0.24): ClavePose[] => {
  const out: ClavePose[] = [];
  for (let t = t0, i = 0; t < t1; t += paso, i++) out.push(p(t, i % 2 ? a : b, 'rapida'));
  return out;
};

// ---------------------------------------------------------------- ping-pong del remate (idas y vueltas que se aceleran)
const tramosPing = () => {
  const out: Array<{ t0: number; t1: number; haciaElla: boolean }> = [];
  // primer aventón (a ella) y aventón al revés (a él)
  out.push({ t0: R.avienta, t1: R.avienta + 0.8, haciaElla: true });
  out.push({ t0: R.reves, t1: R.reves + 0.6, haciaElla: false });
  let t = R.ping;
  let dur = 0.55;
  let haciaElla = true;
  while (t + dur < R.quita - 0.05) {
    out.push({ t0: t, t1: t + dur, haciaElla });
    t += dur + 0.05;
    dur = Math.max(0.22, dur * 0.82);
    haciaElla = !haciaElla;
  }
  return out;
};
export const PING = tramosPing();

const posesPing = (): ClavePose[] =>
  PING.slice(2).flatMap((tr) => [p(tr.t0, [AVIENTA_A, tr.haciaElla ? { cejaAng: -0.2 } : LLORA], 'rapida'), p(tr.t0 + (tr.t1 - tr.t0) * 0.5, [AVIENTA_B, tr.haciaElla ? {} : LLORA], 'rapida')]);

export const TILO: Actuacion = {
  semilla: 7,
  camino: [
    { t: 0, x: L.gancho.x, z: L.gancho.z, yaw: 58 },
    { t: 2.9, x: L.gancho.x, z: L.gancho.z, yaw: 58 },
    { t: 3.3, x: L.gancho.x, z: L.gancho.z, yaw: 30, curva: 'suave' },
    { t: 7.8, x: L.gancho.x, z: L.gancho.z, yaw: 40 },
    { t: 8.1, x: L.gancho.x, z: L.gancho.z, yaw: 62, curva: 'suave' },
    { t: 8.55, x: L.gancho.x, z: L.gancho.z, yaw: 62 },
    { t: 9.35, x: L.cordon.x, z: L.cordon.z, yaw: -20, curva: 'suave' },
    { t: 10.9, x: L.cordon.x, z: L.cordon.z, yaw: -20 },
    { t: 11.3, x: L.cordon.x, z: L.cordon.z, yaw: 25, curva: 'suave' },
    { t: 12.15, x: L.cordon.x, z: L.cordon.z, yaw: 25 },
    { t: 12.95, x: L.pieza.x, z: L.pieza.z, yaw: 50, curva: 'suave' },
    { t: 15.2, x: L.pieza.x, z: L.pieza.z, yaw: 20 },
    { t: 16.6, x: L.bolitas.x, z: L.bolitas.z, yaw: 70, curva: 'suave' },
    { t: T.rompen - 1.2, x: L.bolitas.x, z: L.bolitas.z, yaw: 70 },
    { t: T.rompen - 0.6, x: L.cerrojo.x, z: L.cerrojo.z, yaw: 62, curva: 'suave' },
    { t: T.rompen + 0.3, x: L.cerrojo.x, z: L.cerrojo.z, yaw: 62 },
    { t: T.rompen + 1.0, x: L.mira.x, z: L.mira.z, yaw: 30, curva: 'suave' },
    { t: T.n10, x: L.mira.x, z: L.mira.z, yaw: 25 },
    { t: T.n10 + 0.5, x: L.ajo.x, z: L.ajo.z, yaw: -45, curva: 'suave' },
    { t: T.ajo + 0.4, x: L.ajo.x, z: L.ajo.z, yaw: -45 },
    { t: T.ajo + 1.3, x: L.ajoVer.x, z: L.ajoVer.z, yaw: 20, curva: 'suave' },
    { t: T.n11 + 0.3, x: L.ajoVer.x, z: L.ajoVer.z, yaw: 20 },
    { t: T.n11 + 1.3, x: L.conejo.x, z: L.conejo.z, yaw: -25, curva: 'suave' },
    { t: T.n12, x: L.conejo.x, z: L.conejo.z, yaw: -20 },
    { t: T.n12 + 0.7, x: L.reloj.x, z: L.reloj.z, yaw: 0, curva: 'suave' },
    { t: T.n13, x: L.reloj.x, z: L.reloj.z, yaw: 0 },
    { t: T.n13 + 0.9, x: L.regla.x, z: L.regla.z, yaw: 15, curva: 'suave' },
    { t: T.n14 + 0.6, x: L.regla.x, z: L.regla.z, yaw: 10 },
    { t: T.nervios + 0.2, x: L.regla.x + 0.05, z: L.regla.z + 0.1, yaw: -20 },
    { t: T.n15 - 0.2, x: L.campana.x, z: L.campana.z, yaw: -15, curva: 'suave' },
    { t: T.llave - 1.0, x: L.campana.x, z: L.campana.z, yaw: -15 },
    { t: T.llave, x: L.llave.x, z: L.llave.z, yaw: 55, curva: 'suave' },
    { t: T.lavar + 0.6, x: L.llave.x, z: L.llave.z, yaw: 55 },
    { t: T.n16 + 0.3, x: L.respuesta.x, z: L.respuesta.z, yaw: 0, curva: 'suave' },
    { t: T.n17, x: L.respuesta.x, z: L.respuesta.z, yaw: 0 },
    { t: T.n17 + 0.5, x: L.respuesta.x, z: L.respuesta.z, yaw: 30, curva: 'suave' },
    { t: T.aire + 0.4, x: L.respuesta.x, z: L.respuesta.z, yaw: -10, curva: 'suave' },
    { t: T.enfriarla + 1.75, x: L.respuesta.x, z: L.respuesta.z, yaw: -5 },
    { t: R.avienta - 0.35, x: L.poste.x, z: L.poste.z, yaw: 150, curva: 'suave' },
    { t: R.avienta + 0.1, x: L.poste.x, z: L.poste.z, yaw: 20, curva: 'suave' },
    { t: R.quita - 0.35, x: L.poste.x, z: L.poste.z, yaw: 20 },
    // le da el aventador volteando hacia ella: su brazo llega por la derecha, lejos de la cara
    { t: R.quita + 0.1, x: L.poste.x, z: L.poste.z, yaw: 80, curva: 'suave' },
    { t: R.quita + 0.5, x: L.poste.x, z: L.poste.z, yaw: 80 },
    { t: R.huacal + 0.2, x: L.final.x, z: L.final.z, yaw: 35, curva: 'suave' },
    { t: DURACION, x: L.final.x, z: L.final.z, yaw: 30 },
  ],
  poses: [
    // gancho: sostiene el tazón muy formal, de puntitas; a los 2 s le saltan los chorritos
    p(0, [SOSTIENE, SERIO, { cadY: 0.02 }]),
    p(1.0, [SOSTIENE, SERIO, { cadY: 0.03, cabX: -0.04 }]),
    p(1.9, [SOSTIENE, SERIO, { cadY: 0.02 }]),
    ...sollozos(2.0, 3.0, [SOSTIENE, LLORA, { cadY: 0.035 }], [SOSTIENE, LLORA, { cadY: 0.0, cabX: 0.06 }]),
    p(3.4, [SOSTIENE, OFENDIDO], 'rapida'),
    p(4.6, [SOSTIENE, OFENDIDO, { cabZ: -0.08 }]),
    // revisa la cebolla del tazón: lo inclina, lo sacude, se asoma
    p(4.9, [REVISA]),
    p(5.3, [REVISA, { cabZ: 0.12, adelL: 0.92, adelR: 1.08 }], 'rapida'),
    p(5.6, [REVISA, { cabZ: -0.1, adelL: 1.08, adelR: 0.92 }], 'rapida'),
    p(5.9, [REVISA, { cabZ: 0.1, adelL: 0.92, adelR: 1.08 }], 'rapida'),
    p(6.3, [REVISA, { cabX: 0.26, ojos: 1.15 }]),
    p(6.7, [SOSTIENE, LLORA, { cabX: 0.05 }], 'rapida'),
    p(7.2, [SOSTIENE, POSES.duda, { adelR: 1.0, codoR: 0.85, abreR: -0.22, manoR: 0.25 }]),
    p(7.8, [SOSTIENE, SERIO, { cejaAng: -0.25 }]),
    // deja el tazón en el piso, va a la jaladera, brinca y jala
    p(8.15, [AGACHA, { incl: 0.25, cabX: -0.1 }]),
    p(8.5, [AGACHA, { incl: 0.25, cabX: -0.1 }]),
    p(8.9, [POSES.neutral, { cejaAng: -0.25, bocaCurva: -0.006 }]),
    p(9.3, [POSES.anticipa]),
    p(9.5, [ALCANZA], 'rapida'),
    p(9.75, [ALCANZA, { cadY: -0.02 }]),
    p(10.0, [JALA], 'rapida'),
    p(10.35, [JALA, { adelL: 0.3, codoL: 0.4 }]),
    p(10.55, [POSES.sorpresa], 'rapida'),
    // congelado: ve su lágrima flotando y le da un toquecito
    p(10.9, [POSES.sorpresa, { cabY: 0.3, mirarX: 0.6 }]),
    p(11.6, [TOCA], 'suave'),
    p(11.89, [TOCA, { adelR: 1.35, ojos: 1.2, cejaAlto: 0.025 }], 'rapida'),
    p(12.3, [POSES.contento, { cabY: 0.2 }]),
    // toma un pedacito congelado, le despega una capa y la ve contra el foco
    p(12.8, [POSES.contento, { adelR: 1.0, codoR: 0.4, manoR: 0.4, mirarY: -0.2 }]),
    p(13.1, [POSES.contento, { adelR: 1.1, abreR: 0.5, codoR: 0.6, manoR: 0.9 }]),
    p(13.6, [LEVANTA_PIEZA]),
    p(14.6, [LEVANTA_PIEZA, { cabZ: 0.12, ojos: 1.15 }]),
    p(15.3, [POSES.sorpresa, { cabX: -0.2, mirarY: 0.4 }]),
    p(16.0, [POSES.sorpresa, { cabX: 0.1, mirarY: -0.3 }]),
    // el huacal-célula: se asoma, empuja una bolita, rebota; otra vez
    p(17.0, [POSES.contento, { incl: 0.18, cabX: 0.18, mirarY: -0.5 }]),
    p(18.0, [EMPUJA]),
    p(18.5, [EMPUJA, { adelR: 1.3, codoR: 0.35 }]),
    p(19.0, [POSES.sorpresa, { incl: 0.05, cabX: 0.1, mirarY: -0.4 }], 'rapida'),
    p(19.8, [POSES.frustracion, { incl: 0.12 }]),
    p(20.6, [EMPUJA, { cejaAng: -0.35 }]),
    p(21.1, [EMPUJA, { adelR: 1.3, codoR: 0.35, cejaAng: -0.35 }]),
    p(21.6, [POSES.frustracion], 'rapida'),
    p(22.4, [POSES.duda, { mirarY: -0.3 }]),
    // jala el cerrojito: se rompe todo
    p(T.rompen - 0.5, [POSES.contento, { adelR: 1.2, codoR: 0.3, manoR: 1, incl: 0.15 }]),
    p(T.rompen - 0.05, [JALA, { adelL: 0.2, adelR: 0.6, codoR: 0.9, manoR: 1 }], 'rapida'),
    p(T.rompen + 0.3, [POSES.sorpresa]),
    p(T.cambia, [POSES.sorpresa, { mirarX: 0.4, mirarY: 0.1, cabY: 0.2 }]),
    p(T.segunda, [POSES.entendio, { cabY: 0.15, mirarX: 0.3, mirarY: 0.4, bocaAbre: 0.7 }]),
    p(T.gas, [POSES.contento, { cabX: -0.2, mirarY: 0.7 }]),
    // una nubecita le pasa junto a la cara: una lagrimita
    p(T.n9 + 0.8, [POSES.contento, { cabX: -0.25, mirarY: 0.8, mirarX: -0.3 }]),
    p(T.ay - 0.6, [POSES.duda, { cabY: -0.3, mirarX: -0.6 }]),
    p(T.ay - 0.1, [LLORA, { cabZ: 0.15, incl: -0.06, ojos: 0.3 }], 'rapida'),
    p(T.ay + 0.5, [LLORA, { ojos: 0.6 }]),
    // el ajo
    p(T.n10 + 0.5, [POSES.neutral, { mirarY: -0.3 }]),
    p(T.ajo, [POSES.neutral, { adelR: 1.2, codoR: 0.3, manoR: 0.3, incl: 0.15 }]),
    p(T.ajo + 0.4, [POSES.neutral, { adelR: 0.9, abreR: 0.5, codoR: 1.0, manoR: 0.85 }]),
    p(T.ajo + 1.4, [POSES.contento, { adelR: 0.9, abreR: 0.5, codoR: 1.0, manoR: 0.85, mirarX: 0.3, mirarY: 0.4, cabY: 0.15 }]),
    p(T.segunda2 + 0.4, [HUELE]),
    p(T.segunda2 + 1.3, [HUELE, { ojos: 1.1 }]),
    p(T.segunda2 + 1.9, [PALMA, { adelR: 0.5, codoR: 1.2, manoR: 0.85 }]),
    p(T.n11 - 0.2, [PALMA, { adelR: 0.5, codoR: 1.2, manoR: 0.85, cabZ: -0.15 }]),
    // avienta el ajo de vuelta a su huacal y ve al conejito
    p(T.n11 + 0.1, [POSES.anticipa, { adelR: 1.9, codoR: 0.6, manoR: 0.85 }], 'rapida'),
    p(T.n11 + 0.4, [POSES.contento, { adelR: 1.5, codoR: 0.2, manoR: 0 }], 'rapida'),
    p(T.n11 + 1.3, [POSES.contento, { cabY: 0.35, mirarX: 0.6, mirarY: 0.5 }]),
    p(T.defensa, [POSES.duda, { cabY: 0.3, mirarX: 0.7 }]),
    p(T.morder, [POSES.sorpresa, { cabY: 0.3, mirarX: 0.6, mirarY: 0.4 }], 'rapida'),
    p(T.risa - 0.2, [SE_RIE]),
    p(T.risa + 0.2, [SE_RIE, { cadY: 0.015, cabZ: 0.16 }], 'rapida'),
    p(T.risa + 0.45, [SE_RIE, { cadY: -0.01, cabZ: 0.06 }], 'rapida'),
    p(T.risa + 0.7, [SE_RIE, { cadY: 0.015, cabZ: 0.16 }], 'rapida'),
    // el reloj: sigue la manecilla con la cabeza
    p(T.n12 + 0.8, [POSES.contento, { cabX: -0.25, mirarY: 0.8, cabZ: -0.05 }]),
    p(T.treinta - 0.6, [POSES.contento, { cabX: -0.25, mirarY: 0.8, cabZ: 0.18, cabY: -0.15 }]),
    p(T.treinta, [POSES.senalar, { adelR: 1.5, abreR: 1.0, cabX: -0.2 }]),
    p(T.n13 - 0.3, [POSES.senalar, { adelR: 1.5, abreR: 1.0, cabX: -0.2, cabZ: -0.1 }]),
    // la regla: las gotitas suben a su barbilla; se mide y traga saliva
    p(T.n13 + 0.9, [POSES.neutral, { cabY: 0.3, mirarX: 0.6 }]),
    p(T.escupe, [POSES.sorpresa, { cabY: 0.25, mirarX: 0.5, mirarY: 0.3 }], 'rapida'),
    p(T.escupe + 1.0, [POSES.sorpresa, { cabY: 0.25, mirarX: 0.5, mirarY: 0.6, cabX: -0.2 }]),
    p(T.sesenta - 0.4, [MANO_PLANA]),
    p(T.glup - 0.2, [MANO_PLANA, { ojos: 1.2, pupila: 0.75, bocaAncho: 0.035, bocaCurva: -0.008 }]),
    p(T.glup + 0.2, [MANO_PLANA, { ojos: 1.2, pupila: 0.75, cabX: 0.12, bocaAncho: 0.03 }], 'rapida'),
    // el ojo de gis
    p(T.n14 + 0.6, [POSES.contento, { cabX: -0.3, mirarY: 0.9, cabY: -0.1 }]),
    p(T.cornea, [POSES.senalar, { adelR: 1.5, abreR: 1.0, cabX: -0.3, mirarY: 0.8 }]),
    p(T.nervios, [POSES.sorpresa, { cabX: -0.25, mirarY: 0.8 }], 'rapida'),
    p(T.nervios + 0.6, [POSES.neutral, { cabX: 0.15, mirarY: -0.5, cabY: 0.2 }]),
    p(T.n15 - 0.3, [POSES.neutral, { cabX: 0.1, mirarY: -0.4, cabY: -0.2 }]),
    // la campana: se tapa las orejas; luego la llave
    p(T.alarma, [OREJAS], 'rapida'),
    p(T.alarma + 0.25, [OREJAS, { cadY: -0.02 }], 'rapida'),
    p(T.alarma + 0.5, [OREJAS, { cadY: 0.01 }], 'rapida'),
    p(T.llave - 0.9, [POSES.neutral, { mirarX: 0.6, cabY: 0.3 }]),
    p(T.llave, [LLAVE]),
    p(T.llave + 0.5, [LLAVE, { giro: 0.2, adelL: 1.6, adelR: 1.1 }]),
    p(T.llave + 1.0, [LLAVE, { giro: -0.15, adelL: 1.1, adelR: 1.6 }]),
    p(T.lavar, [POSES.contento, { cabX: -0.3, mirarY: 0.9, cabY: 0.4 }]),
    // la respuesta
    p(T.n16 + 0.4, [POSES.contento, { mirarY: 0.1 }]),
    p(T.pica - 0.3, [POSES.duda, { mirarY: 0.6 }]),
    p(T.pica, [POSES.entendio], 'rapida'),
    p(T.lava, [POSES.senalar, { adelR: 1.5, abreR: 1.0, cabX: -0.2, mirarY: 0.7 }]),
    p(T.lava + 0.8, [POSES.senalar, { adelR: 1.5, abreR: 1.0, cabX: 0.12, mirarY: 0.5 }], 'rapida'),
    p(T.lava + 1.2, [POSES.senalar, { adelR: 1.5, abreR: 1.0, cabX: -0.15, mirarY: 0.7 }], 'rapida'),
    p(T.lava + 1.6, [POSES.contento, { cabX: 0.1 }], 'rapida'),
    // trucos: ve el aventador; el copo: se encoge de hombros
    p(T.n17 + 0.5, [POSES.contento, { cabY: 0.6, mirarX: 0.8 }]),
    p(T.aire + 0.6, [POSES.contento, { cabY: -0.3, mirarX: -0.5, cabX: -0.2, mirarY: 0.6 }]),
    p(T.enfriarla + 0.6, [POSES.duda, { cabY: 0.1 }]),
    p(T.enfriarla + 1.3, [PALMA]),
    p(T.enfriarla + 1.75, [PALMA, { cabZ: -0.16 }]),
    // va por el aventador mientras se descongela
    p(T.enfriarla + 2.3, [POSES.contento, { cabY: 0.3 }]),
    p(R.avienta - 0.55, [POSES.contento, { adelR: 1.1, abreR: 0.1, codoR: 0.25, manoR: 0.3, incl: 0.1, cabY: -0.4, mirarX: -0.6 }]),
    p(R.avienta - 0.3, [POSES.anticipa, { adelR: 0.9, codoR: 1.2, manoR: 1 }]),
    p(R.avienta, [AVIENTA_A], 'rapida'),
    p(R.avienta + 0.25, [AVIENTA_B], 'rapida'),
    p(R.avienta + 0.5, [AVIENTA_A], 'rapida'),
    p(R.avienta + 0.8, [POSES.contento, { adelR: 1.2, codoR: 0.6, manoR: 1, mirarX: 0.6, mirarY: 0.5, cabY: -0.3 }]),
    p(R.gota1, [POSES.sorpresa, { adelR: 1.2, codoR: 0.6, manoR: 1, abreR: 0.4, cabY: -0.3, mirarX: 0.6, mirarY: 0.6 }], 'rapida'),
    p(R.gota2 + 0.3, [POSES.sorpresa, { adelR: 1.2, codoR: 0.6, manoR: 1, abreR: 0.4, cabY: -0.4, mirarX: 0.7, mirarY: 0.3 }]),
    p(R.esconde, [ESCONDE], 'rapida'),
    p(R.reves - 0.2, [ESCONDE, { cabY: 0.1, mirarX: 0.2, cejaAng: -0.1 }]),
    p(R.reves, [AVIENTA_B], 'rapida'),
    p(R.reves + 0.25, [AVIENTA_A], 'rapida'),
    p(R.reves + 0.6, [AVIENTA_A, LLORA], 'rapida'),
    ...posesPing(),
    p(R.quita, [AVIENTA_B, LLORA, { adelR: 1.5, abreR: 0, codoR: 0.15, giro: 0 }]),
    p(R.quita + 0.5, [POSES.sorpresa, { adelR: 1.2, codoR: 0.6, manoR: 0.3, mirarX: 0.6 }]),
    p(R.quita + 1.0, [POSES.neutral, { ojos: 0.5, bocaAbre: 0.3, bocaCurva: 0.006 }]),
    p(R.huacal - 0.2, [POSES.neutral, { ojos: 0.6, cabY: -0.3, mirarX: 0.6 }]),
    p(R.huacal + 0.25, [AGACHA]),
    p(R.huacal + 0.6, [AGACHA]),
    p(R.huacal + 1.0, [RESIGNADO]),
    p(DURACION, [RESIGNADO, { cabX: 0.16 }]),
  ],
  remolino: [
    { t: 0, estado: 'normal' },
    { t: T.mm, estado: 'duda' },
    { t: T.pica, estado: 'entendio' },
    { t: T.lado, estado: 'caido' },
    { t: R.quita + 0.9, estado: 'normal' },
    { t: R.escurre, estado: 'caido' },
  ],
  parpadeos: [1.2, 4.3, 12.2, 16.8, 26.0, 35.3, 45.6, 50.9, 58.4, 66.6, 76.1, 80.4],
};

/** Altura del brinco de Tilo (se le suma al grupo que lo contiene). */
export const salto = (t: number) => {
  const a = rampa(t, 9.42, 9.6);
  const b = rampa(t, 9.75, 9.95);
  return 0.16 * facil(a, 'sale') * (1 - facil(b, 'entra'));
};

// ---------------------------------------------------------------- cámara
export const CAMARA: ClaveCam[] = [
  { t: 0, pos: [0.95, 1.0, 2.6], mira: [0.3, 0.8, -0.1], mm: 30 },
  { t: 2.8, pos: [0.92, 1.0, 2.45], mira: [0.28, 0.8, -0.1], mm: 30 },
  { t: 3.3, pos: [0.5, 0.95, 1.65], mira: [0.15, 0.9, -0.2], mm: 34, curva: 'rapida' },
  { t: 4.9, pos: [0.48, 0.95, 1.6], mira: [0.14, 0.9, -0.2], mm: 34 },
  { t: 5.5, pos: [0.38, 1.0, 2.3], mira: [0.08, 0.84, -0.1], mm: 32, curva: 'suave' },
  { t: 7.9, pos: [0.0, 1.0, 2.3], mira: [-0.04, 0.78, -0.1], mm: 32 },
  { t: 8.9, pos: [0.1, 1.08, 2.8], mira: [-0.12, 1.0, -0.5], mm: 30, curva: 'suave' },
  { t: 10.4, pos: [0.1, 1.08, 2.75], mira: [-0.12, 1.0, -0.6], mm: 30 },
  { t: 11.0, pos: [0.15, 1.1, 3.3], mira: [0.0, 0.9, -0.4], mm: 28, curva: 'suave' },
  { t: 12.2, pos: [0.15, 1.1, 3.25], mira: [0.02, 0.9, -0.4], mm: 28 },
  { t: 13.2, pos: [0.0, 1.08, 2.6], mira: [-0.05, 1.2, -0.6], mm: 30, curva: 'suave' },
  { t: 15.0, pos: [-0.05, 1.1, 2.7], mira: [-0.1, 1.0, -0.7], mm: 30 },
  { t: 16.6, pos: [-0.2, 0.98, 2.1], mira: [-0.25, 0.5, -0.75], mm: 33, curva: 'suave' },
  { t: T.rompen - 0.8, pos: [-0.2, 0.98, 2.05], mira: [-0.25, 0.5, -0.75], mm: 33 },
  { t: T.rompen + 0.3, pos: [-0.1, 1.05, 2.35], mira: [-0.05, 0.72, -0.75], mm: 31, curva: 'suave' },
  { t: T.segunda - 0.6, pos: [-0.05, 1.12, 2.55], mira: [-0.02, 0.85, -0.75], mm: 30, curva: 'suave' },
  { t: T.n9 + 0.4, pos: [-0.25, 1.05, 2.3], mira: [-0.3, 0.95, -0.5], mm: 31, curva: 'suave' },
  { t: T.n10 + 0.4, pos: [-0.35, 1.08, 2.6], mira: [-0.42, 0.95, -0.5], mm: 30, curva: 'suave' },
  { t: T.ajo + 1.2, pos: [-0.15, 1.12, 2.6], mira: [-0.15, 1.08, -0.6], mm: 30, curva: 'suave' },
  { t: T.n11 + 0.4, pos: [-0.15, 1.12, 2.6], mira: [-0.15, 1.08, -0.6], mm: 30 },
  { t: T.n11 + 1.4, pos: [-0.12, 1.15, 2.8], mira: [-0.16, 1.05, -0.8], mm: 30, curva: 'suave' },
  { t: T.n12 + 0.2, pos: [-0.12, 1.15, 2.8], mira: [-0.16, 1.05, -0.8], mm: 30 },
  { t: T.n12 + 1.0, pos: [-0.25, 1.18, 2.8], mira: [-0.3, 1.1, -0.8], mm: 30, curva: 'suave' },
  { t: T.n13 + 0.2, pos: [-0.25, 1.18, 2.8], mira: [-0.3, 1.1, -0.8], mm: 30 },
  { t: T.n13 + 1.1, pos: [-0.22, 0.85, 2.05], mira: [-0.2, 0.55, -0.6], mm: 33, curva: 'suave' },
  { t: T.n14 + 0.2, pos: [-0.22, 0.85, 2.05], mira: [-0.2, 0.55, -0.6], mm: 33 },
  { t: T.n14 + 1.2, pos: [-0.2, 1.15, 2.85], mira: [-0.22, 1.12, -0.9], mm: 30, curva: 'suave' },
  { t: T.n15 + 0.6, pos: [-0.2, 1.15, 2.85], mira: [-0.22, 1.12, -0.9], mm: 30 },
  { t: T.n16 + 0.6, pos: [-0.1, 1.05, 1.95], mira: [-0.1, 1.2, -0.6], mm: 31, curva: 'suave' },
  { t: T.n17, pos: [-0.1, 1.05, 1.95], mira: [-0.1, 1.2, -0.6], mm: 31 },
  { t: T.n17 + 0.9, pos: [-0.05, 1.12, 2.6], mira: [-0.1, 1.1, -0.6], mm: 30, curva: 'suave' },
  { t: T.enfriarla + 1.7, pos: [-0.05, 1.12, 2.6], mira: [-0.1, 1.1, -0.6], mm: 30 },
  { t: R.avienta - 0.2, pos: [0.72, 1.05, 2.75], mira: [0.36, 0.95, 0.1], mm: 31, curva: 'suave' },
  { t: R.huacal - 0.1, pos: [0.72, 1.05, 2.7], mira: [0.36, 0.95, 0.1], mm: 31 },
  { t: R.huacal + 0.7, pos: [0.42, 1.1, 2.8], mira: [0.18, 0.86, -0.05], mm: 29, curva: 'suave' },
  { t: DURACION, pos: [0.4, 1.08, 2.7], mira: [0.16, 0.86, -0.05], mm: 29 },
];
