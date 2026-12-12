// Corto "¿Qué pasó?" de "hija-muneca" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿QUIÉN APARECIÓ?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«¡Chicos! ¡Espera, estaban acá!» «Sí.» «¿Qué se hicieron?»', pause: 0.1, original: [441.5, 5.32] },
  { file: 'f01', text: 'Alejo y sus amigos se meten a la casa de una familia de muñecos. Y mientras revisan, dos de ellos desaparecen sin hacer ruido.', pause: 0.1 },
  { file: 'f02', text: 'En un cuarto lleno de telas encuentran la ropa de sus amigos… y una caja de música.', pause: 0.1 },
  { file: 'f03', text: '¿Qué crees que pasa cuando empieza a sonar? Escríbelo antes de verlo.', pause: 1.3, comentario: true },
  { file: 'f04', text: 'Aparece Lulú. La muñeca que se llevó a sus amigos.', pause: 0.1 },
  { file: 'o02', text: '«Hola, chicos. Chicos, ¿vinieron a jugar conmigo?»', pause: 0.1, original: [714, 5.4] },
  { file: 'f05', text: 'Y si vienes a jugar con ella, ya no te vas. Por eso nadie sabe dónde quedaron sus amigos.', pause: 0.1 },
];
