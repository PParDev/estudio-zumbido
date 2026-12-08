// Hojas de contacto de un video original: un fotograma cada 4 s, 36 por hoja (6x6) con su minuto:segundo.
// Usa el ffmpeg de Remotion (no trae los filtros fps/tile: se saca cuadro por cuadro) y la composición HojaContacto.
// Uso: node scripts/hojas-video.cjs <carpeta> <ID del original>
// Escribe public/imagenes/_hojas_<carpeta>/NNNN.jpg y trabajo/<carpeta>/hojas/hoja_N.jpg
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const [carpeta, id] = process.argv.slice(2);
if (!carpeta || !id) throw new Error('Uso: node scripts/hojas-video.cjs <carpeta> <ID>');
const dirOrig = 'C:/dev/referencias/alejo-igoa/videos-1080p';
const nombre = fs.readdirSync(dirOrig).find((f) => f.includes(`[${id}]`) && f.endsWith('.mp4'));
if (!nombre) throw new Error(`No encuentro el video ${id}`);
const video = path.join(dirOrig, nombre);

const bin = path.join('node_modules', '@remotion', 'compositor-win32-x64-msvc');
const ffmpeg = path.join(bin, 'ffmpeg.exe');
const info = spawnSync(ffmpeg, ['-hide_banner', '-i', video], { encoding: 'utf8' }).stderr;
const m = info.match(/Duration: (\d+):(\d+):([\d.]+)/);
const dur = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);

const dirCuadros = path.join('public', 'imagenes', `_hojas_${carpeta}`);
const dirHojas = path.join('trabajo', carpeta, 'hojas');
fs.mkdirSync(dirCuadros, { recursive: true });
fs.mkdirSync(dirHojas, { recursive: true });
const segundos = [];
for (let s = 0; s < dur - 1; s += 4) {
  const archivo = path.join(dirCuadros, `${String(s).padStart(4, '0')}.jpg`);
  if (!fs.existsSync(archivo)) {
    execFileSync(ffmpeg, ['-hide_banner', '-v', 'error', '-y', '-ss', String(s), '-i', video, '-frames:v', '1', '-vf', 'scale=320:-2', '-q:v', '4', archivo]);
  }
  segundos.push(s);
}
console.log(`${segundos.length} cuadros (${Math.round(dur)} s)`);

const bundle = path.join('trabajo', '_bundle-hojas');
execFileSync('npx', ['remotion', 'bundle', 'src/index.ts', '--out-dir', bundle], { stdio: 'inherit', shell: true });
for (let h = 0; h * 36 < segundos.length; h++) {
  const props = path.join('trabajo', carpeta, 'hoja-props.json');
  fs.writeFileSync(props, JSON.stringify({ carpeta: `imagenes/_hojas_${carpeta}`, segundos: segundos.slice(h * 36, h * 36 + 36), ancho: 210 }));
  execFileSync('npx', ['remotion', 'still', bundle, 'HojaContacto', path.join(dirHojas, `hoja_${h}.jpg`), `--props=${props}`, '--image-format=jpeg', '--width=1288', '--height=760'], { stdio: 'inherit', shell: true });
  console.log(`hoja_${h}.jpg`);
}
