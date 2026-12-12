// Corto "¿Qué pasó?" de "payaso-six-seven" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿QUIÉN ES SU PAPÁ?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«¡Tus amigos! ¡Alejo! ¡Están aquí! ¡Están por aquí! ¡En mi escuela!»', pause: 0.1, original: [612.7, 6.24] },
  { file: 'f01', text: 'Siguiendo al payaso Six Seven, Alejo y sus amigos llegan a una escuela muy rara: la de la maestra maldita.', pause: 0.1 },
  { file: 'f02', text: 'En la escalera ven a la maestra con el payaso de pelo rojo. Ella se queja de que el niño se porta terrible.', pause: 0.1 },
  { file: 'f03', text: 'Y entonces Six Seven llega corriendo. ¿Qué crees que le grita al payaso? Escríbelo antes de verlo.', pause: 1.3, comentario: true },
  { file: 'o02', text: '«¡Papá! ¿Dónde está mi niño?»', pause: 0.1, original: [583.5, 3.06] },
  { file: 'f04', text: 'Sí: el payaso tiene un hijo, y lo inscribió en la escuela del terror. Y el niño ya los vio…', pause: 0.1 },
];
