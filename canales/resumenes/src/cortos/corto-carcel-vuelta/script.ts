// Corto "¿Qué pasó?" de "carcel-carton" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿A DÓNDE SALIERON?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«¡Me fui! ¡Soy libre!»', pause: 0.1, original: [934.48, 3.3] },
  { file: 'f01', text: 'Tres presos en una cárcel hecha toda de cartón, y una misión: escapar. Rompen paredes, cruzan un piso electrificado y una selva…', pause: 0.1 },
  { file: 'f02', text: 'Y la única salida es la alcantarilla. La cruzan surfeando, cubiertos de baba verde.', pause: 0.1 },
  { file: 'f03', text: '¿A dónde crees que salieron? Escríbelo antes de verlo.', pause: 1.3, comentario: true },
  { file: 'o02', text: '«Esas son nuestras celdas. O sea que dimos la vuelta.» «Dimos una vuelta 360 y estamos en el mismo lugar.»', pause: 0.1, original: [882.36, 5.34] },
  { file: 'f04', text: 'Toda una fuga para volver al punto de partida. Y aun así, alguien sigue convencido de que ya escapó.', pause: 0.1 },
];
