// Lo que hace Tilo, la cámara y dónde está cada cosa de la explicación en `luna`. Todo función del tiempo.
import { clamp, mezcla, pistaNum, rad, rampa, type Clave, type V3 } from '../../_base/motor/curvas';
import type { ClaveCam } from '../../_base/motor/camara';
import { raizEn, type Actuacion, type ClaveCamino, type ClavePose } from '../../_base/tilo/actuacion';
import { POSES, type Parcial } from '../../_base/tilo/poses';
import { ATERRIZA, CRECE, REGRESA, SUBE3, T } from './tiempos';
import { POSTE } from './patio';

// ---------------------------------------------------------------- la explicación (Tierra de 66 cm junto a Tilo)
export const R_GLOBO = 0.33;
/** centro del globo en la explicación */
export const G: V3 = [-0.5, 0.22, -0.2];
/** donde está parado Tilo junto al globo */
export const P_T = { x: -0.02, z: 0.06 };
/** la Luna al final de la fila de 30 Tierras (a escala: 30.1 diámetros) */
export const R_LUNA = 0.09;
export const LUNA_FILA: V3 = [G[0], 0.42, G[2] - 30.1 * 2 * R_GLOBO];
/** donde está parado Tilo en la montaña: a la derecha del globo y un poco atrás, de 3/4 a la cámara */
export const P_M = { x: 0.06, z: -0.42 };
/** dirección de la montaña: en el plano de frente a la cámara, 50° hacia la derecha (hacia Tilo) */
export const N_MONTE: V3 = [Math.sin(rad(50)), Math.cos(rad(50)), 0];
export const ALTO_MONTE = 0.15;
export const R_PELOTITA = 0.022;
/** centro de la pelotita en la punta de la montaña */
export const PICO: V3 = [0, 1, 2].map((e) => G[e] + N_MONTE[e] * (R_GLOBO + ALTO_MONTE + R_PELOTITA)) as V3;
/** tangente "de lado" (arriba y a la izquierda, por encima del globo) */
export const TAN_MONTE: V3 = (() => {
  const v: V3 = [-N_MONTE[1], N_MONTE[0], 0];
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
})();
const yawHacia = (dx: number, dz: number) => (Math.atan2(dx, dz) * 180) / Math.PI;
/** yaw de Tilo mirando a la montaña (≈ −44°, de 3/4 a la cámara) */
export const YAW_MONTE = yawHacia(PICO[0] - P_M.x, PICO[2] - P_M.z);

/** radio de la órbita grande (no va a escala) y su crecida en N12 */
export const R_ANILLO = 0.92;
export const R_ANILLO2 = 1.02;
export const radioAnillo = (t: number) => mezcla(R_ANILLO, R_ANILLO2, rampa(t, T.centimetros - 1.0, T.centimetros + 0.2));
/** ángulo de la Luna en la órbita grande (grados; 0 = +x, 90 = +z) */
export const ALFA_ALTO = 60;
const ALFA: Clave<number>[] = [
  { t: T.n9 + 1.0, v: -90 },
  { t: T.n10 - 0.4, v: ALFA_ALTO + 360, curva: 'suave' },
  { t: T.n11 + 0.1, v: ALFA_ALTO + 360 },
  { t: T.noches - 0.15, v: ALFA_ALTO + 720, curva: 'lineal' },
  { t: T.descongela, v: ALFA_ALTO + 720 + 130, curva: 'lineal' },
];
export const alfaLuna = (t: number) => pistaNum(ALFA, t);
export const lunaEnAnillo = (t: number): V3 => {
  const a = rad(alfaLuna(t));
  const r = radioAnillo(t);
  return [G[0] + r * Math.cos(a), G[1], G[2] + r * Math.sin(a)];
};

// ---------------------------------------------------------------- remate: la pelota amarilla en el poste
/** lado del poste donde se para Tilo para el remate */
export const TP = { x: POSTE[0] + 0.5, z: POSTE[2] };

