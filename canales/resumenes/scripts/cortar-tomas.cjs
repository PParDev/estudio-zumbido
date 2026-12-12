// Corta del video original los clips (sin audio, máx. 4 s) y las capturas que pide un tomas.json, y los momentos con
// audio original que marca script.ts (`original: [segundo, duración]`, máx. 6 s).
//
// Uso: npm run tomas -- src/videos/<video>/tomas.json
// Escribe public/clips/<carpeta>/<frase>-<n>.mp4, public/imagenes/<carpeta>/<frase>-<n>.jpg y
// public/clips/<carpeta>/<frase>.mp4 (momentos originales, con audio). Usa el ffmpeg que trae Remotion.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const soloRevisar = args.includes('--revisar'); // solo muestra los ajustes de los momentos originales
const [archivo] = args.filter((a) => !a.startsWith('--'));
if (!archivo) throw new Error('Uso: npm run tomas -- src/videos/<video>/tomas.json');
const { episodio, carpeta, tomas } = JSON.parse(fs.readFileSync(archivo, 'utf8'));
if (!fs.existsSync(episodio)) throw new Error(`No encuentro el video original: ${episodio}`);

const ffmpeg = path.join('node_modules', '@remotion', `compositor-${process.platform}-${process.arch}${process.platform === 'win32' ? '-msvc' : ''}`, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
const ff = (args) => execFileSync(ffmpeg, ['-hide_banner', '-v', 'error', '-y', ...args]);

// Ajusta cada momento original a palabras completas usando la transcripción (trabajo/<carpeta>/audio16k.palabras.json):
// busca la primera y la última palabra del subtítulo cerca del corte pedido, deja un respiro al final y reescribe los
// números en script.ts (así la línea de tiempo dura lo mismo que el clip). Antes se cortaban frases a la mitad.
const rutaScript = path.join(path.dirname(archivo), 'script.ts');
let script = fs.readFileSync(rutaScript, 'utf8');
const rutaPalabras = path.join('trabajo', carpeta, 'audio16k.palabras.json');
if (!fs.existsSync(rutaPalabras)) throw new Error(`Falta la transcripción: ${rutaPalabras}`);
const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const palabras = JSON.parse(fs.readFileSync(rutaPalabras, 'utf8'))
  .map((p) => ({ t: norm(p.text), ini: p.timestamp[0], fin: p.timestamp[1] ?? p.timestamp[0] + 0.4 }))
  .filter((p) => p.t);
const cerca = (t, valor, de) =>
  palabras.filter((p) => p.t === t && Math.abs(de(p) - valor) <= 2.5).sort((a, b) => Math.abs(de(a) - valor) - Math.abs(de(b) - valor))[0];

script = script.replace(/(file:\s*'([^']+)',\s*text:\s*'((?:\\.|[^'\\])*)'[^\n]*original:\s*\[\s*)([\d.]+)(\s*,\s*)([\d.]+)(\s*\])/g, (todo, antes, id, texto, s, coma, d, despues) => {
  const inicio = Number(s);
  const fin = inicio + Number(d);
  const dichas = texto.split(/\s+/).map(norm).filter(Boolean);
  const primera = cerca(dichas[0], inicio, (p) => p.ini);
  const ultima = cerca(dichas[dichas.length - 1], fin, (p) => p.fin);
  if (!ultima) console.warn(`OJO ${id}: no encuentro la última palabra del subtítulo en la transcripción; revisar a oído`);
  let a = primera ? Math.min(inicio, primera.ini - 0.12) : inicio;
  let b = fin;
  if (ultima) {
    const sigue = palabras.find((p) => p.ini >= ultima.fin - 0.01 && p !== ultima);
    // Respiro tras la última palabra, sin meterse más de 0.1 s en lo siguiente
    b = Math.max(ultima.fin + 0.15, Math.min(ultima.fin + 0.5, sigue ? sigue.ini + 0.1 : Infinity));
    // Si el corte pedido ya iba más allá y no parte ninguna palabra, se respeta
    if (fin > b && !palabras.some((p) => p.ini < fin && p.fin > fin)) b = fin;
  }
  a = Math.max(0, a);
  const na = Number(a.toFixed(2));
  const nd = Number((b - a).toFixed(2));
  if (Math.abs(na - inicio) > 0.05 || Math.abs(nd - Number(d)) > 0.05) console.log(`${id}: [${s}, ${d}] -> [${na}, ${nd}]`);
  return `${antes}${na}${coma}${nd}${despues}`;
});
if (soloRevisar) process.exit(0);
fs.writeFileSync(rutaScript, script);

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
let originales = 0;
for (const m of script.matchAll(/file:\s*'([^']+)'[^\n]*original:\s*\[\s*([\d.]+)\s*,\s*([\d.]+)\s*\]/g)) {
  const [, id, inicio, dur] = m;
  if (Number(dur) > 7.5) throw new Error(`${id}: ${dur} s pasa del máximo de 7.5 s por momento original`);
  ff(['-ss', inicio, '-i', episodio, '-t', dur, ...escala, '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', path.join(dirClips, `${id}.mp4`)]);
  originales++;
}
console.log(`Listo: ${clips} clips y ${originales} momentos originales en ${dirClips}, ${capturas} capturas en ${dirImgs}`);
