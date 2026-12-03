// Composición "TurnoSiguiente": vertical 1080 × 1920 a 30 fps (provisional de la cinta 1), cuadro 4:3 de 1080 × 810
// centrado con barras negras. El 3D se renderiza a 720 × 540 y lo escala el paso de post.
//
// ── ENGANCHE PARA `cinta` (Beto) ─────────────────────────────────────────────────────────────────────────────────
// Todo lo que va DENTRO del cuadro 4:3 (paso VHS, OSD, título de cámara, desgarro, congelado de la pila) y los
// subtítulos se dibujan en un componente `Post` con la firma `PostProps` de abajo. Beto lo escribe en
// `src/liminal/turno-siguiente/cinta/` (por ejemplo `cinta/Post.tsx`, `export const Post: React.FC<PostProps>`) y
// para engancharlo se cambia UNA línea, la marcada con "ENGANCHE CINTA" aquí abajo:
//     import { Post } from './cinta/Post';   →   const POST: React.FC<PostProps> = Post;
// También se puede pasar como prop (`<TurnoSiguiente post={Post} />`). Mientras no exista, se usa `PostBasico`, que
// solo escala la imagen 1.5× (sin VHS, sin OSD, sin subtítulos).
// ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/IBMPlexSansCondensed';
import { CONGELADO, tGuion } from './tiempos';
import { ganancia } from './escena/luz';
import { Escena3D, ANCHO_3D, ALTO_3D } from './escena/Escena3D';

const fuente = loadFont('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin', 'latin-ext'] });

export const ANCHO = 1080;
export const ALTO = 1920;
/** Cuadro 4:3 de la cámara dentro del vertical. */
export const CUADRO_4_3 = { x: 0, y: (1920 - 810) / 2, w: 1080, h: 810 };

export type PostProps = {
  /** La imagen 3D ya terminada (720 × 540, lineal → sRGB, sin VHS). Se pone tal cual dentro del cuadro 4:3. */
  children: React.ReactNode;
  /** Ancho y alto del 3D (720 × 540) y del cuadro 4:3 en pantalla (1080 × 810). */
  ancho3d: number;
  alto3d: number;
  anchoCuadro: number;
  altoCuadro: number;
  /** Cuadro del render y segundos de guion (ya pasado por tGuion; es lo que debe leer el OSD y los subtítulos). */
  cuadro: number;
  t: number;
  /** Ganancia de la exposición automática (1 normal, hasta 2.0 en el apagón): el ruido de sombras sube con ella (D2). */
  ganancia: number;
  /** true desde 54.4: pila agotada, la imagen 3D ya viene congelada en el cuadro de 54.4. */
  congelado: boolean;
};

/** Post provisional: solo escala. Sin VHS, sin OSD, sin subtítulos. */
export const PostBasico: React.FC<PostProps> = ({ children, ancho3d, alto3d, anchoCuadro }) => (
  <div style={{ width: ancho3d, height: alto3d, transform: `scale(${anchoCuadro / ancho3d})`, transformOrigin: '0 0' }}>{children}</div>
);

import { Post as PostCinta } from './cinta/Post'; const POST: React.FC<PostProps> = PostCinta; // ENGANCHE CINTA (Post de Beto: paso VHS, OSD, títulos, subtítulos y la pista mezcla.wav con <Audio> de @remotion/media)

export const TurnoSiguiente: React.FC<{ post?: React.FC<PostProps> }> = ({ post }) => {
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
            ganancia={ganancia(t >= CONGELADO ? Math.round(CONGELADO * 30) : cuadro)}
            congelado={t >= CONGELADO}
          >
            <Escena3D cuadro={cuadro} familia={fuente.fontFamily} />
          </Post>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
