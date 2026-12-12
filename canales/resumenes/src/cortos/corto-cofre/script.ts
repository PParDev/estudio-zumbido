// Corto "¿Qué pasó?" de "si-lo-encuentras" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿QUÉ HABÍA ENTERRADO?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«¡Mirá, mirá, mirá! ¡El cofre, el cofre!»', pause: 0.1, original: [172.9, 2.8] },
  { file: 'f01', text: 'Un desierto de mentira y una sola regla: lo que encuentres es tuyo. Y acaban de sacar una llave.', pause: 0.1 },
  { file: 'f02', text: 'Si hay llave, hay cofre. Así que escarban con las manos hasta que aparece algo grande.', pause: 0.1 },
  { file: 'f03', text: '¿Qué crees que había ahí? Escríbelo antes de verlo.', pause: 1.3, comentario: true },
  { file: 'o02', text: '«¡No es un cofre!»', pause: 0.1, original: [176.02, 1.98] },
  { file: 'f04', text: 'Era una camioneta de control remoto. Esperaban oro… y les salió un juguete.', pause: 0.1 },
  { file: 'f05', text: 'Desde ese día, cada vez que algo asoma en la arena, alguien grita lo mismo.', pause: 0.1 },
];
