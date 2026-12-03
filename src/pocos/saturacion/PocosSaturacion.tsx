// Composición "PocosSaturacion" (canales/pocos/videos/saturacion/guion.md): 1080 × 1920 a 30 fps, 2640 cuadros
// (88.0 s). Canal pocos: cámara de casco moderna, no VHS. Base: src/liminal/cliente-detras/ (tiempos, cámara, escena
// con luz propia, karaoke), vía src/pocos/aerogenerador/, copiados y cambiados aquí.
//
// Capas, de abajo hacia arriba:
//   3D (720 × 1280) + paso de casco (barril, aberración, halo, compresión, viñeta, ruido) → OSD del casco (quemado:
//   se congela y se apaga con la cámara) → negro de cámara apagada (2.57–3.2 y 34.82–35.3) → negro final (88.0) →
//   sello de dato (arriba a la izquierda) → subtítulos palabra por palabra (~66 % de la altura)
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { Audio } from '@remotion/media';
import { PasoCasco } from './casco/PasoCasco';
import { Escena3D, ANCHO_3D, ALTO_3D } from './escena/Escena3D';
import { fuente, entradasSellos, Osd, RUTA_PALABRAS, Sellos, Subtitulos, type Frase } from './Textos';
import { movimiento } from './camara';
import { CUADROS, FPS, cuadroEfectivo, enNegro, espuma, ganancia, SELLOS, tEscena, tVideo, visor } from './tiempos';

export const ANCHO = 1080;
export const ALTO = 1920;
export { CUADROS, FPS };

export const AUDIO = 'audio/pocos/saturacion/mezcla.wav';

export const PocosSaturacion: React.FC = () => {
  const cuadro = useCurrentFrame();
  const [handle] = useState(() => delayRender('Fuente (Nunito) y palabras.json'));
  const [lista, setLista] = useState(false);
  const [frases, setFrases] = useState<Frase[]>([]);
  useEffect(() => {
    const palabras = fetch(staticFile(RUTA_PALABRAS))
      .then((r) => (r.ok ? (r.json() as Promise<{ frases?: Frase[] }>) : { frases: [] }))
      .then((j) => setFrases((j.frases ?? []).filter((f) => f.palabras && f.palabras.length > 0)))
      .catch(() => setFrases([]));
    Promise.all([fuente.waitUntilDone(), palabras])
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
  const negro = enNegro(cuadro) || cuadro >= CUADROS;
  const hayAudio = getStaticFiles().some((f) => f.name === AUDIO);
  const entradas = frases.length > 0 ? entradasSellos(frases) : SELLOS.map((s) => s.entra);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {hayAudio ? <Audio src={staticFile(AUDIO)} /> : null}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {lista ? (
          <PasoCasco
            ancho3d={ANCHO_3D}
            alto3d={ALTO_3D}
            anchoCuadro={ANCHO}
            altoCuadro={ALTO}
            cuadro={cuadro}
            uniformes={{ semilla: cuadroEfectivo(cuadro), ganancia: ganancia(t, tv), movimiento: movimiento(t), visor: visor(t), espuma: espuma(t), tiempo: t }}
          >
            <Escena3D cuadro={cuadro} />
          </PasoCasco>
        ) : null}
        <Osd cuadro={cuadro} ancho={ANCHO} />
      </div>
      {negro ? <AbsoluteFill style={{ background: '#000' }} /> : null}
      {negro ? null : <Sellos cuadro={cuadro} entradas={entradas} />}
      <Subtitulos cuadro={cuadro} frases={frases} ancho={ANCHO} />
    </AbsoluteFill>
  );
};
