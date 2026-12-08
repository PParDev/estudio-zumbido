// Guion: resumen de "24 HORAS EN EL AUTO" (WikE-xReic4), escrito el 2026-12-07.
// Recorrido por retos alrededor de la camioneta. Ojo: like encima en 1:32–1:42 y 2:16.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = '24 HORAS EN EL AUTO';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alejo y sus amigos van a pasar veinticuatro horas en un auto. Y empiezan en la fila para pedir comida sin bajarse.', pause: 0.2 },
  { file: 'f02', text: 'La regla: pedir exactamente lo mismo que el auto de adelante. Y adelante va un deportivo rojo.', pause: 0.1 },
  { file: 'f03', text: 'Lo que les toca es enorme: una hamburguesa con cinco carnes, extra queso y extra todo.', pause: 0.1 },
  { file: 'oA', text: '«¿Quién se va a comer la hamburguesa de cinco carnes?»', pause: 0.2, original: [29.2, 2.6] },
  { file: 'f04', text: 'Después abren sobres de cartas de colección, y les salen de las más brillantes.', pause: 0.1 },
  { file: 'f05', text: 'Atrás del auto juegan algo peligroso: uno se pone una máscara de pez, alguien le pega y tiene que adivinar quién fue.', pause: 0.1 },
  { file: 'oB', text: '«Fue Alejo. ¡Fue Alejo!»', pause: 0.2, original: [159.3, 3.4] },
  { file: 'f06', text: 'Le pegan tan fuerte que lo que usaban para golpear explota. Así que cambian a pescados de juguete, y él va probando nombres.', pause: 0.1 },
  { file: 'oC', text: '«Asbel. —No. —Kevin. —Sí.»', pause: 0.2, original: [191.4, 5.2] },
  { file: 'f07', text: 'Luego sale una máquina de toques eléctricos. Uno se pone una máscara de perro, y le van subiendo la potencia.', pause: 0.1 },
  { file: 'oD', text: '«¡Mirá, no aguanto! —El perrito tiene que aguantar.»', pause: 0.2, original: [259.4, 3.0] },
  { file: 'f08', text: 'Abren un huevo de juguete que dice traer treinta y cinco sorpresas. No eran treinta y cinco.', pause: 0.1, comentario: true },
  { file: 'oF', text: '«Y esto que no sé qué es, como fideo. —No, son los intestinos. Pensé que iban a ser mejores las cosas que había.»', pause: 0.2, original: [320.6, 5.9] },
  { file: 'f09', text: 'Después prueban algodón de azúcar de sabores raros: picante, limón ácido y pepino.', pause: 0.1 },
  { file: 'oG', text: '«Parece una torta de limón. Esto huele horrible.»', pause: 0.2, original: [353.8, 3.2] },
  { file: 'f10', text: 'Y bastones de dulce con sabores todavía peores, como sopa de pollo.', pause: 0.1 },
  { file: 'oH', text: '«Tiene mucho sabor a pollo. Horrible.»', pause: 0.2, original: [387.9, 2.8] },
  { file: 'f11', text: 'En la tarde sacan cometas: una serpiente, un dragón y un pulpo llamado Pablo. Gana el que vuele más alto.', pause: 0.1 },
  { file: 'oI', text: '«¡El pulpo, Pablo! ¡Está volando!»', pause: 0.2, original: [439.3, 2.3] },
  { file: 'oJ', text: '«¡No! ¡Se me fue el dragón!»', pause: 0.2, original: [443.6, 2.1] },
  { file: 'f12', text: 'Alejo corre a rescatar el dragón, y la serpiente termina rota.', pause: 0.1 },
  { file: 'f13', text: 'Luego, los caramelos más ácidos del mundo. El que haga cara de ácido recibe castigo.', pause: 0.1 },
  { file: 'oK', text: '«Si suena la armónica, pescadazo en la cara.»', pause: 0.2, original: [507.3, 3.5] },
  { file: 'f14', text: 'Hay trampas, repeticiones, y al final una guerra de pescados.', pause: 0.1, comentario: true },
  { file: 'oL', text: '«Me quedé sin pescado. ¡Gané!»', pause: 0.2, original: [556.1, 3.6] },
  { file: 'f15', text: 'Después abren un cofre con dulces de otros países: tamarindo, chile, chocolate gigante… y empaques con bichos dibujados.', pause: 0.1 },
  { file: 'oM', text: '«Simplemente tiene una hormiga en el packaging.»', pause: 0.2, original: [634.0, 2.2] },
  { file: 'f16', text: 'Cae la noche, y Alejo arma una casa de campaña atrás de la camioneta.', pause: 0.1 },
  { file: 'oN', text: '«Va a ser mejor dormir cómodo acá afuera que ahí adentro todos encerrados.»', pause: 0.2, original: [668.4, 3.8] },
  { file: 'f17', text: 'Pero la amiga se mete primero, y los demás deciden maquillarla con marcadores. Hasta juegan gato en su cachete.', pause: 0.1 },
  { file: 'f18', text: 'Cuando la dejan llena de colores, ella ya no quiere saber nada.', pause: 0.1 },
  { file: 'oO', text: '«No, no, no. ¿Saben qué? No quiero más nada. Me voy a ir a dormir. Quiero que se vayan de acá.»', pause: 0.2, original: [785.8, 4.3] },
  { file: 'f19', text: 'Último reto: ver quién aguanta más pinzas en la cara. Nariz, orejas, labios… Cuentan doce contra nueve.', pause: 0.1 },
  { file: 'oP', text: '«¡Vamos, gané!»', pause: 0.2, original: [844.8, 1.2] },
  { file: 'f20', text: 'Veinticuatro horas en un auto, y casi nadie las pasó adentro. ¿Qué reto te animarías a hacer?', pause: 0.5, comentario: true },
];
