// Plantilla del canal: resumen narrado en vertical de un video horizontal.
// - Título tipo calcomanía arriba, en una línea.
// - El video en una tarjeta redondeada casi a todo lo ancho. El cuadro 16:9 se RECORTA de los lados (nunca se estira:
//   salen personas reales). `foco` en tomas.json mueve el recorte por frase.
// - Narrador con voz de Plancton (prueba); clips cortos sin audio y capturas según tomas.json.
// - Momentos originales: el narrador se calla y se oye el video unos segundos (tarjeta con borde rojo y etiqueta).
// - Subtítulos palabra por palabra debajo de la tarjeta; los comentarios del narrador, en una etiqueta de color.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio, Video } from '@remotion/media';
import { loadFont as cargarTitulo } from '@remotion/google-fonts/LilitaOne';
import { loadFont as cargarTexto } from '@remotion/google-fonts/Nunito';
import type { NarrationLine, Word } from './narration';
import { FPS, lineaDeTiempo, type Linea, type Tomas, type Tramo } from './guion';

const { fontFamily: FUENTE_TITULO } = cargarTitulo();
const { fontFamily: TEXTO } = cargarTexto('normal', { weights: ['900'] });

const ACENTO = '#FFD23F'; // amarillo: título y palabra que se dice
const COMENTARIO = '#FF7AC6'; // rosa: opiniones del narrador
const ORIGINAL = '#FF3B3B'; // rojo: momentos con el audio original
const TINTA = '#170B2E'; // contornos

// La tarjeta ocupa casi toda la zona segura (y 330–1490): el usuario pidió más video en pantalla aunque se recorte
// más de los lados (2026-12-05). Los subtítulos van encima de la parte de abajo del video.
const MARCO = { top: 330, height: 1160, lado: 14, borde: 10 };

const azar = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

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

const Toma: React.FC<{ src: string; esClip: boolean; conAudio?: boolean; frames: number; velocidad: number; foco: number }> = ({
  src,
  esClip,
  conAudio = false,
  frames,
  velocidad,
  foco,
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
          <Video src={staticFile(src)} muted={!conAudio} playbackRate={velocidad} objectFit="cover" style={estilo} />
        ) : (
          <Img src={staticFile(src)} style={estilo} />
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'white', opacity: destello }} />
    </AbsoluteFill>
  );
};

