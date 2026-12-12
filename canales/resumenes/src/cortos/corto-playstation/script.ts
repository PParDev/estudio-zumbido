// Corto "¿Qué pasó?" de "si-lo-encuentras" (2026-12-12), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: `original: [segundo del video, duración]`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = '¿QUÉ ENCONTRARON?';
export const PREGUNTA = 'f03';

export const LINES: Linea[] = [
  { file: 'o01', text: '«Somos millonarios.»', pause: 0.1, original: [677.08, 1.73] },
  { file: 'f01', text: 'Cavan en un desierto de arena falsa, y todo lo que salga es suyo. Pero lo mejor está enterrado en el terreno del otro equipo.', pause: 0.1 },
  { file: 'f02', text: 'Lo buscan con excavadoras de control remoto, hasta que la pala choca con algo duro.', pause: 0.1 },
  { file: 'f03', text: '¿Qué crees que salió de la arena? Escríbelo antes de verlo.', pause: 1.3, comentario: true },
  { file: 'o02', text: '«¿Qué es esto? Mira, es una PlayStation dorada. Es la PlayStation de oro.»', pause: 0.1, original: [671.96, 4.41] },
  { file: 'f04', text: 'Una consola de oro, enterrada en la arena. Y aunque los precios los ponen ellos, ya se sienten…', pause: 0.1 },
];
