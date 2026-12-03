// Lo que el Post de Beto (src/liminal/turno-siguiente/cinta/) necesita del piloto de 90 s: todo sale de ./tiempos.ts
// (guion-90.md y hoja-de-camara-90.md) más la pista de audio del piloto y la franja de la persiana.
import type { ConfigCinta } from '../turno-siguiente/cinta/config';
import { APAGON, CONGELADO, DESGARRO, LECTURAS, OSD, SUBTITULOS, TITULO } from './tiempos';

/** Franja negra de la persiana en P11, en fracciones del alto del 4:3 desde abajo (nota de Lalo). */
const FRANJA = { abajo: 0.19, arriba: 0.25 };

/**
 * La barra gruesa del desgarro pasa por encima de la franja justo cuando la persiana baja debajo del ruido (57.3):
 * entra por abajo como en la de 55 s, pero a media rotura está sobre la franja y se apaga a media altura.
 */
const BARRA_DESDE = 1.15;
const centroFranja = 1 - (FRANJA.abajo + FRANJA.arriba) / 2; // desde arriba
const faseCambio = (DESGARRO.cambiaDebajo - DESGARRO.inicio) / (DESGARRO.fin - DESGARRO.inicio);
const BARRA: readonly [number, number] = [BARRA_DESDE, BARRA_DESDE + (centroFranja - BARRA_DESDE) / faseCambio];

export const CONFIG_90: ConfigCinta = {
  audio: 'audio/liminal/turno-siguiente-90/mezcla.wav',
  congelado: CONGELADO,
  desgarro: { inicio: DESGARRO.inicio, fin: DESGARRO.fin, barra: BARRA },
  lecturas: LECTURAS,
  vuelveLuz: APAGON.fin,
  titulo: TITULO,
  osd: OSD,
  subtitulos: SUBTITULOS,
  zonasLibres: [
    {
      // Nota de Lalo (hoja-de-camara-90.md, choque 1 y "Para el equipo"): en P11 la franja negra de la persiana cruza
      // el 4:3 de lado a lado entre el 19 y el 25 % desde abajo. Del paso atrás al giro a la fila 1, nada encima.
      desde: 52.6,
      hasta: 63.2,
      ...FRANJA,
      nota: 'franja de la persiana, ventanilla 3',
    },
  ],
};
