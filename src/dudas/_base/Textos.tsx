// Texto en pantalla de `dudas` (biblia, "Texto en pantalla"), en HTML sobre la imagen 3D. Salió de
// src/dudas/luz-apagada/video/Textos.tsx y src/dudas/nube/video/Textos.tsx (que no la usan):
//   - La pregunta arriba (zona 12–28 % de la altura), letra redonda y gruesa, blanca con contorno oscuro y el último
//     renglón en amarillo; entra con rebote y se va al empezar la explicación.
//   - Subtítulos palabra por palabra en el tercio bajo, solo de la voz del narrador, un renglón corto a la vez.
// Los sellos de dato no van aquí: son gis dentro de la escena (pizarron.ts).
import React from 'react';
import { loadFont } from '@remotion/google-fonts/Fredoka';
import { clamp, facil } from './motor/curvas';

export const fuente = loadFont('normal', { weights: ['500', '600', '700'], subsets: ['latin', 'latin-ext'] });

export type Palabra = { texto: string; renglon?: number; inicio: number; fin: number };
export type Frase = { id: string; renglones?: string[]; palabras: Palabra[] };

export type ConfigTextos = {
  fps: number;
  /** la pregunta: renglones con su tamaño en px (el último va en amarillo, salvo que diga su color) */
  pregunta: { renglones: Array<{ texto: string; tam: number; color?: string }>; entra: number; sale: number; giro?: number };
  /** altura de los subtítulos por tramo [segundo, 0–1 del alto], según donde está la cara de Tilo en cada toma */
  alturas: Array<[number, number]>;
  /** altura antes del primer tramo */
  alturaInicial?: number;
  /** letras por renglón de subtítulo */
  letras?: number;
};

const AMARILLO = '#FFE14D';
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
const COLA = 0.6;

const letrasDe = (ps: Palabra[]) => ps.map((p) => p.texto).join(' ').length;
/** Parte cada frase en renglones cortos, de preferencia donde hay coma o punto. */
const enTrozos = (frases: Frase[], max: number): Frase[] =>
  frases.flatMap((f) => {
    const out: Palabra[][] = [];
    let act: Palabra[] = [];
    f.palabras.forEach((p) => {
      if (act.length > 0 && letrasDe([...act, p]) > max) {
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

export const crearTextos = (cfg: ConfigTextos) => {
  const { fps, pregunta } = cfg;
  const c = (s: number) => Math.floor(s * fps + 1e-6);
  const n = pregunta.renglones.length;
  const giro = pregunta.giro ?? 1.2;
  const alturaSub = (t: number) => cfg.alturas.reduce((h, [d, v]) => (t >= d ? v : h), cfg.alturaInicial ?? 0.775);

  const Pregunta: React.FC<{ cuadro: number; ancho: number; alto: number }> = ({ cuadro, ancho, alto }) => {
    const t = cuadro / fps;
    if (t < pregunta.entra || t >= pregunta.sale + 0.3) return null;
    return (
      <div style={{ position: 'absolute', left: 0, width: ancho, top: alto * 0.12, height: alto * 0.16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {pregunta.renglones.map((r, i) => {
          const dt = t - pregunta.entra - i * 0.06;
          const entra = facil(clamp(dt / 0.35), 'rebote');
          const sale = clamp((t - pregunta.sale) / 0.25);
          const esc = Math.max(0, entra) * (1 - sale);
          return (
            <div
              key={i}
              style={{
                fontFamily: fuente.fontFamily,
                fontWeight: 700,
                fontSize: r.tam,
                lineHeight: 1.12,
                color: r.color ?? (i === n - 1 ? AMARILLO : '#FFFFFF'),
                textShadow: CONTORNO_PREGUNTA,
                transform: `scale(${esc}) rotate(${(i - (n - 1) / 2) * -giro}deg)`,
                opacity: dt < 0 ? 0 : 1,
                whiteSpace: 'nowrap',
              }}
            >
              {r.texto}
            </div>
          );
        })}
      </div>
    );
  };

  const Subtitulos: React.FC<{ cuadro: number; frases: Frase[]; ancho: number; alto: number }> = ({ cuadro, frases: enteras, ancho, alto }) => {
    const frases = enTrozos(enteras, cfg.letras ?? 27);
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
            <span key={i} style={{ color: i === actual ? AMARILLO : i < actual ? '#FFFFFF' : 'rgba(255,255,255,0.9)', display: 'inline-block', marginRight: i < f.palabras.length - 1 ? '0.06em' : 0, transform: i === actual ? 'scale(1.06)' : undefined }}>
              {p.texto}
              {i < f.palabras.length - 1 ? ' ' : ''}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return { Pregunta, Subtitulos };
};
