// Tiempos del video. Los de la voz salen de public/audio/dudas/acaros/palabras.json (la voz manda).
import type { Congelado } from '../../_base/motor/congelado';

export const FPS = 30;

// Inicio de las frases (N#) y de las palabras que disparan algo
export const T = {
  n1: 0.34,
  n2: 5.6,
  n3: 7.6,
  n4: 12.47,
  n5: 17.0,
  n6: 20.91,
  decimas: 21.29, // "tres décimas"
  n7: 25.97,
  patas: 27.93, // "ocho patas"
  n8: 31.38,
  grasa: 35.62, // "grasa"
  n9: 38.97,
  noche: 41.15, // "De noche"
  pareja: 43.6, // "pareja"
  n10: 45.07,
  n11: 50.97,
  semanas: 51.55, // "dos semanas"
  n12: 53.17,
  morir: 58.29, // "al morir"
  n13: 60.5,
  tienen: 63.29, // "Sí tienen"
  n14: 64.16,
  adultos: 68.36, // "diecinueve adultos"
  encontro: 70.08, // "lo encontró"
  diecinueve: 70.835, // "en los diecinueve" (S5)
  exclama: 71.735, // boing del !
  n15: 71.97,
  abraza: 75.23, // "quien los abraza"
  n16: 76.27,
  n17: 78.77,
  n18: 84.17,
  fin: 85.75, // fin de la voz
};

// Sonidos y golpes de Tilo y del remate (hitos.json de sonido)
export const H = {
  duda: 4.0,
  puf: 10.8,
  congela: 11.6,
  hop: 83.4,
  telon: 92.3,
  reflector: 92.9,
  caravana: 94.4,
};

export const DURACION = 95.3;
export const CUADROS = Math.round(DURACION * FPS);

export const CONGELADO: Congelado[] = [{ desde: H.congela, hasta: 85.0, entra: 0.25, sale: 0.3 }];

// Saltos por la nube de polvo (entrada y regreso)
export const ENTRADA = { salto: 12.3, flash: 15.7, aterriza: 16.25 };
export const REGRESO = { salto: 83.2, flash: 83.65, piso: 85.05 };

// rascadas del remate (hitos.json de sonido)
export const RASCADAS_SONIDO = [86.78, 87.53, 88.28, 89.405, 90.155, 90.905, 92.03, 92.78];
