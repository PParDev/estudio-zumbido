// Guion: "El gimnasio de Larry" (T9).
//
// Fuentes:
// - Encyclopedia SpongeBobia: https://spongebob.fandom.com/wiki/Larry's_Gym (Larry abre su gimnasio gratis un día, Bob no abre la puerta automática, firma membresía de por vida, no puede levantar un hisopo, mucha agua, al día siguiente Bob enorme y Larry fuera de forma por el papeleo, Don Cangrejo y lo gratis, el abrazo saca el agua: eran músculos de agua).
// - Dato de biología: Wikipedia, "Lobster": https://en.wikipedia.org/wiki/Lobster (crecen toda la vida y para crecer mudan su caparazón; la muda gasta tanta energía que del 10 al 15 % mueren de cansancio).
// - Lo visual se comprobó en el episodio (hojas de contacto).
//
// Estilo animado (skill narrar): una marca de tono por frase en `tts`.
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: el nombre del episodio con una ligera variación.
export const TITULO = 'EL GIMNASIO DE LARRY';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Bob Esponja amanece musculoso de la noche a la mañana… y nadie sabe cómo.', tts: '[excited] Bob Esponja amanece musculoso de la noche a la mañana… y nadie sabe cómo.', pause: 0.35 },
  { file: 'f02', text: 'Todo empieza cuando Larry abre su gimnasio, y por ese día todo es gratis.', tts: '[playful] Todo empieza cuando Larry abre su gimnasio, y por ese día todo es gratis.', pause: 0.25 },
  { file: 'f16', text: 'Don Cangrejo llega corriendo nomás porque escuchó la palabra gratis… y se quiere llevar una bicicleta fija.', tts: '[playful] Don Cangrejo llega corriendo nomás porque escuchó la palabra gratis… y se quiere llevar una bicicleta fija.', pause: 0.3 },
  { file: 'f03', text: 'Bob es tan ligero que ni la puerta automática se abre con él.', tts: '[playful] Bob es tan ligero que ni la puerta automática se abre con él.', pause: 0.25 },
  { file: 'f04', text: 'Firma una membresía de por vida, y Larry lo entrena en persona.', tts: '[playful] Firma una membresía de por vida, y Larry lo entrena en persona.', pause: 0.2 },
  { file: 'f17', text: 'Cuando a Bob le dan calambres, Larry le da un consejo: mantente hidratado.', tts: '[curious] Cuando a Bob le dan calambres, Larry le da un consejo: mantente hidratado.', pause: 0.25 },
  { file: 'f05', text: 'Prueba: ¿puede levantar un hisopo con dos bolitas de algodón? No.', tts: '[sarcastic] Prueba: ¿puede levantar un hisopo con dos bolitas de algodón? No.', pause: 0.4, comentario: true },
  { file: 'f06', text: 'Mientras, Larry se la pasa llenando papeles… y Bob, tomando agua y más agua.', tts: '[curious] Mientras, Larry se la pasa llenando papeles… y Bob, tomando agua y más agua.', pause: 0.3 },
  { file: 'f07', text: 'Dato: las langostas de verdad crecen toda su vida, y para crecer tienen que cambiar de caparazón.', tts: '[curious] Dato: las langostas de verdad crecen toda su vida, y para crecer tienen que cambiar de caparazón.', pause: 0.4, comentario: true },
  { file: 'f08', text: 'Al día siguiente, Bob llega al Crustáceo enorme… y ya ni puede voltear las cangreburgers.', tts: '[excited] Al día siguiente, Bob llega al Crustáceo enorme… y ya ni puede voltear las cangreburgers.', pause: 0.3 },
  { file: 'f09', text: 'Y Larry, de tanto papeleo, está completamente fuera de forma.', tts: '[playful] Y Larry, de tanto papeleo, está completamente fuera de forma.', pause: 0.25 },
  { file: 'f18', text: 'Don Cangrejo, mientras, usa todas las toallas gratis… y se burla de la panza de Larry.', tts: '[playful] Don Cangrejo, mientras, usa todas las toallas gratis… y se burla de la panza de Larry.', pause: 0.25 },
  { file: 'f10', text: 'Ahora Bob da la clase de ejercicio, y Larry apenas puede levantar un lápiz.', tts: '[impressed] Ahora Bob da la clase de ejercicio, y Larry apenas puede levantar un lápiz.', pause: 0.25 },
  { file: 'f20', text: 'Les enseña abdominales a su manera: acostado y muerto de risa.', tts: '[playful] Les enseña abdominales a su manera: acostado y muerto de risa.', pause: 0.3 },
  { file: 'f19', text: 'Larry está tan triste que llora… y Don Cangrejo se toma sus lágrimas porque cree que es sopa gratis.', tts: '[excited] Larry está tan triste que llora… y Don Cangrejo se toma sus lágrimas porque cree que es sopa gratis.', pause: 0.35 },
  { file: 'f11', text: 'Larry le deja el gimnasio a Bob… y le da un abrazo de despedida.', tts: '[playful] Larry le deja el gimnasio a Bob… y le da un abrazo de despedida.', pause: 0.15 },
  { file: 'f12', text: 'y con el apretón, a Bob le salen chorros de agua y vuelve a la normalidad.', tts: '[excited] y con el apretón, a Bob le salen chorros de agua y vuelve a la normalidad.', pause: 0.3 },
  { file: 'f13', text: 'Eran músculos de agua. De tanto tomar.', tts: '[impressed] Eran músculos de agua. De tanto tomar.', pause: 0.3 },
  { file: 'f21', text: 'Y Don Cangrejo se queda tanto tiempo en el vapor gratis… que sale cocido y pide mantequilla.', tts: '[sarcastic] Y Don Cangrejo se queda tanto tiempo en el vapor gratis… que sale cocido y pide mantequilla.', pause: 0.4 },
  { file: 'f14', text: 'La lección: tomar agua es bueno. Inflarse como globo, no tanto.', tts: '[sarcastic] La lección: tomar agua es bueno. Inflarse como globo, no tanto.', pause: 0.4, comentario: true },
  { file: 'f15', text: '¿Tú cuánta agua tomas al día?', tts: '[curious] ¿Tú cuánta agua tomas al día?', pause: 0.8, comentario: true },
];
