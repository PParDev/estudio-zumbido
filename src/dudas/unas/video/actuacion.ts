// Actuación de Tilo y cámara del video `unas`: desván a oscuras con la linterna, bajada al sótano de gis por el baúl,
// fábricas que se apagan, uva que se hace pasa y el remate de las sombras. Cámara lenta y quieta, con cortes.
import type { ClaveCam } from '../../_base/motor/camara';
import type { Clave, V3 } from '../../_base/motor/curvas';
import type { Actuacion } from '../../_base/tilo/actuacion';
import { POSES, type Parcial } from '../../_base/tilo/poses';
import { FY } from './sotano';
import { T } from './tiempos';

// ---------------------------------------------------------------- poses propias
const TENSO: Parcial = { cejaAng: 0.1, cejaAlto: 0.004, bocaCurva: -0.004, bocaAncho: 0.05 };
/** linterna en la mano izquierda, al frente */
const LINT: Parcial = { adelL: 1.15, abreL: 0.12, codoL: 0.7, tuerceL: 0.2, manoL: 0.9 };
const LINT_ALTA: Parcial = { adelL: 1.45, abreL: 0.1, codoL: 0.45, tuerceL: 0.2, manoL: 0.9 };
const LINT_PECHO: Parcial = { adelL: 0.75, abreL: -0.05, codoL: 1.9, tuerceL: 0.3, manoL: 0.95 };
const BRAZO_R_ABAJO: Parcial = { adelR: 0.15, abreR: 0.12, codoR: 0.3, manoR: 0.3, senalaR: 0 };
const CEPILLO: Parcial = { adelR: 1.45, abreR: 0.75, codoR: 0.5, tuerceR: -0.2, manoR: 0.9 };
const TOCA_REMOLINO: Parcial = { adelR: 2.85, abreR: 0.42, codoR: 2.05, tuerceR: -0.3, manoR: 1, senalaR: 1, mirarY: 0.85, cabX: -0.12 };
const MANO_VE: Parcial = { adelR: 1.25, abreR: 0.05, codoR: 1.35, tuerceR: 0.9, manoR: 0.1, mirarY: -0.35, mirarX: -0.2, cabX: 0.18 };
const MANO_VE2: Parcial = { ...MANO_VE, tuerceR: -0.6 };
const ASOMA: Parcial = { incl: 0.34, cabX: 0.24, mirarY: -0.55, mirarX: 0.3, cadY: -0.03 };
const EMPUJA: Parcial = { incl: 0.5, cadY: -0.07, adelR: 1.15, abreR: 0.2, codoR: 0.15, manoR: 0.1, cabX: 0.2, mirarY: -0.6 };
const MIRA_ARRIBA: Parcial = { cabX: -0.22, mirarY: 0.8, ojos: 1.1 };
const TOCA_BLOQUE: Parcial = { adelR: 0.55, abreR: 1.65, codoR: 0.15, tuerceR: 0, manoR: 0.1, mirarX: -0.8, cabY: -0.35, mirarY: 0.1 };
const ENCOGE_HOMBROS: Parcial = { adelR: 0.55, abreR: 0.7, codoR: 1.5, tuerceR: 1.0, manoR: 0, cabZ: 0.12, bocaChueca: 0.6, cejaAsim: 0.02 };
const SILBA: Parcial = { bocaAbre: 0.35, bocaAncho: 0.025, bocaCurva: 0.0, cejaAlto: 0.012, mirarY: 0.5 };
const SENALA: Parcial = { ...POSES.senalar, adelR: 1.45, cabY: -0.15 };
const MANO_SOMBRA: Parcial = { adelR: 1.5, abreR: 0.05, codoR: 0.25, tuerceR: 0.0, manoR: 0.05, senalaR: 0 };
const CONEJO: Parcial = { adelR: 1.5, abreR: 0.05, codoR: 0.3, tuerceR: 0.4, manoR: 0.8, senalaR: 1 };
const SUSTO: Parcial = { ...POSES.sorpresa, adelL: 0.4, abreL: 0.6, adelR: 1.1, abreR: 0.1, codoR: 0.5, manoR: 0, cadY: 0.0, incl: -0.15 };
const RISA: Parcial = { ...POSES.contento, bocaAbre: 0.55, bocaCurva: 0.03, ojos: 0.55, cabX: -0.08, cabZ: 0.08 };
const PILLADO: Parcial = { ojos: 1.2, pupila: 0.8, bocaAbre: 0.25, bocaAncho: 0.03, cejaAlto: 0.03, cejaAng: 0.06, mirarY: 0.6, mirarX: 0.4 };
const CADENA: Parcial = { adelR: 2.55, abreR: 0.1, codoR: 0.35, manoR: 0.95, mirarY: 0.6, cabX: -0.15 };
const RECOGE: Parcial = { incl: 0.35, cadY: -0.06, adelL: 0.95, abreL: 0.05, codoL: 0.25, manoL: 0.7, mirarY: -0.6, cabX: 0.2, ...BRAZO_R_ABAJO };
const BARBILLA: Parcial = { adelL: 1.05, abreL: -0.25, codoL: 2.05, tuerceL: 0.6, manoL: 0.95, cabX: -0.06 };
const CUENTO: Parcial = { bocaCurva: 0.032, bocaAncho: 0.085, bocaAbre: 0.12, ojos: 0.62, cejaAng: -0.1, cejaAlto: -0.002, mirarY: -0.05 };

