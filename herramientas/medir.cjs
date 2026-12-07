// Mide volumen y formato de un audio o video: LUFS integrados, pico real, LRA y, si es video, tamaño y duración.
// Uso: npm run medir -- <archivo.wav|mp4> [otro ...]
// Usa el ffmpeg de Remotion (no trae ebur128; loudnorm da la misma medida EBU R128).
const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const RAIZ = path.join(__dirname, '..');
const archivos = process.argv.slice(2);
if (archivos.length === 0) {
  console.error('Uso: npm run medir -- <archivo.wav|mp4> [otro ...]');
  process.exit(1);
}

let mal = false;
for (const a of archivos) {
  const f = path.resolve(process.env.INIT_CWD || process.cwd(), a);
  if (!fs.existsSync(f)) {
    console.error(`${a}: no existe`);
    mal = true;
    continue;
  }
  const r = spawnSync(`npx remotion ffmpeg -hide_banner -nostats -i "${f}" -vn -af loudnorm=print_format=json -f null -`, {
    shell: true, encoding: 'utf8', cwd: RAIZ,
  });
  const e = r.stderr || '';
  const i = e.lastIndexOf('{');
  const j = e.lastIndexOf('}');
  if (i < 0) {
    console.error(`${a}: ffmpeg no midió\n${e.slice(-600)}`);
    mal = true;
    continue;
  }
  const m = JSON.parse(e.slice(i, j + 1));
  const lufs = Number(m.input_i);
  const tp = Number(m.input_tp);
  const dur = (e.match(/Duration: (\d+):(\d+):([\d.]+)/) || []).slice(1).map(Number);
  const seg = dur.length ? dur[0] * 3600 + dur[1] * 60 + dur[2] : NaN;
  const video = (e.match(/Video: .*?(\d{3,5})x(\d{3,5}).*?([\d.]+) fps/) || []).slice(1);
  const mb = fs.statSync(f).size / 1e6;
  const ok = Math.abs(lufs + 14) <= 1 && tp <= -1;
  console.log(`${a}\n  ${lufs.toFixed(2)} LUFS, pico real ${tp.toFixed(2)} dBTP, LRA ${Number(m.input_lra).toFixed(1)}` +
    `  ${ok ? 'OK (−14 ±1 LUFS, ≤ −1 dBTP)' : 'FUERA de −14 LUFS / −1 dBTP'}` +
    `\n  ${seg.toFixed(2)} s, ${mb.toFixed(0)} MB${video.length ? `, ${video[0]}×${video[1]} a ${video[2]} fps` : ''}`);
  if (!ok) mal = true;
}
process.exit(mal ? 1 : 0);
