// Guion: "Don Cangrejo instructor" (T9).
//
// Fuentes:
// - Wikipedia, "SpongeBob SquarePants season 9", episodio "Tutor Sauce": https://en.wikipedia.org/wiki/SpongeBob_SquarePants_season_9 (Don Cangrejo le enseña a manejar a Bob para ahorrarse la escuela).
// - Dato de biología: Wikipedia, "Sponge": https://en.wikipedia.org/wiki/Sponge (las esponjas no tienen sistema nervioso, digestivo ni circulatorio).
// - Lo visual y los segundos de cada toma se comprobaron con la transcripción del doblaje del episodio (Whisper).
//
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

export const TITULO = 'DON CANGREJO, MAESTRO DE MANEJO';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Don Cangrejo le enseña a manejar a Bob Esponja para ahorrarse cien dólares… y le sale mucho más caro.', tts: '[excited] Don Cangrejo le enseña a manejar a Bob Esponja para ahorrarse cien dólares… y le sale mucho más caro.', pause: 0.3 },
  { file: 'f02', text: 'Bob vuelve a reprobar su examen, y llora tanto que moja las cangreburgers.', tts: '[playful] Bob vuelve a reprobar su examen, y llora tanto que moja las cangreburgers.', pause: 0.3 },
  { file: 'f03', text: 'Cuando Don Cangrejo se entera de que la escuela cuesta cien dólares por semestre, se ofrece a enseñarle él.', tts: '[curious] Cuando Don Cangrejo se entera de que la escuela cuesta cien dólares por semestre, se ofrece a enseñarle él.', pause: 0.3 },
  { file: 'f04', text: 'No lo hace por bondad. Lo hace por los cien dólares.', tts: '[sarcastic] No lo hace por bondad. Lo hace por los cien dólares.', pause: 0.4, comentario: true },
  { file: 'f05', text: 'Presume que a Perlita le enseñó a manejar como un angelito… y justo llega ella a pedirle dinero para zapatos.', tts: '[playful] Presume que a Perlita le enseñó a manejar como un angelito… y justo llega ella a pedirle dinero para zapatos.', pause: 0.3 },
  { file: 'f06', text: 'Según él, en las escuelas no enseñan nada importante: se aprende solo.', tts: '[curious] Según él, en las escuelas no enseñan nada importante: se aprende solo.', pause: 0.3 },
  { file: 'f07', text: 'Primera clase, en un estacionamiento vacío. Bob arranca… y choca.', tts: '[playful] Primera clase, en un estacionamiento vacío. Bob arranca… y choca.', pause: 0.3 },
  { file: 'f08', text: 'Segundo intento: avanzar poquito para revisar los daños. Vuelve a chocar.', tts: '[sarcastic] Segundo intento: avanzar poquito para revisar los daños. Vuelve a chocar.', pause: 0.3 },
  { file: 'f09', text: 'Dato: las esponjas de mar de verdad no tienen cerebro, ni corazón, ni estómago.', tts: '[curious] Dato: las esponjas de mar de verdad no tienen cerebro, ni corazón, ni estómago.', pause: 0.4, comentario: true },
  { file: 'f10', text: 'Luego algo fácil: ir en línea recta hasta la casa de Patricio. Tampoco sale.', tts: '[playful] Luego algo fácil: ir en línea recta hasta la casa de Patricio. Tampoco sale.', pause: 0.3 },
  { file: 'f11', text: 'Así que lo lleva a las maquinitas, a un simulador de manejo… y ni ahí le va bien.', tts: '[sarcastic] Así que lo lleva a las maquinitas, a un simulador de manejo… y ni ahí le va bien.', pause: 0.3 },
  { file: 'f12', text: 'Don Cangrejo decide que Bob no necesita un niñero: necesita ver a alguien manejar con valor.', tts: '[curious] Don Cangrejo decide que Bob no necesita un niñero: necesita ver a alguien manejar con valor.', pause: 0.3 },
  { file: 'f13', text: 'Lo lleva a la intersección más peligrosa de Fondo de Bikini, una curva doble mortal.', tts: '[excited] Lo lleva a la intersección más peligrosa de Fondo de Bikini, una curva doble mortal.', pause: 0.3 },
  { file: 'f14', text: 'Y para enseñarle cómo se hace… pone a Gary a manejar el bote.', tts: '[excited] Y para enseñarle cómo se hace… pone a Gary a manejar el bote.', pause: 0.3 },
  { file: 'f15', text: 'Si un caracol puede, Bob también. Esa es toda la clase.', tts: '[sarcastic] Si un caracol puede, Bob también. Esa es toda la clase.', pause: 0.4, comentario: true },
  { file: 'f16', text: 'Pero un policía lo ve todo: un caracol manejando, y un maestro sin licencia para enseñar.', tts: '[curious] Pero un policía lo ve todo: un caracol manejando, y un maestro sin licencia para enseñar.', pause: 0.3 },
  { file: 'f17', text: 'Es la primera multa de Don Cangrejo… y el castigo es peor que pagar.', tts: '[curious] Es la primera multa de Don Cangrejo… y el castigo es peor que pagar.', pause: 0.3 },
  { file: 'f18', text: 'Tiene que tomar clases en la escuela de manejo, sentado junto a los alumnos de la señora Puff.', tts: '[playful] Tiene que tomar clases en la escuela de manejo, sentado junto a los alumnos de la señora Puff.', pause: 0.3 },
  { file: 'f19', text: 'Quería ahorrarse cien dólares, y terminó inscrito él.', tts: '[sarcastic] Quería ahorrarse cien dólares, y terminó inscrito él.', pause: 0.4, comentario: true },
  { file: 'f20', text: '¿Tú quién crees que aprende a manejar primero: Bob o Don Cangrejo?', tts: '[curious] ¿Tú quién crees que aprende a manejar primero: Bob o Don Cangrejo?', pause: 0.8, comentario: true },
];
