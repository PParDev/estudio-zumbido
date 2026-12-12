// Guion: "El juego de Patricio" (T9).
//
// Fuentes:
// - Wikipedia, "SpongeBob SquarePants season 9", episodio "Patrick! The Game": https://en.wikipedia.org/wiki/SpongeBob_SquarePants_season_9 (Patricio inventa un juego de mesa con reglas absurdas que desespera a Calamardo).
// - Dato de biología: Wikipedia, "Starfish": https://en.wikipedia.org/wiki/Starfish (las estrellas de mar pueden regenerar brazos perdidos).
// - Lo visual y los segundos de cada toma se comprobaron con la transcripción del doblaje del episodio (Whisper).
//
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

export const TITULO = 'EL PEOR JUEGO DEL MAR';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Patricio inventa un juego de mesa con las reglas más absurdas del mar… y alguien termina en la cárcel de verdad.', tts: '[excited] Patricio inventa un juego de mesa con las reglas más absurdas del mar… y alguien termina en la cárcel de verdad.', pause: 0.3 },
  { file: 'f02', text: 'Todo empieza cuando Bob y Patricio se aburren con un juego de contadores. Calamardo les explica que alguien inventa los juegos.', tts: '[curious] Todo empieza cuando Bob y Patricio se aburren con un juego de contadores. Calamardo les explica que alguien inventa los juegos.', pause: 0.3 },
  { file: 'f03', text: 'Y Patricio decide que él también puede inventar uno.', tts: '[playful] Y Patricio decide que él también puede inventar uno.', pause: 0.3 },
  { file: 'f04', text: 'Su primera idea: el gato, pero más rápido. Se gana con dos en línea.', tts: '[playful] Su primera idea: el gato, pero más rápido. Se gana con dos en línea.', pause: 0.3 },
  { file: 'f05', text: 'Todas las partidas las gana quien empieza. Revolucionario.', tts: '[sarcastic] Todas las partidas las gana quien empieza. Revolucionario.', pause: 0.4, comentario: true },
  { file: 'f06', text: 'Luego inventa piedra, papel o mantequilla. Y luego, uno que ya existía.', tts: '[playful] Luego inventa piedra, papel o mantequilla. Y luego, uno que ya existía.', pause: 0.3 },
  { file: 'f07', text: 'Arenita le da un consejo: estudiar sus juegos favoritos y quedarse con lo mejor de cada uno.', tts: '[curious] Arenita le da un consejo: estudiar sus juegos favoritos y quedarse con lo mejor de cada uno.', pause: 0.3 },
  { file: 'f08', text: 'Y Patricio se encierra a juntar pedazos de todos los juegos que tiene… con pegamento.', tts: '[playful] Y Patricio se encierra a juntar pedazos de todos los juegos que tiene… con pegamento.', pause: 0.3 },
  { file: 'f09', text: 'Dato: Patricio es estrella de mar, y las estrellas de mar de verdad pueden volver a hacer crecer un brazo perdido.', tts: '[curious] Dato: Patricio es estrella de mar, y las estrellas de mar de verdad pueden volver a hacer crecer un brazo perdido.', pause: 0.4, comentario: true },
  { file: 'f10', text: 'Esa noche invita a todos a probarlo en su sala de juegos. El nombre: Patricio, el juego.', tts: '[impressed] Esa noche invita a todos a probarlo en su sala de juegos. El nombre: Patricio, el juego.', pause: 0.3 },
  { file: 'f11', text: 'Las reglas cambian a cada rato: hay cárcel, golosinas, permisos para manejar, y una carta que te obliga a quitarle un hueso al de al lado.', tts: '[playful] Las reglas cambian a cada rato: hay cárcel, golosinas, permisos para manejar, y una carta que te obliga a quitarle un hueso al de al lado.', pause: 0.3 },
  { file: 'f12', text: 'Calamardo termina en la cárcel del tablero, y para salir necesita sacar un seis.', tts: '[curious] Calamardo termina en la cárcel del tablero, y para salir necesita sacar un seis.', pause: 0.3 },
  { file: 'f13', text: 'Pero de pronto hay que alimentar a la estrella de mar, reírse por nada y hacer caras graciosas.', tts: '[excited] Pero de pronto hay que alimentar a la estrella de mar, reírse por nada y hacer caras graciosas.', pause: 0.3 },
  { file: 'f14', text: 'Cuando Calamardo por fin cree que entendió las reglas y gana… Patricio inventa otra.', tts: '[curious] Cuando Calamardo por fin cree que entendió las reglas y gana… Patricio inventa otra.', pause: 0.3 },
  { file: 'f15', text: 'Calamardo explota y destruye el juego entero.', tts: '[excited] Calamardo explota y destruye el juego entero.', pause: 0.3 },
  { file: 'f16', text: 'Y llega la policía a llevárselo por destruir propiedad ajena. Y el oficial ya lo conoce.', tts: '[sarcastic] Y llega la policía a llevárselo por destruir propiedad ajena. Y el oficial ya lo conoce.', pause: 0.3 },
  { file: 'f17', text: 'Las reglas eran absurdas. Pero la cárcel sí fue de verdad.', tts: '[sarcastic] Las reglas eran absurdas. Pero la cárcel sí fue de verdad.', pause: 0.4, comentario: true },
  { file: 'f18', text: '¿Tú cuánto aguantarías jugando Patricio, el juego?', tts: '[curious] ¿Tú cuánto aguantarías jugando Patricio, el juego?', pause: 0.8, comentario: true },
];
