// Tiempos estimados de una narración que todavía no tiene voz: sirve para armar y revisar el video antes de gastar
// créditos. Cuando exista la voz, se usa src/voiceover/<Video>.ts (tiempos reales) en lugar de esto.
import type { NarrationLine } from './narration';

const CARACTERES_POR_SEGUNDO = 14.5; // ritmo aproximado de un narrador en español

export const estimarLineas = (
  lines: { file: string; text: string; pause: number }[],
  cps = CARACTERES_POR_SEGUNDO,
): NarrationLine[] =>
  lines.map(({ file, text, pause }) => {
    const speechEnd = text.length / cps;
    const palabras = text.split(/\s+/).filter(Boolean);
    const pesos = palabras.map((p) => p.length + 1);
    const total = pesos.reduce((a, b) => a + b, 0);
    let t = 0;
    const words = palabras.map((p, i) => {
      const d = (pesos[i] / total) * speechEnd;
      const w = { text: p, start: t, end: t + d };
      t += d;
      return w;
    });
    return { file, text, pause, speechEnd, words };
  });
