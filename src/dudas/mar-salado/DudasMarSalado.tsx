// ¿Por qué el mar es salado y los ríos no? (canal dudas). Guion: canales/dudas/videos/mar-salado/guion.md.
import { ALTO, ANCHO, crearVideo, FPS } from '../_base/Video';
import { montarMarSalado } from './video/escena';
import { CUADROS, T } from './video/tiempos';

export { ALTO, ANCHO, CUADROS, FPS };

export const DudasMarSalado = crearVideo({
  audio: 'audio/dudas/mar-salado',
  fondo: '#9FD9F3',
  montar: montarMarSalado,
  textos: {
    pregunta: {
      renglones: [
        { texto: '¿Por qué el mar es salado', tam: 74 },
        { texto: 'y los ríos no?', tam: 100 },
      ],
      entra: 2.0,
      sale: T.jala + 0.35,
      giro: 3.0,
    },
    // subtítulos: debajo de la cara de Tilo y fuera de lo que se explica
    alturas: [
      [0, 0.79],
      [T.n3 - 0.2, 0.8],
      [T.n5, 0.8],
      [T.n8 + 0.5, 0.82],
      [T.n12 - 0.2, 0.84],
      [T.n13 + 0.2, 0.8],
      [T.n14, 0.83],
      [T.descongela, 0.8],
    ],
  },
});
