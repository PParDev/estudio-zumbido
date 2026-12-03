// Karaoke del narrador (biblia, "Texto en pantalla"; guion-narrado.md, "Para el equipo" → cinta). Vive en la barra
// negra de ARRIBA del 4:3 (y = 0–555 del vertical), fuera de la cinta: sin paso VHS, sin caja (la barra ya es negra).
//   - Una frase a la vez, con sus renglones del guion (≤ 25 caracteres, máximo 2).
//   - Aparece con su primera palabra y se va 0.3 s después de la última (o al empezar la siguiente, lo que llegue
//     antes). Nada después de 92.5 (el bucle empalma limpio).
//   - La palabra que se está diciendo en blanco puro; las ya dichas en gris claro y las que faltan en gris oscuro. Un
//     número de regla ("2.") se resalta con "Dos" y "A-052." entero con "A, cero cincuenta y dos": así viene ya en
//     palabras.json (lo mide `sonido`).
//   - Zona segura de las apps: nada en los primeros 180 px.
import React, { useEffect, useState } from 'react';
import { continueRender, delayRender } from 'remotion';
import { loadFont } from '@remotion/google-fonts/IBMPlexSans';
import palabras from '../../../public/audio/liminal/turno-siguiente-narrado/palabras.json';
import { COLA_KARAOKE, FIN_TEXTO, FPS } from './tiempos';

const fuente = loadFont('normal', { weights: ['600'], subsets: ['latin', 'latin-ext'] });

type Palabra = { texto: string; renglon: number; inicio: number; fin: number };
type Frase = { id: string; renglones: string[]; palabras: Palabra[] };

const FRASES: ReadonlyArray<Frase> = palabras.frases;

const TAM = 66;
const ALTO_RENGLON = 84;
/** Barra de arriba: zona segura desde 180 px, el 4:3 empieza en 555. El bloque se centra en este alto. */
const ZONA = { arriba: 180, abajo: 555 } as const;
const CENTRO = 372;
export const MAX_RENGLONES = 2;

const BLANCO = '#ffffff';
const DICHA = '#a3a3a3';
const FALTA = '#6e6e6e';

const c = (s: number) => Math.floor(s * FPS + 1e-6);

/** Tramo en cuadros de cada frase: [aparece, se va). */
const TRAMOS = FRASES.map((f, k) => {
  const desde = c(f.palabras[0].inicio);
  const ultima = f.palabras[f.palabras.length - 1];
  const sig = FRASES[k + 1];
  let hasta = c(ultima.fin + COLA_KARAOKE);
  if (sig) hasta = Math.min(hasta, c(sig.palabras[0].inicio));
  hasta = Math.min(hasta, c(FIN_TEXTO));
  return { desde, hasta };
});

// Revisión al cargar: renglones que caben, palabras en orden y el bloque dentro de la zona segura.
FRASES.forEach((f) => {
  if (f.renglones.length > MAX_RENGLONES) throw new Error(`Karaoke: ${f.id} tiene más de ${MAX_RENGLONES} renglones`);
  for (const r of f.renglones) if ([...r].length > 25) throw new Error(`Karaoke: renglón de más de 25 caracteres en ${f.id}: "${r}"`);
  f.renglones.forEach((r, i) => {
    const junto = f.palabras.filter((p) => p.renglon === i).map((p) => p.texto).join(' ');
    if (junto !== r) throw new Error(`Karaoke: en ${f.id} las palabras del renglón ${i} ("${junto}") no dan "${r}"`);
  });
});
if (CENTRO - (MAX_RENGLONES * ALTO_RENGLON) / 2 < ZONA.arriba || CENTRO + (MAX_RENGLONES * ALTO_RENGLON) / 2 > ZONA.abajo) {
  throw new Error('Karaoke: el bloque se sale de la barra de arriba');
}

export const Karaoke: React.FC<{ cuadro: number; ancho: number }> = ({ cuadro, ancho }) => {
  const [handle] = useState(() => delayRender('Fuente del karaoke (IBM Plex Sans 600)'));
  useEffect(() => {
    fuente
      .waitUntilDone()
      .then(() => continueRender(handle))
      .catch((e: unknown) => {
        throw e;
      });
  }, [handle]);

  const k = TRAMOS.findIndex((tr) => cuadro >= tr.desde && cuadro < tr.hasta);
  if (k < 0) return null;
  const f = FRASES[k];
  // palabra actual: la última que ya empezó, mientras dura; en los huecos entre palabras se queda la anterior
  let actual = -1;
  f.palabras.forEach((p, i) => {
    if (cuadro >= c(p.inicio)) actual = i;
  });
  const ultima = f.palabras[f.palabras.length - 1];
  if (actual === f.palabras.length - 1 && cuadro >= c(ultima.fin)) actual = f.palabras.length; // ya dijo todo

  const n = f.renglones.length;
  const top = CENTRO - (n * ALTO_RENGLON) / 2;
  return (
    <div style={{ position: 'absolute', left: 0, top, width: ancho, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {f.renglones.map((_, r) => (
        <div
          key={r}
          style={{
            fontFamily: fuente.fontFamily,
            fontWeight: 600,
            fontSize: TAM,
            lineHeight: `${ALTO_RENGLON}px`,
            height: ALTO_RENGLON,
            whiteSpace: 'pre',
            letterSpacing: '0.005em',
          }}
        >
          {f.palabras.map((p, i) =>
            p.renglon !== r ? null : (
              <span key={i} style={{ color: i === actual ? BLANCO : i < actual ? DICHA : FALTA }}>
                {p.texto}
                {f.palabras[i + 1]?.renglon === r ? ' ' : ''}
              </span>
            ),
          )}
        </div>
      ))}
    </div>
  );
};
