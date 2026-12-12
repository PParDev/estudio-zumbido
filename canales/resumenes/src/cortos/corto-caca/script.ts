// Corto "¿Qué pasó?" de "cajas-misteriosas" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿QUÉ TRAE LA CAJA?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«El que inventó esto dañó la reputación de todos los caramelos del mundo.»', pause: 0.1, original: [831.08, 4.84] },
  { file: 'f01', text: 'Compraron cajas y cajas de cosas raras por internet: trompos, un boliche, muñecos inflables que bailan…', pause: 0.1 },
  { file: 'f02', text: 'Y entre tantas cajas, aparece una que nadie pidió.', pause: 0.1 },
  { file: 'f03', text: '¿Qué crees que trae? Escríbelo antes de verlo.', pause: 1.3, comentario: true },
  { file: 'o02', text: '«Una caca a control remoto.»', pause: 0.1, original: [398.84, 2.42] },
  { file: 'f04', text: 'Una caca que se mueve sola. Y ni siquiera fue lo peor, porque después llegaron unos dulces de cebolla y tocino.', pause: 0.1 },
];
