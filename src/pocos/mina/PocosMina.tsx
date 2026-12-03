// "Bajar a la mina más honda" (canal pocos): primer video armado completo sobre src/pocos/_base/.
import type * as THREE from 'three';
import { ALTO, ANCHO, crearVideo } from '../_base/Video';
import { FPS, mezcla, suave } from '../_base/tiempos';
import type { V3 } from '../_base/util';
import { ponerCasco } from './ambiente';
import { camara } from './camara';
import { N_LUCES, construirLugar, lamparas, mats } from './escena';
import { F, K, calor, tiempos, velocidad } from './tiempos';

/** 0 arriba, 1 en la jaula bajando, 2 en la galería, 3 en el frente. */
const zona = (t: number) => suave(K.cae - 0.3, K.cae + 1.5, t) + suave(K.sale, K.sale + 3, t) + suave(F.N11 + 0.5, K.frente, t);

export const PocosMina = crearVideo({
  audio: 'audio/pocos/mina',
  tiempos,
  camara,
  nLuces: N_LUCES,
  crearComunes: mats.crearComunes,
  construirLugar,
  lamparas,
  alPintar: (c, t, cam: THREE.PerspectiveCamera) => {
    const z = zona(t);
    const lampara = z < 1 ? mezcla(0.5, 0.9, z) : z < 2 ? mezcla(0.9, 1.2, z - 1) : mezcla(1.2, 1.25, z - 2);
    const vaho = 0.25 * suave(F.N7, F.N7 + 3, t) + 0.75 * suave(F.N11, K.frente, t);
    ponerCasco(c, cam, lampara, vaho, Math.abs(velocidad(t)) / 60);
  },
  exposicion: (t) => {
    const z = zona(t);
    return z < 1 ? mezcla(0.85, 1.3, z) : z < 2 ? mezcla(1.3, 1.15, z - 1) : mezcla(1.15, 0.95, z - 2);
  },
  ganancia: (t) => 0.2 + 0.08 * Math.min(3, zona(t)),
  balance: (t): V3 => {
    const k = calor(t);
    return [mezcla(0.97, 1.06, k), 1, mezcla(1.05, 0.9, k)];
  },
  resplandor: { criterio: 'brillante', fuerza: 0.35 },
  lejos: 140,
});

export const CUADROS = tiempos.cuadros;
export { ANCHO, ALTO, FPS };
