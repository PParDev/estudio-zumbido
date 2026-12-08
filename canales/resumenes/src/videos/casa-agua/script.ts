// Guion: resumen de "24 HORAS EN CASA SOBRE EL AGUA" (7INq5OU7Oko), escrito el 2026-12-06.
// Reto sin historia: se cuenta como recorrido. Ojo: subtítulos quemados en 2:04–3:08 y 9:44; no usar esas tomas.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'UNA CASA EN MEDIO DEL MAR';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alejo y sus amigos van a pasar veinticuatro horas en una casa que flota en medio del mar. Tiene una vista increíble… y una sola recámara.', pause: 0.3 },
  { file: 'f02', text: 'La regadera no tiene ni una pared, y el baño está escondido detrás de unos espejos.', pause: 0.1 },
  { file: 'oA', text: '«Es todo transparente. Y acá hay un agujero. O sea, ¿ese es el baño?»', pause: 0.2, original: [28.6, 3.0] },
  { file: 'f03', text: 'El inodoro es de los que tienen botones. Y alguien tiene que probarlos.', pause: 0.1 },
  { file: 'oB', text: '«¡Ah, pará! ¡Me mojo todo!» «Se ve que limpia bien este inodoro.»', pause: 0.2, original: [55.8, 4.4] },
  { file: 'f04', text: 'Arriba, la casa parece platillo volador: una terraza gigante, paneles solares y una antena muy sospechosa.', pause: 0.1 },
  { file: 'oC', text: '«Miren esto: hay una antena para comunicarse con los aliens.»', pause: 0.2, original: [78.8, 3.2] },
  { file: 'f05', text: 'Primero se meten juntos a una pelota gigante de hámster sobre el agua. Caminar todos para el mismo lado es casi imposible.', pause: 0.1 },
  { file: 'f06', text: 'Luego vuelan papalotes desde la cubierta, hasta que dos se enredan.', pause: 0.1 },
  { file: 'oD', text: '«¡Salí de ahí! ¡La tuya se le engancha a la mía!» «¡No! ¡Se fue!»', pause: 0.2, original: [213.0, 4.5] },
  { file: 'f07', text: 'En la sala juegan a soplar cartas, y al que pierde le toca la prueba de electricidad.', pause: 0.1 },
  { file: 'oE', text: '«Esto da la electricidad a través de esas cosas que son metálicas.» «No, no, tengo mucho miedo, en serio.»', pause: 0.2, original: [282.4, 4.1] },
  { file: 'f08', text: 'Ya de noche, juegan a las escondidas a oscuras, por toda la casa.', pause: 0.1 },
  { file: 'oF', text: '«Tenés que contar hasta mil.» «Hasta mil no, voy a contar hasta cien.»', pause: 0.2, original: [304.0, 2.8] },
  { file: 'f09', text: 'Y como solo hay una recámara, cada quien se arma su cama donde puede. Uno se lleva media casa a la terraza.', pause: 0.1 },
  { file: 'oG', text: '«Lo traemos, la tele. Necesito la heladera. Aparte puedo ver las estrellas.» «Que no hay ninguna estrella.»', pause: 0.2, original: [413.0, 5.7] },
  { file: 'f10', text: 'Otro duerme afuera, con un regalo de sus amigos.', pause: 0.1 },
  { file: 'oH', text: '«Yo le traje un regalo a Kevin, por si en algún momento de la noche se llega a caer al agua.»', pause: 0.2, original: [425.1, 3.7] },
  { file: 'f11', text: 'Y Alejo se va al lugar más alto de todos.', pause: 0.1 },
  { file: 'oI', text: '«Y ahora voy al mejor lugar de todos. Nos vemos.»', pause: 0.2, original: [441.7, 3.3] },
  { file: 'f12', text: 'Dormir en la azotea de una casa en el mar. Ni los hoteles caros te ofrecen eso.', pause: 0.3, comentario: true },
  { file: 'f13', text: 'En la mañana hay búsqueda de muñequitos escondidos por toda la casa, y el que no encuentra ninguno paga con un castigo.', pause: 0.1 },
  { file: 'oJ', text: '«El castigo va a ser saltar desde acá. Al agua.»', pause: 0.2, original: [567.2, 3.7] },
  { file: 'f14', text: 'Son unos ocho o nueve metros. Y otro sube la apuesta.', pause: 0.1 },
  { file: 'oK', text: '«Ok, pero yo no me voy a tirar de acá. Me voy a tirar del techo.»', pause: 0.2, original: [598.5, 2.8] },
  { file: 'f15', text: 'Hasta la que decía que no se anima… o casi.', pause: 0.1 },
  { file: 'oL', text: '«Bueno, ok, ahí voy.» «¡Dale!» «¡No, se la creyeron! ¡Mentira!»', pause: 0.2, original: [623.2, 4.9] },
  { file: 'f16', text: 'Luego prueban botanas de otro país, y algunas no pasan la prueba.', pause: 0.1 },
  { file: 'oM', text: '«No. Huele como a pescado. Las peores papas del planeta.»', pause: 0.2, original: [687.3, 3.1] },
  { file: 'f17', text: 'Papas que huelen a pescado: el castigo que nadie pidió.', pause: 0.3, comentario: true },
  { file: 'f18', text: 'Para cerrar, juntan todos los inflables con cinta y arman una balsa gigante, con unicornio de mascota.', pause: 0.1 },
  { file: 'oO', text: '«¡Funciona! ¡Funciona bastante bien nuestro barco!»', pause: 0.2, original: [818.8, 2.8] },
  { file: 'f19', text: 'Y al final todos intentan tumbarse unos a otros al agua.', pause: 0.1 },
  { file: 'oP', text: '«¡La triunfadora! ¡Soy yo!»', pause: 0.2, original: [839.8, 3.5] },
  { file: 'f20', text: 'Una casa en medio del mar, y lo más comentado fue el inodoro con botones. ¿Tú en dónde habrías dormido?', pause: 0.5, comentario: true },
];
