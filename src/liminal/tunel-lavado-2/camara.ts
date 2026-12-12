// Recorrido de la videocámara de "Túnel de lavado · Parte 2" (guion.md), en segundos del guion. Mismo sistema que la
// Parte 1: posiciones en coordenadas del COCHE (la cámara va en tu mano); cada clave mira a un objetivo del coche ({c})
// o del mundo ({m}, se pasa al coche con zCoche(t), así el otro coche y la tarjeta se quedan en cuadro aunque avances).
// yaw 0 mira al frente (−z), + a la izquierda; pitch + arriba. Encuadres siempre con algo del coche: tablero, postes,
// marcos de las ventanas, asientos.
import type { Pose } from '../tunel-lavado-1/escena/tipos';
import { CUADRO, DOMO, MANIJA, OJO, PARCIAL_POS, PUERTAS, SEGURO_POS } from '../tunel-lavado-1/escena/medidas';
import { OTRO } from '../tunel-lavado-1/escena/otroCoche';
import { LECTURAS, OTRO_X, OTRO_Z, SACUDIDAS, sacudidaCoche, suave, TARJETA, zCoche } from './tiempos';

type V = readonly [number, number, number];
type Objetivo = { c: V } | { m: V };
type Clave = { t: number; p: V; o: Objetivo; fov: number };

const enCuadro = (x: number, y: number): V => {
  const a = CUADRO.inclina;
  return [CUADRO.x + x, CUADRO.y + y * Math.cos(a), CUADRO.z + y * Math.sin(a)];
};
const PARCIAL = enCuadro(PARCIAL_POS.x, PARCIAL_POS.y);
const NORMAL_CUADRO: V = [0, -Math.sin(CUADRO.inclina), Math.cos(CUADRO.inclina)];
const desde = (o: V, n: V, d: number, dy = 0): V => [o[0] + n[0] * d, o[1] + n[1] * d + dy, o[2] + n[2] * d];
const P_CERCA: Omit<Clave, 't'> = { p: desde(PARCIAL, NORMAL_CUADRO, 0.28, 0.01), o: { c: PARCIAL }, fov: 24 };
const ADELANTE: Omit<Clave, 't'> = { p: OJO, o: { c: [-1.3, 0.35, -12] }, fov: 56 };

const SEG: Objetivo = { c: [SEGURO_POS.conductor[0], SEGURO_POS.conductor[1] + 0.015, SEGURO_POS.conductor[2]] };
const SEG_P: V = [-0.52, 1.13, 0.42];
// un poco abajo del botón: del pulgar solo entra la punta
const SEG_BAJO: Objetivo = { c: [SEGURO_POS.conductor[0], SEGURO_POS.conductor[1] - 0.004, SEGURO_POS.conductor[2]] };
const AGUJERO: Objetivo = { c: [SEGURO_POS.copiloto[0], SEGURO_POS.copiloto[1] + 0.004, SEGURO_POS.copiloto[2]] };
/** Del otro coche (al mundo). */
const otro = (p: V): Objetivo => ({ m: [OTRO_X + p[0], p[1], OTRO_Z + p[2]] });
const OTRO_CENTRO = otro([0, 1.0, 0]);
// (arriba del espejo lateral derecho, que si no tapa el tablero del otro coche)
const P_LADO: V = [-0.05, 1.22, 0.3];
// entre los asientos, detrás de las cabeceras de adelante (la del copiloto ya no tapa la vista atrás)
const P_ATRAS: V = [0.02, 1.22, 0.8];
// la puerta del copiloto entreabierta: su orilla de atrás contra la luz del marco
const P_PUERTA: V = [0.08, 1.1, -0.12];
const ORILLA: Objetivo = { c: [0.86, 0.8, PUERTAS.zB] };

