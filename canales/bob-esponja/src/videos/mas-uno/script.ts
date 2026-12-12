// Guion: "Calamardo más uno" (T9).
//
// Fuentes:
// - Wikipedia, "SpongeBob SquarePants season 9", episodio "Squid Plus One": https://en.wikipedia.org/wiki/SpongeBob_SquarePants_season_9 (Calamardo necesita un acompañante para la inauguración de una galería).
// - Dato de biología: Wikipedia, "Octopus": https://en.wikipedia.org/wiki/Octopus (cambian de color en una fracción de segundo con sus cromatóforos).
// - Lo visual y los segundos de cada toma se comprobaron con la transcripción del doblaje del episodio (Whisper).
//
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

export const TITULO = 'CALAMARDO Y SU ACOMPAÑANTE';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Calamardo tiene que llevar un acompañante a la fiesta de arte más elegante del año… y no tiene ni un amigo.', tts: '[excited] Calamardo tiene que llevar un acompañante a la fiesta de arte más elegante del año… y no tiene ni un amigo.', pause: 0.3 },
  { file: 'f02', text: 'Todo empieza con su tarde perfecta: él solo, con un pan tostado. Y Bob no deja de interrumpirlo.', tts: '[playful] Todo empieza con su tarde perfecta: él solo, con un pan tostado. Y Bob no deja de interrumpirlo.', pause: 0.3 },
  { file: 'f03', text: 'Entonces le llega una invitación a la inauguración de la galería más exclusiva de Fondo de Bikini.', tts: '[impressed] Entonces le llega una invitación a la inauguración de la galería más exclusiva de Fondo de Bikini.', pause: 0.3 },
  { file: 'f04', text: 'Pero la invitación es para él y un acompañante.', tts: '[curious] Pero la invitación es para él y un acompañante.', pause: 0.3 },
  { file: 'f05', text: 'Y descubre algo terrible: no tiene a quién llevar.', tts: '[curious] Y descubre algo terrible: no tiene a quién llevar.', pause: 0.3 },
  { file: 'f06', text: 'Calamardo, el artista sin público. Ni de uno.', tts: '[sarcastic] Calamardo, el artista sin público. Ni de uno.', pause: 0.4, comentario: true },
  { file: 'f07', text: 'Piensa en a quién ve todos los días… y escoge al cartero.', tts: '[playful] Piensa en a quién ve todos los días… y escoge al cartero.', pause: 0.3 },
  { file: 'f08', text: 'Y resulta que tienen mucho en común: los dos son introvertidos y aman el arte y el pan tostado.', tts: '[impressed] Y resulta que tienen mucho en común: los dos son introvertidos y aman el arte y el pan tostado.', pause: 0.3 },
  { file: 'f09', text: 'Hasta que el cartero dice que odia el clarinete. Y Calamardo explota.', tts: '[excited] Hasta que el cartero dice que odia el clarinete. Y Calamardo explota.', pause: 0.3 },
  { file: 'f10', text: 'Dato: Calamardo es pulpo, y los pulpos de verdad pueden cambiar de color en menos de un segundo.', tts: '[curious] Dato: Calamardo es pulpo, y los pulpos de verdad pueden cambiar de color en menos de un segundo.', pause: 0.4, comentario: true },
  { file: 'f11', text: 'Luego lo intenta con Larry: se suben a unas motos de agua y se la pasan increíble.', tts: '[excited] Luego lo intenta con Larry: se suben a unas motos de agua y se la pasan increíble.', pause: 0.3 },
  { file: 'f12', text: 'Pero Larry quiere ir por un batido de proteínas, Calamardo le dice que eso es basura… y adiós, Larry.', tts: '[sarcastic] Pero Larry quiere ir por un batido de proteínas, Calamardo le dice que eso es basura… y adiós, Larry.', pause: 0.3 },
  { file: 'f13', text: 'Dos amigos perdidos en una tarde. Récord personal.', tts: '[sarcastic] Dos amigos perdidos en una tarde. Récord personal.', pause: 0.4, comentario: true },
  { file: 'f14', text: 'Ya derrotado, regresa a casa, y ahí está Bob, jugando con una cuerda, dispuesto a todo por un amigo.', tts: '[curious] Ya derrotado, regresa a casa, y ahí está Bob, jugando con una cuerda, dispuesto a todo por un amigo.', pause: 0.3 },
  { file: 'f15', text: 'Esa noche, Calamardo llega a la alfombra roja de la galería con su acompañante…', tts: '[curious] Esa noche, Calamardo llega a la alfombra roja de la galería con su acompañante…', pause: 0.3 },
  { file: 'f16', text: 'un retrato gigante de él mismo.', tts: '[playful] un retrato gigante de él mismo.', pause: 0.3 },
  { file: 'f17', text: 'Y el presentador dice que es la exhibición de soledad más triste que ha visto.', tts: '[sarcastic] Y el presentador dice que es la exhibición de soledad más triste que ha visto.', pause: 0.3 },
  { file: 'f18', text: 'Al final, su mejor compañía siempre fue él mismo.', tts: '[playful] Al final, su mejor compañía siempre fue él mismo.', pause: 0.4, comentario: true },
  { file: 'f19', text: '¿A quién llevarías tú de acompañante?', tts: '[curious] ¿A quién llevarías tú de acompañante?', pause: 0.8, comentario: true },
];