const p = (...partes: Parcial[]): Parcial => Object.assign({}, ...partes) as Parcial;

const A = { x: 0.2, z: -0.95 }; // junto al baúl
export const TILO: Actuacion = {
  semilla: 7,
  camino: [
    { t: 0, x: A.x, z: A.z, yaw: -32 },
    { t: 5.2, x: A.x, z: A.z, yaw: -32 },
    { t: 6.0, x: A.x, z: A.z, yaw: -22 },
    { t: 11.4, x: A.x, z: A.z, yaw: -22 },
    { t: 12.4, x: A.x + 0.02, z: A.z - 0.02, yaw: -62 },
    { t: T.trampilla, x: A.x - 0.02, z: A.z - 0.04, yaw: -78 },
    { t: T.salta, x: A.x - 0.02, z: A.z - 0.04, yaw: -78 },
    { t: T.hunde, x: -0.6, z: -1.0, yaw: -10, curva: 'suave' },
    { t: T.corte1 - 0.05, x: -0.6, z: -1.0, yaw: -10 },
    // sótano: baja la escalera hacia +x
    { t: T.corte1, x: -0.55, z: -1.0, yaw: 70 },
    { t: T.abajo, x: 1.95, z: -1.0, yaw: 70, curva: 'lineal' },
    { t: T.abajo + 0.8, x: 2.35, z: -0.75, yaw: 62 },
    { t: T.n6 + 2.0, x: 2.4, z: -0.8, yaw: 55 },
    { t: T.toca - 1.0, x: 3.85, z: -1.35, yaw: 15 },
    { t: T.toca + 0.9, x: 3.85, z: -1.35, yaw: 15 },
    { t: T.n7 + 0.9, x: 2.85, z: -0.5, yaw: 35 },
    { t: T.n8 - 0.1, x: 2.85, z: -0.5, yaw: 50 },
    // túnel y losa
    { t: T.n8 + 1.1, x: 4.1, z: -0.85, yaw: 88 },
    { t: T.n8 + 2.3, x: 5.6, z: -0.85, yaw: 88 },
    { t: T.mm + 0.4, x: 6.55, z: -0.3, yaw: 55 },
    { t: T.n9 - 0.2, x: 7.0, z: -0.3, yaw: 60 },
    { t: T.n9 + 1.0, x: 7.35, z: -0.25, yaw: 40 },
    { t: T.n10 + 0.4, x: 7.35, z: -0.25, yaw: 35 },
    { t: T.n10 + 3.0, x: 4.3, z: -0.2, yaw: -70 },
    { t: T.n11 - 0.6, x: 4.3, z: -0.2, yaw: 10 },
    { t: T.n12, x: 4.3, z: -0.2, yaw: 5 },
    { t: T.n13 + 0.3, x: 4.25, z: -0.15, yaw: 40 },
    { t: T.sube - 0.2, x: 4.25, z: -0.15, yaw: 30 },
    { t: T.corte2 - 0.35, x: 2.1, z: -1.0, yaw: -95 },
    { t: T.corte2 - 0.02, x: 1.85, z: -1.0, yaw: -100 },
    // vuelta al desván: sale del baúl
    { t: T.corte2, x: -0.6, z: -1.0, yaw: 20 },
    { t: T.corte2 + 0.45, x: -0.6, z: -1.0, yaw: 20 },
    { t: T.corte2 + 0.85, x: A.x, z: A.z + 0.05, yaw: -40, curva: 'suave' },
    { t: T.cierra + 0.55, x: A.x, z: A.z + 0.05, yaw: -120 },
    // remate: la linterna en la caja, la sombra en la pared
    { t: T.remate, x: 1.6, z: -1.0, yaw: -110 },
    { t: T.remate + 0.6, x: 1.6, z: -1.62, yaw: -122 },
    { t: T.garra - 0.3, x: 1.6, z: -1.62, yaw: -122 },
    { t: T.garra + 0.35, x: 1.52, z: -1.28, yaw: -122 },
    { t: T.garra + 0.85, x: 1.52, z: -1.28, yaw: -110 },
    { t: T.garra + 1.4, x: 1.7, z: -1.78, yaw: -95, curva: 'sale' },
    { t: T.risa - 0.2, x: 1.6, z: -1.6, yaw: -118 },
    { t: T.risa + 0.15, x: 1.53, z: -1.32, yaw: -122 },
    { t: T.risa + 0.5, x: 1.6, z: -1.62, yaw: -122 },
    { t: T.foco + 0.25, x: 1.58, z: -1.55, yaw: -122 },
    { t: T.foco + 0.6, x: 1.6, z: -1.15, yaw: -95 },
    { t: T.foco + 0.95, x: 1.6, z: -1.15, yaw: -95 },
    { t: T.cadena - 0.35, x: 1.38, z: -1.55, yaw: -95 },
    { t: T.cadena + 0.25, x: 1.38, z: -1.55, yaw: -95 },
        { t: T.barbilla + 0.3, x: 1.55, z: -1.12, yaw: -30, curva: 'suave' },
  ],
  poses: [
    { t: 0, pose: p(TENSO, LINT, CEPILLO, { mirarX: 0.55, mirarY: 0.2, cabY: 0.25 }) },
    { t: 1.6, pose: p(TENSO, LINT, CEPILLO, { mirarX: 0.6, mirarY: 0.3, cabY: 0.3, ojos: 1.08 }) },
    { t: 2.3, pose: p(TENSO, LINT, { adelR: 0.9, abreR: 0.3, codoR: 0.6, manoR: 0.9 }, MIRA_ARRIBA) },
    { t: 2.75, pose: p(TENSO, LINT, MIRA_ARRIBA, BRAZO_R_ABAJO) },
    { t: 3.3, pose: p(TENSO, LINT, TOCA_REMOLINO), curva: 'suave' },
    { t: 4.6, pose: p(TENSO, LINT, TOCA_REMOLINO, { cabZ: 0.08 }) },
    { t: 5.4, pose: p(TENSO, LINT, BRAZO_R_ABAJO, { mirarY: -0.2 }) },
    { t: T.manos - 0.8, pose: p(TENSO, LINT, MANO_VE) },
    { t: T.manos + 0.6, pose: p(TENSO, LINT, MANO_VE2) },
    { t: T.manos + 1.5, pose: p(TENSO, LINT, MANO_VE) },
    { t: 9.8, pose: p(TENSO, LINT, MANO_VE, { bocaAbre: 0.1, ojos: 1.15, cejaAng: 0.14 }) },
    { t: 10.6, pose: p(TENSO, LINT, BRAZO_R_ABAJO, { mirarX: -0.3 }) },
    { t: 12.6, pose: p(TENSO, LINT, ASOMA, BRAZO_R_ABAJO) },
    { t: T.mecedora + 0.4, pose: p(TENSO, LINT, BRAZO_R_ABAJO, { mirarX: -0.8, cabY: 0.35, ojos: 1.15 }) },
    { t: T.mecedora + 1.6, pose: p(TENSO, LINT, ASOMA, BRAZO_R_ABAJO) },
    { t: T.trampilla - 0.2, pose: p(TENSO, LINT, EMPUJA) },
    { t: T.trampilla + 0.35, pose: p(TENSO, LINT, EMPUJA, { adelR: 0.9, cadY: -0.1 }) },
    { t: T.congela + 0.3, pose: p(POSES.sorpresa, LINT, { adelR: 0.6, abreR: 0.5, codoR: 0.6 }) },
    { t: T.salta, pose: p(POSES.anticipa, LINT) },
    { t: T.hunde, pose: p(TENSO, LINT_ALTA, { adelR: 0.4, abreR: 0.5, codoR: 0.8, mirarY: -0.4 }) },
    { t: T.corte1, pose: p(TENSO, LINT, BRAZO_R_ABAJO, { mirarY: -0.3 }) },
    { t: T.abajo, pose: p(LINT, BRAZO_R_ABAJO, { ojos: 1.12, mirarX: 0.2 }) },
    { t: T.n5 + 0.4, pose: p(LINT_ALTA, BRAZO_R_ABAJO, { ojos: 1.15, bocaAbre: 0.2, bocaAncho: 0.03, mirarY: 0.2, mirarX: 0.5, cabY: 0.2 }) },
    { t: T.raiz + 1.4, pose: p(LINT_ALTA, BRAZO_R_ABAJO, { mirarX: 0.6, cabY: 0.3 }) },
    { t: T.n6 + 1.2, pose: p(LINT_ALTA, BRAZO_R_ABAJO, MIRA_ARRIBA, { mirarX: 0.4 }) },
    { t: T.mueren, pose: p(LINT_ALTA, BRAZO_R_ABAJO, MIRA_ARRIBA, { cabX: -0.3 }) },
    { t: T.toca - 0.5, pose: p(LINT, TOCA_BLOQUE, TENSO) },
    { t: T.toca + 0.15, pose: p(LINT, TOCA_BLOQUE, { ojos: 1.18, bocaAbre: 0.3, bocaAncho: 0.03 }) },
    { t: T.toca + 0.9, pose: p(LINT, BRAZO_R_ABAJO, { cejaAlto: 0.015 }) },
    { t: T.n7 + 0.6, pose: p(LINT_ALTA, BRAZO_R_ABAJO, { mirarX: 0.5, mirarY: 0.4 }) },
    { t: T.cm, pose: p(LINT_ALTA, SENALA, { senalaR: 1 }) },
    { t: T.cm + 1.6, pose: p(LINT_ALTA, BRAZO_R_ABAJO, POSES.contento) },
    { t: T.n8 + 0.4, pose: p(LINT, BRAZO_R_ABAJO) },
    { t: T.mm - 0.2, pose: p(LINT, BRAZO_R_ABAJO, { mirarY: 0.3, mirarX: 0.4, cabY: 0.2 }) },
    { t: T.mm + 0.8, pose: p(LINT, SENALA) },
    { t: T.n9, pose: p(LINT_ALTA, BRAZO_R_ABAJO, { mirarY: 0.6, mirarX: 0.4 }) },
    { t: T.seis + 1.5, pose: p(LINT_ALTA, BRAZO_R_ABAJO, SILBA) },
    { t: T.seis + 3.2, pose: p(LINT_ALTA, BRAZO_R_ABAJO, SILBA, { mirarX: -0.3 }) },
    { t: T.n10 + 0.4, pose: p(LINT, BRAZO_R_ABAJO) },
    { t: T.oxigeno, pose: p(LINT_ALTA, BRAZO_R_ABAJO, { mirarY: 0.5, mirarX: 0.4 }) },
    { t: T.n11, pose: p(LINT_ALTA, BRAZO_R_ABAJO, TENSO, { mirarY: 0.75, mirarX: -0.3, cabX: -0.15 }) },
    { t: T.interruptor + 0.35, pose: p(LINT_ALTA, BRAZO_R_ABAJO, { ojos: 1.2, pupila: 0.8, cejaAng: 0.14, mirarY: 0.75, cabX: -0.15 }) },
    { t: T.paran, pose: p(LINT_PECHO, { adelR: 0.6, abreR: -0.1, codoR: 1.7, tuerceR: 0.3, manoR: 0.8 }, TENSO, { cejaAng: 0.16, mirarX: 0.5, cabY: 0.15, ojos: 1.1 }) },
    { t: T.n12 - 0.5, pose: p(LINT_PECHO, BRAZO_R_ABAJO, TENSO, { mirarX: 0.6, cabY: 0.3 }) },
    { t: T.n12 + 0.6, pose: p(LINT_ALTA, BRAZO_R_ABAJO, TENSO, { mirarX: 0.7, cabY: 0.35, mirarY: 0.3 }) },
    { t: T.no - 0.3, pose: p(LINT_ALTA, BRAZO_R_ABAJO, TENSO, { mirarX: -0.5, cabY: -0.3, mirarY: 0.3 }) },
    { t: T.no + 0.6, pose: p(LINT, BRAZO_R_ABAJO, { mirarY: 0.85, cabX: -0.2, ojos: 1.15 }) },
    { t: T.n13 + 0.5, pose: p(LINT, BRAZO_R_ABAJO, { mirarX: 0.5, mirarY: -0.2, cabY: 0.2 }) },
    { t: T.encoge + 1.0, pose: p(LINT, BRAZO_R_ABAJO, { mirarX: 0.6, mirarY: -0.25, cabY: 0.25, ojos: 1.15, bocaAbre: 0.2, bocaAncho: 0.03 }) },
    { t: T.entiende - 0.15, pose: p(LINT, POSES.anticipa) },
    { t: T.entiende + 0.25, pose: p(LINT, POSES.entendio) },
    { t: T.n14 + 0.3, pose: p(LINT, SENALA, { mirarX: 0.4 }) },
    { t: T.pasa + 0.4, pose: p(LINT, SENALA, { adelR: 1.1, mirarX: 0.3 }) },
    { t: T.pasa + 1.2, pose: p(LINT, BRAZO_R_ABAJO, RISA) },
    { t: T.n15 + 0.4, pose: p(LINT, BRAZO_R_ABAJO, { mirarX: -0.6, cabY: -0.3 }) },
    { t: T.ultima + 0.15, pose: p(LINT, ENCOGE_HOMBROS) },
    { t: T.sube, pose: p(LINT, BRAZO_R_ABAJO) },
    { t: T.corte2 + 0.2, pose: p(LINT, BRAZO_R_ABAJO, { mirarY: 0.3 }) },
    { t: T.cierra - 0.3, pose: p(LINT, { adelR: 1.6, abreR: 0.4, codoR: 0.3, manoR: 0.2 }) },
    { t: T.cierra + 0.3, pose: p(LINT, { adelR: 0.9, abreR: 0.4, codoR: 0.3, manoR: 0.2 }) },
    { t: T.remate - 0.3, pose: p(LINT, BRAZO_R_ABAJO) },
    { t: T.remate + 0.1, pose: p(RECOGE) },
    { t: T.remate + 0.6, pose: p(BRAZO_R_ABAJO, { mirarY: 0.1 }) },
    { t: T.garra - 0.6, pose: p(MANO_SOMBRA, { mirarY: 0.2, mirarX: 0.2 }) },
    { t: T.garra + 0.35, pose: p(MANO_SOMBRA, { mirarY: 0.3, ojos: 1.1 }) },
    { t: T.garra + 0.55, pose: p(SUSTO) },
    { t: T.garra + 1.4, pose: p(SUSTO, { ojos: 1.15 }) },
    { t: T.risa - 0.2, pose: p(MANO_SOMBRA, { mirarY: 0.25, cejaAlto: 0.012 }) },
    { t: T.risa + 0.3, pose: p(MANO_SOMBRA, RISA) },
    { t: T.conejo, pose: p(CONEJO, RISA, { mirarY: 0.3, ojos: 0.8 }) },
    { t: T.foco, pose: p(CONEJO, POSES.contento, { mirarY: 0.3 }) },
    { t: T.foco + 0.3, pose: p(CONEJO, PILLADO) },
    { t: T.foco + 0.65, pose: p(RECOGE, PILLADO) },
    { t: T.foco + 0.95, pose: p(LINT, BRAZO_R_ABAJO, PILLADO) },
    { t: T.cadena - 0.35, pose: p(LINT, CADENA, PILLADO) },
    { t: T.cadena, pose: p(LINT, CADENA, { adelR: 2.4, ojos: 0.9 }) },
    { t: T.cadena + 0.3, pose: p(LINT, BRAZO_R_ABAJO, { mirarY: -0.2 }) },
    { t: T.barbilla + 0.35, pose: p(BARBILLA, CUENTO, BRAZO_R_ABAJO), curva: 'suave' },
    { t: T.fin, pose: p(BARBILLA, CUENTO, BRAZO_R_ABAJO, { cabZ: 0.08 }) },
  ],
  remolino: [
    { t: 0, estado: 'normal' },
    { t: T.duda, estado: 'duda' },
    { t: T.paran - 0.4, estado: 'caido' },
    { t: T.n12 - 0.3, estado: 'duda' },
    { t: T.entiende, estado: 'entendio' },
    { t: T.pasa + 1.0, estado: 'normal' },
    { t: T.garra + 0.5, estado: 'erizado' },
    { t: T.risa - 0.1, estado: 'normal' },
  ],
  parpadeos: [1.3, 6.2, 9.0, 13.9, 21.5, 24.8, 33.0, 37.2, 43.6, 52.0, 60.4, 66.0, 70.3, 76.0, 80.5, 84.0, 89.5],
};

