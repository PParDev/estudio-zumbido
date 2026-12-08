// Guion: resumen de "24 HORAS VIVIENDO EN MINIATURA" (aj6t1LdUK4Q), escrito el 2026-12-05.
// No es una historia: es un reto de productos miniatura. Se omiten el sketch de Papá Noel y el anuncio del show (0:00–1:09).
// Texto quemado en 0:40, 1:00–1:08, 10:24, 11:08 y 13:28: las tomas evitan esos segundos.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'TODO EN MINIATURA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Un día entero probando cosas en miniatura: una tele del tamaño de un dedo, helicópteros de bolsillo… y un picante diminuto que nadie quería tomar.', pause: 0.3 },
  { file: 'f02', text: 'Empiezan con una Nerf tan chiquita que sus dardos parecen palillos, contra un ejército de soldaditos.', pause: 0.1 },
  { file: 'f03', text: 'Luego, dos helicópteros iguales. Cada uno jura que el suyo es más poderoso, y el plan es chocarlos en el aire.', pause: 0.1 },
  { file: 'oA', text: '«¡Mirá! ¡Y vuela! ¡Que choque!» «¡El mío se va solo!»', pause: 0.2, original: [113.1, 5.0] },
  { file: 'f04', text: 'El único choque fue contra el pasto.', pause: 0.3, comentario: true },
  { file: 'f05', text: 'Después viene el reto de arte: pintar al muñeco indestructible en lienzos miniatura, con pinceles miniatura. Y al final, la cara de todos termina pintada.', pause: 0.1 },
  { file: 'f06', text: 'A la hora de juzgar aparecen detalles que nadie pidió.', pause: 0.1 },
  { file: 'oB', text: '«Pero, ¿qué es eso de ahí? ¡Son las patas de pollo!»', pause: 0.2, original: [216.1, 4.3] },
  { file: 'f07', text: 'Y en otro cuadro, el muñeco ya ni siquiera es el muñeco.', pause: 0.1 },
  { file: 'oC', text: '«Enderman, dibujó a Enderman. Era dibujar al muñeco indestructible, no a Gohan.»', pause: 0.2, original: [239.7, 5.7] },
  { file: 'f08', text: 'Abren una caja llena de cosas diminutas. Hay un cubo Rubik que cabe en una uña… y alguien dice tener uno más chico.', pause: 0.1 },
  { file: 'oE', text: '«Yo tengo un cubo Rubik mucho más pequeño. Es como cuatro veces más pequeño que ese.»', pause: 0.2, original: [303.5, 4.5] },
  { file: 'f09', text: 'También sale un llavero con armónica que sí suena, y una máquina de garra con marcianitos adentro.', pause: 0.1 },
  { file: 'f10', text: 'Y entonces la apuesta: tirar pelotitas a los vasos.', pause: 0.1 },
  { file: 'oF', text: '«El que pierda se va a tener que tomar todo este picante miniatura.» «No, todo no, un poquito.» «¡Todo!»', pause: 0.2, original: [350.7, 6.0] },
  { file: 'f11', text: 'El que pierde mira la botellita e intenta negociar.', pause: 0.1 },
  { file: 'oG', text: '«Yo sé que esto se ve diminuto, pero esto debe picar muchísimo. Pero un poquito, por favor.»', pause: 0.2, original: [374.4, 5.4] },
  { file: 'oH', text: '«¡Dale, que pica, en serio! ¡Dale, que pica!» «No vale. Me la va a pagar.»', pause: 0.2, original: [389.0, 4.0] },
  { file: 'f12', text: 'Una botella del tamaño de un dedo, y terminó con la cabeza bajo la llave del agua.', pause: 0.3, comentario: true },
  { file: 'f13', text: 'Para calmarse, una carrera por una escalera de madera: una patineta de dedo contra una bici miniatura.', pause: 0.1 },
  { file: 'oI', text: '«Mirá cómo baja la escalera…» «Como mi abuela baja la escalera.»', pause: 0.2, original: [419.9, 5.0] },
  { file: 'f14', text: 'En la alberca prueban unas lanchas de control remoto, con un pequeño problema de tamaño.', pause: 0.1 },
  { file: 'oJ', text: '«El control es más grande que la lancha.» «¡Está bueno! ¡No, se cae!»', pause: 0.2, original: [460.5, 4.6] },
  { file: 'f15', text: 'Siguen un calendario de adviento lleno de figuritas, un juego de operar al paciente versión diminuta y un futbolito de mesa. Ahí, uno se siente tan superior que se pone una regla.', pause: 0.1 },
  { file: 'oK', text: '«Voy a jugar con una sola mano.» «Bueno.» «Son malísimos.»', pause: 0.2, original: [609.3, 4.3] },
  { file: 'f16', text: 'Y sí: ganó con una sola mano. Eso dolió más que el picante.', pause: 0.3, comentario: true },
  { file: 'f17', text: 'En la cocina, una licuadora miniatura para hacer hot cakes miniatura. El problema: es tan chiquita que casi no mezcla.', pause: 0.1 },
  { file: 'oL', text: '«Pará, ya tengo una idea.» «¡No, no, no! Va a saltar para todos lados.»', pause: 0.2, original: [699.5, 4.3] },
  { file: 'f18', text: 'Al final salen unos hot cakes de colores. Después, dos cámaras de fotos diminutas: una antigua y una moderna.', pause: 0.1 },
  { file: 'oM', text: '«A ver, te voy a sacar una foto. Ponete ahí…» «¡Salió negra!»', pause: 0.2, original: [754.2, 5.7] },
  { file: 'f19', text: 'Luego, una jenga con piezas tan pequeñas que se sacan con pinzas.', pause: 0.1 },
  { file: 'oN', text: '«¡Y listo!» «¡Perdiste!»', pause: 0.2, original: [795.8, 3.0] },
  { file: 'f20', text: 'Y para cerrar, golf miniatura en el patio.', pause: 0.1 },
  { file: 'oO', text: '«Ay, cero puntos.» «Miren cómo se hace, ¿eh?»', pause: 0.2, original: [844.7, 3.8] },
  { file: 'f21', text: 'Todo fue miniatura, menos el picante. ¿Tú cuál habrías probado primero?', pause: 0.5, comentario: true },
];
