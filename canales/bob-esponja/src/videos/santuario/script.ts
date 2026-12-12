// Guion: "¡Santuario!" (T9, "Sanctuary!").
//
// Fuentes:
// - Encyclopedia SpongeBobia, "Sanctuary!": https://spongebob.fandom.com/wiki/Sanctuary! (caracolita detrás de una
//   roca, creyó que era macho, caracoles bebés y su mamá, todo Fondo de Bikini le deja caracoles, deja de trabajar,
//   cortina de baño y tapete en la cabeza como señora, Don Cangrejo va a su casa, 258 caracoles, Calamardo alérgico
//   solo cuando son muchos, Patricio se vuelve caracol para llamar su atención, el centro de caracoles, se queda con
//   Gary, el camión se lleva también a Patricio).
// - Nombres que no sabemos cómo dicen en el doblaje latino (la caracolita, el centro y su dueño): se describen.
// - Lo visual se comprobó en el episodio (hojas de contacto).
//
// Estilo animado (skill narrar): una marca de tono por frase en `tts`.
// `comentario: true` = opinión o chiste del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: el nombre del episodio con una ligera variación.
export const TITULO = '¡SANTUARIO DE CARACOLES!';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Bob Esponja termina con doscientos cincuenta y ocho caracoles en su casa. Y todo empezó con uno.', tts: '[excited] Bob Esponja termina con doscientos cincuenta y ocho caracoles en su casa. Y todo empezó con uno.', pause: 0.35 },
  { file: 'f02', text: 'Paseando a Gary, encuentran una caracolita abandonada detrás de una roca, y Bob se la lleva a casa.', tts: '[playful] Paseando a Gary, encuentran una caracolita abandonada detrás de una roca, y Bob se la lleva a casa.', pause: 0.2 },
  { file: 'f03', text: 'Luego Patricio le trae unos caracoles bebés… y después llega la mamá de los bebés.', tts: '[playful] Luego Patricio le trae unos caracoles bebés… y después llega la mamá de los bebés.', pause: 0.25 },
  { file: 'f04', text: 'Y la noticia corre: todo Fondo de Bikini empieza a dejarle sus caracoles.', tts: '[excited] Y la noticia corre: todo Fondo de Bikini empieza a dejarle sus caracoles.', pause: 0.3 },
  { file: 'f05', text: 'Bob, el único lugar en el mar sin lista de espera.', tts: '[sarcastic] Bob, el único lugar en el mar sin lista de espera.', pause: 0.4, comentario: true },
  { file: 'f06', text: 'Deja de ir a trabajar para cuidarlos… y en el Crustáceo nadie recibe su comida.', tts: '[playful] Deja de ir a trabajar para cuidarlos… y en el Crustáceo nadie recibe su comida.', pause: 0.25 },
  { file: 'f07', text: 'Don Cangrejo va a buscarlo, y le abre la puerta… Bob con una cortina de baño y un tapete en la cabeza.', tts: '[excited] Don Cangrejo va a buscarlo, y le abre la puerta… Bob con una cortina de baño y un tapete en la cabeza.', pause: 0.25 },
  { file: 'f08', text: 'Agotado, ahora parece una señora.', tts: '[sarcastic] Agotado, ahora parece una señora.', pause: 0.4, comentario: true },
  { file: 'f09', text: 'Y Calamardo resulta ser alérgico a los caracoles: con unos pocos no pasa nada, pero con tantos se hincha como bola.', tts: '[playful] Y Calamardo resulta ser alérgico a los caracoles: con unos pocos no pasa nada, pero con tantos se hincha como bola.', pause: 0.3 },
  { file: 'f20', text: 'Bob los cuenta uno por uno, cada quien con su nombre… y le salen doscientos cincuenta y ocho.', tts: '[impressed] Bob los cuenta uno por uno, cada quien con su nombre… y le salen doscientos cincuenta y ocho.', pause: 0.3 },
  { file: 'f10', text: 'Patricio, celoso porque Bob ya no le hace caso, se disfraza de caracol…', tts: '[curious] Patricio, celoso porque Bob ya no le hace caso, se disfraza de caracol…', pause: 0.15 },
  { file: 'f11', text: 'y Bob lo adopta, junto con los demás.', tts: '[playful] y Bob lo adopta, junto con los demás.', pause: 0.3 },
  { file: 'f12', text: 'Plan perfecto. Sin fallas.', tts: '[sarcastic] Plan perfecto. Sin fallas.', pause: 0.4, comentario: true },
  { file: 'f13', text: 'Calamardo, ya hinchadísimo, llama al dueño de un centro de caracoles.', tts: '[playful] Calamardo, ya hinchadísimo, llama al dueño de un centro de caracoles.', pause: 0.2 },
  { file: 'f14', text: 'Él convence a Bob de que en su centro los pueden cuidar muchos trabajadores, no uno solo.', tts: '[curious] Él convence a Bob de que en su centro los pueden cuidar muchos trabajadores, no uno solo.', pause: 0.25 },
  { file: 'f15', text: 'Bob vuelve a la normalidad, deja ir a sus caracoles y se queda solo con Gary.', tts: '[impressed] Bob vuelve a la normalidad, deja ir a sus caracoles y se queda solo con Gary.', pause: 0.25 },
  { file: 'f16', text: 'Ah, y la primera caracolita que encontró… él siempre creyó que era macho.', tts: '[playful] Ah, y la primera caracolita que encontró… él siempre creyó que era macho.', pause: 0.3 },
  { file: 'f17', text: 'Pero cuando el camión se va, Bob se da cuenta de que también mandó a Patricio.', tts: '[excited] Pero cuando el camión se va, Bob se da cuenta de que también mandó a Patricio.', pause: 0.4 },
  { file: 'f19', text: '¿Cuántos caracoles aguantarías tú en tu casa?', tts: '[curious] ¿Cuántos caracoles aguantarías tú en tu casa?', pause: 0.8, comentario: true },
];
