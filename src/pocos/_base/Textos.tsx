// Texto en pantalla (biblia de pocos, "Texto en pantalla"), en HTML sobre la imagen:
//   - Subtítulos palabra por palabra al ~66 % de la altura (tercio central-bajo), sans redonda blanca con sombra
//     fuerte y una caja oscura translúcida detrás (se lee sobre el techo blanco y sobre el cielo), máximo dos renglones;
//     la palabra que suena en blanco pleno, las demás al 82 %.
//   - Sellos de dato arriba a la izquierda: número grande con su unidad y una etiqueta chica; entran con la palabra
//     del número (palabras.json) y se van a los 2.5 s.
//   - OSD del casco arriba a la derecha: punto rojo, tiempo transcurrido y pila. Sin fecha ni hora del día.
// palabras.json lo genera `sonido` (formato de public/audio/liminal/cliente-detras/palabras.json); si todavía no
// existe, no hay subtítulos y los sellos entran a la hora del guion.
import React from 'react';
import { loadFont } from '@remotion/google-fonts/Nunito';
import { FPS, type Sello } from './tiempos';

export const fuente = loadFont('normal', { weights: ['600', '700', '800'], subsets: ['latin', 'latin-ext'] });

export type Palabra = { texto: string; renglon?: number; inicio: number; fin: number };
export type Frase = { id: string; renglones?: string[]; palabras: Palabra[] };

const c = (s: number) => Math.floor(s * FPS + 1e-6);
const SOMBRA = '0 0 2px rgba(0,0,0,0.85), 0 2px 4px rgba(0,0,0,0.7), 0 0 14px rgba(0,0,0,0.55), 0 3px 26px rgba(0,0,0,0.4)';
/** Subtítulos: contorno corto más duro (las palabras grises no se pierden en fondos claros). */
const SOMBRA_SUB = '0 0 3px rgba(0,0,0,0.95), 0 2px 3px rgba(0,0,0,0.9), 0 0 10px rgba(0,0,0,0.6)';

// ── Subtítulos ──────────────────────────────────────────────────────────────────────────────────────────────────
const CENTRO_SUB = Math.round(1920 * 0.66);

/** Se borran 0.3 s después de la última palabra (o al entrar la siguiente frase); nada después de `fin`. */
export const Subtitulos: React.FC<{ cuadro: number; frases: Frase[]; ancho: number; fin: number }> = ({ cuadro, frases, ancho, fin }) => {
  const k = frases.findIndex((f, i) => {
    const desde = c(f.palabras[0].inicio);
    const sig = frases[i + 1];
    let hasta = c(f.palabras[f.palabras.length - 1].fin + 0.3);
    if (sig) hasta = Math.min(hasta, c(sig.palabras[0].inicio));
    hasta = Math.min(hasta, c(fin));
    return cuadro >= desde && cuadro < hasta;
  });
  if (k < 0) return null;
  const f = frases[k];
  let actual = -1;
  f.palabras.forEach((p, i) => {
    if (cuadro >= c(p.inicio)) actual = i;
  });
  const ultima = f.palabras[f.palabras.length - 1];
  if (actual === f.palabras.length - 1 && cuadro >= c(ultima.fin)) actual = f.palabras.length;
  const W = 900;
  return (
    <div style={{ position: 'absolute', left: (ancho - W) / 2, top: CENTRO_SUB, width: W, transform: 'translateY(-50%)', textAlign: 'center' }}>
      <div
        style={{
          display: 'inline-block',
          padding: '6px 26px 10px',
          borderRadius: 22,
          background: 'rgba(8,10,14,0.42)',
          fontFamily: fuente.fontFamily,
          fontWeight: 800,
          fontSize: 60,
          lineHeight: '76px',
          textShadow: SOMBRA_SUB,
          letterSpacing: '0.005em',
        }}
      >
        {f.palabras.map((p, i) => (
          <span key={i} style={{ color: i === actual ? '#ffffff' : 'rgba(236,240,245,0.82)' }}>
            {p.texto}
            {i < f.palabras.length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>
    </div>
  );
};

// ── Sellos de dato ──────────────────────────────────────────────────────────────────────────────────────────────
const normal = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ñ]/g, '');

/** Entrada de cada sello: la palabra del número más cercana a la hora del guion (±4 s), o la hora del guion. */
export const entradasSellos = (sellos: ReadonlyArray<Sello>, frases: Frase[]) =>
  sellos.map((s) => {
    let mejor = s.entra;
    let dist = 4;
    for (const f of frases)
      for (const p of f.palabras) {
        if (!s.palabra.test(normal(p.texto))) continue;
        const d = Math.abs(p.inicio - s.entra);
        if (d < dist) {
          dist = d;
          mejor = p.inicio;
        }
      }
    return mejor;
  });

const DURA_SELLO = 2.5;

export const Sellos: React.FC<{ cuadro: number; sellos: ReadonlyArray<Sello>; entradas: number[] }> = ({ cuadro, sellos, entradas }) => {
  const t = cuadro / FPS;
  const k = entradas.findIndex((e) => t >= e && t < e + DURA_SELLO);
  if (k < 0) return null;
  const s = sellos[k];
  const dt = t - entradas[k];
  const entra = Math.min(1, dt / 0.22);
  const sale = Math.min(1, (DURA_SELLO - dt) / 0.3);
  const a = Math.min(entra, sale);
  const y = (1 - entra) * 18;
  return (
    <div style={{ position: 'absolute', left: 64, top: 214, opacity: a, transform: `translateY(${y}px)`, fontFamily: fuente.fontFamily, color: '#fff', textShadow: SOMBRA }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, lineHeight: 1 }}>
        <span style={{ fontSize: 128, fontWeight: 800, letterSpacing: '-0.02em' }}>{s.numero}</span>
        <span style={{ fontSize: 60, fontWeight: 700 }}>{s.unidad}</span>
      </div>
      <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 36, height: 5, borderRadius: 3, background: '#ffd23a', boxShadow: '0 1px 4px rgba(0,0,0,0.4)' }} />
        <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: '0.12em' }}>{s.etiqueta}</span>
      </div>
    </div>
  );
};

// ── OSD del casco ───────────────────────────────────────────────────────────────────────────────────────────────
export const Osd: React.FC<{ reloj: string; pila: number; ancho: number }> = ({ reloj, pila, ancho }) => {
  const H = 34;
  return (
    <div
      style={{
        position: 'absolute',
        right: ancho - 1010,
        top: 200,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        fontFamily: fuente.fontFamily,
        fontWeight: 700,
        fontSize: H,
        color: 'rgba(255,255,255,0.92)',
        textShadow: '0 1px 3px rgba(0,0,0,0.6)',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <div style={{ width: 16, height: 16, borderRadius: 8, background: '#ff2b20', boxShadow: '0 0 6px rgba(255,40,30,0.6)' }} />
      <span>{reloj}</span>
      <svg width={46} height={24} viewBox="0 0 46 24" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.6))' }}>
        <rect x={1.5} y={2.5} width={38} height={19} rx={4} fill="none" stroke="rgba(255,255,255,0.92)" strokeWidth={3} />
        <rect x={41} y={8} width={4} height={8} rx={1.5} fill="rgba(255,255,255,0.92)" />
        {[0, 1, 2, 3].map((i) => (i < pila ? <rect key={i} x={5 + i * 8.5} y={6} width={6.5} height={12} rx={1.5} fill="rgba(255,255,255,0.92)" /> : null))}
      </svg>
    </div>
  );
};
