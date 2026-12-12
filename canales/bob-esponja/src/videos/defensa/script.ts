// Guion: "La defensa de Calamardo" (T9).
//
// Fuentes:
// - Wikipedia, "SpongeBob SquarePants season 9", episodio "Squid Defense": https://en.wikipedia.org/wiki/SpongeBob_SquarePants_season_9 (Calamardo aprende karate con Arenita para defenderse).
// - Dato de biología: Wikipedia, "Octopus": https://en.wikipedia.org/wiki/Octopus (tres corazones y sangre azul por la hemocianina).
// - Lo visual y los segundos de cada toma se comprobaron con la transcripción del doblaje del episodio (Whisper).
//
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

export const TITULO = 'CALAMARDO, MAESTRO DEL KARATE';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Calamardo aprende karate para defenderse de un asaltante. El problema es a quién le termina pegando.', tts: '[excited] Calamardo aprende karate para defenderse de un asaltante. El problema es a quién le termina pegando.', pause: 0.3 },
  { file: 'f02', text: 'Bob y Arenita lo invitan a practicar con ellos, pero Calamardo dice que tiene cosas más importantes que hacer.', tts: '[playful] Bob y Arenita lo invitan a practicar con ellos, pero Calamardo dice que tiene cosas más importantes que hacer.', pause: 0.3 },
  { file: 'f03', text: 'Esa misma tarde, en una calle oscura, algo lo asusta… y sale corriendo a buscar a Bob.', tts: '[curious] Esa misma tarde, en una calle oscura, algo lo asusta… y sale corriendo a buscar a Bob.', pause: 0.3 },
  { file: 'f04', text: 'Jura que lo atacaron, y le ruega que le enseñe karate. Aunque ni sabe cómo se dice.', tts: '[playful] Jura que lo atacaron, y le ruega que le enseñe karate. Aunque ni sabe cómo se dice.', pause: 0.3 },
  { file: 'f05', text: 'Del arte de no hacer nada al arte marcial, en una sola tarde.', tts: '[sarcastic] Del arte de no hacer nada al arte marcial, en una sola tarde.', pause: 0.4, comentario: true },
  { file: 'f06', text: 'Primero tiene que prometer que va a usar el karate para protegerse, nunca para vengarse. Lo promete… más o menos.', tts: '[curious] Primero tiene que prometer que va a usar el karate para protegerse, nunca para vengarse. Lo promete… más o menos.', pause: 0.3 },
  { file: 'f07', text: 'Intenta romper una tabla y no puede. Su excusa: a él no lo atacó un pedazo de madera.', tts: '[sarcastic] Intenta romper una tabla y no puede. Su excusa: a él no lo atacó un pedazo de madera.', pause: 0.3 },
  { file: 'f08', text: 'Así que Bob se disfraza de asaltante para que practique… y Calamardo le da una paliza.', tts: '[excited] Así que Bob se disfraza de asaltante para que practique… y Calamardo le da una paliza.', pause: 0.3 },
  { file: 'f09', text: 'Y además presume que la venganza es suya. Arenita lo escucha y lo corre de las clases.', tts: '[curious] Y además presume que la venganza es suya. Arenita lo escucha y lo corre de las clases.', pause: 0.3 },
  { file: 'f10', text: 'Dato: los pulpos de verdad tienen tres corazones, y su sangre es azul.', tts: '[curious] Dato: los pulpos de verdad tienen tres corazones, y su sangre es azul.', pause: 0.4, comentario: true },
  { file: 'f11', text: 'Calamardo está a punto de rendirse, hasta que Arenita acepta entrenarlo otra vez… a su manera.', tts: '[playful] Calamardo está a punto de rendirse, hasta que Arenita acepta entrenarlo otra vez… a su manera.', pause: 0.3 },
  { file: 'f12', text: 'Lo pone a lavar sus ventanas, regar el jardín y sacar la basura.', tts: '[playful] Lo pone a lavar sus ventanas, regar el jardín y sacar la basura.', pause: 0.3 },
  { file: 'f13', text: 'Clases de karate o trabajo gratis. Es difícil saber.', tts: '[sarcastic] Clases de karate o trabajo gratis. Es difícil saber.', pause: 0.4, comentario: true },
  { file: 'f14', text: 'Pero cuando ella le lanza bellotas, Calamardo las bloquea todas: los quehaceres eran el entrenamiento.', tts: '[impressed] Pero cuando ella le lanza bellotas, Calamardo las bloquea todas: los quehaceres eran el entrenamiento.', pause: 0.3 },
  { file: 'f15', text: 'Ya con su cinturón, regresa a la calle oscura a buscar a su asaltante.', tts: '[curious] Ya con su cinturón, regresa a la calle oscura a buscar a su asaltante.', pause: 0.3 },
  { file: 'f16', text: 'Y lo derrota con cada quehacer: el de las ventanas, el de la basura y el del jardín.', tts: '[excited] Y lo derrota con cada quehacer: el de las ventanas, el de la basura y el del jardín.', pause: 0.3 },
  { file: 'f17', text: 'Pero el señor solo lo estaba siguiendo para devolverle las compras que se le habían caído.', tts: '[curious] Pero el señor solo lo estaba siguiendo para devolverle las compras que se le habían caído.', pause: 0.3 },
  { file: 'f18', text: 'Arenita le quita el cinturón por vengativo… y la policía se lo lleva detenido.', tts: '[playful] Arenita le quita el cinturón por vengativo… y la policía se lo lleva detenido.', pause: 0.3 },
  { file: 'f19', text: 'Prometió no vengarse. Le duró lo que dura Calamardo de buenas.', tts: '[sarcastic] Prometió no vengarse. Le duró lo que dura Calamardo de buenas.', pause: 0.4, comentario: true },
  { file: 'f20', text: '¿Tú habrías aguantado el entrenamiento de Arenita?', tts: '[curious] ¿Tú habrías aguantado el entrenamiento de Arenita?', pause: 0.8, comentario: true },
];
