// Guion de prueba (2026-12-09): "Perlita, la chica del centro comercial" contado con más personalidad del narrador,
// a pedido del usuario después de comparar con un canal de resúmenes de series. Mismas reglas de Bob (gancho sin
// final, dato a la mitad, 3–5 comentarios, cero audio original, sin jerga), pero:
// - humor dentro de la narración (burlas al paso, bromas sobre la propia caricatura), no solo en los comentarios;
// - frases encadenadas ("entonces", "claro que", "eso sí") para que se cuente como historia y no como lista;
// - reacciones del narrador en primera persona.
// Mismas frases (ids) y tomas que ../perlita: cada frase cuenta lo mismo que su toma.
//
// Fuentes: las de ../perlita/script.ts (Encyclopedia SpongeBobia, "Mall Girl Pearl"; Wikipedia, "Sperm whale": el
// cachalote tiene el cerebro más grande de todos los animales).
// Cada objeto va en una sola línea sin llaves internas ni apóstrofos: el script de voz lo lee con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

export const TITULO = 'PERLITA EN EL CENTRO COMERCIAL';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Perlita por fin consigue trabajo en el centro comercial… en la única tienda donde nadie de su edad quiere que lo vean.', pause: 0.3 },
  { file: 'f02', text: 'Todo empieza porque todas sus amigas ya trabajan ahí, y Perlita no piensa quedarse atrás.', pause: 0.2 },
  { file: 'f15', text: 'Una vende salchichas en un palito, otra atiende una tienda tan oscura que no sé cómo encuentran la caja, y otra vende pulseras.', pause: 0.2 },
  { file: 'f03', text: 'Don Cangrejo oye que su hija quiere algo, da por hecho que es dinero… y se traga la cartera completa.', pause: 0.3, comentario: true },
  { file: 'f04', text: 'Pero cuando entiende que ella va a ganar su propio dinero, brinca de felicidad por toda la casa.', pause: 0.2 },
  { file: 'f05', text: 'Entonces Perlita va tienda por tienda, y en todas la rechazan… hasta que una señora mayor le dice que sí.', pause: 0.2 },
  { file: 'f06', text: 'Eso sí: el local está en la parte más fea del centro comercial, y es una tienda para abuelitas.', pause: 0.2 },
  { file: 'f16', text: 'Y venden un perfume que huele horrible. Ese es el nivel.', pause: 0.3, comentario: true },
  { file: 'f07', text: 'Dato: Perlita es un cachalote, y los cachalotes tienen el cerebro más grande de todos los animales del planeta.', pause: 0.3, comentario: true },
  { file: 'f08', text: 'Claro que sus amigas la descubren, se burlan sin piedad… y Perlita llora como solo ella sabe llorar.', pause: 0.2 },
  { file: 'f17', text: 'Entonces la señora le enseña su álbum de fotos: cuando iba a la escuela, a ella también le decían la aburrida.', pause: 0.2 },
  { file: 'f09', text: 'Y le enseña a ser abuelita de verdad: tejer, hornear y correr en scooter.', pause: 0.2 },
  { file: 'f10', text: 'Y lo más raro de todo… es que Perlita se la pasa increíble.', pause: 0.2 },
  { file: 'f11', text: 'Cuando las amigas regresan a burlarse otra vez, la señora las amarra con su tejido en segundos.', pause: 0.2 },
  { file: 'f18', text: 'Ellas la atacan con salchichas en palito, pero la abuelita es más rápida. Nunca subestimes a alguien que teje todo el día.', pause: 0.3 },
  { file: 'f12', text: 'Abuelita uno. Adolescentes cero.', pause: 0.3, comentario: true },
  { file: 'f13', text: 'Al final las amigas se disculpan, y Perlita aprende que ser joven también tiene lo suyo.', pause: 0.3 },
  { file: 'f14', text: '¿Tú trabajarías en una tienda para abuelitas?', pause: 0.8, comentario: true },
];
