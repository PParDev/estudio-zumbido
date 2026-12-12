// Guion: "La mascota de Plancton" (T9, "Plankton's Pet").
//
// Fuentes:
// - Encyclopedia SpongeBobia, "Plankton's Pet": https://spongebob.fandom.com/wiki/Plankton's_Pet (bebé robot,
//   Don Cangrejo le arranca la cabeza, Karen le sugiere una mascota, refugio con gusano guardián, caracol viejo y
//   Patricio, la amiba lo salva, trucos, roba y se come la cangreburger, amarrada al buzón, desaparece, carteles,
//   interruptor que abre las jaulas, estaba en su ojo, crece unas cien veces y espanta a los animales).
// - Encyclopedia SpongeBobia, "Spot": https://spongebob.fandom.com/wiki/Spot (primera aparición en "Plankton's Pet";
//   vuelve en "Spot Returns" y otros). El nombre de la amiba no se dice: no sabemos cómo la llaman en el doblaje latino.
// - Lo visual se comprobó en el episodio (hojas de contacto).
//
// Estilo animado (skill narrar): una marca de tono por frase en `tts`.
// `comentario: true` = opinión o chiste del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: el nombre del episodio con una ligera variación.
export const TITULO = 'LA MASCOTITA DE PLANCTON';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Plancton se disfraza de bebé… para robar una cangreburger.', tts: '[excited] Plancton se disfraza de bebé… para robar una cangreburger.', pause: 0.35 },
  { file: 'f02', text: 'Todos en el Crustáceo se enternecen, hasta que Don Cangrejo le arranca la cabeza al bebé.', tts: '[playful] Todos en el Crustáceo se enternecen, hasta que Don Cangrejo le arranca la cabeza al bebé.', pause: 0.3 },
  { file: 'f03', text: 'Desde las otras mesas, eso se veía horrible.', tts: '[sarcastic] Desde las otras mesas, eso se veía horrible.', pause: 0.4, comentario: true },
  { file: 'f04', text: 'Plancton regresa derrotado, y Karen le da un consejo: que se consiga una mascota.', tts: '[playful] Plancton regresa derrotado, y Karen le da un consejo: que se consiga una mascota.', pause: 0.25 },
  { file: 'f05', text: 'Bob se apunta para ayudarlo, y van juntos al refugio de animales.', tts: '[excited] Bob se apunta para ayudarlo, y van juntos al refugio de animales.', pause: 0.2 },
  { file: 'f06', text: 'Hay un gusano guardián, un caracol viejo… y hasta Patricio, encerrado ahí.', tts: '[playful] Hay un gusano guardián, un caracol viejo… y hasta Patricio, encerrado ahí.', pause: 0.3 },
  { file: 'f07', text: 'Nadie explica qué hace Patricio en una jaula. Y nadie pregunta.', tts: '[sarcastic] Nadie explica qué hace Patricio en una jaula. Y nadie pregunta.', pause: 0.4, comentario: true },
  { file: 'f08', text: 'Casi se lo traga un animal, pero una amiba diminuta lo salva… y Plancton la adopta.', tts: '[excited] Casi se lo traga un animal, pero una amiba diminuta lo salva… y Plancton la adopta.', pause: 0.3 },
  { file: 'f21', text: 'Le pone de nombre Manchitas.', tts: '[playful] Le pone de nombre Manchitas.', pause: 0.3 },
  { file: 'f09', text: 'Le enseña a sentarse, a rodar, a pasear con correa… y a robar cangreburgers.', tts: '[playful] Le enseña a sentarse, a rodar, a pasear con correa… y a robar cangreburgers.', pause: 0.25 },
  { file: 'f22', text: 'En un juego la avienta tan fuerte que cree que la aplastó… pero Manchitas rebota como pelota.', tts: '[excited] En un juego la avienta tan fuerte que cree que la aplastó… pero Manchitas rebota como pelota.', pause: 0.3 },
  { file: 'f10', text: 'La amiba aprende rapidísimo: va al Crustáceo y trae una cangreburger.', tts: '[impressed] La amiba aprende rapidísimo: va al Crustáceo y trae una cangreburger.', pause: 0.2 },
  { file: 'f11', text: 'Y entonces… se la come de un bocado.', tts: '[playful] Y entonces… se la come de un bocado.', pause: 0.35 },
  { file: 'f12', text: 'Plancton se enoja y la deja amarrada a un buzón. Pero a los segundos se arrepiente…', tts: '[curious] Plancton se enoja y la deja amarrada a un buzón. Pero a los segundos se arrepiente…', pause: 0.15 },
  { file: 'f13', text: 'y cuando sale, la amiba ya no está.', tts: '[curious] y cuando sale, la amiba ya no está.', pause: 0.3 },
  { file: 'f14', text: 'Con Bob, la busca por todas partes y pegan carteles para encontrarla.', tts: '[playful] Con Bob, la busca por todas partes y pegan carteles para encontrarla.', pause: 0.25 },
  { file: 'f23', text: 'Bob le cuenta que una vez Gary lo perdió a él. Fueron los peores ocho minutos de su vida.', tts: '[sarcastic] Bob le cuenta que una vez Gary lo perdió a él. Fueron los peores ocho minutos de su vida.', pause: 0.4, comentario: true },
  { file: 'f15', text: 'Regresan al refugio, Bob prende el interruptor equivocado… y suelta a todos los animales.', tts: '[excited] Regresan al refugio, Bob prende el interruptor equivocado… y suelta a todos los animales.', pause: 0.3 },
  { file: 'f16', text: 'Y la sorpresa: la amiba nunca se fue. Estaba pegada en el ojo de Plancton.', tts: '[impressed] Y la sorpresa: la amiba nunca se fue. Estaba pegada en el ojo de Plancton.', pause: 0.3 },
  { file: 'f17', text: 'Cuando los animales los acorralan, la amiba crece como cien veces… y los espanta.', tts: '[excited] Cuando los animales los acorralan, la amiba crece como cien veces… y los espanta.', pause: 0.3 },
  { file: 'f18', text: 'Plancton le pide perdón, y se la queda.', tts: '[playful] Plancton le pide perdón, y se la queda.', pause: 0.4 },
  { file: 'f19', text: 'Dato: aquí debutó la mascota de Plancton, que después volvió en varios capítulos más.', tts: '[curious] Dato: aquí debutó la mascota de Plancton, que después volvió en varios capítulos más.', pause: 0.4, comentario: true },
  { file: 'f20', text: '¿Qué mascota tendrías tú en Fondo de Bikini?', tts: '[curious] ¿Qué mascota tendrías tú en Fondo de Bikini?', pause: 0.8, comentario: true },
];
