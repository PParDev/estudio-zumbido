// Formato difuminado (2026-12-09, a pedido del usuario: "como los resúmenes de Alejo"). El capítulo va a todo lo ancho y,
// donde no alcanza (arriba y abajo), la misma toma agrandada y difuminada, con los bordes fundidos. Sin tarjeta ni
// fondo de mar. Cortes con golpe de zoom y destello; título tipo calcomanía; subtítulos encima de la parte de abajo del
// capítulo; los comentarios en etiqueta verde agua. Mismas reglas de Bob: cero audio original, bucle de música de cierre.
// ResumenComentado.tsx es el formato anterior: lo usan los videos ya hechos.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Video } from '@remotion/media';
import { loadFont as cargarTitulo } from '@remotion/google-fonts/LilitaOne';
import { loadFont as cargarTexto } from '@remotion/google-fonts/Nunito';
import { Narration, timeline, type NarrationLine } from './narration';
import { FondoMusical } from './FondoMusical';
import { FPS, type Linea, type Tomas } from './ResumenComentado';

const { fontFamily: FUENTE_TITULO } = cargarTitulo();
const { fontFamily: TEXTO } = cargarTexto('normal', { weights: ['900'] });

const ACENTO = '#FFD23F';
const ACENTO_COMENTARIO = '#5EE6D8';
const TINTA = '#0A2236';

// El capítulo a todo lo ancho, sin estirar (el 4:3/16:9 se recorta de los lados)
const MARCO = { top: 330, height: 1180, fundido: 90 };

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

const estilo: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'cover' };

const Toma: React.FC<{ src: string; esClip: boolean; frames: number; velocidad: number }> = ({ src, esClip, frames, velocidad }) => {
  const frame = useCurrentFrame();
  const golpe = interpolate(frame, [0, 7], [1.12, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const zoom = golpe * interpolate(frame, [0, frames], [1.0, esClip ? 1.05 : 1.1]);
  const destello = interpolate(frame, [0, 4], [0.28, 0], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ scale: String(zoom) }}>
        {esClip ? <Video src={staticFile(src)} muted playbackRate={velocidad} objectFit="cover" style={estilo} /> : <Img src={staticFile(src)} style={estilo} />}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'white', opacity: destello }} />
    </AbsoluteFill>
  );
};

// Fondo: la misma toma agrandada y difuminada; se dibuja a un cuarto de tamaño y se escala (render más rápido)
const Difuminado: React.FC<{ src: string; esClip: boolean; velocidad: number }> = ({ src, esClip, velocidad }) => (
  <div style={{ position: 'absolute', width: 270, height: 480, transform: 'scale(4)', transformOrigin: '0 0' }}>
    <div style={{ width: '100%', height: '100%', filter: 'blur(11px) saturate(1.25)', scale: '1.2' }}>
      {esClip ? <Video src={staticFile(src)} muted playbackRate={velocidad} objectFit="cover" style={estilo} /> : <Img src={staticFile(src)} style={estilo} />}
    </div>
  </div>
);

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

export const ResumenDifuminado: React.FC<{
  idVoz: string;
  narracion: NarrationLine[];
  guion: Linea[];
  titulo: string;
  tomas: Tomas;
  musica?: { archivo: string; volumen: number };
  formatoVoz?: 'mp3' | 'wav'; // wav = voz plancton (por omisión desde 2026-12-09); mp3 = voz vieja de ElevenLabs
}> = ({ idVoz, narracion, guion, titulo, tomas, musica, formatoVoz = 'wav' }) => {
  const tl = timeline(narracion, FPS);
  const esComentario = (file: string) => guion.find((l) => l.file === file)?.comentario ?? false;
  const mascara = `linear-gradient(180deg, transparent 0, #000 ${MARCO.fundido}px, #000 calc(100% - ${MARCO.fundido}px), transparent 100%)`;
  const piezas = tl.flatMap((l, k) =>
    repartir(tomas.tomas[l.file] ?? [], l.durationInFrames).map((s) => ({
      key: `${l.file}-${s.i}`,
      // La primera toma arranca en el fotograma 0 (la voz entra 0.2 s después)
      from: k === 0 && s.i === 0 ? 0 : l.from + s.from,
      dur: k === 0 && s.i === 0 ? s.frames + l.from : s.frames,
      src: s.t.length === 2 ? `clips/${tomas.carpeta}/${l.file}-${s.i}.mp4` : `imagenes/${tomas.carpeta}/${l.file}-${s.i}.jpg`,
      esClip: s.t.length === 2,
      velocidad: s.velocidad,
    })),
  );
  return (
    <AbsoluteFill style={{ fontFamily: TEXTO, background: '#000' }}>
      {piezas.map((p) => (
        <Sequence key={`f-${p.key}`} from={p.from} durationInFrames={p.dur} name={`Fondo ${p.key}`}>
          <Difuminado src={p.src} esClip={p.esClip} velocidad={p.velocidad} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: 'rgba(0,0,0,0.12)' }} />

      <div style={{ position: 'absolute', left: 0, right: 0, top: MARCO.top, height: MARCO.height, overflow: 'hidden', maskImage: mascara, WebkitMaskImage: mascara }}>
        {piezas.map((p) => (
          <Sequence key={p.key} from={p.from} durationInFrames={p.dur} name={p.key}>
            <Toma src={p.src} esClip={p.esClip} frames={p.dur} velocidad={p.velocidad} />
          </Sequence>
        ))}
        {/* Sombra abajo para que los subtítulos se lean encima del capítulo */}
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.45) 100%)' }} />
      </div>
      <Titulo texto={titulo} />

      <FondoMusical archivo={musica?.archivo} volumen={musica?.volumen} />
      <Narration
        id={idVoz}
        lines={narracion}
        accent={ACENTO}
        accentFor={(file) => (esComentario(file) ? ACENTO_COMENTARIO : ACENTO)}
        etiquetaFor={esComentario}
        captionsBottom={470}
        captionsPad={() => [60, 160]}
        formato={formatoVoz}
      />
    </AbsoluteFill>
  );
};
