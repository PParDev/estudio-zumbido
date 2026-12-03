// Subtítulos tipo closed caption (608): IBM Plex Mono 600 a 42 px, blanco sobre caja negra por renglón, ≤ 32
// caracteres, centrados dentro del 4:3 y arriba del OSD. Siempre limpios: van encima del paso VHS y no lo llevan.
// Todo lo que empieza con etiqueta entre corchetes va recto: `[PA]` megafonía, `[EXPEDIENTE]` y `[PA · EXPEDIENTE]`
// la voz del expediente, y los sonidos (`[SILENCIO]`...). Cualquier otro texto es el operador (cursiva). Los carteles
// de reglas no se subtitulan (no están en la lista). Aparecen y se quitan de golpe, como el 608 "pop-on".
//
// Zonas libres (config.zonasLibres): si un bloque, mientras está en pantalla, cayera en una franja que no se puede
// tapar, el bloque entero sube hasta quedar arriba de la franja (como el 608, que cambia de renglón para no tapar).
import React, { useEffect, useState } from 'react';
import { continueRender, delayRender } from 'remotion';
import { loadFont } from '@remotion/google-fonts/IBMPlexMono';
import type { ConfigCinta, Subtitulo } from './config';

const recta = loadFont('normal', { weights: ['600'], subsets: ['latin', 'latin-ext'] });
const cursiva = loadFont('italic', { weights: ['600'], subsets: ['latin', 'latin-ext'] });

export const MAX_CARACTERES = 32;
const TAM = 42;
export const RENGLON = 50; // alto de cada caja (los renglones se tocan, como en el 608)
export const FONDO_BLOQUE = 726; // borde de abajo del último renglón; el OSD de abajo empieza en 746
/** Aire entre una zona libre y el bloque que sube por ella. */
const MARGEN_ZONA = 12;

const esOperador = (texto: string) => !texto.trimStart().startsWith('[');

/** Franja de una zona libre en px desde arriba del 4:3. */
export const franjaPx = (z: ConfigCinta['zonasLibres'][number], alto: number): readonly [number, number] => [
  alto * (1 - z.arriba),
  alto * (1 - z.abajo),
];

/** Borde de abajo del bloque de un subtítulo (px desde arriba del 4:3), ya movido por las zonas libres. */
export const fondoDe = (s: Subtitulo, cfg: ConfigCinta, alto: number): number => {
  const n = s.texto.split(' / ').length;
  let fondo = FONDO_BLOQUE;
  for (const z of cfg.zonasLibres) {
    if (s.desde >= z.hasta || s.hasta <= z.desde) continue;
    const [y0, y1] = franjaPx(z, alto);
    if (fondo - n * RENGLON < y1 && fondo > y0) fondo = Math.floor(y0) - MARGEN_ZONA;
  }
  return fondo;
};

/** Revisión de la lista: ningún renglón pasa de 32 caracteres, todos duran al menos 1.8 s y no se enciman. */
export const revisarSubtitulos = (cfg: ConfigCinta) => {
  const lista = cfg.subtitulos;
  lista.forEach((s, k) => {
    for (const r of s.texto.split(' / ')) {
      if ([...r].length > MAX_CARACTERES) throw new Error(`Subtítulo de más de ${MAX_CARACTERES} caracteres: "${r}"`);
    }
    if (s.hasta - s.desde < 1.8 - 1e-6) throw new Error(`Subtítulo de menos de 1.8 s: "${s.texto}"`);
    const sig = lista[k + 1];
    if (sig && Math.round(sig.desde * 30) < Math.round(s.hasta * 30)) throw new Error(`Subtítulos encimados: "${s.texto}" y "${sig.texto}"`);
  });
};

export const useFuentesSubtitulos = () => {
  const [handle] = useState(() => delayRender('Fuente de los subtítulos (IBM Plex Mono 600)'));
  useEffect(() => {
    Promise.all([recta.waitUntilDone(), cursiva.waitUntilDone()])
      .then(() => continueRender(handle))
      .catch((e: unknown) => {
        throw e;
      });
  }, [handle]);
};

export const Subtitulos: React.FC<{ t: number; ancho: number; alto: number; config: ConfigCinta }> = ({ t, ancho, alto, config }) => {
  useFuentesSubtitulos();
  // Comparación en cuadros para que entren y salgan exacto en el cuadro del guion.
  const c = Math.round(t * 30);
  const s = config.subtitulos.find((x) => c >= Math.round(x.desde * 30) && c < Math.round(x.hasta * 30));
  if (!s) return null;
  const renglones = s.texto.split(' / ');
  const operador = esOperador(s.texto);
  const familia = operador ? cursiva.fontFamily : recta.fontFamily;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: ancho,
        top: fondoDe(s, config, alto) - renglones.length * RENGLON,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {renglones.map((r, k) => (
        <div
          key={k}
          style={{
            fontFamily: familia,
            fontWeight: 600,
            fontStyle: operador ? 'italic' : 'normal',
            fontSize: TAM,
            lineHeight: `${RENGLON}px`,
            height: RENGLON,
            color: '#fff',
            background: '#000',
            padding: '0 0.5em',
            whiteSpace: 'pre',
          }}
        >
          {r}
        </div>
      ))}
    </div>
  );
};