// ---------------------------------------------------------------- poses propias
const P = POSES;
const dudaCara: Parcial = { cabZ: 0.14, mirarX: 0.4, mirarY: 0.5, cejaAsim: 0.022, cejaAng: 0.12, bocaCurva: -0.004, bocaAncho: 0.05, bocaChueca: 0.8 };
const sostiene: Parcial = { adelL: 1.15, abreL: -0.12, codoL: 0.75, tuerceL: 0.35, adelR: 1.15, abreR: -0.12, codoR: 0.75, tuerceR: 0.35, manoL: 0.25, manoR: 0.25 };
const lanza: Parcial = { adelL: 1.95, abreL: 0.08, codoL: 0.15, adelR: 1.95, abreR: 0.08, codoR: 0.15, manoL: 0, manoR: 0, cabX: -0.4, mirarY: 0.9, incl: -0.06, cadY: 0.012, bocaCurva: 0.02, bocaAbre: 0.3 };
const espera: Parcial = { adelL: 1.55, abreL: 0.15, codoL: 0.55, adelR: 1.55, abreR: 0.15, codoR: 0.55, manoL: 0.05, manoR: 0.05, cabX: -0.42, mirarY: 0.95, bocaCurva: 0.022 };
const anticipa: Parcial = { ...sostiene, cadY: -0.06, incl: 0.1, cabX: 0.05 };
const miraArriba: Parcial = { cabX: -0.42, mirarY: 0.85 };
const brazosAbajo: Parcial = { adelL: 0.08, abreL: 0.28, codoL: 0.25, adelR: 0.08, abreR: 0.28, codoR: 0.25 };
const hombros: Parcial = { adelL: 0.35, abreL: 0.75, codoL: 1.3, adelR: 0.35, abreR: 0.75, codoR: 1.3, manoL: 0, manoR: 0, cejaAng: 0.22, cejaAlto: 0.02, bocaChueca: 0.6, bocaCurva: -0.006, cabZ: 0.1 };
const equilibrio: Parcial = { adelL: 0.6, abreL: 1.15, codoL: 0.3, adelR: 0.6, abreR: 1.15, codoR: 0.3, manoL: 0, manoR: 0 };
const miraAbajo: Parcial = { cabX: 0.32, mirarY: -0.75 };
const manosVer: Parcial = { adelL: 1.05, abreL: 0.12, codoL: 0.95, tuerceL: 0.6, adelR: 1.05, abreR: 0.12, codoR: 0.95, tuerceR: 0.6, manoL: 0.1, manoR: 0.1, cabX: 0.3, mirarY: -0.55 };
const cuerdaAtras: Parcial = { adelL: 1.25, abreL: -0.05, codoL: 0.35, adelR: 1.25, abreR: -0.05, codoR: 0.35, manoL: 1, manoR: 1, incl: -0.22, cadY: -0.05, cejaAng: -0.2, bocaAncho: 0.06, bocaCurva: -0.01, ojos: 0.75 };
const cuerdaAdelante: Parcial = { ...cuerdaAtras, incl: 0.25, adelL: 1.5, adelR: 1.5, codoL: 0.1, codoR: 0.1 };
const toca: Parcial = { adelL: 0.35, abreL: 1.0, codoL: 0.15, senalaL: 1, manoL: 1 };
const puno: Parcial = { adelR: 1.45, abreR: -0.05, codoR: 0.4, manoR: 1 };
const nudillos: Parcial = { adelR: 1.0, abreR: 0.1, codoR: 0.55, tuerceR: 0.9, manoR: 0.85, cabX: 0.3, mirarY: -0.5, mirarX: -0.3 };
const sopla: Parcial = { ...nudillos, bocaAbre: 0.35, bocaAncho: 0.028, bocaCurva: 0, ojos: 0.7 };
const senalaMonte: Parcial = { adelR: 1.75, abreR: -0.05, codoR: 0.15, senalaR: 1, manoR: 1, incl: 0.25, cadY: -0.02 };
const dedoListo: Parcial = { adelR: 1.8, abreR: 0.05, codoR: 0.55, senalaR: 1, manoR: 1, incl: 0.32, cadY: -0.03, cabX: 0.15, mirarY: -0.3, ojos: 0.85 };
const papirotazo: Parcial = { adelR: 1.7, abreR: -0.25, codoR: 0.05, senalaR: 1, manoR: 1, incl: 0.34, cadY: -0.03, cabX: 0.12, mirarY: -0.2 };
const truena: Parcial = { adelL: 1.2, abreL: -0.32, codoL: 1.0, adelR: 1.2, abreR: -0.32, codoR: 1.0, manoL: 1, manoR: 1, cejaAng: -0.25, bocaCurva: 0.016, bocaChueca: -0.5, ojos: 0.75 };
const narizMonte: Parcial = { incl: 0.42, cadY: -0.1, cabX: 0.22, mirarY: -0.2, adelL: -0.35, abreL: 0.35, codoL: 0.6, adelR: -0.35, abreR: 0.35, codoR: 0.6, manoL: 0.6, manoR: 0.6, ojos: 0.9 };
const entendio: Parcial = { ...P.entendio };
const senalaArriba: Parcial = { adelR: 2.35, abreR: 0.35, codoR: 0.1, senalaR: 1, manoR: 1, cabX: -0.25, mirarY: 0.6, bocaCurva: 0.022, bocaAbre: 0.3 };
const pellizco: Parcial = { adelR: 1.25, abreR: -0.15, codoR: 1.0, tuerceR: 0.5, manoR: 0.62, senalaR: 0, cabX: 0.22, mirarY: -0.35, mirarX: 0.2, ojos: 0.8, cejaAsim: 0.02 };
const unas: Parcial = { adelR: 0.95, abreR: -0.05, codoR: 1.25, tuerceR: 1.2, manoR: 0.85, cabX: 0.3, mirarY: -0.5, mirarX: 0.25 };
/** confiado, con los brazos abajo (cruzados, las manos cortas de Tilo le quedaban en la barbilla) */
const brazosCruzados: Parcial = { adelL: 0.08, abreL: 0.35, codoL: 0.3, adelR: 0.08, abreR: 0.35, codoR: 0.3, manoL: 0.3, manoR: 0.3, incl: -0.1, ojos: 0.72, bocaCurva: 0.022, bocaChueca: 0.6, cejaAlto: 0.01, cabX: -0.08 };
const agachado: Parcial = { cadY: -0.3, incl: 0.38, cabX: -0.15, mirarY: 0.4, adelL: 0.2, abreL: 0.4, codoL: 0.9, adelR: 0.2, abreR: 0.4, codoR: 0.9, manoL: 1, manoR: 1, ojos: 0.6, bocaAbre: 0.5, bocaAncho: 0.05 };
const triunfal: Parcial = { incl: -0.12, cabX: -0.1, adelL: -0.2, abreL: 0.5, codoL: 1.4, adelR: -0.2, abreR: 0.5, codoR: 1.4, manoL: 0.9, manoR: 0.9, ojos: 0.7, bocaCurva: 0.026, bocaAncho: 0.09, cejaAlto: 0.015 };
const sacude: Parcial = { adelL: 1.0, abreL: -0.2, codoL: 0.8, adelR: 1.0, abreR: -0.2, codoR: 0.8, manoL: 0, manoR: 0, cabX: 0.15, mirarY: -0.3 };
/** sentado en el cemento (el video baja a Tilo con el grupo) */
export const BAJA_SENTADO = 0.2;
const sentado: Parcial = { piernaL: 1.5, piernaR: 1.45, rodillaL: 0.3, rodillaR: 0.45, abrePiernas: 0.18, incl: -0.05, adelL: 0.25, abreL: 0.55, codoL: 0.3, adelR: 0.25, abreR: 0.55, codoR: 0.3, manoL: 0.2, manoR: 0.2 };
const aturdido: Parcial = { ...sentado, ojos: 0.55, pupila: 0.85, bocaCurva: 0.014, bocaChueca: 0.9, bocaAncho: 0.075, bocaAbre: 0.15, cejaAng: 0.18, cejaAsim: -0.015, mirarX: 0.2, mirarY: 0.15 };

