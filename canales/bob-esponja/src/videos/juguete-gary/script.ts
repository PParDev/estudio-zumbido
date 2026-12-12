// Guion: "el nuevo juguete de Gary " (T9).
//
// Fuentes:
// - Encyclopedia SpongeBobia: https://spongebob.fandom.com/wiki/Gary's_New_Toy (Gary muerde el despertador, las pantuflas y el cepillo, la tienda de mascotas, el láser y el cerebro de Patricio, la pelota roja, fiesta de té, carriola, labial, saca bolas de pelo y una cartera de su concha, la pelota brilla y a Gary se le ponen los ojos rojos, Gary escoge la pelota, Bob se va, la pelota destruye la casa, Gary sale a buscarlo, la casa explota, Gary le bufa a la pelota).
// - Dato de biología: Wikipedia, "Radula": https://en.wikipedia.org/wiki/Radula (los caracoles tienen una lengua con miles de dientitos, la rádula, con la que raspan su comida).
// - Lo visual se comprobó en el episodio (hojas de contacto).
//
// Estilo animado (skill narrar): una marca de tono por frase en `tts`.
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: el nombre del episodio con una ligera variación.
export const TITULO = 'EL JUGUETE DE GARY';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Gary tiene que escoger entre Bob Esponja… y una pelota roja.', tts: '[excited] Gary tiene que escoger entre Bob Esponja… y una pelota roja.', pause: 0.35 },
  { file: 'f02', text: 'Gary amanece mordiéndolo todo: el despertador, las pantuflas, el cepillo de dientes…', tts: '[playful] Gary amanece mordiéndolo todo: el despertador, las pantuflas, el cepillo de dientes…', pause: 0.25 },
  { file: 'f16', text: 'Bob sospecha que le están saliendo dientes otra vez.', tts: '[curious] Bob sospecha que le están saliendo dientes otra vez.', pause: 0.25 },
  { file: 'f03', text: 'Dato: los caracoles de verdad tienen una lengua llena de miles de dientitos, para raspar su comida.', tts: '[curious] Dato: los caracoles de verdad tienen una lengua llena de miles de dientitos, para raspar su comida.', pause: 0.4, comentario: true },
  { file: 'f04', text: 'Bob lo lleva a la tienda de mascotas por un juguete para morder…', tts: '[playful] Bob lo lleva a la tienda de mascotas por un juguete para morder…', pause: 0.15 },
  { file: 'f17', text: 'Ahí Patricio prueba un juguete con láser… y le sale el cerebro de la cabeza.', tts: '[excited] Ahí Patricio prueba un juguete con láser… y le sale el cerebro de la cabeza.', pause: 0.3 },
  { file: 'f05', text: 'y Gary se enamora de una pelota roja.', tts: '[playful] y Gary se enamora de una pelota roja.', pause: 0.3 },
  { file: 'f06', text: 'Al principio todo bien… hasta que Gary le hace fiestas de té a la pelota, la pasea en carriola y se pone labial.', tts: '[excited] Al principio todo bien… hasta que Gary le hace fiestas de té a la pelota, la pasea en carriola y se pone labial.', pause: 0.25 },
  { file: 'f20', text: 'Y Bob empieza a sentir que Gary ya quiere más a esa pelota que a él.', tts: '[curious] Y Bob empieza a sentir que Gary ya quiere más a esa pelota que a él.', pause: 0.3 },
  { file: 'f07', text: 'Bob le quita la pelota, la guarda… y en la noche, la pelota brilla en rojo. Y a Gary se le ponen los ojos rojos.', tts: '[curious] Bob le quita la pelota, la guarda… y en la noche, la pelota brilla en rojo. Y a Gary se le ponen los ojos rojos.', pause: 0.3 },
  { file: 'f18', text: 'Bob revisa la concha de Gary y saca tres bolas de pelo… y una cartera.', tts: '[playful] Bob revisa la concha de Gary y saca tres bolas de pelo… y una cartera.', pause: 0.3 },
  { file: 'f21', text: 'La cartera era de Bob. Ya hasta había cancelado sus tarjetas.', tts: '[sarcastic] La cartera era de Bob. Ya hasta había cancelado sus tarjetas.', pause: 0.4, comentario: true },
  { file: 'f08', text: 'Esto ya es una película de terror.', tts: '[sarcastic] Esto ya es una película de terror.', pause: 0.4, comentario: true },
  { file: 'f19', text: 'Al día siguiente, Gary está en el techo mordiendo la pelota, y por quitársela, muerde a Bob.', tts: '[excited] Al día siguiente, Gary está en el techo mordiendo la pelota, y por quitársela, muerde a Bob.', pause: 0.25 },
  { file: 'f09', text: 'Bob le pide que escoja: él o la pelota.', tts: '[curious] Bob le pide que escoja: él o la pelota.', pause: 0.15 },
  { file: 'f10', text: 'Gary escoge la pelota… y Bob se va de su casa.', tts: '[playful] Gary escoge la pelota… y Bob se va de su casa.', pause: 0.35 },
  { file: 'f11', text: 'Ya solo, Gary se da cuenta de que lo extraña… pero la pelota se pone a rebotar y destruye todo.', tts: '[excited] Ya solo, Gary se da cuenta de que lo extraña… pero la pelota se pone a rebotar y destruye todo.', pause: 0.25 },
  { file: 'f12', text: 'Gary escapa y encuentra a Bob durmiendo bajo una banca. Se reconcilian.', tts: '[impressed] Gary escapa y encuentra a Bob durmiendo bajo una banca. Se reconcilian.', pause: 0.25 },
  { file: 'f13', text: 'Y cuando regresan… la casa está en llamas.', tts: '[excited] Y cuando regresan… la casa está en llamas.', pause: 0.3 },
  { file: 'f14', text: 'La pelota sale volando, quemada, y Gary le bufa. Ruptura definitiva.', tts: '[sarcastic] La pelota sale volando, quemada, y Gary le bufa. Ruptura definitiva.', pause: 0.4, comentario: true },
  { file: 'f15', text: '¿Tú qué escogerías: a tu mejor amigo o tu juguete favorito?', tts: '[curious] ¿Tú qué escogerías: a tu mejor amigo o tu juguete favorito?', pause: 0.8, comentario: true },
];
