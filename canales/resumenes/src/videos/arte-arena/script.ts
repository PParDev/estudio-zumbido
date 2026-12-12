// Guion: resumen de "EL MEJOR ARTE CON ARENA GANA" (ECU-4MacLXs), escrito el 2026-12-08.
// Concurso por rondas; la voz no nombra personajes. Se omite el sorteo (2:52–3:06).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'ARTE CON ARENA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alejo y sus amigos compiten haciendo figuras con arena. Gana el equipo que mejor lo haga, aunque muchas no sobreviven.', pause: 0.2 },
  { file: 'f02', text: 'Primera ronda: dos personajes de videojuego. Un equipo presume de lo liso y cuadrado que le va quedando.', pause: 0.1 },
  { file: 'oA', text: '«Porque es arena y la arena no se pega.»', pause: 0.2, original: [95.08, 2.1] },
  { file: 'f03', text: 'Cuando terminan, intentan levantar al muñeco para que salude. Mala idea.', pause: 0.1, comentario: true },
  { file: 'oB', text: '«¡No! Ganamos.»', pause: 0.2, original: [172.28, 2.28] },
  { file: 'f04', text: 'Segunda ronda: un pececito contra un extraterrestre. No tienen el tono de verde, así que lo mezclan.', pause: 0.1 },
  { file: 'oC', text: '«Chicos, está horrible eso.»', pause: 0.2, original: [288.62, 1.31] },
  { file: 'f05', text: 'Luego toca comida: un hot dog contra una hamburguesa doble. Se ven tan bien que alguien les da una mordida.', pause: 0.1 },
  { file: 'oD', text: '«Sabe a arena.»', pause: 0.2, original: [413.52, 1.1] },
  { file: 'f06', text: 'En la ronda de monstruos de bolsillo, un equipo golpea un molde y le sale un castillo en vez del personaje.', pause: 0.1 },
  { file: 'oE', text: '«Pero, amigo, quedó un castillo de arena.»', pause: 0.2, original: [441.52, 3.11] },
  { file: 'f07', text: 'Después se ponen lentes que cambian los colores, y tienen que adivinar cuál arena es amarilla.', pause: 0.1 },
  { file: 'oF', text: '«¿Este será amarillo? No, este es como, este es naranja.»', pause: 0.2, original: [515.34, 3.13] },
  { file: 'f08', text: 'Trabajan muy seguros, hasta que llega el momento de quitarse los lentes.', pause: 0.1 },
  { file: 'oG', text: '«¡Es verde!»', pause: 0.2, original: [617.66, 2.42] },
  { file: 'f09', text: 'Y otra vez intentan levantar su obra, ahora con mucho cuidado. Dura casi nada.', pause: 0.1, comentario: true },
  { file: 'oH', text: '«No tenías que levantarlo tanto.»', pause: 0.2, original: [645.1, 4.5] },
  { file: 'f10', text: 'Siguiente: castillos. Un equipo hace torres de colores; el otro, un castillo en medio del pantano, con un pez y un cangrejo.', pause: 0.1 },
  { file: 'oI', text: '«El nuestro al final es una planta nuclear.»', pause: 0.2, original: [778.44, 3.02] },
  { file: 'f11', text: 'En la ronda de caritas hay una que llora, una que vomita y un diablito. Y discuten cuál es la peor.', pause: 0.1 },
  { file: 'oJ', text: '«¿Cómo va a ser el mío el peor?»', pause: 0.2, original: [868.98, 1.56] },
  { file: 'f12', text: 'Con los animales aparece un problema: dos quieren hacer un mono, y uno lo quiere rosado.', pause: 0.1 },
  { file: 'oK', text: '«No existen los monos rosados.»', pause: 0.2, original: [898.16, 2.73] },
  { file: 'f13', text: 'La ronda más difícil: unos no pueden ver y otros tienen que usar manos de juguete. Así arman una nave espacial.', pause: 0.1 },
  { file: 'oL', text: '«Está quedando horrible.»', pause: 0.2, original: [1094.22, 1.41] },
  { file: 'oM', text: '«Está mal, pero no tan mal.»', pause: 0.2, original: [1111.86, 1.83] },
  { file: 'f14', text: 'La final es de un mundo de cubos: un hacha contra el personaje principal. Que, por cierto, salió sin brazos.', pause: 0.1 },
  { file: 'oN', text: '«Nos estábamos olvidando los brazos de Steve.»', pause: 0.2, original: [1185.94, 1.84] },
  { file: 'f15', text: '¿Cuál figura te habría quedado mejor a ti?', pause: 0.5, comentario: true },
];
