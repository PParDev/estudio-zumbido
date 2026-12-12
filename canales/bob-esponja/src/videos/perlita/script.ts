// Guion: "Perlita, la chica del centro comercial" (T9).
//
// Fuentes:
// - Encyclopedia SpongeBobia: https://spongebob.fandom.com/wiki/Mall_Girl_Pearl (sus amigas trabajan en el centro comercial, Don Cangrejo se traga la cartera, la rechazan en todas las tiendas, una señora la contrata en una tienda para gente mayor en la parte fea del centro comercial, las amigas se burlan, le enseña a ser abuelita, tejer, hornear, scooters, las amigas regresan, la señora las amarra con tejido, se disculpan).
// - Dato de biología: Wikipedia, "Sperm whale": https://en.wikipedia.org/wiki/Sperm_whale (tiene el cerebro más grande de la Tierra, más de cinco veces más pesado que el humano). Que Perlita es un cachalote: Encyclopedia SpongeBobia, "Pearl Krabs"..
// - Lo visual se comprobó en el episodio (hojas de contacto).
//
// Estilo animado (skill narrar): una marca de tono por frase en `tts`.
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: el nombre del episodio con una ligera variación.
export const TITULO = 'PERLITA EN EL CENTRO COMERCIAL';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Perlita consigue trabajo… en la tienda más pasada de moda del centro comercial.', tts: '[excited] Perlita consigue trabajo… en la tienda más pasada de moda del centro comercial.', pause: 0.35 },
  { file: 'f02', text: 'Todas sus amigas trabajan en el centro comercial, así que Perlita también quiere un trabajo.', tts: '[playful] Todas sus amigas trabajan en el centro comercial, así que Perlita también quiere un trabajo.', pause: 0.25 },
  { file: 'f15', text: 'Una vende salchichas en un palito, otra está en una tienda oscura, y otra en una de pulseras.', tts: '[playful] Una vende salchichas en un palito, otra está en una tienda oscura, y otra en una de pulseras.', pause: 0.25 },
  { file: 'f03', text: 'Don Cangrejo pensó que le iba a pedir dinero, y se tragó su cartera.', tts: '[sarcastic] Don Cangrejo pensó que le iba a pedir dinero, y se tragó su cartera.', pause: 0.4, comentario: true },
  { file: 'f04', text: 'Cuando se entera de que su hija va a ganar su propio dinero, brinca de felicidad por toda la casa.', tts: '[excited] Cuando se entera de que su hija va a ganar su propio dinero, brinca de felicidad por toda la casa.', pause: 0.3 },
  { file: 'f19', text: 'Y ese mismo día, su papá le pide prestados diez dólares.', tts: '[sarcastic] Y ese mismo día, su papá le pide prestados diez dólares.', pause: 0.4, comentario: true },
  { file: 'f20', text: 'Para Perlita es una emergencia: si no consigue trabajo, tendrá que pasar las tardes con su papá.', tts: '[curious] Para Perlita es una emergencia: si no consigue trabajo, tendrá que pasar las tardes con su papá.', pause: 0.3 },
  { file: 'f05', text: 'Pero en todas las tiendas la rechazan… hasta que una señora mayor la contrata.', tts: '[curious] Pero en todas las tiendas la rechazan… hasta que una señora mayor la contrata.', pause: 0.25 },
  { file: 'f06', text: 'En la parte más fea del centro comercial, en una tienda para abuelitas.', tts: '[playful] En la parte más fea del centro comercial, en una tienda para abuelitas.', pause: 0.3 },
  { file: 'f16', text: 'Y venden un perfume que huele horrible.', tts: '[sarcastic] Y venden un perfume que huele horrible.', pause: 0.4, comentario: true },
  { file: 'f07', text: 'Dato: Perlita es una ballena cachalote, y los cachalotes tienen el cerebro más grande del planeta.', tts: '[curious] Dato: Perlita es una ballena cachalote, y los cachalotes tienen el cerebro más grande del planeta.', pause: 0.4, comentario: true },
  { file: 'f08', text: 'Sus amigas la descubren y se burlan de ella. Perlita llora.', tts: '[curious] Sus amigas la descubren y se burlan de ella. Perlita llora.', pause: 0.3 },
  { file: 'f17', text: 'La señora le enseña su álbum: en la escuela a ella le decían la aburrida.', tts: '[curious] La señora le enseña su álbum: en la escuela a ella le decían la aburrida.', pause: 0.3 },
  { file: 'f09', text: 'Y le enseña a ser abuelita: tejer, hornear y correr en scooter.', tts: '[impressed] Y le enseña a ser abuelita: tejer, hornear y correr en scooter.', pause: 0.3 },
  { file: 'f10', text: 'Y Perlita se la pasa increíble.', tts: '[playful] Y Perlita se la pasa increíble.', pause: 0.3 },
  { file: 'f11', text: 'Cuando las amigas regresan a burlarse… la señora las amarra con un tejido.', tts: '[excited] Cuando las amigas regresan a burlarse… la señora las amarra con un tejido.', pause: 0.3 },
  { file: 'f18', text: 'Las amigas hasta la atacan con salchichas en palito… pero la abuelita es más rápida.', tts: '[excited] Las amigas hasta la atacan con salchichas en palito… pero la abuelita es más rápida.', pause: 0.3 },
  { file: 'f12', text: 'Abuelita uno. Adolescentes cero.', tts: '[sarcastic] Abuelita uno. Adolescentes cero.', pause: 0.4, comentario: true },
  { file: 'f21', text: 'Y de castigo, les cuenta historias del pasado… durante una hora entera.', tts: '[playful] Y de castigo, les cuenta historias del pasado… durante una hora entera.', pause: 0.3 },
  { file: 'f13', text: 'Las amigas se disculpan, y Perlita aprende que ser joven también está bien.', tts: '[playful] Las amigas se disculpan, y Perlita aprende que ser joven también está bien.', pause: 0.4 },
  { file: 'f14', text: '¿Tú trabajarías en una tienda para abuelitas?', tts: '[curious] ¿Tú trabajarías en una tienda para abuelitas?', pause: 0.8, comentario: true },
];
