// "¿Se oye el mar en un caracol?" (canal dudas, modo prueba). Armado sobre la base: ver src/dudas/_base/MAPA.md.
import { ALTO as ALTO_BASE, ANCHO as ANCHO_BASE, crearVideo } from '../_base/Video';
import { montarCaracol } from './video/escena';
import { CUADROS as CUADROS_V, FPS as FPS_V, T } from './video/tiempos';
import { ALTURAS } from './video/subtitulos';

export const ANCHO = ANCHO_BASE;
export const ALTO = ALTO_BASE;
export const FPS = FPS_V;
export const CUADROS = CUADROS_V;

export const DudasCaracol = crearVideo({
  audio: 'audio/dudas/caracol',
  fondo: '#BFE6CF',
  montar: montarCaracol,
  textos: {
    pregunta: {
      renglones: [
        { texto: '¿Se oye el mar', tam: 92 },
        { texto: 'en un caracol?', tam: 104 },
      ],
      entra: T.n2,
      sale: T.shh,
      giro: 3.2,
    },
    alturas: ALTURAS,
    alturaInicial: 0.78,
  },
});
