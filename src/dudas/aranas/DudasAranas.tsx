// ¿De verdad te tragas arañas dormido? (canal dudas, prueba de morbo nivel 1). 1080 × 1920 a 30 fps.
import { ALTO, ANCHO, crearVideo, FPS } from '../_base/Video';
import { montarAranas } from './video/escena';
import { CUADROS, PREGUNTA, T } from './video/tiempos';

export { ALTO, ANCHO, CUADROS, FPS };

export const DudasAranas = crearVideo({
  audio: 'audio/dudas/aranas',
  fondo: '#141A33',
  montar: montarAranas,
  textos: {
    pregunta: {
      renglones: [
        { texto: '¿De verdad te tragas', tam: 80 },
        { texto: 'arañas dormido?', tam: 100 },
      ],
      entra: PREGUNTA.entra,
      sale: PREGUNTA.sale,
    },
    alturas: [
      [0, 0.8],
      [T.arriba, 0.8],
      [T.n10, 0.82],
      [T.n14, 0.8],
      [T.remate, 0.8],
    ],
  },
});
