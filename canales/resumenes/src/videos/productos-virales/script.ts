// Guion: resumen de "100 PRODUCTOS VIRALES DE INTERNET" (mufuDzWC1MI), escrito el 2026-12-06.
// Prueba de productos sin historia: se cuenta con el hilo de lo que se atora en el árbol y el rescate del final. Ojo: like encima en 0:08, 4:48, 5:04 y 9:48.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'PRODUCTOS VIRALES A PRUEBA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Alejo compró un montón de productos virales por internet, y los prueba con sus amigos antes de regalarlos.', pause: 0.2 },
  { file: 'f02', text: 'Lo primero es un avión a control remoto. Despega, da una vuelta… y termina donde nadie quería.', pause: 0.1 },
  { file: 'oA', text: '«¡No! ¡No! ¡Se quedó en el árbol!»', pause: 0.2, original: [35.7, 3.6] },
  { file: 'f03', text: 'Intentan bajarlo lanzándole una pelota.', pause: 0.1 },
  { file: 'oB', text: '«¡No! ¡La pelota! ¡Quedó la pelota! ¡Qué fracaso!»', pause: 0.2, original: [44.7, 3.2] },
  { file: 'f04', text: 'Luego hacen una carrera de autos a control remoto, y uno de ellos se atora en el pasto.', pause: 0.1 },
  { file: 'oC', text: '«¡No! ¡Me atoré yo! ¡No puedo salir! ¡Ayudame!»', pause: 0.2, original: [70.9, 3.6] },
  { file: 'f05', text: 'Después prueban una cámara térmica que se conecta al celular: lo frío se ve azul, el cuerpo amarillo, y una cara mojada con agua helada se ve de todos colores.', pause: 0.1 },
  { file: 'oO', text: '«Y, listo. Parece que está maquillada.»', pause: 0.2, original: [147.7, 3.3] },
  { file: 'f06', text: 'Luego un dron con forma de carrito. Lo hacen despegar desde la cabeza de alguien… mala idea.', pause: 0.1 },
  { file: 'oD', text: '«¡Uy, me da como fresquito!… ¡Ah! Se enredó en tu pelo. Y se rompió una hélice.»', pause: 0.2, original: [211.5, 5.4] },
  { file: 'f07', text: 'Con lo que le queda, sube tan alto que también se pierde entre las ramas. Van dos de dos.', pause: 0.1, comentario: true },
  { file: 'oE', text: '«Nah, ya es el segundo avión que perdemos. Somos muy malos pilotos.»', pause: 0.2, original: [241.6, 4.1] },
  { file: 'f08', text: 'También abren un calendario de figuras de superhéroes, otro de figuras de terror, y una tele miniatura con un juego de fantasmas.', pause: 0.1 },
  { file: 'oF', text: '«¡Ay, espera, me está siguiendo el fantasma! ¡Pero no, para el otro lado! ¡No! ¡No, perdimos!»', pause: 0.2, original: [337.1, 5.2] },
  { file: 'f09', text: 'Siguen con tiro al blanco de espaldas, una pista de autos de cuatro carriles y un lanzador de telarañas. Uno se disfraza de héroe.', pause: 0.1 },
  { file: 'oG', text: '«¡Hola, ciudadanos! Hoy vamos a salvar a Alejo.»', pause: 0.2, original: [459.2, 3.1] },
  { file: 'f10', text: 'Y el que termina en el suelo es el villano.', pause: 0.1 },
  { file: 'oH', text: '«¡El hombre de arena! ¡Despertá!»', pause: 0.2, original: [476.8, 2.0] },
  { file: 'f11', text: 'Hay una pelota que da toques mientras dicen nombres de animales, un lanzador de burbujas con humo, y una piedra que hay que romper para sacar gemas.', pause: 0.1 },
  { file: 'oI', text: '«Sí, a ver, tal vez hay más. Mira, ahí hay otra. Solo vinieron estas tres, encima iguales.»', pause: 0.2, original: [575.0, 4.4] },
  { file: 'f12', text: 'Luego lanchas a control remoto, pelotas para encestar en cubetas, y un resorte para medir la fuerza que nadie logra doblar.', pause: 0.1 },
  { file: 'oJ', text: '«Obviamente no voy a poder. No, chicos, esto está imposible.»', pause: 0.2, original: [670.1, 2.8] },
  { file: 'f13', text: 'En la alberca hacen una carrera entre un cocodrilo y una ballena de juguete. Y uno de los dos no sobrevive.', pause: 0.1, comentario: true },
  { file: 'oK', text: '«¡Se partió! ¡Se partió en dos! Bueno, al menos me quedó la parte que funciona.»', pause: 0.2, original: [719.8, 3.8] },
  { file: 'f14', text: 'Al final prueban un juguete volador para lanzarse entre todos… y a alguien se le ocurre usarlo para rescatar lo que quedó en el árbol.', pause: 0.1 },
  { file: 'oL', text: '«Ey, ¿podríamos salvar al otro con esto? Ahí está, ¿lo ves?»', pause: 0.2, original: [771.6, 2.9] },
  { file: 'f15', text: 'Y esta vez, sí funciona.', pause: 0.1 },
  { file: 'oM', text: '«¡Sí! ¡Amigo! ¡Amigo! ¡Amigo!»', pause: 0.2, original: [776.7, 2.6] },
  { file: 'f16', text: 'Aunque todavía faltaba algo.', pause: 0.1 },
  { file: 'oN', text: '«¿No da falta la pelota? ¡Au!»', pause: 0.2, original: [782.0, 2.7] },
  { file: 'f17', text: 'Dos aviones en el árbol, un cocodrilo partido en dos y muchos regalos para quien dé like. ¿Cuál de estos productos sí comprarías?', pause: 0.5, comentario: true },
];
