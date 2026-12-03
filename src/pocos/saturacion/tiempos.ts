// Línea de tiempo de "Buzo de saturación" (canales/pocos/videos/saturacion/guion.md). Archivo puro: sin React ni three.
// Copia adaptada de src/pocos/aerogenerador/tiempos.ts.
//
//   A. Adelanto    video 0.0–2.5   = historia 59.3–61.8 (manos en la válvula, en el fondo)
//   B. Apagado     2.5: 2 cuadros congelados, negro hasta 3.2; sobreexpuesto que se asienta hasta 3.8
//   C. Salto       34.75: 2 cuadros congelados, negro hasta 35.3; subexpuesto que se asienta hasta 35.9
export const FPS = 30;
export const DURACION = 88.0;
export const CUADROS = Math.round(DURACION * FPS); // 2640

export const ADELANTO = { hasta: 2.5, historia: 59.3 } as const;
export const APAGADOS = [
  { congela: 2.5, enciende: 3.2, asienta: 3.8, desde: 2.4 },
  { congela: 34.75, enciende: 35.3, asienta: 35.9, desde: 0.25 },
] as const;

const c = (s: number) => Math.round(s * FPS);

/** ¿Cámara apagada (cuadro negro)? */
export const enNegro = (cuadro: number) => APAGADOS.some((a) => cuadro >= c(a.congela) + 2 && cuadro < c(a.enciende));

/** Cuadro "efectivo": los 2 cuadros del apagado repiten el anterior (imagen congelada). */
export const cuadroEfectivo = (cuadro: number) => {
  for (const a of APAGADOS) {
    const k = c(a.congela);
    if (cuadro === k || cuadro === k + 1) return k - 1;
  }
  return cuadro;
};

/** Segundos de la historia que se ven en el cuadro del video. */
export const tEscena = (cuadro: number): number => {
  const k = cuadroEfectivo(cuadro);
  if (k < c(ADELANTO.hasta)) return ADELANTO.historia + k / FPS;
  return k / FPS;
};

export const tVideo = (cuadro: number) => cuadro / FPS;

export const suave = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

// ── Estado del lugar ─────────────────────────────────────────────────────────────────────────────────────────────
/** Cuándo entras al mar (la escena cambia de la campana al fondo, tapada por las burbujas). */
export const ZAMBULLIDA = 48.4;
export const enAgua = (t: number) => t >= ZAMBULLIDA - 1e-6;
/** El traje: en la cámara, ropa cómoda y guante ligero; antes de cruzar la escotilla ya traes el traje. */
export const conTraje = (t: number) => t >= 27.5;
/** Casco: 0 sin casco → 1 puesto (baja 33.2–33.9). */
export const visor = (t: number) => (t < 33.1 ? 0 : Math.max(0.001, suave(33.1, 33.9, t)));
/** Burbujas blancas de la zambullida. */
export const espuma = (t: number) => (t < 48.3 ? 0 : suave(48.3, 48.42, t) * (1 - suave(48.6, 49.5, t)));
/** Lámpara del casco (0–1): apagada 63.0–66.3; tiembla al final. */
export const lampara = (t: number) => {
  if (t >= 63.0 - 1e-6 && t < 66.3 - 1e-6) return 0;
  const tiembla = suave(76.8, 77.5, t);
  const f = Math.sin(t * 23.0) * Math.sin(t * 7.1) + 0.6 * Math.sin(t * 41.0);
  return 1 - tiembla * (0.08 + 0.07 * f) - 0.45 * suave(82.5, 86.5, t);
};
/** Puerta de la esclusa de comida (0 cerrada, 1 abierta) y giro del volante (grados). */
export const puertaEsclusa = (t: number) => suave(21.5, 22.25, t);
export const volanteEsclusa = (t: number) => 80 * suave(20.6, 21.0, t) + 80 * suave(21.12, 21.45, t);
/** Charola: 0 adentro, 1 afuera en la mano, 2 en la repisa. */
export const charola = (t: number) => suave(22.6, 23.7, t) + suave(24.2, 25.0, t);
/** Escotilla del piso de la campana (grados). */
export const escotillaPiso = (t: number) => 98 * suave(40.9, 41.95, t);
export const seguros = (t: number) => suave(40.3, 40.75, t);
/** Segundo en que la mano toca el agua. */
export const TOCA_AGUA = 44.0;
/** Vaivén del volante de la válvula: grados que jalan las manos (agarradas) y vuelta acumulada. */
const CICLO = 1.15;
export const girando = (t: number) => (t >= 59.2 && t < 62.4) || (t >= 67.5 && t < 69.5);
export const jalon = (t: number) => {
  if (!girando(t)) return { ang: 0, vuelta: t < 59.2 ? 0 : t < 67.5 ? 126 : 210, suelta: 0 };
  const t0 = t < 63 ? 59.2 : 67.5;
  const base = t < 63 ? 0 : 126;
  const u = (t - t0) / CICLO;
  const n = Math.floor(u);
  const f = u - n;
  const tira = suave(0, 0.62, f);
  const vuelve = suave(0.66, 0.98, f);
  return { ang: 42 * (tira - vuelve), vuelta: base + 42 * (n + tira), suelta: Math.sin(Math.PI * vuelve) };
};
/** Color del mar tras la ventana mientras baja la campana (lineal). */
const MAR: Array<[number, [number, number, number]]> = [
  [35.3, [0.2, 0.62, 0.72]],
  [36.4, [0.12, 0.48, 0.68]],
  [37.1, [0.04, 0.27, 0.55]],
  [37.9, [0.01, 0.075, 0.22]],
  [38.9, [0.0, 0.0015, 0.004]],
  [99, [0.0, 0.001, 0.003]],
];
export const colorMar = (t: number): [number, number, number] => {
  for (let i = 0; i < MAR.length - 1; i++) {
    const [ta, a] = MAR[i];
    const [tb, b] = MAR[i + 1];
    if (t <= tb) {
      const k = suave(ta, tb, t);
      return [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), mezcla(a[2], b[2], k)];
    }
  }
  return MAR[MAR.length - 1][1];
};

