// Guion: resumen de "NOS ESCONDEMOS DE LA MAESTRA" (m6c8eeLqE5M), escrito el 2026-12-05.
// Va entre "El payaso Six Seven" y "La hija de la muñeca" (aquí encuentran el punto L y las coordenadas de Lulú).
// El himno (2:20–3:32) y muchos diálogos traen subtítulos quemados: las tomas evitan esos segundos.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'LA PROFESORA NUEVA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'En la escuela de la creadora hay una profesora nueva. Y escondido en un taller está el plan para despertar a Lulú.', pause: 0.3 },
  { file: 'f02', text: 'Desde un balcón, Alejo y su grupo ven a los alumnos del Instituto del Horror. Para ver más de cerca, mandan un dron con cámara.', pause: 0.1 },
  { file: 'f03', text: 'Entonces llega la maestra maldita, furiosa por el desorden.', pause: 0.1 },
  { file: 'oA', text: '«¡Niños! ¿Qué es todo este desastre? ¡Vengan! ¡Vengan ahora!»', pause: 0.2, original: [56.7, 5.4] },
  { file: 'f04', text: 'Y anuncia algo que nadie esperaba: tendrán una profesora nueva. La payasa maldita.', pause: 0.1 },
  { file: 'oC', text: '«¡Hola, niños! Ya veo que todos ustedes son feos…»', pause: 0.2, original: [94.9, 5.6] },
  { file: 'f05', text: 'Se presenta como la maestra del terror, con una sola regla.', pause: 0.1 },
  { file: 'oD', text: '«Y cada uno de ustedes tiene que portarse mal.»', pause: 0.2, original: [112.5, 5.0] },
  { file: 'f06', text: 'La única escuela donde te castigan por portarte bien.', pause: 0.3, comentario: true },
  { file: 'f07', text: 'Los alumnos cantan el himno del instituto… hasta que la payasa ve el dron. Los descubren y tienen que correr.', pause: 0.2 },
  { file: 'f08', text: 'Cuando regresan, el salón está vacío. Hay cabezas con la boca cortada, muñecas quemadas y algo que no debería haber en una escuela.', pause: 0.1 },
  { file: 'oF', text: '«Hay jaulas. O sea, ¿qué hace una jaula en un colegio?»', pause: 0.2, original: [355.2, 4.0] },
  { file: 'f09', text: 'En el salón de la payasa hay un mapa de la ciudad con un punto marcado con una L. Y unas cartas de adivinación: la creadora, la muñeca, el hacker, Six Seven, el payaso… y una que no conocen.', pause: 0.1 },
  { file: 'oH', text: '«¿Y esa?» «La sucesora.»', pause: 0.2, original: [518.5, 4.5] },
  { file: 'f10', text: 'Pero la payasa regresa, y antes de irse cierra la puerta con ellos adentro.', pause: 0.1 },
  { file: 'oI', text: '«Cerraré la puerta para que nadie entre… o que nadie salga.»', pause: 0.2, original: [597.7, 6.0] },
  { file: 'f11', text: 'La puerta tiene un candado de cuatro números. Y en la pared hay un letrero, cuatro máscaras de colores y un espejo.', pause: 0.1 },
  { file: 'oJ', text: '«Solo sale quien sabe mirar.»', pause: 0.2, original: [670.4, 3.4] },
  { file: 'f12', text: 'Los números están en las máscaras… pero al revés.', pause: 0.1 },
  { file: 'oK', text: '«Esto es un 6 al revés.» «No, el espejo. El espejo.» «Claro, porque está al revés.»', pause: 0.2, original: [704.6, 5.2] },
  { file: 'f13', text: 'Seis, siete, cero, siete. Y la puerta se abre.', pause: 0.3 },
  { file: 'f14', text: 'En otro salón, la maestra no está nada contenta con la nueva.', pause: 0.1 },
  { file: 'oL', text: '«Esa payasa piensa que me quitará mi lugar. ¡No! ¡No lo hará!»', pause: 0.2, original: [762.2, 5.8] },
  { file: 'f15', text: 'Y entonces los huele.', pause: 0.1 },
  { file: 'oN', text: '«¡Huelo algo! ¡Las ratas! ¡Otra vez! ¡Las ratas!»', pause: 0.2, original: [781.2, 6.0] },
  { file: 'f16', text: 'Se esconden en la oficina de la creadora: cámaras de seguridad, un pizarrón con todos los monstruos… y alguien que entra a buscar algo con prisa.', pause: 0.1 },
  { file: 'oO', text: '«Yo soy mejor que esa vieja.»', pause: 0.2, original: [908.9, 5.2] },
  { file: 'f17', text: 'Se llevan un libro y se van. Y en un cuarto lleno de muñecas, el grupo encuentra el cuaderno de diseños de la creadora.', pause: 0.1 },
  { file: 'oP', text: '«Miren, tienen los rasgos de la muñeca maldita. Y mira lo que dice: no se queman.»', pause: 0.2, original: [1004.8, 5.3] },
  { file: 'f18', text: 'Una muñeca que no se quema y con un brazo robótico. La creadora ya no está jugando.', pause: 0.3, comentario: true },
  { file: 'f19', text: 'En el taller donde la fabricaron encuentran su carta de aceptación.', pause: 0.1 },
  { file: 'oQ', text: '«Lulú, nueva alumna. Y dice fecha, hora y destino: 6 y 7 pm, punto L.»', pause: 0.2, original: [1112.0, 6.0] },
  { file: 'f20', text: 'El punto L es el del mapa. Y junto a las coordenadas hay una orden.', pause: 0.1 },
  { file: 'oR', text: '«Orden: no despertar antes del ritual.»', pause: 0.2, original: [1144.8, 3.3] },
  { file: 'f21', text: 'Pero los descubren otra vez.', pause: 0.1 },
  { file: 'oS', text: '«¡No, se escaparán! ¡Atrápalos!»', pause: 0.2, original: [1155.2, 2.8] },
  { file: 'f22', text: 'Escapan con las coordenadas en la mano. ¿Tú irías a buscar a Lulú antes del ritual?', pause: 0.5, comentario: true },
];
