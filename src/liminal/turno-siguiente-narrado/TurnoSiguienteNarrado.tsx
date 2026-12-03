// Composición "TurnoSiguienteNarrado": el piloto de 90 s con narrador, adelanto y rebobinado
// (canales/liminal/cintas/turno-siguiente/guion-narrado.md). Vertical 1080 × 1920 a 30 fps, 2790 cuadros (93.0 s).
//
// La imagen NO se rehace: es la escena del piloto (Escena3D con CINTA_90, de Sofía) y el Post de Beto
// (crearPost(CONFIG_NARRADO)), a los que se les pasa el cuadro del PILOTO que toca (tiempos.ts → cuadroPiloto). Las
// dos piezas leen el tiempo solo de sus props, así que remapear el cuadro es lo mismo que un <Freeze> por cuadro, sin
// envolver el <Audio> del Post (la mezcla del narrado va en tiempo del video).
//
// Capas, de abajo hacia arriba:
//   cuadro 4:3 (y 555–1365): piloto con paso VHS + OSD quemado + título → efecto de REW (solo 2.5–3.5) → `◀◀`
//                            → subtítulos 608 en tiempo del video
//   barra de arriba (y 0–555): karaoke del narrador
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/IBMPlexSansCondensed';
import { CUADRO_4_3, type PostProps } from '../turno-siguiente/TurnoSiguiente';
import { Escena3D, ANCHO_3D, ALTO_3D } from '../turno-siguiente/escena/Escena3D';
import { crearPost } from '../turno-siguiente/cinta/Post';
import { Subtitulos } from '../turno-siguiente/cinta/Subtitulos';
import { CONGELADO, FPS as FPS_PILOTO, tGuion } from '../turno-siguiente-90/tiempos';
import { CINTA_90 } from '../turno-siguiente-90/escena';
import { CONFIG_NARRADO, CONFIG_SUBTITULOS_NARRADO } from './cinta';
import { CUADROS, FPS, cuadroPiloto, cuadroRew, FIN_TEXTO, tVideo } from './tiempos';
import { estiloRew, IndicadorRew, RayasRew } from './Rew';
import { Karaoke } from './Karaoke';

const fuente = loadFont('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin', 'latin-ext'] });

export const ANCHO = 1080;
export const ALTO = 1920;
export { CUADROS, FPS };

const POST: React.FC<PostProps> = crearPost(CONFIG_NARRADO);
const SIN_ESTILO: React.CSSProperties = {};

export const TurnoSiguienteNarrado: React.FC = () => {
  const cuadro = useCurrentFrame();
  const [handle] = useState(() => delayRender('Fuente de las hojas (IBM Plex Sans Condensed)'));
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

  const p = cuadroPiloto(cuadro);
  const tp = tGuion(p);
  const congelado = tp >= CONGELADO;
  const k = cuadroRew(cuadro);
  const tv = tVideo(cuadro);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <div style={{ position: 'absolute', left: CUADRO_4_3.x, top: CUADRO_4_3.y, width: CUADRO_4_3.w, height: CUADRO_4_3.h, overflow: 'hidden', background: '#000' }}>
        {/* el contenedor está siempre (el REW solo le cambia el estilo) para no volver a montar el 3D */}
        <div style={{ position: 'absolute', left: 0, top: 0, width: CUADRO_4_3.w, height: CUADRO_4_3.h, ...(k >= 0 ? estiloRew(k) : SIN_ESTILO) }}>
          {lista ? (
            <POST
              ancho3d={ANCHO_3D}
              alto3d={ALTO_3D}
              anchoCuadro={CUADRO_4_3.w}
              altoCuadro={CUADRO_4_3.h}
              cuadro={p}
              t={tp}
              ganancia={CINTA_90.luz.ganancia(congelado ? Math.round(CONGELADO * FPS_PILOTO) : p)}
              congelado={congelado}
            >
              <Escena3D cuadro={p} familia={fuente.fontFamily} cinta={CINTA_90} />
            </POST>
          ) : null}
        </div>
        {k >= 0 ? <RayasRew k={k} ancho={CUADRO_4_3.w} alto={CUADRO_4_3.h} /> : null}
        {k >= 0 ? <IndicadorRew ancho={CUADRO_4_3.w} alto={CUADRO_4_3.h} /> : null}
        <Subtitulos t={Math.min(tv, FIN_TEXTO)} ancho={CUADRO_4_3.w} alto={CUADRO_4_3.h} config={CONFIG_SUBTITULOS_NARRADO} />
      </div>
      <Karaoke cuadro={cuadro} ancho={ANCHO} />
    </AbsoluteFill>
  );
};
