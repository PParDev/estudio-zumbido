// Guion: resumen de "EL PAYASO SIX SEVEN Y LULÚ" (GCT1O6Am0Wk), escrito el 2026-12-05.
// Sigue a "Espiamos al payaso Six Seven": el show del que hablaba el payaso.
// Se omiten el anuncio del inicio (0:00–0:16) y la canción (0:56–2:48), que traen texto quemado; también hay
// subtítulos quemados en 3:00–4:40 y 5:16–5:40 (ahí solo se usan momentos originales, donde dicen lo mismo).
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'EL RITUAL DE LOS REYES';

export const LINES: Linea[] = [
  { file: 'f01', text: 'La creadora en persona vino a ver un show. Las estrellas son Six Seven y Lulú. Y el número principal… son los amigos de Alejo.', pause: 0.3 },
  { file: 'f02', text: 'En una carpa de circo, todos los monstruos se reúnen para recibirla.', pause: 0.1 },
  { file: 'oA', text: '«¡Todos de pie ante la poderosa Creadora!»', pause: 0.2, original: [16.7, 4.3] },
  { file: 'f03', text: 'El payaso y la muñeca presentan a sus hijos, que cantan juntos que son los reyes del horror. A la creadora le encanta.', pause: 0.1 },
  { file: 'oC', text: '«¡Estos pequeños, Six Seven y Lulú, aún no son miembros de la academia!»', pause: 0.15, original: [190.7, 5.4] },
  { file: 'f04', text: 'Y aun así, ya atraparon a las ratas. La maestra no lo puede creer.', pause: 0.1 },
  { file: 'oD', text: '«¡Ellos capturaron a los amigos de Alejo, no como tú!»', pause: 0.2, original: [205.4, 4.8] },
  { file: 'f05', text: 'La creadora ordena que todos se arrodillen ante ellos. Pero la maestra se niega.', pause: 0.1 },
  { file: 'oE', text: '«¡Yo no me voy a arrodillar ante ellos!»', pause: 0.2, original: [219.9, 3.2] },
  { file: 'f06', text: 'Luego se van a preparar un ritual de iniciación. Alejo y su grupo, escondidos detrás del escenario, lo oyeron todo.', pause: 0.1 },
  { file: 'f07', text: 'No fue solo Lulú: Six Seven también se llevó a sus amigos. Y en el piso queda una carpeta que se les cayó.', pause: 0.1 },
  { file: 'oF', text: '«Son fotos de ellos. Están vestidos de payasos.» «Sí, los tienen acá.»', pause: 0.2, original: [337.1, 4.0] },
  { file: 'f08', text: 'Siguen el rastro hasta un cuarto con máscaras y pelotas. Ahí hay un dibujo de Lulú.', pause: 0.1 },
  { file: 'oG', text: '«Es un dibujo de Lulú.» «Claro, es como sus marionetas.» «Claro, viste, no es buena.»', pause: 0.2, original: [404.6, 6.0] },
  { file: 'f09', text: 'Más adelante hay otro dibujo con sus amigos en jaulas. Y uno más con la ruleta y la caja del circo.', pause: 0.1 },
  { file: 'f10', text: 'Llegan a un depósito de efectos especiales.', pause: 0.1 },
  { file: 'oH', text: '«Efectos de espectáculo. Está lleno de pirotecnia.»', pause: 0.2, original: [525.4, 4.8] },
  { file: 'f11', text: 'Y en la pared hay retratos de los monstruos que ya conocen… en otras versiones.', pause: 0.1 },
  { file: 'oI', text: '«La payasa, es la payasa de joven.» «Ah, y esta es la muñeca.» «Sí, y esta es la muñeca de vieja.»', pause: 0.2, original: [549.3, 6.0] },
  { file: 'f12', text: 'O sea que no son solo ellos: hay toda una familia de monstruos, de generación en generación.', pause: 0.3, comentario: true },
  { file: 'f13', text: 'Escapan por unos túneles de tela y llegan a un cuarto lleno de muñecas atadas con hilos rojos.', pause: 0.1 },
  { file: 'oJ', text: '«Qué raro, es como una telaraña. Y cada hilo está conectado a un muñeco diferente.»', pause: 0.2, original: [689.5, 5.1] },
  { file: 'f14', text: 'Mientras, los villanos discuten por quién merece el crédito.', pause: 0.1 },
  { file: 'oK', text: '«Tienes que entenderlo. Él sí logró lo que tú nunca pudiste.»', pause: 0.1, original: [796.9, 3.5] },
  { file: 'oL', text: '«Pero yo los he perseguido a esas ratas durante toda mi vida, y nunca me llevo crédito.»', pause: 0.2, original: [800.4, 5.6] },
  { file: 'f15', text: 'Perseguir ratas toda la vida y que dos niños te ganen. Eso sí da miedo.', pause: 0.3, comentario: true },
  { file: 'f16', text: 'Empieza el ritual. Agustín está atado a la rueda, y a Six Seven le toca la primera parte.', pause: 0.1 },
  { file: 'oN', text: '«Lanzando estas estrellas sobre la rata. ¿Tendré puntería?»', pause: 0.2, original: [894.6, 5.4] },
  { file: 'f17', text: 'Después le toca a Lulú, con Julieta dentro de la caja.', pause: 0.1 },
  { file: 'oO', text: '«¡Donde cortaré a esta rata en la mitad! Pero no será un truco de magia.»', pause: 0.2, original: [920.5, 6.0] },
  { file: 'f18', text: 'El grupo tiene que hacer algo, ya.', pause: 0.1 },
  { file: 'oP', text: '«Se me ocurrió una idea. Tenemos que generar una distracción.»', pause: 0.2, original: [942.1, 4.3] },
  { file: 'f19', text: 'Encienden la pirotecnia del depósito. El humo lo llena todo, los monstruos salen a buscar el fuego, y Alejo corre a desatar a sus amigos.', pause: 0.1 },
  { file: 'oQ', text: '«¡Apúrense, que pueden volver! ¡Rápido!» «¡Vámonos! ¡Vámonos!»', pause: 0.2, original: [1043.7, 5.4] },
  { file: 'f20', text: 'Agustín y Julieta por fin están libres. Pero la creadora ya sabe quiénes son las ratas. ¿Crees que esto se acaba aquí?', pause: 0.5, comentario: true },
];
