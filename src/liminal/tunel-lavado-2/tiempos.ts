// Línea de tiempo de "Túnel de lavado · Parte 2" (canales/liminal/cintas/tunel-lavado-2/guion.md). Archivo puro.
//   A. Adelanto   video 0.0–3.0  = historia 48.0–51.0 (el otro coche con las cuatro puertas abiertas)
//   B. Rebobinado video 3.0–4.0  = historia 51.0 → 4.0
//   C. La cinta   video 4.0–fin  = historia según ANCLAS (los tiempos del guion se estiran para seguir a la voz)
// Retoma donde quedó la Parte 1: el coche quieto donde paró la banda, el parcial en 040.0, el seguro subiendo.
import { suave, zCoche as zCocheParte1 } from '../tunel-lavado-1/tiempos';
import { SEGURO_POS, SEGURO_SUBE, TRAMO, TUNEL } from '../tunel-lavado-1/escena/medidas';

export { suave };
export const FPS = 30;

/** [segundo del video, segundo del guion]: inicio real de cada frase (palabras.json) contra el del guion. */
export const ANCLAS: ReadonlyArray<readonly [number, number]> = [
  [4.0, 4.0],
  [88.5, 88.5],
];

export const DURACION = 88.5;
export const CUADROS = Math.round(DURACION * FPS);

export const ADELANTO = { desde: 0, hasta: 3.0, historia: 48.0 } as const;
export const REW = { desde: 3.0, hasta: 4.0, desdeHistoria: 51.0, hastaHistoria: 4.0 } as const;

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

