// Saca fotogramas de un video para revisarlo.
//
// Uso (desde la carpeta de un proyecto con Remotion instalado):
//   node fotogramas.mjs out/MiVideo.mp4                 -> primer segundo + 12 repartidos
//   node fotogramas.mjs out/MiVideo.mp4 --n 20          -> 20 repartidos
//   node fotogramas.mjs out/MiVideo.mp4 --en 12.5,31    -> añade esos segundos exactos
//   node fotogramas.mjs out/MiVideo.mp4 --n 0 --en 31   -> solo esos segundos
//   node fotogramas.mjs out/MiVideo.mp4 --grande        -> tamaño completo (por defecto 540 de ancho)
//   node fotogramas.mjs out/MiVideo.mp4 --salida carpeta
//
// Usa el ffmpeg que trae Remotion (npx remotion ffmpeg), así no hay que instalar nada.

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const video = args.find((a) => !a.startsWith('--') && /\.(mp4|mov|webm|mkv)$/i.test(a));
if (!video || !fs.existsSync(video)) {
  console.error('Indica un video que exista: node fotogramas.mjs out/MiVideo.mp4 [--n 12] [--en 3,10.5] [--grande]');
  process.exit(1);
}
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : def;
};
const n = Math.max(0, parseInt(opt('n', '12'), 10) || 0);
const extra = String(opt('en', ''))
  .split(',')
  .map((s) => parseFloat(s))
  .filter((x) => Number.isFinite(x));
const big = args.includes('--grande');
const outDir = opt('salida', path.join('out', 'revision', path.basename(video).replace(/\.[^.]+$/, '')));

const run = (cmd, a) =>
  execSync(['npx', 'remotion', cmd, ...a].join(' '), { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

const q = (p) => `"${p}"`;
const duration = parseFloat(
  run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', q(video)]).trim().split(/\s+/).pop(),
);
if (!Number.isFinite(duration)) {
  console.error('No pude leer la duración del video.');
  process.exit(1);
}

const times = new Set();
if (n > 0) {
  [0, 0.5, 1].forEach((t) => t < duration && times.add(t)); // el gancho
  for (let i = 0; i < n; i++) times.add(+(((i + 0.5) / n) * duration).toFixed(2));
}
extra.forEach((t) => times.add(Math.min(Math.max(t, 0), Math.max(duration - 0.05, 0))));
const list = [...times].sort((a, b) => a - b);
if (list.length === 0) {
  console.error('No hay fotogramas que sacar (usa --n o --en).');
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
const stamp = (t) => {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${String(m).padStart(2, '0')}m${s.toFixed(2).padStart(5, '0')}s`;
};

console.log(`${path.basename(video)}: ${duration.toFixed(1)} s, ${list.length} fotogramas -> ${outDir}`);
for (const t of list) {
  const file = path.join(outDir, `${stamp(t)}.jpg`);
  const a = ['-y', '-v', 'error', '-ss', String(t), '-i', q(video), '-frames:v', '1'];
  if (!big) a.push('-vf', 'scale=540:-2');
  a.push('-q:v', '4', q(file));
  try {
    run('ffmpeg', a);
    console.log(`  ${file}`);
  } catch (e) {
    console.error(`  ✗ ${t}s: ${String(e.stderr || e.message).slice(0, 200)}`);
    process.exitCode = 1;
  }
}
