// Lámparas del piloto de 90 s: el mismo plafón de la de 55 s (crearLuz, semilla 52) con los cambios de
// plano-del-lugar-90.md, sección 4: lámparas fijas junto a la ventanilla 3, tramos sin parpadeo, apagón 79.0–81.0 y
// congelado desde 85.0. Archivo puro: lo usan la escena y scripts/curva-luz.mjs.
import { crearLuz } from '../turno-siguiente/escena/luz';
import { CAMARA_90 } from './camara';
import { APAGON, CONGELADO, CUADROS, FPS, SIN_PARPADEO, tGuion } from './tiempos';

/** Nunca apagadas ni parpadeando, en color normal: el vidrio de la 3 se ve claro y parejo y la franja contrasta. */
export const LAMPARAS_FIJAS: ReadonlyArray<readonly [number, number]> = [
  [1.2, -8.4],
  [1.2, -10.8],
  [3.6, -8.4],
  [3.6, -10.8],
];

export const LUZ_90 = crearLuz({
  fps: FPS,
  cuadros: CUADROS,
  tGuion,
  apagon: APAGON,
  congelado: CONGELADO,
  puntosP: CAMARA_90.PUNTOS_P,
  poseBase: CAMARA_90.poseBase,
  sinParpadeo: SIN_PARPADEO,
  fijas: LAMPARAS_FIJAS,
});
