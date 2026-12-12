// Guion: "Todo el diente" (T9).
//
// Fuentes:
// - Wikipedia, "SpongeBob SquarePants season 9", episodio "The Whole Tooth": https://en.wikipedia.org/wiki/SpongeBob_SquarePants_season_9 (a Patricio le duele un diente de leche y no se lo quiere sacar).
// - Dato de biología: Wikipedia, "Deciduous teeth": https://en.wikipedia.org/wiki/Deciduous_teeth (20 dientes de leche) y "Human tooth": https://en.wikipedia.org/wiki/Human_tooth (32 dientes de adulto).
// - Lo visual y los segundos de cada toma se comprobaron con la transcripción del doblaje del episodio (Whisper).
//
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

export const TITULO = 'EL DIENTE DE LECHE DE PATRICIO';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Patricio tiene un diente de leche que no se quiere sacar por nada del mundo… y Bob tiene que inventar algo para convencerlo.', tts: '[excited] Patricio tiene un diente de leche que no se quiere sacar por nada del mundo… y Bob tiene que inventar algo para convencerlo.', pause: 0.3 },
  { file: 'f02', text: 'Le duele tanto la boca que se pega en todo el cuerpo para olvidarse del dolor. No funciona.', tts: '[playful] Le duele tanto la boca que se pega en todo el cuerpo para olvidarse del dolor. No funciona.', pause: 0.3 },
  { file: 'f03', text: 'Así que Bob lo lleva al dentista, aunque Patricio jura que ha oído historias horribles.', tts: '[curious] Así que Bob lo lleva al dentista, aunque Patricio jura que ha oído historias horribles.', pause: 0.3 },
  { file: 'f04', text: 'El consultorio tiene música de terror y un cuadro de dentistas de hace siglos. Muy tranquilizador.', tts: '[sarcastic] El consultorio tiene música de terror y un cuadro de dentistas de hace siglos. Muy tranquilizador.', pause: 0.4, comentario: true },
  { file: 'f05', text: 'El dentista lo revisa y descubre que todavía tiene un diente de leche. El de adulto lo está empujando para salir.', tts: '[curious] El dentista lo revisa y descubre que todavía tiene un diente de leche. El de adulto lo está empujando para salir.', pause: 0.3 },
  { file: 'f06', text: 'La solución es sacarlo… y Patricio sale huyendo. Su diente se queda en su boca.', tts: '[excited] La solución es sacarlo… y Patricio sale huyendo. Su diente se queda en su boca.', pause: 0.3 },
  { file: 'f07', text: 'Bob le cuenta de la Isla de los Dientes: un lugar donde los dientes son libres, se remojan todo el día y nunca tienen caries.', tts: '[playful] Bob le cuenta de la Isla de los Dientes: un lugar donde los dientes son libres, se remojan todo el día y nunca tienen caries.', pause: 0.3 },
  { file: 'f08', text: 'Pero Patricio no cede: él sabe lo que es mejor para su diente.', tts: '[curious] Pero Patricio no cede: él sabe lo que es mejor para su diente.', pause: 0.3 },
  { file: 'f09', text: 'Dato: los humanos tenemos veinte dientes de leche, y de adultos llegamos a tener treinta y dos.', tts: '[curious] Dato: los humanos tenemos veinte dientes de leche, y de adultos llegamos a tener treinta y dos.', pause: 0.4, comentario: true },
  { file: 'f10', text: 'Y Calamardo lo empeora: le dice a Patricio que el hada de los dientes no existe, que todo es inventado.', tts: '[sarcastic] Y Calamardo lo empeora: le dice a Patricio que el hada de los dientes no existe, que todo es inventado.', pause: 0.3 },
  { file: 'f11', text: 'Bob intenta sacarle el diente a la fuerza, y Patricio se esconde por todo Fondo de Bikini.', tts: '[excited] Bob intenta sacarle el diente a la fuerza, y Patricio se esconde por todo Fondo de Bikini.', pause: 0.3 },
  { file: 'f12', text: 'Hasta que Bob le enseña un álbum con fotos de todos sus dientes de leche.', tts: '[curious] Hasta que Bob le enseña un álbum con fotos de todos sus dientes de leche.', pause: 0.3 },
  { file: 'f13', text: 'Y le pregunta si su diente no querría ver a sus viejos amigos. Eso lo convence.', tts: '[impressed] Y le pregunta si su diente no querría ver a sus viejos amigos. Eso lo convence.', pause: 0.3 },
  { file: 'f14', text: 'Regresa con el dentista, se prepara para lo peor… y ya terminó. Ni lo sintió.', tts: '[playful] Regresa con el dentista, se prepara para lo peor… y ya terminó. Ni lo sintió.', pause: 0.3 },
  { file: 'f15', text: 'Pero Calamardo vuelve a decirle que el hada de los dientes no existe, y Patricio se siente traicionado.', tts: '[curious] Pero Calamardo vuelve a decirle que el hada de los dientes no existe, y Patricio se siente traicionado.', pause: 0.3 },
  { file: 'f16', text: 'Así que Bob lo lleva al muelle: ahí sale el barco que lleva los dientes a la Isla de los Dientes.', tts: '[impressed] Así que Bob lo lleva al muelle: ahí sale el barco que lleva los dientes a la Isla de los Dientes.', pause: 0.3 },
  { file: 'f17', text: 'No era un hada. Era un ferri. Calamardo tenía razón… a medias.', tts: '[sarcastic] No era un hada. Era un ferri. Calamardo tenía razón… a medias.', pause: 0.4, comentario: true },
  { file: 'f18', text: '¿Tú qué hacías con tus dientes de leche?', tts: '[curious] ¿Tú qué hacías con tus dientes de leche?', pause: 0.8, comentario: true },
];
