// Corto "¿Qué pasó?" de "minecraft-real" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿QUÉ LE PASÓ A LA CIUDAD?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«Pero si se dan cuenta, es un hospital explosivo: si alguien toca esto…»', pause: 0.1, original: [787.38, 4.93] },
  { file: 'f01', text: 'Alejo y sus amigos construyen una ciudad entera con bloques, como en el videojuego. Edificio por edificio, durante horas.', pause: 0.1 },
  { file: 'f02', text: 'La última pieza es un hospital de varios pisos. Lo ponen con cuidado en medio de la ciudad…', pause: 0.1 },
  { file: 'f03', text: '¿Qué crees que pasó después? Escríbelo antes de verlo.', pause: 1.3, comentario: true },
  { file: 'f04', text: 'Empieza la guerra: cada quien tumba los edificios de los demás.', pause: 0.1 },
  { file: 'o02', text: '«¿Por qué? Si nosotros no habíamos dicho nada.» «¡El Steve! ¡No!» «¡El creeper tiene que salvarse!»', pause: 0.1, original: [862.44, 6.37] },
  { file: 'f05', text: 'Horas construyendo para tirarlo todo en un minuto. Y todo empezó con un hospital que…', pause: 0.1 },
];
