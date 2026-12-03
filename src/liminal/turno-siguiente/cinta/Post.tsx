// Post de "Turno siguiente" (Beto, cinta): todo lo que va dentro del cuadro 4:3, en este orden de capas:
//   1. paso VHS sobre la imagen 3D (PasoVHS + vhs.ts)
//   2. OSD de la cámara y generador de títulos (encima del barril: no se deforman)
//   3. subtítulos 608 (siempre limpios)
// Más la mezcla final de sonido. La pila agotada la resuelve cada capa: la imagen 3D ya llega congelada, el paso VHS
// congela su ruido y su temblor en el cuadro del congelado, el OSD se queda como estaba y el audio ya trae la cinta
// en cero desde ahí (mezcla-medidas.json). Los subtítulos NO se congelan: siguen con el tiempo del guion.
//
// Un solo código para las dos versiones: `crearPost(config)` arma el Post de una cinta (config.ts). `Post` es el de
// la de 55 s (CONFIG_55, aprobada: no cambia); el piloto usa crearPost(CONFIG_90) de turno-siguiente-90/cinta.ts.
import React from 'react';
import { staticFile } from 'remotion';
import { Audio } from '@remotion/media';
import type { PostProps } from '../TurnoSiguiente';
import { PasoVHS } from './PasoVHS';
import { Osd, RENGLONES_OSD, RENGLON_TITULO, Titulo } from './Osd';
import { fondoDe, franjaPx, RENGLON, revisarSubtitulos, Subtitulos } from './Subtitulos';
import { CONFIG_55, type ConfigCinta } from './config';

const ALTO_4_3 = 810;
const cruza = (a: readonly [number, number], b: readonly [number, number]) => a[0] < b[1] && b[0] < a[1];

/** Revisión al armar el Post: subtítulos válidos y nada del OSD, del título ni de los subtítulos en una zona libre. */
export const revisarCinta = (cfg: ConfigCinta, alto = ALTO_4_3) => {
  revisarSubtitulos(cfg);
  for (const z of cfg.zonasLibres) {
    const f = franjaPx(z, alto);
    for (const r of RENGLONES_OSD) if (cruza(r, f)) throw new Error(`El OSD (${r.join('–')} px) cae en la zona libre "${z.nota}"`);
    if (cfg.titulo.desde < z.hasta && cfg.titulo.hasta > z.desde && cruza(RENGLON_TITULO, f)) throw new Error(`El título cae en la zona libre "${z.nota}"`);
    for (const s of cfg.subtitulos) {
      if (s.desde >= z.hasta || s.hasta <= z.desde) continue;
      const fondo = fondoDe(s, cfg, alto);
      const bloque: readonly [number, number] = [fondo - s.texto.split(' / ').length * RENGLON, fondo];
      if (cruza(bloque, f)) throw new Error(`El subtítulo "${s.texto}" cae en la zona libre "${z.nota}"`);
      if (bloque[0] < RENGLONES_OSD[0][1]) throw new Error(`El subtítulo "${s.texto}" sube hasta el OSD de arriba`);
    }
  }
};

export const crearPost = (config: ConfigCinta): React.FC<PostProps> => {
  revisarCinta(config);
  const PostCinta: React.FC<PostProps> = ({ children, ancho3d, alto3d, anchoCuadro, altoCuadro, cuadro, t, ganancia }) => (
    <div style={{ position: 'absolute', left: 0, top: 0, width: anchoCuadro, height: altoCuadro, overflow: 'hidden', background: '#000' }}>
      <Audio src={staticFile(config.audio)} />
      <PasoVHS ancho3d={ancho3d} alto3d={alto3d} anchoCuadro={anchoCuadro} altoCuadro={altoCuadro} cuadro={cuadro} t={t} ganancia={ganancia} config={config}>
        {children}
      </PasoVHS>
      <Osd t={t} ancho={anchoCuadro} alto={altoCuadro} config={config} />
      <Titulo t={t} ancho={anchoCuadro} alto={altoCuadro} config={config} />
      <Subtitulos t={t} ancho={anchoCuadro} alto={altoCuadro} config={config} />
    </div>
  );
  return PostCinta;
};

/** El Post de la de 55 s. */
export const Post: React.FC<PostProps> = crearPost(CONFIG_55);
