// Buzo PROVISIONAL del canal: un boceto minimalista para probar el formato mientras se diseña el personaje real.
// Diseño propio (escafandra de latón, cara dentro de la mirilla, bufanda verde agua). No copia a nadie.
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

const LATON = '#D9A441';
const LATON_OSCURO = '#8A5A14';
const LATON_CLARO = '#F4CF7A';
const VIDRIO = '#A9E3EF';
const TRAJE = '#CDBB97';
const BUFANDA = '#1FA39A';
const TINTA = '#2B1A08';

export const Buzo: React.FC<{ hablando: boolean; size?: number }> = ({ hablando, size = 360 }) => {
  const frame = useCurrentFrame();
  const flota = Math.sin(frame / 14) * 6;
  const parpadeo = frame % 96 < 4 ? 0.15 : 1;
  const boca = hablando ? 5 + 9 * Math.abs(Math.sin(frame * 0.55)) : 3;

  // Tres burbujas que suben desde la válvula, en bucle
  const burbujas = [0, 22, 44].map((desfase, i) => {
    const t = ((frame + desfase) % 66) / 66;
    return (
      <circle
        key={i}
        cx={292 + Math.sin((frame + desfase) / 6) * 6}
        cy={interpolate(t, [0, 1], [70, -40])}
        r={5 + i * 2}
        fill="none"
        stroke="#D6F3FA"
        strokeWidth={3}
        opacity={interpolate(t, [0, 0.8, 1], [0.9, 0.6, 0])}
      />
    );
  });

  return (
    <svg width={size} height={size * (440 / 360)} viewBox="0 -50 360 440" style={{ overflow: 'visible' }}>
      <g transform={`translate(0 ${flota})`}>
        {burbujas}
        {/* Traje y hombros */}
        <path d="M30 390 C30 300 90 270 180 270 C270 270 330 300 330 390 Z" fill={TRAJE} stroke={TINTA} strokeWidth={6} />
        {/* Bufanda */}
        <path d="M95 285 Q180 320 265 285 L270 310 Q180 348 90 310 Z" fill={BUFANDA} stroke={TINTA} strokeWidth={5} />
        {/* Collar de latón con tornillos */}
        <ellipse cx={180} cy={268} rx={120} ry={34} fill={LATON} stroke={TINTA} strokeWidth={6} />
        {[-90, -45, 0, 45, 90].map((dx) => (
          <circle key={dx} cx={180 + dx} cy={268 + Math.abs(dx) * -0.12 + 10} r={7} fill={LATON_OSCURO} />
        ))}
        {/* Casco */}
        <circle cx={180} cy={150} r={122} fill={LATON} stroke={TINTA} strokeWidth={7} />
        <path d="M100 70 Q140 40 190 38" stroke={LATON_CLARO} strokeWidth={14} strokeLinecap="round" fill="none" />
        {/* Válvula de arriba */}
        <rect x={160} y={16} width={40} height={22} rx={6} fill={LATON_OSCURO} stroke={TINTA} strokeWidth={5} />
        <rect x={270} y={60} width={34} height={20} rx={6} fill={LATON_OSCURO} stroke={TINTA} strokeWidth={5} transform="rotate(35 287 70)" />
        {/* Mirillas laterales */}
        <circle cx={66} cy={160} r={22} fill={VIDRIO} stroke={LATON_OSCURO} strokeWidth={9} />
        <circle cx={294} cy={160} r={22} fill={VIDRIO} stroke={LATON_OSCURO} strokeWidth={9} />
        {/* Mirilla frontal con la cara */}
        <circle cx={180} cy={158} r={74} fill={LATON_OSCURO} stroke={TINTA} strokeWidth={6} />
        <circle cx={180} cy={158} r={60} fill={VIDRIO} />
        <g>
          {/* Cejas: una levantada (humor seco) */}
          <path d="M140 128 Q152 118 166 126" stroke={TINTA} strokeWidth={6} strokeLinecap="round" fill="none" />
          <path d="M196 130 Q208 128 222 132" stroke={TINTA} strokeWidth={6} strokeLinecap="round" fill="none" />
          <ellipse cx={154} cy={150} rx={10} ry={13 * parpadeo} fill={TINTA} />
          <ellipse cx={208} cy={150} rx={10} ry={13 * parpadeo} fill={TINTA} />
          <ellipse cx={184} cy={188} rx={14} ry={boca} fill={TINTA} />
        </g>
        <path d="M140 112 Q160 100 182 102" stroke="white" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.7} />
      </g>
    </svg>
  );
};
