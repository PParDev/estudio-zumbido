// ¿Siguen creciendo el pelo y las uñas después de morir? (canal dudas, prueba de morbo nivel 3: macabro sin sangre)
// Desván de noche con linterna; el baúl baja a un sótano de gis donde las fábricas de la raíz se apagan.
import { ALTO, ANCHO, crearVideo, FPS } from '../_base/Video';
import { ALTURAS } from './video/actuacion';
import { montarUnas } from './video/escena';
import { CUADROS, T } from './video/tiempos';

export { ALTO, ANCHO, CUADROS, FPS };

export const DudasUnas = crearVideo({
  audio: 'audio/dudas/unas',
  fondo: '#18202F',
  montar: montarUnas,
  textos: {
    pregunta: {
      renglones: [
        { texto: '¿Siguen creciendo', tam: 80 },
        { texto: 'el pelo y las uñas', tam: 80, color: '#FFFFFF' },
        { texto: 'después de morir?', tam: 88 },
      ],
      entra: T.pregunta,
      sale: T.congela,
    },
    alturas: ALTURAS,
  },
});
