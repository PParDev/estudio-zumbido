// Guion: "¡Eek, un erizo!" (T9, "Eek, an Urchin!").
//
// Fuentes:
// - Encyclopedia SpongeBobia, "Eek, an Urchin!": https://spongebob.fandom.com/wiki/Eek,_an_Urchin! (calavera y erizo
//   bajo la plancha, los tres se suben a la plancha prendida, cubeta, escoba, comedor: cangreburger, el cliente que se
//   lo traga y lo escupe, todos huyen, Plancton con lentes atropellado, tregua con Don Cangrejo, robot que destruye
//   todo, el erizo se come el dinero de la caja, disfraz de erizo con moño rosa, el erizo se enamora, cien erizos más
//   bajo la plancha, Calamardo congela la cocina con el termostato, Bob los suelta otra vez en el Crustáceo).
// - Dato de biología: Wikipedia, "Sea urchin": https://en.wikipedia.org/wiki/Sea_urchin (boca con cinco dientes, la
//   "linterna de Aristóteles"; se alimentan principalmente de algas).
// - Lo visual se comprobó en el episodio (hojas de contacto).
//
// Estilo animado (skill narrar): una marca de tono por frase en `tts`.
// `comentario: true` = opinión o chiste del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: el nombre del episodio con una ligera variación.
export const TITULO = '¡IIIH, UN ERIZO!';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Un erizo del tamaño de Plancton contra todo el Crustáceo Cascarudo… y va ganando el erizo.', tts: '[excited] Un erizo del tamaño de Plancton contra todo el Crustáceo Cascarudo… y va ganando el erizo.', pause: 0.35 },
  { file: 'f02', text: 'Bob busca algo debajo de la plancha y saca una calavera. La avienta, vuelve a meter la mano… y sale un erizo.', tts: '[playful] Bob busca algo debajo de la plancha y saca una calavera. La avienta, vuelve a meter la mano… y sale un erizo.', pause: 0.25 },
  { file: 'f03', text: 'Bob, Calamardo y Don Cangrejo se asustan tanto que se suben a la plancha. Que estaba prendida.', tts: '[playful] Bob, Calamardo y Don Cangrejo se asustan tanto que se suben a la plancha. Que estaba prendida.', pause: 0.3 },
  { file: 'f04', text: 'Huir del peligro… directo a otro peligro.', tts: '[sarcastic] Huir del peligro… directo a otro peligro.', pause: 0.4, comentario: true },
  { file: 'f05', text: 'Bob intenta atraparlo con una cubeta y termina adentro de la cubeta. Don Cangrejo le pega con una escoba y sale perdiendo.', tts: '[playful] Bob intenta atraparlo con una cubeta y termina adentro de la cubeta. Don Cangrejo le pega con una escoba y sale perdiendo.', pause: 0.25 },
  { file: 'f06', text: 'El erizo llega al comedor: se sube a una cangreburger, un cliente se lo traga y lo escupe…', tts: '[excited] El erizo llega al comedor: se sube a una cangreburger, un cliente se lo traga y lo escupe…', pause: 0.15 },
  { file: 'f07', text: 'y cuando Bob grita que hay un erizo, todos salen corriendo.', tts: '[excited] y cuando Bob grita que hay un erizo, todos salen corriendo.', pause: 0.3 },
  { file: 'f08', text: 'Hasta Plancton, que venía a robar la fórmula disfrazado con lentes, termina atropellado.', tts: '[playful] Hasta Plancton, que venía a robar la fórmula disfrazado con lentes, termina atropellado.', pause: 0.25 },
  { file: 'f09', text: 'Y le tiene tanto miedo al erizo que hace una tregua con Don Cangrejo: no roba nada hasta que lo atrapen.', tts: '[curious] Y le tiene tanto miedo al erizo que hace una tregua con Don Cangrejo: no roba nada hasta que lo atrapen.', pause: 0.25 },
  { file: 'f10', text: 'Su solución: un robot que destruye el restaurante entero… y no atrapa al erizo.', tts: '[excited] Su solución: un robot que destruye el restaurante entero… y no atrapa al erizo.', pause: 0.3 },
  { file: 'f11', text: 'El erizo se esconde en la caja registradora… y se pone a comerse el dinero.', tts: '[playful] El erizo se esconde en la caja registradora… y se pone a comerse el dinero.', pause: 0.3 },
  { file: 'f12', text: 'Dato: los erizos de verdad tienen una boca con cinco dientes y comen sobre todo algas. Billetes, no.', tts: '[curious] Dato: los erizos de verdad tienen una boca con cinco dientes y comen sobre todo algas. Billetes, no.', pause: 0.4, comentario: true },
  { file: 'f13', text: 'Entonces se les ocurre un plan: disfrazar a Plancton de erizita, con moño rosa incluido.', tts: '[playful] Entonces se les ocurre un plan: disfrazar a Plancton de erizita, con moño rosa incluido.', pause: 0.25 },
  { file: 'f14', text: 'Y funciona: el erizo se enamora…', tts: '[playful] Y funciona: el erizo se enamora…', pause: 0.15 },
  { file: 'f15', text: 'pero debajo de la plancha había cien erizos más.', tts: '[excited] pero debajo de la plancha había cien erizos más.', pause: 0.3 },
  { file: 'f16', text: 'Plancton fue por uno… y le llegó toda la familia.', tts: '[sarcastic] Plancton fue por uno… y le llegó toda la familia.', pause: 0.4, comentario: true },
  { file: 'f17', text: 'Calamardo baja el termostato al mínimo y los congela a todos.', tts: '[impressed] Calamardo baja el termostato al mínimo y los congela a todos.', pause: 0.25 },
  { file: 'f18', text: 'Bob se los lleva lejos, muy lejos… y sin darse cuenta los suelta otra vez en el Crustáceo.', tts: '[playful] Bob se los lleva lejos, muy lejos… y sin darse cuenta los suelta otra vez en el Crustáceo.', pause: 0.35 },
  { file: 'f19', text: 'Marcador final: erizos, uno. Crustáceo, cero.', tts: '[sarcastic] Marcador final: erizos, uno. Crustáceo, cero.', pause: 0.4, comentario: true },
  { file: 'f20', text: '¿A qué animal le tienes más miedo tú?', tts: '[curious] ¿A qué animal le tienes más miedo tú?', pause: 0.8, comentario: true },
];
