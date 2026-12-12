// Tiempos de mar-salado. T: inicio de las palabras que disparan algo, copiado de
// public/audio/dudas/mar-salado/palabras.json (si la voz cambia, se corrigen estos números y nada más).
import { FPS } from '../../_base/Video';
import type { Congelado } from '../../_base/motor/congelado';

export const T = {
  n1: 0.3, // "Tilo tendió dos trapos al sol."
  crunch1: 1.0, // el trapo del mar cruje (sin voz)
  n2: 2.6, // "El del río quedó suavecito."
  delMar: 4.4, // "El del mar… crujiente."
  crunch2: 5.3,
  n3: 6.2, // "Y eso que los ríos terminan en el mar."
  n4: 9.3, // "Tilo se asoma al visor del muelle…"
  jala: 12.7, // "…y el visor lo jala."
  n5: 16.6, // "Allá arriba llueve…"
  gas: 20.2, // "atrapa un gas del aire"
  n6: 24.0, // "Poquito. Pero gota tras gota…"
  roca: 27.2, // "le saca a la roca"
  n7: 30.7, // "El río se las lleva de paseo."
  cuatro: 34.0, // "cuatro mil millones de toneladas"
  n8: 38.0, // "Pero van tan repartidas…"
  n9: 43.4, // "Un litro de agua dulce…"
  treinta: 47.0, // "Uno de mar, unos treinta y cinco."
  n10: 49.8, // "Lo bueno pasa al final del camino."
  evapora: 54.5, // "el agua se evapora"
  queda: 58.4, // "…y la sal se queda."
  n11: 60.0, // "El agua vuelve a llover…"
  juntando: 65.6, // "se fue juntando."
  n12: 67.7, // "Y del fondo, unas grietas calientes…"
  n13: 72.4, // "Casi todo lo disuelto…"
  ochenta: 73.6, // "unos ochenta y cinco de cada cien"
  sodio: 76.4, // "es sodio y cloruro"
  n14: 79.9, // "Si sacaras toda esa sal…"
  ciento: 83.0, // "ciento cincuenta metros"
  descongela: 87.5, // fin de la explicación (sin voz)
  n15: 88.4, // "Ya sabe qué hacer: enjuagarlo en agua de río."
  finVoz: 91.2, // fin de "río."
};

/** Remate sin voz: salta el pez (empieza ~0.3 s después de la última palabra). */
export const R = {
  pez: T.finVoz + 0.3, // sale del mar
  moja: T.finVoz + 0.75, // la salpicada le cae en la cabeza (el pez pasa encima)
  sol0: T.finVoz + 1.0, // time-lapse: el sol cruza el cielo en 1.5 s
  sol1: T.finVoz + 2.5,
  seco: T.finVoz + 2.1, // la costra de sal aparece en el remolino
  intenta: T.finVoz + 2.8, // quiere hacer su "!"
  crack: T.finVoz + 3.4,
  fin: T.finVoz + 4.1, // último cristalito
};

/** Duración: la de public/audio/dudas/mar-salado/mezcla.wav. */
export const DURACION = 95.8;
export const CUADROS = Math.round(DURACION * FPS);

export const CONGELADO: Congelado[] = [{ desde: T.jala + 0.35, hasta: T.descongela, entra: 0.3, sale: 0.3 }];
/** Momento en que la cámara cruza el ocular y el mundo cambia al gis (y el regreso). */
export const CRUCE = T.jala + 1.25;
export const REGRESO = T.descongela + 0.45;