// ---------------------------------------------------------------- el camino
/** el yaw equivalente a `y` más cercano a `prev` */
const cerca = (y: number, prev: number) => y + 360 * Math.round((prev - y) / 360);
const yawA = (p: V3, prev: number) => cerca(yawHacia(p[0] - P_T.x, p[2] - P_T.z), prev);

/** Tilo sigue con el cuerpo a la Luna (claves cada 0.2 s) */
const siguiendoLuna = (t0: number, t1: number, yawPrev: number, deFrente?: number): ClaveCamino[] => {
  const out: ClaveCamino[] = [];
  let prev = yawPrev;
  for (let t = t0; t <= t1 + 1e-6; t += 0.2) {
    if (deFrente === undefined) prev = yawA(lunaEnAnillo(t), prev);
    else {
      // voltea hacia la Luna cuando pasa por los lados y regresa de frente cuando pasa por detrás
      const p = lunaEnAnillo(t);
      const d = rad(yawHacia(p[0] - P_T.x, p[2] - P_T.z) - deFrente);
      prev = cerca(deFrente + 55 * Math.sin(d), prev);
    }
    out.push({ t, x: P_T.x, z: P_T.z, yaw: prev, curva: 'lineal' });
  }
  return out;
};

const s = T;
const L3 = s.alto - SUBE3;
const fila0 = 540; // de frente a la fila (−z)
const yMonte = cerca(YAW_MONTE, fila0 + 180);
const camino: ClaveCamino[] = [
  { t: 0, x: 0, z: 0, yaw: 6 },
  { t: s.mira, x: 0, z: 0, yaw: 6 },
  { t: s.mira + 0.5, x: 0, z: 0, yaw: 180, curva: 'suave' },
  { t: s.alto - 1.2, x: 0, z: 0, yaw: 180 },
  { t: s.alto - 0.6, x: 0, z: 0, yaw: 150, curva: 'suave' },
  { t: CRECE[0] + 0.5, x: 0, z: 0, yaw: 150 },
  { t: CRECE[1] - 0.2, x: 0, z: 0, yaw: 398, curva: 'suave' },
  // N4: voltea a la Luna lejana y jala la cuerda
  { t: s.gravedad - 0.3, x: 0, z: 0, yaw: 398 },
  { t: s.gravedad + 0.3, x: 0, z: 0, yaw: fila0, curva: 'suave' },
  // N5: trota a lo largo de la fila hasta la Luna
  { t: s.n5 + 0.3, x: 0, z: 0, yaw: fila0 },
  { t: s.n5 + 0.9, x: -0.05, z: -1.0, yaw: fila0, curva: 'entra' },
  { t: s.fila - 0.7, x: -0.08, z: LUNA_FILA[2] + 0.6, yaw: fila0, curva: 'lineal' },
  { t: s.fila - 0.1, x: -0.14, z: LUNA_FILA[2], yaw: fila0 + 90, curva: 'sale' },
  // N6: voltea, se encoge de hombros y regresa corriendo
  { t: s.n6 - 0.15, x: -0.14, z: LUNA_FILA[2], yaw: fila0 + 90 },
  // se encoge de hombros de cara a la cámara (que va adelante de él)
  { t: s.n6 + 0.15, x: -0.14, z: LUNA_FILA[2], yaw: fila0 - 49, curva: 'suave' },
  { t: s.n6 + 0.35, x: -0.14, z: LUNA_FILA[2], yaw: fila0 - 49 },
  { t: s.n6 + 0.6, x: -0.1, z: LUNA_FILA[2] + 1.2, yaw: fila0 + 180, curva: 'entra' },
  { t: s.esto - 1.7, x: 0.0, z: -0.7, yaw: fila0 + 180, curva: 'lineal' },
  { t: s.esto - 1.1, x: P_M.x, z: P_M.z, yaw: yMonte, curva: 'sale' },
  // N7–N8: papirotazos; se agacha a ver; el susto
  { t: s.vuelve + 0.05, x: P_M.x, z: P_M.z, yaw: yMonte },
  { t: s.vuelve + 0.35, x: P_M.x + 0.08, z: P_M.z - 0.02, yaw: yMonte + 15, curva: 'rapida' },
  { t: s.n9 + 0.1, x: P_M.x + 0.08, z: P_M.z - 0.02, yaw: yMonte + 15 },
  { t: s.n9 + 0.8, x: P_T.x, z: P_T.z, yaw: yMonte, curva: 'suave' },
  // N9: voltea a ver llegar la Luna y la sigue
  { t: s.n9 + 1.0, x: P_T.x, z: P_T.z, yaw: yawA(lunaEnAnillo(s.n9 + 1.2), yMonte), curva: 'suave' },
];
const sigue1 = siguiendoLuna(s.n9 + 1.2, s.atina - 0.4, camino[camino.length - 1].yaw, 23);
camino.push(...sigue1);
// respuesta: de frente a la cámara
const yCam = cerca(21, sigue1[sigue1.length - 1].yaw);
camino.push({ t: s.atina + 0.2, x: P_T.x, z: P_T.z, yaw: yCam, curva: 'suave' }, { t: s.n10, x: P_T.x, z: P_T.z, yaw: yCam });
// N10: voltea a la Luna detenida (adelante, +z)
const yAlto = yawA(lunaEnAnillo(s.n10 + 1), yCam);
camino.push({ t: s.n10 + 0.6, x: P_T.x, z: P_T.z, yaw: yAlto, curva: 'suave' }, { t: s.n11, x: P_T.x, z: P_T.z, yaw: yAlto });
// N11: gira sobre sus talones siguiendo la vuelta completa
const giro = siguiendoLuna(s.n11 + 0.2, s.noches + 0.2, yAlto);
camino.push(...giro);
// N12: de frente a la cámara; luego de espaldas a la casa para cachar la pelota
const yC = cerca(20, giro[giro.length - 1].yaw);
const yBarda = cerca(150, yC);
const yPoste = cerca(270, yBarda);
camino.push(
  { t: s.n12 + 0.3, x: P_T.x, z: P_T.z, yaw: yC, curva: 'suave' },
  { t: s.descongela - 0.6, x: P_T.x, z: P_T.z, yaw: yC },
  { t: s.descongela, x: 0, z: 0, yaw: yBarda, curva: 'suave' },
  { t: s.cae + 0.45, x: 0, z: 0, yaw: yBarda },
  // va al poste y se para de lado (mirando a −x)
  { t: s.empujon - 0.2, x: TP.x, z: TP.z, yaw: yPoste, curva: 'suave' },
  { t: s.sacude + 0.1, x: TP.x, z: TP.z, yaw: yPoste },
  // de frente a la cámara, de espaldas al poste
  { t: s.sacude + 0.5, x: TP.x, z: TP.z, yaw: cerca(-28, yPoste), curva: 'suave' },
);