// ── Exposición automática y ganancia (curva a mano, determinista) ────────────────────────────────────────────────
const encendido = (tv: number) => {
  for (const a of APAGADOS) {
    if (tv >= a.enciende && tv < a.asienta) return mezcla(a.desde, 1, suave(a.enciende, a.asienta, tv));
  }
  return 1;
};

export const E_CAMARA = 1.3;
export const E_CAMPANA = 1.25;
export const E_MAR = 1.5;

export const exposicion = (t: number, tv: number) => {
  let e: number;
  if (t < 33) e = mezcla(E_CAMARA, E_CAMPANA, suave(30.5, 32.5, t)) * mezcla(1.8, 1, suave(5.2, 6.2, t));
  else if (!enAgua(t)) e = E_CAMPANA * mezcla(1, 1.75, suave(39.5, 40.3, t));
  else e = E_MAR * mezcla(1.1, 1, suave(48.4, 50, t));
  // a oscuras no queda nada; al prender, un instante sobreexpuesta
  if (t >= 63 && t < 66.3) e *= mezcla(0.6, 0.3, suave(63.0, 64.0, t));
  else if (t >= 66.3 && t < 68) e *= 1 + 1.0 * Math.exp(-(t - 66.3) / 0.16);
  return e * encendido(tv);
};

/** Ganancia del sensor (0–1): ruido digital. */
export const ganancia = (t: number, tv: number) => {
  let g = !enAgua(t) ? 0.35 : 0.5;
  if (t >= 63 && t < 66.3) g = mezcla(0.5, 0.8, suave(63.1, 65.2, t));
  const enc = encendido(tv);
  if (enc !== 1) g += Math.abs(1 - enc) * 0.4;
  return g;
};

// ── Tiempo transcurrido del OSD ──────────────────────────────────────────────────────────────────────────────────
const hms = (s: number) => {
  const n = Math.max(0, Math.floor(s + 1e-6));
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const ss = n % 60;
  return [h, m, ss].map((v) => String(v).padStart(2, '0')).join(':');
};

/** Texto del tiempo transcurrido y rayas de pila (de 4) en el cuadro del video. */
export const osd = (cuadro: number): { reloj: string; pila: number } => {
  const k = cuadroEfectivo(cuadro);
  const tv = k / FPS;
  if (tv < APAGADOS[0].congela) return { reloj: hms(52 * 60 + 10 + tv), pila: 3 };
  if (tv < APAGADOS[1].congela) return { reloj: hms(tv - APAGADOS[0].enciende), pila: 4 };
  return { reloj: hms(31 * 60 + 40 + (tv - APAGADOS[1].enciende)), pila: 3 };
};

// ── Sellos de dato (tiempos del guion; se ajustan a la palabra exacta con palabras.json) ────────────────────────
export type Sello = { numero: string; unidad: string; etiqueta: string; entra: number; palabra: RegExp };
export const SELLOS: ReadonlyArray<Sello> = [
  { numero: '120', unidad: 'm', etiqueta: 'BAJO EL MAR', entra: 0.63, palabra: /^(ciento|120)/i },
  { numero: '13×', unidad: '', etiqueta: 'LA PRESIÓN DE LA CALLE', entra: 12.2, palabra: /^(trece|13)/i },
  { numero: '28', unidad: 'días', etiqueta: 'MÁXIMO ADENTRO', entra: 18.8, palabra: /^(veintiocho|28)/i },
  { numero: '~5', unidad: 'días', etiqueta: 'PARA SALIR DE AQUÍ', entra: 76.0, palabra: /^(cinco|5)/i },
  { numero: '< 4', unidad: 'h', etiqueta: 'DESDE LA ESTACIÓN ESPACIAL', entra: 80.8, palabra: /^(cuatro|4)/i },
];
export const DURA_SELLO = 2.5;

/** Subtítulos: se borran 0.3 s después de la última palabra; nada en los últimos 0.4 s. */
export const COLA_SUBTITULO = 0.3;
export const FIN_TEXTO = 87.6;
