// Composición "ClienteDetras" (canales/liminal/cintas/cliente-detras/guion.md): 1080 × 1920 a 30 fps, 2550 cuadros (85.0 s).
// Pantalla completa: la imagen de la videocámara ocupa todo el 9:16 (3D vertical de 540 × 960, el paso VHS de Beto lo
// escala), sin barras.
//
// Capas, de abajo hacia arriba:
//   3D + paso VHS (PasoVHS de turno-siguiente/cinta, configurado aquí) → efecto REW (3.0–4.0) → OSD quemado → `◀◀`
//   → REC apagado (negro desde 84.25) → "PARTE 1" → karaoke del narrador (arriba, y ≈ 330)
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
import { CUADROS, FPS, cuadroRew, gananciaAuto, REC_OFF, TITULO, tEscena, tVideo } from './tiempos';

const fuente = loadFont('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin', 'latin-ext'] });

export const ANCHO = 1080;
export const ALTO = 1920;
export { CUADROS, FPS };

export const AUDIO = 'audio/liminal/cliente-detras/mezcla.wav';

/** Configuración del paso VHS (solo usa desgarro, lecturas, vuelveLuz y congelado). */
const CONFIG: ConfigCinta = {
  audio: AUDIO,
  congelado: 999,
  desgarro: { inicio: REC_OFF.ruido, fin: REC_OFF.negro + 0.05 },
  lecturas: [{ desde: 17.8, hasta: 29.0 }],
  vuelveLuz: 999,
  titulo: { ...TITULO },
  osd: [],
  subtitulos: [],
  zonasLibres: [],
};

const SIN_ESTILO: React.CSSProperties = {};

export const ClienteDetras: React.FC = () => {
  const cuadro = useCurrentFrame();
  const [handle] = useState(() => delayRender('Fuente de la hoja (IBM Plex Sans Condensed)'));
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
          <PasoVHS ancho3d={ANCHO_3D} alto3d={ALTO_3D} anchoCuadro={ANCHO} altoCuadro={ALTO} cuadro={cuadro} t={t} ganancia={gananciaAuto(t)} config={CONFIG}>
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
      {tv >= REC_OFF.negro ? <AbsoluteFill style={{ background: '#000' }}>{tv >= 84.3 ? <Osd t={999} ancho={ANCHO} alto={ALTO} tVideo={tv} soloParte /> : null}</AbsoluteFill> : null}
      <Karaoke cuadro={cuadro} ancho={ANCHO} />
    </AbsoluteFill>
  );
};
