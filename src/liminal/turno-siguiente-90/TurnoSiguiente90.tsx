// Composición "TurnoSiguiente90": piloto de 89.5 s con la voz del expediente (ficha, "Piloto 90 s"). Vertical
// 1080 × 1920 a 30 fps, 2685 cuadros, cuadro 4:3 de 1080 × 810 centrado con barras negras. El 3D se renderiza a
// 720 × 540 con los mismos módulos de la de 55 s (escena, lente, materiales, hojas), con los parámetros del piloto:
// tiempos de guion-90.md, cámara de hoja-de-camara-90.md, lámparas y lugar de plano-del-lugar-90.md (hueco para
// papeles en todas las ventanillas, persiana de la ventanilla 3, cuarto de atrás negro).
//
// ── ENGANCHE PARA `cinta` (Beto) ─────────────────────────────────────────────────────────────────────────────────
// Igual que en la de 55 s: todo lo que va DENTRO del cuadro 4:3 (paso VHS, OSD, título de cámara, desgarro, congelado
// de la pila) y los subtítulos los dibuja un `Post` con la firma `PostProps` (la misma de TurnoSiguiente.tsx). Beto lo
// adapta en `src/liminal/turno-siguiente/cinta/` (si lo hace configurable) o en `src/liminal/turno-siguiente-90/cinta/`
// (si copia su carpeta: sus `import ... from '../tiempos'` leen entonces ./tiempos.ts, que tiene los mismos nombres
// exportados: CONGELADO, DESGARRO, LECTURAS, TITULO, OSD, SUBTITULOS...). Para engancharlo se cambia UNA línea, la
// marcada con "ENGANCHE CINTA" aquí abajo, por ejemplo:
//     import { Post } from './cinta/Post'; const POST: React.FC<PostProps> = Post;
// También se puede pasar como prop (`<TurnoSiguiente90 post={Post} />`). Mientras no exista, se usa `PostBasico`, que
// solo escala la imagen 1.5× (sin VHS, sin OSD, sin subtítulos, sin audio). OJO: el Post de la de 55 s NO sirve tal
// cual (lee los tiempos de 55 s: desgarro en 36.2, congelado en 54.4 y mezcla.wav de 55 s).
// ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/IBMPlexSansCondensed';
import { CUADRO_4_3, type PostProps } from '../turno-siguiente/TurnoSiguiente';
import { Escena3D, ANCHO_3D, ALTO_3D } from '../turno-siguiente/escena/Escena3D';
import { CONGELADO, CUADROS, FPS, tGuion } from './tiempos';
import { CINTA_90 } from './escena';

const fuente = loadFont('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin', 'latin-ext'] });

export const ANCHO = 1080;
export const ALTO = 1920;
export { CUADROS, FPS };

import { crearPost } from '../turno-siguiente/cinta/Post'; import { CONFIG_90 } from './cinta'; const POST: React.FC<PostProps> = crearPost(CONFIG_90); // ENGANCHE CINTA (Post de Beto para el piloto: paso VHS, OSD, títulos, subtítulos y la pista de turno-siguiente-90)

export const TurnoSiguiente90: React.FC<{ post?: React.FC<PostProps> }> = ({ post }) => {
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

  const Post = post ?? POST;
  const t = tGuion(cuadro);
  const congelado = t >= CONGELADO;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <div style={{ position: 'absolute', left: CUADRO_4_3.x, top: CUADRO_4_3.y, width: CUADRO_4_3.w, height: CUADRO_4_3.h, overflow: 'hidden', background: '#000' }}>
        {lista ? (
          <Post
            ancho3d={ANCHO_3D}
            alto3d={ALTO_3D}
            anchoCuadro={CUADRO_4_3.w}
            altoCuadro={CUADRO_4_3.h}
            cuadro={cuadro}
            t={t}
            ganancia={CINTA_90.luz.ganancia(congelado ? Math.round(CONGELADO * FPS) : cuadro)}
            congelado={congelado}
          >
            <Escena3D cuadro={cuadro} familia={fuente.fontFamily} cinta={CINTA_90} />
          </Post>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
