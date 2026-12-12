// Guion de prueba: "Espátula malvada" (T9, ep. 184b / 6b, "Evil Spatula", 2013).
//
// Fuentes del argumento y los datos:
// - Encyclopedia SpongeBobia, "Evil Spatula": https://spongebob.fandom.com/wiki/Evil_Spatula (sinopsis, fases del
//   plan, sensores de olor de Karen, fórmula falsa, químico "apto para restaurantes").
// - Wikipedia, "SpongeBob SquarePants season 9" (fecha 9-mar-2013, 4.04 M de espectadores).
// - Lo visual (etiqueta "DANGER! EXPLOSIVE" al inicio y al final) se comprobó en el episodio.
//
// `comentario: true` = opinión o chiste del narrador (no cuenta la historia); sus subtítulos van en otro color.
// Tono: español mexicano natural y relajado, con un toque irónico de Generación Z en el tono, sin jerga (nada de
// "la neta", "red flag" y similares).
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: algo del capítulo que enganche, no el nombre literal del episodio.
export const TITULO = 'LA ESPÁTULA MÁS MALVADA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Este capítulo empieza con Don Cangrejo y Bob Esponja… lavando dinero.', pause: 0.25 },
  { file: 'f02', text: 'Literalmente. Pero Bob se pasa con el ingrediente explosivo… y les estalla en la cara.', pause: 0.35 },
  { file: 'f03', text: 'Acuérdense de esa etiqueta. Va a volver.', pause: 0.4, comentario: true },
  { file: 'f04', text: 'Mientras, Plancton se mete al Crustáceo… mandándose por fax.', pause: 0.25 },
  { file: 'f05', text: 'Y le hace un cortecito a la espátula de Bob.', pause: 0.2 },
  { file: 'f06', text: 'La espátula se rompe en dos… y Bob la llora como si fuera de la familia.', pause: 0.3 },
  { file: 'f07', text: 'Ahí aparece Plancton y le regala una espátula con luces, bocina y, según él, poderes mágicos.', pause: 0.35 },
  { file: 'f08', text: 'Primera señal de alerta: Plancton regalándote algo.', pause: 0.4, comentario: true },
  { file: 'f09', text: 'Claro, la bocina es para hablarle desde su guarida.', pause: 0.2 },
  { file: 'f10', text: 'Y la espátula es buenísima: voltea cuatro carnes a la vez.', pause: 0.2 },
  { file: 'f11', text: 'Pero la plancha no se la presta. Eso es sagrado para Bob.', pause: 0.3 },
  { file: 'f12', text: 'Así que Plancton se gana su confianza: se va a su casa con él…', pause: 0.15 },
  { file: 'f13', text: 'y hasta le toca limpiar el arenero de Gary.', pause: 0.3 },
  { file: 'f14', text: 'Y Karen le había puesto sensores de olor. Pobre.', pause: 0.4, comentario: true },
  { file: 'f15', text: 'Al otro día, Bob por fin le deja la plancha… y la espátula quema todo. A propósito, claro.', pause: 0.3 },
  { file: 'f16', text: 'Su solución: ir por la fórmula secreta. Qué casualidad.', pause: 0.3, comentario: true },
  { file: 'f17', text: 'Pero Bob le dice a Don Cangrejo que se la regaló Plancton… y ahí él entiende todo.', pause: 0.3 },
  { file: 'f18', text: 'Le pasa una receta falsa, y Plancton le echa una botella entera de algo que, según él, se podía comer.', pause: 0.3 },
  { file: 'f19', text: 'Spoiler: no se podía. Decía peligro, explosivo.', pause: 0.25 },
  { file: 'f20', text: 'Y el Balde de Carnada sale volando.', pause: 0.45 },
  { file: 'f22', text: '¿Cuál es el plan más tonto de Plancton que recuerdes?', pause: 0.8, comentario: true },
];