/** altura del piso bajo Tilo (cuando sube al baúl y baja la escalera) */
export const alturaTilo = (t: number, x: number) => {
  if (t >= T.salta && t < T.corte1) {
    const u = Math.min(1, (t - T.salta) / (T.hunde - T.salta));
    const salto = 4 * u * (1 - u) * 0.62 + u * 0.06;
    if (t < T.hunde) return salto;
    const v = Math.min(1, (t - T.hunde) / (T.corte1 - T.hunde - 0.05));
    return 0.06 - v * v * 0.96;
  }
  if (t >= T.corte1 && t < T.corte2) {
    // escalera del sótano y piso de gis
    const k = Math.min(1, Math.max(0, (x + 0.6) / 2.5));
    return -0.9 + (FY + 0.9) * k;
  }
  if (t >= T.corte2 && t < T.corte2 + 0.85) {
    const u = Math.min(1, (t - T.corte2) / 0.42);
    const base = -0.9 + 0.96 * (1 - (1 - u) * (1 - u));
    if (t < T.corte2 + 0.45) return base;
    const v = Math.min(1, (t - T.corte2 - 0.45) / 0.4);
    return 0.06 + 4 * v * (1 - v) * 0.5 - v * 0.06;
  }
  return 0;
};

// ---------------------------------------------------------------- linterna: a dónde apunta (mundo) y dónde está
export const APUNTA: Clave<V3>[] = [
  { t: 0, v: [-0.25, 0.72, -1.0] },
  { t: 2.3, v: [-0.25, 0.7, -1.0] },
  { t: 3.2, v: [-0.4, 0.4, -1.2] },
  { t: T.manos - 0.8, v: [0.0, 0.7, -0.55] },
  { t: T.manos + 2.4, v: [0.0, 0.7, -0.55] },
  { t: 10.8, v: [-0.6, 0.2, -1.0] },
  { t: T.mecedora + 0.2, v: [-2.0, 0.6, -0.8], curva: 'suave' },
  { t: T.mecedora + 1.6, v: [-0.6, 0.1, -1.0], curva: 'suave' },
  { t: T.trampilla, v: [-0.6, -0.2, -1.0] },
  { t: T.hunde, v: [-0.4, -0.6, -1.0] },
  { t: T.corte1, v: [0.8, -1.8, -1.0] },
  { t: T.abajo, v: [3.0, FY + 0.6, -1.4] },
  { t: T.raiz, v: [3.4, FY + 0.35, -1.5] },
  { t: T.n6 + 1.2, v: [3.4, FY + 1.6, -1.5] },
  { t: T.mueren, v: [3.4, FY + 3.4, -1.5], curva: 'suave' },
  { t: T.toca - 0.8, v: [3.4, FY + 1.0, -1.5] },
  { t: T.n7 + 0.6, v: [3.1, FY + 1.7, -1.5] },
  { t: T.cm + 1.0, v: [4.1, FY + 1.8, -1.4] },
  { t: T.n8 + 0.6, v: [5.0, FY + 0.7, -0.9] },
  { t: T.mm - 0.4, v: [7.2, FY + 0.5, -1.0] },
  { t: T.n9 + 0.4, v: [8.75, FY + 1.4, -1.5] },
  { t: T.n10 + 0.4, v: [8.6, FY + 1.3, -1.5] },
  { t: T.oxigeno - 1.2, v: [4.6, FY + 2.4, -1.5], curva: 'suave' },
  { t: T.n11 + 0.2, v: [5.2, FY + 3.1, -1.5] },
  { t: T.paran, v: [3.6, FY + 0.35, -1.5] },
  { t: T.n12 + 0.6, v: [3.4, FY + 1.6, -1.5] },
  { t: T.no - 0.3, v: [6.6, FY + 0.5, -1.0] },
  { t: T.no + 0.8, v: [4.8, FY + 1.6, -1.2] },
  { t: T.n13 + 0.3, v: [5.25, FY + 0.5, -0.4] },
  { t: T.n15 + 0.4, v: [3.5, FY + 0.35, -1.5] },
  { t: T.sube, v: [2.0, FY + 0.8, -1.0] },
  { t: T.corte2 - 0.05, v: [0.5, -1.4, -1.0] },
  { t: T.corte2, v: [-0.6, 0.6, -1.6] },
  { t: T.cierra, v: [-0.6, 0.3, -1.1] },
  { t: T.remate - 0.4, v: [1.2, 0.4, -1.1] },
  { t: T.foco + 0.75, v: [0.9, 0.2, -1.4] },
  { t: T.cadena, v: [0.8, 0.3, -1.9] },
];
/** apunta del remate (sobre la caja): fijo a la pared */
export const PARED_SOMBRA: V3 = [1.55, 1.05, -2.6];
/** la linterna está en la caja entre estos dos momentos */
export const EN_CAJA: [number, number] = [T.remate + 0.35, T.foco + 0.75];

