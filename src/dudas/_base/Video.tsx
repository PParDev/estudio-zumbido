// Armado de un video de `dudas`: 1080 × 1920 a 30 fps. Capas: escena 3D (con los sellos de gis dentro) → pregunta
// arriba → subtítulos. Salió de src/dudas/nube/DudasNube.tsx (que no la usa). Carga la fuente y palabras.json antes
// del primer cuadro; si falta mezcla.wav, el video sale mudo (sirve para animar antes de que esté la voz).
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { Audio } from '@remotion/media';
import { Lienzo } from './motor/Lienzo';
import type { Contexto, Montaje } from './motor/Lienzo';
import { crearTextos, fuente, type ConfigTextos, type Frase } from './Textos';

export const ANCHO = 1080;
export const ALTO = 1920;
export const FPS = 30;

export type ConfigVideo = {
  /** carpeta del audio en public/, p. ej. 'audio/dudas/nube' (ahí van mezcla.wav y palabras.json) */
  audio: string;
  /** color detrás del lienzo (el del cielo o la pared del lugar) */
  fondo: string;
  montar: (c: Contexto) => Montaje;
  textos: Omit<ConfigTextos, 'fps'>;
};

export const crearVideo = (cfg: ConfigVideo): React.FC => {
  const { Pregunta, Subtitulos } = crearTextos({ ...cfg.textos, fps: FPS });
  const AUDIO = `${cfg.audio}/mezcla.wav`;
  const PALABRAS = `${cfg.audio}/palabras.json`;
  const Video: React.FC = () => {
    const cuadro = useCurrentFrame();
    const [handle] = useState(() => delayRender('Fuente (Fredoka) y palabras.json'));
    const [frases, setFrases] = useState<Frase[]>([]);
    useEffect(() => {
      const palabras = fetch(staticFile(PALABRAS))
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
      <AbsoluteFill style={{ background: cfg.fondo }}>
        {hayAudio ? <Audio src={staticFile(AUDIO)} /> : null}
        <Lienzo cuadro={cuadro} ancho={ANCHO} alto={ALTO} montar={cfg.montar} />
        <Pregunta cuadro={cuadro} ancho={ANCHO} alto={ALTO} />
        <Subtitulos cuadro={cuadro} frases={frases} ancho={ANCHO} alto={ALTO} />
      </AbsoluteFill>
    );
  };
  return Video;
};
