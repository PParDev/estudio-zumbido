// Corto "¿Qué pasó?" de "escondemos-maestra" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿CUÁL ES LA CLAVE?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«Cerraré la puerta para que nadie entre… o que nadie salga.»', pause: 0.1, original: [597.64, 6.6] },
  { file: 'f01', text: 'La payasa los dejó encerrados en su salón. Y la puerta tiene un candado de cuatro números.', pause: 0.1 },
  { file: 'o02', text: '«Solo sale quien sabe mirar.»', pause: 0.1, original: [670.4, 3.72] },
  { file: 'f02', text: 'En la pared hay cuatro máscaras de colores… y un espejo.', pause: 0.1 },
  { file: 'f03', text: '¿Cuál crees que es la clave? Escríbela antes de verla.', pause: 1.3, comentario: true },
  { file: 'o03', text: '«Esto es un 6 al revés.» «No, el espejo. El espejo.» «Claro, porque está al revés.»', pause: 0.1, original: [704.56, 5.17] },
  { file: 'f04', text: 'Seis, siete, cero, siete. La puerta se abre… aunque la payasa ya les había avisado:', pause: 0.1 },
];
