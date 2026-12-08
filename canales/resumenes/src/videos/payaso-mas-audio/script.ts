// Guion: versión "con más audio original" del resumen de "COMPRÉ UN PAYASO EN LA DEEP WEB" (cpCa261YH7M).
// Pedida por el usuario el 2026-12-05: que se oiga más del video original aunque dure más.
//
// Las frases del narrador son IDÉNTICAS a las de ../payaso-deep-web/script.ts (se reutiliza su voz,
// public/voiceover/PayasoDeepWeb). Si se cambia una frase aquí, hay que generar voz propia para esta versión.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s); los nuevos son oA–oK.
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'LA CAJA DEL PAYASO 67';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alguien obligó a Alejo a comprar una caja de payaso por internet. Lo raro no es la caja… es lo que ya no está adentro.', pause: 0.3 },
  { file: 'f02', text: 'Todo empieza de madrugada: Alejo despierta a todos en la casa para preguntar quién metió esa caja de circo en la sala.', pause: 0.1 },
  { file: 'o1', text: '«¡Ey! ¡Despertate! ¿Vos entraste a la caja esa?»', pause: 0.2, original: [18.9, 4.0] },
  { file: 'f03', text: 'Nadie sabe nada. Y entonces confiesa: la compró él. Le llegó un mensaje de un número desconocido, con un video y un link para pagarla.', pause: 0.1 },
  { file: 'oA', text: '«Me llegó un mensaje de un número súper raro con un video y este link para que yo compre la caja.»', pause: 0.2, original: [101.6, 5.5] },
  { file: 'f04', text: 'Regla número uno de internet: si un link desconocido te exige comprar algo… no lo compras.', pause: 0.1, comentario: true },
  { file: 'oB', text: '«Pero no tiene sentido. ¿Cómo te vas a meter a comprar lo que te llega de un link random?»', pause: 0.2, original: [110.3, 3.7] },
  { file: 'f05', text: 'Pero el video era de un hacker encapuchado. Y mostraba a sus amigos, grabados mientras dormían.', pause: 0.1 },
  { file: 'o2', text: '«Mirá bien. Tus amigos duermen y podrían dormir para siempre.»', pause: 0.15, original: [121.0, 3.6] },
  { file: 'oC', text: '«Tienes 60 segundos para completar la compra. Hazlo, Alejo.»', pause: 0.2, original: [135.0, 4.3] },
  { file: 'f06', text: 'Le dio sesenta segundos para pagar. Y Alejo pagó.', pause: 0.3 },
  { file: 'f07', text: 'Si los grabaron dormidos, tiene que haber cámaras. Las buscan… y aparecen escondidas en los cuartos. Todas con el mismo número: seis, siete.', pause: 0.1 },
  { file: 'oD', text: '«¿Qué es esto? Una cámara. ¿Y esto? ¿Qué es el número? 6-7.»', pause: 0.2, original: [168.5, 5.1] },
  { file: 'f08', text: 'Y no solo las cámaras. Los relojes marcan el seis y el siete, y el número aparece en las paredes, en las sábanas y hasta en la tele.', pause: 0.1 },
  { file: 'oE', text: '«Chicos, el reloj está en el 6 y en el 7.»', pause: 0.2, original: [221.2, 2.9] },
  { file: 'f09', text: 'A estas alturas, el seis siete ya da más miedo que el payaso.', pause: 0.35, comentario: true },
  { file: 'f10', text: 'Rompen las cámaras, agarran un martillo y abren la caja, esperando respuestas.', pause: 0.1 },
  { file: 'o3', text: '«¡No hay nada!»', pause: 0.15, original: [332.4, 2.0] },
  { file: 'f11', text: 'Vacía. Pero por dentro tiene rasguños… y el hueco con la silueta de algo pequeño. Del tamaño de un niño. O de un muñeco.', pause: 0.1 },
  { file: 'oF', text: '«Parece ser la silueta de una persona. Sí, como de un niño. No, de un muñeco.»', pause: 0.2, original: [358.2, 5.6] },
  { file: 'f12', text: 'Alejo revisa la página donde la compró: se llamaba Archivo sesenta y siete. Y la caja traía un payaso.', pause: 0.3 },
  { file: 'f13', text: 'Llega otro mensaje: tienen sesenta y siete segundos para encontrar unas coordenadas. Corren por toda la casa… y a punto de acabarse el tiempo encuentran una memoria.', pause: 0.25 },
  { file: 'f14', text: 'Adentro hay un video que se llama Despertar.', pause: 0.1 },
  { file: 'o4', text: '«El sujeto se llama Six Seven.»', pause: 0.2, original: [609.0, 2.6] },
  { file: 'f15', text: 'Y trae reglas: si ven su número repetido en un cuarto, él ya estuvo ahí. Manténganse juntos, siempre seis. Y si oyen pasos cuando todos están quietos… no son de ustedes.', pause: 0.3 },
  { file: 'f16', text: 'O sea, al abrir la caja no encontraron al payaso. Lo dejaron salir.', pause: 0.2, comentario: true },
  { file: 'oI', text: '«Pará. Está ahí. Está ahí adentro.»', pause: 0.2, original: [746.2, 2.4] },
  { file: 'f17', text: 'Revisan la casa cuarto por cuarto, siempre juntos, con su perro Odín olfateando por delante. Hasta que…', pause: 0.1 },
  { file: 'o5', text: '«Chicos, se cortó la luz. ¿Quién fue?»', pause: 0.2, original: [925.2, 2.2] },
  { file: 'f18', text: 'A oscuras encuentran la oficina revuelta, la computadora movida… y la memoria ya no está.', pause: 0.1 },
  { file: 'oJ', text: '«¡No! ¡No! ¡Mirá, mirá! ¡Tiró todo!»', pause: 0.2, original: [980.4, 3.0] },
  { file: 'f19', text: 'Por suerte, alguien le tomó foto a las coordenadas. Pero cuando quieren abrir una puerta, algo la está deteniendo del otro lado.', pause: 0.1 },
  { file: 'oK', text: '«¡Está haciendo fuerza! ¡Ayúdenme, ayúdenme!»', pause: 0.15, original: [1058.2, 3.0] },
  { file: 'o6', text: '«¿Ustedes lo vieron? ¡Sí! Es un payaso. Cierra la puerta.»', pause: 0.25, original: [1071.0, 4.4] },
  { file: 'f20', text: 'Eran seis amigos y una caja vacía. Ahora son siete en la casa. ¿Tú la habrías abierto?', pause: 0.5, comentario: true },
];
