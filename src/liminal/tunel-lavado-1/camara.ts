// Recorrido de la videocámara (guion.md), en segundos del guion. Posiciones en coordenadas del COCHE (la cámara va
// en tu mano, adentro); cada clave mira a un objetivo del coche o del mundo (el mundo se pasa al coche con zCoche(t),
// así el letrero, la caseta y la placa se quedan en cuadro aunque el coche avance). yaw 0 mira al frente (−z), +
// gira a la izquierda; pitch + mira arriba.
import { GOLPES, LECTURAS, SACUDIDAS, sacudidaCoche, suave, zCoche } from './tiempos';
import { CUADRO, KIOSCO, LETRERO, OJO, PALANCA, PARCIAL_POS, PLACA_POS, SEGURO_POS } from './escena/medidas';

import type { Pose } from './escena/tipos';

type V = readonly [number, number, number];
export type { Pose };
type Objetivo = { c: V } | { m: V };
type Clave = { t: number; p: V; o: Objetivo; fov: number };

// ── objetivos
const enCuadro = (x: number, y: number): V => {
  const a = CUADRO.inclina;
  return [CUADRO.x + x, CUADRO.y + y * Math.cos(a), CUADRO.z + y * Math.sin(a)];
};
const PARCIAL = enCuadro(PARCIAL_POS.x, PARCIAL_POS.y);
const NORMAL_CUADRO: V = [0, -Math.sin(CUADRO.inclina), Math.cos(CUADRO.inclina)];
const desde = (o: V, n: V, d: number, dy = 0): V => [o[0] + n[0] * d, o[1] + n[1] * d + dy, o[2] + n[2] * d];

// al frente, un poco abajo y a la izquierda: siempre entran el cuadro, el volante y el poste A
const FRENTE: Objetivo = { c: [-1.3, 0.35, -12] };
const TABLERO: Objetivo = { c: enCuadro(0, -0.005) };
const P_CERCA: Omit<Clave, 't'> = { p: desde(PARCIAL, NORMAL_CUADRO, 0.28, 0.01), o: { c: PARCIAL }, fov: 24 };
const P_TABLERO: Omit<Clave, 't'> = { p: [-0.38, 1.03, -0.12], o: TABLERO, fov: 34 };
const ADELANTE: Omit<Clave, 't'> = { p: OJO, o: FRENTE, fov: 56 };
// arriba de ti, de sesgo (así se lee el bulto) con la visera y el parabrisas al fondo / el medallón al fondo
const ARRIBA: Omit<Clave, 't'> = { p: [-0.36, 1.02, 0.62], o: { c: [-0.36, 1.33, 0.3] }, fov: 58 };
const ARRIBA_ATRAS: Omit<Clave, 't'> = { p: [-0.37, 1.0, 0.08], o: { c: [-0.34, 1.33, 0.42] }, fov: 58 };
const PANTALLA_K: Objetivo = { m: [KIOSCO.cara + 0.03, KIOSCO.pantallaY, KIOSCO.z] };
const TICKET: Objetivo = { m: [KIOSCO.cara + 0.045, KIOSCO.ranuraY - 0.058, KIOSCO.z] };
// el ticket entero entre el karaoke (arriba, 246–414 px) y la fila de abajo del OSD (1520 px)
const TICKET_ALTO: Objetivo = { m: [KIOSCO.cara + 0.045, KIOSCO.ranuraY - 0.059, KIOSCO.z] };
const LETRERO_O: Objetivo = { m: [LETRERO.x + 0.02, LETRERO.y + 0.01, LETRERO.z] };
// la placa queda chica, a la izquierda del cuadro, vista por la ventana del conductor junto al poste A
const PLACA: Objetivo = { m: [PLACA_POS.x + 0.75, PLACA_POS.y - 0.15, PLACA_POS.z + 0.55] };
const PANEL_1: Objetivo = { m: [0, 2.9, -19.0] };
const PANEL_2: Objetivo = { m: [0, 2.92, -31.0] };
// el fondo, un poco arriba: entran las dos filas de lámparas que se pierden en el vapor
const FONDO: Objetivo = { c: [-0.38, 2.9, -70] };
const seguro = (p: V): Objetivo => ({ c: [p[0], p[1] + 0.012, p[2]] });
const SEG_CERCA: Omit<Clave, 't'> = { p: [-0.6, 1.1, 0.33], o: seguro(SEGURO_POS.conductor), fov: 22 };

