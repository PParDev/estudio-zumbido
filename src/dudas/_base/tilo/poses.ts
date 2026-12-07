// Poses de Tilo: todo son números (ángulos en radianes, distancias en metros) para poder mezclar dos poses con un
// solo `mezclarPose`. Índice 0 = lado izquierdo de Tilo (+x), 1 = derecho (−x). Una pose de la biblioteca solo dice
// lo que cambia respecto a NEUTRAL.
import { mezcla } from '../motor/curvas';

export type Pose = {
  // cuerpo
  cadY: number; // sube o baja la cadera (agacharse < 0)
  incl: number; // torso hacia adelante (+) o atrás (−)
  ladeo: number; // torso de lado (+ hacia su izquierda)
  giro: number; // torso girado (+ hacia su izquierda)
  // cabeza
  cabX: number; // asiente (+ mira abajo)
  cabY: number; // voltea (+ a su izquierda)
  cabZ: number; // ladea (+ hacia su izquierda)
  // brazos: adelante (+ al frente, ~1.6 horizontal, ~2.9 arriba), abre (+ hacia afuera), codo (+ dobla), tuerce
  adelL: number;
  abreL: number;
  codoL: number;
  tuerceL: number;
  adelR: number;
  abreR: number;
  codoR: number;
  tuerceR: number;
  // manos: cierre de los dedos (0 abierta, 1 puño), señala (1 = índice estirado, los demás cerrados)
  manoL: number;
  senalaL: number;
  manoR: number;
  senalaR: number;
  // piernas: adelante (+), rodilla (+ dobla), abre (+ separa)
  piernaL: number;
  rodillaL: number;
  piernaR: number;
  rodillaR: number;
  abrePiernas: number;
  // cara
  ojos: number; // abiertos (1), muy abiertos (1.2), entrecerrados (0.5)
  pupila: number; // tamaño (0.75 susto, 1 normal)
  mirarX: number; // −1..1 (+ hacia su izquierda)
  mirarY: number; // −1..1 (+ arriba)
  cejaAlto: number; // metros (+ sube)
  cejaAng: number; // + sube la punta de adentro (preocupado), − la baja (enojo)
  cejaAsim: number; // + sube la izquierda y baja la derecha
  bocaAncho: number;
  bocaCurva: number; // + sonrisa, − triste (metros que suben las comisuras)
  bocaAbre: number; // 0–1
  bocaChueca: number; // −1..1
};

export const NEUTRAL: Pose = {
  cadY: 0,
  incl: 0.03,
  ladeo: 0,
  giro: 0,
  cabX: 0,
  cabY: 0,
  cabZ: 0,
  adelL: 0.08,
  abreL: 0.28,
  codoL: 0.25,
  tuerceL: 0,
  adelR: 0.08,
  abreR: 0.28,
  codoR: 0.25,
  tuerceR: 0,
  manoL: 0.35,
  senalaL: 0,
  manoR: 0.35,
  senalaR: 0,
  piernaL: 0,
  rodillaL: 0,
  piernaR: 0,
  rodillaR: 0,
  abrePiernas: 0.04,
  ojos: 1,
  pupila: 1,
  mirarX: 0,
  mirarY: 0,
  cejaAlto: 0,
  cejaAng: 0,
  cejaAsim: 0,
  bocaAncho: 0.07,
  bocaCurva: 0.012,
  bocaAbre: 0,
  bocaChueca: 0,
};

export type Parcial = Partial<Pose>;

export const pose = (...partes: Parcial[]): Pose => Object.assign({}, NEUTRAL, ...partes) as Pose;

export const mezclarPose = (a: Pose, b: Pose, u: number): Pose => {
  const out = {} as Pose;
  for (const k of Object.keys(a) as Array<keyof Pose>) out[k] = mezcla(a[k], b[k], u);
  return out;
};

