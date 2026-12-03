// Configuración del Post de Beto (src/liminal/turno-siguiente/cinta/) para "Turno siguiente" narrado.
//
// Dos relojes:
//   - CONFIG_NARRADO (Post): en segundos del PILOTO. La imagen, el paso VHS, el desgarro, el título y el OSD van
//     quemados en la cinta, así que corren con el cuadro del piloto que se esté viendo (también en el adelanto y en
//     el REW, donde el OSD corre hacia atrás con su imagen). Sin subtítulos: esos no están en la cinta. La pista es la
//     mezcla del narrado (93.0 s, en tiempo del video: el <Audio> del Post no se remapea).
//   - CONFIG_SUBTITULOS_NARRADO: en segundos del VIDEO, solo para los 608 (guion-narrado.md).
import type { ConfigCinta } from '../turno-siguiente/cinta/config';
import { revisarCinta } from '../turno-siguiente/cinta/Post';
import { CONFIG_90 } from '../turno-siguiente-90/cinta';
import { DESFASE, SUBTITULOS } from './tiempos';

export const CONFIG_NARRADO: ConfigCinta = {
  ...CONFIG_90,
  audio: 'audio/liminal/turno-siguiente-narrado/mezcla.wav',
  subtitulos: [],
};

const mueve = (s: number) => +(s + DESFASE).toFixed(3);

export const CONFIG_SUBTITULOS_NARRADO: ConfigCinta = {
  ...CONFIG_90,
  audio: CONFIG_NARRADO.audio,
  congelado: mueve(CONFIG_90.congelado),
  desgarro: { ...CONFIG_90.desgarro, inicio: mueve(CONFIG_90.desgarro.inicio), fin: mueve(CONFIG_90.desgarro.fin) },
  lecturas: CONFIG_90.lecturas.map((l) => ({ desde: mueve(l.desde), hasta: mueve(l.hasta) })),
  vuelveLuz: mueve(CONFIG_90.vuelveLuz),
  titulo: { ...CONFIG_90.titulo, desde: mueve(CONFIG_90.titulo.desde), hasta: mueve(CONFIG_90.titulo.hasta) },
  osd: CONFIG_90.osd.map((o) => ({ ...o, t: mueve(o.t) })),
  subtitulos: SUBTITULOS,
  zonasLibres: CONFIG_90.zonasLibres.map((z) => ({ ...z, desde: mueve(z.desde), hasta: mueve(z.hasta) })),
};

// Misma revisión que hace crearPost: ≤ 32 caracteres, ≥ 1.8 s, sin enciman, nada en la franja de la persiana.
revisarCinta(CONFIG_SUBTITULOS_NARRADO);
