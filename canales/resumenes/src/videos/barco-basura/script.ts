// Guion: resumen de "EL MEJOR BARCO DE BASURA GANA $1000" (zvdVsX1jHys), escrito el 2026-12-09.
// Se omite el "like" pintado en el piso (1:30–1:44). Whisper perdió el tramo 3:40–4:00. Cada objeto en una sola línea sin llaves internas.
import type { Linea } from '../../shared/guion';

export const TITULO = 'BARCOS DE BASURA';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Dos equipos tienen que construir un barco con pura basura y una ruleta que decide los materiales. Después, a ver cuál aguanta en el lago.', pause: 0.2 },
  { file: 'f02', text: 'Empiezan con tubos y conectores. Los dos hacen un rectángulo, y cada equipo acusa al otro de copiarle.', pause: 0.1 },
  { file: 'g01', text: 'Luego viene el piso de madera y una baranda de colores, porque según ellos su barco va a ser el más divertido.', pause: 0.1 },
  { file: 'f03', text: 'Encuentran un barril y lo prueban en el agua con alguien encima.', pause: 0.1 },
  { file: 'oA', text: '«¡Está flotando! ¡No me suelten!»', pause: 0.2, original: [154.84, 2.48] },
  { file: 'g02', text: 'Spoiler: sí lo sueltan. Y del bote de basura sacan botellas, flotadores y un colchón inflable todo roto.', pause: 0.1, comentario: true },
  { file: 'oB', text: '«Esto huele horrible.»', pause: 0.2, original: [178.86, 2.22] },
  { file: 'f04', text: 'Los de un equipo levantan su barco entre todos para meterle barriles abajo, como si fuera un catamarán.', pause: 0.1 },
  { file: 'f05', text: 'Los otros rellenan colchones inflables con botellas, los cubren de flotadores y les ponen un piso de cuadros de colores.', pause: 0.1 },
  { file: 'oC', text: '«Es como un trampolín flotante, o sea, vamos a flotar y saltar.»', pause: 0.2, original: [321.42, 3.47] },
  { file: 'f06', text: 'La ruleta les da cosas de playa. Ponen paletas de helado gigantes en la punta y una sombrilla que casi no da sombra.', pause: 0.1 },
  { file: 'f07', text: 'Después les toca Lego. Lo acomodan en un patrón de colores alrededor: amarillo, azul, verde y rojo.', pause: 0.1 },
  { file: 'g03', text: 'Un equipo amarra patos de hule, y el otro llena su barco de peluches de Minecraft, con Steve al frente y un creeper atrás.', pause: 0.1 },
  { file: 'oE', text: '«Son unos copiones.»', pause: 0.2, original: [447.56, 1.25] },
  { file: 'f08', text: 'Uno de los equipos saca pistolas de agua y el otro solo tiene pollos de hule para defenderse.', pause: 0.1 },
  { file: 'oG', text: '«¡Deberían compartirnos!»', pause: 0.2, original: [506.9, 1.43] },
  { file: 'f09', text: 'Para llevar los barcos al agua se tienen que ayudar entre todos. Y quedan en que nadie traiciona a nadie.', pause: 0.1 },
  { file: 'oH', text: '«Nos vamos a traicionar.»', pause: 0.2, original: [541.34, 2.74] },
  { file: 'g04', text: 'Claro que se traicionan. El barco se va con quien alcanza a subirse, y alguien se cuela en el barco que no es suyo.', pause: 0.1, comentario: true },
  { file: 'oI', text: '«Tenemos una intrusa.»', pause: 0.2, original: [563.76, 1.29] },
  { file: 'f10', text: 'Ya en medio del lago, reman y se critican los barcos. La sombrilla ya está hecha pedazos.', pause: 0.1 },
  { file: 'oJ', text: '«Ahora es como un cuarto de sombra.»', pause: 0.2, original: [623.28, 1.95] },
  { file: 'f11', text: 'Lanzan una soga con un pato amarrado para unir los dos barcos, y uno aprovecha para cambiarse de equipo.', pause: 0.1 },
  { file: 'oK', text: '«¡Me está traicionando!»', pause: 0.2, original: [673.34, 1.88] },
  { file: 'f12', text: 'Con los barcos juntos, hacen una prueba de estabilidad: todos se suben al del trampolín y empiezan a saltar.', pause: 0.1 },
  { file: 'oL', text: '«Yo lo construí con mi sudor y mis lágrimas.»', pause: 0.2, original: [719.12, 2.71] },
  { file: 'oM', text: '«¡Rompiste mi barco!»', pause: 0.2, original: [739.18, 1.7] },
  { file: 'g05', text: 'Intentan ponerse todos en una orilla sin caerse. No lo logran.', pause: 0.1, comentario: true },
  { file: 'oN', text: '«Increíblemente refrescante.»', pause: 0.2, original: [766.3, 1.68] },
  { file: 'f13', text: 'El barco se sigue desarmando, uno se escapa remando con el barco ajeno y hasta regalan a Steve para hacer las paces.', pause: 0.1 },
  { file: 'oO', text: '«Este capitán nunca abandona su barco.»', pause: 0.2, original: [823.2, 3.75] },
  { file: 'f14', text: 'Luego descubren que se puede nadar por debajo del barco, donde todo se ve verde.', pause: 0.1 },
  { file: 'oP', text: '«Bienvenidos al barco pollo.»', pause: 0.2, original: [863.46, 2.42] },
  { file: 'f15', text: 'Y para cerrar, una competencia de clavados desde el barco con una jueza muy estricta.', pause: 0.1 },
  { file: 'oQ', text: '«Le doy un 10 de 10.»', pause: 0.2, original: [913.76, 1.39] },
  { file: 'f16', text: '¿En cuál de los dos barcos te habrías subido?', pause: 0.5, comentario: true },
];
