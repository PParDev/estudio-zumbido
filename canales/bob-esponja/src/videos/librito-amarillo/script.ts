// Guion: "El librito amarillo" (T9, ep. 4a, "Little Yellow Book").
//
// Fuentes:
// - Encyclopedia SpongeBobia, "Little Yellow Book": https://spongebob.fandom.com/wiki/Little_Yellow_Book
//   (Calamardo lee el diario frente a todos, gallina con los cuadros, espátula con nombre, himno en calzones,
//   periódico, taxi, casa embargada y levantada con grúa, rayo, banca, cepo, tomates de Patricio, el diario
//   publicado como #1 en ventas, el diario secreto, el meme "Mocking SpongeBob").
// - Dato de Tom Kenny: la misma página, con referencia a su panel en la San Diego Comic-Con 2017.
// - Lo visual se comprobó en el episodio (hojas de contacto).
//
// Estilo animado (skill narrar): Enrique Mondragón, --estabilidad 0 --velocidad 1.08, una marca de tono por frase en `tts`.
// `comentario: true` = opinión o chiste del narrador; sus subtítulos van en otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: el nombre del episodio con una ligera variación.
export const TITULO = 'EL LIBRITO AMARILLO DE BOB';

export const LINES: Linea[] = [
  { file: 'f01', text: '¿Sabías que el meme de Bob Esponja haciendo de gallina salió de este capítulo?', tts: '[excited] ¿Sabías que el meme de Bob Esponja haciendo de gallina salió de este capítulo?', pause: 0.35 },
  { file: 'f02', text: 'Todo empieza cuando Calamardo encuentra un librito escondido en un barril del Crustáceo.', tts: '[curious] Todo empieza cuando Calamardo encuentra un librito escondido en un barril del Crustáceo.', pause: 0.2 },
  { file: 'f19', text: 'Bob escribe en él a escondidas todo el día… y a Calamardo le gana la curiosidad.', tts: '[curious] Bob escribe en él a escondidas todo el día… y a Calamardo le gana la curiosidad.', pause: 0.3 },
  { file: 'f03', text: 'Es el diario de Bob. Y en vez de devolverlo… lo lee en voz alta, frente a todos los clientes.', tts: '[playful] Es el diario de Bob. Y en vez de devolverlo… lo lee en voz alta, frente a todos los clientes.', pause: 0.3 },
  { file: 'f04', text: 'Así todo Fondo de Bikini se entera de que Bob cacarea como gallina cuando ve algo a cuadros…', tts: '[playful] Así todo Fondo de Bikini se entera de que Bob cacarea como gallina cuando ve algo a cuadros…', pause: 0.15 },
  { file: 'f05', text: 'de que le puso nombre a su espátula…', tts: '[playful] de que le puso nombre a su espátula…', pause: 0.15 },
  { file: 'f20', text: 'Y Patricio hasta pide su hamburguesa hecha con la espátula, llamándola por su nombre.', tts: '[playful] Y Patricio hasta pide su hamburguesa hecha con la espátula, llamándola por su nombre.', pause: 0.3 },
  { file: 'f06', text: 'y de que baila el himno de Fondo de Bikini en calzones.', tts: '[excited] y de que baila el himno de Fondo de Bikini en calzones.', pause: 0.3 },
  { file: 'f07', text: 'Información que nadie pidió… pero que todos disfrutaron.', tts: '[sarcastic] Información que nadie pidió… pero que todos disfrutaron.', pause: 0.4, comentario: true },
  { file: 'f08', text: 'Bob se entera y sale llorando. Y ahí todos se ponen en contra de Calamardo.', tts: '[playful] Bob se entera y sale llorando. Y ahí todos se ponen en contra de Calamardo.', pause: 0.3 },
  { file: 'f09', text: 'Y empieza el karma más rápido de la serie.', tts: '[sarcastic] Y empieza el karma más rápido de la serie.', pause: 0.3, comentario: true },
  { file: 'f10', text: 'Sale en el periódico, el taxista lo deja plantado, le quitan su casa con una grúa…', tts: '[excited] Sale en el periódico, el taxista lo deja plantado, le quitan su casa con una grúa…', pause: 0.15 },
  { file: 'f11', text: 'le cae un rayo y termina durmiendo en una banca.', tts: '[excited] le cae un rayo y termina durmiendo en una banca.', pause: 0.25 },
  { file: 'f12', text: 'Hasta acaba encerrado en un cepo, y Patricio le avienta tomates.', tts: '[playful] Hasta acaba encerrado en un cepo, y Patricio le avienta tomates.', pause: 0.3 },
  { file: 'f13', text: 'Calamardo por fin le pide perdón a Bob… y Bob lo perdona al instante.', tts: '[playful] Calamardo por fin le pide perdón a Bob… y Bob lo perdona al instante.', pause: 0.2 },
  { file: 'f21', text: 'Y cuando la gente lo quiere atacar, Bob hasta lo defiende.', tts: '[playful] Y cuando la gente lo quiere atacar, Bob hasta lo defiende.', pause: 0.3 },
  { file: 'f14', text: 'Es más: publicó el diario y se volvió el más vendido.', tts: '[impressed] Es más: publicó el diario y se volvió el más vendido.', pause: 0.3 },
  { file: 'f15', text: 'Pero ese era su diario de trabajo, no el secreto. Y en cuanto Bob se distrae… Calamardo lee el secreto.', tts: '[playful] Pero ese era su diario de trabajo, no el secreto. Y en cuanto Bob se distrae… Calamardo lee el secreto.', pause: 0.3 },
  { file: 'f16', text: 'Tomatazos incluidos. Y a él no le importa nada.', tts: '[sarcastic] Tomatazos incluidos. Y a él no le importa nada.', pause: 0.4, comentario: true },
  { file: 'f17', text: 'Dato extra: Tom Kenny, la voz original de Bob en inglés, dijo que el meme de la gallina es su favorito.', tts: '[curious] Dato extra: Tom Kenny, la voz original de Bob en inglés, dijo que el meme de la gallina es su favorito.', pause: 0.4, comentario: true },
  { file: 'f18', text: '¿Tú qué harías si leyeran tu diario frente a todos?', tts: '[curious] ¿Tú qué harías si leyeran tu diario frente a todos?', pause: 0.8, comentario: true },
];