const K: Clave[] = [
  // (adelanto = 48–51) · tu seguro sube a tirones; el pulgar lo detiene
  { t: 4.0, p: SEG_P, o: SEG, fov: 30 },
  { t: 7.8, p: SEG_P, o: SEG, fov: 30 },
  // (cerrado: el botón, la punta del pulgar con su uña y la moldura)
  { t: 8.6, p: SEG_P, o: SEG_BAJO, fov: 15 },
  { t: 11.2, p: SEG_P, o: SEG_BAJO, fov: 15 },
  // arriba: el hundido camina a la orilla izquierda
  // (abajo del cuadro, el marco de la ventana del conductor y el poste B; arriba, el forro con el hundido)
  { t: 12.2, p: [-0.36, 1.02, 0.6], o: { c: [-0.58, 1.24, 0.42] }, fov: 64 },
  { t: 13.4, p: [-0.36, 1.02, 0.6], o: { c: [-0.6, 1.24, 0.46] }, fov: 64 },
  { t: 15.6, p: [-0.36, 1.02, 0.6], o: { c: [-0.74, 1.2, 0.74] }, fov: 64 },
  { t: 16.45, p: [-0.36, 1.02, 0.6], o: { c: [-0.76, 1.2, 0.76] }, fov: 64 },
  // golpe pesado afuera, abajo, del lado del conductor
  { t: 16.95, p: [-0.4, 1.1, 0.4], o: { c: [-0.86, 0.95, 0.5] }, fov: 52 },
  { t: 18.7, p: [-0.4, 1.1, 0.4], o: { c: [-0.86, 0.98, 0.55] }, fov: 52 },
  // rodea el coche: una palma por vidrio
  // (volteas entre los dos asientos, detrás de las cabeceras, para que no tapen los vidrios de atrás)
  { t: 19.5, p: [-0.05, 1.2, 0.95], o: { c: [-0.86, 1.16, 1.0] }, fov: 52 },
  { t: 21.0, p: [-0.05, 1.2, 0.95], o: { c: [-0.86, 1.16, 1.0] }, fov: 52 },
  { t: 21.8, p: [0.0, 1.2, 0.8], o: { c: [0, 1.15, 1.72] }, fov: 56 },
  { t: 23.6, p: [0.0, 1.2, 0.8], o: { c: [0, 1.15, 1.72] }, fov: 56 },
  { t: 24.3, p: [0.0, 1.2, 0.8], o: { c: [0.86, 1.16, 1.02] }, fov: 52 },
  { t: 25.8, p: [0.0, 1.2, 0.8], o: { c: [0.86, 1.16, 1.02] }, fov: 52 },
  { t: 26.4, p: [-0.2, 1.13, 0.35], o: { c: [0.86, 1.12, 0.12] }, fov: 48 },
  { t: 28.9, p: [-0.2, 1.13, 0.35], o: { c: [0.86, 1.12, 0.14] }, fov: 48 },
  // la puerta del copiloto: no hay botón
  { t: 29.9, p: [0.15, 1.1, 0.25], o: AGUJERO, fov: 38 },
  { t: 31.4, p: [0.35, 1.08, 0.3], o: AGUJERO, fov: 26 },
  { t: 33.9, p: [0.35, 1.08, 0.3], o: AGUJERO, fov: 26 },
  // la banda vuelve a andar; el parcial con ella
  { t: 34.6, ...ADELANTE },
  { t: 37.6, ...ADELANTE },
  { t: 37.95, ...P_CERCA },
  { t: 40.6, ...P_CERCA },
  { t: 41.3, ...ADELANTE },
  { t: 43.0, ...ADELANTE },
  // adelante, en el otro carril, el otro coche
  { t: 44.2, p: [-0.3, 1.18, 0.32], o: OTRO_CENTRO, fov: 46 },
  { t: 51.0, p: [-0.3, 1.18, 0.32], o: OTRO_CENTRO, fov: 46 },
  // pasas a su lado: su parcial, los asientos, el techo, la videocámara
  // de lado: el sedán con la puerta abierta y adentro (el cuadro se ve a 61-63)
  { t: 52.4, p: P_LADO, o: otro([-0.75, 1.0, 0.1]), fov: 40 },
  { t: 54.9, p: P_LADO, o: otro([-0.6, 0.95, 0.35]), fov: 38 },
  { t: 55.6, p: P_LADO, o: otro(OTRO.asientoAtras), fov: 36 },
  { t: 57.0, p: P_LADO, o: otro(OTRO.asientoAtras), fov: 36 },
  { t: 57.6, p: P_LADO, o: otro(OTRO.techo), fov: 36 },
  { t: 59.2, p: P_LADO, o: otro(OTRO.techo), fov: 36 },
  { t: 59.9, p: P_LADO, o: otro(OTRO.camara), fov: 24 },
  { t: 62.0, p: P_LADO, o: otro(OTRO.camara), fov: 18 },
  { t: 63.6, p: P_LADO, o: otro(OTRO.camara), fov: 18 },
  // lo dejas atrás: la tarjeta al fondo; su luz se apaga (por la ventana de atrás)
  // (te asomas entre los dos asientos, detrás de la cabecera del copiloto: por la ventana de atrás derecha)
  { t: 64.5, p: P_ATRAS, o: { m: TARJETA.pos }, fov: 30 },
  { t: 66.0, p: P_ATRAS, o: { m: TARJETA.pos }, fov: 30 },
  { t: 66.7, p: P_ATRAS, o: OTRO_CENTRO, fov: 46 },
  { t: 68.3, p: P_ATRAS, o: OTRO_CENTRO, fov: 46 },
  // un carril otra vez; espuma; todo se para
  { t: 69.2, ...ADELANTE },
  { t: 72.6, ...ADELANTE },
  // el vidrio del copiloto, junto a la manija
  { t: 73.4, p: [-0.05, 1.12, 0.3], o: { c: [0.86, 1.06, 0.28] }, fov: 42 },
  { t: 79.4, p: [-0.05, 1.12, 0.3], o: { c: [0.86, 1.06, 0.3] }, fov: 42 },
  // la manija interior se levanta sola
  { t: 80.1, p: [0.05, 1.1, 0.15], o: { c: [0.84, MANIJA.y, PUERTAS.z0 + MANIJA.zDelantera + 0.06] }, fov: 34 },
  { t: 81.7, p: [0.05, 1.1, 0.15], o: { c: [0.84, MANIJA.y, PUERTAS.z0 + MANIJA.zDelantera + 0.06] }, fov: 34 },
  // la puerta se separa un dedo: la línea de luz en la orilla de atrás
  { t: 82.5, p: P_PUERTA, o: ORILLA, fov: 56 },
  { t: 84.2, p: P_PUERTA, o: ORILLA, fov: 56 },
  // y se prende la luz de adentro: la cámara sube a la lámpara y vuelve a la puerta
  { t: 84.9, p: [-0.12, 1.12, 0.3], o: { c: [DOMO[0], DOMO[1], DOMO[2]] }, fov: 62 },
  { t: 85.9, p: [-0.12, 1.12, 0.3], o: { c: [DOMO[0] + 0.05, DOMO[1], DOMO[2]] }, fov: 62 },
  { t: 86.8, p: P_PUERTA, o: { c: [0.86, 0.9, PUERTAS.zB] }, fov: 64 },
  { t: 89.0, p: P_PUERTA, o: { c: [0.86, 0.9, PUERTAS.zB] }, fov: 64 },
];

