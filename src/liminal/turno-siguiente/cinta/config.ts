// Lo que cambia de una cinta a otra en el Post de Beto (paso VHS, OSD, títulos, subtítulos y pista de audio). El
// código de dibujo es uno solo; cada composición le pasa su configuración armada desde SU tiempos.ts (los dos
// tiempos.ts exportan los mismos nombres). Archivo puro: sin React.
import { APAGON, CONGELADO, DESGARRO, LECTURAS, OSD, SUBTITULOS, TITULO } from '../tiempos';
//
//   - La de 55 s:   CONFIG_55 (aquí abajo), de src/liminal/turno-siguiente/tiempos.ts y audio/liminal/turno-siguiente.
//   - El piloto:    src/liminal/turno-siguiente-90/cinta.ts, de su tiempos.ts y audio/liminal/turno-siguiente-90.

export type Subtitulo = { desde: number; hasta: number; texto: string };

/** Franja del 4:3 donde, en un tramo de tiempo, no puede caer nada del OSD ni de los subtítulos. */
export type ZonaLibre = {
  desde: number;
  hasta: number;
  /** Fracciones del alto del 4:3 medidas DESDE ABAJO (0.19 = 19 % desde abajo). */
  abajo: number;
  arriba: number;
  nota: string;
};

export type ConfigCinta = {
  /** Ruta dentro de public/ (staticFile). */
  audio: string;
  /** Pila agotada: desde aquí el OSD, el ruido y el temblor de la cinta se quedan como estaban. */
  congelado: number;
  /**
   * Desgarro de tracking. `barra`: recorrido de la barra gruesa en fracciones del alto desde arriba (por omisión
   * [1.15, −0.2]: entra por abajo y sale por arriba). Sirve para que pase encima de lo que cambia debajo del ruido.
   */
  desgarro: { inicio: number; fin: number; barra?: readonly [number, number] };
  lecturas: ReadonlyArray<{ desde: number; hasta: number }>;
  /** Cuando vuelve la luz después del apagón: el balance de blancos llega azulado y se acomoda en ~1 s. */
  vuelveLuz: number;
  titulo: { desde: number; hasta: number; texto: string };
  /** Renglones OSD del guion: `REC · BAT 3/4 · 06:58 · 02.03.98`, `BAT 0/4 parpadeando`... (ver leerOsd). */
  osd: ReadonlyArray<{ t: number; texto: string }>;
  subtitulos: ReadonlyArray<Subtitulo>;
  zonasLibres: ReadonlyArray<ZonaLibre>;
};

export type CambioOsd = { t: number; hora?: string; fecha?: string; barras?: number; parpadea?: boolean };

/** Lee los renglones OSD del guion: cada uno cambia solo lo que nombra (hora, fecha, pila, parpadeo). */
export const leerOsd = (osd: ConfigCinta['osd']): CambioOsd[] =>
  osd.map(({ t, texto }) => {
    const hora = /\b(\d\d:\d\d)\b/.exec(texto)?.[1];
    const fecha = /\b(\d\d\.\d\d\.\d\d)\b/.exec(texto)?.[1];
    const bat = /BAT (\d)\/4/.exec(texto)?.[1];
    const c: CambioOsd = { t };
    if (hora) c.hora = hora;
    if (fecha) c.fecha = fecha;
    if (bat !== undefined) c.barras = Number(bat);
    if (/parpade/i.test(texto)) c.parpadea = true;
    if (!hora && !fecha && bat === undefined) throw new Error(`Renglón de OSD que no entiendo: "${texto}"`);
    return c;
  });

/** "Turno siguiente", 55 s (aprobada): su resultado no cambia. */
export const CONFIG_55: ConfigCinta = {
  audio: 'audio/liminal/turno-siguiente/mezcla.wav',
  congelado: CONGELADO,
  desgarro: DESGARRO,
  lecturas: LECTURAS,
  vuelveLuz: APAGON.fin,
  titulo: TITULO,
  osd: OSD,
  subtitulos: SUBTITULOS,
  zonasLibres: [],
};
