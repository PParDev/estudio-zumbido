// Línea de tiempo de "Arriba de un aerogenerador" (canales/pocos/videos/aerogenerador/guion.md). Archivo puro: sin
// React ni three. Copia adaptada de src/liminal/cliente-detras/tiempos.ts: en vez de rebobinado, la cámara de casco se
// apaga y se enciende.
//
// tEscena(cuadro) dice qué segundo de la historia se ve en cada cuadro del video:
//   A. Adelanto    video 0.0–2.6   = historia 60.8–63.4 (de pie en el techo, el buje y el aspa)
//   B. Apagado     2.6: 2 cuadros congelados, negro hasta 3.4 (clic 2.6, pitido 3.0)
//   C. Encendido   3.4: imagen subexpuesta que se asienta hasta 4.0; historia = video
//   D. Salto       30.4: 2 cuadros congelados, negro hasta 31.4 (pitido 31.0); imagen sobreexpuesta que se asienta
//                  hasta 32.0
export const FPS = 30;
export const DURACION = 88.0;
export const CUADROS = Math.round(DURACION * FPS); // 2640

export const ADELANTO = { hasta: 2.6, historia: 60.8 } as const;
export const APAGADOS = [
  { congela: 2.6, enciende: 3.4, asienta: 4.0, desde: 0.3 },
  { congela: 30.4, enciende: 31.4, asienta: 32.0, desde: 2.2 },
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
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

// ── Lugar y luz ──────────────────────────────────────────────────────────────────────────────────────────────────
/** 1 desde que se abre la trampilla del techo (entra el sol), 0 adentro. */
export const exterior = (t: number) => (t >= 51.2 ? 1 : 0);

/** Apertura de la tapa de la trampilla de la plataforma 1 (1 abierta, 0 cerrada): se cierra a 25.6–26.0. */
export const tapaPlataforma = (t: number) => 1 - suave(25.6, 26.05, t);
/** Apertura de la trampilla del techo de la góndola (0 cerrada, 1 abierta): se empuja a 50.6–51.4. */
export const tapaTecho = (t: number) => suave(50.6, 51.45, t);
/** Luz roja de obstáculo: ~1 vez por segundo. */
export const luzObstaculo = (t: number) => ((t % 1.0) + 1) % 1.0 < 0.45;
/** Turbinas lejanas: 1 vuelta cada ~5.5 s. */
export const VUELTA = 5.5;

// ── Exposición automática y ganancia (curva a mano, determinista) ────────────────────────────────────────────────
const E_TORRE = 0.85;
const E_GONDOLA = 0.7;
const E_FUERA = 0.6;

/** Multiplicador del encendido: subexpuesto (o sobreexpuesto) que se asienta en ~0.6 s. */
const encendido = (tv: number) => {
  for (const a of APAGADOS) {
    if (tv >= a.enciende && tv < a.asienta) return mezcla(a.desde, 1, suave(a.enciende, a.asienta, tv));
  }
  return 1;
};

/** Exposición de la cámara en t (historia), con el encendido medido en tiempo del video. */
export const exposicion = (t: number, tv: number) => {
  let e: number;
  if (t < 51.2) e = mezcla(E_TORRE, E_GONDOLA, suave(37.4, 39.0, t));
  else if (t < 51.6) e = E_GONDOLA * mezcla(1, 3.4, suave(51.2, 51.6, t));
  else e = E_FUERA + (E_GONDOLA * 3.4 - E_FUERA) * Math.exp(-(t - 51.6) / 0.15);
  return e * encendido(tv);
};

/** Ganancia del sensor (0–1): ruido digital. Alta en la torre, media en la góndola, casi nada afuera. */
export const ganancia = (t: number, tv: number) => {
  let g = t < 37.4 ? 1 : t < 51.2 ? mezcla(1, 0.5, suave(37.4, 39.0, t)) : 0.12;
  const enc = encendido(tv);
  if (enc < 1) g += (1 - enc) * 0.8;
  return g;
};

// ── Elapsed del OSD (tiempo transcurrido de la grabación) ───────────────────────────────────────────────────────
const hms = (s: number) => {
  const n = Math.max(0, Math.floor(s));
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const ss = n % 60;
  return [h, m, ss].map((v) => String(v).padStart(2, '0')).join(':');
};

/** Texto del tiempo transcurrido y rayas de pila (de 4) en el cuadro del video. */
export const osd = (cuadro: number): { reloj: string; pila: number } => {
  const k = cuadroEfectivo(cuadro);
  const tv = k / FPS;
  if (tv < APAGADOS[0].congela) return { reloj: hms(41 * 60 + 39 + tv), pila: 3 };
  if (tv < APAGADOS[1].congela) return { reloj: hms(tv - APAGADOS[0].enciende), pila: 4 };
  return { reloj: hms(41 * 60 + 8 + (tv - APAGADOS[1].enciende)), pila: 3 };
};

// ── Sellos de dato (tiempos del guion; se ajustan a la palabra exacta con palabras.json) ────────────────────────
export type Sello = { numero: string; unidad: string; etiqueta: string; entra: number; palabra: RegExp };
export const SELLOS: ReadonlyArray<Sello> = [
  { numero: '100+', unidad: 'm', etiqueta: 'ALTURA DEL BUJE', entra: 1.2, palabra: /^(cien|100)/i },
  { numero: '20–60', unidad: 'min', etiqueta: 'SUBIDA A MANO', entra: 35.9, palabra: /^(veinte|20)/i },
  { numero: '100+', unidad: 't', etiqueta: 'PESO DE LA GÓNDOLA', entra: 44.9, palabra: /^(cien|100)/i },
  { numero: '60+', unidad: 'm', etiqueta: 'LARGO DE CADA ASPA', entra: 68.2, palabra: /^(sesenta|60)/i },
  { numero: '250+', unidad: 'km/h', etiqueta: 'PUNTA DEL ASPA, GIRANDO', entra: 77.7, palabra: /^(doscientos|250)/i },
];
export const DURA_SELLO = 2.5;

/** Subtítulos: se borran 0.3 s después de la última palabra; nada en los últimos 0.4 s. */
export const COLA_SUBTITULO = 0.3;
export const FIN_TEXTO = 87.6;
