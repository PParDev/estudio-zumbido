// ¿Por qué el cielo no es morado? (canal dudas, sobre la base). Guion: canales/dudas/videos/cielo/guion.md.
import { ALTO as ALTO_BASE, ANCHO as ANCHO_BASE, crearVideo } from '../_base/Video';
import { montarCielo } from './video/escena';
import { CUADROS as CUADROS_V, FPS as FPS_V, R, T } from './video/tiempos';

export const ANCHO = ANCHO_BASE;
export const ALTO = ALTO_BASE;
export const FPS = FPS_V;
export const CUADROS = CUADROS_V;

export const DudasCielo = crearVideo({
  audio: 'audio/dudas/cielo',
  fondo: '#CFE9FA',
  montar: montarCielo,
  textos: {
    pregunta: {
      renglones: [
        { texto: '¿Por qué el cielo', tam: 84 },
        { texto: 'no es morado?', tam: 100 },
      ],
      entra: T.pregunta,
      sale: T.n3,
    },
    alturas: [
      [0, 0.79],
      [T.mm, 0.76],
      [T.n3, 0.74],
      [R.silueta, 0.8],
    ],
  },
});
