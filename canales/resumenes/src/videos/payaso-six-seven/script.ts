// Guion: resumen de "EL PAYASO SIX SEVEN" (HsXybAF3cgQ), escrito el 2026-12-05.
// Sigue a "Compré un payaso en la deep web" (payaso-mas-audio): no repite lo que ya se contó ahí.
// Se omite la canción del inicio (0:00–2:28) como audio original: solo se usan sus imágenes sin sonido.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'EL HIJO DEL PAYASO';

export const LINES: Linea[] = [
  { file: 'f01', text: 'El payaso que salió de la caja ya tiene a dónde ir todos los días: a la escuela. Y no a cualquier escuela.', pause: 0.3 },
  { file: 'f02', text: 'Siguiendo una pista del hacker, Alejo y sus amigos llegan a un edificio viejo y espían una clase muy rara: Six Seven cantando frente a la maestra maldita.', pause: 0.1 },
  { file: 'f03', text: 'Hasta que ella corta la canción. Algo le huele mal.', pause: 0.1 },
  { file: 'oB', text: '«¿Qué pasó? ¿Oliste eso? ¡Huelo a ratas! ¡A ratas!»', pause: 0.2, original: [168.4, 5.2] },
  { file: 'f04', text: 'Todos salen a buscar. En cuanto el salón se vacía, el grupo se mete.', pause: 0.1 },
  { file: 'oC', text: '«Pero… ¿esta es la escuela de la maestra maldita? Al parecer, sí.»', pause: 0.2, original: [229.6, 3.8] },
  { file: 'f05', text: 'Hay símbolos de la creadora por todas partes. Y en el pizarrón, una cuenta que ya conocen.', pause: 0.1 },
  { file: 'oD', text: '«Treinta más treinta más siete: 67. O sea, Six Seven.»', pause: 0.2, original: [255.0, 4.4] },
  { file: 'f06', text: 'Luego revisan los papeles del escritorio.', pause: 0.1 },
  { file: 'oE', text: '«Acá hay una lista con todos los alumnos de la clase, y el primero es Six Seven.»', pause: 0.2, original: [273.0, 4.4] },
  { file: 'f07', text: 'O sea, el payaso que les llegó en una caja ahora es alumno. Y por lo que canta, odia ir a clases.', pause: 0.3, comentario: true },
  { file: 'f08', text: 'En el pasillo hay un cartel: persigan a las ratas. Y las ratas… son ellos. La maestra vuelve a pasar muy cerca.', pause: 0.1 },
  { file: 'oG', text: '«¿Huelen eso? ¡Huelo a rata!»', pause: 0.2, original: [413.5, 3.5] },
  { file: 'f09', text: 'Huyen escaleras abajo hasta un salón con marionetas. Ahí aparecen unas almas perdidas que caminan agachadas…', pause: 0.1 },
  { file: 'oH', text: '«Están oliendo. Creo que no ven, solo huelen.»', pause: 0.2, original: [506.6, 4.6] },
  { file: 'f10', text: 'Se quedan quietos hasta que se van. Y en la escalera principal ven a tres juntos: la maestra, Six Seven… y el payaso de pelo rojo.', pause: 0.1 },
  { file: 'f11', text: 'La maestra se queja de que el niño se porta terrible. Y entonces Six Seven corre a abrazar al payaso.', pause: 0.1 },
  { file: 'oJ', text: '«¡Papá! ¿Dónde está mi niño?»', pause: 0.2, original: [583.4, 2.8] },
  { file: 'f12', text: 'Sí: el payaso tiene un hijo. Y lo inscribió en la escuela de la maestra maldita.', pause: 0.25, comentario: true },
  { file: 'f13', text: 'Pero el niño los delata.', pause: 0.1 },
  { file: 'oK', text: '«¡Tus amigos! ¡Alejo! ¡Están aquí! ¡Están por aquí! ¡En mi escuela!»', pause: 0.2, original: [612.7, 5.6] },
  { file: 'f14', text: 'Escapan otra vez y se meten a un taller. Sobre la mesa hay una ficha con el nombre de Six Seven.', pause: 0.1 },
  { file: 'oM', text: '«Acá dice: 6-7. Objeto: caja de madera. Herramienta: martillo. Resultado: completado.»', pause: 0.2, original: [711.6, 5.9] },
  { file: 'f15', text: 'Es la caja que les llegó a la casa. Completado… porque ellos mismos la abrieron. Y el maestro de ese taller es el muñeco maldito.', pause: 0.2 },
  { file: 'f16', text: 'Agarran herramientas para defenderse. Y llega un grupo de almas con los ojos vendados, repitiendo lo mismo.', pause: 0.1 },
  { file: 'oN', text: '«¡Larga vida a la creadora! ¡Larga vida a la creadora!»', pause: 0.2, original: [806.9, 5.0] },
  { file: 'f17', text: 'Cuando se van, encuentran un archivo con una foto rara.', pause: 0.1 },
  { file: 'oO', text: '«Dice proyecto Lulú. Lulú. Registro uno, en preparación.»', pause: 0.2, original: [837.2, 5.2] },
  { file: 'f18', text: 'Lulú es una muñeca de porcelana: la hija del muñeco y la muñeca. De la madre saca la belleza, y del padre, la mirada. Se llevan la carpeta completa.', pause: 0.25 },
  { file: 'f19', text: 'Más adelante dan con un cuarto lleno de cabezas de muñeco. Y desde ahí oyen a la maestra amenazar al payaso: la creadora va a expulsar a su hijo.', pause: 0.1 },
  { file: 'oQ', text: '«¡La Creadora, mi querida amiga, tiene mejores planes para los reyes del terror!»', pause: 0.2, original: [1083.7, 5.4] },
  { file: 'f20', text: 'Ella se va furiosa. Y el payaso los encuentra.', pause: 0.1 },
  { file: 'oR', text: '«Nadie me dice de quién alejarme luego de que ustedes me traicionaron. ¡Nunca te traicionamos!»', pause: 0.2, original: [1118.1, 5.5] },
  { file: 'f21', text: 'Ellos le reclaman: ¿ahora resulta que tiene un hijo?', pause: 0.1 },
  { file: 'oS', text: '«Primero que nada, no es el payaso este nuevo. Es mi hijo querido, Six Seven.»', pause: 0.2, original: [1155.5, 5.2] },
  { file: 'f22', text: 'Pero cuando ve la carpeta de Lulú, le cambia la cara. Se hace el amable, la pide… y cuando le dicen que no, llama a todos.', pause: 0.1 },
  { file: 'oU', text: '«¡Apaguen las luces! ¡Las luces, las luces!»', pause: 0.2, original: [1221.8, 2.8] },
  { file: 'f23', text: 'Se esconden a oscuras y atrancan la puerta con sillas, mientras la maestra los busca.', pause: 0.3 },
  { file: 'f24', text: 'Un payaso con hijo, una maestra que huele ratas y una muñeca en preparación. ¿Para qué crees que la creadora quiere a Lulú?', pause: 0.5, comentario: true },
];
