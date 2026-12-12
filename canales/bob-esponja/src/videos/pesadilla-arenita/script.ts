// Guion: "La pesadilla de Arenita" (T9).
//
// Fuentes:
// - Wikipedia, "SpongeBob SquarePants season 9", episodio "Sandy's Nutmare": https://en.wikipedia.org/wiki/SpongeBob_SquarePants_season_9 (el árbol de Arenita da demasiadas bellotas, Bob las convierte en comida y todo Fondo de Bikini quiere más).
// - Dato de biología: Wikipedia, "Mast (botany)": https://en.wikipedia.org/wiki/Mast_(botany) (los robles alternan años de pocas bellotas con años en que dan muchísimas a la vez).
// - Lo visual y los segundos de cada toma se comprobaron con la transcripción del doblaje del episodio (Whisper).
//
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

export const TITULO = 'LA PESADILLA DE LAS BELLOTAS';

export const LINES: Linea[] = [
  { file: 'f01', text: 'El árbol de Arenita da tantas bellotas que todo Fondo de Bikini se vuelve adicto a ellas… y el árbol no lo aguanta.', tts: '[excited] El árbol de Arenita da tantas bellotas que todo Fondo de Bikini se vuelve adicto a ellas… y el árbol no lo aguanta.', pause: 0.3 },
  { file: 'f02', text: 'Todo empieza cuando Arenita le da a su árbol unas pastillas de crecimiento.', tts: '[curious] Todo empieza cuando Arenita le da a su árbol unas pastillas de crecimiento.', pause: 0.3 },
  { file: 'f03', text: 'Y el árbol empieza a soltar bellotas sin parar, hasta llenarle la casa.', tts: '[excited] Y el árbol empieza a soltar bellotas sin parar, hasta llenarle la casa.', pause: 0.3 },
  { file: 'f04', text: 'Arenita le pide a Bob que se las lleve a donde sea, y Bob las tira lejos… en la tierra de un pueblo de peces.', tts: '[playful] Arenita le pide a Bob que se las lleve a donde sea, y Bob las tira lejos… en la tierra de un pueblo de peces.', pause: 0.3 },
  { file: 'f05', text: 'Ahí, un pez muy sabio le dice que no desperdicie las bellotas: la naturaleza las da para comerlas.', tts: '[curious] Ahí, un pez muy sabio le dice que no desperdicie las bellotas: la naturaleza las da para comerlas.', pause: 0.3 },
  { file: 'f06', text: 'Le da una receta, y Bob prepara mantequilla de bellota.', tts: '[playful] Le da una receta, y Bob prepara mantequilla de bellota.', pause: 0.3 },
  { file: 'f07', text: 'Bob encontró un pueblo entero de peces sabios. Arenita encontró un problema.', tts: '[sarcastic] Bob encontró un pueblo entero de peces sabios. Arenita encontró un problema.', pause: 0.4, comentario: true },
  { file: 'f08', text: 'Patricio la prueba, le encanta… y les da a probar a todos. Ahora toda la ciudad quiere más.', tts: '[excited] Patricio la prueba, le encanta… y les da a probar a todos. Ahora toda la ciudad quiere más.', pause: 0.3 },
  { file: 'f09', text: 'Hasta una mamá dice que es lo único que come su hijo.', tts: '[playful] Hasta una mamá dice que es lo único que come su hijo.', pause: 0.3 },
  { file: 'f10', text: 'Arenita no quiere decepcionar a nadie, así que construye una máquina que le saca bellotas al árbol día y noche.', tts: '[curious] Arenita no quiere decepcionar a nadie, así que construye una máquina que le saca bellotas al árbol día y noche.', pause: 0.3 },
  { file: 'f11', text: 'Dato: los robles de verdad no dan las mismas bellotas cada año. Hay años en que sueltan muchísimas de golpe.', tts: '[curious] Dato: los robles de verdad no dan las mismas bellotas cada año. Hay años en que sueltan muchísimas de golpe.', pause: 0.4, comentario: true },
  { file: 'f12', text: 'Pero el árbol se empieza a ver enfermo, y un día deja de dar bellotas.', tts: '[curious] Pero el árbol se empieza a ver enfermo, y un día deja de dar bellotas.', pause: 0.3 },
  { file: 'f13', text: 'Y Arenita, en vez de dejarlo descansar, le quiere dar todavía más fertilizante.', tts: '[curious] Y Arenita, en vez de dejarlo descansar, le quiere dar todavía más fertilizante.', pause: 0.3 },
  { file: 'f14', text: 'Entonces regresa el pez sabio y les cuenta un cuento: una estrella que no podía estar con el sol y la luna a la vez… y por eso se copió en muchas.', tts: '[curious] Entonces regresa el pez sabio y les cuenta un cuento: una estrella que no podía estar con el sol y la luna a la vez… y por eso se copió en muchas.', pause: 0.3 },
  { file: 'f15', text: 'Nadie le entiende nada. Patricio hasta se duerme.', tts: '[sarcastic] Nadie le entiende nada. Patricio hasta se duerme.', pause: 0.4, comentario: true },
  { file: 'f16', text: 'Pero Arenita sí: con un solo árbol no puede alimentar a todos. Necesita más árboles.', tts: '[impressed] Pero Arenita sí: con un solo árbol no puede alimentar a todos. Necesita más árboles.', pause: 0.3 },
  { file: 'f17', text: 'Así que planta un bosque entero, y las bellotas alcanzan para todo Fondo de Bikini sin acabarse a su árbol.', tts: '[playful] Así que planta un bosque entero, y las bellotas alcanzan para todo Fondo de Bikini sin acabarse a su árbol.', pause: 0.3 },
  { file: 'f18', text: 'La lección del capítulo: si algo te encanta, siembra más.', tts: '[playful] La lección del capítulo: si algo te encanta, siembra más.', pause: 0.4, comentario: true },
  { file: 'f19', text: '¿Tú probarías la mantequilla de bellota?', tts: '[curious] ¿Tú probarías la mantequilla de bellota?', pause: 0.8, comentario: true },
];
