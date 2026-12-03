// Composición "NivelMenos4" (canales/liminal/cintas/nivel-menos-4/guion.md): 1080 × 1920 a 30 fps, 2655 cuadros (88.5 s).
// Mismas capas que "Cliente detrás": 3D + paso VHS → REW (3.0–4.0) → OSD → ◀◀ → REC apagado (negro desde 87.4) →
// "PARTE 1" → karaoke. Aquí el paso VHS lleva tres desgarros (los cambios de nivel) más el del final.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { Audio } from '@remotion/media';
import { loadFont } from '@remotion/google-fonts/IBMPlexSansCondensed';
import { PasoVHS } from '../turno-siguiente/cinta/PasoVHS';
import type { ConfigCinta } from '../turno-siguiente/cinta/config';
import { estiloRew, IndicadorRew, RayasRew } from '../turno-siguiente-narrado/Rew';
import { Escena3D, ANCHO_3D, ALTO_3D } from './escena/Escena3D';
import { Osd } from './Osd';
import { Karaoke } from './Karaoke';
import { CUADROS, cuadroRew, DESGARROS, FPS, gananciaCinta, LECTURAS, PARTE, REC_OFF, TITULO, tEscena, tVideo } from './tiempos';

const fuente = loadFont('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin', 'latin-ext'] });

export const ANCHO = 1080;
export const ALTO = 1920;
export { CUADROS, FPS };

export const AUDIO = 'audio/liminal/nivel-menos-4/mezcla.wav';

/** El paso VHS acepta un desgarro por configuración: se le da el último que ya empezó. */
const ROTURAS: ReadonlyArray<{ inicio: number; fin: number }> = [...DESGARROS, { inicio: REC_OFF.ruido, fin: REC_OFF.negro + 0.05 }];
const CONFIGS: ConfigCinta[] = ROTURAS.map((desgarro) => ({
  audio: AUDIO,
  congelado: 999,
  desgarro,
  lecturas: LECTURAS,
  vuelveLuz: 999,
  titulo: { ...TITULO },
  osd: [],
  subtitulos: [],
  zonasLibres: [],
}));
const configPara = (t: number) => {
  let k = 0;
  ROTURAS.forEach((r, i) => {
    if (t >= r.inicio) k = i;
  });
  return CONFIGS[k];
};

const SIN_ESTILO: React.CSSProperties = {};

export const NivelMenos4: React.FC = () => {
  const cuadro = useCurrentFrame();
  const [handle] = useState(() => delayRender('Fuente de los impresos (IBM Plex Sans Condensed)'));
  const [lista, setLista] = useState(false);
  useEffect(() => {
    fuente
      .waitUntilDone()
      .then(() => {
        setLista(true);
        continueRender(handle);
      })
      .catch((e: unknown) => {
        throw e;
      });
  }, [handle]);

  const t = tEscena(cuadro);
  const tv = tVideo(cuadro);
  const k = cuadroRew(cuadro);
  const hayAudio = getStaticFiles().some((f) => f.name === AUDIO);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {hayAudio ? <Audio src={staticFile(AUDIO)} /> : null}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', ...(k >= 0 ? estiloRew(k) : SIN_ESTILO) }}>
        {lista ? (
          <PasoVHS ancho3d={ANCHO_3D} alto3d={ALTO_3D} anchoCuadro={ANCHO} altoCuadro={ALTO} cuadro={cuadro} t={t} ganancia={gananciaCinta(t)} config={configPara(t)}>
            <Escena3D cuadro={cuadro} familia={fuente.fontFamily} />
          </PasoVHS>
        ) : null}
        <Osd t={t} ancho={ANCHO} alto={ALTO} tVideo={tv} />
      </div>
      {k >= 0 ? <RayasRew k={k} ancho={ANCHO} alto={ALTO} /> : null}
      {k >= 0 ? (
        <div style={{ position: 'absolute', left: 0, top: 150, width: ANCHO, height: 200 }}>
          <IndicadorRew ancho={ANCHO} alto={200} />
        </div>
      ) : null}
      {tv >= REC_OFF.negro ? <AbsoluteFill style={{ background: '#000' }}>{tv >= PARTE.desde ? <Osd t={999} ancho={ANCHO} alto={ALTO} tVideo={tv} soloParte /> : null}</AbsoluteFill> : null}
      <Karaoke cuadro={cuadro} ancho={ANCHO} />
    </AbsoluteFill>
  );
};
