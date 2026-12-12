// Guion: "¡Vendida!" (T9, "Sold!").
//
// Fuentes:
// - Encyclopedia SpongeBobia, "Sold!": https://spongebob.fandom.com/wiki/Sold! (el comercial de Nick Fishkins,
//   Patricio y Bob creen que vendieron sus casas, casa de basura del Crustáceo, Calamardo disfrazado de familia
//   alemana y de rockero, clarinete eléctrico, títeres, "flip" de la casa tomado literal, la casa se derrumba).
// - Título original "Nick Fishkins: I'll Buy Your Home": la misma página, con referencia a listas de TV del Reino Unido.
// - Lo visual se comprobó en el episodio (hojas de contacto).
//
// Estilo animado (skill narrar): Enrique Mondragón, --estabilidad 0 --velocidad 1.08, una marca de tono por frase en `tts`.
// `comentario: true` = opinión o chiste del narrador; sus subtítulos van en otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: el nombre del episodio con una ligera variación.
export const TITULO = '¡VENDIDA… O NO!';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Bob Esponja y Patricio se quedan sin casa… por culpa de un comercial.', tts: '[excited] Bob Esponja y Patricio se quedan sin casa… por culpa de un comercial.', pause: 0.35 },
  { file: 'f02', text: 'Patricio ve un anuncio de un tipo que compra casas… y se convence de que vendieron la suya.', tts: '[playful] Patricio ve un anuncio de un tipo que compra casas… y se convence de que vendieron la suya.', pause: 0.2 },
  { file: 'f03', text: 'Bob le ofrece quedarse con él. Pero en la noche ven el mismo comercial… y ahora creen que también vendieron la piña.', tts: '[playful] Bob le ofrece quedarse con él. Pero en la noche ven el mismo comercial… y ahora creen que también vendieron la piña.', pause: 0.25 },
  { file: 'f04', text: 'Así que agarran sus cosas y se van a vivir a una casa hecha con la basura del Crustáceo.', tts: '[excited] Así que agarran sus cosas y se van a vivir a una casa hecha con la basura del Crustáceo.', pause: 0.3 },
  { file: 'f18', text: 'Y Don Cangrejo le cobra renta a Bob por vivir en su basura: le cuesta todo su sueldo.', tts: '[sarcastic] Y Don Cangrejo le cobra renta a Bob por vivir en su basura: le cuesta todo su sueldo.', pause: 0.4, comentario: true },
  { file: 'f05', text: 'Una decisión muy bien pensada.', tts: '[sarcastic] Una decisión muy bien pensada.', pause: 0.4, comentario: true },
  { file: 'f06', text: 'Y Calamardo, en vez de explicarles, ve su gran oportunidad: por fin, vivir sin vecinos.', tts: '[playful] Y Calamardo, en vez de explicarles, ve su gran oportunidad: por fin, vivir sin vecinos.', pause: 0.25 },
  { file: 'f19', text: 'Esa mañana amanece feliz por primera vez en su vida… y hasta va cantando al trabajo.', tts: '[playful] Esa mañana amanece feliz por primera vez en su vida… y hasta va cantando al trabajo.', pause: 0.3 },
  { file: 'f07', text: 'Les dice que en la piña ya vive una familia alemana… y en la piedra, una banda de rock.', tts: '[playful] Les dice que en la piña ya vive una familia alemana… y en la piedra, una banda de rock.', pause: 0.2 },
  { file: 'f08', text: 'Y cuando van a visitar sus casas, Calamardo se disfraza de los dos.', tts: '[excited] Y cuando van a visitar sus casas, Calamardo se disfraza de los dos.', pause: 0.2 },
  { file: 'f20', text: 'Bob hasta intenta hablar alemán para caerle bien a la familia nueva.', tts: '[playful] Bob hasta intenta hablar alemán para caerle bien a la familia nueva.', pause: 0.3 },
  { file: 'f09', text: 'Les sirve de comer, toca el clarinete eléctrico y hasta les canta con títeres.', tts: '[impressed] Les sirve de comer, toca el clarinete eléctrico y hasta les canta con títeres.', pause: 0.3 },
  { file: 'f10', text: 'Alemán, rockero y titiritero… todo para no decir la verdad.', tts: '[sarcastic] Alemán, rockero y titiritero… todo para no decir la verdad.', pause: 0.4, comentario: true },
  { file: 'f11', text: 'Hasta que Calamardo explota y les explica: era un comercial. Nadie vendió nada.', tts: '[excited] Hasta que Calamardo explota y les explica: era un comercial. Nadie vendió nada.', pause: 0.25 },
  { file: 'f12', text: 'Y llama al vendedor para que le "voltee" la casa, o sea, que la compre para revenderla…', tts: '[playful] Y llama al vendedor para que le "voltee" la casa, o sea, que la compre para revenderla…', pause: 0.15 },
  { file: 'f13', text: 'pero Bob y Patricio lo toman literal… y la ponen de cabeza.', tts: '[excited] pero Bob y Patricio lo toman literal… y la ponen de cabeza.', pause: 0.25 },
  { file: 'f14', text: 'El vendedor llega, ve la casa toda rota… y se va sin comprar nada.', tts: '[playful] El vendedor llega, ve la casa toda rota… y se va sin comprar nada.', pause: 0.2 },
  { file: 'f15', text: 'Y la casa de Calamardo se viene abajo.', tts: '[playful] Y la casa de Calamardo se viene abajo.', pause: 0.4 },
  { file: 'f16', text: 'Dato: este capítulo se iba a llamar "Nick Fishkins: compro tu casa".', tts: '[curious] Dato: este capítulo se iba a llamar "Nick Fishkins: compro tu casa".', pause: 0.4, comentario: true },
  { file: 'f17', text: '¿Tú les hubieras dicho la verdad desde el principio?', tts: '[curious] ¿Tú les hubieras dicho la verdad desde el principio?', pause: 0.8, comentario: true },
];
