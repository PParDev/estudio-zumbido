// Tipos del guion y línea de tiempo combinada: frases del narrador (voz de Plancton) y momentos con el audio original
// del video (el narrador se calla y se oye el video unos segundos).
import type { NarrationLine, Word } from './narration';

export const FPS = 30;
const LEAD_IN = 0.2; // segundos antes de la primera frase

// Frase del narrador: `text` es el subtítulo y lo que se manda a la voz. `comentario` = opinión o chiste del narrador.
export type LineaNarrador = { file: string; text: string; pause: number; comentario?: boolean };
// Momento original: `original` = [segundo del video, duración] (máx. 5 s); `text` = lo que se oye (subtítulo).
export type LineaOriginal = { file: string; text: string; pause: number; original: [number, number] };
export type Linea = LineaNarrador | LineaOriginal;

export const esOriginal = (l: Linea): l is LineaOriginal => 'original' in l;

// tomas.json: por frase del narrador, [segundo] = captura fija; [segundo, duración] = clip sin audio.
// `x` (opcional, 0–1, por frase): hacia dónde se recorta el cuadro 16:9 (0.5 = centro).
export type Tomas = { carpeta: string; tomas: Record<string, number[][]>; foco?: Record<string, number> };

export type Tramo = {
  file: string;
  text: string;
  from: number;
  durationInFrames: number;
  words: Word[];
  original: boolean;
  comentario: boolean;
};

// Reparte el texto de un momento original en el tiempo que dura (no hay tiempos por palabra del video).
const palabrasParejas = (texto: string, dur: number): Word[] => {
  const ps = texto.split(/\s+/).filter(Boolean);
  const pesos = ps.map((p) => p.length + 2);
  const total = pesos.reduce((a, b) => a + b, 0);
  let t = 0.1;
  const util = Math.max(0.5, dur - 0.3);
  return ps.map((p, i) => {
    const d = (pesos[i] / total) * util;
    const w = { text: p, start: t, end: t + d };
    t += d;
    return w;
  });
};

export const lineaDeTiempo = (guion: Linea[], voz: NarrationLine[]): Tramo[] => {
  let cursor = LEAD_IN;
  return guion.map((l) => {
    let largo: number;
    let words: Word[];
    if (esOriginal(l)) {
      largo = l.original[1];
      words = palabrasParejas(l.text, largo);
    } else {
      const v = voz.find((x) => x.file === l.file);
      if (!v) throw new Error(`Falta la voz de ${l.file}`);
      largo = v.speechEnd;
      words = v.words;
    }
    const from = Math.round(cursor * FPS);
    cursor += largo + l.pause;
    const to = Math.round(cursor * FPS);
    return {
      file: l.file,
      text: l.text,
      from,
      durationInFrames: to - from,
      words,
      original: esOriginal(l),
      comentario: !esOriginal(l) && Boolean(l.comentario),
    };
  });
};

export const duracionTotal = (guion: Linea[], voz: NarrationLine[]) => {
  const tl = lineaDeTiempo(guion, voz);
  const u = tl[tl.length - 1];
  return u.from + u.durationInFrames + Math.round(0.4 * FPS);
};
