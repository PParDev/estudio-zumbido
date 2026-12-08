// Canal dudas · "¿Por qué la cebolla te hace llorar?" (modo prueba, sobre la base de src/dudas/_base/).
import { ALTO as ALTO_BASE, ANCHO as ANCHO_BASE, crearVideo } from '../_base/Video';
import { montarCebolla } from './video/escena';
import { CUADROS as CUADROS_V, FPS as FPS_V, T } from './video/tiempos';

export const ANCHO = ANCHO_BASE;
export const ALTO = ALTO_BASE;
export const FPS = FPS_V;
export const CUADROS = CUADROS_V;

export const DudasCebolla = crearVideo({
  audio: 'audio/dudas/cebolla',
  fondo: '#F3E9D6',
  montar: montarCebolla,
  textos: {
    pregunta: {
      renglones: [
        { texto: '¿Por qué la cebolla', tam: 84 },
        { texto: 'te hace llorar?', tam: 100 },
      ],
      entra: T.pregunta,
      sale: T.clang,
    },
    alturaInicial: 0.8,
    alturas: [
      [0, 0.8],
      [3.0, 0.86],
      [4.6, 0.8],
    ],
  },
});
