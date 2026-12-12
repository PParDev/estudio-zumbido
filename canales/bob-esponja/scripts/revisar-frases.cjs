// Hoja de revisión de un video ya renderizado: un fotograma a mitad de cada frase (zona del episodio + subtítulos),
// con el número de frase, para comprobar de un vistazo que lo que se ve corresponde a lo que dice el narrador.
//
// Uso: npm run revisar:frases -- <IdVoz> out/capitulos/<video>/video.mp4 out/pruebas/revision/<video>
//   <IdVoz>: carpeta de public/voiceover/ (sus tiempos salen de src/voiceover/<IdVoz>.ts)
// Escribe <salida>/frases_0.jpg… (20 frases por hoja). Los fotogramas temporales se borran al final.
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const [id, video, salida] = process.argv.slice(2);
if (!id || !video || !salida) throw new Error('Uso: npm run revisar:frases -- <IdVoz> out/capitulos/<video>/video.mp4 out/pruebas/revision/<video>');

// Tiempos de cada frase (mismo cálculo que timeline() en src/shared/narration.tsx: 0.2 s de entrada)
const src = fs.readFileSync(path.join('src', 'voiceover', `${id}.ts`), 'utf8');
const lineas = JSON.parse(src.slice(src.indexOf('= [') + 2, src.lastIndexOf(']') + 1));
let cursor = 0.2;
const puntos = lineas.map((l) => {
  const medio = cursor + l.speechEnd * 0.6;
  cursor += l.speechEnd + l.pause;
  return { file: l.file, t: medio };
});

const bin = path.join('node_modules', '@remotion', `compositor-${process.platform}-${process.arch}${process.platform === 'win32' ? '-msvc' : ''}`);
const ffmpeg = path.join(bin, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
const tmp = path.join('public', 'imagenes', `_rev_${process.pid}`);
fs.mkdirSync(tmp, { recursive: true });
fs.mkdirSync(salida, { recursive: true });
puntos.forEach((p, i) => {
  // Recorte: del título al final de los subtítulos (y 330–1490), reducido para la hoja
  execFileSync(ffmpeg, ['-hide_banner', '-v', 'error', '-y', '-ss', p.t.toFixed(2), '-i', video, '-frames:v', '1', '-vf', 'crop=1080:1160:0:330,scale=250:-2', '-q:v', '4', path.join(tmp, `${String(i).padStart(4, '0')}.jpg`)]);
});

const bundle = path.join(os.tmpdir(), `rev-bundle-${process.pid}`);
try {
  execFileSync('npx', ['remotion', 'bundle', '--out-dir', `"${bundle}"`], { shell: true, stdio: 'ignore' });
  const POR_HOJA = 20;
  for (let h = 0; h * POR_HOJA < puntos.length; h++) {
    const idx = puntos.map((_, i) => i).slice(h * POR_HOJA, (h + 1) * POR_HOJA);
    const props = path.join(os.tmpdir(), `rev-${process.pid}-${h}.json`);
    fs.writeFileSync(props, JSON.stringify({ carpeta: `imagenes/${path.basename(tmp)}`, segundos: idx, etiquetas: idx.map((i) => `${puntos[i].file} ${puntos[i].t.toFixed(1)}s`), ancho: 250, alto: 268 }));
    const out = path.join(salida, `frases_${h}.jpg`);
    execFileSync('npx', ['remotion', 'still', `"${bundle}"`, 'HojaContacto', `"${out}"`, `--props="${props}"`, '--image-format=jpeg', '--width=1288', '--height=1120'], { shell: true, stdio: 'ignore' });
    fs.unlinkSync(props);
  }
  console.log(`Listo: ${Math.ceil(puntos.length / POR_HOJA)} hoja(s) en ${salida}`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.rmSync(bundle, { recursive: true, force: true });
}