// ---------------------------------------------------------------- cámara
export const CAMARA: ClaveCam[] = [
  { t: 0, pos: [-0.3, 0.92, 0.68], mira: [0.0, 0.76, -1.0], mm: 36 },
  { t: 2.0, pos: [-0.3, 0.93, 0.6], mira: [0.02, 0.78, -1.0], mm: 36 },
  { t: 3.1, pos: [-0.62, 1.0, 0.45], mira: [0.15, 0.98, -0.95], mm: 36, curva: 'suave' },
  { t: 5.299, pos: [-0.6, 1.0, 0.4], mira: [0.15, 0.98, -0.95], mm: 36 },
  { t: 5.3, pos: [0.55, 0.82, 0.95], mira: [-0.08, 1.12, -1.7], mm: 30 },
  { t: 11.299, pos: [0.42, 0.84, 0.75], mira: [-0.08, 1.1, -1.7], mm: 30 },
  { t: 11.3, pos: [1.75, 0.72, 2.7], mira: [-0.45, 1.05, -1.4], mm: 24 },
  { t: 15.299, pos: [1.45, 0.78, 2.25], mira: [-0.45, 1.0, -1.35], mm: 24 },
  { t: 15.3, pos: [-0.75, 1.0, 1.35], mira: [-0.12, 0.5, -1.0], mm: 28 },
  { t: T.corte1 - 0.001, pos: [-0.8, 1.1, 1.2], mira: [-0.3, 0.38, -1.0], mm: 28 },
  { t: T.corte1, pos: [1.3, FY + 1.05, 2.7], mira: [0.5, FY + 1.15, -1.0], mm: 28 },
  { t: T.abajo, pos: [1.9, FY + 1.0, 2.5], mira: [1.9, FY + 0.95, -1.0], mm: 30 },
  { t: T.n5 + 0.8, pos: [4.35, FY + 1.0, 2.3], mira: [3.0, FY + 0.75, -1.0], mm: 32, curva: 'suave' },
  { t: T.n6 + 1.6, pos: [4.1, FY + 1.05, 2.0], mira: [3.05, FY + 0.85, -1.0], mm: 32 },
  { t: T.mueren - 0.6, pos: [4.25, FY + 1.5, 2.8], mira: [3.4, FY + 2.8, -1.5], mm: 28, curva: 'suave' },
  { t: T.mueren + 0.6, pos: [4.25, FY + 1.5, 2.8], mira: [3.4, FY + 2.9, -1.5], mm: 28 },
  { t: T.toca - 0.4, pos: [4.45, FY + 1.0, 1.35], mira: [3.6, FY + 0.8, -1.3], mm: 34, curva: 'suave' },
  { t: T.n7, pos: [4.45, FY + 1.0, 1.3], mira: [3.6, FY + 0.8, -1.3], mm: 34 },
  { t: T.n7 + 1.2, pos: [3.85, FY + 1.3, 3.1], mira: [3.8, FY + 1.35, -1.2], mm: 30, curva: 'suave' },
  { t: T.n8 + 0.2, pos: [3.9, FY + 1.3, 3.0], mira: [3.85, FY + 1.35, -1.2], mm: 30 },
  { t: T.n8 + 1.4, pos: [3.4, FY + 1.1, 2.3], mira: [5.2, FY + 0.7, -0.9], mm: 30, curva: 'suave' },
  { t: T.mm - 0.6, pos: [6.0, FY + 1.15, 2.6], mira: [6.9, FY + 0.75, -0.9], mm: 30, curva: 'suave' },
  { t: T.mm + 0.4, pos: [7.3, FY + 1.2, 2.8], mira: [7.1, FY + 0.95, -0.9], mm: 30 },
  { t: T.n9 - 0.2, pos: [7.4, FY + 1.2, 2.8], mira: [7.2, FY + 0.95, -0.9], mm: 30 },
  { t: T.n9 + 0.8, pos: [8.0, FY + 1.35, 3.1], mira: [8.15, FY + 1.25, -1.0], mm: 30, curva: 'suave' },
  { t: T.n10 - 0.2, pos: [7.95, FY + 1.35, 3.0], mira: [8.1, FY + 1.25, -1.0], mm: 30 },
  { t: T.n10 + 1.4, pos: [5.6, FY + 2.0, 6.6], mira: [5.3, FY + 1.75, -1.5], mm: 26, curva: 'suave' },
  { t: T.n11 - 0.4, pos: [5.5, FY + 2.0, 6.4], mira: [5.2, FY + 1.75, -1.5], mm: 26 },
  { t: T.n11 + 0.4, pos: [4.6, FY + 1.6, 3.7], mira: [4.4, FY + 1.65, -1.4], mm: 28, curva: 'suave' },
  { t: T.n12 - 0.4, pos: [4.5, FY + 1.5, 3.4], mira: [4.2, FY + 1.3, -1.4], mm: 28 },
  { t: T.n12 + 1.0, pos: [4.65, FY + 1.45, 4.3], mira: [4.65, FY + 1.5, -1.0], mm: 28, curva: 'suave' },
  { t: T.n13 - 0.2, pos: [4.7, FY + 1.45, 4.2], mira: [4.7, FY + 1.5, -1.0], mm: 28 },
  { t: T.n13 + 0.8, pos: [4.8, FY + 1.35, 3.7], mira: [4.8, FY + 1.25, -0.6], mm: 30, curva: 'suave' },
  { t: T.entiende - 0.6, pos: [4.8, FY + 1.35, 3.6], mira: [4.8, FY + 1.25, -0.6], mm: 30 },
  { t: T.entiende - 0.1, pos: [4.65, FY + 1.0, 1.5], mira: [4.3, FY + 0.92, -0.15], mm: 38, curva: 'suave' },
  { t: T.n14, pos: [4.65, FY + 1.0, 1.45], mira: [4.3, FY + 0.92, -0.15], mm: 38 },
  { t: T.n14 + 0.8, pos: [4.8, FY + 1.3, 3.4], mira: [4.8, FY + 1.15, -0.6], mm: 30, curva: 'suave' },
  { t: T.n15 - 0.2, pos: [4.8, FY + 1.3, 3.4], mira: [4.8, FY + 1.15, -0.6], mm: 30 },
  { t: T.n15 + 0.6, pos: [4.1, FY + 1.0, 2.4], mira: [3.75, FY + 0.6, -1.0], mm: 32, curva: 'suave' },
  { t: T.sube, pos: [4.0, FY + 1.0, 2.4], mira: [3.7, FY + 0.6, -1.0], mm: 32 },
  { t: T.corte2 - 0.001, pos: [2.9, FY + 1.2, 2.6], mira: [2.2, FY + 1.0, -1.0], mm: 30, curva: 'suave' },
  { t: T.corte2, pos: [0.15, 0.95, 0.95], mira: [-0.5, 0.6, -1.0], mm: 32 },
  { t: T.cierra + 0.4, pos: [0.4, 1.0, 1.1], mira: [0.0, 0.62, -1.1], mm: 30 },
  { t: T.remate + 0.5, pos: [-0.6, 1.05, 0.0], mira: [1.55, 0.95, -1.95], mm: 31, curva: 'suave' },
  { t: T.foco - 0.1, pos: [-0.5, 1.05, -0.12], mira: [1.55, 0.95, -1.95], mm: 32 },
  { t: T.foco + 0.8, pos: [-0.7, 1.1, 0.15], mira: [1.3, 1.0, -1.8], mm: 28, curva: 'suave' },
  { t: T.barbilla - 0.3, pos: [-0.6, 1.05, 0.05], mira: [1.4, 0.9, -1.4], mm: 28 },
  { t: T.barbilla + 0.299, pos: [-0.6, 1.05, 0.05], mira: [1.4, 0.9, -1.4], mm: 28 },
  { t: T.barbilla + 0.3, pos: [1.0, 0.85, -0.2], mira: [1.55, 0.82, -1.12], mm: 34 },
  { t: T.fin + 1, pos: [1.03, 0.85, -0.26], mira: [1.55, 0.82, -1.12], mm: 35 },
];

/** subtítulos: siempre bajo la cara de Tilo */
export const ALTURAS: Array<[number, number]> = [
  [0, 0.76],
  [T.corte1, 0.8],
  [T.n10 + 1.0, 0.82],
  [T.n13 + 0.6, 0.8],
  [T.corte2, 0.78],
];
