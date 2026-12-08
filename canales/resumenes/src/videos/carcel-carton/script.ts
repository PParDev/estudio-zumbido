// Guion: resumen de "24 HORAS EN CÁRCEL DE CARTÓN" (rXHlHUfMGUA), escrito el 2026-12-05.
// Fuga de una cárcel de cartón. Sin anuncio al inicio; sin texto quemado importante (1:00 trae un botón de like).
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'FUGA DE CARTÓN';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Tres presos en una cárcel hecha toda de cartón: las paredes, las camas, hasta las rejas. Y una sola misión: escapar antes de que los atrapen.', pause: 0.3 },
  { file: 'f02', text: 'Revisan qué tienen en la celda: una radio, unas pesas que no pesan, un cepillo de dientes…', pause: 0.1 },
  { file: 'oA', text: '«Ey, pero también tengo un televisor.» «¿Qué? ¿Vos tenés televisor?» «Tengo inodoro también.»', pause: 0.2, original: [18.4, 4.6] },
  { file: 'f03', text: 'Enfrente está la oficina de policía, con carteles de se busca.', pause: 0.1 },
  { file: 'oB', text: '«Allá dice que se busca a alguien.» «Ah, soy yo.» «A mí también me buscan.»', pause: 0.2, original: [48.5, 3.8] },
  { file: 'f04', text: 'Necesitan una llave. Y en la pared de una celda hay un dibujo sospechoso.', pause: 0.1 },
  { file: 'oC', text: '«Es como un gato. Y no es un gato, es un gato preso. Como nosotros.» «Eso me dice muchas cosas.»', pause: 0.2, original: [82.0, 5.0] },
  { file: 'f05', text: 'Rompen la pared con un martillo y encuentran un pasillo con un ratón de cartón, maniquíes y basura.', pause: 0.1 },
  { file: 'f06', text: 'Desde afuera le pasan una herramienta a su compañera para que rompa su pared.', pause: 0.1 },
  { file: 'oD', text: '«¡Voy a romper la pared! ¡Correte!» … «¡Ay! ¡Se dobla!»', pause: 0.2, original: [151.3, 5.5] },
  { file: 'f07', text: 'A martillazos se juntan los tres. Por unas rendijas espían el comedor… y descubren que los policías los están vigilando.', pause: 0.1 },
  { file: 'f08', text: 'En el comedor hay comida de cartón y una idea: una guerra de comida. Hasta que alguien llama a emergencias.', pause: 0.1 },
  { file: 'oE', text: '«¡Hola! Sí, una emergencia.» «¿Qué emergencia?» «En el comedor, hay como disturbios.»', pause: 0.2, original: [243.7, 4.0] },
  { file: 'f09', text: 'Luego prueban la comida de la cárcel.', pause: 0.1 },
  { file: 'oF', text: '«Lo tenés que comer. Es lo único que hay acá en la cárcel.» «Prefiero quedarme con hambre.»', pause: 0.2, original: [300.6, 4.7] },
  { file: 'f10', text: 'En una cárcel de cartón, lo único de verdad era la comida. Y nadie se la quería comer.', pause: 0.3, comentario: true },
  { file: 'f11', text: 'En la cocina se ponen a hacer pizzas para dejárselas a los policías. Termina en guerra de harina.', pause: 0.1 },
  { file: 'oG', text: '«¿Pero de qué nos sirven hacer las pizzas si miren todo el desastre que hicimos?»', pause: 0.2, original: [346.7, 3.8] },
  { file: 'f12', text: 'Lo arreglan con donas decoradas, como si nada. Y la puerta de salida tiene un candado.', pause: 0.1 },
  { file: 'oH', text: '«Probá con una papa falsa.» «No.» «Probá con un ají.»', pause: 0.2, original: [416.3, 5.9] },
  { file: 'f13', text: 'La llave estaba escondida, y la puerta lleva a una bóveda llena de dinero… protegida por cuerdas de colores.', pause: 0.1 },
  { file: 'oI', text: '«¡Claro! ¡Es una bóveda!» «¡Millonarios!»', pause: 0.2, original: [446.0, 3.2] },
  { file: 'f14', text: 'Pero los policías ya encontraron el desastre de la cocina.', pause: 0.1 },
  { file: 'oJ', text: '«¿Dónde están? ¿Se habrán escapado?» «¡No lo sé! ¡Se pueden haber metido en la bóveda!»', pause: 0.2, original: [492.1, 4.0] },
  { file: 'f15', text: 'Ellos ya van por un pasillo galáctico con aliens y platillos voladores, y luego por una armería con un tanque y un lanzapapas.', pause: 0.1 },
  { file: 'oK', text: '«¡Otra papa!» … «¡Oh, rebotó! ¡Eso rebotó, casi me dio la cara!»', pause: 0.2, original: [608.5, 5.5] },
  { file: 'f16', text: 'Cruzan un piso electrificado tomados de la mano, y llegan a una selva con una reja y cuatro botones de colores.', pause: 0.1 },
  { file: 'oL', text: '«Según mis cálculos, es el azul.» «No, el rojo.» «No, el azul.» «El rojo.» «El amarillo.»', pause: 0.2, original: [741.5, 5.0] },
  { file: 'f17', text: 'Era el verde. La reja se abre, encuentran otra bóveda… y la única salida es la alcantarilla.', pause: 0.1 },
  { file: 'f18', text: 'La cruzan surfeando sobre unos cuadros, cubiertos de baba verde. Y cuando por fin salen…', pause: 0.1 },
  { file: 'oM', text: '«Esas son nuestras celdas. O sea que dimos la vuelta.» «Dimos una vuelta 360 y estamos en el mismo lugar.»', pause: 0.2, original: [882.4, 4.8] },
  { file: 'f19', text: 'Toda una fuga para regresar al punto de partida.', pause: 0.3, comentario: true },
  { file: 'f20', text: 'Intentan borrar las pruebas, pero los policías los encuentran limpiando el piso.', pause: 0.1 },
  { file: 'oN', text: '«¿Qué están haciendo ahí?» «Somos mantenimiento.» «Sí, sí, estamos limpiando.»', pause: 0.2, original: [913.4, 5.2] },
  { file: 'f21', text: 'No les creen. Rompen la pared y corren.', pause: 0.1 },
  { file: 'oO', text: '«¡Me fui! ¡Soy libre!»', pause: 0.2, original: [934.5, 3.0] },
  { file: 'f22', text: 'Salieron llenos de baba, pero salieron. ¿Tú habrías escapado por la alcantarilla?', pause: 0.5, comentario: true },
];
