// Línea de tiempo de "La luz que se fue" (canales/dudas/videos/luz-apagada/guion.md): 62.6 s a 30 fps. No hay
// ritmo.json: todo va en segundos del video, ya ajustado a la voz.
import { rampa } from '../motor/curvas';

export const FPS = 30;
export const DURACION = 62.6;
export const CUADROS = 1878;

/** Clics del apagador: [segundo, queda prendida]. El de 9.3 se queda a medias (congelado) y termina a 47.6. */
export const CLICS: Array<[number, boolean]> = [
  [0.5, false],
  [7.7, true],
  [9.3, false],
  [48.2, true],
  [52.6, false],
  [59.0, true],
];
export const CONGELADO = { desde: 9.3, hasta: 47.6, entra: 0.3, sale: 0.18 };

/** 0 = luz prendida, 1 = a oscuras. */
export const nivelNoche = (t: number) => {
  let antes = 0;
  let v = 0;
  for (const [tc, on] of CLICS) {
    const desde = tc === CONGELADO.desde ? CONGELADO.hasta : tc;
    if (t < desde) break;
    antes = on ? 1 : 0;
    v = antes + (1 - 2 * antes) * rampa(t, desde, desde + 0.07);
  }
  return v;
};

export const PREGUNTA = { entra: 2.6, sale: 9.3 };

/** Sellos de dato (segundo en que empiezan a dibujarse). */
export const S = { s1: 25.5, s2: 30.45, s2b: 32.1, s3: 35.15, s4: 39.65, s5: 44.85 };

export const T_ENTIENDE = 44.9;
export const T_CHOQUE = 57.4;
