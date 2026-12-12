// Hojas de contacto de un episodio: un fotograma cada N segundos, en cuadrículas de 6x6 con el minuto:segundo de
// cada uno. Sirven para recorrer el capítulo y elegir las tomas de tomas.json sin verlo completo.
//
// Uso: npm run hojas -- "originales/.../episodio.mp4" <carpeta de salida> [--cada 3]
// Escribe <salida>/hoja_00.jpg, hoja_01.jpg… (36 fotogramas por hoja). Los fotogramas temporales se borran al final.
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
const [episodio, salida] = args;
const cada = Number(args.includes('--cada') ? args[args.indexOf('--cada') + 1] : 3);
if (!episodio || !salida) throw new Error('Uso: npm run hojas -- <episodio.mp4> <carpeta de salida> [--cada 3]');

const bin = path.join('node_modules', '@remotion', `compositor-${process.platform}-${process.arch}${process.platform === 'win32' ? '-msvc' : ''}`);
const exe = (n) => path.join(bin, process.platform === 'win32' ? `${n}.exe` : n);
const dur = Number(execFileSync(exe('ffprobe'), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', episodio]).toString());

// Los fotogramas van a public/ (Remotion solo lee imágenes de ahí) y se borran al terminar
const tmp = path.join('public', 'imagenes', `_hojas_${process.pid}`);
fs.mkdirSync(tmp, { recursive: true });
fs.mkdirSync(salida, { recursive: true });
const segundos = [];
for (let s = 0; s < dur - 1; s += cada) {
  execFileSync(exe('ffmpeg'), ['-hide_banner', '-v', 'error', '-y', '-ss', String(s), '-i', episodio, '-frames:v', '1', '-vf', 'scale=320:-2', '-q:v', '4', path.join(tmp, `${String(s).padStart(4, '0')}.jpg`)]);
  segundos.push(s);
}

const bundle = path.join(os.tmpdir(), `hojas-bundle-${process.pid}`);
try {
  execFileSync('npx', ['remotion', 'bundle', '--out-dir', bundle], { shell: true, stdio: 'ignore' });
  const POR_HOJA = 36;
  for (let h = 0; h * POR_HOJA < segundos.length; h++) {
    const props = path.join(os.tmpdir(), `hoja-${process.pid}-${h}.json`);
    fs.writeFileSync(props, JSON.stringify({ carpeta: `imagenes/${path.basename(tmp)}`, segundos: segundos.slice(h * POR_HOJA, (h + 1) * POR_HOJA), ancho: 210 }));
    const out = path.join(salida, `hoja_${String(h).padStart(2, '0')}.jpg`);
    execFileSync('npx', ['remotion', 'still', `"${bundle}"`, 'HojaContacto', `"${out}"`, `--props="${props}"`, '--image-format=jpeg', '--width=1288', '--height=760'], { shell: true, stdio: 'ignore' });
    fs.unlinkSync(props);
  }
  console.log(`Listo: ${Math.ceil(segundos.length / POR_HOJA)} hojas en ${salida} (un fotograma cada ${cada} s)`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.rmSync(bundle, { recursive: true, force: true });
}