const K: Clave[] = [
  // gasolinera: llegas a la caseta
  { t: 4.0, ...ADELANTE, fov: 52, o: { c: [0, 1.1, -30] } },
  { t: 6.4, p: OJO, o: { c: [-0.6, 1.15, -20] }, fov: 52 },
  { t: 7.6, p: [-0.22, 1.16, 0.36], o: PANTALLA_K, fov: 46 },
  { t: 9.3, p: [-0.24, 1.16, 0.36], o: PANTALLA_K, fov: 42 },
  // de lejos primero: el marco de la ventana, el poste B y la moldura de la puerta alrededor de la caseta
  { t: 9.9, p: [-0.2, 1.16, 0.36], o: TICKET, fov: 46 },
  { t: 10.7, p: [-0.57, 1.11, 0.35], o: TICKET_ALTO, fov: 19 },
  { t: 12.0, p: [-0.57, 1.11, 0.35], o: TICKET_ALTO, fov: 19 },
  // el letrero, de frente (el coche avanza hacia él)
  { t: 12.8, p: OJO, o: LETRERO_O, fov: 14 },
  { t: 15.4, p: OJO, o: LETRERO_O, fov: 25 },
  // neutral
  { t: 16.1, p: [-0.32, 1.12, 0.32], o: { c: [PALANCA.x, 0.62, PALANCA.z] }, fov: 44 },
  { t: 17.3, p: [-0.32, 1.12, 0.32], o: { c: [PALANCA.x, 0.62, PALANCA.z] }, fov: 44 },
  // la cortina y la banda
  { t: 17.9, ...ADELANTE },
  { t: 20.6, ...ADELANTE },
  // el parcial en cero
  { t: 21.1, ...P_TABLERO },
  { t: 22.3, ...P_TABLERO },
  { t: 23.0, ...ADELANTE },
  { t: 25.3, ...ADELANTE },
  { t: 26.0, p: OJO, o: { c: [-0.95, 1.15, -0.05] }, fov: 50 },
  { t: 26.9, p: OJO, o: { c: [0, 2.3, -6] }, fov: 48 },
  { t: 32.0, p: OJO, o: { c: [0, 2.1, -6] }, fov: 48 },
  // trescientos
  { t: 32.6, ...P_CERCA },
  { t: 33.9, ...P_CERCA },
  { t: 34.6, ...ADELANTE },
  // se aclara: el túnel sigue y sigue
  { t: 35.8, p: OJO, o: FONDO, fov: 36 },
  { t: 37.3, p: OJO, o: FONDO, fov: 30 },
  // la placa (unos cuadros)
  { t: 37.8, p: [-0.56, 1.17, 0.2], o: PLACA, fov: 42 },
  { t: 38.75, p: [-0.56, 1.17, 0.2], o: PLACA, fov: 42 },
  { t: 39.3, p: OJO, o: PANEL_1, fov: 34 },
  { t: 40.4, p: OJO, o: PANEL_1, fov: 34 },
  // dos kilómetros
  { t: 41.0, ...P_CERCA },
  { t: 42.2, ...P_CERCA },
  { t: 42.9, ...ADELANTE },
  // el golpe: arriba, luego atrás, y sigues los pasos hacia el frente
  { t: 43.2, ...ADELANTE },
  { t: 43.75, p: [-0.36, 1.05, 0.3], o: { c: [0.08, 1.36, 0.9] }, fov: 54 },
  { t: 44.95, p: [-0.36, 1.05, 0.3], o: { c: [0.08, 1.36, 0.9] }, fov: 54 },
  { t: 45.4, p: [-0.36, 1.02, 0.25], o: { c: [-0.1, 1.36, 1.28] }, fov: 54 },
  { t: 46.7, p: [-0.36, 1.02, 0.25], o: { c: [-0.08, 1.36, 1.24] }, fov: 54 },
  { t: 48.4, p: [-0.36, 1.0, 0.25], o: { c: [0.0, 1.36, 0.95] }, fov: 56 },
  { t: 50.0, p: [-0.37, 0.99, 0.26], o: { c: [-0.12, 1.36, 0.65] }, fov: 58 },
  { t: 51.6, p: [-0.37, 0.98, 0.28], o: { c: [-0.24, 1.36, 0.47] }, fov: 60 },
  { t: 52.6, ...ARRIBA_ATRAS },
  { t: 54.8, ...ARRIBA_ATRAS },
  // el parcial no para
  { t: 55.6, ...P_CERCA },
  { t: 59.6, ...P_CERCA },
  // los seguros
  { t: 60.4, p: [-0.45, 1.12, 0.36], o: seguro(SEGURO_POS.conductor), fov: 32 },
  { t: 61.45, p: [-0.45, 1.12, 0.36], o: seguro(SEGURO_POS.conductor), fov: 32 },
  // (detrás de la cabecera del conductor, para que el respaldo no tape la puerta de atrás)
  { t: 62.1, p: [-0.3, 1.18, 0.93], o: seguro(SEGURO_POS.atrasIzq), fov: 40 },
  { t: 62.65, p: [-0.3, 1.18, 0.93], o: seguro(SEGURO_POS.atrasIzq), fov: 40 },
  { t: 63.15, p: [0.12, 1.12, 0.75], o: seguro(SEGURO_POS.atrasDer), fov: 38 },
  { t: 64.4, p: [0.12, 1.12, 0.75], o: seguro(SEGURO_POS.atrasDer), fov: 38 },
  // al pasar, la puerta del copiloto: el anillo sin botón
  { t: 64.95, p: [0.12, 1.13, 0.5], o: { c: [SEGURO_POS.copiloto[0], SEGURO_POS.copiloto[1] + 0.004, SEGURO_POS.copiloto[2]] }, fov: 30 },
  { t: 65.45, p: [0.12, 1.13, 0.5], o: { c: [SEGURO_POS.copiloto[0], SEGURO_POS.copiloto[1] + 0.004, SEGURO_POS.copiloto[2]] }, fov: 30 },
  { t: 66.3, p: OJO, o: PANEL_2, fov: 46 },
  // todo se detiene
  { t: 69.4, p: OJO, o: PANEL_2, fov: 46 },
  { t: 70.5, p: OJO, o: { c: [-0.6, 0.75, -4] }, fov: 54 },
  { t: 72.8, p: OJO, o: { c: [-0.6, 0.75, -4] }, fov: 54 },
  { t: 73.6, ...P_CERCA },
  // (adelanto) primer golpe, 39.9 → 40.0, segundo golpe, arriba para el tercero
  { t: GOLPES[1] + 0.05, ...P_CERCA },
  { t: GOLPES[1] + 0.5, ...ARRIBA },
  { t: 79.0, ...ARRIBA },
  // el letrero ya dice otra cosa
  { t: 79.9, p: OJO, o: PANEL_2, fov: 46 },
  { t: 82.3, p: OJO, o: PANEL_2, fov: 46 },
  { t: 83.2, p: OJO, o: PANEL_2, fov: 26 },
  { t: 84.3, p: OJO, o: PANEL_2, fov: 26 },
  // tu seguro
  { t: 84.95, ...SEG_CERCA },
  { t: 89.0, ...SEG_CERCA },
];

