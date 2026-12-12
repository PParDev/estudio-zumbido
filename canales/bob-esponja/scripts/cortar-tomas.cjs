// Corta del episodio original los clips (sin audio, máx. 4 s) y las capturas que pide un tomas.json.
//
// Uso: npm run tomas -- src/videos/<video>/tomas.json
// Escribe public/clips/<carpeta>/<frase>-<n>.mp4 y public/imagenes/<carpeta>/<frase>-<n>.jpg.
// Usa el ffmpeg que trae Remotion (no hace falta instalar nada). Nunca copia el audio de la serie (-an).
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const [archivo] = process.argv.slice(2);
if (!archivo) throw new Error('Uso: npm run tomas -- src/videos/<video>/tomas.json');
const { episodio, carpeta, tomas } = JSON.parse(fs.readFileSync(archivo, 'utf8'));
if (!fs.existsSync(episodio)) throw new Error(`No encuentro el episodio: ${episodio}`);

const ffmpeg = path.join('node_modules', '@remotion', `compositor-${process.platform}-${process.arch}${process.platform === 'win32' ? '-msvc' : ''}`, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
const ff = (args) => execFileSync(ffmpeg, ['-hide_banner', '-v', 'error', '-y', ...args]);

const dirClips = path.join('public', 'clips', carpeta);
const dirImgs = path.join('public', 'imagenes', carpeta);
fs.mkdirSync(dirClips, { recursive: true });
fs.mkdirSync(dirImgs, { recursive: true });

let clips = 0;
let capturas = 0;
for (const [frase, lista] of Object.entries(tomas)) {
  lista.forEach(([inicio, dur], i) => {
    const id = `${frase}-${i}`;
    if (dur) {
      if (dur > 4) throw new Error(`${id}: ${dur} s pasa del máximo de 4 s por clip`);
      ff(['-ss', String(inicio), '-i', episodio, '-t', String(dur), '-an', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', path.join(dirClips, `${id}.mp4`)]);
      clips++;
    } else {
      ff(['-ss', String(inicio), '-i', episodio, '-frames:v', '1', '-q:v', '2', path.join(dirImgs, `${id}.jpg`)]);
      capturas++;
    }
  });
}
console.log(`Listo: ${clips} clips en ${dirClips} y ${capturas} capturas en ${dirImgs}`);
