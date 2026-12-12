// Corto "¿Qué pasó?" de "arte-pastel" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿QUÉ TIENE EL CERDO?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«Miren lo que pasa cuando uno quiere comer un pedazo de su torta…»', pause: 0.1, original: [369.8, 3.61] },
  { file: 'f01', text: 'En un concurso de pasteles, a un equipo le toca hacer el cerdito rosa del juego de bloques.', pause: 0.1 },
  { file: 'f02', text: 'Lo arman cubo por cubo, con ojos y trompa. Se ve delicioso. Pero el cerdo tiene un secreto.', pause: 0.1 },
  { file: 'f03', text: '¿Qué crees que pasa cuando le dan una mordida? Escríbelo antes de verlo.', pause: 1.3, comentario: true },
  { file: 'o02', text: '«No es torta esto.»', pause: 0.1, original: [373.14, 3.87] },
  { file: 'f04', text: 'Un cerdito que parecía pastel… y no era pastel. Y todavía se lo quieren dar a probar a alguien más.', pause: 0.1 },
];
