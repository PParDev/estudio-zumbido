// ¿Por qué flota el hielo? (canal dudas). Mesa de picnic al mediodía; el mantel se vuelve pizarrón y baja al pasto.
import { crearVideo, ANCHO, ALTO, FPS } from '../_base/Video';
import { montarHielo } from './video/escena';
import { ALTURAS } from './video/actuacion';
import { CUADROS, PREGUNTA } from './video/tiempos';

export { ANCHO, ALTO, FPS, CUADROS };

export const DudasHielo = crearVideo({
  audio: 'audio/dudas/hielo',
  fondo: '#a6dcf5',
  montar: montarHielo,
  textos: {
    pregunta: {
      renglones: [
        { texto: '¿Por qué flota', tam: 92 },
        { texto: 'el hielo?', tam: 118 },
      ],
      entra: PREGUNTA.entra,
      sale: PREGUNTA.sale,
    },
    alturas: ALTURAS,
    alturaInicial: 0.74,
  },
});
