// Guion: resumen del video de cajas de regalos de Navidad (DkRJoOnc7HE), escrito el 2026-12-09.
// Se omiten los pedidos de like y el sorteo (0:30–0:45, 2:00, 3:40). Whisper no entendió 0:00–0:20. Cada objeto en una sola línea sin llaves internas.
import type { Linea } from '../../shared/guion';

export const TITULO = 'CAJAS DE NAVIDAD';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Santa Claus llega a su taller con un montón de cajas de regalos, y las va abriendo una por una con sus amigos.', pause: 0.2 },
  { file: 'g01', text: 'La primera trae una patineta eléctrica con luces y control remoto.', pause: 0.1 },
  { file: 'f02', text: 'Luego, una arena para batallas de robots, con una sierra que gira y una hélice.', pause: 0.1 },
  { file: 'oA', text: '«¡A luchar!» «¡No! ¡Lo destruí!»', pause: 0.2, original: [68.6, 5.12] },
  { file: 'f03', text: 'Siguen unos muñecos voladores de los Avengers, y hacen una carrera entre Capitán América, Iron Man y Spider-Man.', pause: 0.1 },
  { file: 'oB', text: '«¡Spiderman ganó!»', pause: 0.2, original: [91.58, 1.56] },
  { file: 'g02', text: 'Después aparece un peluche gigante de Stitch, y se enamoran al instante.', pause: 0.1 },
  { file: 'oC', text: '«¡Es demasiado lindo!»', pause: 0.2, original: [106.92, 2.38] },
  { file: 'f04', text: 'Hay un calendario de Funkos de Marvel con el que arman un árbol de Navidad, con Spider-Man en la punta.', pause: 0.1 },
  { file: 'g03', text: 'Una pelota de básquet que brilla en la oscuridad, y nadie les cree hasta que apagan la luz.', pause: 0.1 },
  { file: 'oD', text: '«Sí, es verdad, funciona.»', pause: 0.2, original: [175.64, 1.94] },
  { file: 'f05', text: 'Con disfraces inflables de galleta de jengibre arman una batalla donde todo se vale.', pause: 0.1 },
  { file: 'oE', text: '«Necesito salir de acá.»', pause: 0.2, original: [206.4, 1.92] },
  { file: 'g04', text: 'Prueban un arco con flechas para derribar una estrella, y un tanque que dispara dardos.', pause: 0.1 },
  { file: 'f06', text: 'También hay dulces de Navidad con nombres asquerosos.', pause: 0.1, comentario: true },
  { file: 'oF', text: '«Miren, acá dice que es vómito de Santa.»', pause: 0.2, original: [248.42, 2.81] },
  { file: 'g05', text: 'Y otro que dice ser tripas de muñeco de nieve.', pause: 0.1 },
  { file: 'f07', text: 'Unos robots diminutos pelean por no caerse de la mesa, y luego juegan limbo con un inflable navideño.', pause: 0.1 },
  { file: 'f08', text: 'Abren un Furby, le ponen nombre, la peinan, y se queda dormida.', pause: 0.1 },
  { file: 'oG', text: '«Creo que tiene sueño.»', pause: 0.2, original: [333.04, 1.55] },
  { file: 'g06', text: 'En un juego de embocar pelotas, Santa compite contra el Grinch.', pause: 0.1 },
  { file: 'oH', text: '«¡Así lo hace Santa!»', pause: 0.2, original: [344.82, 1.98] },
  { file: 'f09', text: 'Hay un robot que echa humo, y un slime que en realidad es gelatina comestible.', pause: 0.1 },
  { file: 'oI', text: '«Tiene gusto a manzana.»', pause: 0.2, original: [390.9, 2] },
  { file: 'g07', text: 'Después enfrentan a un escorpión robot contra una araña de control remoto.', pause: 0.1 },
  { file: 'oJ', text: '«Mi escorpión logró huir de la araña.»', pause: 0.2, original: [414.96, 3.38] },
  { file: 'f10', text: 'Un camión lanzador de autos, un gato robot, un aro de básquet gigante...', pause: 0.1 },
  { file: 'g08', text: 'Y un calendario con gomitas en forma de hamburguesa de Bob Esponja, todas de colores distintos.', pause: 0.1 },
  { file: 'oK', text: '«Son las mejores gomitas que he comido en mi vida.»', pause: 0.2, original: [493.14, 2.89] },
  { file: 'f11', text: 'Un robot dibuja un reno mientras ellos bailan, y con un calendario de plastilina hacen figuras navideñas.', pause: 0.1 },
  { file: 'oL', text: '«Es un reno rebelde.»', pause: 0.2, original: [556.7, 1.73] },
  { file: 'f12', text: 'Para cerrar, un tiro al blanco y un juego de balde con agua que se le cae en la cabeza a quien pierde.', pause: 0.1 },
  { file: 'oM', text: '«¡Gané!»', pause: 0.2, original: [631.28, 1.72] },
  { file: 'f13', text: '¿Cuál de todos estos regalos te gustaría encontrar bajo el árbol?', pause: 0.5, comentario: true },
];