// Fondo propio: degradado nocturno con manchas de luz que se mueven, trama de puntos y destellos.
export const Fondo: React.FC = () => {
  const frame = useCurrentFrame();
  const colores = ['rgba(255,80,170,0.30)', 'rgba(70,200,255,0.26)', 'rgba(255,200,60,0.20)', 'rgba(150,90,255,0.30)'];
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(170deg, #2A0F57 0%, #1A0B3D 50%, #0B0820 100%)', overflow: 'hidden' }}>
      {colores.map((c, i) => {
        const cx = 540 + Math.sin(frame / (80 + i * 17) + i * 2.1) * 460;
        const cy = 200 + i * 470 + Math.cos(frame / (95 + i * 11) + i) * 140;
        const w = 760 + azar(i) * 300;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: cx - w / 2,
              top: cy - w / 2,
              width: w,
              height: w,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${c}, rgba(0,0,0,0) 65%)`,
            }}
          />
        );
      })}
      {/* Trama de puntos que se desliza muy lento */}
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.09) 2.2px, transparent 2.6px)',
          backgroundSize: '34px 34px',
          backgroundPosition: `${frame * 0.4}px ${frame * 0.25}px`,
        }}
      />
      {/* Destellos (estrellitas de cuatro puntas) que titilan */}
      {Array.from({ length: 14 }).map((_, i) => {
        const x = 40 + azar(i * 3.3) * 1000;
        const y = 60 + azar(i * 5.1) * 1800;
        const s = 14 + azar(i * 7.7) * 22;
        const brillo = 0.25 + 0.75 * Math.max(0, Math.sin(frame / (14 + azar(i) * 18) + i * 1.7));
        return (
          <svg key={i} width={s} height={s} viewBox="0 0 20 20" style={{ position: 'absolute', left: x, top: y, opacity: brillo * 0.8, rotate: `${frame * 0.6 + i * 20}deg` }}>
            <path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0 Z" fill="#FFF3C4" />
          </svg>
        );
      })}
    </AbsoluteFill>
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

type Estilo = 'historia' | 'comentario' | 'original';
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
  const fondo = estilo === 'comentario' ? COMENTARIO : '#FFFFFF';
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
          rotate: `${estilo === 'comentario' ? -2.5 : estilo === 'original' ? 2 : 0}deg`,
          ...(etiqueta
            ? { background: fondo, borderRadius: 30, padding: '12px 22px 16px', boxShadow: `0 10px 0 ${TINTA}, 0 16px 30px rgba(0,0,0,0.45)`, border: `6px solid ${TINTA}` }
            : { textShadow: '0 8px 0 rgba(0,0,0,0.35), 0 12px 30px rgba(0,0,0,0.5)' }),
        }}
      >
        {pag.map((w, i) => {
          const activa = t >= w.start - 0.03 && (t < w.end + 0.08 || i === pag.length - 1);
          const colorActiva = estilo === 'historia' ? ACENTO : estilo === 'comentario' ? '#FFFFFF' : ORIGINAL;
          const contorno: React.CSSProperties = etiqueta && !(activa && estilo === 'comentario') ? {} : { WebkitTextStroke: `12px ${TINTA}`, paintOrder: 'stroke fill' };
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                margin: '0 16px',
                color: activa ? colorActiva : etiqueta ? TINTA : '#FFFFFF',
                scale: activa ? '1.08' : '1',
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

// Etiqueta sobre la tarjeta durante un momento original
const EtiquetaOriginal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = spring({ frame, fps, config: { damping: 10, stiffness: 180 } });
  const parpadeo = Math.sin(frame / 4) > 0 ? 1 : 0.35;
  return (
    <div
      style={{
        position: 'absolute',
        // Dentro de la tarjeta (arriba a la izquierda) para no tapar el título
        top: MARCO.top + 28,
        left: 44,
        rotate: '-4deg',
        scale: String(entra),
        background: ORIGINAL,
        color: 'white',
        fontSize: 40,
        fontWeight: 900,
        padding: '6px 18px 8px',
        borderRadius: 16,
        border: `5px solid ${TINTA}`,
        boxShadow: `0 7px 0 ${TINTA}`,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <span style={{ width: 20, height: 20, borderRadius: '50%', background: 'white', opacity: parpadeo }} />
      AUDIO ORIGINAL
    </div>
  );
};

const fuerza = (frame: number, tl: Tramo[], que: (t: Tramo) => boolean) =>
  Math.max(
    0,
    ...tl.filter(que).map((l) =>
      Math.min(
        interpolate(frame, [l.from, l.from + 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
        interpolate(frame, [l.from + l.durationInFrames - 8, l.from + l.durationInFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
      ),
    ),
  );

export const ResumenNarrado: React.FC<{
  idVoz: string; // carpeta de public/voiceover/
  narracion: NarrationLine[];
  guion: Linea[];
  titulo: string;
  tomas: Tomas;
}> = ({ idVoz, narracion, guion, titulo, tomas }) => {
  const frame = useCurrentFrame();
  const tl = lineaDeTiempo(guion, narracion);
  const ladeo = fuerza(frame, tl, (l) => l.comentario);
  const enOriginal = fuerza(frame, tl, (l) => l.original);
  const flota = Math.sin(frame / 45) * 6;
  const giro = Math.sin(frame / 70) * 0.5 - 1.6 * ladeo;
  const colorBorde = enOriginal > 0.5 ? ORIGINAL : ACENTO;
  return (
    <AbsoluteFill style={{ fontFamily: TEXTO }}>
      <Fondo />
      <Titulo texto={titulo} />

      <div
        style={{
          position: 'absolute',
          left: MARCO.lado,
          right: MARCO.lado,
          top: MARCO.top,
          height: MARCO.height,
          translate: `0 ${flota}px`,
          rotate: `${giro}deg`,
          scale: String(1 + 0.02 * enOriginal),
          borderRadius: 42,
          overflow: 'hidden',
          background: '#000',
          border: `${MARCO.borde}px solid ${colorBorde}`,
          boxShadow: `0 0 0 6px ${TINTA}, 0 22px 0 rgba(10,4,25,0.6), 0 30px 60px rgba(0,0,0,0.5)`,
        }}
      >
        {tl.map((l, k) => {
          const foco = tomas.foco?.[l.file] ?? 0.5;
          if (l.original) {
            return (
              <Sequence key={l.file} from={l.from} durationInFrames={l.durationInFrames} name={`Original ${l.file}`}>
                <Toma src={`clips/${tomas.carpeta}/${l.file}.mp4`} esClip conAudio frames={l.durationInFrames} velocidad={1} foco={foco} />
              </Sequence>
            );
          }
          return repartir(tomas.tomas[l.file] ?? [], l.durationInFrames).map((s) => (
            <Sequence
              key={`${l.file}-${s.i}`}
              from={k === 0 && s.i === 0 ? 0 : l.from + s.from}
              durationInFrames={k === 0 && s.i === 0 ? s.frames + l.from : s.frames}
              name={`${l.file}-${s.i}`}
            >
              <Toma
                src={s.t.length === 2 ? `clips/${tomas.carpeta}/${l.file}-${s.i}.mp4` : `imagenes/${tomas.carpeta}/${l.file}-${s.i}.jpg`}
                esClip={s.t.length === 2}
                frames={s.frames}
                velocidad={s.velocidad}
                foco={foco}
              />
            </Sequence>
          ));
        })}
        {/* Sombra en la parte de abajo para que los subtítulos se lean encima del video */}
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(10,4,25,0.55) 100%)' }} />
      </div>

      {tl.map((l) => (
        <Sequence key={`sub-${l.file}`} from={l.from} durationInFrames={l.durationInFrames} name={`Voz ${l.file}`}>
          {!l.original && <Audio src={staticFile(`voiceover/${idVoz}/${l.file}.wav`)} />}
          {l.original && <EtiquetaOriginal />}
          <Subtitulos words={l.words} estilo={l.original ? 'original' : l.comentario ? 'comentario' : 'historia'} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
