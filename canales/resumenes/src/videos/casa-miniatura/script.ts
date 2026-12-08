// Guion: resumen de "24 HORAS EN CASA MINIATURA" (Y8n_H_jDoSg), escrito el 2026-12-07.
// Recorrido por cuartos y juegos (distinto de `vivir-miniatura`). Ojo: like encima en 0:56.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'LA CASA MÁS PEQUEÑA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alejo y sus amigos van a pasar veinticuatro horas en la casa más pequeña del mundo. Para entrar, hay que agacharse.', pause: 0.2 },
  { file: 'f02', text: 'Por dentro es como una casa real, pero todo en miniatura.', pause: 0.1 },
  { file: 'oA', text: '«Voy a intentar sentarme. ¡Apenas entro!»', pause: 0.2, original: [14.6, 2.7] },
  { file: 'f03', text: 'Hay una mansión miniatura dentro de la casa miniatura, con alberca y una tele que hasta enciende.', pause: 0.1 },
  { file: 'f04', text: 'En la recámara hay ropa diminuta, y alguien se la prueba completa.', pause: 0.1 },
  { file: 'oB', text: '«¡Ey, me quedó! Los lentes y la valija. ¡Chau! Me voy al cole.»', pause: 0.2, original: [80.6, 5.0] },
  { file: 'f05', text: 'Hay unos calzones que crecen con agua… y un pañal.', pause: 0.1 },
  { file: 'oC', text: '«A ver si me entra. Ahí. Ahí está. Para que no te hagas ni pupú ni pipí encima.»', pause: 0.2, original: [98.2, 5.3] },
  { file: 'f06', text: 'Y una cama donde Valen apenas cabe.', pause: 0.1 },
  { file: 'oD', text: '«A ver si entro. Sí, entro. Sentada, pero entro.»', pause: 0.2, original: [109.1, 4.3] },
  { file: 'f07', text: 'En el cuarto de juegos todo es diminuto: boliche, billar, hockey y ping pong con paletas del tamaño de un dedo.', pause: 0.1 },
  { file: 'oE', text: '«Fue el peor juego de ping pong de la historia.»', pause: 0.2, original: [233.0, 2.4] },
  { file: 'f08', text: 'Hay un supermercado miniatura con frutas, huevos y helados chiquitos, y un cajero muy serio.', pause: 0.1 },
  { file: 'oF', text: '«Dejen de tocarme toda la fruta, que esto es un local serio.»', pause: 0.2, original: [271.7, 2.9] },
  { file: 'f09', text: 'Luego cada uno atiende un puesto: hamburguesas, pizza, café y helados. Y descubren algo.', pause: 0.1 },
  { file: 'oG', text: '«Pero no te estás dando cuenta de algo. La pizzería tiene mi cara, y la hamburguesería tiene tu cara.»', pause: 0.2, original: [327.0, 5.6] },
  { file: 'f10', text: 'La pizza saca un cinco de diez, y la hamburguesa… nadie se anima.', pause: 0.1, comentario: true },
  { file: 'oH', text: '«¿Quién quiere probar la mejor hamburguesa en la ciudad miniatura? —Nadie. Nadie la quiere probar.»', pause: 0.2, original: [443.3, 5.4] },
  { file: 'f11', text: 'Los helados también pasan por la crítica.', pause: 0.1 },
  { file: 'oI', text: '«¿Qué tal? ¡Decí la verdad! ¡No mientas!»', pause: 0.2, original: [475.9, 4.2] },
  { file: 'f12', text: 'Y al final inventan una hamburguesa de donas, con chocolate, fresa… y salsa picante.', pause: 0.1 },
  { file: 'oO', text: '«¡Está picante!»', pause: 0.2, original: [530.8, 1.6] },
  { file: 'f13', text: 'Después juegan a esconder cosas diminutas por toda la casa. Valen esconde una muñeca en un recipiente de salsa.', pause: 0.1 },
  { file: 'oJ', text: '«Acá no lo van a encontrar nunca. Chau, Dora. No te ahogues.»', pause: 0.2, original: [672.3, 3.3] },
  { file: 'f14', text: 'Y cuando por fin la encuentran…', pause: 0.1 },
  { file: 'oK', text: '«¡Ah! ¡Rescataron ahora! ¡Se está ahogando!»', pause: 0.2, original: [735.0, 3.3] },
  { file: 'f15', text: 'También arman figuras de un videojuego de bloques: un cerdo, un monstruo verde, un muñeco… y un pato.', pause: 0.1 },
  { file: 'oL', text: '«A mí me queda ponerle las alas a mi pato. —Es una gallina. Es una gallina.»', pause: 0.2, original: [848.7, 5.0] },
  { file: 'f16', text: 'El monstruo ataca la granja, pero la gallina resiste.', pause: 0.1 },
  { file: 'oM', text: '«¡No!… ¡Pero sobrevivió la gallina!»', pause: 0.2, original: [879.5, 4.1] },
  { file: 'f17', text: 'Y para cerrar, hacen hotcakes miniatura y los reparten entre todos.', pause: 0.1 },
  { file: 'oN', text: '«Creo que quedé con hambre… —Bien rico el Creeper.»', pause: 0.2, original: [939.2, 4.6] },
  { file: 'f18', text: 'Una casa entera en miniatura, y la comida no le alcanzó a nadie. ¿Qué cosa miniatura te gustaría tener?', pause: 0.5, comentario: true },
];
