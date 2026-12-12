// ¿Qué vive en tu cara? (canal dudas, prueba de morbo nivel 2). Guion: canales/dudas/videos/acaros/guion.md
import { ALTO, ANCHO, crearVideo, FPS } from '../_base/Video';
import { montarAcaros } from './video/escena';
import { CUADROS } from './video/tiempos';

export { ALTO, ANCHO, CUADROS, FPS };

export const DudasAcaros = crearVideo({
  audio: 'audio/dudas/acaros',
  fondo: '#151824',
  montar: montarAcaros,
  textos: {
    pregunta: { renglones: [{ texto: '¿Qué vive', tam: 96 }, { texto: 'en tu cara?', tam: 112 }], entra: 3.0, sale: 11.6 },
    alturas: [
      [0, 0.72],
      [63.6, 0.8],
      [76.0, 0.72],
    ],
  },
});
