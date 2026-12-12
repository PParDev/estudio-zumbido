// Guion: "Manchas extremas" (T9).
//
// Fuentes:
// - Encyclopedia SpongeBobia: https://spongebob.fandom.com/wiki/Extreme_Spots (equipo de deportes extremos, el señor que habla raro y entienden "manchas", Patricio se llena de piquetes de medusa, la moto le arranca los brazos a Bob, saltar la cuerda, el colchón se venga, Patricio salta al basurero, la abuela sale de un cubo de basura, pesca de medusas, el equipo termina lleno de piquetes).
// - Dato de biología: Wikipedia, "Jellyfish": https://en.wikipedia.org/wiki/Jellyfish (no tienen un cerebro verdadero, sino una red de nervios; pican con células urticantes).
// - Lo visual se comprobó en el episodio (hojas de contacto).
//
// Estilo animado (skill narrar): una marca de tono por frase en `tts`.
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: el nombre del episodio con una ligera variación.
export const TITULO = '¡MANCHAS EXTREMAS!';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Bob Esponja y Patricio quieren entrar al equipo más extremo del mar… sin saber hacer nada extremo.', tts: '[excited] Bob Esponja y Patricio quieren entrar al equipo más extremo del mar… sin saber hacer nada extremo.', pause: 0.35 },
  { file: 'f02', text: 'Ven al equipo hacer locuras en motos y papalotes, y un señor elegante les dice que hacen deportes extremos.', tts: '[playful] Ven al equipo hacer locuras en motos y papalotes, y un señor elegante les dice que hacen deportes extremos.', pause: 0.25 },
  { file: 'f03', text: 'Pero como habla raro, Bob y Patricio entienden: manchas extremas.', tts: '[playful] Pero como habla raro, Bob y Patricio entienden: manchas extremas.', pause: 0.25 },
  { file: 'f04', text: 'Así que Patricio agarra un panal de medusas… y queda lleno de manchas.', tts: '[excited] Así que Patricio agarra un panal de medusas… y queda lleno de manchas.', pause: 0.3 },
  { file: 'f05', text: 'Dato: las medusas de verdad no tienen cerebro. Solo una red de nervios, y aun así pican muy bien.', tts: '[curious] Dato: las medusas de verdad no tienen cerebro. Solo una red de nervios, y aun así pican muy bien.', pause: 0.4, comentario: true },
  { file: 'f06', text: 'El equipo los deja intentarlo: la moto le arranca los brazos a Bob, y Patricio se traga su tabla.', tts: '[excited] El equipo los deja intentarlo: la moto le arranca los brazos a Bob, y Patricio se traga su tabla.', pause: 0.3 },
  { file: 'f07', text: 'Su propuesta extrema: saltar la cuerda.', tts: '[sarcastic] Su propuesta extrema: saltar la cuerda.', pause: 0.4, comentario: true },
  { file: 'f19', text: 'Patricio salta y canta feliz… hasta que suda por primera vez y cree que se le está derritiendo la cara.', tts: '[excited] Patricio salta y canta feliz… hasta que suda por primera vez y cree que se le está derritiendo la cara.', pause: 0.3 },
  { file: 'f14', text: 'Y cuando se entera de que saltar la cuerda es ejercicio, Patricio se desmaya.', tts: '[playful] Y cuando se entera de que saltar la cuerda es ejercicio, Patricio se desmaya.', pause: 0.3 },
  { file: 'f15', text: 'Para mostrarles qué es extremo, uno salta tan alto que choca con un avión… y explota.', tts: '[excited] Para mostrarles qué es extremo, uno salta tan alto que choca con un avión… y explota.', pause: 0.3 },
  { file: 'f16', text: 'Bob hace una burbuja y Patricio imita la explosión. Nadie se impresiona.', tts: '[sarcastic] Bob hace una burbuja y Patricio imita la explosión. Nadie se impresiona.', pause: 0.4, comentario: true },
  { file: 'f17', text: 'Y el líder cruza la ciudad en moto… dentro de una burbuja gigante.', tts: '[impressed] Y el líder cruza la ciudad en moto… dentro de una burbuja gigante.', pause: 0.3 },
  { file: 'f08', text: 'Después intentan boxear con una almohada… y el colchón se venga del campeón.', tts: '[playful] Después intentan boxear con una almohada… y el colchón se venga del campeón.', pause: 0.25 },
  { file: 'f09', text: 'Patricio se avienta a un basurero, y la abuela del equipo termina hecha un cubo de basura… y sale como si nada.', tts: '[excited] Patricio se avienta a un basurero, y la abuela del equipo termina hecha un cubo de basura… y sale como si nada.', pause: 0.3 },
  { file: 'f18', text: 'Patricio se lava los dientes con un cepillo podrido. Y eso, dicen, sí es extremo.', tts: '[playful] Patricio se lava los dientes con un cepillo podrido. Y eso, dicen, sí es extremo.', pause: 0.3 },
  { file: 'f10', text: 'Al final, Bob propone su deporte favorito: pescar medusas.', tts: '[impressed] Al final, Bob propone su deporte favorito: pescar medusas.', pause: 0.25 },
  { file: 'f11', text: 'Y todo el equipo termina igual que Patricio: lleno de manchas.', tts: '[playful] Y todo el equipo termina igual que Patricio: lleno de manchas.', pause: 0.35 },
  { file: 'f20', text: 'Y el señor elegante regresa a explicarlo todo… aunque nadie sabe quién es.', tts: '[sarcastic] Y el señor elegante regresa a explicarlo todo… aunque nadie sabe quién es.', pause: 0.4, comentario: true },
  { file: 'f12', text: 'Al final sí eran manchas extremas.', tts: '[sarcastic] Al final sí eran manchas extremas.', pause: 0.4, comentario: true },
  { file: 'f13', text: '¿Qué deporte extremo te atreverías a hacer?', tts: '[curious] ¿Qué deporte extremo te atreverías a hacer?', pause: 0.8, comentario: true },
];
