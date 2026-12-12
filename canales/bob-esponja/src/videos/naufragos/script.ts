// Guion: "Náufragos de la convención de comida" (T9).
//
// Fuentes:
// - Wikipedia, "SpongeBob SquarePants season 9", episodio "Food Con Castaways": https://en.wikipedia.org/wiki/SpongeBob_SquarePants_season_9 (camino a una convención de comida quedan varados con una sola cangreburger).
// - Dato de biología: Wikipedia, "Starfish": https://en.wikipedia.org/wiki/Starfish (muchas estrellas de mar comen sacando el estómago por la boca).
// - Lo visual y los segundos de cada toma se comprobaron con la transcripción del doblaje del episodio (Whisper).
//
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

export const TITULO = 'NÁUFRAGOS CON UNA SOLA HAMBURGUESA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Don Cangrejo, Bob, Patricio y Calamardo quedan varados en medio de la nada… con una sola cangreburger y mucha hambre.', tts: '[excited] Don Cangrejo, Bob, Patricio y Calamardo quedan varados en medio de la nada… con una sola cangreburger y mucha hambre.', pause: 0.3 },
  { file: 'f02', text: 'Van en camino a la convención de comida más importante, donde los mejores cocineros compiten por un premio dorado.', tts: '[curious] Van en camino a la convención de comida más importante, donde los mejores cocineros compiten por un premio dorado.', pause: 0.3 },
  { file: 'f03', text: 'Bob y Patricio quieren pararse a ver cosas en el camino, y Don Cangrejo no deja que nadie haga ruido.', tts: '[playful] Bob y Patricio quieren pararse a ver cosas en el camino, y Don Cangrejo no deja que nadie haga ruido.', pause: 0.3 },
  { file: 'f04', text: 'Hasta que el camión se va por un barranco.', tts: '[excited] Hasta que el camión se va por un barranco.', pause: 0.3 },
  { file: 'f05', text: 'Toda la comida se pierde, menos una cangreburger. Y el concurso es mañana.', tts: '[curious] Toda la comida se pierde, menos una cangreburger. Y el concurso es mañana.', pause: 0.3 },
  { file: 'f06', text: 'Así que Don Cangrejo amarra a Bob y a Patricio al remolque… y los pone a jalarlo.', tts: '[sarcastic] Así que Don Cangrejo amarra a Bob y a Patricio al remolque… y los pone a jalarlo.', pause: 0.3 },
  { file: 'f07', text: 'Don Cangrejo no es jefe. Es capataz.', tts: '[sarcastic] Don Cangrejo no es jefe. Es capataz.', pause: 0.4, comentario: true },
  { file: 'f08', text: 'Con el hambre, todos empiezan a ver la cangreburger con otros ojos: uno quiere el pepinillo, otro los bordes de la lechuga.', tts: '[playful] Con el hambre, todos empiezan a ver la cangreburger con otros ojos: uno quiere el pepinillo, otro los bordes de la lechuga.', pause: 0.3 },
  { file: 'f09', text: 'Patricio se ofrece a cuidarla mientras Bob duerme. Mala idea.', tts: '[curious] Patricio se ofrece a cuidarla mientras Bob duerme. Mala idea.', pause: 0.3 },
  { file: 'f10', text: 'Dato: Patricio es estrella de mar, y muchas estrellas de mar comen sacando su estómago por la boca.', tts: '[curious] Dato: Patricio es estrella de mar, y muchas estrellas de mar comen sacando su estómago por la boca.', pause: 0.4, comentario: true },
  { file: 'f11', text: 'Don Cangrejo los obliga a comer lo que encuentran en la naturaleza. Y a uno le tocan puras piedras.', tts: '[playful] Don Cangrejo los obliga a comer lo que encuentran en la naturaleza. Y a uno le tocan puras piedras.', pause: 0.3 },
  { file: 'f12', text: 'Pero el que se vuelve loco es él: se esconde con la cangreburger… y empieza a escucharla hablar.', tts: '[excited] Pero el que se vuelve loco es él: se esconde con la cangreburger… y empieza a escucharla hablar.', pause: 0.3 },
  { file: 'f13', text: 'La hamburguesa le dice que se la coma. Él le dice que no. Y discuten.', tts: '[playful] La hamburguesa le dice que se la coma. Él le dice que no. Y discuten.', pause: 0.3 },
  { file: 'f14', text: 'Bob, Patricio y Calamardo lo atrapan, y por fin llegan a la convención… justo cuando el juez está dando el premio.', tts: '[curious] Bob, Patricio y Calamardo lo atrapan, y por fin llegan a la convención… justo cuando el juez está dando el premio.', pause: 0.3 },
  { file: 'f15', text: 'Bob le da a probar la cangreburger, aplastada y sucia de tanto viaje.', tts: '[curious] Bob le da a probar la cangreburger, aplastada y sucia de tanto viaje.', pause: 0.3 },
  { file: 'f16', text: 'Y al juez le encanta: dice que es el sabor más natural y complejo que ha probado. Gana el premio.', tts: '[impressed] Y al juez le encanta: dice que es el sabor más natural y complejo que ha probado. Gana el premio.', pause: 0.3 },
  { file: 'f17', text: 'La receta secreta resultó ser un día perdidos en la naturaleza.', tts: '[sarcastic] La receta secreta resultó ser un día perdidos en la naturaleza.', pause: 0.4, comentario: true },
  { file: 'f18', text: '¿Tú cuánto aguantarías sin comerte la última hamburguesa?', tts: '[curious] ¿Tú cuánto aguantarías sin comerte la última hamburguesa?', pause: 0.8, comentario: true },
];
