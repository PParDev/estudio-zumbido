// Guion: resumen de "24 HORAS EN CASA RODANTE" (vhdJpqTPqh4), escrito el 2026-12-05.
// Reto sin historia: se cuenta como recorrido. Ojo: precios quemados en 2:16–3:04, subtítulos en 9:20 y 15:48–15:52.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = '24 HORAS SOBRE RUEDAS';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alejo y sus amigos van a pasar veinticuatro horas en una casa rodante gigante. Y al final, uno de ellos va a dormir donde nadie querría.', pause: 0.3 },
  { file: 'f02', text: 'Por dentro parece departamento: sillones que dan masaje, una mesa que se vuelve cama… y con un botón, las paredes se mueven.', pause: 0.1 },
  { file: 'oB', text: '«Miren lo que pasa. Miren cómo esta pared se va yendo para allá. Y cómo esta se va yendo para allá.»', pause: 0.2, original: [26.3, 4.9] },
  { file: 'f03', text: 'Afuera hay un lago, y un letrero avisa que hay caimanes. Mandan el dron para verlo de cerca… y el caimán también se acerca.', pause: 0.1 },
  { file: 'oC', text: '«Chicos, creo que está viniendo. Sí, está viniendo a nosotros. Está ahí, ahí viene.»', pause: 0.2, original: [65.4, 3.6] },
  { file: 'f04', text: 'Mejor se alejan. Como no tienen comida, se meten a una cabina llena de billetes volando para ver cuánto pueden gastar.', pause: 0.1 },
  { file: 'f05', text: 'Con lo que atrapan van al súper, y cada quien elige su comida con el dinero justo.', pause: 0.1 },
  { file: 'f06', text: 'Pero para comer hay que girar la ruleta de castigos. Y el primer premio llega… derretido.', pause: 0.1 },
  { file: 'oE', text: '«¡Se derritieron todos! En algún momento acá adentro hubo un Minion. Ahora hay una masa de helado.»', pause: 0.2, original: [211.3, 5.4] },
  { file: 'f07', text: 'A su amiga le toca que le pinten la cara, y le dejan unas mejillas verdes que le van a durar todo el día.', pause: 0.1 },
  { file: 'f08', text: 'Luego van a una juguetería por cosas para sobrevivir la noche. Cada quien elige un peluche de almohada… y encuentran algo que mejor nadie debería comprar.', pause: 0.1 },
  { file: 'oF', text: '«Esto está como medio turbio. Es raro esto, chicos. Hace ruido. Pero no metas el dedo ahí.»', pause: 0.2, original: [356.0, 5.3] },
  { file: 'f09', text: 'Ponen a prueba a su amiga: si adivina el nombre de cinco personajes, le regalan lo que quiera. Y a la tercera ya se le complica.', pause: 0.1 },
  { file: 'oG', text: '«¿Cómo se llama él?» «Bertrox.» «¿What?»', pause: 0.2, original: [395.0, 3.4] },
  { file: 'f10', text: 'Lo logra de milagro. Y uno de ellos se arma con el lanzador más grande de la tienda.', pause: 0.1 },
  { file: 'oI', text: '«Si alguien me quiere venir a molestar o robar mi cama, yo ataco con esto.»', pause: 0.2, original: [457.2, 4.1] },
  { file: 'f11', text: 'Un hombre listo para todo… menos para lo que viene.', pause: 0.3, comentario: true },
  { file: 'f12', text: 'Porque entonces llega el reto: carreras en bicicletas miniatura. Y la apuesta sube.', pause: 0.1 },
  { file: 'oJ', text: '«Y el que pierde duerme afuera en la casa rodante.» «No, en el techo.»', pause: 0.2, original: [537.0, 3.5] },
  { file: 'f13', text: 'La carrera termina en pleito.', pause: 0.1 },
  { file: 'oK', text: '«¡Se paró!» «¡No me paré!» «¡No! ¡Lo empujaste!»', pause: 0.2, original: [556.3, 3.1] },
  { file: 'f14', text: 'Pierde contra una bici de unicornio. Pide revancha de trucos… y también la pierde. Le toca el techo.', pause: 0.1 },
  { file: 'f15', text: 'En la noche le preparan a su amiga un no cumpleaños sorpresa, con globos de letras que no alcanzan.', pause: 0.1 },
  { file: 'oL', text: '«Tenemos un problema: no nos alcanza para la I.» «Se soluciona.»', pause: 0.2, original: [619.4, 4.1] },
  { file: 'f16', text: 'Le ponen una máscara de cubo verde, y cuando abre los ojos no entiende nada.', pause: 0.1 },
  { file: 'oM', text: '«¡Sos un Creeper!» «¿Por qué un Creeper?»', pause: 0.2, original: [667.0, 3.3] },
  { file: 'f17', text: 'Su regalo es un disfraz de princesa del hielo, con zapatos de cristal incluidos.', pause: 0.1 },
  { file: 'oN', text: '«Yo solo quiero que miren mis zapatos. Y encima esto me queda chico.»', pause: 0.2, original: [713.3, 4.8] },
  { file: 'f18', text: 'Zapatos chicos y vestido de princesa: el no cumpleaños más honesto del mundo.', pause: 0.3, comentario: true },
  { file: 'f19', text: 'Después hay concurso de preguntas, y una de geografía se pone difícil.', pause: 0.1 },
  { file: 'oO', text: '«¡China!» «¡No! ¡No es! ¡Rusia! ¡Es Rusia!»', pause: 0.2, original: [801.5, 2.9] },
  { file: 'f20', text: 'Llega la hora de dormir. El que perdió sube al techo esperando que haya algo bueno allá arriba.', pause: 0.1 },
  { file: 'oP', text: '«¿Y mi jacuzzi? Ah, lo sacaron. Así que este va a ser mi cuarto por esta noche.»', pause: 0.2, original: [842.3, 4.0] },
  { file: 'f21', text: 'Su única compañía es el peluche que eligió de almohada.', pause: 0.1 },
  { file: 'oQ', text: '«Bueno, tocó dormir afuera. Solo somos el zombie, yo y la noche. Lo único que espero es que no llueva y no caerme.»', pause: 0.2, original: [922.8, 5.4] },
  { file: 'oR', text: '«El sol me está matando. No saben lo horrible que dormí.»', pause: 0.2, original: [937.0, 4.8] },
  { file: 'f22', text: 'Sobrevivió a los caimanes, al techo y al sol. Y todavía le esperan globos de agua y salsa picante. ¿Tú dormirías una noche en el techo de una casa rodante?', pause: 0.5, comentario: true },
];