// ---------------------------------------------------------------- las poses
const ag = (t: number): ClavePose[] => [
  { t: t - 0.2, pose: [brazosCruzados] },
  { t: t - 0.08, pose: [agachado], curva: 'rapida' },
  { t: t + 0.12, pose: [agachado] },
  { t: t + 0.3, pose: [brazosCruzados, { cadY: -0.02 }], curva: 'suave' },
];
const nubeFlick = (t: number, fuerza: number): ClavePose[] => [
  { t: t - 0.6, pose: [dedoListo] },
  { t: t - 0.12, pose: [dedoListo, { codoR: 0.75, abreR: 0.15 }], curva: 'suave' },
  { t: t, pose: [papirotazo, { bocaAbre: 0.2 * fuerza }], curva: 'rapida' },
  { t: t + 0.5, pose: [papirotazo, { cabX: -0.1, mirarY: 0.5, mirarX: 0.6, bocaAbre: 0.4 }], curva: 'suave' },
];

const poses: ClavePose[] = ([
  { t: 0, pose: [sostiene, P.contento] },
  { t: s.n1 - 0.18, pose: [anticipa, P.contento] },
  { t: s.n1 + 0.05, pose: [lanza], curva: 'rapida' },
  { t: s.n1 + 0.4, pose: [espera] },
  { t: s.atrapa1 - 0.12, pose: [espera, { adelL: 1.75, adelR: 1.75 }] },
  { t: s.atrapa1 + 0.1, pose: [sostiene, P.contento, { cadY: -0.035 }], curva: 'rapida' },
  { t: s.lanza2 - 0.2, pose: [anticipa, P.contento] },
  { t: s.lanza2 + 0.05, pose: [lanza], curva: 'rapida' },
  { t: s.lanza2 + 0.4, pose: [espera] },
  { t: s.atrapa2 - 0.12, pose: [espera, { adelL: 1.75, adelR: 1.75 }] },
  { t: s.atrapa2 + 0.1, pose: [sostiene, P.contento, { cadY: -0.035 }], curva: 'rapida' },
  // ve la Luna
  { t: s.mira, pose: [sostiene, miraArriba, { cejaAlto: 0.01 }] },
  { t: s.mira + 0.4, pose: [brazosAbajo, { adelR: 0.35, codoR: 0.5, manoR: 0.4 }, miraArriba, { cejaAlto: 0.03, ojos: 1.12, bocaAbre: 0.25, bocaAncho: 0.045 }] },
  { t: s.duda, pose: [brazosAbajo, { adelR: 0.35, codoR: 0.5, manoR: 0.4 }, dudaCara, miraArriba] },
  // N2: tapa la Luna con la pelota, cierra un ojo
  { t: s.n2 + 0.2, pose: [brazosAbajo, dudaCara, miraArriba] },
  { t: s.n2 + 0.8, pose: [brazosAbajo, { adelR: 2.25, abreR: -0.05, codoR: 0.08, manoR: 0.45 }, miraArriba, { ojos: 0.5, cejaAsim: 0.03, bocaChueca: 0.8, bocaCurva: 0.004, incl: -0.05 }] },
  { t: s.colgada - 0.1, pose: [brazosAbajo, { adelR: 2.3, abreR: -0.05, codoR: 0.05, manoR: 0.45 }, miraArriba, { ojos: 0.45, cejaAsim: 0.03, bocaChueca: 0.9, incl: -0.06 }] },
  { t: s.colgada + 0.08, pose: [brazosAbajo, { adelR: 2.3, abreR: 0.05, codoR: 0.05, manoR: 0 }, miraArriba, { ojos: 1.1, cejaAlto: 0.02 }], curva: 'rapida' },
  { t: s.colgada + 0.45, pose: [brazosAbajo, miraAbajo, { ojos: 1.05 }] },
  { t: s.colgada + 0.85, pose: [brazosAbajo, miraArriba, dudaCara] },
  // ¿quién la sostiene? busca un hilo arriba
  { t: s.quien - 0.1, pose: [brazosAbajo, { adelR: 2.3, abreR: 0.65, codoR: 0.35, manoR: 0.2 }, miraArriba, dudaCara] },
  { t: s.quien + 0.25, pose: [brazosAbajo, { adelR: 2.4, abreR: 1.0, codoR: 0.25, manoR: 0.4 }, miraArriba, dudaCara, { cabZ: -0.05 }] },
  { t: s.quien + 0.55, pose: [brazosAbajo, { adelR: 2.3, abreR: 0.55, codoR: 0.45, manoR: 0.2 }, miraArriba, dudaCara] },
  { t: s.quien + 0.85, pose: [brazosAbajo, { adelR: 2.45, abreR: 1.05, codoR: 0.2, manoR: 0.5 }, miraArriba, dudaCara, { cabZ: -0.05 }] },
  { t: s.eh - 0.2, pose: [brazosAbajo, { adelR: 2.3, abreR: 0.6, codoR: 0.4 }, miraArriba, dudaCara] },
  { t: s.eh + 0.05, pose: [hombros], curva: 'rapida' },
  // recoge la pelota y la avienta con todo
  { t: L3 - 0.6, pose: [{ cadY: -0.24, incl: 0.5, adelR: 1.0, abreR: 0.05, codoR: 0.15, manoR: 0.4, adelL: 0.4, codoL: 0.4 }, miraAbajo], curva: 'suave' },
  { t: L3 - 0.4, pose: [{ cadY: -0.24, incl: 0.5, adelR: 1.0, abreR: 0.05, codoR: 0.15, manoR: 0.6, adelL: 0.4, codoL: 0.4 }, miraAbajo] },
  { t: L3 - 0.16, pose: [anticipa, { cadY: -0.08 }], curva: 'suave' },
  { t: L3 + 0.05, pose: [lanza, { adelL: 2.1, adelR: 2.1 }], curva: 'rapida' },
  { t: s.alto - 0.1, pose: [espera, { bocaAbre: 0.4 }] },
  { t: s.alto + 0.15, pose: [espera, P.sorpresa, miraArriba, { adelL: 1.3, adelR: 1.3 }], curva: 'rapida' },
  { t: s.alto + 1.2, pose: [espera, P.sorpresa, miraArriba, { adelL: 1.2, adelR: 1.25, bocaAbre: 0.8, mirarX: 0.25 }] },
  { t: s.chiquito - 0.2, pose: [espera, P.sorpresa, miraArriba, { adelL: 1.1, adelR: 1.1, bocaAbre: 0.9, mirarX: -0.15 }] },
  // crece: el mundo se encoge bajo sus tenis
  { t: s.chiquito + 0.5, pose: [equilibrio, P.sorpresa, miraAbajo] },
  { t: s.chiquito + 1.6, pose: [equilibrio, P.sorpresa, miraAbajo, { ladeo: 0.08, bocaAbre: 1 }] },
  { t: s.chiquito + 2.6, pose: [equilibrio, P.sorpresa, miraAbajo, { ladeo: -0.08, bocaAbre: 1, cejaAlto: 0.035 }] },
  { t: CRECE[1], pose: [equilibrio, P.sorpresa, miraAbajo, { ladeo: 0.05 }] },
  { t: ATERRIZA - 0.05, pose: [equilibrio, { cadY: -0.09, incl: 0.12, ojos: 0.8 }], curva: 'rapida' },
  { t: ATERRIZA + 0.2, pose: [equilibrio, { ladeo: 0.12, ojos: 1.1 }] },
  { t: ATERRIZA + 0.45, pose: [equilibrio, { ladeo: -0.09 }] },
  { t: s.n4 + 0.1, pose: [manosVer, { ojos: 1.15, bocaAbre: 0.35, bocaAncho: 0.05 }] },
  { t: s.n4 + 1.2, pose: [manosVer, { ojos: 1.1, bocaAbre: 0.2, cabZ: 0.1, tuerceL: 0.3, tuerceR: 0.9 }] },
  { t: s.gravedad - 0.4, pose: [brazosAbajo, dudaCara] },
  { t: s.gravedad + 0.3, pose: [senalaArriba, { adelR: 1.9, cabX: -0.1, mirarY: 0.2 }] },
  { t: s.siHay - 0.1, pose: [senalaArriba, { adelR: 1.9, cabX: -0.1, mirarY: 0.2 }] },
  { t: s.siHay + 0.25, pose: [brazosAbajo, P.contento, { cabX: 0.1 }], curva: 'rapida' },
  { t: s.siHay + 0.55, pose: [brazosAbajo, P.contento, { cabX: -0.06 }] },
  { t: s.jala - 0.3, pose: [cuerdaAtras] },
  { t: s.jala + 0.3, pose: [cuerdaAdelante] },
  { t: s.jala + 0.8, pose: [cuerdaAtras] },
  { t: s.jala + 1.3, pose: [cuerdaAdelante] },
  { t: s.jala + 1.8, pose: [cuerdaAtras, { cejaAng: 0.1 }] },
  { t: s.n5, pose: [brazosAbajo, P.contento] },
  // trota contando Tierras con el dedo
  { t: s.n5 + 0.9, pose: [toca, P.contento, { cabY: 0.35, mirarX: 0.6 }] },
  { t: s.kilometros, pose: [toca, P.contento, { cabY: 0.3, mirarX: 0.5, bocaAbre: 0.3 }] },
  { t: s.fila - 0.5, pose: [toca, { cabY: 0.1 }] },
  { t: s.fila - 0.1, pose: [puno, { cabY: 0 }] },
  { t: s.toc1 - 0.15, pose: [puno, { codoR: 0.6 }] },
  { t: s.toc1, pose: [puno, { codoR: 0.05 }], curva: 'rapida' },
  { t: s.toc2 - 0.15, pose: [puno, { codoR: 0.6 }] },
  { t: s.toc2, pose: [puno, { codoR: 0.05 }], curva: 'rapida' },
  { t: s.sopla - 0.1, pose: [nudillos] },
  { t: s.sopla + 0.1, pose: [sopla] },
  { t: s.n6 - 0.2, pose: [nudillos, { bocaAbre: 0 }] },
  { t: s.n6 + 0.25, pose: [brazosAbajo, P.contento, { incl: 0.25 }] },
  { t: s.esto - 0.3, pose: [brazosAbajo, { incl: 0.05 }] },
  { t: s.esto + 0.2, pose: [brazosAbajo, P.sorpresa, { adelL: 0.4, adelR: 0.4, cabX: 0.05, mirarY: 0.1 }] },
  { t: s.n7 + 0.4, pose: [senalaMonte, P.contento] },
  { t: s.n7 + 1.4, pose: [senalaMonte, P.contento, { cabY: 0.3, mirarX: 0.6 }] },
  ...nubeFlick(s.despacito, 0.5),
  { t: s.fuerte - 1.0, pose: [brazosAbajo, P.contento, { cabY: 0.25, mirarX: 0.5 }] },
  ...nubeFlick(s.fuerte, 1),
  { t: s.n8 - 0.35, pose: [brazosAbajo, P.contento] },
  { t: s.n8 - 0.05, pose: [truena] },
  { t: s.n8 + 0.1, pose: [truena, { abreL: -0.2, abreR: -0.2, codoL: 1.2, codoR: 1.2 }] },
  { t: s.n8 + 0.22, pose: [truena] },
  ...nubeFlick(s.ocho, 1.5),
  { t: s.ocho + 1.4, pose: [brazosAbajo, { cabX: 0.1, mirarY: -0.4, mirarX: 0.5 }] },
  { t: s.ocho + 2.4, pose: [narizMonte] },
  { t: s.ocho + 3.4, pose: [narizMonte, { mirarX: -0.4, cabZ: 0.08 }] },
  { t: s.ocho + 3.9, pose: [narizMonte, { mirarX: 0.3, bocaChueca: 0.7, cabZ: -0.05 }] },
  { t: s.vuelve - 0.1, pose: [narizMonte, { mirarX: 0, cejaAng: 0.15 }] },
  { t: s.vuelve + 0.12, pose: [P.sorpresa, { incl: -0.25, cadY: 0.02 }], curva: 'rapida' },
  { t: s.vuelve + 0.8, pose: [brazosAbajo, P.sorpresa, { bocaAbre: 0.5, ojos: 1.15 }] },
  { t: s.n9 + 0.6, pose: [brazosAbajo, { ojos: 1.05, cabX: -0.05 }] },
  { t: s.n9 + 1.4, pose: [brazosAbajo, P.contento, { cabX: 0.12, mirarY: -0.3 }] },
  { t: s.cayendo, pose: [senalaMonte, { incl: 0.05, adelR: 1.3 }, P.contento] },
  { t: s.deLado, pose: [brazosAbajo, { adelR: 1.2, abreR: 0.9, codoR: 0.2, senalaR: 1, manoR: 1 }, dudaCara] },
  { t: s.atina - 0.2, pose: [brazosAbajo, dudaCara] },
  { t: s.atina + 0.15, pose: [entendio], curva: 'rapida' },
  { t: s.atina + 0.9, pose: [senalaArriba] },
  { t: s.atina + 1.7, pose: [senalaArriba, { adelR: 1.4, abreR: 0.4, cabX: 0.15, mirarY: -0.3 }] },
  { t: s.n10 + 0.4, pose: [brazosAbajo, P.contento, { cabX: 0.15, mirarY: -0.3 }] },
  { t: s.kmSeg, pose: [senalaMonte, { incl: 0.05, adelR: 1.2 }, P.contento] },
  { t: s.kmSeg + 1.4, pose: [brazosAbajo, P.contento, { cabX: 0.05 }] },
  { t: s.milimetro - 0.8, pose: [pellizco] },
  { t: s.milimetro + 0.6, pose: [pellizco, { manoR: 0.68, ojos: 0.7 }] },
  { t: s.milimetro + 1.8, pose: [pellizco, { manoR: 0.66, mirarX: -0.2, cejaAsim: -0.02 }] },
  { t: s.n11 - 0.2, pose: [brazosAbajo, P.contento] },
  { t: s.n11 + 0.4, pose: [equilibrio, P.contento, { adelL: 0.4, adelR: 0.4, bocaAbre: 0.3 }] },
  { t: s.noches, pose: [equilibrio, { adelL: 0.4, adelR: 0.4, ojos: 0.6, bocaChueca: 0.8, ladeo: 0.1 }] },
  { t: s.noches + 0.5, pose: [brazosAbajo, { ojos: 0.55, bocaChueca: -0.8, ladeo: -0.12, cabZ: 0.15 }] },
  { t: s.noches + 1.0, pose: [brazosAbajo, { ojos: 0.6, bocaChueca: 0.8, ladeo: 0.08, cabZ: -0.1 }] },
  { t: s.n12 + 0.2, pose: [brazosAbajo, { ojos: 0.9, ladeo: 0 }] },
  { t: s.n12 + 1.0, pose: [unas] },
  { t: s.centimetros - 0.5, pose: [unas, { cabX: 0.05, cabY: 0.5, mirarX: 0.8, mirarY: -0.2 }] },
  { t: s.centimetros + 0.8, pose: [unas, { cabY: 0.4, mirarX: 0.7, ojos: 1.1 }] },
  { t: s.una - 0.2, pose: [unas, { manoR: 0.9 }] },
  { t: s.una + 0.6, pose: [unas, { cabY: 0.4, mirarX: 0.7, cejaAlto: 0.02, bocaAbre: 0.3 }] },
  { t: s.descongela, pose: [brazosAbajo, P.contento, miraArriba] },
  { t: s.cae - 0.35, pose: [espera] },
  { t: s.cae + 0.06, pose: [sostiene, P.contento, { cadY: -0.04 }], curva: 'rapida' },
  // remate: el poste
  { t: s.cae + 0.2, pose: [sostiene, P.contento, { cabX: 0.2, mirarY: -0.4 }] },
  { t: s.cae + 0.4, pose: [sostiene, P.contento, { cabY: 0.55, mirarX: 0.8 }] },
  { t: s.cae + 0.55, pose: [brazosAbajo, P.contento, { cabY: 0.3, ojos: 0.7, bocaChueca: 0.6 }] },
  { t: s.empujon - 0.15, pose: [brazosAbajo, { adelR: 1.0, abreR: 0.4, codoR: 0.9, manoR: 0, ojos: 0.7, bocaCurva: 0.02, bocaChueca: 0.6 }] },
  { t: s.empujon + 0.05, pose: [brazosAbajo, { adelR: 1.35, abreR: -0.35, codoR: 0.15, manoR: 0, ojos: 0.7, bocaCurva: 0.022 }], curva: 'rapida' },
  { t: s.empujon + 0.45, pose: [brazosCruzados] },
  { t: s.empujon + 0.75, pose: [brazosCruzados, { cabX: -0.12, bocaAbre: 0.3 }] },
  ...ag(s.agacha1),
  ...ag(s.agacha2),
  ...ag(s.agacha3),
  { t: s.toc + 0.15, pose: [brazosAbajo, { ojos: 1.0 }] },
  { t: s.sacude - 0.1, pose: [sacude] },
  { t: s.sacude + 0.12, pose: [sacude, { abreL: 0.1, abreR: 0.1 }] },
  { t: s.sacude + 0.28, pose: [sacude] },
  { t: s.sacude + 0.55, pose: [triunfal] },
  { t: s.nuca - 0.05, pose: [triunfal, { cabX: -0.14 }] },
  { t: s.nuca + 0.08, pose: [triunfal, { cabX: 0.35, incl: 0.2, ojos: 0.3, bocaAbre: 0.6 }], curva: 'rapida' },
  { t: s.nuca + 0.35, pose: [aturdido, { ojos: 0.3, cabZ: 0.15 }] },
  { t: s.n13 - 0.3, pose: [aturdido, { cabZ: -0.08 }] },
  { t: s.n13 + 1.2, pose: [aturdido, { cabZ: 0.1, mirarX: -0.2 }] },
  { t: s.n13 + 2.4, pose: [aturdido, { cabZ: -0.08, mirarX: 0.25 }] },
  { t: s.fin, pose: [aturdido, { cabZ: 0.08 }] },
] as ClavePose[]).sort((a, b) => a.t - b.t);