const ease = (k: number) => k * k * (3 - 2 * k);
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
const GRADOS = 180 / Math.PI;

/** yaw, pitch y distancia de una clave en t (los objetivos del mundo se mueven con el coche). */
const resolver = (c: Clave, t: number) => {
  const o = 'c' in c.o ? c.o.c : ([c.o.m[0], c.o.m[1], c.o.m[2] - zCoche(t)] as V);
  const dx = o[0] - c.p[0];
  const dy = o[1] - c.p[1];
  const dz = o[2] - c.p[2];
  const h = Math.hypot(dx, dz);
  return { yaw: Math.atan2(-dx, -dz) * GRADOS, pitch: Math.atan2(dy, h) * GRADOS, dist: Math.hypot(h, dy) };
};

const base = (t: number) => {
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1].t) i++;
  const a = K[i];
  const b = K[i + 1];
  const kk = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  const k = b.t - a.t < 0.75 ? ease(ease(kk)) : ease(kk);
  const ra = resolver(a, t);
  const rb = resolver(b, t);
  let yb = rb.yaw;
  while (yb - ra.yaw > 180) yb -= 360;
  while (yb - ra.yaw < -180) yb += 360;
  return {
    p: [mezcla(a.p[0], b.p[0], k), mezcla(a.p[1], b.p[1], k), mezcla(a.p[2], b.p[2], k)] as [number, number, number],
    yaw: mezcla(ra.yaw, yb, k),
    pitch: mezcla(ra.pitch, rb.pitch, k),
    fov: Math.exp(mezcla(Math.log(a.fov), Math.log(b.fov), k)),
    foco: Math.exp(mezcla(Math.log(ra.dist), Math.log(rb.dist), k)),
  };
};

