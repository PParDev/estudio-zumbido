// Línea de tiempo de "Túnel de lavado · Parte 3" (canales/liminal/cintas/tunel-lavado-3/guion.md). Archivo puro.
//   A. Adelanto   video 0.0–3.0  = historia 36.0–39.0 (la palanca en N con tu mano encima; al fondo PONGA DRIVE)
//   B. Rebobinado video 3.0–4.0  = historia 39.0 → 4.0
//   C. La cinta   video 4.0–fin  = historia (palabras.json cayó en los tiempos del guion: no hace falta estirar)
// Retoma donde quedó la Parte 2: el coche quieto donde paró la banda, la puerta del copiloto un dedo abierta y la luz
// del techo prendida. La salida falsa y la de verdad son la misma gasolinera (salida.ts) puesta donde se acaba el túnel.
import { suave, zCoche as zCocheParte2 } from '../tunel-lavado-2/tiempos';
import { TUNEL } from '../tunel-lavado-1/escena/medidas';

export { suave };
export const FPS = 30;

/** [segundo del video, segundo del guion]: inicio real de cada frase (palabras.json) contra el del guion. */
export const ANCLAS: ReadonlyArray<readonly [number, number]> = [
  [4.0, 4.0],
  [93.5, 93.5],
];

export const DURACION = 93.5;
export const CUADROS = Math.round(DURACION * FPS);

export const ADELANTO = { desde: 0, hasta: 3.0, historia: 36.0 } as const;
export const REW = { desde: 3.0, hasta: 4.0, desdeHistoria: 39.0, hastaHistoria: 4.0 } as const;

const C_REW = Math.round(REW.desde * FPS);
const C_CINTA = Math.round(REW.hasta * FPS);
const N_REW = C_CINTA - C_REW;

export const cuadroRew = (cuadro: number) => (cuadro >= C_REW && cuadro < C_CINTA ? cuadro - C_REW : -1);

export const guionDe = (tv: number) => {
  const a = ANCLAS;
  if (tv <= a[0][0]) return a[0][1] + (tv - a[0][0]);
  for (let i = 0; i < a.length - 1; i++) {
    const [v0, g0] = a[i];
    const [v1, g1] = a[i + 1];
    if (tv <= v1) return g0 + ((tv - v0) * (g1 - g0)) / (v1 - v0);
  }
  const [vl, gl] = a[a.length - 1];
  return gl + (tv - vl);
};

export const tEscena = (cuadro: number): number => {
  if (cuadro < C_REW) return ADELANTO.historia + cuadro / FPS;
  if (cuadro < C_CINTA) return REW.desdeHistoria + ((REW.hastaHistoria - REW.desdeHistoria) * (cuadro - C_REW)) / (N_REW - 1);
  return guionDe(cuadro / FPS);
};
export const tVideo = (cuadro: number) => cuadro / FPS;

export const lineal = (tabla: ReadonlyArray<readonly [number, number]>, t: number) => {
  if (t <= tabla[0][0]) return tabla[0][1];
  for (let i = 0; i < tabla.length - 1; i++) {
    const [t0, v0] = tabla[i];
    const [t1, v1] = tabla[i + 1];
    if (t <= t1) return v0 + ((t - t0) * (v1 - v0)) / (t1 - t0);
  }
  return tabla[tabla.length - 1][1];
};
const escalon = <T,>(tabla: ReadonlyArray<readonly [number, T]>, t: number): T => {
  let v = tabla[0][1];
  for (const [ti, x] of tabla) if (t >= ti) v = x;
  return v;
};
const integral = (tabla: ReadonlyArray<readonly [number, number]>, hasta = 100, dt = 1 / 240) => {
  const n = Math.ceil(hasta / dt) + 1;
  const acum = new Float64Array(n);
  for (let i = 1; i < n; i++) acum[i] = acum[i - 1] + ((lineal(tabla, (i - 1) * dt) + lineal(tabla, i * dt)) / 2) * dt;
  return (t: number) => {
    const x = Math.min(n - 1, Math.max(0, t / dt));
    const i = Math.floor(x);
    return i >= n - 1 ? acum[n - 1] : acum[i] + (acum[i + 1] - acum[i]) * (x - i);
  };
};

