// Formato desde el 2026-12-08: resumen narrado en vertical con el video a todo lo ancho; donde no alcanza la imagen
// (arriba y abajo) va el mismo video difuminado, con los bordes fundidos. Los momentos con audio original NO se avisan
// (sin etiqueta ni cambio de color) y su audio entra y sale con desvanecido.
// ResumenNarrado.tsx es el formato anterior: lo usan los videos ya hechos.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio, Video } from '@remotion/media';
import { loadFont as cargarTitulo } from '@remotion/google-fonts/LilitaOne';
import { loadFont as cargarTexto } from '@remotion/google-fonts/Nunito';
import type { NarrationLine, Word } from './narration';
import { esOriginal, FPS, lineaDeTiempo, type Linea, type Tomas } from './guion';

const { fontFamily: FUENTE_TITULO } = cargarTitulo();
const { fontFamily: TEXTO } = cargarTexto('normal', { weights: ['900'] });

const ACENTO = '#FFD23F'; // amarillo: título y palabra que se dice
const COMENTARIO = '#FF7AC6'; // rosa: opiniones del narrador
const TINTA = '#170B2E'; // contornos

// El video: todo el ancho. El 16:9 se recorta de los lados (nunca se estira: salen personas reales).
const MARCO = { top: 330, height: 1180, fundido: 90 };

// Reparte el tiempo de la frase entre sus tomas: los clips duran lo suyo (o menos), las capturas llenan el resto.
const repartir = (lista: number[][], frames: number) => {
  const total = frames / FPS;
  const clips = lista.filter((t) => t.length === 2);
  const capturas = lista.length - clips.length;
  const durClips = clips.reduce((a, t) => a + t[1], 0);
  const tCapturas = capturas ? Math.min(total, Math.max(1.0 * capturas, total - durClips)) : 0;
  const tClips = total - tCapturas;
  const escala = durClips ? tClips / durClips : 0;
  let cursor = 0;
  return lista.map((t, i) => {
    const seg = t.length === 2 ? t[1] * escala : tCapturas / capturas;
    const from = Math.round(cursor * FPS);
    cursor += seg;
    const to = i === lista.length - 1 ? frames : Math.round(cursor * FPS);
    return { t, i, from, frames: Math.max(1, to - from), velocidad: t.length === 2 && escala > 1 ? 1 / escala : 1 };
  });
};

const Toma: React.FC<{ src: string; esClip: boolean; conAudio?: boolean; frames: number; velocidad: number; foco: number; audio?: number }> = ({
  src,
  esClip,
  conAudio = false,
  frames,
  velocidad,
  foco,
  audio = 0,
}) => {
  const frame = useCurrentFrame();
  const golpe = interpolate(frame, [0, 7], [1.12, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const zoom = golpe * interpolate(frame, [0, frames], [1.0, esClip ? 1.05 : 1.1]);
  const destello = interpolate(frame, [0, 4], [0.28, 0], { extrapolateRight: 'clamp' });
  const estilo: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${foco * 100}% 50%` };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ scale: String(zoom) }}>
        {esClip ? (
          <Video src={staticFile(src)} muted={!conAudio} volume={(f) => interpolate(f, [0, 4, Math.max(5, audio - 9), Math.max(6, audio)], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} playbackRate={velocidad} objectFit="cover" style={estilo} />
        ) : (
          <Img src={staticFile(src)} style={estilo} />
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'white', opacity: destello }} />
    </AbsoluteFill>
  );
};

// Fondo: la misma toma, agrandada y difuminada. Se dibuja a un cuarto de tamaño y se escala (render más rápido).
const Difuminado: React.FC<{ src: string; esClip: boolean; velocidad: number; foco: number }> = ({ src, esClip, velocidad, foco }) => {
  const estilo: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${foco * 100}% 50%` };
  return (
    <div style={{ position: 'absolute', width: 270, height: 480, transform: 'scale(4)', transformOrigin: '0 0' }}>
      <div style={{ width: '100%', height: '100%', filter: 'blur(11px) saturate(1.25)', scale: '1.2' }}>
        {esClip ? <Video src={staticFile(src)} muted playbackRate={velocidad} objectFit="cover" style={estilo} /> : <Img src={staticFile(src)} style={estilo} />}
      </div>
    </div>
  );
};

const Titulo: React.FC<{ texto: string }> = ({ texto }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = spring({ frame, fps, config: { damping: 9, stiffness: 140 } });
  const bamboleo = Math.sin(frame / 22) * 1.2;
  return (
    <div
      style={{
        position: 'absolute',
        top: 232,
        left: 30,
        right: 30,
        textAlign: 'center',
        fontFamily: FUENTE_TITULO,
        fontSize: Math.min(84, Math.floor(980 / (texto.length * 0.64))),
        whiteSpace: 'nowrap',
        color: ACENTO,
        lineHeight: 1,
        WebkitTextStroke: `14px ${TINTA}`,
        paintOrder: 'stroke fill',
        textShadow: `0 8px 0 ${TINTA}`,
        rotate: `${-2.5 + bamboleo}deg`,
        scale: String(interpolate(entra, [0, 1], [0.4, 1])),
        opacity: Math.min(1, entra * 2),
      }}
    >
      {texto}
    </div>
  );
};

// Subtítulos estilo redes: grupos cortos, la palabra actual resaltada.
const MAX_PALABRAS = 4;
const paginas = (words: Word[]): Word[][] => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= MAX_PALABRAS || /[.,:;?!…]$/.test(w.text)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
};