const ruido = (t: number, s: number) => Math.sin(t * 0.73 + s) * 0.5 + Math.sin(t * 1.37 + s * 2.1) * 0.3 + Math.sin(t * 2.91 + s * 3.7) * 0.2;

/** Golpe en el techo: la mano brinca. */
const brinco = (t: number) => {
  let s = 0;
  for (const g of SACUDIDAS) {
    const d = t - g;
    if (d >= 0 && d < 0.5) s += Math.exp(-d * 9) * Math.sin(d * 48);
  }
  return s;
};

export const pose = (t: number): Pose => {
  const c = base(t);
  let lectura = 0;
  for (const l of LECTURAS) lectura = Math.max(lectura, suave(l.desde - 0.3, l.desde, t) * (1 - suave(l.hasta, l.hasta + 0.3, t)));
  const mano = 1 - 0.55 * lectura;
  // nervios: desde lo del techo, y más al final
  const tiembla = 0.25 * suave(43.0, 44.0, t) + 0.25 * suave(76.2, 77.0, t);
  const zoomK = 50 / c.fov;
  const freno = Math.sqrt(zoomK) * Math.max(1, zoomK * 0.45);
  const b = brinco(t);
  const sc = sacudidaCoche(t);
  const dYaw = (ruido(t, 1) * 0.55 * mano + tiembla * 0.5 * ruido(t * 9, 4)) / freno;
  const dPitch = (ruido(t, 2) * 0.4 * mano + tiembla * 0.6 * ruido(t * 11, 5) + b * 2.5) / freno + sc;
  const roll = ruido(t, 3) * 0.9 * mano + b * 1.2 + sc * 0.4;
  return {
    pos: [c.p[0] + ruido(t, 7) * 0.004 * mano, c.p[1] + ruido(t, 8) * 0.004 * mano + b * 0.008, c.p[2] + ruido(t, 9) * 0.004 * mano],
    yaw: c.yaw + dYaw,
    pitch: c.pitch + dPitch,
    roll,
    fov: c.fov,
    foco: c.foco,
  };
};
