// Plantilla de los videos del canal: resumen comentado de un capítulo, con estilo "bajo el mar" vivo (no de
// presentación): fondo con luces de agua, algas y burbujas en capas; el episodio en una tarjeta que flota y se mece;
// cortes con golpe de zoom; título tipo calcomanía; subtítulos con contorno y comentarios en una etiqueta de color.
// - Título arriba (el nombre del episodio con una ligera variación), siempre en una línea.
// - El episodio casi a todo lo ancho (un poco recortado de los lados y estirado hacia abajo), con clips cortos sin
//   audio y capturas según tomas.json.
// - Voz del narrador (ElevenLabs) y fondo musical propio muy bajito.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Video } from '@remotion/media';
import { loadFont as cargarTitulo } from '@remotion/google-fonts/LilitaOne';
import { loadFont as cargarTexto } from '@remotion/google-fonts/Nunito';
import { Narration, timeline, type NarrationLine, type TimedLine } from './narration';
import { FondoMusical } from './FondoMusical';

const { fontFamily: FUENTE_TITULO } = cargarTitulo();
const { fontFamily: TEXTO } = cargarTexto('normal', { weights: ['900'] });

export const FPS = 30;
const ACENTO = '#FFD23F';
const ACENTO_COMENTARIO = '#5EE6D8'; // las frases de opinión del narrador
const TINTA = '#0A2236'; // contornos

// Frase del guion: `text` es el subtítulo, `tts` (opcional) lo que se manda a la voz con marcas de tono,
// `comentario` marca las frases de opinión del narrador.
export type Linea = { file: string; text: string; tts?: string; pause: number; comentario?: boolean };
// tomas.json: por frase, [segundo] = captura fija; [segundo, duración] = clip sin audio
export type Tomas = { carpeta: string; tomas: Record<string, number[][]> };

// Tarjeta del episodio: casi todo el ancho (deja aire para que se pueda mecer sin cortarse)
const MARCO = { top: 340, height: 900, lado: 22 };
// Cuánto del ancho original se ve (el resto se recorta parejo de los dos lados). Con 0.8 la imagen queda ~20 % más
// alta que su proporción real: un estirado leve, aceptado por el usuario.
const VISIBLE = 0.8;

// Azar con semilla (mismo resultado en cada render)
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
  const escala = durClips ? tClips / durClips : 0; // < 1 recorta los clips; > 1 (solo sin capturas) los alenta
  let cursor = 0;
  return lista.map((t, i) => {
    const seg = t.length === 2 ? t[1] * escala : tCapturas / capturas;
    const from = Math.round(cursor * FPS);
    cursor += seg;
    const to = i === lista.length - 1 ? frames : Math.round(cursor * FPS);
    return { t, i, from, frames: Math.max(1, to - from), velocidad: t.length === 2 && escala > 1 ? 1 / escala : 1 };
  });
};

const Toma: React.FC<{ carpeta: string; id: string; esClip: boolean; frames: number; velocidad: number }> = ({
  carpeta,
  id,
  esClip,
  frames,
  velocidad,
}) => {
  const frame = useCurrentFrame();
  // Golpe al entrar (zoom que se asienta en 7 fotogramas) + acercamiento lento durante la toma
  const golpe = interpolate(frame, [0, 7], [1.12, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const zoom = golpe * interpolate(frame, [0, frames], [1.0, esClip ? 1.05 : 1.1]);
  const destello = interpolate(frame, [0, 4], [0.28, 0], { extrapolateRight: 'clamp' });
  const lleno: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'fill' };
  return (
    <AbsoluteFill>
      {/* Más ancho que el marco y centrado: los lados sobrantes quedan fuera (recorte), el alto se estira */}
      <div style={{ position: 'absolute', top: 0, height: '100%', width: `${100 / VISIBLE}%`, left: `${-(100 / VISIBLE - 100) / 2}%`, scale: String(zoom) }}>
        {esClip ? (
          <Video src={staticFile(`clips/${carpeta}/${id}.mp4`)} muted playbackRate={velocidad} objectFit="fill" style={lleno} />
        ) : (
          <Img src={staticFile(`imagenes/${carpeta}/${id}.jpg`)} style={lleno} />
        )}
      </div>
      <AbsoluteFill style={{ background: 'white', opacity: destello }} />
    </AbsoluteFill>
  );
};

// Burbuja con brillo (se nota sobre fondo oscuro y sobre el episodio)
const Burbuja: React.FC<{ x: number; y: number; r: number; opacidad: number }> = ({ x, y, r, opacidad }) => (
  <div
    style={{
      position: 'absolute',
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      opacity: opacidad,
      border: `${Math.max(2, r * 0.12)}px solid rgba(225,248,255,0.85)`,
      background:
        'radial-gradient(circle at 32% 30%, rgba(255,255,255,0.9) 0 14%, rgba(255,255,255,0.18) 26%, rgba(180,235,255,0.08) 60%, rgba(255,255,255,0) 72%)',
      boxShadow: 'inset -4px -6px 10px rgba(120,210,240,0.25)',
    }}
  />
);

// Capa de burbujas que suben con bamboleo. `zona` limita dónde aparecen (en x) para no tapar lo importante.
const Burbujas: React.FC<{ semilla: number; cantidad: number; rMin: number; rMax: number; velocidad: number; opacidad: number; zona?: (u: number) => number }> = ({
  semilla,
  cantidad,
  rMin,
  rMax,
  velocidad,
  opacidad,
  zona = (u) => u * 1080,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: cantidad }).map((_, i) => {
        const a = azar(semilla + i * 3.1);
        const b = azar(semilla + i * 7.7);
        const r = rMin + (rMax - rMin) * azar(semilla + i * 1.3);
        const recorrido = 2100;
        const v = velocidad * (0.7 + 0.6 * b);
        const y = 1980 - ((frame * v + a * recorrido) % recorrido);
        const x = zona(a) + Math.sin(frame / (18 + 10 * b) + i) * (8 + r * 0.4);
        return <Burbuja key={i} x={x} y={y} r={r} opacidad={opacidad} />;
      })}
    </>
  );
};

