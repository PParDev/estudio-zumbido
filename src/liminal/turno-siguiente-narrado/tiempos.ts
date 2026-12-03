// Línea de tiempo de "Turno siguiente" narrado (canales/liminal/cintas/turno-siguiente/guion-narrado.md). La imagen es la del piloto
// de 90 s, sin tocar: este archivo solo dice qué cuadro del piloto va en cada cuadro del video.
//
//   A. Adelanto   video 0.0–2.5  (cuadros 0–74)    = piloto cuadros 2355–2429 (78.5–80.967), con su OSD quemado
//   B. Rebobinado video 2.5–3.5  (cuadros 75–104)  = cuadro k del REW → piloto round(2429 × (1 − k/29)), 81.0 → 0.0
//   C. La cinta   video 3.5–93.0 (cuadros 105–2789) = piloto t − 3.5
//
// Archivo puro (sin React, sin three).
import { SUBTITULOS as SUBTITULOS_90 } from '../turno-siguiente-90/tiempos';

export const FPS = 30;
export const DURACION = 93.0;
export const CUADROS = Math.round(DURACION * FPS); // 2790

/** Todo lo que viene del piloto después del rebobinado va recorrido esto (s). */
export const DESFASE = 3.5;

export const ADELANTO = { desde: 0, hasta: 2.5, cuadroPiloto: 2355 } as const;
export const REW = { desde: 2.5, hasta: 3.5, desdePiloto: 2429 } as const;

const C_REW = Math.round(REW.desde * FPS); // 75
const C_CINTA = Math.round(REW.hasta * FPS); // 105
const N_REW = C_CINTA - C_REW; // 30

export type Tramo = 'adelanto' | 'rew' | 'cinta';

export const tramoDe = (cuadro: number): Tramo => (cuadro < C_REW ? 'adelanto' : cuadro < C_CINTA ? 'rew' : 'cinta');

/** Cuadro del REW (0…29), o −1 fuera del rebobinado. */
export const cuadroRew = (cuadro: number) => (tramoDe(cuadro) === 'rew' ? cuadro - C_REW : -1);

/** Cuadro del video → cuadro del piloto de 90 s (lo que se le pasa a la escena 3D y al Post). */
export const cuadroPiloto = (cuadro: number): number => {
  const tramo = tramoDe(cuadro);
  if (tramo === 'adelanto') return ADELANTO.cuadroPiloto + cuadro;
  if (tramo === 'rew') return Math.round(REW.desdePiloto * (1 - (cuadro - C_REW) / (N_REW - 1)));
  return cuadro - C_CINTA;
};

/** Segundos del video. */
export const tVideo = (cuadro: number) => cuadro / FPS;

/**
 * Subtítulos 608 en segundos del VIDEO (guion-narrado.md, "Subtítulos 608"): los del piloto sin la voz del
 * expediente, recorridos +3.5 s; el `[PA · EXPEDIENTE]` del 053 pasa a ser PA-6, un renglón. Ninguno en el adelanto,
 * el rebobinado ni el congelado.
 */
export const SUBTITULOS: ReadonlyArray<{ desde: number; hasta: number; texto: string }> = SUBTITULOS_90.flatMap((s) => {
  const desde = +(s.desde + DESFASE).toFixed(3);
  const hasta = +(s.hasta + DESFASE).toFixed(3);
  if (s.texto.startsWith('[PA · EXPEDIENTE]')) return [{ desde, hasta, texto: '[PA] Turno A-053.' }];
  if (s.texto.includes('EXPEDIENTE')) return [];
  return [{ desde, hasta, texto: s.texto }];
});

/** Karaoke del narrador: se borra 0.3 s después de la última palabra (o al empezar la frase siguiente). */
export const COLA_KARAOKE = 0.3;
/** Sin karaoke ni 608 en los últimos 0.5 s: el bucle empalma con el cuadro limpio. */
export const FIN_TEXTO = 92.5;
