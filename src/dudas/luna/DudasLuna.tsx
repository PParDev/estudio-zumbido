// ¿Por qué no se cae la Luna? (canal dudas). Composición `DudasLuna`, 1080 × 1920 a 30 fps, sobre la base del canal.
import { crearVideo } from '../_base/Video';
import { montarLuna } from './video/escena';
import { T } from './video/tiempos';

export { ALTO, ANCHO } from '../_base/Video';
export { CUADROS, FPS } from './video/tiempos';

export const DudasLuna = crearVideo({
  audio: 'audio/dudas/luna',
  fondo: '#1D2648',
  montar: montarLuna,
  textos: {
    pregunta: { renglones: [{ texto: '¿Por qué no se cae', tam: 90 }, { texto: 'la Luna?', tam: 118 }], entra: T.pregunta, sale: T.alto },
    alturas: [[0, 0.8], [T.nuca + 0.5, 0.42]],
  },
});
