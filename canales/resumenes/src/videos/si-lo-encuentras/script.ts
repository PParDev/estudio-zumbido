// Guion: resumen de "SI LO ENCUENTRAS, ES TUYO" (7qeQmo4x3kU), escrito el 2026-12-05.
// Búsqueda de tesoros por equipos en un desierto de utilería. Se omite el anuncio del show (0:00–0:32).
// Texto quemado en 8:40, 8:52, 9:44, 12:16, 12:32, 15:24 y de 17:00 en adelante (precios): las tomas lo evitan.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'TESOROS EN LA ARENA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Un desierto de mentira, arena hasta las rodillas y una sola regla: lo que encuentres es tuyo. Gana el equipo que desentierre lo más valioso… y los precios los ponen ellos.', pause: 0.3 },
  { file: 'f02', text: 'Empiezan con palas. Lo primero que sale es una patineta. Lo segundo, algo que brilla.', pause: 0.1 },
  { file: 'oA', text: '«¿Qué es esto? ¿Qué puede ser? ¡Es un reloj! ¡Y es como de oro!»', pause: 0.2, original: [79.3, 5.0] },
  { file: 'f03', text: 'Luego les toca cavar con una mano de juguete que, según ellos, sirve para recoger arena.', pause: 0.1 },
  { file: 'oB', text: '«Y con eso podés ir como recolectando la arena…» «No agarra ni siquiera la arena.»', pause: 0.2, original: [108.2, 3.6] },
  { file: 'f04', text: 'Aun así sacan un Creeper en dos partes. Y después, una llave.', pause: 0.1 },
  { file: 'oC', text: '«¡Una llave!» «Si está la llave, está el cofre.»', pause: 0.2, original: [167.8, 3.4] },
  { file: 'f05', text: 'Escarban con las manos hasta que aparece algo grande.', pause: 0.1 },
  { file: 'oD', text: '«¡Mirá, mirá, mirá! ¡El cofre, el cofre!» «¡No es un cofre!»', pause: 0.2, original: [173.0, 4.2] },
  { file: 'f06', text: 'Esperaban un cofre lleno de oro y les salió una camioneta de control remoto.', pause: 0.3, comentario: true },
  { file: 'f07', text: 'Después cavan con manos miniatura y manos de calamar. Y un equipo descubre que el otro le está haciendo trampa.', pause: 0.1 },
  { file: 'oE', text: '«¡No! ¡Me lo enterraste de nuevo! Y yo tengo que ahora sacar toda la arena con estas manitos.»', pause: 0.2, original: [251.7, 3.9] },
  { file: 'f08', text: 'Hasta una momia sale de la arena a ayudar. Y aparece un Pikachu de peluche… que en la pelea pierde una pata.', pause: 0.1 },
  { file: 'oF', text: '«Pero le rompiste una pata. Antes valía 100 y ahora vale 60.»', pause: 0.2, original: [298.9, 4.2] },
  { file: 'f09', text: 'Lo único que bajó de precio en todo el video fue el pobre Pikachu.', pause: 0.3, comentario: true },
  { file: 'f10', text: 'Ahora, herramientas de castillo de arena: cubetas, un rastrillo y una pala que parece cuchara.', pause: 0.1 },
  { file: 'oG', text: '«Esto es como una cuchara y puedo comer arena. No, no voy a comer, chicos.»', pause: 0.2, original: [329.0, 4.1] },
  { file: 'f11', text: 'Sale una moneda de oro de plástico, unos huesos para decidir dónde cavar… y una muñeca enorme.', pause: 0.1 },
  { file: 'oH', text: '«¡Uy, sí funciona! Es enorme. Es como una faraona. Esto debe salir millones.»', pause: 0.2, original: [408.0, 3.8] },
  { file: 'f12', text: 'El otro equipo saca un sarcófago con una garra y promete enseñar todo el oro que hay adentro.', pause: 0.1 },
  { file: 'oI', text: '«¡Sí, veo! ¡Cuánto oro!» «Solo hay una momia.»', pause: 0.2, original: [457.6, 3.0] },
  { file: 'f13', text: 'Con excavadoras de control remoto y guantes con garras siguen saliendo cosas: una bola de cristal, una cámara, un casco… y una brújula antigua.', pause: 0.1 },
  { file: 'oJ', text: '«Esto debe valer unos 10.000.» «No, ¿qué 10.000? Esto no vale 10.000.»', pause: 0.2, original: [559.3, 3.8] },
  { file: 'f14', text: 'Y luego, lo mejor del día, enterrado en el terreno del otro equipo.', pause: 0.1 },
  { file: 'oK', text: '«¿Qué es esto? Mira, es una PlayStation dorada. Es la PlayStation de oro.» «Somos millonarios.»', pause: 0.2, original: [672.0, 5.9] },
  { file: 'f15', text: 'Encuentran una caja fuerte con muñecos de oro, y se pelean por la momia porque la quieren para cavar.', pause: 0.1 },
  { file: 'oL', text: '«¿Ustedes no entienden que ella tiene como 785.000 años antes de Cristo?»', pause: 0.2, original: [748.4, 3.7] },
  { file: 'f16', text: 'Setecientos ochenta y cinco mil años y todavía la quieren poner a trabajar.', pause: 0.3, comentario: true },
  { file: 'f17', text: 'Luego aparece un anillo, y alguien tiene una idea para quedarse con la momia.', pause: 0.1 },
  { file: 'oM', text: '«Me caso. ¿Quién se quiere casar conmigo?» «Ponerle el anillo a la momia.» «Pero yo no me quiero casar con la momia.»', pause: 0.2, original: [874.1, 4.9] },
  { file: 'f18', text: 'Al final la cambian por el anillo, y todavía sacan peluches, un robot y un bote lleno de oro de mentira.', pause: 0.1 },
  { file: 'f19', text: 'Llega la cuenta. Un equipo suma dos mil cincuenta y cuatro dólares. El de la PlayStation, mil trescientos cincuenta… más un extra.', pause: 0.1 },
  { file: 'oN', text: '«No, para, para, para. Un coquito de 1 dólar.» «1.350 y 1.»', pause: 0.2, original: [1062.5, 4.0] },
  { file: 'f20', text: 'Perdieron por setecientos dólares, con precios que ellos mismos inventaron. ¿Tú qué habrías desenterrado primero?', pause: 0.5, comentario: true },
];