// ── El coche: quieto hasta que sueltas todo (58.6); la banda te saca por la salida de verdad ─────────────────────────
export const Z_INICIO = zCocheParte2(100);
export const BANDA = { anda: 58.6, afuera: 72.4, para: 79.0 } as const;
/** La salida de verdad: al final del tramo donde está el coche (después de sus secadores). */
export const Z_SALIDA = -Math.ceil((-Z_INICIO + 0.5) / TUNEL.modulo) * TUNEL.modulo;
/** Lo que avanza la banda hasta que el frente del coche toca las tiras (70.0) y hasta "Estás afuera" (72.4). */
const VEL: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [BANDA.anda, 0],
  [59.6, 0.62],
  [72.4, 0.62],
  [76.0, 0.45],
  [BANDA.para, 0],
  [100, 0],
];
const recorrido = integral(VEL);
// el frente del coche llega a la salida a las 70.0: la banda se ajusta a eso
const ESCALA = (Z_INICIO - 2.3 - Z_SALIDA) / recorrido(70.0);
export const zCoche = (t: number) => Z_INICIO - recorrido(t) * ESCALA;
export const banda = (t: number) => recorrido(t) * ESCALA;
/** Cuánto ha salido el coche (centro, m desde la cortina; + afuera). */
export const afuera = (t: number) => Z_SALIDA - zCoche(t);

// ── La salida falsa: la cortina al fondo (en un hueco de la espuma) que a las 54.6 se aleja y se apaga ─────────────
export const FALSA = { z: Z_SALIDA - TUNEL.modulo, aleja: 54.6, apaga: 57.6 } as const;
/** Dónde se acaba el túnel (z del mundo) y cuánta luz tiene la gasolinera del otro lado; null: el túnel no se acaba. */
export const salida = (t: number): { z: number; luz: number } | null => {
  if (t < 19.0) return null;
  if (t < FALSA.apaga + 0.4) {
    const k = suave(FALSA.aleja, FALSA.apaga, t);
    return { z: FALSA.z - 190 * k * k, luz: (1 - suave(FALSA.apaga - 0.8, FALSA.apaga, t)) * suave(19.0, 21.0, t) };
  }
  if (t < 60.0) return null;
  return { z: Z_SALIDA, luz: 1 };
};

// ── Parcial (km) ─────────────────────────────────────────────────────────────────────────────────────────────────
const PARCIAL: ReadonlyArray<readonly [number, number]> = [
  [47.8, 43.6],
  [48.6, 46.0],
  [50.5, 60.0],
  [53.0, 80.0],
  [55.5, 100.0],
  [57.6, 110.0],
  [58.4, 112.6],
];
export const parcial = (t: number) => lineal(PARCIAL, t);
export const total = (t: number) => 108356.4 + parcial(t);
export const velParcial = (t: number) => (parcial(t + 0.05) - parcial(t - 0.05)) / 0.1;
/** OSD: congelado en 02:21 hasta que sales (72.4); afuera vuelve a correr (02:22 a las 90.0). */
export const hora = (t: number) => (t < 90.0 ? '02:21' : '02:22');
export const horaTablero = () => '2:21';

// ── El túnel ─────────────────────────────────────────────────────────────────────────────────────────────────────
/** Los cepillos de golpe mientras el panel se desespera (48–58). */
export const cepillosGiran = (t: number) => suave(48.3, 48.8, t) * (1 - suave(57.6, 58.6, t));
const giroAcum = integral([[0, 0], [48.3, 0], [48.8, 11], [57.6, 11], [58.6, 0], [100, 0]]);
export const giroCepillos = (t: number) => giroAcum(t);
export const pegados = (t: number) => suave(48.2, 48.9, t) * (1 - suave(57.4, 58.8, t));
const PANEL: ReadonlyArray<readonly [number, string]> = [
  [0, 'CEPILLOS'],
  [20.5, ''],
  [23.6, 'SALIDA >'],
  [28.5, 'PONGA|DRIVE'],
];
const DESESPERA = ['FRENE', 'ACELERE', 'ABRA'] as const;
export const panelTexto = (t: number) => {
  if (t >= 58.2) return '';
  if (t >= 48.0) {
    // alterna cada vez más rápido, con un apagón entre uno y otro
    const paso = t < 52 ? 0.42 : 0.3;
    const k = Math.floor((t - 48.0) / paso);
    const dentro = (t - 48.0) / paso - k;
    return dentro < 0.78 ? DESESPERA[k % 3] : '';
  }
  const txt = escalon(PANEL, t);
  // PONGA DRIVE parpadea
  if (txt === 'PONGA|DRIVE' && t > 30.0 && (t * 1.25) % 1 > 0.72) return '';
  return txt;
};

// ── Vidrios: la espuma se escurre (hueco al fondo), secado y tiras de la salida ────────────────────────────────────
export const espuma = (t: number) =>
  lineal(
    [
      [0, 0.95],
      [20.0, 0.95],
      [26.0, 0.38],
      [48.0, 0.34],
      [49.0, 0.5],
      [58.0, 0.45],
      [66.0, 0.4],
      [68.6, 0.0],
    ],
    t,
  );
