// Narración generada con ElevenLabs: tiempos, audio y subtítulos palabra por palabra.
import React from 'react';
import { AbsoluteFill, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';

export type Word = { text: string; start: number; end: number };

export type NarrationLine = {
  file: string;
  text: string;
  speechEnd: number;
  pause: number;
  words: Word[];
};

export type TimedLine = NarrationLine & { from: number; durationInFrames: number };

const LEAD_IN = 0.2; // segundos antes de la primera frase

// Calcula en qué fotograma empieza cada frase y cuánto dura (voz + pausa).
export const timeline = (lines: NarrationLine[], fps: number): TimedLine[] => {
  let cursor = LEAD_IN;
  return lines.map((l) => {
    const from = Math.round(cursor * fps);
    cursor += l.speechEnd + l.pause;
    const to = Math.round(cursor * fps);
    return { ...l, from, durationInFrames: to - from };
  });
};

export const totalFrames = (lines: NarrationLine[], fps: number) => {
  const tl = timeline(lines, fps);
  const last = tl[tl.length - 1];
  return last.from + last.durationInFrames;
};

// Desde el inicio de la frase i hasta el final de la frase j (incluida).
export const span = (tl: TimedLine[], i: number, j = i) => ({
  from: tl[i].from,
  durationInFrames: tl[j].from + tl[j].durationInFrames - tl[i].from,
});

// Fotograma absoluto en que se dice la palabra k de la frase i
export const wordFrame = (tl: TimedLine[], i: number, k: number, fps: number) =>
  tl[i].from + Math.round(tl[i].words[Math.min(k, tl[i].words.length - 1)].start * fps);

// ---------------------------------------------------------------------------
// Subtítulos estilo redes: grupos cortos de palabras, la palabra actual resaltada
// ---------------------------------------------------------------------------
const MAX_WORDS = 4;

const toPages = (words: Word[]): Word[][] => {
  const pages: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= MAX_WORDS || /[.,:;?!…]$/.test(w.text)) {
      pages.push(cur);
      cur = [];
    }
  }
  if (cur.length) pages.push(cur);
  return pages;
};

// etiqueta: los comentarios del narrador salen dentro de una "etiqueta" de color, inclinada, para separarlos de la historia
const TINTA = '#0A2236';
const Captions: React.FC<{ words: Word[]; accent: string; bottom: number; pad: [number, number]; etiqueta?: boolean }> = ({
  words,
  accent,
  bottom,
  pad,
  etiqueta = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pages = toPages(words);
  let index = -1;
  pages.forEach((p, i) => {
    if (t >= p[0].start - 0.05) index = i;
  });
  if (index < 0) return null;
  const page = pages[index];
  const pop = spring({
    frame: frame - Math.round((page[0].start - 0.05) * fps),
    fps,
    config: { damping: 12, stiffness: 220 },
  });
  return (
    <AbsoluteFill
      style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: bottom, paddingLeft: pad[0], paddingRight: pad[1] }}
    >
      <div
        style={{
          maxWidth: 1080 - pad[0] - pad[1],
          textAlign: 'center',
          fontSize: etiqueta ? 70 : 78,
          fontWeight: 900,
          lineHeight: 1.12,
          color: etiqueta ? TINTA : '#FFFFFF',
          scale: String(0.8 + 0.2 * pop),
          rotate: `${etiqueta ? -2.5 : 0}deg`,
          ...(etiqueta
            ? { background: accent, borderRadius: 30, padding: '12px 22px 16px', boxShadow: `0 10px 0 ${TINTA}, 0 16px 30px rgba(0,0,0,0.45)`, border: `6px solid ${TINTA}` }
            : { textShadow: '0 8px 0 rgba(0,0,0,0.35), 0 12px 30px rgba(0,0,0,0.5)' }),
        }}
      >
        {page.map((w, i) => {
          const active = t >= w.start - 0.03 && (t < w.end + 0.08 || i === page.length - 1);
          // Contorno grueso (stroke detrás del relleno) para que se lea sobre cualquier fondo, tipo calcomanía
          const contorno: React.CSSProperties = etiqueta && !active ? {} : { WebkitTextStroke: `12px ${TINTA}`, paintOrder: 'stroke fill' };
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                margin: '0 14px',
                color: active ? (etiqueta ? '#FFFFFF' : accent) : etiqueta ? TINTA : '#FFFFFF',
                scale: active ? '1.08' : '1',
                ...contorno,
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Audio de cada frase + subtítulos, colocados en su fotograma.
// conAudio={false}: solo subtítulos (para probar el video con tiempos estimados antes de generar la voz).
// captionsPad(file): márgenes [izquierda, derecha] de los subtítulos de esa frase (zonas seguras, presentador).
// accentFor(file): color de la palabra resaltada en esa frase (p. ej. otro color para los comentarios).
// etiquetaFor(file): true = esa frase sale dentro de una etiqueta de color (comentarios del narrador).
export const Narration: React.FC<{
  id: string;
  lines: NarrationLine[];
  accent: string;
  captionsBottom?: number;
  conAudio?: boolean;
  captionsPad?: (file: string) => [number, number];
  accentFor?: (file: string) => string;
  etiquetaFor?: (file: string) => boolean;
  // mp3 = voz de ElevenLabs (videos hasta 2026-12-09); wav = voz plancton (scripts/voz-plancton.cjs)
  formato?: 'mp3' | 'wav';
}> = ({ id, lines, accent, captionsBottom = 230, conAudio = true, captionsPad = () => [70, 70], accentFor, etiquetaFor, formato = 'mp3' }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {timeline(lines, fps).map((l) => (
        <Sequence key={l.file} from={l.from} durationInFrames={l.durationInFrames} name={`Voz: ${l.file}`}>
          {conAudio && <Audio src={staticFile(`voiceover/${id}/${l.file}.${formato}`)} />}
          <Captions
            words={l.words}
            accent={accentFor?.(l.file) ?? accent}
            bottom={captionsBottom}
            pad={captionsPad(l.file)}
            etiqueta={etiquetaFor?.(l.file) ?? false}
          />
        </Sequence>
      ))}
    </>
  );
};
