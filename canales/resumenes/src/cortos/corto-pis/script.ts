// Corto "¿Qué pasó?" de "piscina-caliente" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿QUÉ CONFESÓ?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«Está picantísimo, y encima este agua está hirviendo.»', pause: 0.1, original: [278.24, 3.32] },
  { file: 'f01', text: 'Dos equipos pasan veinticuatro horas en piscinas: una helada y otra que hierve. Y ya llevan horas metidos en el agua.', pause: 0.1 },
  { file: 'f02', text: 'Están platicando muy tranquilos, hasta que alguien confiesa algo que espanta a todos.', pause: 0.1 },
  { file: 'f03', text: '¿Qué crees que confesó? Escríbelo antes de verlo.', pause: 1.3, comentario: true },
  { file: 'o02', text: '«No, no pasa nada, yo hice pis.»', pause: 0.1, original: [771.36, 1.96] },
  { file: 'f04', text: 'En la piscina caliente. Con todos adentro. Y todavía había quien se quejaba de otra cosa.', pause: 0.1 },
];
