// Miniatura del formato difuminado (2026-12-10): el fotograma acercado al personaje a todo lo ancho, el mismo
// fotograma difuminado arriba y abajo (como en el video), título enorme tipo calcomanía arriba y una etiqueta verde
// agua abajo. Lo importante va dentro de y 220–1500 (la app tapa arriba y abajo).
// Uso: npx remotion still PortadaDifuminada out/capitulos/<video>/miniatura.png
//        --props='{"imagen":"imagenes/<video>/portada.jpg","arriba":"…","abajo":"…","x":50,"zoom":1.3}'
// x (0–100): qué parte del ancho queda al centro; y (0–100): qué parte del alto; zoom: cuánto se acerca (1 = el cuadro
// completo de alto). Sin `abajo` no sale la etiqueta.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { loadFont as cargarTitulo } from '@remotion/google-fonts/LilitaOne';

const { fontFamily: FUENTE } = cargarTitulo();
const ACENTO = '#FFD23F';
const VERDE = '#5EE6D8';
const TINTA = '#0A2236';

export type PortadaDifuminadaProps = { imagen: string; arriba: string; abajo?: string; x?: number; y?: number; zoom?: number };

const MARCO = { top: 470, height: 1000, fundido: 80 };

export const PortadaDifuminada: React.FC<PortadaDifuminadaProps> = ({ imagen, arriba, abajo, x = 50, y = 50, zoom = 1.25 }) => {
  const src = staticFile(imagen);
  const mascara = `linear-gradient(180deg, transparent 0, #000 ${MARCO.fundido}px, #000 calc(100% - ${MARCO.fundido}px), transparent 100%)`;
  // Título en una o dos líneas, siempre grande
  const largo = arriba.length;
  const tamano = largo > 26 ? 112 : largo > 18 ? 128 : 150;
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      {/* Fondo: el mismo cuadro, grande, difuminado y un poco más oscuro */}
      <AbsoluteFill style={{ filter: 'blur(28px) saturate(1.4) brightness(0.75)', scale: '1.25' }}>
        <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${x}% ${y}%` }} />
      </AbsoluteFill>

      {/* El personaje, acercado, a todo lo ancho */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: MARCO.top, height: MARCO.height, overflow: 'hidden', maskImage: mascara, WebkitMaskImage: mascara }}>
        <Img
          src={src}
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${x}% ${y}%`, scale: String(zoom), transformOrigin: `${x}% ${y}%`, filter: 'saturate(1.15) contrast(1.05)' }}
        />
      </div>

      {/* Viñeta para que resalte el texto */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)' }} />

      <div
        style={{
          position: 'absolute',
          top: 225,
          left: 40,
          right: 40,
          textAlign: 'center',
          fontFamily: FUENTE,
          fontSize: tamano,
          lineHeight: 0.95,
          color: ACENTO,
          WebkitTextStroke: `${Math.round(tamano / 4.5)}px ${TINTA}`,
          paintOrder: 'stroke fill',
          textShadow: `0 14px 0 ${TINTA}, 0 24px 40px rgba(0,0,0,0.6)`,
          rotate: '-3deg',
        }}
      >
        {arriba}
      </div>

      {abajo ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1360, display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              fontFamily: FUENTE,
              fontSize: 76,
              color: TINTA,
              background: VERDE,
              border: `8px solid ${TINTA}`,
              borderRadius: 34,
              padding: '10px 36px 16px',
              rotate: '2.5deg',
              boxShadow: `0 12px 0 ${TINTA}, 0 22px 40px rgba(0,0,0,0.5)`,
              maxWidth: 900,
              textAlign: 'center',
            }}
          >
            {abajo}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
