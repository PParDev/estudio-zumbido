// Corto "¿Qué pasó?" de "cajas-misteriosas" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿FUNCIONÓ?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«Tengo miedo, por favor no me dejes pelada.»', pause: 0.1, original: [199.48, 2.64] },
  { file: 'f01', text: 'Compraron un montón de inventos raros por internet para probarlos todos. Y uno es un aparato que trenza el cabello solo.', pause: 0.1 },
  { file: 'f02', text: 'Lo ponen en el pelo de la voluntaria, lo prenden… y empieza a girar.', pause: 0.1 },
  { file: 'f03', text: '¿Crees que le hizo la trenza? Escríbelo antes de verlo.', pause: 1.3, comentario: true },
  { file: 'o02', text: '«Me está tirando. A ver. ¡No sale! ¡Sácamelo!»', pause: 0.1, original: [207.78, 4.45] },
  { file: 'f04', text: 'Por eso hay que leer las reseñas antes de comprar. Y la siguiente voluntaria ya está diciendo…', pause: 0.1 },
];
