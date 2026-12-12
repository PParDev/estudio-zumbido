// Guion: resumen de "COMPRÉ MUCHAS CAJAS MISTERIOSAS EN INTERNET" (CtrDH8dirU8), escrito el 2026-12-10.
// Prueba de productos; se omiten los pedidos de like (0:30–0:50, 1:40–1:55, 2:58, 5:09–5:20, 6:51). Cada objeto en una sola línea.
import type { Linea } from '../../shared/guion';

export const TITULO = 'COMPRÉ MUCHAS COSAS RARAS EN INTERNET';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Compraron un montón de cosas raras por internet, y hoy las prueban todas. Primero, un globo gigante para meterse adentro.', pause: 0.2 },
  { file: 'oA', text: '«Es como si estuviera adentro de un huevo de dinosaurio.»', pause: 0.2, original: [16.32, 2.96] },
  { file: 'f02', text: 'Luego, una pistola gigante de burbujas, y un auto que anda por tierra y por agua… o eso dice la caja.', pause: 0.1 },
  { file: 'oB', text: '«¡Se trabó! ¡Quedó loco!»', pause: 0.2, original: [83.22, 2.24] },
  { file: 'f03', text: 'Después echan carreras con soldaditos de paracaídas, a ver cuál llega primero al suelo.', pause: 0.1 },
  { file: 'oC', text: '«Me ganó el último momento el tuyo. Perdí.»', pause: 0.2, original: [143.24, 3.44] },
  { file: 'f04', text: 'El helicóptero dron sí vuela. El problema es que vuelve cuando él quiere.', pause: 0.1 },
  { file: 'oD', text: '«No sé por qué se va solo.»', pause: 0.2, original: [163.08, 1.75] },
  { file: 'f05', text: 'Luego llega un trenzador de cabello, y la voluntaria ya tiene sus dudas.', pause: 0.1 },
  { file: 'oE', text: '«Tengo miedo, por favor no me dejes pelada.»', pause: 0.2, original: [199.48, 2.64] },
  { file: 'oF', text: '«Me está tirando. A ver. ¡No sale! ¡Sácamelo!»', pause: 0.2, original: [207.78, 4.45] },
  { file: 'g01', text: 'Por esto hay que leer las reseñas antes de comprar.', pause: 0.2, comentario: true },
  { file: 'f06', text: 'Prueban un juego de pegarle a botones al ritmo de la música…', pause: 0.1 },
  { file: 'oG', text: '«No le pegaste ninguna.»', pause: 0.2, original: [235.04, 1.76] },
  { file: 'f07', text: 'Y una plancha helada que convierte el yogur en rollitos de helado.', pause: 0.1 },
  { file: 'oH', text: '«De verdad se hizo helado.»', pause: 0.2, original: [264.92, 1.42] },
  { file: 'f08', text: 'Con un medidor de fuerza descubren quién aprieta más, y con una mini impresora hacen dibujitos.', pause: 0.1 },
  { file: 'f09', text: 'Siguen trompos Beyblade y un boliche miniatura con lanzador.', pause: 0.1 },
  { file: 'f10', text: 'Y entre tantas cajas, aparece algo que nadie pidió.', pause: 0.1 },
  { file: 'oN', text: '«Una caca a control remoto.»', pause: 0.2, original: [398.84, 2.42] },
  { file: 'f11', text: 'Hay juegos de puntería, superhéroes que vuelan, y uno de meter pelotas en los pantalones del otro.', pause: 0.1 },
  { file: 'f12', text: 'También un globo que tarde o temprano explota, y un cuatro en línea.', pause: 0.1 },
  { file: 'f13', text: 'Prueban un cortador de sandía que promete rebanadas perfectas. Y sí funciona, pero con mucha fuerza.', pause: 0.1 },
  { file: 'f14', text: 'Un dado de comidas decide qué cenan: comida rápida, con juguetes de Zootopia.', pause: 0.1 },
  { file: 'f15', text: 'Abren un calendario de adviento lleno de piedras, y una gigante que hay que tallar para ver qué tiene dentro.', pause: 0.1 },
  { file: 'g02', text: 'Y un mini violín muy bonito…', pause: 0.1 },
  { file: 'oJ', text: '«No suena a nada. Me estafaron.»', pause: 0.2, original: [721.16, 2.04] },
  { file: 'f16', text: 'Luego un lanzador de bebidas, y una caja de dulces con sabores asquerosos: crema y cebolla, hot dog y tocino.', pause: 0.1 },
  { file: 'oK', text: '«El que inventó esto dañó la reputación de todos los caramelos del mundo.»', pause: 0.2, original: [831.08, 4.84] },
  { file: 'g03', text: 'Y aun así, los probaron todos.', pause: 0.2, comentario: true },
  { file: 'f17', text: 'Hay una alcancía de perro que se traga las monedas.', pause: 0.1 },
  { file: 'oL', text: '«Se las comió todas.»', pause: 0.2, original: [856.9, 2.34] },
  { file: 'f18', text: 'Maquillarse con guantes gigantes resulta casi imposible.', pause: 0.1 },
  { file: 'f19', text: 'Y al final, una alfombra de masaje que supuestamente relaja todo el cuerpo.', pause: 0.1 },
  { file: 'oM', text: '«Sí, como que se me abrió el cerebro.»', pause: 0.2, original: [909.48, 2.73] },
  { file: 'f20', text: '¿Tú cuál de todos estos inventos comprarías?', pause: 0.5, comentario: true },
];
