// Tiempos de "mina". Archivo puro. Todo cuelga de la tabla F (inicio de cada frase de la voz): para ajustar a la voz
// real basta con cambiar esos números (salen de palabras.json / "Tiempos reales" del guion).
import { crearTiempos, suave } from '../_base/tiempos';

/** Inicio de cada frase (segundo del video). REAL = true: de public/audio/pocos/mina/palabras.json (2026-12-03). */
export const REAL = true;
export const F = {
  N1: 0.18,
  N2: 4.76,
  N3: 8.35,
  N4: 11.82,
  N5: 16.47,
  N6: 21.57,
  N7: 25.52,
  N8: 31.85,
  N9: 35.98,
  N10: 39.61,
  N11: 44.4,
  N12: 49.77,
  N13: 52.91,
  MOMENTO: 57.8, // fin de N13: silencio de ~2.5 s
  N14: 60.32,
  N15: 63.8,
  N16: 69.78,
  N17: 72.08,
  FIN: 78.02, // fin de la voz
  MEZCLA: 81.06, // largo de mezcla.wav
};

/** Claves de la historia, relativas a F. */
export const K = {
  apaga: F.N2 - 0.86, // fin del adelanto (clic de sonido-mina.cjs: fin de N1 + 0.2)
  enciende: F.N2 - 0.26, // pitido
  camina: F.N2 + 1.4, // de la plataforma a la jaula
  dentro: F.N3 - 0.1,
  gira: F.N3 - 0.9, // vuelta para quedar frente a la reja
  rejaBaja: F.N3 + 0.45, // "cierran la reja" (sonido de reja)
  rejaCerrada: F.N3 + 1.25,
  mano: F.N3 + 1.0,
  cae: F.N4 - 0.55, // fin de "¡y se te va el estómago!" (clac de sonido-mina.cjs)
  frena: F.N8 - 1.3,
  para: F.N8 + 0.2, // "Ya llegaste" (clac del freno)
  rejaSube: F.N8 + 1.4, // "abren la reja"
  sale: F.N8 + 2.4, // "toca caminar"
  frente: F.N12 - 0.2, // llegas a la roca
  toca: F.N12 + 0.55, // "pon la mano"
  sueltaRoca: F.N14 - 0.5,
  gotas: F.MOMENTO + 0.9,
  giraFrio: F.N14 + 0.1,
  chorro: F.N14 + 1.7, // "siente eso"
  tubo: F.N15 + 1.5, // "lo hacen allá arriba"
  vuelve: F.N17 + 0.2,
  fin: F.MEZCLA,
};

/** Estaciones de nivel: segundo en que cada una pasa frente a tus ojos. Van con los 6 whoosh de sonido-mina.cjs
 *  (de N4 + 2.2 a fin de N7 − 1, parejos); la segunda cae justo después de "¿Ves esas luces que pasan?". */
const W0 = F.N4 + 2.2;
const W1 = F.N8 - 0.33 - 1.0;
export const PASO_ESTACIONES = [0, 1, 2, 3, 4, 5].map((k) => W0 + ((W1 - W0) * k) / 5 + 0.17);

// ── Bajada de la jaula: aceleración, velocidad fija y frenado (metros bajados) ────────────────────────────────────
export const VEL = 11.5; // m/s (más de 40 km/h)
const TA = 1.3;
const TF = K.para - K.frena;
export const bajada = (t: number) => {
  if (t <= K.cae) return 0;
  const a = Math.min(t - K.cae, TA);
  let s = (VEL * a * a) / (2 * TA);
  if (t > K.cae + TA) s += VEL * (Math.min(t, K.frena) - K.cae - TA);
  if (t > K.frena) {
    const b = Math.min(t, K.para) - K.frena;
    s += VEL * b - (VEL * b * b) / (2 * TF);
  }
  return s;
};
/** Velocidad de bajada (m/s). */
export const velocidad = (t: number) => (bajada(t + 0.02) - bajada(t - 0.02)) / 0.04;
/** Fondo del tiro: piso de la galería. */
export const Y0 = -bajada(K.para + 1);
/** Piso de la jaula. */
export const pisoJaula = (t: number) => -bajada(t);

// ── Estado del lugar ──────────────────────────────────────────────────────────────────────────────────────────────
/** Reja: 1 arriba (abierta), 0 abajo. */
export const reja = (t: number) => 1 - suave(K.rejaBaja, K.rejaCerrada, t) + suave(K.rejaSube, K.rejaSube + 1.1, t);
/** Calor: 0 arriba, 1 en el frente (luz de jaula más cálida, vaho). */
export const calor = (t: number) => 0.35 * suave(F.N7 - 1, F.N7 + 3, t) + 0.65 * suave(F.N11, F.N12, t);

const R0 = 5 * 3600 + 12 * 60 + 7;
export const tiempos = crearTiempos({
  duracion: K.fin,
  adelanto: { hasta: K.apaga, historia: K.toca - 0.55 },
  apagados: [
    { congela: K.apaga, enciende: K.enciende, asienta: K.enciende + 1.1, desde: 2.3 },
    { congela: K.fin - 0.5, enciende: K.fin + 5, asienta: K.fin + 6, desde: 1 },
  ],
  relojes: [R0 + K.toca + 1800, R0 + K.enciende, R0],
  pilas: [2, 3, 2],
  sellos: [
    { numero: '4', unidad: 'km', etiqueta: 'CASI · BAJO TIERRA', entra: F.N1 + 1.0, palabra: /^(cuatro|4)$/i },
    { numero: '+40', unidad: 'km/h', etiqueta: 'LA JAULA', entra: F.N4 + 1.4, palabra: /^(cuarenta|40)$/i },
    { numero: '+50', unidad: '°C', etiqueta: 'LA ROCA', entra: F.N12 + 1.8, palabra: /^(cincuenta|50)$/i },
    { numero: '5000', unidad: 't', etiqueta: 'HIELO AL DÍA', entra: F.N16 + 0.6, palabra: /^(cinco|5000)$/i },
  ],
});
