// Guion: "La sesión" (T9).
//
// Fuentes:
// - Wikipedia, "SpongeBob SquarePants season 9", episodio "Séance Shméance": https://en.wikipedia.org/wiki/SpongeBob_SquarePants_season_9 (Bob hace una sesión de espiritismo para conseguir la receta de un sándwich viejo).
// - Dato de biología: Wikipedia, "Crab": https://en.wikipedia.org/wiki/Crab (los cangrejos suelen caminar de lado porque la articulación de sus patas hace más eficiente ese paso).
// - Lo visual y los segundos de cada toma se comprobaron con la transcripción del doblaje del episodio (Whisper).
//
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

export const TITULO = 'LA SESIÓN MÁS ESPANTOSA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Bob Esponja hace una sesión de espiritismo en el Crustáceo… para conseguir la receta de un sándwich.', tts: '[excited] Bob Esponja hace una sesión de espiritismo en el Crustáceo… para conseguir la receta de un sándwich.', pause: 0.3 },
  { file: 'f02', text: 'Todo empieza con un señor muy viejito que pide un sándwich que no está en el menú: el número nueve.', tts: '[curious] Todo empieza con un señor muy viejito que pide un sándwich que no está en el menú: el número nueve.', pause: 0.3 },
  { file: 'f03', text: 'Bob no tiene idea de qué es, y los demás clientes se desesperan y le gritan al señor.', tts: '[playful] Bob no tiene idea de qué es, y los demás clientes se desesperan y le gritan al señor.', pause: 0.3 },
  { file: 'f04', text: 'El señor se va sin comer. Es el primer cliente insatisfecho de Bob en toda su vida.', tts: '[curious] El señor se va sin comer. Es el primer cliente insatisfecho de Bob en toda su vida.', pause: 0.3 },
  { file: 'f05', text: 'Para cualquiera sería un día normal. Para Bob, una tragedia.', tts: '[sarcastic] Para cualquiera sería un día normal. Para Bob, una tragedia.', pause: 0.4, comentario: true },
  { file: 'f06', text: 'Don Cangrejo le explica que ese sándwich era de un restaurante que cerró hace mucho, y que su dueño murió hace veinte años.', tts: '[curious] Don Cangrejo le explica que ese sándwich era de un restaurante que cerró hace mucho, y que su dueño murió hace veinte años.', pause: 0.3 },
  { file: 'f07', text: 'Y le dice que la única forma de tener esa receta sería hablando con los muertos.', tts: '[curious] Y le dice que la única forma de tener esa receta sería hablando con los muertos.', pause: 0.3 },
  { file: 'f08', text: 'Así que esa noche, Bob y Patricio se quedan solos en el Crustáceo para hacer una sesión de espiritismo.', tts: '[curious] Así que esa noche, Bob y Patricio se quedan solos en el Crustáceo para hacer una sesión de espiritismo.', pause: 0.3 },
  { file: 'f09', text: 'Bob lee un texto sagrado… que en realidad es la lista de ingredientes de un condimento.', tts: '[sarcastic] Bob lee un texto sagrado… que en realidad es la lista de ingredientes de un condimento.', pause: 0.3 },
  { file: 'f10', text: 'Y funciona: se aparece el fantasma del dueño del restaurante.', tts: '[excited] Y funciona: se aparece el fantasma del dueño del restaurante.', pause: 0.3 },
  { file: 'f11', text: 'Dato: Don Cangrejo es cangrejo, y los cangrejos de verdad caminan de lado porque así se les doblan mejor las patas.', tts: '[curious] Dato: Don Cangrejo es cangrejo, y los cangrejos de verdad caminan de lado porque así se les doblan mejor las patas.', pause: 0.4, comentario: true },
  { file: 'f12', text: 'El fantasma le enseña a hacer el número nueve… y los ingredientes son pegamento, barniz y cosas de ferretería.', tts: '[curious] El fantasma le enseña a hacer el número nueve… y los ingredientes son pegamento, barniz y cosas de ferretería.', pause: 0.3 },
  { file: 'f13', text: 'Bob lo prueba, y aunque huele a fábrica, dice que algún día le podría gustar.', tts: '[playful] Bob lo prueba, y aunque huele a fábrica, dice que algún día le podría gustar.', pause: 0.3 },
  { file: 'f14', text: 'Pero el olor del sándwich despierta a más fantasmas, y el Crustáceo se llena de muertos de fiesta.', tts: '[excited] Pero el olor del sándwich despierta a más fantasmas, y el Crustáceo se llena de muertos de fiesta.', pause: 0.3 },
  { file: 'f15', text: 'Se ponen tan pesados que Bob ya no los puede sacar.', tts: '[curious] Se ponen tan pesados que Bob ya no los puede sacar.', pause: 0.3 },
  { file: 'f16', text: 'Hasta que llega Don Cangrejo, furioso, y los saca a todos de su restaurante.', tts: '[excited] Hasta que llega Don Cangrejo, furioso, y los saca a todos de su restaurante.', pause: 0.3 },
  { file: 'f17', text: 'Y le deja una regla: nada de sesiones sin su permiso, porque los fantasmas son como las visitas: nunca se quieren ir.', tts: '[playful] Y le deja una regla: nada de sesiones sin su permiso, porque los fantasmas son como las visitas: nunca se quieren ir.', pause: 0.3 },
  { file: 'f18', text: 'Al día siguiente, Bob por fin le sirve al señor su número nueve.', tts: '[playful] Al día siguiente, Bob por fin le sirve al señor su número nueve.', pause: 0.3 },
  { file: 'f19', text: 'Con pegamento y barniz. Buen provecho.', tts: '[sarcastic] Con pegamento y barniz. Buen provecho.', pause: 0.4, comentario: true },
  { file: 'f20', text: '¿Tú te comerías el número nueve?', tts: '[curious] ¿Tú te comerías el número nueve?', pause: 0.8, comentario: true },
];
