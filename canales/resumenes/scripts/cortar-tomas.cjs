// Corta del video original los clips (sin audio, máx. 4 s) y las capturas que pide un tomas.json, y los momentos con
// audio original que marca script.ts (`original: [segundo, duración]`, máx. 6 s).
//
// Uso: npm run tomas -- src/videos/<video>/tomas.json
// Escribe public/clips/<carpeta>/<frase>-<n>.mp4, public/imagenes/<carpeta>/<frase>-<n>.jpg y
// public/clips/<carpeta>/<frase>.mp4 (momentos originales, con audio). Usa el ffmpeg que trae Remotion.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const [archivo] = process.argv.slice(2);
if (!archivo) throw new Error('Uso: npm run tomas -- src/videos/<video>/tomas.json');
const { episodio, carpeta, tomas } = JSON.parse(fs.readFileSync(archivo, 'utf8'));
if (!fs.existsSync(episodio)) throw new Error(`No encuentro el video original: ${episodio}`);

const ffmpeg = path.join('node_modules', '@remotion', `compositor-${process.platform}-${process.arch}${process.platform === 'win32' ? '-msvc' : ''}`, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
const ff = (args) => execFileSync(ffmpeg, ['-hide_banner', '-v', 'error', '-y', ...args]);

const dirClips = path.join('public', 'clips', carpeta);
const dirImgs = path.join('public', 'imagenes', carpeta);
fs.mkdirSync(dirClips, { recursive: true });
fs.mkdirSync(dirImgs, { recursive: true });

// Los clips se bajan a 1280 px de ancho (la tarjeta muestra ~1000 px): pesan menos y el render va más rápido
const escala = ['-vf', 'scale=1280:-2', '-r', '30'];
let clips = 0;
let capturas = 0;
for (const [frase, lista] of Object.entries(tomas)) {
  lista.forEach(([inicio, dur], i) => {
    const id = `${frase}-${i}`;
    if (dur) {
      if (dur > 4) throw new Error(`${id}: ${dur} s pasa del máximo de 4 s por clip`);
      ff(['-ss', String(inicio), '-i', episodio, '-t', String(dur), '-an', ...escala, '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', path.join(dirClips, `${id}.mp4`)]);
      clips++;
    } else {
      ff(['-ss', String(inicio), '-i', episodio, '-frames:v', '1', '-vf', 'scale=1280:-2', '-q:v', '2', path.join(dirImgs, `${id}.jpg`)]);
      capturas++;
    }
  });
}

// Momentos con audio original (de script.ts)
const script = fs.readFileSync(path.join(path.dirname(archivo), 'script.ts'), 'utf8');
let originales = 0;
for (const m of script.matchAll(/file:\s*'([^']+)'[^\n]*original:\s*\[\s*([\d.]+)\s*,\s*([\d.]+)\s*\]/g)) {
  const [, id, inicio, dur] = m;
  if (Number(dur) > 6) throw new Error(`${id}: ${dur} s pasa del máximo de 6 s por momento original`);
  ff(['-ss', inicio, '-i', episodio, '-t', dur, ...escala, '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', path.join(dirClips, `${id}.mp4`)]);
  originales++;
}
console.log(`Listo: ${clips} clips y ${originales} momentos originales en ${dirClips}, ${capturas} capturas en ${dirImgs}`);
