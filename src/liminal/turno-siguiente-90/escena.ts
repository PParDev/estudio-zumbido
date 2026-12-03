// Lo que la escena 3D compartida (src/liminal/turno-siguiente/escena/Escena3D.tsx) necesita del piloto de 90 s:
// tiempos, cámara, lámparas y el lugar con hueco para papeles y persiana (plano-del-lugar-90.md).
import type { CintaEscena } from '../turno-siguiente/escena/Escena3D';
import { CAMARA_90 } from './camara';
import { LUZ_90 } from './luz';
import { CONGELADO, FPS, PERSIANA, tGuion, turnoEn } from './tiempos';

const smootherstep = (u: number) => {
  const x = u < 0 ? 0 : u > 1 ? 1 : u;
  return x * x * x * (x * (6 * x - 15) + 10);
};

/**
 * Cuánto ha subido el riel de la persiana de la ventanilla 3 (m): 0 → 0.07 en 53.0–54.8 con smootherstep, sin
 * rebote ni golpe; quieta arriba hasta que el desgarro la esconde; desde 57.3 (debajo del ruido) bajada otra vez,
 * exactamente el estado de 53.0.
 */
export const altoPersiana = (t: number) => {
  if (t >= PERSIANA.baja) return 0;
  const [a, b] = PERSIANA.sube;
  return PERSIANA.alto * smootherstep((t - a) / (b - a));
};

export const CINTA_90: CintaEscena = {
  fps: FPS,
  tGuion,
  congelado: CONGELADO,
  turnoEn,
  pose: CAMARA_90.pose,
  luz: LUZ_90,
  lugar: { hueco: { ventanilla: PERSIANA.ventanilla, altoPersiana } },
};
