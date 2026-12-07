// Noche polar en el Polo Sur (canal pocos): vestíbulo cálido, afuera negro con luces rojas, y la aurora al apagar la
// lámpara. Sobre src/pocos/_base/. Guion: canales/pocos/videos/noche-polar/guion.md.
import { ALTO as ALTO_V, ANCHO as ANCHO_V, crearVideo } from '../_base/Video';
import { FPS as FPS_V, suave } from '../_base/tiempos';
import type { V3 } from '../_base/util';
import { E, tiempos } from './tiempos';
import { camara } from './camara';
import { N_LUCES, alPintar, construirLugar, lamparas, mats } from './escena';

const afuera = (t: number) => t >= E.afuera;
/** Después del clic la cámara sube la exposición sola (con más ruido). */
const subida = (t: number) => suave(E.clic + 0.35, E.aurora + 2.0, t);

export const PocosNochePolar = crearVideo({
  audio: 'audio/pocos/noche-polar',
  tiempos,
  camara,
  nLuces: N_LUCES,
  crearComunes: mats.crearComunes,
  construirLugar,
  lamparas,
  alPintar,
  exposicion: (t) => {
    if (!afuera(t)) return t > E.gogles ? 0.92 : 1.0;
    const base = 1 - 0.45 * suave(E.n14 - 0.2, E.n14 + 1.6, t);
    return (0.35 + 0.65 * suave(E.afuera, E.afuera + 1.5, t)) * (1 + 3.6 * subida(t) * base);
  },
  ganancia: (t) => (afuera(t) ? 0.3 + 0.45 * subida(t) : 0.1),
  balance: (t): V3 => (t > E.gogles + 0.3 ? [1.03, 1.0, 0.92] : [1.0, 0.98, 0.94]),
  resplandor: { criterio: 'rojo', fuerza: 0.55 },
  lejos: 6000,
  casco: (t) => ({ visor: suave(E.gogles, E.gogles + 0.6, t), tiempo: t }),
});

export const CUADROS = tiempos.cuadros;
export const FPS = FPS_V;
export const ANCHO = ANCHO_V;
export const ALTO = ALTO_V;
