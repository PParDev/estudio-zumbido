// Guion: resumen de "24 HORAS COMIENDO SIN BAJARNOS DEL AUTO" (MhS5c2K3O7M), escrito el 2026-12-06.
// Reto sin historia: se cuenta como ruta de paradas. Ojo: botón de like encima en 1:00, 3:20 y 12:00; menús con logos en 0:20, 3:04, 4:56–5:04, 11:00, 13:12, 14:04, 15:40.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'SIN BAJARSE DEL AUTO';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alejo y sus amigos van a pasar veinticuatro horas comiendo solo en autoservicios: piden por la ventanilla y comen en la camioneta.', pause: 0.2 },
  { file: 'oA', text: '«El reto es pedir mucha comida. Pero si nos bajamos del auto, ¡perdemos!»', pause: 0.2, original: [2.8, 4.2] },
  { file: 'f02', text: 'En la primera parada piden cajitas con juguete de personajes de videojuego. Les toca el villano… y una estrella.', pause: 0.1 },
  { file: 'f03', text: 'Las papas traen un sobre de polvo para revolverlas dentro de la bolsa, y huelen a ajo.', pause: 0.1 },
  { file: 'oC', text: '«Parece una papa mojada en ramen. ¿Verdad? Sabe a ramen. Sabe a fideos.»', pause: 0.2, original: [92.3, 4.6] },
  { file: 'f04', text: 'El helado trae bolitas que explotan en la boca, y la hamburguesa más grande del menú no resulta tan grande.', pause: 0.1 },
  { file: 'f05', text: 'Pero lo peor llega con una salsa morada que parece poción.', pause: 0.1 },
  { file: 'oD', text: '«¡Extremadamente picante! Arruinaron mis nuggets.»', pause: 0.2, original: [162.1, 4.0] },
  { file: 'f06', text: 'En la segunda parada prueban un refresco congelado color rosa, y el postre de brownie con helado desaparece antes de que todos lo prueben.', pause: 0.1 },
  { file: 'oE', text: '«No, amigo. Te lo comió todo. Yo quería probarlo.»', pause: 0.2, original: [231.4, 4.4] },
  { file: 'f07', text: 'Entonces se les ocurre mezclar todas las bebidas, con refresco de cola y hasta una papa frita adentro.', pause: 0.1 },
  { file: 'oF', text: '«…probar nuestra creación mágica. ¡Está horrible!»', pause: 0.2, original: [262.3, 5.3] },
  { file: 'f08', text: 'En la tercera piden un combo que trae de todo: pollo, puré con salsa, maíz, ensalada y un pastel de pollo que parece sopa.', pause: 0.1 },
  { file: 'f09', text: 'Le echan salsa picante, uno termina con la cara roja, y lo que sobra se lo dan a unas gallinas del estacionamiento.', pause: 0.1 },
  { file: 'oG', text: '«Niñas, tengo algo que contarles. Váyanse de acá. ¡Corran por su vida!»', pause: 0.2, original: [454.6, 5.4] },
  { file: 'f10', text: 'Luego encuentran un puesto de hot dogs con refrescos congelados blancos y azules que saben a algodón de azúcar. Las empanadas no convencen a nadie.', pause: 0.1 },
  { file: 'oH', text: '«Es una pasta horrible. A ver. No es ni siquiera carne ni pollo, no sé qué es.»', pause: 0.2, original: [497.9, 4.1] },
  { file: 'f11', text: 'Al hot dog le faltaba algo, y la solución fue echarle papas fritas encima como lluvia. Y sí, mejoró un poco.', pause: 0.1, comentario: true },
  { file: 'f12', text: 'Después llegan a una heladería con malteadas gigantes, llenas de crema, yogur, chispas de colores y fresas.', pause: 0.1 },
  { file: 'f13', text: 'Como solo les salieron dos juguetes, vuelven al primer lugar por más cajitas. El helado se derrite mientras abren todo.', pause: 0.1 },
  { file: 'oI', text: '«Ey, no, el helado ya no es helado. Ahora es un caldo…»', pause: 0.2, original: [602.6, 2.4] },
  { file: 'f14', text: 'Y en las cajas…', pause: 0.1 },
  { file: 'oJ', text: '«¡Lo vi! ¡Lo vi! ¡Lo vi, amiga! ¡Lo vi! ¿Quién es? ¡La princesa Peach!»', pause: 0.2, original: [630.9, 5.3] },
  { file: 'f15', text: 'Pero lo demás vuelve a repetirse.', pause: 0.1 },
  { file: 'oK', text: '«Ahora tenemos tres Bowser. Y tres estrellas.»', pause: 0.2, original: [648.6, 2.8] },
  { file: 'f16', text: 'En la siguiente parada los juguetes son de superhéroes y les sale el del murciélago. Todos los juguetes los van a regalar a quien le dé like al video.', pause: 0.1 },
  { file: 'f17', text: 'Luego ven una tienda de donas sin ventanilla, así que cambian la regla: pueden bajarse, pero corriendo.', pause: 0.1 },
  { file: 'oL', text: '«Dale, corre. Rápido. ¡Corre, corre, corre!»', pause: 0.2, original: [778.5, 2.4] },
  { file: 'f18', text: 'La dona roja con forma de flor no sabe a nada, y una bebida morada sabe a otra cosa.', pause: 0.1 },
  { file: 'oM', text: '«Tiene gusto a chicle… Horrible sabe esto.»', pause: 0.2, original: [830.5, 4.6] },
  { file: 'f19', text: 'En la cafetería piden bebidas de fresa, de fruta del dragón y una morada con coco que en realidad sabe a café frío. Lo morado, dicen, es puro colorante.', pause: 0.1, comentario: true },
  { file: 'f20', text: 'Ya de noche llegan a la última parada: tacos. Y la bebida azul no le gustó a nadie.', pause: 0.1 },
  { file: 'oO', text: '«¿Por qué es azul?… No me gustó.»', pause: 0.2, original: [946.9, 5.2] },
  { file: 'f21', text: 'Prueban una pizza hecha con masa de taco y frijoles, papas con sabor a nacho, y un taco que se rompe en la primera mordida.', pause: 0.1 },
  { file: 'f22', text: 'Y justo cuando aparece el burrito, empieza a llover dentro de la camioneta.', pause: 0.1 },
  { file: 'oP', text: '«Chicos, nos estamos mojando todo. Hay que ponerle el techo al auto.»', pause: 0.2, original: [1013.1, 3.0] },
  { file: 'oQ', text: '«Esto es como armar un Lego. Listo, ya tenemos techo.»', pause: 0.2, original: [1021.8, 2.8] },
  { file: 'f23', text: 'Diez paradas sin bajarse del auto… bueno, casi. ¿Tú en cuál te habrías quedado a comer?', pause: 0.5, comentario: true },
];
