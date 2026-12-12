// Corto "¿Qué pasó?" (formato de prueba del 2026-12-11) de "COMPRÉ UN PAYASO EN LA DEEP WEB" (cpCa261YH7M).
// Un solo momento del video en ~40 s: gancho con el instante más fuerte (sin explicarlo), contexto en pocas frases,
// pausa congelada con cuenta regresiva y pregunta (PREGUNTA), revelación con audio original y una última frase que
// empata con el gancho para que el corto se repita solo.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿QUÉ VIO ALEJO?';
export const PREGUNTA = 'f04'; // frase que lleva la imagen congelada y la cuenta regresiva

export const LINES: Linea[] = [
  { file: 'o01', text: '«¡Está haciendo fuerza! ¡Ayúdenme, ayúdenme!»', pause: 0.1, original: [1058.14, 3.26] },
  { file: 'f01', text: 'Todo empezó cuando un hacker obligó a Alejo a comprar una caja de payaso. La abrieron con un martillo y…', pause: 0.05 },
  { file: 'o02', text: '«¡No hay nada!»', pause: 0.1, original: [332.4, 2.1] },
  { file: 'f02', text: 'Vacía. Solo rasguños por dentro. Y desde esa noche, el seis siete aparece por toda la casa.', pause: 0.15 },
  { file: 'f03', text: 'Se va la luz. Alejo se asoma al cuarto de los juegos y ve algo.', pause: 0.05 },
  { file: 'f04', text: '¿Qué crees que vio? Escríbelo antes de que lo veas.', pause: 1.3, comentario: true },
  { file: 'f05', text: 'Al payaso de la caja. Parado en medio del cuarto.', pause: 0.1 },
  { file: 'o03', text: '«O sea, nos quedamos encerrados. ¿Ustedes lo vieron? ¡Sí! Es un payaso. Cierra la puerta, cierra la puerta.»', pause: 0.1, original: [1068.84, 6.9] },
  { file: 'f06', text: 'Eran seis amigos en la casa. Ahora son siete. Y el séptimo quiere entrar.', pause: 0.05 },
];