type Estilo = 'historia' | 'comentario';
const Subtitulos: React.FC<{ words: Word[]; estilo: Estilo }> = ({ words, estilo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pags = paginas(words);
  let index = -1;
  pags.forEach((p, i) => {
    if (t >= p[0].start - 0.05) index = i;
  });
  if (index < 0) return null;
  const pag = pags[index];
  const pop = spring({ frame: frame - Math.round((pag[0].start - 0.05) * fps), fps, config: { damping: 12, stiffness: 220 } });
  const etiqueta = estilo !== 'historia';
  const fondo = COMENTARIO;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 470, paddingLeft: 60, paddingRight: 160 }}>
      <div
        style={{
          maxWidth: 860,
          textAlign: 'center',
          fontSize: etiqueta ? 68 : 78,
          fontWeight: 900,
          lineHeight: 1.12,
          scale: String(0.8 + 0.2 * pop),
          rotate: `${estilo === 'comentario' ? -2.5 : 0}deg`,
          ...(etiqueta
            ? { background: fondo, borderRadius: 30, padding: '12px 22px 16px', boxShadow: `0 10px 0 ${TINTA}, 0 16px 30px rgba(0,0,0,0.45)`, border: `6px solid ${TINTA}` }
            : { textShadow: '0 8px 0 rgba(0,0,0,0.35), 0 12px 30px rgba(0,0,0,0.5)' }),
        }}
      >
        {pag.map((w, i) => {
          const activa = t >= w.start - 0.03 && (t < w.end + 0.08 || i === pag.length - 1);
          const colorActiva = estilo === 'historia' ? ACENTO : '#FFFFFF';
          const contorno: React.CSSProperties = etiqueta && !(activa && estilo === 'comentario') ? {} : { WebkitTextStroke: `12px ${TINTA}`, paintOrder: 'stroke fill' };
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                margin: '0 22px', // con 1.05 la palabra resaltada larga no se come el espacio (2026-12-10)
                color: activa ? colorActiva : etiqueta ? TINTA : '#FFFFFF',
                scale: activa ? '1.05' : '1',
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

export const ResumenDifuminado: React.FC<{
  idVoz: string; // carpeta de public/voiceover/
  narracion: NarrationLine[];
  guion: Linea[];
  titulo: string;
  tomas: Tomas;
  // Parte de abajo del video que se deja fuera del marco (0–0.3), para originales con subtítulos quemados (2026-12-10).
  recorteAbajo?: number;
  // Capa opcional entre el video y el título/subtítulos (la cuenta regresiva de CortoSuspenso, 2026-12-11).
  encima?: React.ReactNode;
}> = ({ idVoz, narracion, guion, titulo, tomas, recorteAbajo = 0, encima }) => {
  const tl = lineaDeTiempo(guion, narracion);
  const mascara = `linear-gradient(180deg, transparent 0, #000 ${MARCO.fundido}px, #000 calc(100% - ${MARCO.fundido}px), transparent 100%)`;
  // Todas las tomas en orden, con su sitio en la línea de tiempo: se dibujan dos veces (fondo y frente).
  const piezas = tl.flatMap((l, k) => {
    const foco = tomas.foco?.[l.file] ?? 0.5;
    if (l.original) {
      const g = guion.find((x) => x.file === l.file);
      const audio = g && esOriginal(g) ? Math.round(g.original[1] * FPS) : l.durationInFrames;
      // Si el video abre con un momento original (cortos, 2026-12-11), arranca en el cuadro 0: sin negro al inicio
      return [{ key: l.file, from: k === 0 ? 0 : l.from, dur: l.durationInFrames + (k === 0 ? l.from : 0), src: `clips/${tomas.carpeta}/${l.file}.mp4`, esClip: true, conAudio: true, velocidad: 1, foco, audio }];
    }
    return repartir(tomas.tomas[l.file] ?? [], l.durationInFrames).map((s) => ({
      key: `${l.file}-${s.i}`,
      from: k === 0 && s.i === 0 ? 0 : l.from + s.from,
      dur: k === 0 && s.i === 0 ? s.frames + l.from : s.frames,
      src: s.t.length === 2 ? `clips/${tomas.carpeta}/${l.file}-${s.i}.mp4` : `imagenes/${tomas.carpeta}/${l.file}-${s.i}.jpg`,
      esClip: s.t.length === 2,
      conAudio: false,
      velocidad: s.velocidad,
      foco,
      audio: 0,
    }));
  });
  return (
    <AbsoluteFill style={{ fontFamily: TEXTO, background: '#000' }}>
      {piezas.map((p) => (
        <Sequence key={`f-${p.key}`} from={p.from} durationInFrames={p.dur} name={`Fondo ${p.key}`}>
          <Difuminado src={p.src} esClip={p.esClip} velocidad={p.velocidad} foco={p.foco} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: 'rgba(0,0,0,0.12)' }} />

      <div style={{ position: 'absolute', left: 0, right: 0, top: MARCO.top, height: MARCO.height, overflow: 'hidden', maskImage: mascara, WebkitMaskImage: mascara }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: MARCO.height / (1 - recorteAbajo) }}>
          {piezas.map((p) => (
            <Sequence key={p.key} from={p.from} durationInFrames={p.dur} name={p.key}>
              <Toma src={p.src} esClip={p.esClip} conAudio={p.conAudio} frames={p.dur} velocidad={p.velocidad} foco={p.foco} audio={p.audio} />
            </Sequence>
          ))}
        </div>
        {/* Sombra abajo para que los subtítulos se lean encima del video */}
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.45) 100%)' }} />
      </div>
      {encima}
      <Titulo texto={titulo} />

      {tl.map((l) => (
        <Sequence key={`sub-${l.file}`} from={l.from} durationInFrames={l.durationInFrames} name={`Voz ${l.file}`}>
          {!l.original && <Audio src={staticFile(`voiceover/${idVoz}/${l.file}.wav`)} />}
          <Subtitulos words={l.words} estilo={l.comentario ? 'comentario' : 'historia'} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
