// Noche polar: momentos de la historia (segundos del video) y línea de tiempo. Archivo puro.
// Alineado el 2026-12-03 con public/audio/pocos/noche-polar/palabras.json (ver "Tiempos reales" del guion).
import { crearTiempos } from '../_base/tiempos';

export const E = {
  /** Adelanto: se ve la historia desde `historia` hasta `corte`; la cámara se apaga y enciende en el vestíbulo. */
  historia: 47,
  corte: 3.72,
  enciende: 4.32,
  asienta: 5.1,
  // vestíbulo
  manos: 9.3, // N3 "Guantes"
  miton: 9.8,
  cierre: 11,
  gogles: 11.5,
  camina: 14.7, // N4
  llega: 17.6,
  manija: 18.9,
  abre: 20, // N5 "Abres la puerta"
  afuera: 21, // corte tapado por el vaho
  // afuera
  n6: 22.5,
  n7: 26.5, // "¿Ves esas luces rojas…?"
  caminaA: 27.5,
  caminaB: 32.8,
  n8: 32.9, // miras atrás a la base
  n9: 36.96, // el cielo vacío
  n10: 40.5,
  mano: 41,
  clic: 43.1, // "lámpara": se apaga
  aurora: 44, // empieza a verse
  n11: 45.3,
  n12: 49.6,
  n13: 52.9, // mira para abajo
  n14: 57.6, // miras atrás: la base bajo la aurora
  fin: 68.66,
};

export const tiempos = crearTiempos({
  duracion: E.fin,
  adelanto: { hasta: E.corte, historia: E.historia },
  apagados: [{ congela: E.corte, enciende: E.enciende, asienta: E.asienta, desde: 2.4 }],
  relojes: [3 * 3600 + 12 * 60, 2 * 3600 + 41 * 60],
  pilas: [2, 4],
  sellos: [
    { numero: '6', unidad: 'meses', etiqueta: 'DE NOCHE', entra: 1.02, palabra: /^seis$/i },
    { numero: '−60', unidad: '°C', etiqueta: 'AFUERA EN INVIERNO', entra: 17.95, palabra: /^sesenta$/i },
    { numero: '~50', unidad: 'personas', etiqueta: 'TODO EL INVIERNO', entra: 34.39, palabra: /^cincuenta$/i },
    { numero: '2700', unidad: 'm', etiqueta: 'DE HIELO ABAJO', entra: 56.09, palabra: /^tres$/i },
    { numero: '10', unidad: 'm/año', etiqueta: 'SE MUEVE', entra: 59.49, palabra: /^diez$/i },
  ],
});
