// Formato corto "¿Qué pasó?" (prueba del 2026-12-11): un solo momento de cualquier video en 30–45 s. Es el mismo
// fondo difuminado de ResumenDifuminado más una pausa: durante la frase PREGUNTA la imagen está congelada (una sola
// captura en tomas.json), se oscurece un poco y corre una cuenta regresiva 3-2-1 antes de la revelación.
// La duración termina justo al acabar la última frase (sin cola) para que el corto empate con el gancho y se repita.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as cargarTitulo } from '@remotion/google-fonts/LilitaOne';
import type { NarrationLine } from './narration';
import { lineaDeTiempo, type Linea, type Tomas } from './guion';
import { ResumenDifuminado } from './ResumenDifuminado';

const { fontFamily: FUENTE } = cargarTitulo();
const ACENTO = '#FFD23F';
const TINTA = '#170B2E';

export const duracionCorto = (guion: Linea[], voz: NarrationLine[]) => {
  const tl = lineaDeTiempo(guion, voz);
  const u = tl[tl.length - 1];
  return u.from + u.durationInFrames;
};

const Cuenta: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const paso = frames / 3;
  const n = 3 - Math.min(2, Math.floor(frame / paso));
  const inicioPaso = Math.floor(frame / paso) * paso;
  const pop = spring({ frame: frame - inicioPaso, fps, config: { damping: 10, stiffness: 200 } });
  const avance = interpolate(frame, [0, frames], [0, 1], { extrapolateRight: 'clamp' });
  const entra = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const R = 120;
  const C = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{ opacity: entra }}>
      {/* Oscurece la imagen congelada para que destaque la cuenta */}
      <AbsoluteFill style={{ background: 'rgba(0,0,0,0.38)' }} />
      <div style={{ position: 'absolute', left: 540 - 150, top: 700, width: 300, height: 300 }}>
        <svg width={300} height={300} style={{ position: 'absolute', inset: 0, rotate: '-90deg' }}>
          <circle cx={150} cy={150} r={R} fill="rgba(23,11,46,0.55)" stroke="rgba(255,255,255,0.25)" strokeWidth={22} />
          <circle cx={150} cy={150} r={R} fill="none" stroke={ACENTO} strokeWidth={22} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * avance} />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FUENTE,
            fontSize: 190,
            color: '#FFFFFF',
            WebkitTextStroke: `14px ${TINTA}`,
            paintOrder: 'stroke fill',
            scale: String(0.6 + 0.4 * pop),
          }}
        >
          {n}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const CortoSuspenso: React.FC<{
  idVoz: string;
  narracion: NarrationLine[];
  guion: Linea[];
  titulo: string;
  tomas: Tomas;
  pregunta: string; // file de la frase con la pausa
  recorteAbajo?: number;
}> = ({ pregunta, ...props }) => {
  const tl = lineaDeTiempo(props.guion, props.narracion);
  const p = tl.find((l) => l.file === pregunta);
  if (!p) throw new Error(`No encuentro la frase de la pregunta: ${pregunta}`);
  // La cuenta va entre el video y los subtítulos: oscurece la imagen congelada sin tapar el texto de la pregunta.
  return (
    <ResumenDifuminado
      {...props}
      encima={
        <Sequence from={p.from} durationInFrames={p.durationInFrames} name="Cuenta regresiva">
          <Cuenta frames={p.durationInFrames} />
        </Sequence>
      }
    />
  );
};