// Alga que se mece desde la base
const Alga: React.FC<{ x: number; alto: number; color: string; fase: number }> = ({ x, alto, color, fase }) => {
  const frame = useCurrentFrame();
  const giro = Math.sin(frame / 38 + fase) * 6;
  return (
    <svg
      width={120}
      height={alto}
      viewBox={`0 0 120 ${alto}`}
      style={{ position: 'absolute', left: x - 60, top: 1920 - alto + 20, rotate: `${giro}deg`, transformOrigin: '60px 100%' }}
    >
      <path
        d={`M60 ${alto} C 20 ${alto * 0.75}, 100 ${alto * 0.55}, 55 ${alto * 0.35} S 85 ${alto * 0.1}, 62 0`}
        stroke={color}
        strokeWidth={26}
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
};

export const Fondo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #0B5A82 0%, #08405F 45%, #052A42 100%)', overflow: 'hidden' }}>
      {/* Luces de agua (cáusticas): manchas de luz suaves que se desplazan */}
      {Array.from({ length: 6 }).map((_, i) => {
        const cx = 540 + Math.sin(frame / (90 + i * 13) + i * 2) * 420;
        const cy = 300 + i * 280 + Math.cos(frame / (110 + i * 9) + i) * 90;
        const w = 520 + azar(i) * 300;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: cx - w / 2,
              top: cy - w * 0.3,
              width: w,
              height: w * 0.6,
              borderRadius: '50%',
              background: 'radial-gradient(ellipse at center, rgba(140,230,255,0.16), rgba(140,230,255,0) 70%)',
            }}
          />
        );
      })}
      {/* Rayos de luz desde la superficie */}
      {[120, 380, 660, 920].map((x, i) => (
        <div
          key={x}
          style={{
            position: 'absolute',
            left: x - 80,
            top: -120,
            width: 160 + i * 20,
            height: 1700,
            background: 'linear-gradient(180deg, rgba(255,255,255,0.17), rgba(255,255,255,0.04) 55%, rgba(255,255,255,0))',
            rotate: `${10 + Math.sin((frame + i * 50) / 70) * 4}deg`,
            transformOrigin: 'top center',
            opacity: 0.75 + 0.25 * Math.sin(frame / 45 + i),
          }}
        />
      ))}
      {/* Burbujas del fondo (chicas y tenues, muchas) */}
      <Burbujas semilla={11} cantidad={26} rMin={5} rMax={16} velocidad={1.6} opacidad={0.45} />
      {/* Fondo marino: arena y algas (debajo de y = 1500, zona que tapa la app: solo decoración) */}
      <svg width={1080} height={420} viewBox="0 0 1080 420" style={{ position: 'absolute', left: 0, top: 1500 }}>
        <path d="M0 180 C 200 120, 380 220, 560 170 S 900 110, 1080 170 L1080 420 L0 420 Z" fill="#0A3447" />
        <path d="M0 260 C 240 210, 460 300, 700 250 S 960 220, 1080 260 L1080 420 L0 420 Z" fill="#082A3A" />
      </svg>
      <Alga x={70} alto={420} color="#0E6B57" fase={0} />
      <Alga x={150} alto={300} color="#0B5646" fase={1.7} />
      <Alga x={960} alto={380} color="#0E6B57" fase={0.9} />
      <Alga x={1030} alto={260} color="#0B5646" fase={2.4} />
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
        // Siempre en una línea: si el título es largo, la letra se achica (≈0.64 em por letra con contorno)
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

