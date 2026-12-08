// Guion: resumen de "CONSTRUÍ MINECRAFT EN LA VIDA REAL" (0D7c-EQfJm0), escrito el 2026-12-06.
// Concurso de construcción sin historia: se cuenta por rondas. Whisper perdió 8:53–9:41 (no hay momentos de ahí).
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'CIUDAD DE BLOQUES';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alejo y sus amigos van a construir una ciudad entera con bloques, como en el videojuego. El mejor edificio gana… pero no todo va a quedar en pie.', pause: 0.3 },
  { file: 'f02', text: 'Debajo de unas tapas están los edificios que les tocan. Primera ronda: una casa con cara de monstruo verde, una escuela y una estación de policía.', pause: 0.1 },
  { file: 'f03', text: 'Todos arman su base de pasto y tierra. Y para llenar su casa, los del monstruo empiezan a sacar figuras de la maqueta.', pause: 0.1 },
  { file: 'oA', text: '«Eso no se vale, no pueden agarrar cosas de la ciudad.»', pause: 0.2, original: [82.3, 3.0] },
  { file: 'f04', text: 'La escuela queda llena de colores, y la estación de policía llega a la ciudad con su primer arresto.', pause: 0.1 },
  { file: 'oB', text: '«Este es un villano de Minecraft, así que la policía lo echa.» «Espera, espera, despacio… ¡No!»', pause: 0.2, original: [143.6, 5.6] },
  { file: 'f05', text: 'Segunda ronda. A uno de los equipos le toca lo más difícil.', pause: 0.1 },
  { file: 'oC', text: '«¡El dragón! Pero vamos a tener que hacer como un edificio de un dragón.»', pause: 0.2, original: [176.3, 4.2] },
  { file: 'f06', text: 'Los otros hacen una estación de bomberos y una cancha de futbol, con gradas para el público… y una VIP.', pause: 0.1 },
  { file: 'oE', text: '«Yo voy a poner la grada que va de este lado… ¡Noooo!» «Bueno, no hay grada VIP.»', pause: 0.2, original: [320.7, 5.5] },
  { file: 'f07', text: 'Al dragón le ponen ojos, alas y hasta un helipuerto. Y la venganza no tarda.', pause: 0.1 },
  { file: 'oF', text: '«¡Está buenísimo!» «¡Ey! ¡No!» «¡Eso se llama venganza!»', pause: 0.2, original: [332.5, 4.1] },
  { file: 'f08', text: 'Tercera ronda: una casa con forma de cerdito, un edificio que parece un personaje… y una torre con grúa, piscina y barco. Bueno, casi barco.', pause: 0.1 },
  { file: 'oG', text: '«Eso es un avión, amigo.» «Bueno, ya sé que es un avión. Pero supongamos que es un barco.»', pause: 0.2, original: [373.9, 3.6] },
  { file: 'f09', text: 'Y esa torre presume internet de alta velocidad.', pause: 0.1 },
  { file: 'oH', text: '«Pero pará: para que tenga alta velocidad el internet, tiene que ser más alta la antena.»', pause: 0.2, original: [411.9, 3.9] },
  { file: 'f10', text: 'Vender un edificio por su wifi. Muy de agente inmobiliario.', pause: 0.3, comentario: true },
  { file: 'f11', text: 'Para decorar, todos sacan cosas de la maqueta hasta que llega el policía. Y uno de los equipos deja una advertencia.', pause: 0.1 },
  { file: 'oI', text: '«Si este cae por casualidad por acá, explota todo.»', pause: 0.2, original: [531.0, 4.8] },
  { file: 'f12', text: 'Cuarta ronda: un autolavado, una cabina de teléfono, un perrito y un supermercado. Y al recorrer la ciudad, aparece algo que nadie pidió.', pause: 0.1 },
  { file: 'oJ', text: '«¿Pero qué es esto?» «No sé, esto alguien lo agregó.» «La antena.» «No piensan en nada ustedes.»', pause: 0.2, original: [675.1, 5.9] },
  { file: 'f13', text: 'Junto a la maqueta, Alejo parece un monstruo gigante.', pause: 0.1 },
  { file: 'oK', text: '«¿Te das cuenta que eres como un monstruo gigante en la ciudad?» «Soy como Godzilla.» «Sí, pero no destruya nada, por favor.»', pause: 0.2, original: [687.0, 5.2] },
  { file: 'f14', text: 'Él solo quiere echar a andar la montaña rusa.', pause: 0.1 },
  { file: 'oL', text: '«¡Dale! ¡Va subiendo! ¡Ahí va! ¡Ahí va! ¡No! ¡Se trabó!»', pause: 0.2, original: [697.3, 5.9] },
  { file: 'f15', text: 'Última ronda: un estacionamiento con granja de cerditos, una tienda de tenis y donas, un edificio con cara de monstruo y un hospital de varios pisos.', pause: 0.1 },
  { file: 'oM', text: '«Pero si se dan cuenta, es un hospital explosivo: si alguien toca esto…»', pause: 0.2, original: [787.4, 5.0] },
  { file: 'f16', text: 'Un hospital que explota. Lo normal.', pause: 0.3, comentario: true },
  { file: 'f17', text: 'Luego vienen las calificaciones, y hay quien se pone generoso.', pause: 0.1 },
  { file: 'oN', text: '«¿Cuánto puntaje le das, amigo?» «Te voy a dar un 10.» «¡Sí!»', pause: 0.2, original: [827.4, 3.8] },
  { file: 'f18', text: 'Pero cuando ponen el hospital en la ciudad, alguien ya tiene otros planes.', pause: 0.1 },
  { file: 'oO', text: '«Tranquilo, que esto es un hospital y hay gente descansando adentro.» «No, no, era un hospital.»', pause: 0.2, original: [848.7, 4.0] },
  { file: 'f19', text: 'Y empieza la guerra: cada quien tumba los edificios de los demás.', pause: 0.1 },
  { file: 'oP', text: '«¿Por qué? Si nosotros no habíamos dicho nada.» «¡El Steve! ¡No!» «¡El creeper tiene que salvarse!»', pause: 0.2, original: [862.5, 5.9] },
  { file: 'f20', text: 'Horas construyendo para tirarlo todo en un minuto. ¿Tú qué edificio habrías hecho para tu ciudad de bloques?', pause: 0.5, comentario: true },
];
