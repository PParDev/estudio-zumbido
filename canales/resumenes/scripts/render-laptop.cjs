// Render en la laptop con tarjeta (Ubuntu): copia src/ y los assets del video, renderiza, masteriza a -14 LUFS y trae
// out/videos/<carpeta>/video.mp4. Toma ~/gpu.lock (un solo trabajo pesado a la vez en la laptop).
// Uso: node scripts/render-laptop.cjs <carpeta> <IdComposicion>
const fs = require('fs'), path = require('path'), cp = require('child_process');
const [c, Id] = process.argv.slice(2);
if (!c || !Id) throw new Error('Uso: node scripts/render-laptop.cjs <carpeta> <IdComposicion>');
const O = c.startsWith('corto-') ? 'out/cortos' : 'out/videos'; // cortos "¿Qué pasó?" van aparte (2026-12-11)
const K = ['-i', path.join(process.env.USERPROFILE || process.env.HOME, '.ssh', 'pardo_server')], H = 'pardo@192.168.1.186';
const sh = (cmd, o = {}) => cp.spawnSync('ssh', [...K, H, cmd], { encoding: 'utf8', ...o });
const partes = ['src', 'package.json', `public/clips/${c}`, `public/imagenes/${c}`, `public/voiceover/${Id}`].filter((p) => fs.existsSync(p));
console.log('Copiando', partes.join(' '));
const tar = cp.spawnSync('bash', ['-c', `tar -cf - ${partes.join(' ')} | ssh -i ~/.ssh/pardo_server ${H} 'cd ~/resumenes && tar -xf -'`], { stdio: 'inherit' });
if (tar.status) throw new Error('No pude copiar a la laptop');
process.stdout.write('Esperando la laptop… ');
while (sh(`(set -o noclobber; echo resumenes-render ${c} $(date +%H:%M) > ~/gpu.lock)`).status !== 0) cp.spawnSync('powershell', ['-NoProfile', '-Command', 'Start-Sleep -Seconds 15']);
console.log('renderizando');
let r;
try {
  r = sh(`export PATH=~/node/bin:$PATH; cd ~/resumenes && mkdir -p ${O}/${c} && npx remotion render ${Id} ${O}/${c}/video.mp4 --concurrency=8 --timeout=240000 > ${O}/${c}/render.log 2>&1 && npm run master -- ${O}/${c}/video.mp4 2>&1 | tail -3`, { stdio: ['ignore', 'pipe', 'pipe'] });
  console.log(r.stdout, r.stderr);
} finally { sh('rm -f ~/gpu.lock'); }
if (r.status) { console.log(sh(`tail -20 ~/resumenes/${O}/${c}/render.log`).stdout); throw new Error('Falló el render'); }
fs.mkdirSync(path.join(O, c), { recursive: true });
const t = cp.spawnSync('scp', ['-q', ...K, `${H}:~/resumenes/${O}/${c}/video.mp4`, path.join(O, c, 'video.mp4')], { stdio: 'inherit' });
if (t.status) throw new Error('No pude traer el video');
console.log(`Listo: ${O}/${c}/video.mp4`);