export const TILO: Actuacion = {
  semilla: 5,
  camino,
  poses,
  remolino: [
    { t: 0, estado: 'normal' },
    { t: s.duda, estado: 'duda' },
    { t: s.alto + 0.1, estado: 'erizado' },
    { t: s.n4 + 0.6, estado: 'duda' },
    { t: s.vuelve + 0.05, estado: 'erizado' },
    { t: s.vuelve + 0.9, estado: 'duda' },
    { t: s.atina, estado: 'entendio' },
    { t: s.empujon, estado: 'triunfo' },
    { t: s.nuca + 0.12, estado: 'caido' },
  ],
  parpadeos: [s.atrapa2 + 0.3, s.colgada + 0.5, s.kilometros + 0.6],
};

/** cuánto se baja a Tilo (sentado) */
export const bajaTilo = (t: number) => BAJA_SENTADO * clamp((t - (s.nuca + 0.1)) / 0.25);

/** Tilo trota o corre: zancada larga (la de la base es para caminar) */
export const ZANCADA_CORRE = 1.5;
export const velocidadTilo = (t: number) => {
  const a = raizEn(TILO, t - 0.04);
  const b = raizEn(TILO, t + 0.04);
  return Math.hypot(b.x - a.x, b.z - a.z) / 0.08;
};

