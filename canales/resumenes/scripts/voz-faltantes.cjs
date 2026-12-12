// Genera solo las frases del narrador que aún no tienen voz (ids nuevos en script.ts) y reimporta.
// Uso: node scripts/voz-faltantes.cjs <video> <IdVoz>
const fs = require('fs');
const { execSync } = require('child_process');
const [video, id] = process.argv.slice(2);
const ids = [...fs.readFileSync(`src/videos/${video}/script.ts`, 'utf8').matchAll(/file:\s*'([^']+)'(?:(?!original:).)*\},?\s*$/gm)].map((m) => m[1]);
const f = `trabajo/${video}/voz/medidas.json`;
const hay = new Set(fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).medidas.map((m) => m.id) : []);
const falta = ids.filter((i) => !hay.has(i));
console.log(video, 'faltan:', falta.join(',') || 'ninguna');
if (falta.length) execSync(`npm run voz -- ${video} ${id} --rate 0 --solo ${falta.join(',')}`, { stdio: 'inherit' });