const ease = (k: number) => k * k * (3 - 2 * k);
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
const GRADOS = 180 / Math.PI;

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

const brinco = (t: number) => {
  let s = 0;
  for (const [g, f] of SACUDIDAS) {
    const d = t - g;
    if (d >= 0 && d < 0.5) s += f * Math.exp(-d * 9) * Math.sin(d * 48);
  }
  return s;
};

export const pose = (t: number): Pose => {
  const c = base(t);
  let lectura = 0;
  for (const l of LECTURAS) lectura = Math.max(lectura, suave(l.desde - 0.3, l.desde, t) * (1 - suave(l.hasta, l.hasta + 0.3, t)));
  const mano = 1 - 0.55 * lectura;
  // nervios todo el tiempo, más desde el golpe en el vidrio
  const tiembla = 0.3 + 0.25 * suave(74.4, 75.2, t);
  const zoomK = 50 / c.fov;
  const freno = Math.sqrt(zoomK) * Math.max(1, zoomK * 0.45);
  const b = brinco(t);
  const sc = sacudidaCoche(t);
  const dYaw = (ruido(t, 1) * 0.55 * mano + tiembla * 0.5 * ruido(t * 9, 4) * mano) / freno;
  const dPitch = (ruido(t, 2) * 0.4 * mano + tiembla * 0.6 * ruido(t * 11, 5) * mano + b * 2.5) / freno + sc;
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