export const espumaLados = (t: number) => lineal([[0, 0.95], [22.0, 0.92], [30.0, 0.6], [66.0, 0.5], [69.0, 0.0]], t);
export const hueco = (t: number) => suave(20.0, 26.0, t);
export const agua = (t: number) => suave(68.4, 69.0, t) * (1 - 0.6 * suave(73.0, 80.0, t));
export const tiras = (t: number) => suave(69.7, 70.0, t) * (1 - suave(71.6, 72.2, t));
const posSombra = (t: number) => lineal([[48.4, -0.6], [53.0, 0.4], [58.0, -0.3]], t);
export const sombraCepillos = (t: number) => ({ k: cepillosGiran(t), pos: posSombra(t) });

// ── La puerta del copiloto: la cierras al primer seguro (8.4); jalan desde afuera (12.8–20.0) ───────────────────────
export const CLAC = 8.4;
const TIRONES = [12.75, 13.6, 14.55, 15.7, 16.4, 17.55, 18.3, 19.4] as const;
export const tironPuerta = (t: number) => {
  let s = 0;
  for (const [i, t0] of TIRONES.entries()) {
    const d = t - t0;
    if (d >= 0 && d < 0.6) s += (0.55 + 0.25 * (i % 2)) * Math.sin(Math.min(1, d / 0.12) * Math.PI * 0.5) * Math.exp(-Math.max(0, d - 0.12) * 7);
  }
  return Math.min(1, s);
};
/** Apertura de la puerta (1: un dedo, como quedó; 0.28: al primer seguro, rendija fina). */
export const copiloto = (t: number) => {
  const cierra = suave(CLAC - 0.3, CLAC, t);
  const rebote = t > CLAC ? 0.06 * Math.exp(-(t - CLAC) * 10) * Math.sin((t - CLAC) * 40) : 0;
  const abre = 1 - 0.72 * cierra + rebote + 0.3 * tironPuerta(t);
  // la manija interior: la jalas (6.6–8.4); luego la sostienes
  const manija = suave(6.6, 7.2, t) * (1 - 0.6 * suave(CLAC, CLAC + 0.4, t)) + 0.25 * tironPuerta(t);
  return { manija: Math.min(1, manija), abre };
};
/** La luz del techo se queda prendida: la puerta nunca cierra del todo. */
export const domo = () => 1;
export const ganancia = () => 0.92;

// ── Tu mano: manija (6.0–21), palanca (28.5–47), volante (58–61) ──────────────────────────────────────────────────
export type ManoTramo = 'manija' | 'palanca' | 'volante' | null;
export const tramoMano = (t: number): ManoTramo => (t >= 5.9 && t < 21.6 ? 'manija' : t >= 28.6 && t < 47.6 ? 'palanca' : t >= 57.8 && t < 61.4 ? 'volante' : null);

// ── Afuera ───────────────────────────────────────────────────────────────────────────────────────────────────────
/** Corte de cinta al bajar del coche. */
export const BAJAS = 80.1;
/** El asiento del copiloto mojado: se ve hasta afuera. */
export const asientoMojado = (t: number) => t > 79.5;
/** Detalle escondido en la pantalla del kiosco (sin narrar). */
export const DETALLE = { desde: 74.0, hasta: 76.0 } as const;

// ── Cámara en la mano ────────────────────────────────────────────────────────────────────────────────────────────
export const SACUDIDAS: ReadonlyArray<readonly [number, number]> = [
  [CLAC, 0.8],
  ...TIRONES.map((x) => [x, 0.35] as const),
  [48.3, 0.6],
  [BANDA.anda, 0.5],
  [70.0, 0.4],
];
export const sacudidaCoche = (t: number) => {
  let s = 0;
  for (const [t0, a] of [[48.3, 0.9], [BANDA.anda, 1.2], [70.0, 0.5], [72.3, -0.6]] as const) {
    const d = t - t0;
    if (d >= 0 && d < 1.2) s += a * Math.exp(-d * 5) * Math.sin(d * 22);
  }
  return s;
};
/** Lecturas de cerca (la mano se calma): manija, panel, palanca, reloj y kiosco, parcial, asiento. */
export const LECTURAS = [
  { desde: 23.6, hasta: 28.0 },
  { desde: 30.5, hasta: 40.0 },
  { desde: 74.0, hasta: 76.2 },
  { desde: 76.6, hasta: 80.0 },
  { desde: 90.6, hasta: 92.5 },
] as const;

// ── Texto en cinta ───────────────────────────────────────────────────────────────────────────────────────────────
export const DESGARROS: ReadonlyArray<{ inicio: number; fin: number }> = [{ inicio: BAJAS - 0.2, fin: BAJAS + 0.25 }];
/** La historia termina: sin "PARTE n DE 3" (nunca llega). */
export const PARTE = { desde: 999, hasta: 999, texto: '' } as const;
export const CINTA = 'CINTA 3/3';
export const REC_OFF = { ruido: 92.5, negro: 92.75 } as const;
export const FIN_TEXTO = 92.5;
