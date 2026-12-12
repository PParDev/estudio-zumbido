// Guion: "Galleta y fortuna" (T9).
//
// Fuentes:
// - Encyclopedia SpongeBobia: https://spongebob.fandom.com/wiki/Lame_and_Fortune (caja de galletas de la fortuna que cae del cielo, las fortunas se cumplen, Calamardo gana dinero y Don Cangrejo se lo quita, regalan galletas en el Crustáceo, Plancton hace galletas falsas, todos se van al Balde de Carnada, la galleta que amenaza a Don Cangrejo, el funeral imaginado, la fórmula se pierde entre la gente, Plancton confiesa, termina en un restaurante chino en un plato con palillos).
// - Dato de biología: Wikipedia, "Copepod": https://en.wikipedia.org/wiki/Copepod (la mayoría tiene un solo ojo, rojo, en el centro de la cabeza; algunos científicos dicen que forman la mayor biomasa animal del planeta).
// - Lo visual se comprobó en el episodio (hojas de contacto).
//
// Estilo animado (skill narrar): una marca de tono por frase en `tts`.
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: el nombre del episodio con una ligera variación.
export const TITULO = 'GALLETAS DE LA FORTUNA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Unas galletas de la fortuna caen del cielo… y todo lo que dicen se cumple.', tts: '[excited] Unas galletas de la fortuna caen del cielo… y todo lo que dicen se cumple.', pause: 0.35 },
  { file: 'f02', text: 'Bob y Gary se comen una cada uno, y sus fortunas se cumplen al instante.', tts: '[impressed] Bob y Gary se comen una cada uno, y sus fortunas se cumplen al instante.', pause: 0.25 },
  { file: 'f16', text: 'Bob jura que funcionan, pero Don Cangrejo no le cree… así que ponen a prueba a Calamardo.', tts: '[curious] Bob jura que funcionan, pero Don Cangrejo no le cree… así que ponen a prueba a Calamardo.', pause: 0.25 },
  { file: 'f03', text: 'A Calamardo le toca ser premiado como el cajero más amargado… y Don Cangrejo le quita el dinero. Su caja, su dinero.', tts: '[playful] A Calamardo le toca ser premiado como el cajero más amargado… y Don Cangrejo le quita el dinero. Su caja, su dinero.', pause: 0.3 },
  { file: 'f04', text: 'Así que las regalan en el Crustáceo, y a todos se les cumple su fortuna.', tts: '[playful] Así que las regalan en el Crustáceo, y a todos se les cumple su fortuna.', pause: 0.25 },
  { file: 'f19', text: 'A un cliente le toca comerse su sombrero para enamorarse… y se lo come.', tts: '[playful] A un cliente le toca comerse su sombrero para enamorarse… y se lo come.', pause: 0.3 },
  { file: 'f05', text: 'Plancton se entera y hace sus propias galletas: falsas, y hablando pestes del Crustáceo.', tts: '[curious] Plancton se entera y hace sus propias galletas: falsas, y hablando pestes del Crustáceo.', pause: 0.25 },
  { file: 'f20', text: 'Su esposa, la computadora, le adivina el plan antes de que él lo cuente.', tts: '[sarcastic] Su esposa, la computadora, le adivina el plan antes de que él lo cuente.', pause: 0.3 },
  { file: 'f06', text: 'Una dice que si comes en el Balde de Carnada vivirás para siempre… y todos se van para allá.', tts: '[excited] Una dice que si comes en el Balde de Carnada vivirás para siempre… y todos se van para allá.', pause: 0.3 },
  { file: 'f17', text: 'Las otras dicen que la comida del Crustáceo es mala y que el lugar está sucio.', tts: '[playful] Las otras dicen que la comida del Crustáceo es mala y que el lugar está sucio.', pause: 0.25 },
  { file: 'f07', text: 'Dato: Plancton es un copépodo, y los de verdad tienen un solo ojo, rojo, en medio de la cabeza. Igualito.', tts: '[curious] Dato: Plancton es un copépodo, y los de verdad tienen un solo ojo, rojo, en medio de la cabeza. Igualito.', pause: 0.4, comentario: true },
  { file: 'f08', text: 'Y le hace llegar a Don Cangrejo una galleta: si no le da la fórmula a Plancton, morirá.', tts: '[excited] Y le hace llegar a Don Cangrejo una galleta: si no le da la fórmula a Plancton, morirá.', pause: 0.25 },
  { file: 'f09', text: 'Don Cangrejo ya hasta se imagina su funeral.', tts: '[sarcastic] Don Cangrejo ya hasta se imagina su funeral.', pause: 0.4, comentario: true },
  { file: 'f10', text: 'Así que van al Balde a entregarla… pero está tan lleno que la fórmula se pierde entre la gente.', tts: '[excited] Así que van al Balde a entregarla… pero está tan lleno que la fórmula se pierde entre la gente.', pause: 0.3 },
  { file: 'f18', text: 'Bob hasta intenta nadar por encima de la gente para llegar.', tts: '[excited] Bob hasta intenta nadar por encima de la gente para llegar.', pause: 0.25 },
  { file: 'f11', text: 'Plancton, desesperado, confiesa que las galletas eran falsas… y todos se van.', tts: '[playful] Plancton, desesperado, confiesa que las galletas eran falsas… y todos se van.', pause: 0.3 },
  { file: 'f12', text: 'Don Cangrejo le regala una galleta: un largo viaje donde recibirá lo que merece…', tts: '[playful] Don Cangrejo le regala una galleta: un largo viaje donde recibirá lo que merece…', pause: 0.15 },
  { file: 'f13', text: 'y Plancton termina en un plato de un restaurante chino.', tts: '[excited] y Plancton termina en un plato de un restaurante chino.', pause: 0.4 },
  { file: 'f14', text: 'La fortuna más exacta de todo el capítulo.', tts: '[sarcastic] La fortuna más exacta de todo el capítulo.', pause: 0.4, comentario: true },
  { file: 'f15', text: '¿Qué fortuna te gustaría que te saliera a ti?', tts: '[curious] ¿Qué fortuna te gustaría que te saliera a ti?', pause: 0.8, comentario: true },
];
