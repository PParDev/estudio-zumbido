// Voz del narrador con Qwen3-TTS local (la del Estudio Zumbido) y la referencia "plancton" (diseño del usuario).
// Copiado de canales/resumenes el 2026-12-09: desde ese día Bob Esponja ya no usa ElevenLabs.
// Lee `text` de script.ts (no `tts`: las marcas de tono eran de ElevenLabs).
//
// Uso: npm run voz -- <video> <IdVoz> [--rate 0|1|2] [--importar] [--solo f03,f07]
//   <video>   carpeta en src/videos/ (lee su script.ts)
//   <IdVoz>   nombre de la composición: escribe public/voiceover/<IdVoz>/*.wav y src/voiceover/<IdVoz>.ts
//   --rate    0 = natural (por omisión), 1 = 12 % más rápida, 2 = 25 % más rápida
//   --importar  no genera: solo vuelve a copiar la voz ya generada (p. ej. para cambiar de rate)
//   --lineas    solo escribe lineas.json (la voz se genera en el laptop; ver CLAUDE.md)
//
// La voz cruda, las tres velocidades y medidas.json quedan en out/pruebas/voces/<video>/.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const [video, idVoz] = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && ['--rate', '--solo'].includes(args[i - 1])));
if (!video || !idVoz) throw new Error('Uso: npm run voz -- <video> <IdVoz> [--rate 1] [--importar] [--solo f01,f02]');
const rate = Number(opt('--rate', '0'));

const QWEN = 'C:\\dev\\estudio-zumbido\\herramientas\\qwen3tts';
const REF = 'C:\\dev\\estudio-zumbido\\herramientas\\chatterbox\\referencia\\plancton_ref.wav';

// Frases del narrador desde script.ts (una por línea, sin llaves internas). Los momentos originales no llevan voz.
const fuente = fs.readFileSync(path.join('src', 'videos', video, 'script.ts'), 'utf8');
const lineas = [];
for (const linea of fuente.split('\n')) {
  const m = linea.match(/^\s*\{\s*file:\s*'([^']+)',\s*text:\s*'((?:[^'\\]|\\.)*)'(.*)\},?\s*$/);
  if (!m || /original:/.test(m[3])) continue;
  lineas.push({ id: m[1], texto: m[2].replace(/\\'/g, "'") });
}
if (!lineas.length) throw new Error('No encontré frases del narrador en script.ts');

const trabajo = path.resolve('out', 'pruebas', 'voces', video);
fs.mkdirSync(trabajo, { recursive: true });
const fLineas = path.join(trabajo, 'lineas.json');
fs.writeFileSync(fLineas, JSON.stringify({ lineas }, null, 1));
// --lineas: solo escribe lineas.json (para generar la voz en el laptop con la tarjeta y luego volver con --importar)
if (args.includes('--lineas')) {
  console.log(`Listo: ${fLineas} (${lineas.length} frases)`);
  process.exit(0);
}

if (!args.includes('--importar')) {
  const extra = opt('--solo') ? ['--solo', opt('--solo')] : [];
  console.log(`Generando ${extra.length ? opt('--solo') : lineas.length + ' frases'} con la voz plancton…`);
  execFileSync(path.join(QWEN, 'py311', 'python.exe'), [path.join(QWEN, 'sin_soxr.py'), path.join(QWEN, 'narrar_cinta_qwen.py'), fLineas, REF, trabajo, ...extra], {
    stdio: 'inherit',
    env: { ...process.env, HF_HOME: path.join(QWEN, 'hf') },
  });
}

// Importar: copia la velocidad elegida y escribe los tiempos por palabra para Remotion
const { medidas } = JSON.parse(fs.readFileSync(path.join(trabajo, 'medidas.json'), 'utf8'));
const destino = path.join('public', 'voiceover', idVoz);
fs.mkdirSync(destino, { recursive: true });
const narracion = lineas.map(({ id, texto }) => {
  const m = medidas.find((x) => x.id === id && x.rate === rate);
  if (!m) throw new Error(`Falta la voz de ${id} (rate ${rate})`);
  fs.copyFileSync(path.join(trabajo, m.archivo), path.join(destino, `${id}.wav`));
  const fin = m.inicio + m.voz;
  // Palabras con su texto tal como va en el guion (con puntuación) para los subtítulos
  const conPuntuacion = texto.split(/\s+/).filter(Boolean);
  const words = m.palabras.map((p, k) => ({
    text: conPuntuacion[k] ?? p.texto,
    start: Math.round(p.t * 1000) / 1000,
    end: Math.round((k + 1 < m.palabras.length ? m.palabras[k + 1].t : fin) * 1000) / 1000,
  }));
  return { file: id, text: texto, speechEnd: Math.round(m.total * 1000) / 1000, pause: 0, words, tiempos: m.tiempos };
});
const estimadas = narracion.filter((n) => n.tiempos !== 'whisper').map((n) => n.file);
fs.mkdirSync(path.join('src', 'voiceover'), { recursive: true });
fs.writeFileSync(
  path.join('src', 'voiceover', `${idVoz}.ts`),
  `// Generado por scripts/voz-plancton.cjs (rate ${rate}). No editar a mano.\nimport type { NarrationLine } from '../shared/narration';\n\nexport const narration: NarrationLine[] = ${JSON.stringify(
    narracion.map(({ tiempos, ...n }) => n),
    null,
    1,
  )};\n`,
);
console.log(`Listo: ${narracion.length} frases en ${destino} y src/voiceover/${idVoz}.ts (rate ${rate}).`);
if (estimadas.length) console.log(`Tiempos estimados (Whisper no coincidió) en: ${estimadas.join(', ')}`);
