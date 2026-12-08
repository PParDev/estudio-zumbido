// Guion: resumen de "24 HORAS COMIENDO COMIDAS EXTRAÑAS" (m17botdjqpI), escrito el 2026-12-05.
// Recorrido de comidas raras, sin historia. Se omite el anuncio del show (0:00–0:20).
// Texto quemado en 2:56; 10:56 trae marco negro. Momentos originales: `original: [segundo, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'LO MÁS RARO DEL MENÚ';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Un día entero comiendo lo más raro que encontraron: helados que parecen hamburguesas, tacos de grillo, dulces que rompen muelas… y un hot dog del tamaño de un brazo.', pause: 0.3 },
  { file: 'f02', text: 'Empiezan en el restaurante de comida rápida más grande del mundo, donde venden cosas que no hay en ningún otro: pizza, pasta, postres con fruta…', pause: 0.1 },
  { file: 'f03', text: 'Y bebidas de colores con bolitas adentro.', pause: 0.1 },
  { file: 'oB', text: '«Fíjate, está buenísimo porque cuando chupas, empiezan a subir todas las pelotitas. Y se te explotan directamente en la boca.»', pause: 0.2, original: [85.4, 4.8] },
  { file: 'f04', text: 'Abren la cajita de juguete más rara del mundo, y la hamburguesa viene incompleta.', pause: 0.1 },
  { file: 'oC', text: '«Chicos, me estafaron.» «¿Por qué?» «No hay queso. Esta hamburguesa siempre trae queso.»', pause: 0.2, original: [110.7, 5.3] },
  { file: 'f05', text: 'Luego se acaba la pizza, y alguien encuentra una salida elegante.', pause: 0.1 },
  { file: 'oD', text: '«Chicos, me tengo que ir porque me están llamando por allá.» «Nadie te está llamando, mentiroso.» «Chau.»', pause: 0.2, original: [146.3, 5.0] },
  { file: 'f06', text: 'Ahora, helados que parecen otra cosa. Uno es una hamburguesa idéntica, con todo y papel. Otro trae papas fritas de helado… y otro parece algo que nadie quiere ver en un postre.', pause: 0.1 },
  { file: 'oE', text: '«No, miren, esto parece realmente un pedazo de carne. Parece que está como crudo.»', pause: 0.2, original: [199.8, 4.1] },
  { file: 'f07', text: 'También hay uno de zanahoria y una pata de pollo frito… de helado.', pause: 0.1 },
  { file: 'oF', text: '«Pero sabe a chocolate. Menos mal que sabe a chocolate y no a pata de pollo quemado.»', pause: 0.2, original: [254.1, 3.9] },
  { file: 'f08', text: 'Después, un restaurante donde el plato fuerte son tacos de grillo. Cada taco trae como cuarenta.', pause: 0.1 },
  { file: 'oG', text: '«¿Y vos qué tenés ahí?» «Yo tengo huevos de hormiga.»', pause: 0.2, original: [271.0, 3.0] },
  { file: 'f09', text: 'Muerden un huevo de hormiga para ver qué hay adentro.', pause: 0.1 },
  { file: 'oH', text: '«Es que no hay nada adentro.» «Pero ahí estaba una hormiga antes. Estoy 100 % seguro.»', pause: 0.2, original: [304.1, 4.1] },
  { file: 'f10', text: 'Nadie vio la hormiga, pero él jura que estaba.', pause: 0.3, comentario: true },
  { file: 'f11', text: 'En un parque de diversiones prueban un pastel con orejas de ratón.', pause: 0.1 },
  { file: 'oI', text: '«Yo voy a probar una oreja.» «Pero me parece que la oreja no se come, amigo.»', pause: 0.2, original: [340.4, 3.9] },
  { file: 'f12', text: 'Luego, una paleta de caramelo más grande que su cara.', pause: 0.1 },
  { file: 'oJ', text: '«¿Será duro o será blando?» «Obviamente es duro.» «Es duro. Se siente todos los sabores a la vez.»', pause: 0.2, original: [379.4, 6.0] },
  { file: 'f13', text: 'Siguen algodones de azúcar de colores, gomitas ácidas y helados servidos en nubes de algodón, en burritos y dentro de frutas.', pause: 0.1 },
  { file: 'f14', text: 'Y unos sándwiches de helado azul que dan un poco de miedo.', pause: 0.1 },
  { file: 'oK', text: '«Son sándwiches de helado. Me está dando un poco de miedo comerlo. No sé si me voy a convertir como en un alien azul.»', pause: 0.2, original: [518.6, 5.0] },
  { file: 'f15', text: 'En una tienda de dulces de otros países encuentran bebidas raras, golosinas gigantes y unas bolas durísimas.', pause: 0.1 },
  { file: 'oL', text: '«Eso se llama rompe muela porque es tan duro que te rompe la muela. Realmente es muy duro.»', pause: 0.2, original: [607.6, 5.2] },
  { file: 'f16', text: 'Prueban papas sabor huevo frito, panes que se aplastan como juguete y un pepino gigante con sabor a algodón de azúcar.', pause: 0.1 },
  { file: 'oM', text: '«¿Qué es esto? No hay forma de que sea rico.» «No, le dejaste moco.»', pause: 0.2, original: [702.1, 5.6] },
  { file: 'f17', text: 'Un pepino que sabe a algodón de azúcar. Nadie lo pidió, y aun así existe.', pause: 0.3, comentario: true },
  { file: 'f18', text: 'En otro lugar sirven un helado dentro de una alberca miniatura, y hay un reto: terminarse una malteada en cinco segundos.', pause: 0.1 },
  { file: 'oN', text: '«3… 4, 5.» «No tomaste nada, mirá, hasta acá llegó.»', pause: 0.2, original: [735.2, 5.0] },
  { file: 'f19', text: 'Hay un waffle gigante, un postre de banana servido en un fregadero… y para terminar, algo que no cabe en las manos.', pause: 0.1 },
  { file: 'oO', text: '«Una mano, dos manos, tres manos… Creo que es el hot dog más grande que vi en mi vida.»', pause: 0.2, original: [837.8, 5.5] },
  { file: 'f20', text: 'Después de grillos y huevos de hormiga, lo que más miedo dio fue un hot dog. ¿Tú cuál te atreverías a probar?', pause: 0.5, comentario: true },
];