// ---------------------------------------------------------------- remate: pelota amarilla alrededor del poste
const B: Clave<number>[] = [
  { t: s.empujon, v: 0 },
  { t: s.agacha1, v: -360, curva: 'entra' },
  { t: s.agacha2, v: -720, curva: 'lineal' },
  { t: s.agacha3, v: -1080, curva: 'lineal' },
  { t: s.toc, v: -1400, curva: 'lineal' },
  { t: s.desenrolla, v: -1400 },
  { t: s.nuca, v: -1112, curva: 'entra' },
  { t: s.nuca + 0.35, v: -1150, curva: 'sale' },
  { t: s.nuca + 1.1, v: -1100, curva: 'suave' },
  { t: s.nuca + 1.9, v: -1125, curva: 'suave' },
  { t: s.nuca + 2.8, v: -1112, curva: 'suave' },
];
/** posición de la pelota amarilla (coordenadas del patio) y punto de la cuerda en el poste */
export const pelotaPoste = (t: number): { p: V3; enrollado: number; ancla: V3 } => {
  const beta = pistaNum(B, t);
  const vuelta = clamp(-beta / 1400);
  let y: number;
  let rho: number;
  let ancla = 1.55;
  if (t < s.desenrolla) {
    const L = 0.95 - 0.55 * vuelta;
    y = mezcla(0.6, 0.98 + 0.25 * vuelta ** 1.3, rampa(t, s.empujon, s.empujon + 0.7));
    rho = Math.sqrt(Math.max(0, L * L - (1.55 - y) ** 2));
  } else if (t < s.nuca) {
    const u = rampa(t, s.desenrolla, s.nuca);
    y = mezcla(1.23, 0.72, u);
    rho = mezcla(0.24, 0.59, u);
  } else {
    const u = rampa(t, s.nuca, s.nuca + 2.4);
    y = mezcla(0.72, 0.6, u) + 0.04 * Math.sin((t - s.nuca) * 6) * (1 - u);
    rho = mezcla(0.59, 0.135, u);
    ancla = mezcla(1.55, 1.6, u);
  }
  rho = Math.max(0.135, rho);
  const a = rad(beta);
  const p: V3 = [POSTE[0] + rho * Math.cos(a), y, POSTE[2] + rho * Math.sin(a)];
  return { p, enrollado: t < s.desenrolla ? vuelta : clamp(1 - (t - s.desenrolla) / (s.nuca - s.desenrolla)), ancla: [POSTE[0], ancla, POSTE[2]] };
};

