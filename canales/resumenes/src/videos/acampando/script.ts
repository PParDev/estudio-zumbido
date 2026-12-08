// Guion: resumen de "24 HORAS ACAMPANDO AZUL VS. ROSA" (NiWIVBGWkU0), escrito el 2026-12-06.
// Competencia por equipos: tienda, alberca, retos y noche. Ojo: like encima en 0:52, 3:48 y 8:48; textos quemados en 15:52 y 17:20–17:24.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'AZUL CONTRA ROSA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alejo y sus amigos van a pasar veinticuatro horas acampando: un equipo en una carpa azul, y el otro en una carpa rosa.', pause: 0.2 },
  { file: 'f02', text: 'Primero van a la tienda por todo lo que necesitan… pero solo cosas de su color. Y lo que compren lo van a regalar a quien le dé like.', pause: 0.1 },
  { file: 'f03', text: 'Escogen flotadores, pistolas de agua, peluches y hasta un burbujero rosa con una forma muy discutible.', pause: 0.1 },
  { file: 'oA', text: '«Chicos, no es una caca, es un helado. —Bueno, es una caca sobre un helado.»', pause: 0.2, original: [212.3, 4.9] },
  { file: 'f04', text: 'Y pronto el equipo azul se da cuenta de que el rosa le copia todo.', pause: 0.1, comentario: true },
  { file: 'oB', text: '«Ustedes entienden que nosotros estamos al lado de ustedes y escuchamos todo. Pero no pueden copiarnos todo lo que hacemos. Son peor que la sombra.»', pause: 0.2, original: [270.0, 6.0] },
  { file: 'f05', text: 'De regreso, amarran sus autos a control remoto para ver cuál jala más fuerte. El que pierda se mete a la alberca.', pause: 0.1 },
  { file: 'oC', text: '«¡Quedó atorado con una lámpara!»', pause: 0.2, original: [413.5, 1.8] },
  { file: 'f06', text: 'Pierde el equipo rosa, y uno de ellos se ofrece a pagar la apuesta.', pause: 0.1 },
  { file: 'oD', text: '«Bueno, yo me meto a la piscina porque mi compañera le tiene miedo al agua. —¡No, no, no!»', pause: 0.2, original: [419.9, 4.6] },
  { file: 'f07', text: 'En la alberca siguen las carreras: tortugas que nadan solas, y un tiburón contra un pato.', pause: 0.1 },
  { file: 'oE', text: '«Ganó la nuestra. —No, no, no, siempre se gana con trampa.»', pause: 0.2, original: [472.8, 4.6] },
  { file: 'oF', text: '«No, ¿por qué el mío siempre va para el otro lado?»', pause: 0.2, original: [487.4, 3.1] },
  { file: 'f08', text: 'Y en la búsqueda de pulpos bajo el agua, alguien del equipo rosa termina compitiendo sola.', pause: 0.1 },
  { file: 'oG', text: '«¿Dónde está mi equipo rosa? Estoy jugando sola acá.»', pause: 0.2, original: [502.4, 4.0] },
  { file: 'f09', text: 'Luego viene una guerra de pistolas de agua, hasta que alguien pide una tregua.', pause: 0.1 },
  { file: 'oH', text: '«¡Ríndanse! Ahora hay que tener paz, hay que tener paz…»', pause: 0.2, original: [588.5, 3.4] },
  { file: 'f10', text: 'La tregua dura poco: los dos equipos se acusan de romper las reglas del color, y la comida del equipo azul termina en otras manos.', pause: 0.1 },
  { file: 'oI', text: '«¡Ey! ¡No!… Increíble esto. ¡Ey! ¡Ey! ¡Nos están comiendo toda la comida!»', pause: 0.2, original: [658.2, 5.1] },
  { file: 'f11', text: 'Con arco y flecha se ganan el derecho de robarle cosas al otro equipo, y la carpa azul se llena de cojines rosas.', pause: 0.1 },
  { file: 'f12', text: 'Ahí adentro hay otro reto: botanas picantes.', pause: 0.1 },
  { file: 'oJ', text: '«Sin reaccionar, ¿eh? El que reacciona… pierde.»', pause: 0.2, original: [743.6, 2.4] },
  { file: 'f13', text: 'Después juegan boliche con lo que sea, hasta con un sillón inflable, y una carrera de torres de vasos. El que pierde se come un pepino con gomitas, jarabe y colorante.', pause: 0.1, comentario: true },
  { file: 'oK', text: '«Es de las cosas más feas que probé en mi vida. Pero miren, es azul. Por dentro, el pepino.»', pause: 0.2, original: [892.4, 4.8] },
  { file: 'f14', text: 'En un kit de emergencia encuentran una brújula con silbato, un impermeable y una manta térmica que no parece servir… pero sí.', pause: 0.1 },
  { file: 'oL', text: '«¿Realmente esto te calienta? Parece que no, pero sí calienta. Ya estoy sintiendo el calor.»', pause: 0.2, original: [929.9, 4.6] },
  { file: 'f15', text: 'Ya de noche juegan un gato con luces, carreras de autos y un juego del impostor. Y llega la hora de dormir.', pause: 0.1 },
  { file: 'f16', text: 'En la carpa azul no caben bien, así que Alejo le pide asilo al otro equipo.', pause: 0.1 },
  { file: 'oM', text: '«Ahora soy rosa. —No tenemos espacio para azules.»', pause: 0.2, original: [1122.9, 5.0] },
  { file: 'f17', text: 'Al final se acomoda afuera, en el sillón inflable.', pause: 0.1 },
  { file: 'oN', text: '«Igual te digo que creo que voy a estar más cómodo que acá. —Bueno, andate, chao.»', pause: 0.2, original: [1134.7, 3.4] },
  { file: 'oO', text: '«Bueno chicos, acá me voy a quedar a dormir.»', pause: 0.2, original: [1144.7, 2.0] },
  { file: 'f18', text: 'Veinticuatro horas, dos carpas, y el que terminó durmiendo afuera fue Alejo. ¿Tú de qué equipo serías?', pause: 0.5, comentario: true },
];