const lineal = (tabla: ReadonlyArray<readonly [number, number]>, t: number) => {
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
/** Integral de una tabla lineal (paso fino, se calcula una vez). */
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

// ── El coche: quieto hasta que la banda vuelve a andar (34.4); al final se para en seco (72.0) ────────────────────
export const Z_INICIO = zCocheParte1(200);
export const BANDA = { anda: 34.4, para: 72.0 } as const;
/** Al final el coche queda con los cepillos del tramo 4 contra el cofre (z del coche a las 72.0). */
const Z_FIN = -4 * TUNEL.modulo + TRAMO.cepillos + 2.5;
const VEL_BASE: ReadonlyArray<readonly [number, number]> = [
  [BANDA.anda, 0],
  [34.9, 0.85],
  [50.5, 0.85],
  [52.5, 0.3],
  [59.0, 0.3],
  [60.0, 0.2],
  [63.5, 0.2],
];
// la última velocidad se calcula para que el coche quede donde debe a las 72.0
const recorridoBase = integral([...VEL_BASE, [100, 0.2]])(63.5);
const V_FIN = (Z_INICIO - Z_FIN - recorridoBase - 0.1) / 7.7;
const VEL: ReadonlyArray<readonly [number, number]> = [...VEL_BASE, [64.5, V_FIN], [71.4, V_FIN], [BANDA.para, 0], [100, 0]];
const recorrido = integral([[0, 0], ...VEL]);
export const zCoche = (t: number) => Z_INICIO - recorrido(t);
/** Avance de la banda (para los rodillos del piso). */
export const banda = (t: number) => recorrido(t);
/** Sacudidas del coche (cabeceo, grados): golpe abajo, la banda que arranca y el paro en seco. */
export const sacudidaCoche = (t: number) => {
  let s = 0;
  for (const [t0, a] of [[16.6, 0.5], [BANDA.anda, 1.6], [BANDA.para, -1.4]] as const) {
    const d = t - t0;
    if (d >= 0 && d < 1.2) s += a * Math.exp(-d * 5) * Math.sin(d * 22);
  }
  return s;
};

// ── El otro coche y el tramo de dos carriles ─────────────────────────────────────────────────────────────────────
/** Segundo en que la cámara pasa junto al centro del otro coche. */
const T_JUNTO = 62.0;
export const OTRO_X = 3.4;
export const OTRO_Z = zCoche(T_JUNTO) + 0.35;
/** Dos carriles en el tramo 3 del túnel (sin cepillos ni arcos). */
export const CARRIL2 = { z0: -3 * TUNEL.modulo, z1: -4 * TUNEL.modulo, x: OTRO_X } as const;
/** La tarjeta enmicada, en la pared del fondo del otro carril, atrás del otro coche. */
export const TARJETA = { pos: [OTRO_X + TUNEL.x - 0.006, 1.62, OTRO_Z + 0.3] as const, giro: -Math.PI / 2, ancho: 0.45 } as const;
export const OPCIONES_TUNEL = { placa: false, carril2: CARRIL2, tarjeta: TARJETA } as const;
/** Su luz de adentro se apaga a las 67.6 (con un parpadeo). */
export const LUZ_OTRO = 67.6;
export const luzOtro = (t: number) => (t < LUZ_OTRO ? 1 : t < LUZ_OTRO + 0.07 ? 0.25 : t < LUZ_OTRO + 0.13 ? 0.8 : 0);
/** Detalle escondido (sin narrar). */
export const DETALLE = { desde: 64.5, hasta: 66.0 } as const;

// ── Parcial (km) ─────────────────────────────────────────────────────────────────────────────────────────────────
const PARCIAL: ReadonlyArray<readonly [number, number]> = [
  [BANDA.anda, 40.0],
  [39.3, 41.0],
  [41.0, 41.0],
  [52.0, 42.0],
  [64.0, 43.0],
  [BANDA.para, 43.6],
];
export const parcial = (t: number) => lineal(PARCIAL, t);
export const total = (t: number) => 108356.4 + parcial(t);
export const velParcial = (t: number) => (parcial(t + 0.05) - parcial(t - 0.05)) / 0.1;
export const hora = () => '02:21';
export const horaTablero = () => '2:21';

// ── El túnel ─────────────────────────────────────────────────────────────────────────────────────────────────────
export const cepillosGiran = (t: number) => suave(34.5, 35.1, t) * (1 - suave(40.4, 41.0, t)) + (t < BANDA.para ? suave(70.2, 70.7, t) : 0);
const giroAcum = integral([[0, 0], [34.5, 0], [35.1, 9], [40.4, 9], [41.0, 0], [70.2, 0], [70.7, 9], [71.99, 9], [72.0, 0], [100, 0]]);
export const giroCepillos = (t: number) => giroAcum(t);
export const pegados = (t: number) => suave(34.4, 35.6, t) * (1 - suave(40.3, 41.5, t)) + suave(70.0, 71.2, t);
export const PANEL: ReadonlyArray<readonly [number, string]> = [
  [0, 'ABRA LAS|PUERTAS'],
  [BANDA.anda, 'JABÓN'],
  [41.0, 'SECADO'],
  [47.0, ''],
  [68.4, 'JABÓN'],
  [70.4, 'CEPILLOS'],
];
export const panelTexto = (t: number) => escalon(PANEL, t);

// ── Vidrios ──────────────────────────────────────────────────────────────────────────────────────────────────────
export const espuma = (t: number) =>
  lineal(
    [
      [0, 0.82],
      [34.6, 0.82],
      [35.6, 0.97],
      [41.2, 0.97],
      [44.0, 0.6],
      [47.5, 0.3],
      [51.0, 0.06],
      [53.0, 0],
      [68.6, 0],
      [70.4, 0.95],
    ],
    t,
  );
export const espumaLados = (t: number) =>
  lineal(
    [
      [0, 0.9],
      [34.6, 0.9],
      [36.0, 0.97],
      [42.0, 0.97],
      [44.8, 0.55],
      [48.5, 0.2],
      [51.5, 0],
      [68.9, 0],
      [70.8, 0.95],
    ],
    t,
  );
export const hueco = (t: number) => 1 - suave(34.6, 35.6, t);
export const agua = (t: number) =>
  Math.max(suave(34.4, 34.8, t) * (1 - suave(36.0, 37.0, t)), suave(38.6, 39.0, t) * (1 - suave(41.5, 43.0, t)) * 0.9, suave(68.6, 69.0, t) * (1 - suave(70.2, 71.0, t)));
const posSombra = (t: number) => (t < 55 ? lineal([[35.0, -1], [40.5, 1]], t) : lineal([[70.2, -1], [72.0, -0.45]], t));
export const sombraCepillos = (t: number) => ({ k: cepillosGiran(t), pos: posSombra(t) });

/** Palmas en la espuma: una por vidrio, en este orden; la espuma nueva las borra (35–37). */
export const PALMAS = { atrasIzq: 20.0, medallon: 22.0, atrasDer: 24.5, copiloto: 26.5 } as const;
const palma = (t: number, t0: number) => suave(t0, t0 + 0.3, t) * (1 - suave(35.2, 37.0, t));
export const palmas = (t: number) => ({
  atrasIzq: palma(t, PALMAS.atrasIzq),
  medallon: palma(t, PALMAS.medallon),
  atrasDer: palma(t, PALMAS.atrasDer),
  copiloto: palma(t, PALMAS.copiloto),
});
/** Un golpe con los nudillos en el vidrio del copiloto, junto a la manija. */
export const GOLPE_VIDRIO = 74.4;
export const nudillos = (t: number) => suave(GOLPE_VIDRIO - 0.02, GOLPE_VIDRIO + 0.06, t);

// ── Lo del techo: el último pie (arriba de ti) se levanta y los pasos van a la orilla izquierda ─────────────────────
type Paso = { t: number; x: number; z: number; hondo: number; suelta: number };
const PASOS: ReadonlyArray<Paso> = [
  { t: -10, x: -0.36, z: 0.36, hondo: 0.075, suelta: 12.4 },
  { t: 12.5, x: -0.48, z: 0.5, hondo: 0.062, suelta: 13.6 },
  { t: 13.5, x: -0.58, z: 0.66, hondo: 0.06, suelta: 14.5 },
  { t: 14.4, x: -0.68, z: 0.55, hondo: 0.056, suelta: 15.3 },
  { t: 15.2, x: -0.76, z: 0.78, hondo: 0.05, suelta: 15.9 },
];
export const GOLPE_PISO = 16.6;
export const abolladuras = (t: number): Array<[number, number, number, number]> => {
  const out: Array<[number, number, number, number]> = [];
  for (const p of PASOS) {
    if (t < p.t) continue;
    const d = t - p.t;
    let h = Math.min(1, d / 0.1) * (1 + 0.18 * Math.exp(-d * 9) * Math.sin(d * 30));
    if (t > p.suelta) h *= 0.18 + 0.82 * Math.exp(-(t - p.suelta) / 0.18);
    if (h > 0.01) out.push([p.x, p.z, 0.12, p.hondo * h]);
  }
  return out;
};

// ── Tu seguro: sube a tirones; tu pulgar lo baja y lo sostiene; tiembla; se queda quieto ────────────────────────────
const TIRONES = [4.5, 5.3, 6.0, 6.8, 7.5] as const;
export const PULGAR = { llega: 7.6, toca: 8.3, abajo: 8.75, quieto: 10.6, suelta: 12.6 } as const;
export const seguroConductor = (t: number) => {
  let s = 0.55;
  for (const tj of TIRONES) s += 0.06 * suave(tj, tj + 0.12, t);
  s *= 1 - suave(PULGAR.toca, PULGAR.abajo, t);
  const tiembla = suave(PULGAR.abajo, PULGAR.abajo + 0.15, t) * (1 - suave(PULGAR.quieto - 0.4, PULGAR.quieto, t));
  return s + tiembla * 0.1 * Math.max(0, Math.sin(t * 47) * Math.sin(t * 13.3 + 1));
};
/** Punta del pulgar (coordenadas del coche): llega desde adelante y adentro y se queda sobre el botón. */
export const mano = (t: number) => {
  const S = SEGURO_POS.conductor;
  const llega = suave(PULGAR.llega, PULGAR.toca, t) * (1 - suave(PULGAR.suelta, PULGAR.suelta + 0.5, t));
  const arriba = S[1] + 0.003 + SEGURO_SUBE * seguroConductor(t) + 0.0012;
  const fuera = 1 - llega;
  return {
    visible: t > PULGAR.llega && t < PULGAR.suelta + 0.5,
    punta: [S[0] + 0.004 + fuera * 0.07, arriba + fuera * 0.05, S[2] - fuera * 0.12] as [number, number, number],
  };
};

// ── Puerta del copiloto y luz del techo ──────────────────────────────────────────────────────────────────────────
export const MANIJA_SUBE = 80.5;
export const CLAC = 81.8;
export const LUZ_TECHO = 84.2;
export const copiloto = (t: number) => ({
  manija: suave(MANIJA_SUBE - 0.1, MANIJA_SUBE + 0.45, t),
  abre: suave(CLAC, CLAC + 0.12, t) * (1 + 0.15 * Math.exp(-Math.max(0, t - CLAC - 0.12) * 8) * Math.sin(Math.max(0, t - CLAC) * 30)),
});
export const domo = (t: number) => (t < LUZ_TECHO ? 0 : t < LUZ_TECHO + 0.05 ? 0.4 : t < LUZ_TECHO + 0.09 ? 0.15 : suave(LUZ_TECHO + 0.09, LUZ_TECHO + 0.2, t));
/** La cámara baja un poco la ganancia cuando se prende la luz de adentro. */
export const ganancia = (t: number) => 1 - 0.1 * suave(LUZ_TECHO + 0.1, LUZ_TECHO + 0.8, t);

// ── Cámara en la mano ────────────────────────────────────────────────────────────────────────────────────────────
/** Golpes que hacen brincar la mano: [segundo, fuerza]. */
export const SACUDIDAS: ReadonlyArray<readonly [number, number]> = [
  [GOLPE_PISO, 1.0],
  [BANDA.anda, 0.8],
  [BANDA.para, 1.0],
  [GOLPE_VIDRIO, 0.6],
  [CLAC, 0.45],
];
/** Lecturas de cerca (la mano se calma): seguro, agujero, parcial, su parcial, videocámara, tarjeta, manija. */
export const LECTURAS = [
  { desde: 4.4, hasta: 11.0 },
  { desde: 30.2, hasta: 33.6 },
  { desde: 38.0, hasta: 40.6 },
  { desde: 52.8, hasta: 54.9 },
  { desde: 59.8, hasta: 63.6 },
  { desde: 64.5, hasta: 66.0 },
  { desde: 80.2, hasta: 83.0 },
] as const;

// ── Texto en cinta ───────────────────────────────────────────────────────────────────────────────────────────────
export const DESGARROS: ReadonlyArray<{ inicio: number; fin: number }> = [];
export const PARTE = { desde: 87.75, hasta: 88.5, texto: 'PARTE 2 DE 3' } as const;
export const CINTA = 'CINTA 2/3';
export const REC_OFF = { ruido: 87.5, negro: 87.7 } as const;
export const COLA_KARAOKE = 0.3;
export const FIN_TEXTO = 87.5;