// ---------------------------------------------------------------- la cámara
const C4: V3 = [0.45, 0.45, 3.3];
/** punto más alto de la pelota roja (encima de las manos) */
export const PELOTA_ALTO: V3 = [0, 2.45, -0.2];
export const CAMARA_CONGELADO = C4;
const filaZ = (t: number) => raizEn(TILO, t).z;
const sigue = (t: number, dx: number, dy: number, dz: number, mx: number, my: number, mdz: number, mm: number): ClaveCam => ({
  t,
  pos: [dx, dy, filaZ(t) + dz],
  mira: [mx, my, filaZ(t) + mdz],
  mm,
  curva: 'lineal',
});
const travelling: ClaveCam[] = [];
// adelante de Tilo y de lado, mirando hacia atrás: se le ve la cara mientras corre, con la fila detrás
const FILA_CAM = [1.7, 1.2, -1.5, -0.3, 0.65, 0.3, 30] as const;
for (let t = s.n5 + 0.6; t <= s.fila - 0.2; t += 0.3) travelling.push(sigue(t, ...FILA_CAM));
travelling[0].curva = 'paso';
const regreso: ClaveCam[] = [];
for (let t = s.n6 + 1.2; t <= s.esto - 0.9; t += 0.3) regreso.push(sigue(t, 1.7, 1.2, 1.5, -0.3, 0.65, -0.3, 30));
regreso[0].curva = 'paso';

