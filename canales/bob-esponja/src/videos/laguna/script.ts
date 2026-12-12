// Guion: "Vino de la laguna viscosa" (T9).
//
// Fuentes:
// - Wikipedia, "SpongeBob SquarePants season 9", episodio "It Came from Goo Lagoon": https://en.wikipedia.org/wiki/SpongeBob_SquarePants_season_9 (especial largo: burbujas de baba de la laguna, Plancton controla una burbuja gigante).
// - Dato de biología: Wikipedia, "Squirrel": https://en.wikipedia.org/wiki/Squirrel (las ardillas entierran semillas y no recuperan todas, lo que ayuda a que crezcan árboles).
// - Lo visual y los segundos de cada toma se comprobaron con la transcripción del doblaje del episodio (Whisper).
//
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

export const TITULO = 'LA BABA QUE VINO DE LA LAGUNA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Una burbuja de baba gigante amenaza con aplastar a todo Fondo de Bikini… y lo único que la puede detener es otra burbuja.', tts: '[excited] Una burbuja de baba gigante amenaza con aplastar a todo Fondo de Bikini… y lo único que la puede detener es otra burbuja.', pause: 0.3 },
  { file: 'f02', text: 'Todo empieza en un día de playa en la Laguna Viscosa. Bob y Patricio se meten al agua… sin saber nadar.', tts: '[playful] Todo empieza en un día de playa en la Laguna Viscosa. Bob y Patricio se meten al agua… sin saber nadar.', pause: 0.3 },
  { file: 'f03', text: 'Pero no se hunden: unas burbujas moradas y pegajosas los sacan a flote.', tts: '[curious] Pero no se hunden: unas burbujas moradas y pegajosas los sacan a flote.', pause: 0.3 },
  { file: 'f04', text: 'Y se ponen a jugar con ellas: rebotan, se estiran, y hasta se las meten a la boca.', tts: '[playful] Y se ponen a jugar con ellas: rebotan, se estiran, y hasta se las meten a la boca.', pause: 0.3 },
  { file: 'f05', text: 'Y Arenita los regaña: debajo de la laguna hay una bolsa volcánica de súper baba, y esas burbujas pueden explotar.', tts: '[curious] Y Arenita los regaña: debajo de la laguna hay una bolsa volcánica de súper baba, y esas burbujas pueden explotar.', pause: 0.3 },
  { file: 'f06', text: 'Plancton la escucha… y decide que quien controle esa baba controlará la ciudad.', tts: '[curious] Plancton la escucha… y decide que quien controle esa baba controlará la ciudad.', pause: 0.3 },
  { file: 'f07', text: 'Arenita explica el peligro con gráficas. Plancton solo escuchó la parte de controlar el mundo.', tts: '[sarcastic] Arenita explica el peligro con gráficas. Plancton solo escuchó la parte de controlar el mundo.', pause: 0.4, comentario: true },
  { file: 'f08', text: 'Pero a toda la playa le encanta la baba: la usan de balón, de sombrero, y hasta para refrescarse.', tts: '[playful] Pero a toda la playa le encanta la baba: la usan de balón, de sombrero, y hasta para refrescarse.', pause: 0.3 },
  { file: 'f09', text: 'Dato: Arenita es ardilla, y las ardillas de verdad entierran semillas y olvidan muchas… y de ahí crecen árboles nuevos.', tts: '[curious] Dato: Arenita es ardilla, y las ardillas de verdad entierran semillas y olvidan muchas… y de ahí crecen árboles nuevos.', pause: 0.4, comentario: true },
  { file: 'f10', text: 'Mientras, Plancton baja con su nave al fondo de la laguna, rompe la bolsa volcánica…', tts: '[curious] Mientras, Plancton baja con su nave al fondo de la laguna, rompe la bolsa volcánica…', pause: 0.3 },
  { file: 'f11', text: 'y sale flotando una burbuja gigante.', tts: '[excited] y sale flotando una burbuja gigante.', pause: 0.3 },
  { file: 'f12', text: 'Patricio queda pegado dentro de una burbuja… y se hace su mejor amigo.', tts: '[playful] Patricio queda pegado dentro de una burbuja… y se hace su mejor amigo.', pause: 0.3 },
  { file: 'f13', text: 'Tiene de mejor amigo a una esponja, y lo cambia por una de baba.', tts: '[sarcastic] Tiene de mejor amigo a una esponja, y lo cambia por una de baba.', pause: 0.4, comentario: true },
  { file: 'f14', text: 'La burbuja gigante va directo a la ciudad. Arenita le dispara desde su submarino, pero no le hace nada.', tts: '[excited] La burbuja gigante va directo a la ciudad. Arenita le dispara desde su submarino, pero no le hace nada.', pause: 0.3 },
  { file: 'f15', text: 'Y ahí descubren quién la maneja: Plancton, desde adentro.', tts: '[curious] Y ahí descubren quién la maneja: Plancton, desde adentro.', pause: 0.3 },
  { file: 'f16', text: 'Su amenaza: o Don Cangrejo le da la fórmula secreta, o deja caer la burbuja sobre Fondo de Bikini.', tts: '[curious] Su amenaza: o Don Cangrejo le da la fórmula secreta, o deja caer la burbuja sobre Fondo de Bikini.', pause: 0.3 },
  { file: 'f17', text: 'Bob responde con lo único que sabe hacer: una burbuja de jabón gigante, y se pelean en el cielo.', tts: '[excited] Bob responde con lo único que sabe hacer: una burbuja de jabón gigante, y se pelean en el cielo.', pause: 0.3 },
  { file: 'f18', text: 'Al final la burbuja revienta, Plancton pierde, y toda la ciudad queda cubierta de baba.', tts: '[playful] Al final la burbuja revienta, Plancton pierde, y toda la ciudad queda cubierta de baba.', pause: 0.3 },
  { file: 'f19', text: 'Y Don Cangrejo, en vez de preocuparse, ve dinero: pone a vender el jabón de burbujas de Bob para limpiarla.', tts: '[sarcastic] Y Don Cangrejo, en vez de preocuparse, ve dinero: pone a vender el jabón de burbujas de Bob para limpiarla.', pause: 0.3 },
  { file: 'f20', text: 'Bob tenía razón: las burbujas sirven para todo.', tts: '[playful] Bob tenía razón: las burbujas sirven para todo.', pause: 0.4, comentario: true },
  { file: 'f21', text: '¿Tú te habrías metido a jugar con la baba?', tts: '[curious] ¿Tú te habrías metido a jugar con la baba?', pause: 0.8, comentario: true },
];
