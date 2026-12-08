// Guion: resumen de "MEZCLAMOS TODAS LAS BEBIDAS DEL MUNDO" (2BIqw7Q-Z5c), escrito el 2026-12-07.
// Reto sin historia: tienda, dos botellas gigantes, rescate de la muñeca y persecución final. Ojo: like encima en 1:44 y 7:40.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'LA SÚPER BEBIDA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alejo y sus amigos quieren mezclar todas las bebidas del mundo en una sola. Primero van a la tienda por una de cada color.', pause: 0.2 },
  { file: 'f02', text: 'Refrescos, bebidas deportivas, energéticas en latas enormes…', pause: 0.1 },
  { file: 'oA', text: '«Miren lo que es esta lata. Está increíblemente increíble.»', pause: 0.2, original: [59.4, 4.3] },
  { file: 'oB', text: '«Parecen como aerosoles. Y miren, acá hay otra más. Esto parece como que fuera para un auto. Parece aceite.»', pause: 0.2, original: [69.3, 5.9] },
  { file: 'f03', text: 'Buscan bebidas de varios países, para ver de dónde vienen más likes, y hasta unas con muñecas en la tapa.', pause: 0.1 },
  { file: 'oC', text: '«Mini es una Barbie. —Pero se parece a Vale.»', pause: 0.2, original: [144.2, 3.2] },
  { file: 'f04', text: 'También llevan cafés, jugos en bolsa con bolitas de gelatina, y refrescos asiáticos de sabores que nunca habían visto.', pause: 0.1 },
  { file: 'f05', text: 'De regreso se dividen en dos equipos, cada uno con una botella gigante. Y la primera bebida ya se resiste.', pause: 0.1 },
  { file: 'oD', text: '«Peppa Pig. A ver, Peppa… No sale.»', pause: 0.2, original: [259.7, 3.7] },
  { file: 'f06', text: 'Van echando de todo, y las dos mezclas empiezan a verse muy distintas.', pause: 0.1 },
  { file: 'oE', text: '«La bebida de ustedes está teniendo color rosa, y la nuestra se está convirtiendo en color caca.»', pause: 0.2, original: [341.9, 4.9] },
  { file: 'f07', text: 'En medio hay accidentes… que no parecen tan accidentes.', pause: 0.1, comentario: true },
  { file: 'oG', text: '«¡No! ¡Para! ¡Me estás mojando todo!»', pause: 0.2, original: [431.1, 2.2] },
  { file: 'oH', text: '«¡Ah! Lo hiciste a propósito. Fue muy evidente.»', pause: 0.2, original: [441.5, 3.8] },
  { file: 'f08', text: 'Tampoco faltan las bebidas raras, como una de pepino.', pause: 0.1 },
  { file: 'oI', text: '«De pepino. Vamos a tener que ponerle muy poquito.»', pause: 0.2, original: [544.5, 3.0] },
  { file: 'oJ', text: '«Parece pepino, pero con otra cosa más. ¿Por qué hacen bebidas de pepino?»', pause: 0.2, original: [567.3, 5.2] },
  { file: 'f09', text: 'Para el final, un equipo echa dentro de su botella una de las muñecas de la tapa… y luego otra.', pause: 0.1 },
  { file: 'oK', text: '«La que va a cambiar todo va a ser Moana.»', pause: 0.2, original: [580.6, 2.4] },
  { file: 'oL', text: '«Y Mini también. —¡Nooo! Mini no, Mini se va a ahogar. No, hay que salvarla.»', pause: 0.2, original: [603.4, 5.0] },
  { file: 'f10', text: 'Así que hay que rescatarla de adentro de la botella.', pause: 0.1 },
  { file: 'oM', text: '«¡La agarré! ¡La agarré! ¡No! ¡No! ¡Es Moana!»', pause: 0.2, original: [632.6, 4.6] },
  { file: 'f11', text: 'Al final, cada equipo prueba la mezcla del otro.', pause: 0.1 },
  { file: 'oN', text: '«…cómo cambió el gusto. Empeoró.»', pause: 0.2, original: [676.6, 1.9] },
  { file: 'oO', text: '«No tiene gas, es como una gaseosa aguada.»', pause: 0.2, original: [688.1, 2.8] },
  { file: 'f12', text: 'Y la prueba termina en una persecución con las botellas gigantes por todo el jardín.', pause: 0.1 },
  { file: 'oP', text: '«Y eso fue todo, chicos. Agárrala, agárrala, agárrala.»', pause: 0.2, original: [720.3, 3.0] },
  { file: 'f13', text: 'Decenas de bebidas, dos mezclas, y ninguna salió rica. ¿Qué bebida le habrías echado tú?', pause: 0.5, comentario: true },
];
