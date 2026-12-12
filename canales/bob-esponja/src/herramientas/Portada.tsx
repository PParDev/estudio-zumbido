// Portada (miniatura) vertical de un video del canal: el mismo fondo de mar de la plantilla, el fotograma más llamativo
// del capítulo en una tarjeta grande y un texto corto tipo calcomanía. Todo lo importante dentro de las zonas seguras
// (y 220–1500), porque en Shorts/TikTok/Reels la app tapa arriba y abajo.
// Uso: npx remotion still Portada out/capitulos/<video>/miniatura.png --props='{"imagen":"imagenes/<video>/portada.jpg","arriba":"…","abajo":"…"}'
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { loadFont as cargarTitulo } from '@remotion/google-fonts/LilitaOne';
import { Fondo } from '../shared/ResumenComentado';

const { fontFamily: FUENTE } = cargarTitulo();
const ACENTO = '#FFD23F';
const VERDE = '#5EE6D8';
const TINTA = '#0A2236';

// completa: el fotograma a pantalla completa, sin fondo de mar ni tarjeta (el usuario la prefiere así, 2026-11-24).
// Sin `arriba` sale solo la imagen.
// x (0–100): qué parte del ancho del fotograma queda al centro en modo completa (50 = centro, 30 = más a la izquierda).
export type PortadaProps = { imagen: string; arriba?: string; abajo?: string; visible?: number; completa?: boolean; x?: number };

const Texto: React.FC<{ texto: string; color: string; tamano: number; giro: number; style?: React.CSSProperties }> = ({ texto, color, tamano, giro, style }) => (
  <div
    style={{
      position: 'absolute',
      left: 40,
      right: 40,
      textAlign: 'center',
      fontFamily: FUENTE,
      fontSize: tamano,
      lineHeight: 0.98,
      color,
      WebkitTextStroke: `${Math.round(tamano / 5)}px ${TINTA}`,
      paintOrder: 'stroke fill',
      textShadow: `0 12px 0 ${TINTA}`,
      rotate: `${giro}deg`,
      ...style,
    }}
  >
    {texto}
  </div>
);

export const Portada: React.FC<PortadaProps> = ({ imagen, arriba, abajo, visible = 0.8, completa = false, x = 50 }) =>
  completa ? (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile(imagen)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${x}% 50%` }} />
      {arriba ? <Texto texto={arriba} color={ACENTO} tamano={arriba.length > 24 ? 96 : arriba.length > 18 ? 112 : 132} giro={-3} style={{ top: 250 }} /> : null}
      {abajo ? (
        <Texto texto={abajo} color={VERDE} tamano={84} giro={2} style={{ top: 1420 }} />
      ) : null}
    </AbsoluteFill>
  ) : (
  <AbsoluteFill>
    <Fondo />
    {/* Tarjeta con el fotograma (recortado de los lados como en los videos) */}
    <div
      style={{
        position: 'absolute',
        left: 30,
        right: 30,
        top: 520,
        height: 860,
        rotate: '-1.5deg',
        borderRadius: 46,
        overflow: 'hidden',
        border: `12px solid ${ACENTO}`,
        boxShadow: `0 0 0 7px ${TINTA}, 0 24px 0 rgba(3,20,32,0.55), 0 34px 70px rgba(0,0,0,0.55)`,
        background: '#000',
      }}
    >
      <Img
        src={staticFile(imagen)}
        style={{ position: 'absolute', top: 0, height: '100%', width: `${100 / visible}%`, left: `${-(100 / visible - 100) / 2}%`, objectFit: 'fill' }}
      />
    </div>
    {arriba ? <Texto texto={arriba} color={ACENTO} tamano={arriba.length > 24 ? 96 : arriba.length > 18 ? 112 : 132} giro={-3} style={{ top: 250 }} /> : null}
    {abajo ? (
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1330, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            fontFamily: FUENTE,
            fontSize: 70,
            color: TINTA,
            background: VERDE,
            border: `7px solid ${TINTA}`,
            borderRadius: 32,
            padding: '10px 34px 16px',
            rotate: '2.5deg',
            boxShadow: `0 12px 0 ${TINTA}`,
          }}
        >
          {abajo}
        </div>
      </div>
    ) : null}
  </AbsoluteFill>
);
