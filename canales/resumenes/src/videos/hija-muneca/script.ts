// Guion: resumen de "LA HIJA DE LA MUÑECA" (a2D8Hd9y0LU), escrito el 2026-12-05.
// Va entre "El payaso Six Seven" (donde Lulú era un proyecto en una carpeta) y "Espiamos al payaso Six Seven".
// La canción de Lulú (0:48–2:48) y varias tomas del inicio traen texto quemado abajo: no usar esas tomas.
// Momentos originales: `original: [segundo del video, duración]` (máx. 6 s).
// Cada objeto va en una sola línea sin llaves internas: los scripts lo leen con una expresión regular.
import type { Linea } from '../../shared/guion';

export const TITULO = 'LULÚ ES REAL';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Lulú ya no es un dibujo en una carpeta. Es real, vive en una casa enorme… y acaba de llevarse a dos amigos de Alejo.', pause: 0.3 },
  { file: 'f02', text: 'Todo empieza cuando el grupo sigue las coordenadas de un mapa hasta una casa con jardín. Por la ventana ven a alguien con un vestido que reconocen.', pause: 0.1 },
  { file: 'oA', text: '«Chicos, sí, es Lulú. Tiene el mismo vestido que encontramos en el infierno.»', pause: 0.2, original: [16.0, 3.9] },
  { file: 'f03', text: 'Lulú baila y canta por toda la casa, rodeada de unas figuras grises. En su canción dice que las sombras la quieren atrapar… pero que ella va a brillar.', pause: 0.2 },
  { file: 'f04', text: 'Cuando todos se van, el grupo entra. En la pared hay un retrato familiar.', pause: 0.1 },
  { file: 'oB', text: '«Hay un cuadro y está ella, con el muñeco.» «¿La muñeca y el muñeco?»', pause: 0.2, original: [201.8, 4.1] },
  { file: 'f05', text: 'Es la casa de la familia de muñecos. Y en la cocina no hay especias normales.', pause: 0.1 },
  { file: 'oC', text: '«Está lleno de frascos que dicen veneno. Miren, acá dice veneno de serpiente.»', pause: 0.2, original: [299.4, 5.1] },
  { file: 'f06', text: 'Veneno de serpiente en la alacena. Mejor no aceptar nada de comer en esta casa.', pause: 0.3, comentario: true },
  { file: 'f07', text: 'En el comedor hay platos con caras pintadas: el muñeco, la muñeca, la payasa… Y mientras revisan, dos de sus amigos desaparecen sin hacer ruido.', pause: 0.1 },
  { file: 'oD', text: '«¡Chicos! ¡Espera, estaban acá!» «Sí.» «¿Qué se hicieron?»', pause: 0.2, original: [441.5, 4.9] },
  { file: 'f08', text: 'Agustín y Julieta no están por ningún lado. Lo que sí encuentran en el cuarto de Lulú son trofeos.', pause: 0.1 },
  { file: 'oE', text: '«Camuflaje excepcional. Son premios. Maestría en maldades.»', pause: 0.2, original: [495.5, 4.4] },
  { file: 'f09', text: 'Y en una casa de muñecas gigante, dos letreros con los nombres de sus amigos.', pause: 0.1 },
  { file: 'oF', text: '«Dicen los nombres de los chicos. Dicen: mis nuevos compañeros.»', pause: 0.2, original: [548.4, 3.3] },
  { file: 'f10', text: 'Ahí lo entienden todo.', pause: 0.1 },
  { file: 'oG', text: '«Entonces las coordenadas para venir acá eran una trampa.»', pause: 0.2, original: [560.0, 3.0] },
  { file: 'f11', text: 'Pero los dibujos de Lulú cuentan otra historia. En uno aparece la creadora, tachada.', pause: 0.1 },
  { file: 'oH', text: '«No quiero ser tu muñeca. Y está la creadora.»', pause: 0.2, original: [576.4, 2.9] },
  { file: 'f12', text: 'Y en otro, con sus papás.', pause: 0.1 },
  { file: 'oI', text: '«Los quiero, pero no quiero ser igual.»', pause: 0.2, original: [592.4, 3.0] },
  { file: 'f13', text: 'Una muñeca hecha para ser malvada… que no quiere ser como sus papás. Ahora sí, nada está claro.', pause: 0.3, comentario: true },
  { file: 'f14', text: 'En un cuarto lleno de telas encuentran la ropa de sus amigos y una caja de música. La abren… y Lulú aparece.', pause: 0.1 },
  { file: 'oJ', text: '«Hola, chicos. Chicos, ¿vinieron a jugar conmigo?»', pause: 0.2, original: [714.0, 5.0] },
  { file: 'f15', text: 'Le preguntan por Agustín y Julieta.', pause: 0.1 },
  { file: 'oK', text: '«Ellos… ellos se cansaron.»', pause: 0.2, original: [732.9, 3.1] },
  { file: 'f16', text: 'Le piden que se los devuelva para irse. Pero Lulú tiene otros planes.', pause: 0.1 },
  { file: 'oL', text: '«No se van a ir de aquí. Ustedes han venido a jugar conmigo.»', pause: 0.2, original: [769.2, 5.0] },
  { file: 'f17', text: 'Así que le siguen el juego: una fiesta del té en su cuarto de juegos. Hasta que Alejo pierde la paciencia.', pause: 0.1 },
  { file: 'oM', text: '«Tranquilo, Alejo. No me hagas enojar, porque tengo mucha fuerza.»', pause: 0.2, original: [935.0, 6.0] },
  { file: 'f18', text: 'Para negociar, le quitan su peluche favorito.', pause: 0.1 },
  { file: 'oN', text: '«¡Mi peluche no!»', pause: 0.2, original: [976.4, 3.0] },
  { file: 'f19', text: 'Unos dicen que Lulú es buena, que su canción lo dice. Otros solo quieren huir. Y en eso, Lulú vuelve a desaparecer.', pause: 0.2 },
  { file: 'f20', text: 'En la puerta les dejó una carta para Alejo.', pause: 0.1 },
  { file: 'oO', text: '«Si a tus amigos quieren recuperar, al ensayo tendrás que llegar. En el teatro los voy a guardar.»', pause: 0.2, original: [1093.2, 6.0] },
  { file: 'f21', text: 'Y un documento del Instituto del Horror: el ensayo cambia de lugar, ahora será en un teatro. Escapan por la ventana para ir a buscarlo.', pause: 0.3 },
  { file: 'f22', text: 'Una muñeca que no quiere ser mala, pero que se roba a tus amigos para jugar. ¿Tú crees que Lulú es buena o mala?', pause: 0.5, comentario: true },
];
