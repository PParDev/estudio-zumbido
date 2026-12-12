// Guion: "Parachoques con parachoques" (T9).
//
// Fuentes:
// - Wikipedia, "SpongeBob SquarePants season 9", episodio "Bumper to Bumper": https://en.wikipedia.org/wiki/SpongeBob_SquarePants_season_9 (la señora Puff lleva a Bob a un camino lejano para su examen).
// - Dato de biología: Wikipedia, "Tetraodontidae": https://en.wikipedia.org/wiki/Tetraodontidae (los peces globo llenan su estómago elástico de agua hasta quedar varias veces más grandes).
// - Lo visual y los segundos de cada toma se comprobaron con la transcripción del doblaje del episodio (Whisper).
//
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

export const TITULO = 'EL EXAMEN MÁS PELIGROSO';

export const LINES: Linea[] = [
  { file: 'f01', text: 'La señora Puff se lleva a Bob Esponja lejos de la ciudad para que por fin apruebe su examen de manejo… y la que termina en problemas es ella.', tts: '[excited] La señora Puff se lleva a Bob Esponja lejos de la ciudad para que por fin apruebe su examen de manejo… y la que termina en problemas es ella.', pause: 0.3 },
  { file: 'f02', text: 'Todo empieza con otro examen reprobado: Bob choca, y la escuela de manejo queda hecha un desastre.', tts: '[playful] Todo empieza con otro examen reprobado: Bob choca, y la escuela de manejo queda hecha un desastre.', pause: 0.3 },
  { file: 'f03', text: 'La señora Puff ya no puede más. Lo único que quiere es que Bob salga de su vida.', tts: '[sarcastic] La señora Puff ya no puede más. Lo único que quiere es que Bob salga de su vida.', pause: 0.3 },
  { file: 'f04', text: 'Y se le ocurre algo: Bob le tiene miedo a la pista de la escuela. Si hace el examen en una calle de verdad, a lo mejor aprueba.', tts: '[curious] Y se le ocurre algo: Bob le tiene miedo a la pista de la escuela. Si hace el examen en una calle de verdad, a lo mejor aprueba.', pause: 0.3 },
  { file: 'f05', text: 'Le da miedo la pista… así que lo sacan a la calle. Tiene todo el sentido.', tts: '[sarcastic] Le da miedo la pista… así que lo sacan a la calle. Tiene todo el sentido.', pause: 0.4, comentario: true },
  { file: 'f06', text: 'Al día siguiente, Bob está tan apenado que se esconde para que ella ni lo vea.', tts: '[playful] Al día siguiente, Bob está tan apenado que se esconde para que ella ni lo vea.', pause: 0.3 },
  { file: 'f07', text: 'Ella se lo lleva a un camino viejo y abandonado, en medio de la nada.', tts: '[curious] Ella se lo lleva a un camino viejo y abandonado, en medio de la nada.', pause: 0.3 },
  { file: 'f08', text: 'Y le da un truco: repetir una y otra vez que no existe nada más que el camino.', tts: '[curious] Y le da un truco: repetir una y otra vez que no existe nada más que el camino.', pause: 0.3 },
  { file: 'f09', text: 'Y funciona: Bob maneja sin chocar, usa las direccionales, y la señora Puff va palomeando todo.', tts: '[impressed] Y funciona: Bob maneja sin chocar, usa las direccionales, y la señora Puff va palomeando todo.', pause: 0.3 },
  { file: 'f10', text: 'Dato: la señora Puff es un pez globo, y los de verdad se inflan tragando agua hasta quedar varias veces más grandes.', tts: '[curious] Dato: la señora Puff es un pez globo, y los de verdad se inflan tragando agua hasta quedar varias veces más grandes.', pause: 0.4, comentario: true },
  { file: 'f11', text: 'Solo falta lo más fácil: frenar y estacionarse. Pero el camino se acaba de golpe…', tts: '[curious] Solo falta lo más fácil: frenar y estacionarse. Pero el camino se acaba de golpe…', pause: 0.3 },
  { file: 'f12', text: 'y salen a una autopista enorme, llena de coches.', tts: '[excited] y salen a una autopista enorme, llena de coches.', pause: 0.3 },
  { file: 'f13', text: 'Bob se queda congelado del susto, y la señora Puff termina inflada como siempre.', tts: '[playful] Bob se queda congelado del susto, y la señora Puff termina inflada como siempre.', pause: 0.3 },
  { file: 'f14', text: 'Una patrulla los empieza a perseguir… y hasta que salen del otro lado, Bob por fin pisa el freno.', tts: '[excited] Una patrulla los empieza a perseguir… y hasta que salen del otro lado, Bob por fin pisa el freno.', pause: 0.3 },
  { file: 'f15', text: 'El bote no tiene ni un rayón. Bob aprobó.', tts: '[impressed] El bote no tiene ni un rayón. Bob aprobó.', pause: 0.3 },
  { file: 'f16', text: 'Pero el policía trae una noticia: cruzaron la línea del condado hace kilómetros… y la señora Puff tenía prohibido salir de él.', tts: '[curious] Pero el policía trae una noticia: cruzaron la línea del condado hace kilómetros… y la señora Puff tenía prohibido salir de él.', pause: 0.3 },
  { file: 'f17', text: 'Así que la que se va detenida es ella, jurando que algún día va a atrapar a Bob.', tts: '[playful] Así que la que se va detenida es ella, jurando que algún día va a atrapar a Bob.', pause: 0.3 },
  { file: 'f18', text: 'Bob pasó su examen. La maestra, no.', tts: '[sarcastic] Bob pasó su examen. La maestra, no.', pause: 0.4, comentario: true },
  { file: 'f19', text: '¿Tú quién crees que maneja peor: Bob o la señora Puff?', tts: '[curious] ¿Tú quién crees que maneja peor: Bob o la señora Puff?', pause: 0.8, comentario: true },
];
