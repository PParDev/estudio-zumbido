// Corto "¿Qué pasó?" de "minecraft-real" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿LLEGARÁ AL FINAL?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«¿Te das cuenta que eres como un monstruo gigante en la ciudad?» «Soy como Godzilla.» «Sí, pero no destruya nada, por favor.»', pause: 0.1, original: [686.9, 5.46] },
  { file: 'f01', text: 'En su ciudad de bloques construyeron hasta una montaña rusa. Y Alejo, que ahí parece un gigante, solo quiere echarla a andar.', pause: 0.1 },
  { file: 'f02', text: 'El carrito sube, y sube, hasta lo más alto…', pause: 0.1 },
  { file: 'f03', text: '¿Crees que llegó hasta el final? Escríbelo antes de verlo.', pause: 1.3, comentario: true },
  { file: 'o02', text: '«¡Ahí va! ¡Ahí va! ¡No! ¡Se trabó!»', pause: 0.1, original: [700, 3.43] },
  { file: 'f04', text: 'Se quedó trabado a la mitad. Así que el gigante tuvo que volver a meter la mano en la ciudad.', pause: 0.1 },
];
