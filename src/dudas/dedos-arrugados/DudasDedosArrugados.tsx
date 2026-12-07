// Dudas · Los dedos de pasita (¿por qué se arrugan los dedos en el agua?). Base: src/dudas/_base (motor, Tilo,
// textos, crearVideo, pizarrón). Lo propio del video está en video/.
import { ALTO, ANCHO, crearVideo, FPS } from '../_base/Video';
import { montarDedos } from './video/escena';
import { CUADROS, T } from './video/tiempos';

export { ALTO, ANCHO, CUADROS, FPS };

export const DudasDedosArrugados = crearVideo({
  audio: 'audio/dudas/dedos-arrugados',
  fondo: '#8FD0EE',
  montar: montarDedos,
  textos: {
    pregunta: {
      renglones: [
        { texto: '¿Por qué se arrugan', tam: 76 },
        { texto: 'los dedos', tam: 92 },
        { texto: 'en el agua?', tam: 100 },
      ],
      entra: T.pregunta,
      sale: T.quieta,
    },
    alturas: [[0, 0.8]],
  },
});
