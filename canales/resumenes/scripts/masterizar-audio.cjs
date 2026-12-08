// Masteriza el audio de un video a −14 LUFS integrados con picos por debajo de −1 dBTP (el volumen con que trabajan
// Shorts, TikTok y Reels) y lo vuelve a poner en el video sin tocar la imagen.
//
// Uso:
//   npm run master -- out/x/video.mp4                       -> masteriza el audio del propio video
//   npm run master -- out/x/video.mp4 --audio out/x/m.wav   -> usa otra mezcla (render con --codec=wav)
//   --lufs -14   objetivo de volumen      --salida otro.mp4   (por defecto reemplaza el video)
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
const video = args[0];
if (!video || !fs.existsSync(video)) {
  console.error('Indica el video: npm run master -- <video.mp4> [--audio mezcla.wav] [--lufs -14]');
  process.exit(1);
}
const TARGET = Number(opt('lufs', -14));
const CEIL_DB = -2.5; // pico de muestra; deja margen para el pico real (true peak) tras el AAC
const salida = opt('salida', video);
const tmp = (n) => path.join(os.tmpdir(), `master-${process.pid}-${n}`);

const ff = (a) => execFileSync('npx', ['remotion', 'ffmpeg', '-hide_banner', '-nostats', '-y', ...a], { shell: true, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
// loudnorm solo mide (no se usa para corregir) y escribe su informe en stderr
const medir = (file) => {
  const r = spawnSync('npx', ['remotion', 'ffmpeg', '-hide_banner', '-nostats', '-i', file, '-vn', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], { shell: true, encoding: 'utf8' });
  const e = r.stderr;
  const j = JSON.parse(e.slice(e.lastIndexOf('{'), e.lastIndexOf('}') + 1));
  return { i: Number(j.input_i), tp: Number(j.input_tp), lra: Number(j.input_lra) };
};

const leerWav = (file) => {
  const b = fs.readFileSync(file);
  let o = 12;
  let ch = 2;
  let sr = 48000;
  while (b.toString('ascii', o, o + 4) !== 'data') {
    if (b.toString('ascii', o, o + 4) === 'fmt ') {
      ch = b.readUInt16LE(o + 10);
      sr = b.readUInt32LE(o + 12);
    }
    o += 8 + b.readUInt32LE(o + 4);
  }
  const n = Math.floor(Math.min(b.readUInt32LE(o + 4), b.length - o - 8) / (2 * ch));
  const x = Array.from({ length: ch }, () => new Float32Array(n));
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) x[c][i] = b.readInt16LE(o + 8 + (i * ch + c) * 2) / 32768;
  return { x, sr, n, ch };
};
const escribirWav = (file, { x, sr, n, ch }) => {
  const b = Buffer.alloc(44 + n * ch * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + n * ch * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(ch, 22);
  b.writeUInt32LE(sr, 24);
  b.writeUInt32LE(sr * ch * 2, 28);
  b.writeUInt16LE(ch * 2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(n * ch * 2, 40);
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x[c][i] * 32767))), 44 + (i * ch + c) * 2);
  fs.writeFileSync(file, b);
};

// Limitador con anticipación: la ganancia baja suavemente antes de cada pico y vuelve después.
// Mínimo deslizante de la ganancia necesaria y luego promedio, así nunca pasa del techo.
const limitar = (a, gainDb) => {
  const g = Math.pow(10, gainDb / 20);
  const ceil = Math.pow(10, CEIL_DB / 20);
  const L = Math.round(a.sr * 0.005); // 5 ms de anticipación
  const HOLD = Math.round(a.sr * 0.03);
  const need = new Float32Array(a.n);
  for (let i = 0; i < a.n; i++) {
    let p = 0;
    for (let c = 0; c < a.ch; c++) p = Math.max(p, Math.abs(a.x[c][i] * g));
    need[i] = p > ceil ? ceil / p : 1;
  }
  // mínimo en [i - L - HOLD, i + L]
  const m = new Float32Array(a.n);
  const dq = [];
  let head = 0;
  for (let j = 0; j < a.n + L; j++) {
    if (j < a.n) {
      while (dq.length > head && need[dq[dq.length - 1]] >= need[j]) dq.pop();
      dq.push(j);
    }
    const i = j - L;
    if (i < 0) continue;
    while (dq[head] < i - L - HOLD) head++;
    m[i] = need[dq[head]];
  }
  // Promedio centrado de L muestras: cada valor promediado alrededor de un pico ya es ≤ la ganancia que ese pico
  // necesita (el mínimo cubre ±L), así que el techo se respeta y la ganancia cambia sin saltos.
  const pre = new Float64Array(a.n + 1);
  for (let i = 0; i < a.n; i++) pre[i + 1] = pre[i] + m[i];
  const h = Math.floor(L / 2);
  let reduccion = 0;
  let donde = 0;
  let fuerte = 0;
  for (let i = 0; i < a.n; i++) {
    const lo = Math.max(0, i - h);
    const hi = Math.min(a.n - 1, i + h);
    const k = (pre[hi + 1] - pre[lo]) / (hi - lo + 1);
    const r = -20 * Math.log10(k);
    if (r > reduccion) {
      reduccion = r;
      donde = i / a.sr;
    }
    if (r > 3) fuerte++;
    for (let c = 0; c < a.ch; c++) a.x[c][i] *= g * k;
  }
  return { max: reduccion, donde, fuerte: (100 * fuerte) / a.n };
};

const fuente = opt('audio', null);
const crudo = tmp('crudo.wav');
ff(['-i', fuente ?? video, '-vn', '-ac', '2', '-ar', '48000', '-c:a', 'pcm_s16le', crudo]);
const antes = medir(crudo);
console.log(`Antes:   ${antes.i.toFixed(1)} LUFS, pico real ${antes.tp.toFixed(1)} dBTP, rango ${antes.lra.toFixed(1)} LU`);

// Dos pasadas: el limitador baja un poco el volumen integrado, la segunda lo compensa
let gain = TARGET - antes.i;
const master = tmp('master.wav');
let res;
for (let pasada = 0; pasada < 3; pasada++) {
  const a = leerWav(crudo);
  const red = limitar(a, gain);
  escribirWav(master, a);
  res = medir(master);
  console.log(`Pasada ${pasada + 1}: ganancia ${gain.toFixed(1)} dB, limitador hasta ${red.max.toFixed(1)} dB (en ${red.donde.toFixed(1)} s; más de 3 dB el ${red.fuerte.toFixed(2)} % del tiempo) → ${res.i.toFixed(1)} LUFS, pico real ${res.tp.toFixed(1)} dBTP`);
  if (Math.abs(res.i - TARGET) < 0.3) break;
  gain += TARGET - res.i;
}

const destino = tmp('video.mp4');
ff(['-i', video, '-i', master, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', destino]);
fs.copyFileSync(destino, salida);
const final = medir(salida);
console.log(`Final (${salida}): ${final.i.toFixed(1)} LUFS, pico real ${final.tp.toFixed(1)} dBTP`);
for (const f of [crudo, master, destino]) fs.rmSync(f, { force: true });
if (final.tp > -1) console.warn('Aviso: el pico real pasa de −1 dBTP; baja CEIL_DB.');
