// Composición "TunelLavado2" (canales/liminal/cintas/tunel-lavado-2/guion.md): 1080 × 1920 a 30 fps; la duración la
// fija tiempos.ts. Usa la escena de la Parte 1 (../tunel-lavado-1/escena) con sus propios tiempos y cámara, más el
// tramo de dos carriles, el otro coche y tu mano. Mismas capas: 3D + paso VHS → REW (3.0–4.0) → OSD (CINTA 2/3, sin
// título de cámara) → ◀◀ → REC apagado → "PARTE 2 DE 3" → karaoke con la palabra fuerte en negritas.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { Audio } from '@remotion/media';
import { loadFont } from '@remotion/google-fonts/IBMPlexSansCondensed';
import { PasoVHS } from '../turno-siguiente/cinta/PasoVHS';
import type { ConfigCinta } from '../turno-siguiente/cinta/config';
import { estiloRew, IndicadorRew, RayasRew } from '../turno-siguiente-narrado/Rew';
import { Escena3D, ANCHO_3D, ALTO_3D } from '../tunel-lavado-1/escena/Escena3D';
import { Osd, type DatosOsd } from '../tunel-lavado-1/Osd';
import { Karaoke } from '../tunel-lavado-1/Karaoke';
import { guionParte2 } from './guionEscena';
import { CINTA, CUADROS, cuadroRew, DESGARROS, FIN_TEXTO, FPS, hora, LECTURAS, OPCIONES_TUNEL, PARTE, REC_OFF, tEscena, tVideo } from './tiempos';

const fuente = loadFont('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin', 'latin-ext'] });

export const ANCHO = 1080;
export const ALTO = 1920;
export { CUADROS, FPS };

export const AUDIO = 'audio/liminal/tunel-lavado-2/mezcla.wav';
export const PALABRAS = 'audio/liminal/tunel-lavado-2/palabras.json';

const DATOS_OSD: DatosOsd = { cinta: CINTA, hora, titulo: null, parte: PARTE };

const ROTURAS: ReadonlyArray<{ inicio: number; fin: number }> = [...DESGARROS, { inicio: REC_OFF.ruido, fin: REC_OFF.negro + 0.05 }];
const CONFIGS: ConfigCinta[] = ROTURAS.map((desgarro) => ({
  audio: AUDIO,
  congelado: 999,
  desgarro,
  lecturas: LECTURAS,
  vuelveLuz: 999,
  titulo: { desde: 999, hasta: 999, texto: '' },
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

export const TunelLavado2: React.FC = () => {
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
          <PasoVHS ancho3d={ANCHO_3D} alto3d={ALTO_3D} anchoCuadro={ANCHO} altoCuadro={ALTO} cuadro={cuadro} t={t} ganancia={1} config={configPara(t)}>
            <Escena3D cuadro={cuadro} familia={fuente.fontFamily} guion={guionParte2} opciones={OPCIONES_TUNEL} otroCoche mano />
          </PasoVHS>
        ) : null}
        <Osd t={t} ancho={ANCHO} alto={ALTO} tVideo={tv} datos={DATOS_OSD} />
      </div>
      {k >= 0 ? <RayasRew k={k} ancho={ANCHO} alto={ALTO} /> : null}
      {k >= 0 ? (
        <div style={{ position: 'absolute', left: 0, top: 150, width: ANCHO, height: 200 }}>
          <IndicadorRew ancho={ANCHO} alto={200} />
        </div>
      ) : null}
      {tv >= REC_OFF.negro ? <AbsoluteFill style={{ background: '#000' }}>{tv >= PARTE.desde ? <Osd t={999} ancho={ANCHO} alto={ALTO} tVideo={tv} soloParte datos={DATOS_OSD} /> : null}</AbsoluteFill> : null}
      <Karaoke cuadro={cuadro} ancho={ANCHO} ruta={PALABRAS} finTexto={FIN_TEXTO} />
    </AbsoluteFill>
  );
};
