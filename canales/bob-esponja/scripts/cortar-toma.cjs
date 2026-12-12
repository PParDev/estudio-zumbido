// Corta una narración generada en UNA sola toma (por ejemplo desde la página de ElevenLabs, con <break> entre
// frases) en un archivo por frase, y escribe los mismos tiempos que voz-por-frase.mjs. Así el video no cambia:
// solo apunta a otra carpeta de voz.
//
// Uso: npm run voz:cortar -- <Carpeta> <guion.ts>
//   <Carpeta>   public/voiceover/<Carpeta>/narracion.mp3 es la toma
//   <guion.ts>  archivo con LINES (file, text, pause), p. ej. src/maqueta/tres-y-doce/script.ts
// Escribe public/voiceover/<Carpeta>/<frase>.mp3, timing.json y src/voiceover/<Carpeta>.ts
//
// Los tiempos de cada palabra son aproximados (repartidos por sílabas dentro de la frase): la toma de la página no
// trae marcas por palabra. Para subtítulos por oración y efectos alcanza.
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

// Uso con toma por API: primero `npm run voz -- <Carpeta> <guion.ts> <voiceId>`; deja
// alineacion.json y aquí se usan esos tiempos exactos (más la energía real para cortar en silencio).
const [carpeta, guion] = process.argv.slice(2);
const dir = path.join('public', 'voiceover', carpeta);
const SR = 44100;
const ff = (a) => execFileSync('npx', ['remotion', 'ffmpeg', '-hide_banner', '-y', '-v', 'error', ...a], { shell: true });

