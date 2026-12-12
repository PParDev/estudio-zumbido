// Voz del narrador en la laptop con tarjeta NVIDIA (Qwen3-TTS, QWEN_DEVICE=cuda) y vuelta a esta PC.
// Uso: node scripts/voz-laptop.cjs <video> <IdVoz> [--solo f03,f07]
// Toma ~/gpu.lock (atómico) mientras usa la tarjeta, trae trabajo/<video>/voz/ y corre `voz-plancton --importar --rate 0`.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const args = process.argv.slice(2);
const [video, idVoz] = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--solo');
const solo = args.includes('--solo') ? args[args.indexOf('--solo') + 1] : '';
if (!video || !idVoz) throw new Error('Uso: node scripts/voz-laptop.cjs <video> <IdVoz> [--solo f01,f02]');
const K = ['-i', path.join(process.env.USERPROFILE || process.env.HOME, '.ssh', 'pardo_server')], H = 'pardo@192.168.1.186';
const sh = (c, o = {}) => cp.spawnSync('ssh', [...K, H, c], { encoding: 'utf8', ...o });
const fuente = fs.readFileSync(path.join('src', video.startsWith('corto-') ? 'cortos' : 'videos', video, 'script.ts'), 'utf8');
const lineas = [];
for (const l of fuente.split('\n')) {
  const m = l.match(/^\s*\{\s*file:\s*'([^']+)',\s*text:\s*'(.*?)',\s*pause(.*)\},?\s*$/);
  if (!m || /original:/.test(m[3])) continue;
  lineas.push({ id: m[1], texto: m[2].split("\\'").join("'") });
}
const local = path.resolve('trabajo', video, 'voz'); fs.mkdirSync(local, { recursive: true });
fs.writeFileSync(path.join(local, 'lineas.json'), JSON.stringify({ lineas }, null, 1));
const rem = `~/trab-voz/${video}`;
sh(`mkdir -p ${rem}/voz`);
// Traer medidas.json previo para que --solo mezcle
if (solo && fs.existsSync(path.join(local, 'medidas.json'))) cp.spawnSync('scp', ['-q', ...K, path.join(local, 'medidas.json'), `${H}:${rem}/voz/`]);
cp.spawnSync('scp', ['-q', ...K, path.join(local, 'lineas.json'), `${H}:${rem}/voz/`]);
process.stdout.write('Esperando la tarjeta… ');
while (sh('(set -o noclobber; echo resumenes-voz $(date +%H:%M) > ~/gpu.lock)').status !== 0) cp.spawnSync('powershell', ['-NoProfile', '-Command', 'Start-Sleep -Seconds 15']);
console.log('lista, generando la voz');
try {
  const r = sh(`cd ~/qwen3tts && source ~/venv/bin/activate && QWEN_DEVICE=cuda HF_HOME=~/hf python narrar_cinta_qwen.py ${rem}/voz/lineas.json ~/ref/plancton_ref.wav ${rem}/voz ${solo ? '--solo ' + solo : ''} 2>&1 | tail -5`);
  console.log(r.stdout);
} finally { sh('rm -f ~/gpu.lock'); }
const t = cp.spawnSync('scp', ['-q', '-r', ...K, `${H}:${rem}/voz/.`, local], { stdio: 'inherit' });
if (t.status) throw new Error('No pude traer la voz');
cp.execSync(`node scripts/voz-plancton.cjs ${video} ${idVoz} --rate 0 --importar`, { stdio: 'inherit' });
