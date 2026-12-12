// Tiempos de "aranas", alineados el 2026-12-08 con palabras.json (frases e inicios de palabra) y hitos.json (sellos, ! y remate). Mandan los de la voz (public/audio/dudas/aranas/palabras.json): si la voz cambia, se corrigen
// estos números y nada más. Todo lo demás del video se mide desde aquí.
import type { Congelado } from '../../_base/motor/congelado';

export const FPS = 30;

export const T = {
  n1: 0.315, // "En un estudio revisaron cincuenta casas…"
  n2: 4.719, // "Y Tilo duerme con la boca abierta."
  despierta: 6.6, // abre los ojos (después de N2: "duerme con la boca abierta" se ve dormido)
  mmf: 6.8, // T1 "¡mmf!" (hitos.json: boing del ? a 6.9)
  n3: 6.865, // "Dicen que, dormido, uno se traga ocho arañas al año."
  glup: 9.005,
  n4: 10.573, // "Tilo ya no piensa dormir. Nunca."
  nunca: 12.113,
  toque: 13.2, // toca el hilo: tiiing
  congela: 13.6,
  n5: 14.979, // "Mejor que lo vea desde donde lo ve ella."
  arriba: 16.5, // llega a la viga
  n6: 18.767, // "…alguien dormido no parece comida. Parece un cerro."
  cerro: 21.587,
  n7: 22.967, // "Un cerro que tiembla: el corazón late, el pecho sube y baja… y si ronca, más."
  pecho: 25.627,
  ronca: 27.367,
  n8: 29.17, // "Y las arañas sienten los temblores con las patas…"
  s1: 33.31,
  ranuras: 32.65,
  n9: 36.165, // "Para ella, todo ese temblor dice una cosa: peligro."
  peligro: 38.865,
  n10: 40.015, // "Además, en una cama no hay nada que cazar…"
  rincones: 43.4,
  n11: 47.466, // "Un experto calcula que por una cama pasan, si acaso, una o dos al año."
  s2: 48.786,
  n12: 53.367, // "Y la que pase tendría que meterse a una cueva que sopla aire caliente."
  cueva: 55.087,
  n13: 57.967, // "Y casi cualquiera se despierta si algo le camina por la cara."
  cara: 60.487,
  n14: 62.967, // "¿Ocho al año? Es un mito. Nadie ha documentado un solo caso."
  s3: 64.247,
  excl: 65.147,
  n15: 68.194, // "¿Imposible? No. Pero sería pura casualidad, no algo de cada noche."
  n16: 73.956, // "Lo más raro: hasta la historia de quién inventó el mito… parece inventada."
  inventada: 77.056,
  descongela: 77.9,
  n17: 78.967, // "Tilo ya sabe qué espanta a una araña."
  remate: 81.2,
  ronquido: 81.69,
  mosquito: 84.59,
  atrapa: 87,
  pulgar: 89.19,
  pata: 90.7,
  fin: 92.1,
};

export const DURACION = T.fin;
export const CUADROS = Math.round(DURACION * FPS);

export const CONGELADO: Congelado[] = [{ desde: T.congela, hasta: T.descongela, entra: 0.3, sale: 0.35 }];

export const PREGUNTA = { entra: 2.8, sale: T.congela };