// Cuánto "comenta" el narrador en este fotograma (0–1, con rampas de 8 fotogramas): la tarjeta se ladea un poco
const enComentario = (frame: number, tl: TimedLine[], esComentario: (f: string) => boolean) =>
  Math.max(
    0,
    ...tl
      .filter((l) => esComentario(l.file))
      .map((l) =>
        Math.min(
          interpolate(frame, [l.from, l.from + 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          interpolate(frame, [l.from + l.durationInFrames - 8, l.from + l.durationInFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
        ),
      ),
  );

export const ResumenComentado: React.FC<{
  idVoz: string; // carpeta de public/voiceover/
  narracion: NarrationLine[]; // tiempos reales de la voz (src/voiceover/<idVoz>.ts)
  guion: Linea[];
  titulo: string;
  tomas: Tomas;
  // Música de fondo: por defecto la propia (fondo-mar.mp3 a volumen 0.1). Los videos desde el 2026-11-24 usan el bucle
  // de la música de cierre (public/musica/creditos-bucle.wav, a −30 LUFS) con volumen 0.6 (≈ −4.4 dB): el usuario la
  // pidió más bajita el 2026-11-24.
  musica?: { archivo: string; volumen: number };
}> = ({ idVoz, narracion, guion, titulo, tomas, musica }) => {
  const frame = useCurrentFrame();
  const tl = timeline(narracion, FPS);
  const esComentario = (file: string) => guion.find((l) => l.file === file)?.comentario ?? false;
  const ladeo = enComentario(frame, tl, esComentario);
  // La tarjeta flota y se mece como bajo el agua; en los comentarios se ladea un poco más
  const flota = Math.sin(frame / 45) * 7;
  const giro = Math.sin(frame / 70) * 0.6 - 1.6 * ladeo;
  return (
    <AbsoluteFill style={{ fontFamily: TEXTO }}>
      <Fondo />
      <Titulo texto={titulo} />

      {/* El episodio en una tarjeta con esquinas redondeadas, borde grueso y sombra */}
      <div
        style={{
          position: 'absolute',
          left: MARCO.lado,
          right: MARCO.lado,
          top: MARCO.top,
          height: MARCO.height,
          translate: `0 ${flota}px`,
          rotate: `${giro}deg`,
          borderRadius: 42,
          overflow: 'hidden',
          background: '#000',
          border: `10px solid ${ACENTO}`,
          boxShadow: `0 0 0 6px ${TINTA}, 0 22px 0 rgba(3,20,32,0.55), 0 30px 60px rgba(0,0,0,0.5)`,
        }}
      >
        {tl.map((l, k) =>
          repartir(tomas.tomas[l.file] ?? [], l.durationInFrames).map((s) => (
            // La primera toma arranca en el fotograma 0 (la voz entra 0.2 s después): así no hay tarjeta negra al inicio
            <Sequence
              key={`${l.file}-${s.i}`}
              from={k === 0 && s.i === 0 ? 0 : l.from + s.from}
              durationInFrames={k === 0 && s.i === 0 ? s.frames + l.from : s.frames}
              name={`${l.file}-${s.i}`}
            >
              <Toma carpeta={tomas.carpeta} id={`${l.file}-${s.i}`} esClip={s.t.length === 2} frames={s.frames} velocidad={s.velocidad} />
            </Sequence>
          )),
        )}
      </div>

      {/* Burbujas grandes por delante, solo en las orillas para no tapar la acción ni los subtítulos */}
      <Burbujas semilla={47} cantidad={8} rMin={18} rMax={44} velocidad={2.4} opacidad={0.6} zona={(u) => (u < 0.5 ? 20 + u * 260 : 820 + (u - 0.5) * 460)} />

      <FondoMusical archivo={musica?.archivo} volumen={musica?.volumen} />
      <Narration
        id={idVoz}
        lines={narracion}
        accent={ACENTO}
        accentFor={(file) => (esComentario(file) ? ACENTO_COMENTARIO : ACENTO)}
        etiquetaFor={esComentario}
        captionsBottom={440}
        captionsPad={() => [60, 160]}
      />
    </AbsoluteFill>
  );
};
