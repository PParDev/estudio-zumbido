// Congelado del tiempo (el "pizarrón" del canal): el mundo se detiene y pierde color hacia un tono papel, mientras
// Tilo sigue moviéndose. Archivo puro: `tiempoMundo` da el reloj del mundo y `nivelCongelado` cuánto se desatura
// (eso lo pinta el material toon con `uCongelado`; ver toon.ts).
import { rampa } from './curvas';

export type Congelado = {
  /** segundo del video en que se detiene el mundo */
  desde: number;
  /** segundo en que vuelve a correr */
  hasta: number;
  /** segundos que tarda en perder el color (y en recuperarlo) */
  entra?: number;
  sale?: number;
};

/** Reloj del mundo: igual al del video, salvo que se detiene en cada congelado. */
export const tiempoMundo = (t: number, tramos: Congelado[]) => {
  let quieto = 0;
  for (const c of tramos) {
    if (t <= c.desde) continue;
    quieto += Math.min(t, c.hasta) - c.desde;
  }
  return t - quieto;
};

/** 0 = mundo a color; 1 = mundo en tono papel. */
export const nivelCongelado = (t: number, tramos: Congelado[]) => {
  let n = 0;
  for (const c of tramos) {
    const entra = c.entra ?? 0.35;
    const sale = c.sale ?? 0.35;
    n = Math.max(n, rampa(t, c.desde, c.desde + entra) * (1 - rampa(t, c.hasta, c.hasta + sale)));
  }
  return n;
};
