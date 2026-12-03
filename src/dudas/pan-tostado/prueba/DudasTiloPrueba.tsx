// Composición "DudasTiloPrueba": prueba del motor de caricatura y de Tilo (canal dudas), 1080 × 1920 a 30 fps, 8 s.
// Sin audio ni texto: solo la imagen (ver prueba/cocina.ts).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Lienzo } from '../motor/Lienzo';
import { DURACION, FPS, montarCocina } from './cocina';

export const ANCHO = 1080;
export const ALTO = 1920;
export { FPS };
export const CUADROS = Math.round(DURACION * FPS);

export const DudasTiloPrueba: React.FC = () => {
  const cuadro = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#F7E7C6' }}>
      <Lienzo cuadro={cuadro} ancho={ANCHO} alto={ALTO} montar={montarCocina} />
    </AbsoluteFill>
  );
};
