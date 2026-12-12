// Guion: "¿Qué está comiendo Patricio?" (T9, "What's Eating Patrick?").
//
// Fuentes:
// - Encyclopedia SpongeBobia, "What's Eating Patrick?": https://spongebob.fandom.com/wiki/What's_Eating_Patrick%3F
//   (concurso anual, Don Cangrejo vende las cangreburgers, campeón invicto de otro pueblo sin retadores, Patricio pide
//   47 como almuerzo ligero, entrenar sin masticar ni saborear, el niño del pie roto, la cuenta perdonada si compite,
//   empate 999-999, el campeón se cae, Bob le recuerda el sabor, el niño le da la última, gana con 1000, el cinturón
//   no le queda, sale volando y le rompe el otro pie al niño).
// - Lo visual se comprobó en el episodio (hojas de contacto; el marcador marca 999 vs 1000 con 0:01).
//
// Estilo animado (skill narrar): Enrique Mondragón, --estabilidad 0 --velocidad 1.08, una marca de tono por frase en `tts`.
// Los números van con letra en `text` y `tts` (cortar-toma.cjs compara palabra por palabra).
// `comentario: true` = opinión o chiste del narrador; sus subtítulos van en otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: el nombre del episodio con una ligera variación.
export const TITULO = '¿QUÉ TANTO COME PATRICIO?';

export const LINES: Linea[] = [
  { file: 'f01', text: '¿Cuántas cangreburgers puede comerse Patricio? Spoiler: mil.', tts: '[excited] ¿Cuántas cangreburgers puede comerse Patricio? Spoiler: mil.', pause: 0.35 },
  { file: 'f02', text: 'Es el concurso anual de comer cangreburgers, y Don Cangrejo está feliz: él es quien las vende.', tts: '[playful] Es el concurso anual de comer cangreburgers, y Don Cangrejo está feliz: él es quien las vende.', pause: 0.2 },
  { file: 'f03', text: 'Pero hay un problema: un campeón de otro pueblo que nunca ha perdido… y nadie de Fondo de Bikini se anima a retarlo.', tts: '[curious] Pero hay un problema: un campeón de otro pueblo que nunca ha perdido… y nadie de Fondo de Bikini se anima a retarlo.', pause: 0.3 },
  { file: 'f04', text: 'O sea, Don Cangrejo solo vendería una cangreburger. Tragedia.', tts: '[sarcastic] O sea, Don Cangrejo solo vendería una cangreburger. Tragedia.', pause: 0.4, comentario: true },
  { file: 'f05', text: 'Justo entonces entra Patricio y pide cuarenta y siete cangreburgers como almuerzo ligero…', tts: '[playful] Justo entonces entra Patricio y pide cuarenta y siete cangreburgers como almuerzo ligero…', pause: 0.15 },
  { file: 'f06', text: 'y Don Cangrejo ve su oportunidad: lo convierte en el retador.', tts: '[excited] y Don Cangrejo ve su oportunidad: lo convierte en el retador.', pause: 0.25 },
  { file: 'f07', text: 'El entrenamiento: comer como el campeón, sin masticar y sin saborear.', tts: '[playful] El entrenamiento: comer como el campeón, sin masticar y sin saborear.', pause: 0.25 },
  { file: 'f21', text: 'Don Cangrejo le pone videos del campeón para estudiarlo… como si fuera el villano de una película.', tts: '[sarcastic] Don Cangrejo le pone videos del campeón para estudiarlo… como si fuera el villano de una película.', pause: 0.3 },
  { file: 'f08', text: 'Para Patricio, eso es peor que no comer.', tts: '[sarcastic] Para Patricio, eso es peor que no comer.', pause: 0.4, comentario: true },
  { file: 'f09', text: 'Mientras entrena, conoce a un niño con un pie roto que se vuelve su fan.', tts: '[playful] Mientras entrena, conoce a un niño con un pie roto que se vuelve su fan.', pause: 0.25 },
  { file: 'f22', text: 'Se lastimó en el recreo, y está seguro de que Patricio le va a ganar al hombre malo.', tts: '[curious] Se lastimó en el recreo, y está seguro de que Patricio le va a ganar al hombre malo.', pause: 0.3 },
  { file: 'f10', text: 'El día del concurso, Patricio ya no quiere hacerlo…', tts: '[curious] El día del concurso, Patricio ya no quiere hacerlo…', pause: 0.15 },
  { file: 'f11', text: 'hasta que Don Cangrejo le enseña la cuenta de todo lo que se comió entrenando. Si compite, se la perdona.', tts: '[playful] hasta que Don Cangrejo le enseña la cuenta de todo lo que se comió entrenando. Si compite, se la perdona.', pause: 0.3 },
  { file: 'f12', text: 'Motivación nivel Don Cangrejo.', tts: '[sarcastic] Motivación nivel Don Cangrejo.', pause: 0.4, comentario: true },
  { file: 'f13', text: 'Arranca el concurso. El campeón come rapidísimo, pero Patricio ve al niño en el público… y se pone a devorar.', tts: '[excited] Arranca el concurso. El campeón come rapidísimo, pero Patricio ve al niño en el público… y se pone a devorar.', pause: 0.25 },
  { file: 'f14', text: 'Quedan empatados: novecientas noventa y nueve cada uno.', tts: '[impressed] Quedan empatados: novecientas noventa y nueve cada uno.', pause: 0.3 },
  { file: 'f15', text: 'El campeón se cae de su silla. Patricio ya no puede más…', tts: '[excited] El campeón se cae de su silla. Patricio ya no puede más…', pause: 0.15 },
  { file: 'f16', text: 'pero Bob le recuerda el sabor, y el niño le pasa la última cangreburger.', tts: '[playful] pero Bob le recuerda el sabor, y el niño le pasa la última cangreburger.', pause: 0.25 },
  { file: 'f17', text: 'Mil. Patricio gana en el último segundo.', tts: '[excited] Mil. Patricio gana en el último segundo.', pause: 0.3 },
  { file: 'f18', text: 'Le dan el cinturón de campeón, pero no le queda… sale volando y le rompe el otro pie al niño.', tts: '[playful] Le dan el cinturón de campeón, pero no le queda… sale volando y le rompe el otro pie al niño.', pause: 0.35 },
  { file: 'f19', text: 'Final feliz para todos. Bueno, casi todos.', tts: '[sarcastic] Final feliz para todos. Bueno, casi todos.', pause: 0.4, comentario: true },
  { file: 'f20', text: '¿Cuántas cangreburgers crees que aguantarías tú?', tts: '[curious] ¿Cuántas cangreburgers crees que aguantarías tú?', pause: 0.8, comentario: true },
];