/** Biblioteca de poses de Tilo (se combinan con `pose(...)`, p. ej. pose(DUDA, { cabY: 0.3 })). */
export const POSES = {
  neutral: {} as Parcial,
  /** contento, mirando al frente */
  contento: { bocaCurva: 0.02, bocaAncho: 0.08, cejaAlto: 0.008 } as Parcial,
  /** le entra la duda: mano a la barbilla, cabeza ladeada, una ceja arriba, boca chueca */
  duda: {
    cabZ: 0.16,
    cabX: -0.05,
    adelR: 1.05,
    abreR: 0.05,
    codoR: 2.3,
    tuerceR: -0.4,
    manoR: 0.75,
    mirarX: 0.45,
    mirarY: 0.55,
    cejaAsim: 0.022,
    cejaAng: 0.12,
    bocaCurva: -0.004,
    bocaAncho: 0.05,
    bocaChueca: 0.8,
    incl: 0.0,
  } as Parcial,
  /** señala con la mano derecha al frente y arriba */
  senalar: {
    adelR: 1.75,
    abreR: -0.12,
    codoR: 0.08,
    tuerceR: 0.0,
    senalaR: 1,
    manoR: 1,
    giro: -0.18,
    cabY: -0.12,
    cabX: -0.06,
    incl: 0.02,
    bocaCurva: 0.016,
    bocaAbre: 0.25,
    bocaAncho: 0.07,
    cejaAlto: 0.012,
  } as Parcial,
  /** sorpresa: se echa para atrás, brazos abiertos, ojos enormes, boca en "o" */
  sorpresa: {
    cadY: 0.02,
    incl: -0.12,
    adelL: 0.5,
    abreL: 0.95,
    codoL: 0.7,
    adelR: 0.5,
    abreR: 0.95,
    codoR: 0.7,
    manoL: 0,
    manoR: 0,
    cabX: -0.08,
    ojos: 1.22,
    pupila: 0.78,
    cejaAlto: 0.03,
    cejaAng: 0.08,
    bocaAncho: 0.045,
    bocaCurva: 0,
    bocaAbre: 1,
  } as Parcial,
  /** frustración: encorvado, puños, cejas de enojo, boca chueca */
  frustracion: {
    cadY: -0.015,
    incl: 0.16,
    cabX: 0.18,
    cabZ: -0.08,
    adelL: -0.1,
    abreL: 0.18,
    codoL: 0.5,
    adelR: -0.1,
    abreR: 0.18,
    codoR: 0.5,
    manoL: 1,
    manoR: 1,
    ojos: 0.62,
    mirarY: -0.2,
    cejaAlto: -0.012,
    cejaAng: -0.32,
    bocaCurva: -0.016,
    bocaChueca: 0.7,
    bocaAncho: 0.06,
  } as Parcial,
  /** celebra: los dos brazos arriba con puños, salta un poco, ojos felices, boca abierta */
  celebrar: {
    cadY: 0.03,
    incl: -0.08,
    cabX: -0.12,
    adelL: 2.75,
    abreL: 0.4,
    codoL: 0.35,
    adelR: 2.75,
    abreR: 0.4,
    codoR: 0.35,
    manoL: 1,
    manoR: 1,
    ojos: 0.6,
    pupila: 0.9,
    cejaAlto: 0.02,
    cejaAng: 0.05,
    bocaAncho: 0.1,
    bocaCurva: 0.026,
    bocaAbre: 0.85,
  } as Parcial,
  /** entendió: se endereza, ojos grandes y sonrisa abierta (para el remolino en "!") */
  entendio: {
    cadY: 0.015,
    incl: -0.05,
    cabX: -0.06,
    ojos: 1.15,
    pupila: 0.9,
    cejaAlto: 0.025,
    bocaAncho: 0.085,
    bocaCurva: 0.024,
    bocaAbre: 0.6,
    adelL: 0.3,
    abreL: 0.5,
    codoL: 0.6,
    adelR: 0.3,
    abreR: 0.5,
    codoR: 0.6,
    manoL: 0.1,
    manoR: 0.1,
  } as Parcial,
  /** anticipación: se encoge antes de una acción grande */
  anticipa: { cadY: -0.03, incl: 0.1, cabX: 0.1, codoL: 0.7, codoR: 0.7, adelL: -0.25, adelR: -0.25, ojos: 0.8 } as Parcial,
} as const;
