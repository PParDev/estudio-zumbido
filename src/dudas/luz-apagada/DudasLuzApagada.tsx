// Composición "DudasLuzApagada" (canales/dudas/videos/luz-apagada/guion.md): 1080 × 1920 a 30 fps, 1878 cuadros
// (62.6 s). Canal dudas: caricatura 3D en tercera persona con Tilo (motor/ y tilo/ de esta carpeta).
// Capas: escena 3D (video/escena.ts, con los sellos de gis dentro) → pregunta arriba → subtítulos (~68 %).
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { Audio } from '@remotion/media';
import { Lienzo } from './motor/Lienzo';
import { montarLuzApagada } from './video/escena';
import { fuente, Pregunta, RUTA_PALABRAS, Subtitulos, type Frase } from './video/Textos';
import { CUADROS, FPS } from './video/tiempos';

export const ANCHO = 1080;
export const ALTO = 1920;
export { CUADROS, FPS };

export const AUDIO = 'audio/dudas/luz-apagada/mezcla.wav';

export const DudasLuzApagada: React.FC = () => {
  const cuadro = useCurrentFrame();
  const [handle] = useState(() => delayRender('Fuente (Fredoka) y palabras.json'));
  const [frases, setFrases] = useState<Frase[]>([]);
  useEffect(() => {
    const palabras = fetch(staticFile(RUTA_PALABRAS))
      .then((r) => (r.ok ? (r.json() as Promise<{ frases?: Frase[] }>) : { frases: [] }))
      .then((j) => setFrases((j.frases ?? []).filter((f) => f.palabras && f.palabras.length > 0)))
      .catch(() => setFrases([]));
    Promise.all([fuente.waitUntilDone(), palabras])
      .then(() => continueRender(handle))
      .catch((e: unknown) => {
        throw e;
      });
  }, [handle]);

  const hayAudio = getStaticFiles().some((f) => f.name === AUDIO);
  return (
    <AbsoluteFill style={{ background: '#D3C4F0' }}>
      {hayAudio ? <Audio src={staticFile(AUDIO)} /> : null}
      <Lienzo cuadro={cuadro} ancho={ANCHO} alto={ALTO} montar={montarLuzApagada} />
      <Pregunta cuadro={cuadro} ancho={ANCHO} alto={ALTO} />
      <Subtitulos cuadro={cuadro} frases={frases} ancho={ANCHO} alto={ALTO} />
    </AbsoluteFill>
  );
};
