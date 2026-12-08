// Guion: resumen de "EL MEJOR ARTE DE PASTEL GANA" (_pbL6RSlLSE), escrito el 2026-12-06.
// Concurso por rondas, sin nombrar a los personajes en la voz. Ojo: anuncio de un festival en 0:05–0:22; like encima en 3:28–3:32; emojis encima en 10:32.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'ARTE CON PASTEL';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alejo y sus amigos se dividen en dos equipos para hacer figuras de pastel. Cada ronda, un personaje distinto.', pause: 0.2 },
  { file: 'f02', text: 'En la primera, un equipo hace a un gato monstruo azul, y el otro a una cantante de caricatura.', pause: 0.1 },
  { file: 'f03', text: 'Cortan, pegan con crema y cubren todo de colores. El gato termina con ojos naranjas, colmillos y la lengua de fuera.', pause: 0.1 },
  { file: 'oA', text: '«Esta la ganamos nosotros. Yo creo que claramente el gato está mejor que Rumi.»', pause: 0.2, original: [186.0, 4.2] },
  { file: 'f04', text: 'Al final, los dos equipos se ponen de acuerdo… más o menos.', pause: 0.1 },
  { file: 'oB', text: '«El nuestro le falta como prolijidad, pero está más lindo. —El de ustedes está más prolijo, pero está más feo.»', pause: 0.2, original: [197.0, 6.0] },
  { file: 'f05', text: 'Detrás de un refrigerador hay un pasadizo secreto a un cuarto helado, lleno de dulces para decorar.', pause: 0.1 },
  { file: 'oC', text: '«Es como un congelador. Estamos como en la Antártida.»', pause: 0.2, original: [221.3, 3.4] },
  { file: 'f06', text: 'Ahí, un botón les dice el siguiente pastel: un monstruo verde de bloques… y su cerdo rosa.', pause: 0.1 },
  { file: 'oD', text: '«Cerdo. ¡El cerdo de Minecraft!»', pause: 0.2, original: [244.3, 2.0] },
  { file: 'f07', text: 'El monstruo verde termina con bigote, lentes y cejas.', pause: 0.1 },
  { file: 'oE', text: '«Ok, nosotros tenemos al mejor creeper bigotudo con lentes y cejas.»', pause: 0.2, original: [350.9, 4.8] },
  { file: 'f08', text: 'Pero el cerdo tiene un secreto.', pause: 0.1 },
  { file: 'oF', text: '«Miren lo que pasa cuando uno quiere comer un pedazo de su torta… No es torta esto.»', pause: 0.2, original: [369.8, 5.5] },
  { file: 'f09', text: 'Luego cambian los equipos: unos hacen a un superhéroe de armadura roja y los otros a un gigante verde con muchos abdominales.', pause: 0.1 },
  { file: 'f10', text: 'Después viene el plomero del bigote contra su dinosaurio verde, y el dinosaurio no se quiere quedar de pie.', pause: 0.1 },
  { file: 'oG', text: '«Por favor, que quede… Quedó. No se parece a Yoshi, pero bueno, va quedando.»', pause: 0.2, original: [517.4, 5.2] },
  { file: 'f11', text: 'En el plomero, la letra de la gorra tampoco sale a la primera.', pause: 0.1 },
  { file: 'oH', text: '«¿Qué letra es esa? No, no. No quedó. Pero mejorala un poco. Esa no es una M.»', pause: 0.2, original: [559.4, 5.1] },
  { file: 'f12', text: 'Y cuando ven el dinosaurio terminado, el otro equipo no se aguanta.', pause: 0.1 },
  { file: 'oI', text: '«Eso no es Yoshi, ese es Barney.»', pause: 0.2, original: [612.7, 2.3] },
  { file: 'f13', text: 'Así que deciden calificar lo lindo, lo rico… y lo resistente.', pause: 0.1 },
  { file: 'oJ', text: '«¡Lo resistente! ¡No!… No bastó ni que haya un sismo, ni un terremoto. Él cayó solo.»', pause: 0.2, original: [638.3, 5.6] },
  { file: 'f14', text: 'Con la esponja amarilla y la estrella rosa quedan empatados, así que cada equipo arregla el pastel del otro: flequillo, bigote, lentes… y hasta una verruga.', pause: 0.1, comentario: true },
  { file: 'oK', text: '«Miren cómo va a mejorar su Patricio. Es un Bob Esponja francés.»', pause: 0.2, original: [718.5, 3.6] },
  { file: 'f15', text: 'La siguiente ronda la gana quien termine primero: un hombre araña contra un astronauta de juguete.', pause: 0.1 },
  { file: 'oL', text: '«¡Listo! ¡Listo! ¡Terminamos! A ver… ¡No, no, no! ¡Eso no va!»', pause: 0.2, original: [788.0, 4.9] },
  { file: 'f16', text: 'Luego hacen a un monstruo azul y a su novia rosa, con orejas enormes y flores de crema. Ninguno se parece mucho.', pause: 0.1 },
  { file: 'oM', text: '«No, ni tu compañero te da la razón. —Bueno, entonces perdimos los dos.»', pause: 0.2, original: [892.5, 4.2] },
  { file: 'f17', text: 'Y en la última ronda, el monstruo de un ojo contra el peludo de manchas. Pero con dificultad.', pause: 0.1 },
  { file: 'oN', text: '«Esposados. ¡No! Esposados.»', pause: 0.2, original: [906.2, 2.5] },
  { file: 'f18', text: 'Y por si fuera poco…', pause: 0.1 },
  { file: 'oO', text: '«Ojos tapados. ¡No! ¡Sin ver!»', pause: 0.2, original: [913.4, 2.1] },
  { file: 'f19', text: 'Con las manos amarradas y sin ver, eligen los colores al tacto y untan la crema a cuatro manos.', pause: 0.1, comentario: true },
  { file: 'f20', text: 'El monstruo de un ojo queda con dientes de triángulo, y al final se lo comen.', pause: 0.1 },
  { file: 'f21', text: 'Ocho rondas de pastel, y casi ninguno salió como en la caja. ¿Cuál te habría gustado probar?', pause: 0.5, comentario: true },
];
