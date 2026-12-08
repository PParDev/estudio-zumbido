// Guion: resumen de "24 HORAS EN COLEGIO DE CARTÓN" (8joi2x4nTHA), escrito el 2026-12-06.
// Escape por cuartos. Ojo: botón de "me gusta" sobrepuesto en 2:20–2:28; recuadro de cámara en 1:28, 7:04, 9:28 y 15:24.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'LA ESCUELA DE CARTÓN';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Suena el timbre en una escuela hecha toda de cartón, y los alumnos siguen jugando afuera. Creen que la profe todavía no llega.', pause: 0.3 },
  { file: 'oA', text: '«¡Entremos, pero en silencio! ¡Que no se entere!» «¿Que no me entere de qué?»', pause: 0.2, original: [9.8, 4.2] },
  { file: 'f02', text: 'Sí llegó. Y los mete al salón… directo a un examen sorpresa.', pause: 0.1 },
  { file: 'oC', text: '«Tome, explore el examen.» «Pero nadie estudió, profesora.»', pause: 0.2, original: [73.3, 3.4] },
  { file: 'f03', text: 'Mientras la profe cuenta un cuento, ellos buscan la salida: desarman el salón, le pintan la cara y rompen la pared hasta dar con un túnel.', pause: 0.1 },
  { file: 'f04', text: 'Adentro hay un ventilador que no los deja pasar y tres palancas de colores. Prueban la amarilla, luego la roja…', pause: 0.1 },
  { file: 'oE', text: '«La roja: basura. ¿Qué es esto? Un pañal.»', pause: 0.2, original: [183.6, 5.1] },
  { file: 'f05', text: 'Con la azul sale humo, el ventilador se detiene… y una puerta empieza a bajar.', pause: 0.1 },
  { file: 'oF', text: '«¡Se está cerrando esa puerta! ¡Nos va a aplastar! ¡Rápido!»', pause: 0.2, original: [199.9, 3.8] },
  { file: 'f06', text: 'Así llegan al laboratorio de la profe, donde toca hacer experimentos. El primero: un volcán.', pause: 0.1 },
  { file: 'oH', text: '«Sí, mirá: cuanto más le tiro, más hace. Hay como una lluvia.»', pause: 0.2, original: [267.4, 3.2] },
  { file: 'f07', text: 'Luego un slime de colores y un concurso de figuras con arena. Una de ellas no aguanta.', pause: 0.1 },
  { file: 'oI', text: '«¡No, que no se rompa, que no se rompa! ¡No! ¡Se derritió!»', pause: 0.2, original: [350.1, 2.9] },
  { file: 'f08', text: 'Para salir del laboratorio hay que poner una mano en un lector. Ninguna funciona… hasta que se acuerdan de lo que había en el cuarto.', pause: 0.1 },
  { file: 'oJ', text: '«¡El esqueleto!» «Tampoco.» «No, no es ese esqueleto.» «¡El esqueleto de cartón!»', pause: 0.2, original: [386.5, 5.4] },
  { file: 'f09', text: 'Cruzan un pasillo lleno de picos y levantan una reja a mano. Esta escuela tiene más trampas que tareas.', pause: 0.3, comentario: true },
  { file: 'f10', text: 'Detrás de la oficina del director hay un cuarto lleno de dulces: fuente de chocolate, palomitas y helados. Y alguien intenta ganarse a la profe.', pause: 0.1 },
  { file: 'oK', text: '«¡Profe! Como usted es la mejor profesora del mundo, le traje un helado riquísimo y carísimo.»', pause: 0.2, original: [557.5, 5.8] },
  { file: 'f11', text: 'Si eso no cuenta como estudiar para el examen, no sé qué cuenta.', pause: 0.3, comentario: true },
  { file: 'f12', text: 'Después viene un cuarto rojo, lleno de cables, con un botón que dice «no tocar».', pause: 0.1 },
  { file: 'oL', text: '«Chicos, ¿y si es una bomba?» «No, ¿qué hace una bomba?» «Para mí hay que apretar el botón que dice no tocar.»', pause: 0.2, original: [614.9, 5.3] },
  { file: 'f13', text: 'Lo aprietan, claro. Y empieza una cuenta regresiva que solo se detiene cortando el cable correcto.', pause: 0.1 },
  { file: 'oM', text: '«¡El rojo! ¡Dale!» «¡Uno!» «¡Desactivada!»', pause: 0.2, original: [652.8, 4.4] },
  { file: 'f14', text: 'Más adelante encuentran los vehículos de cartón de la escuela.', pause: 0.1 },
  { file: 'oN', text: '«Dice maestra, y vos sos Kevin. Así que la moto me la quedo yo.»', pause: 0.2, original: [664.1, 4.0] },
  { file: 'f15', text: 'Y usan el auto para tumbar una pared.', pause: 0.1 },
  { file: 'oO', text: '«Empujen fuerte. Va, acelera con todo. ¡Adiós!»', pause: 0.2, original: [691.7, 2.8] },
  { file: 'f16', text: 'Llegan a un gimnasio y a una alberca de pelotas, donde la profe esconde una pelota especial. Uno de ellos hace trampa… y le sale caro.', pause: 0.1 },
  { file: 'oQ', text: '«Le quiso hacer trampa. Y como hizo trampa, vamos a utilizarlo como tronco para romper la puerta.»', pause: 0.2, original: [813.0, 5.8] },
  { file: 'f17', text: 'Al final regresan a la entrada, y la profe esconde un trofeo de estrella. El que lo encuentre gana su libertad.', pause: 0.1 },
  { file: 'f18', text: 'Aparece detrás del cuadro del perrito. Pero la profe todavía no termina.', pause: 0.1 },
  { file: 'oS', text: '«Pero, esperen, alumnos. Falta todavía el examen.»', pause: 0.2, original: [957.2, 2.1] },
  { file: 'oT', text: '«¡Somos libres! ¡Libres! ¡Corran!»', pause: 0.2, original: [964.5, 2.9] },
  { file: 'f19', text: 'Una escuela entera de cartón, y lo que más miedo da sigue siendo el examen. ¿Tú lo habrías hecho o también habrías escapado?', pause: 0.5, comentario: true },
];
