// Guion: resumen de "24 HORAS VIVIENDO DE UN COLOR" (-Pxszx9ndU8), escrito el 2026-12-06.
// Reto sin historia: se cuenta por lugares (juguetería, camioneta, maquinitas, máquina de botanas). Ojo: botón de like encima en 0:40–0:44 y 5:48–5:52; menú en 9:08.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'TODO DE UN SOLO COLOR';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alejo y sus amigos pasan un día entero en el que cada uno solo puede comprar cosas de su color.', pause: 0.2 },
  { file: 'oA', text: '«En estas 24 horas yo voy a comprar todo azul. —Yo rosa. —Yo amarillo. —Y yo rojo.»', pause: 0.2, original: [0.0, 4.4] },
  { file: 'f02', text: 'Empiezan en una juguetería gigante, y la regla se vuelve discusión en cada pasillo. Valen encuentra un auto rosa… casi todo rosa.', pause: 0.1 },
  { file: 'oB', text: '«Pero lamento decirte que tiene celeste. —No, no, no, pero predomina el rosa.»', pause: 0.2, original: [50.3, 4.3] },
  { file: 'f03', text: 'Todo lo que compren lo van a regalar a quien le dé like al video, así que nadie quiere soltar nada.', pause: 0.1 },
  { file: 'f04', text: 'Con los peluches de monstruos de bolsillo, Alejo pone una prueba: si su amigo no sabe los nombres, le tiene que comprar algo azul.', pause: 0.1 },
  { file: 'f05', text: 'Luego Alejo encuentra un juguete azul a control remoto… pero el control es de otro color.', pause: 0.1 },
  { file: 'oC', text: '«Y el control es rojo. No hay nada ahí. No hay control. O sea, lo puedo controlar yo. —No, no. Es mío. Chao.»', pause: 0.2, original: [150.0, 5.8] },
  { file: 'f06', text: 'En el pasillo de los bloques hay unos binoculares amarillos que hacen que todo se vea en cuadritos.', pause: 0.1 },
  { file: 'oD', text: '«Se ve todo pixelado. Es como el binocular que usa Steve. A ver, mírenme a mí. —Te ves toda cuadriculada.»', pause: 0.2, original: [164.5, 5.8] },
  { file: 'f07', text: 'Y aparece un dragón de juguete que dispara cosas rosas.', pause: 0.1 },
  { file: 'oE', text: '«Pero no se lo muestres a Valen porque dispara cosas rosas. —Estoy acá. —No, ¿qué dijiste?»', pause: 0.2, original: [199.5, 3.9] },
  { file: 'f08', text: 'De un equipo de héroes de colores solo quedan el azul y el rojo: justo para dos de ellos.', pause: 0.1 },
  { file: 'f09', text: 'De tres hermanas superheroínas de caricatura solo hay dos. La azul no aparece en ninguna versión.', pause: 0.1 },
  { file: 'oF', text: '«Para mí que Burbuja se fue de vacaciones.»', pause: 0.2, original: [379.0, 1.9] },
  { file: 'f10', text: 'Para llevarse una caja de princesas, Valen tiene que decir rápido el nombre de cada una. Y se equivoca.', pause: 0.1 },
  { file: 'oG', text: '«Y esta es Aurora. —Bueno, como te equivocaste, no te lo podés llevar.»', pause: 0.2, original: [466.2, 4.4] },
  { file: 'f11', text: 'Un monstruo rojo de peluche que habla les da un poco de miedo.', pause: 0.1 },
  { file: 'oH', text: '«Es un poco tétrico igual. Imaginate que a la noche estás durmiendo y se te aparece de la nada así…»', pause: 0.2, original: [480.1, 5.6] },
  { file: 'f12', text: 'Con las cajas sorpresa la discusión cambia: según quién la mire, la misma caja es de un color o de otro.', pause: 0.1, comentario: true },
  { file: 'oI', text: '«Lo veo como rojo. —Yo también lo veo rojo.»', pause: 0.2, original: [525.6, 2.4] },
  { file: 'f13', text: 'En la cafetería no hay bebidas rojas, pero se les ocurre mezclar la naranja con la rosa.', pause: 0.1 },
  { file: 'oJ', text: '«¿Ves? Se va haciendo como más rojo. —Sí, literal que sí. —Uy, amigo, te salvé.»', pause: 0.2, original: [579.5, 3.9] },
  { file: 'f14', text: 'Ya en la camioneta abren todo: una muñeca con vestido, arena de bloques y una cabra muy rara.', pause: 0.1 },
  { file: 'oK', text: '«Es como que cae la leche de la cabra. Es para que la ordeñes.»', pause: 0.2, original: [639.0, 3.5] },
  { file: 'f15', text: 'También una cabeza de gato con ojos hipnóticos, y libros miniatura que de verdad traen texto adentro.', pause: 0.1 },
  { file: 'f16', text: 'Lo que compraron sin ser de su color, fingiendo demencia, también se suma a los regalos.', pause: 0.1 },
  { file: 'f17', text: 'Después van a las maquinitas de garra, a ver quién saca más peluches de su color. Y otra vez, discuten por los colores.', pause: 0.1 },
  { file: 'oL', text: '«Son azules, son verde agua. —No, son azules, mirá.»', pause: 0.2, original: [689.8, 3.8] },
  { file: 'f18', text: 'En otra máquina hay hongos rojos y una princesa rosa, y la princesa no se escapa.', pause: 0.1 },
  { file: 'oM', text: '«Eso. ¡Sí! ¡No! La princesa es mía.»', pause: 0.2, original: [777.0, 4.4] },
  { file: 'f19', text: 'En la última sacan a una eriza rosa, y tienen que ir por su novio azul.', pause: 0.1 },
  { file: 'oN', text: '«Ahora Amy y Sonic pueden estar finalmente juntos.»', pause: 0.2, original: [887.9, 3.3] },
  { file: 'f20', text: 'Y para cerrar, una máquina de botanas donde no hay nada azul… salvo los empaques.', pause: 0.1 },
  { file: 'oO', text: '«La Oreo no es azul, el paquete es azul. —Sí, pero me la puedo comer igual.»', pause: 0.2, original: [897.8, 3.4] },
  { file: 'f21', text: 'Al final todos se llevaron algo de su color, aunque varias cosas fueran de colores muy discutibles. ¿Tú qué color habrías escogido?', pause: 0.5, comentario: true },
];