/** la órbita grande, de arriba y adelante: Tilo y la Luna completos */
const ANILLO_POS: V3 = [0.75, 1.45, 1.85];
const ANILLO_MIRA: V3 = [-0.3, 0.3, -0.25];
/** la montaña, de frente: el globo con su montaña a la izquierda, Tilo de 3/4 a la derecha */
const MONTE_POS: V3 = [-0.2, 0.7, 2.15];
const MONTE_MIRA: V3 = [-0.3, 0.45, -0.25];

export const CAMARA: ClaveCam[] = [
  // 1: general, de frente y bajo
  { t: 0, pos: [0.35, 0.55, 3.4], mira: [-0.2, 0.98, 0], mm: 32 },
  { t: s.mira, pos: [0.32, 0.55, 3.3], mira: [-0.2, 1.0, 0], mm: 32 },
  // 2: sube con su mirada y encuentra la Luna sobre la barda
  { t: s.pregunta - 0.15, pos: [0.5, 0.36, 3.05], mira: [0.05, 2.5, -1.6], mm: 24 },
  { t: s.n2 - 0.02, pos: [0.5, 0.36, 3.0], mira: [0.05, 2.5, -1.6], mm: 24, curva: 'lineal' },
  // 3: medio, por encima del hombro: la pelota contra la Luna
  { t: s.n2, pos: [0.75, 0.3, 1.55], mira: [-0.35, 1.45, -1.2], mm: 26, curva: 'paso' },
  { t: L3 - 0.62, pos: [0.82, 0.32, 1.7], mira: [-0.35, 1.4, -1.2], mm: 26, curva: 'lineal' },
  // 4: general desde atrás y abajo: el congelado (la pelota tapa la Luna)
  { t: L3 - 0.6, pos: C4, mira: [0.05, 1.3, -0.6], mm: 28, curva: 'paso' },
  { t: s.chiquito, pos: [0.43, 0.46, 3.22], mira: [0.05, 1.3, -0.6], mm: 28, curva: 'lineal' },
  // 5: crecer: sube y se aleja mientras el mundo se encoge
  { t: s.chiquito + 1.6, pos: [1.2, 1.5, 3.4], mira: [0, 0.35, 0], mm: 28, curva: 'entra' },
  { t: CRECE[1], pos: [1.9, 1.8, 3.0], mira: [-0.2, 0.25, -0.2], mm: 30, curva: 'suave' },
  // N4: Tilo junto al globo, la Luna al fondo
  { t: s.n4, pos: [0.55, 1.1, 2.2], mira: [-0.35, 0.45, -1.0], mm: 30, curva: 'suave' },
  { t: s.n5 + 0.3, pos: [0.6, 1.12, 2.15], mira: [-0.35, 0.45, -1.1], mm: 30, curva: 'lineal' },
  // N5: travelling de lado a lo largo de la fila
  ...travelling,
  // misma orientación que el travelling: los sellos de la fila se quedan a cuadro
  sigue(s.fila + 0.4, ...FILA_CAM),
  { ...sigue(s.fila + 0.4, ...FILA_CAM), t: s.n6 + 0.9 },
  ...regreso,
  // N7–N8: corte a la montaña, de tres cuartos
  { t: s.esto - 0.8, pos: MONTE_POS, mira: MONTE_MIRA, mm: 28, curva: 'paso' },
  { t: s.ocho, pos: [-0.19, 0.7, 2.1], mira: MONTE_MIRA, mm: 28, curva: 'lineal' },
  { t: s.n9 - 0.1, pos: [-0.18, 0.7, 2.05], mira: MONTE_MIRA, mm: 28, curva: 'lineal' },
  // N9: corte a la órbita grande
  { t: s.n9, pos: ANILLO_POS, mira: ANILLO_MIRA, mm: 26, curva: 'paso' },
  { t: s.n10, pos: [0.78, 1.47, 1.9], mira: ANILLO_MIRA, mm: 26, curva: 'lineal' },
  // N10: se acerca a Tilo y la Luna detenida
  { t: s.n10 + 0.6, pos: [1.0, 0.75, 2.3], mira: [-0.1, 0.62, 0.2], mm: 28, curva: 'suave' },
  { t: s.n11 - 0.05, pos: [0.97, 0.75, 2.25], mira: [-0.1, 0.62, 0.2], mm: 28, curva: 'lineal' },
  // N11–N12: de nuevo la órbita completa
  { t: s.n11 + 0.5, pos: ANILLO_POS, mira: ANILLO_MIRA, mm: 26, curva: 'suave' },
  { t: s.descongela, pos: [0.72, 1.42, 1.8], mira: ANILLO_MIRA, mm: 26, curva: 'lineal' },
  // descongelado: de regreso al patio
  { t: REGRESA[1], pos: [0.5, 0.5, 3.1], mira: [0.0, 1.25, -0.6], mm: 28, curva: 'suave' },
  { t: s.cae + 0.3, pos: [0.48, 0.5, 3.05], mira: [0.0, 1.0, -0.6], mm: 28, curva: 'suave' },
  // remate: el poste de frente, Tilo de perfil y de cuerpo entero
  { t: s.empujon - 0.5, pos: [-1.6, 0.8, 2.3], mira: [-0.62, 0.62, 0.3], mm: 28, curva: 'suave' },
  { t: s.nuca + 0.15, pos: [-1.58, 0.8, 2.25], mira: [-0.62, 0.62, 0.3], mm: 28, curva: 'lineal' },
  // final: sentado, con la Luna de verdad atrás
  { t: s.nuca + 0.6, pos: [-0.25, 0.42, 2.25], mira: [-0.5, 1.05, -0.2], mm: 28, curva: 'suave' },
  { t: s.fin + 1, pos: [-0.27, 0.44, 2.1], mira: [-0.5, 1.05, -0.2], mm: 28, curva: 'lineal' },
];

/** la Luna del patio: un poco más grande en las tomas abiertas (truco de lente; en el congelado, exacta) */
export const lunaPatioEscala = (t: number) => {
  if (t < s.n2) return 2.0;
  if (t < L3 - 0.6) return 1.55;
  if (t < s.descongela) return 1;
  if (t < s.nuca + 0.3) return 1.4;
  return mezcla(1.4, 2.0, rampa(t, s.nuca + 0.3, s.nuca + 0.6));
};
