// Karaoke del narrador sobre la imagen (pantalla completa): bloque centrado en y ≈ 330, blanco con contorno y sombra
// para leerse sobre la imagen. Copia del de "Sobrepeso" con la palabra fuerte de cada frase en negritas (la que trae
// "fuerte": true en palabras.json). Lee public/audio/liminal/tunel-lavado-1/palabras.json en tiempo de render: si
// todavía no existe, no pinta nada.
import React, { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import { loadFont } from '@remotion/google-fonts/IBMPlexSans';
import { COLA_KARAOKE, FIN_TEXTO, FPS } from './tiempos';

const fuente = loadFont('normal', { weights: ['500', '700'], subsets: ['latin', 'latin-ext'] });

type Palabra = { texto: string; renglon: number; inicio: number; fin: number; fuerte?: boolean };
type Frase = { id: string; renglones: string[]; palabras: Palabra[] };

export const RUTA_PALABRAS = 'audio/liminal/tunel-lavado-1/palabras.json';

const TAM = 64;
const ALTO_RENGLON = 80;
const CENTRO = 330;

const BLANCO = '#ffffff';
const DICHA = '#d6d6d6';
const FALTA = '#9a9a9a';
const CONTORNO = [
  '0 0 3px #000',
  '2px 2px 0 #000',
  '-2px 2px 0 #000',
  '2px -2px 0 #000',
  '-2px -2px 0 #000',
  '0 3px 0 #000',
  '0 -3px 0 #000',
  '3px 0 0 #000',
  '-3px 0 0 #000',
  '0 4px 14px rgba(0,0,0,0.85)',
].join(', ');

const c = (s: number) => Math.floor(s * FPS + 1e-6);

const tramos = (frases: Frase[], finTexto: number) =>
  frases.map((f, k) => {
    const desde = c(f.palabras[0].inicio);
    const ultima = f.palabras[f.palabras.length - 1];
    const sig = frases[k + 1];
    let hasta = c(ultima.fin + COLA_KARAOKE);
    if (sig) hasta = Math.min(hasta, c(sig.palabras[0].inicio));
    return { desde, hasta: Math.min(hasta, c(finTexto)) };
  });

/** La Parte 2 lo usa con su propio palabras.json (ruta) y su fin de texto. */
export const Karaoke: React.FC<{ cuadro: number; ancho: number; ruta?: string; finTexto?: number }> = ({ cuadro, ancho, ruta = RUTA_PALABRAS, finTexto = FIN_TEXTO }) => {
  const [handle] = useState(() => delayRender('Karaoke: fuente y palabras.json'));
  const [frases, setFrases] = useState<Frase[]>([]);
  useEffect(() => {
    const palabras = fetch(staticFile(ruta))
      .then((r) => (r.ok ? (r.json() as Promise<{ frases: Frase[] }>) : { frases: [] }))
      .then((j) => setFrases(j.frases.filter((f) => f.palabras.length > 0)))
      .catch(() => setFrases([]));
    Promise.all([fuente.waitUntilDone(), palabras])
      .then(() => continueRender(handle))
      .catch((e: unknown) => {
        throw e;
      });
  }, [handle, ruta]);

  const tr = tramos(frases, finTexto);
  const k = tr.findIndex((x) => cuadro >= x.desde && cuadro < x.hasta);
  if (k < 0) return null;
  const f = frases[k];
  let actual = -1;
  f.palabras.forEach((p, i) => {
    if (cuadro >= c(p.inicio)) actual = i;
  });
  const ultima = f.palabras[f.palabras.length - 1];
  if (actual === f.palabras.length - 1 && cuadro >= c(ultima.fin)) actual = f.palabras.length;

  // un solo bloque que el navegador parte en renglones (máx. 940 px de ancho), centrado en y = CENTRO
  return (
    <div style={{ position: 'absolute', left: (ancho - 940) / 2, top: CENTRO, width: 940, transform: 'translateY(-50%)', textAlign: 'center' }}>
      <div style={{ fontFamily: fuente.fontFamily, fontWeight: 500, fontSize: TAM, lineHeight: `${ALTO_RENGLON}px`, textShadow: CONTORNO }}>
        {f.palabras.map((p, i) => (
          <span key={i} style={{ color: i === actual ? BLANCO : i < actual ? DICHA : FALTA, fontWeight: p.fuerte ? 700 : 500 }}>
            {p.texto}
            {i < f.palabras.length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>
    </div>
  );
};
