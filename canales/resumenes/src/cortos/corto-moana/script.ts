// Corto "¿Qué pasó?" de "mezcla-bebidas" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿LA RESCATARON?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«Y Mini también. —¡Nooo! Mini no, Mini se va a ahogar. No, hay que salvarla.»', pause: 0.1, original: [603.36, 4.75] },
  { file: 'f01', text: 'Están mezclando todas las bebidas del mundo en una botella gigante. Y para el final, echan adentro las muñequitas de las tapas.', pause: 0.1 },
  { file: 'f02', text: 'Ahora hay que rescatar a Mini. Meten la mano por el cuello de la botella…', pause: 0.1 },
  { file: 'f03', text: '¿Crees que la sacaron? Escríbelo antes de verlo.', pause: 1.3, comentario: true },
  { file: 'o02', text: '«¡La agarré! ¡La agarré! ¡No! ¡No! ¡Es Moana!»', pause: 0.1, original: [632.54, 5.23] },
  { file: 'f04', text: 'Sacaron a la muñeca equivocada. Y la otra sigue adentro, nadando en refresco. Por eso, cuando alguien echa otra…', pause: 0.1 },
];
