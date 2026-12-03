// Línea de tiempo de "El pan que siempre cae mal" (canales/dudas/videos/pan-tostado/guion.md): 61.0 s a 30 fps.
// Los sellos entran con la palabra del número en public/audio/dudas/pan-tostado/palabras.json (voz plancton, medida el 2026-12-01).
//
// Versión 3 (2026-12-02): las claves siguen en segundos de la historia (61 s) y ritmo.json las aprieta a la voz.
import ritmo from './ritmo.json';

export const FPS = 30;
export const DURACION = ritmo.duracion;
export const CUADROS = Math.round(DURACION * FPS);

/** Segundo de la historia que se ve en el segundo `v` del video. */
export const historia = (v: number): number => {
  const k = ritmo.claves;
  for (let i = 0; i < k.length - 1; i++) {
    if (v < k[i + 1][0]) return k[i][1] + ((v - k[i][0]) / (k[i + 1][0] - k[i][0])) * (k[i + 1][1] - k[i][1]);
  }
  return k[k.length - 1][1];
};

/** Sellos de dato (segundo en que empiezan a dibujarse). */
export const S = {
  s1: 18.68, // "setenta" (guion 19.0)
  s2: 25.81, // "media" vuelta (guion 26.6)
  s3: 36.03, // "tres" metros (guion 36.0)
  s4: 43.80, // "sesenta" y dos (guion 45.0)
};

/** El remolino se hace "!" al terminar "abajo." (31.36 en palabras.json; el guion decía 32.4). */
export const T_ENTIENDE = 31.40;

export const CONGELADO = [{ desde: 9.0, hasta: 49.3, entra: 0.3, sale: 0.25 }];

/** Pregunta en pantalla. */
export const PREGUNTA = { entra: 2.4, sale: 9.0 };

/** Pan de la duda: se suelta, rebobinado y fin de la caída. */
export const PAN1 = { suelta: 1.3, rebobina: [7.0, 9.0] as [number, number], tauCongelado: 0.25, sigue: 49.3 };
