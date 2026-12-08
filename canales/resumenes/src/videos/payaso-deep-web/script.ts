// Guion: resumen narrado de "COMPRÉ UN PAYASO EN LA DEEP WEB" (cpCa261YH7M, 18:17).
//
// Fuente: el video mismo (transcripción con Whisper en trabajo/payaso-deep-web/audio16k.txt y hojas de fotogramas).
// Se omite el anuncio del show con que abre el video (0:00–0:13).
//
// Frases del narrador: `text` es el subtítulo y lo que dice la voz. `comentario: true` = opinión del narrador.
// Momentos originales: `original: [segundo del video, duración]` — el narrador se calla y se oye el video.
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'LA CAJA DEL PAYASO 67';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alguien obligó a Alejo a comprar una caja de payaso por internet. Lo raro no es la caja… es lo que ya no está adentro.', pause: 0.3 },
  { file: 'f02', text: 'Todo empieza de madrugada: Alejo despierta a todos en la casa para preguntar quién metió esa caja de circo en la sala.', pause: 0.1 },
  { file: 'o1', text: '«¡Ey! ¡Despertate! ¿Vos entraste a la caja esa?»', pause: 0.2, original: [18.9, 4.0] },
  { file: 'f03', text: 'Nadie sabe nada. Y entonces confiesa: la compró él. Le llegó un mensaje de un número desconocido, con un video y un link para pagarla.', pause: 0.3 },
  { file: 'f04', text: 'Regla número uno de internet: si un link desconocido te exige comprar algo… no lo compras.', pause: 0.35, comentario: true },
  { file: 'f05', text: 'Pero el video era de un hacker encapuchado. Y mostraba a sus amigos, grabados mientras dormían.', pause: 0.1 },
  { file: 'o2', text: '«Mirá bien. Tus amigos duermen y podrían dormir para siempre.»', pause: 0.2, original: [121.0, 3.6] },
  { file: 'f06', text: 'Le dio sesenta segundos para pagar. Y Alejo pagó.', pause: 0.3 },
  { file: 'f07', text: 'Si los grabaron dormidos, tiene que haber cámaras. Las buscan… y aparecen escondidas en los cuartos. Todas con el mismo número: seis, siete.', pause: 0.25 },
  { file: 'f08', text: 'Y no solo las cámaras. Los relojes marcan el seis y el siete, y el número aparece en las paredes, en las sábanas y hasta en la tele.', pause: 0.3 },
  { file: 'f09', text: 'A estas alturas, el seis siete ya da más miedo que el payaso.', pause: 0.35, comentario: true },
  { file: 'f10', text: 'Rompen las cámaras, agarran un martillo y abren la caja, esperando respuestas.', pause: 0.1 },
  { file: 'o3', text: '«¡No hay nada!»', pause: 0.15, original: [332.4, 2.0] },
  { file: 'f11', text: 'Vacía. Pero por dentro tiene rasguños… y el hueco con la silueta de algo pequeño. Del tamaño de un niño. O de un muñeco.', pause: 0.3 },
  { file: 'f12', text: 'Alejo revisa la página donde la compró: se llamaba Archivo sesenta y siete. Y la caja traía un payaso.', pause: 0.3 },
  { file: 'f13', text: 'Llega otro mensaje: tienen sesenta y siete segundos para encontrar unas coordenadas. Corren por toda la casa… y a punto de acabarse el tiempo encuentran una memoria.', pause: 0.25 },
  { file: 'f14', text: 'Adentro hay un video que se llama Despertar.', pause: 0.1 },
  { file: 'o4', text: '«El sujeto se llama Six Seven.»', pause: 0.2, original: [609.0, 2.6] },
  { file: 'f15', text: 'Y trae reglas: si ven su número repetido en un cuarto, él ya estuvo ahí. Manténganse juntos, siempre seis. Y si oyen pasos cuando todos están quietos… no son de ustedes.', pause: 0.3 },
  { file: 'f16', text: 'O sea, al abrir la caja no encontraron al payaso. Lo dejaron salir.', pause: 0.35, comentario: true },
  { file: 'f17', text: 'Revisan la casa cuarto por cuarto, siempre juntos, con su perro Odín olfateando por delante. Hasta que…', pause: 0.1 },
  { file: 'o5', text: '«Chicos, se cortó la luz. ¿Quién fue?»', pause: 0.2, original: [925.2, 2.2] },
  { file: 'f18', text: 'A oscuras encuentran la oficina revuelta, la computadora movida… y la memoria ya no está.', pause: 0.25 },
  { file: 'f19', text: 'Por suerte, alguien le tomó foto a las coordenadas. Pero cuando quieren abrir una puerta, algo la está deteniendo del otro lado.', pause: 0.1 },
  { file: 'o6', text: '«¿Ustedes lo vieron? ¡Sí! Es un payaso. Cierra la puerta.»', pause: 0.25, original: [1071.0, 4.4] },
  { file: 'f20', text: 'Eran seis amigos y una caja vacía. Ahora son siete en la casa. ¿Tú la habrías abierto?', pause: 0.5, comentario: true },
];