// Frases del guion: se leen file/text/pause del archivo TS sin compilarlo
const src = fs.readFileSync(guion, 'utf8');
// --voz <nombre>: solo las frases de esa voz (las que no dicen `voz` son de la narradora). Ver scripts/unir-voces.cjs
const VOZ = process.argv.includes('--voz') ? process.argv[process.argv.indexOf('--voz') + 1] : 'narradora';
const LINES = [...src.matchAll(/\{\s*file:\s*'([^']+)'([^}]*)\}/g)]
  .map((m) => {
    const b = m[2];
    const get = (k) => b.match(new RegExp(`${k}:\\s*'([^']*)'`))?.[1];
    return { file: m[1], text: get('text'), pause: Number(b.match(/pause:\s*([\d.]+)/)?.[1] ?? 0.3), voz: get('voz') ?? 'narradora' };
  })
  .filter((l) => l.voz === VOZ);
if (!LINES.length) throw new Error('No encontré frases en el guion');

const escribir = (timing) => {
  fs.writeFileSync(path.join(dir, 'timing.json'), JSON.stringify(timing, null, 2));
  fs.writeFileSync(
    path.join('src', 'voiceover', `${carpeta}.ts`),
    `// Archivo generado por cortar-toma.cjs (toma única cortada en frases). No lo edites a mano.\n` +
      `import type { NarrationLine } from '../shared/narration';\n\n` +
      `export const narration: NarrationLine[] = ${JSON.stringify(timing, null, 2)};\n`,
  );
  console.log(`Listo: ${timing.length} frases en ${dir}`);
};

// Si la toma se generó por API (generar-toma.mjs) hay tiempos exactos por carácter: se corta con ellos.
const alPath = path.join(dir, 'alineacion.json');
if (fs.existsSync(alPath)) {
  const { alignment: al } = JSON.parse(fs.readFileSync(alPath, 'utf8'));
  const toks = [];
  let cur = null;
  al.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      if (cur) toks.push(cur);
      cur = null;
      return;
    }
    if (!cur) cur = { text: '', start: al.character_start_times_seconds[i], end: 0 };
    cur.text += ch;
    cur.end = al.character_end_times_seconds[i];
  });
  if (cur) toks.push(cur);
  const isTag = (t) => /^\[[^\]]*\]$/.test(t.text);
  // Palabras de cada frase en orden; las marcas [whispers] etc. se guardan para incluir su respiración
  const words = [];
  const tagBefore = [];
  let pendingTag = null;
  for (const t of toks) {
    if (isTag(t)) pendingTag = pendingTag ?? t;
    else {
      words.push(t);
      tagBefore.push(pendingTag);
      pendingTag = null;
    }
  }
  const expected = LINES.flatMap((l) => l.text.split(/\s+/));
  if (expected.length !== words.length) throw new Error(`La alineación tiene ${words.length} palabras y el guion ${expected.length}`);
  expected.forEach((w, i) => {
    if (w.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase() !== words[i].text.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase()) throw new Error(`Palabra ${i}: guion "${w}" ≠ voz "${words[i].text}"`);
  });
  let k = 0;
  const spans = LINES.map((l) => {
    const n = l.text.split(/\s+/).length;
    const ws = words.slice(k, k + n).map((w, j) => ({ ...w, text: l.text.split(/\s+/)[j] }));
    const tag = tagBefore[k];
    k += n;
    return { ws, voiceStart: ws[0].start, voiceEnd: ws[ws.length - 1].end, tagStart: tag ? tag.start : null };
  });
  // La alineación le asigna a la última palabra de una frase el silencio que le sigue, así que su "fin" no sirve
  // para cortar. Se corta con la energía real: entre la última palabra de la frase y la primera de la siguiente se
  // busca el tramo de silencio más largo; la frase termina donde empieza ese silencio y la siguiente arranca justo
  // antes de que vuelva la voz (con un respiro o un [exhales] incluido si suena).
  const tmpW = path.join(os.tmpdir(), `toma-al-${process.pid}.wav`);
  ff(['-i', path.join(dir, 'narracion.mp3'), '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', tmpW]);
  const wb = fs.readFileSync(tmpW);
  fs.unlinkSync(tmpW);
  let wo = 12;
  while (wb.toString('ascii', wo, wo + 4) !== 'data') wo += 8 + wb.readUInt32LE(wo + 4);
  const wn = Math.min(wb.readUInt32LE(wo + 4), wb.length - wo - 8) >> 1;
  const nf = Math.floor(wn / 160); // 10 ms
  const e = new Float32Array(nf);
  for (let f = 0; f < nf; f++) {
    let s = 0;
    for (let i = f * 160; i < (f + 1) * 160; i++) {
      const v = wb.readInt16LE(wo + 8 + i * 2) / 32768;
      s += v * v;
    }
    e[f] = 10 * Math.log10(s / 160 + 1e-12);
  }
  const loudE = [...e].sort((x, y) => x - y)[Math.floor(nf * 0.9)];
  const quiet = loudE - 35;
  const fileStart = [0];
  for (let i = 0; i < spans.length - 1; i++) {
    const from = Math.floor((spans[i].ws[spans[i].ws.length - 1].start + 0.1) * 100);
    const to = Math.min(nf - 1, Math.ceil((spans[i + 1].voiceStart + 0.15) * 100));
    let best = null;
    let runStart = -1;
    for (let f = from; f <= to + 1; f++) {
      const q = f <= to && e[f] < quiet;
      if (q && runStart < 0) runStart = f;
      if (!q && runStart >= 0) {
        if (!best || f - runStart > best.b - best.a) best = { a: runStart, b: f };
        runStart = -1;
      }
    }
    if (!best) {
      // sin silencio claro: el cuadro más bajo
      let m = from;
      for (let f = from; f <= to; f++) if (e[f] < e[m]) m = f;
      best = { a: m, b: m + 1 };
      console.warn(`Aviso: entre ${LINES[i].file} y ${LINES[i + 1].file} no hay silencio claro; corto en el punto más bajo`);
    }
    spans[i].voiceEnd = Math.min(spans[i].voiceEnd, best.a / 100 + 0.02);
    fileStart.push(Math.max(best.a / 100 + 0.05, best.b / 100 - 0.08));
  }
  const durTotal = Number(execFileSync('npx', ['remotion', 'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(dir, 'narracion.mp3')], { shell: true }).toString().trim());
  const timing = LINES.map((l, i) => {
    const s = spans[i];
    const a = fileStart[i];
    const end = i < LINES.length - 1 ? Math.min(fileStart[i + 1], s.voiceEnd + 0.35) : Math.min(durTotal, s.voiceEnd + 0.6);
    ff(['-i', path.join(dir, 'narracion.mp3'), '-ss', a.toFixed(3), '-to', end.toFixed(3), '-c:a', 'libmp3lame', '-b:a', '160k', path.join(dir, `${l.file}.mp3`)]);
    const speechEnd = s.voiceEnd - a;
    // Las pausas del guion de 0.7 s o más (respiro de la espiral, momentos dramáticos) se respetan como mínimo aunque la voz las haya hecho más cortas:
    // son el suspenso (p. ej. el silencio después de "No frenes"). Como cada frase es su propio archivo, alargar la
    // pausa solo mueve el inicio de la siguiente.
    const measured = i < LINES.length - 1 ? fileStart[i + 1] - a - speechEnd : l.pause;
    const pause = l.pause >= 0.7 ? Math.max(measured, l.pause) : measured;
    console.log(`${l.file.padEnd(12)} voz ${speechEnd.toFixed(2)} s · silencio ${(i < LINES.length - 1 ? spans[i + 1].voiceStart - s.voiceEnd : l.pause).toFixed(2)} s · ${l.text.slice(0, 45)}`);
    return {
      file: l.file,
      text: l.text,
      speechEnd: +speechEnd.toFixed(3),
      pause: +pause.toFixed(3),
      words: s.ws.map((w) => ({ text: w.text, start: +(w.start - a).toFixed(3), end: +(w.end - a).toFixed(3) })),
    };
  });
  escribir(timing);
  process.exit(0);
}

// Toma completa a mono
const tmp = path.join(os.tmpdir(), `toma-${process.pid}.wav`);
ff(['-i', path.join(dir, 'narracion.mp3'), '-ac', '1', '-ar', String(SR), '-c:a', 'pcm_s16le', tmp]);
const b = fs.readFileSync(tmp);
let o = 12;
while (b.toString('ascii', o, o + 4) !== 'data') o += 8 + b.readUInt32LE(o + 4);
const n = Math.min(b.readUInt32LE(o + 4), b.length - o - 8) >> 1;
const x = new Float32Array(n);
for (let i = 0; i < n; i++) x[i] = b.readInt16LE(o + 8 + i * 2) / 32768;
fs.unlinkSync(tmp);

// Energía cada 10 ms y tramos de silencio
const FR = SR / 100;
const fr = Math.floor(n / FR);
const en = new Float32Array(fr);
for (let f = 0; f < fr; f++) {
  let s = 0;
  for (let i = f * FR; i < (f + 1) * FR; i++) s += x[i] * x[i];
  en[f] = 10 * Math.log10(s / FR + 1e-12);
}
const loud = [...en].sort((a, c) => a - c)[Math.floor(fr * 0.9)];
const thr = loud - 35;
const gaps = [];
let run = 0;
let first = -1;
let last = -1;
for (let f = 0; f < fr; f++) {
  if (en[f] > thr) {
    if (first < 0) first = f;
    if (last >= 0 && run >= 15) gaps.push({ a: last + 1, b: f, len: run / 100 });
    last = f;
    run = 0;
  } else run++;
}
console.log(`Toma de ${(n / SR).toFixed(1)} s, ${gaps.length} silencios de 150 ms o más`);

// Elegir los N−1 cortes entre los silencios. El largo del silencio no basta: una voz expresiva puede pausar más
// dentro de una frase (en un punto) que entre frases. Lo que sí se mantiene es la velocidad de habla, así que se
// eligen los cortes que dejan a todas las frases con una duración parecida a la esperada por su número de sílabas.
// Programación dinámica sobre (frase, silencio donde termina).
const syl = (w) => Math.max(1, (w.toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length);
const sylls = LINES.map((l) => l.text.split(/\s+/).reduce((s, w) => s + syl(w) + (/[.:;?!…]$/.test(w) ? 1.5 : /,$/.test(w) ? 0.5 : 0), 0));
const K = LINES.length - 1;
const G = gaps.length;
if (G < K) throw new Error(`Hay menos silencios (${G}) que cortes necesarios (${K})`);
const startOf = (h) => (h < 0 ? first / 100 : gaps[h].b / 100); // inicio de voz tras el silencio h (−1: inicio)
const endOf = (g) => (g >= G ? (last + 1) / 100 : gaps[g].a / 100); // fin de voz antes del silencio g (G: final)
const pausesTotal = LINES.slice(0, -1).reduce((s, l) => s + l.pause, 0);
const rate = ((last + 1 - first) / 100 - pausesTotal) / sylls.reduce((s, v) => s + v, 0); // s por sílaba
const lineCost = (k, h, g) => {
  const dur = endOf(g) - startOf(h);
  if (dur <= 0.2) return 1e6;
  const r = Math.log(dur / (sylls[k] * rate));
  const len = g < G ? gaps[g].len : 0;
  return 6 * r * r - Math.min(len, 1.5) * 0.5;
};
const INF = 1e12;
// dp[k][g]: costo de las frases 0..k con la frase k terminando en el silencio g
const dp = Array.from({ length: K + 1 }, () => new Float64Array(G + 1).fill(INF));
const prev = Array.from({ length: K + 1 }, () => new Int32Array(G + 1).fill(-2));
for (let g = 0; g < G; g++) dp[0][g] = lineCost(0, -1, g);
for (let k = 1; k <= K; k++) {
  const gs = k === K ? [G] : [...Array(G).keys()];
  for (const g of gs) {
    for (let h = k - 1; h < g; h++) {
      if (dp[k - 1][h] >= INF) continue;
      const c = dp[k - 1][h] + lineCost(k, h, g);
      if (c < dp[k][g]) {
        dp[k][g] = c;
        prev[k][g] = h;
      }
    }
  }
}
const cuts = [];
let g = G;
for (let k = K; k >= 1; k--) {
  g = prev[k][g];
  cuts.unshift(gaps[g]);
}
console.log(`Cortes en los silencios: ${cuts.map((c) => gaps.indexOf(c)).join(', ')}`);

// Límites de cada frase (en cuadros de 10 ms): de fin de silencio a inicio del siguiente
const bounds = LINES.map((_, i) => ({ a: i === 0 ? first : cuts[i - 1].b, b: i === LINES.length - 1 ? last + 1 : cuts[i].a }));

const timing = LINES.map((l, i) => {
  const a = Math.max(0, bounds[i].a - 3); // 30 ms de aire antes
  const bEnd = bounds[i].b;
  const start = a / 100;
  const voiceStart = bounds[i].a / 100 - start;
  const speech = (bEnd - bounds[i].a) / 100;
  // Archivo de la frase: desde 30 ms antes hasta 80 ms después (sin comerse la siguiente)
  const end = Math.min(i < LINES.length - 1 ? cuts[i].b / 100 - 0.02 : n / SR, bEnd / 100 + 0.08);
  ff(['-i', path.join(dir, 'narracion.mp3'), '-ss', start.toFixed(3), '-to', end.toFixed(3), '-c:a', 'libmp3lame', '-b:a', '160k', path.join(dir, `${l.file}.mp3`)]);
  // Palabras repartidas por sílabas (las pausas de puntuación cuentan como media sílaba extra)
  const words = l.text.split(/\s+/);
  const weights = words.map((w) => syl(w) + (/[,.:;?!…]$/.test(w) ? 0.5 : 0));
  const wsum = weights.reduce((s, v) => s + v, 0);
  let t = voiceStart;
  const W = words.map((w, k) => {
    const d = (weights[k] / wsum) * speech;
    const out = { text: w, start: +t.toFixed(3), end: +(t + d * (/[,.:;?!…]$/.test(w) ? 0.75 : 1)).toFixed(3) };
    t += d;
    return out;
  });
  const realPause = i < LINES.length - 1 ? (cuts[i].b - bEnd) / 100 : l.pause;
  return { file: l.file, text: l.text, speechEnd: +(voiceStart + speech).toFixed(3), pause: +Math.max(0.15, realPause - (end - bEnd / 100) + (end - bEnd / 100)).toFixed(3), words: W, _clip: +(end - start).toFixed(3) };
});

// La pausa real queda entre el fin de la voz de una frase y el inicio de la voz de la siguiente
for (let i = 0; i < timing.length - 1; i++) {
  const voiceEndAbs = bounds[i].b / 100;
  const nextVoiceAbs = bounds[i + 1].a / 100;
  const nextFileStart = Math.max(0, bounds[i + 1].a - 3) / 100;
  // speechEnd + pause debe llevar al inicio del archivo siguiente
  const fileStart = Math.max(0, bounds[i].a - 3) / 100;
  timing[i].pause = +(nextFileStart - fileStart - timing[i].speechEnd).toFixed(3);
  timing[i]._gap = +(nextVoiceAbs - voiceEndAbs).toFixed(2);
}
timing[timing.length - 1].pause = LINES[LINES.length - 1].pause;

for (const [i, t] of timing.entries()) console.log(`${t.file.padEnd(12)} voz ${t.speechEnd.toFixed(2)} s · silencio ${(t._gap ?? t.pause).toFixed(2)} s (guion ${LINES[i].pause}) · ${t.text.slice(0, 40)}`);
const clean = timing.map(({ _clip, _gap, ...t }) => t);
fs.writeFileSync(path.join(dir, 'timing.json'), JSON.stringify(clean, null, 2));
fs.writeFileSync(
  path.join('src', 'voiceover', `${carpeta}.ts`),
  `// Archivo generado por cortar-toma.cjs (toma única cortada por silencios). No lo edites a mano.\n` +
    `import type { NarrationLine } from '../shared/narration';\n\n` +
    `export const narration: NarrationLine[] = ${JSON.stringify(clean, null, 2)};\n`,
);
console.log(`Listo: ${clean.length} frases en ${dir}`);
