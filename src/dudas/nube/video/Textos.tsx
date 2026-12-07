// Copia de src/dudas/luz-apagada/video/Textos.tsx (pregunta y alturas de nube).
// Texto en pantalla de `dudas` (biblia, "Texto en pantalla"), en HTML sobre la imagen 3D:
//   - La pregunta arriba (zona 12–28 % de la altura), letra redonda y gruesa, blanca con contorno oscuro; entra con
//     rebote y se va al empezar la explicación.
//   - Subtítulos palabra por palabra en el tercio bajo (70–80 %), solo de la voz del narrador.
// Carga de palabras.json y karaoke copiados de src/pocos/aerogenerador/Textos.tsx (formato de
// public/audio/liminal/cliente-detras/palabras.json), con el estilo de este canal. Los sellos de dato no van aquí:
// son gis dentro de la escena (video/pizarron.ts).
import React from 'react';
import { loadFont } from '@remotion/google-fonts/Fredoka';
import { clamp, facil } from '../motor/curvas';
import { FPS, PREGUNTA, T } from './tiempos';

export const fuente = loadFont('normal', { weights: ['500', '600', '700'], subsets: ['latin', 'latin-ext'] });

export type Palabra = { texto: string; renglon?: number; inicio: number; fin: number };
export type Frase = { id: string; renglones?: string[]; palabras: Palabra[] };

export const RUTA_PALABRAS = 'audio/dudas/nube/palabras.json';

const c = (s: number) => Math.floor(s * FPS + 1e-6);
/** contorno oscuro (morado muy oscuro, como el contorno de la escena) */
const contorno = (px: number, col = '#1d1626') => {
  const s: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    s.push(`${(Math.cos(a) * px).toFixed(1)}px ${(Math.sin(a) * px).toFixed(1)}px 0 ${col}`);
  }
  return s.join(', ');
};
const CONTORNO_PREGUNTA = `${contorno(7)}, 0 10px 0 #1d1626, 0 14px 24px rgba(0,0,0,0.35)`;
const CONTORNO_SUB = `${contorno(5)}, 0 6px 0 #1d1626`;

// ── La pregunta ─────────────────────────────────────────────────────────────────────────────────────────────────
const RENGLONES = ['¿Cuánto pesa', 'una nube?'];

export const Pregunta: React.FC<{ cuadro: number; ancho: number; alto: number }> = ({ cuadro, ancho, alto }) => {
  const t = cuadro / FPS;
  if (t < PREGUNTA.entra || t >= PREGUNTA.sale + 0.3) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: ancho, top: alto * 0.12, height: alto * 0.16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      {RENGLONES.map((r, i) => {
        const dt = t - PREGUNTA.entra - i * 0.06;
        const entra = facil(clamp(dt / 0.35), 'rebote');
        const sale = clamp((t - PREGUNTA.sale) / 0.25);
        const esc = Math.max(0, entra) * (1 - sale);
        return (
          <div
            key={i}
            style={{
              fontFamily: fuente.fontFamily,
              fontWeight: 700,
              fontSize: i === 1 ? 104 : 88,
              lineHeight: 1.12,
              color: i === 1 ? '#FFE14D' : '#FFFFFF',
              textShadow: CONTORNO_PREGUNTA,
              transform: `scale(${esc}) rotate(${(i - 0.5) * -2.4}deg)`,
              opacity: dt < 0 ? 0 : 1,
              whiteSpace: 'nowrap',
            }}
          >
            {r}
          </div>
        );
      })}
    </div>
  );
};

// ── Subtítulos ──────────────────────────────────────────────────────────────────────────────────────────────────
const COLA = 0.6;
/** Altura de los subtítulos por tramo: siempre debajo de la cara de Tilo en esa toma. */
const ALTURAS: Array<[number, number]> = [
  [0, 0.88],
  [T.n2, 0.84],
  [T.congelemos, 0.82],
  [T.n4, 0.8],
  [T.n5, 0.82],
  [T.n6, 0.8],
  [T.n8, 0.82],
  [T.descongela, 0.8],
];
const alturaSub = (t: number) => ALTURAS.reduce((h, [d, v]) => (t >= d ? v : h), 0.775);

const letras = (ps: Palabra[]) => ps.map((p) => p.texto).join(' ').length;
/** Parte cada frase en renglones cortos (≤ 27 letras), de preferencia donde hay coma o punto. */
const enTrozos = (frases: Frase[]): Frase[] =>
  frases.flatMap((f) => {
    const out: Palabra[][] = [];
    let act: Palabra[] = [];
    f.palabras.forEach((p) => {
      if (act.length > 0 && letras([...act, p]) > 27) {
        out.push(act);
        act = [];
      }
      act.push(p);
      if (/[.,:;?!…]$/.test(p.texto)) {
        out.push(act);
        act = [];
      }
    });
    if (act.length > 0) out.push(act);
    return out.map((palabras, i) => ({ id: `${f.id}-${i}`, palabras }));
  });

export const Subtitulos: React.FC<{ cuadro: number; frases: Frase[]; ancho: number; alto: number }> = ({ cuadro, frases: enteras, ancho, alto }) => {
  const frases = enTrozos(enteras);
  const k = frases.findIndex((f, i) => {
    const desde = c(f.palabras[0].inicio);
    const sig = frases[i + 1];
    let hasta = c(f.palabras[f.palabras.length - 1].fin + COLA);
    if (sig) hasta = Math.min(hasta, c(sig.palabras[0].inicio));
    return cuadro >= desde && cuadro < hasta;
  });
  if (k < 0) return null;
  const f = frases[k];
  let actual = -1;
  f.palabras.forEach((p, i) => {
    if (cuadro >= c(p.inicio)) actual = i;
  });
  const W = 900;
  return (
    <div style={{ position: 'absolute', left: (ancho - W) / 2, top: Math.round(alto * alturaSub(f.palabras[0].inicio + 1e-3)), width: W, transform: 'translateY(-50%)', textAlign: 'center' }}>
      <div style={{ fontFamily: fuente.fontFamily, fontWeight: 600, fontSize: 62, lineHeight: '80px', textShadow: CONTORNO_SUB, letterSpacing: '0.01em', whiteSpace: 'pre' }}>
        {f.palabras.map((p, i) => (
          <span key={i} style={{ color: i === actual ? '#FFE14D' : i < actual ? '#FFFFFF' : 'rgba(255,255,255,0.9)', display: 'inline-block', marginRight: i < f.palabras.length - 1 ? '0.06em' : 0, transform: i === actual ? 'scale(1.06)' : undefined }}>
            {p.texto}
            {i < f.palabras.length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>
    </div>
  );
};
