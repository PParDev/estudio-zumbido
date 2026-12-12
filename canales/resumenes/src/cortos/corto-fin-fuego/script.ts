// Corto "¿Qué pasó?" de "llego-fin" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿QUÉ PASÓ CON ELLOS?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«El ritual está avanzando. No podemos dejar que termine el ritual.»', pause: 0.1, original: [581.46, 2.96] },
  { file: 'f01', text: 'Todas las criaturas de la creadora están alrededor del fuego, en su último ritual. Y los chicos tienen una pista: el fuego no se puede apagar.', pause: 0.1 },
  { file: 'f02', text: 'Así que llenan baldes de agua… y se lanzan contra el fuego.', pause: 0.1 },
  { file: 'f03', text: '¿Qué crees que pasó con las criaturas? Escríbelo antes de verlo.', pause: 1.3, comentario: true },
  { file: 'o02', text: '«¡Desaparecieron! ¡Lo hicimos, chicos!»', pause: 0.1, original: [613.14, 2.57] },
  { file: 'f04', text: 'De las criaturas solo queda la ropa tirada en el pasto. ¿Se acabó de verdad? Porque esa noche, alguien más ya decía…', pause: 0.1 },
];
