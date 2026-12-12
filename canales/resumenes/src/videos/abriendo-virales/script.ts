// Guion: resumen de "ABRIENDO PRODUCTOS VIRALES DE INTERNET" (ise-J04cr5M), escrito el 2026-12-08.
// Bodega llena de cajas. Se omiten el anuncio del inicio (0:05–0:22) y el sorteo (1:21–2:03).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'CAJAS MISTERIOSAS VIRALES';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alejo compró un montón de cajas misteriosas por internet. En una de ellas hay una silla que da toques si mientes.', pause: 0.2 },
  { file: 'f02', text: 'La primera caja es gigante: una máquina de garra. Todos quieren sacar algo.', pause: 0.1 },
  { file: 'oA', text: '«A ver, miren, es muy linda. Ahora voy yo.»', pause: 0.2, original: [36.28, 3.42] },
  { file: 'f03', text: 'Luego, una pista de carreras con un botón para sacar al rival del camino. Gana Alejo.', pause: 0.1 },
  { file: 'oB', text: '«Mira, tu bandera todavía sigue alta. Así que gané yo.»', pause: 0.2, original: [77.52, 5.49] },
  { file: 'f04', text: 'Después salen al parque a probar un cohete de agua. Sube muchísimo.', pause: 0.1 },
  { file: 'oC', text: '«¡Ah, no! ¡Nos quedó en el árbol! Hay que bajarlo.»', pause: 0.2, original: [140.78, 5.56] },
  { file: 'f05', text: 'De regreso, abren cajitas sorpresa de superhéroes. Cada quien quiere el suyo.', pause: 0.1 },
  { file: 'oD', text: '«Y me tocó… ¿Quién es este? Thor.»', pause: 0.2, original: [167.96, 3.32] },
  { file: 'f06', text: 'Y llega la silla. Se juegan quién se sienta, y al perdedor lo amarran de pies y manos.', pause: 0.1 },
  { file: 'oE', text: '«Si no nos mientes, no te va a pasar nada.»', pause: 0.2, original: [238.24, 2.48] },
  { file: 'f07', text: 'Le preguntan por una chica, por sus mocos y hasta una suma imposible. La silla no perdona.', pause: 0.1, comentario: true },
  { file: 'f08', text: 'Siguiente caja: un dragón y un águila que vuelan. Uno de los dos termina atorado en las ramas.', pause: 0.1 },
  { file: 'oF', text: '«Hay que tirar el dragón para bajar al águila.»', pause: 0.2, original: [288.24, 2] },
  { file: 'f09', text: 'También hay un traje que, según dicen, te hace aguantar cualquier golpe. Lo prueban a pelotazos.', pause: 0.1 },
  { file: 'oG', text: '«Definitivamente es falso, este traje no te hace indestructible.»', pause: 0.2, original: [379.02, 3.1] },
  { file: 'f10', text: 'Aparecen una esfera robot con ojos y un perrito electrónico que obedece órdenes. Más o menos.', pause: 0.1, comentario: true },
  { file: 'f11', text: 'En otra caja viene un juego de plastilina para hacer peinados. El muñeco sale de colores… y luego sin pelo.', pause: 0.1 },
  { file: 'oH', text: '«Quedó pelada.»', pause: 0.2, original: [776.92, 1.29] },
  { file: 'f12', text: 'Arman una pista de tubos para lanzar pelotas, y prueban un juguete que dispara sal.', pause: 0.1 },
  { file: 'f13', text: 'Y no todo sale bien: una caja enorme trae empaques vacíos.', pause: 0.1 },
  { file: 'oI', text: '«Nos estafaron, amigo.»', pause: 0.2, original: [919.68, 1.89] },
  { file: 'f14', text: 'Otra trae billetes que resultan ser comestibles.', pause: 0.1 },
  { file: 'oJ', text: '«Sí, son billetes comestibles. De hecho, están bastante ricos.»', pause: 0.2, original: [935.34, 4.12] },
  { file: 'f15', text: 'Con una pasta de colores soplan burbujas gigantes que casi flotan.', pause: 0.1 },
  { file: 'oK', text: '«Es increíble, es como una burbuja gigante.»', pause: 0.2, original: [1037.54, 2.44] },
  { file: 'f16', text: 'La caja más rara trae comida hecha con lombriz. Y sí, la prueban.', pause: 0.1 },
  { file: 'oL', text: '«¡Ya lo probé! ¡Está riquísimo!»', pause: 0.2, original: [1228.02, 1.66] },
  { file: 'f17', text: 'Luego, una cabeza de gelatina que promete ser indestructible. Le dan con todo.', pause: 0.1 },
  { file: 'oM', text: '«No, es indestructible.»', pause: 0.2, original: [1342.94, 2.92] },
  { file: 'f18', text: 'La última sorpresa es enorme: un juego donde, si le atinas al blanco, alguien cae al agua.', pause: 0.1 },
  { file: 'oN', text: '«Entonces la persona cae acá abajo del agua.»', pause: 0.2, original: [1390.76, 2.12] },
  { file: 'f19', text: 'De todas las cajas, ¿cuál te hubiera gustado abrir a ti?', pause: 0.5, comentario: true },
];
