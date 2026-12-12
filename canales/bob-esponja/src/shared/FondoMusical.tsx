// Fondo musical del canal (generado con scripts/generar-fondo.cjs, 100 % propio) en bucle, muy bajito bajo la voz,
// con entrada y salida suaves. El fondo sale a ~−15.6 LUFS; con volumen 0.1 queda ~20 dB debajo de la narración.
import React from 'react';
import { interpolate, staticFile, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';

export const FondoMusical: React.FC<{ volumen?: number; archivo?: string }> = ({
  volumen = 0.1,
  archivo = 'musica/fondo-mar.mp3',
}) => {
  const { durationInFrames, fps } = useVideoConfig();
  return (
    <Audio
      src={staticFile(archivo)}
      loop
      volume={(f) =>
        volumen *
        interpolate(f, [0, fps, durationInFrames - 1.5 * fps, durationInFrames], [0, 1, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      }
    />
  );
};
