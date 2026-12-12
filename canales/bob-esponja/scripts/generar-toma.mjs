// Genera TODA la narración de un guion en una sola toma (suena de corrido, sin reiniciar la entonación en cada
// frase) y guarda los tiempos de cada carácter para cortarla después con cortar-toma.cjs.
//
// Uso: npm run voz -- <Carpeta> <guion.ts> <voiceId> [--modelo eleven_v4] [--voz sofi] [--estabilidad 0.5] [--velocidad 1.0] [--solo-cotizar]
//   <guion.ts>: archivo con LINES ({ file, text, tts?, pause }); se usa `tts` (con marcas de tono) si existe.
// Escribe public/voiceover/<Carpeta>/narracion.mp3 y alineacion.json.
// La llave se lee de ELEVENLABS_API_KEY y nunca se imprime.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const [carpeta, guion, voiceId] = args;
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const modelo = opt('modelo', 'eleven_v4');
if (!carpeta || !guion || !voiceId) {
  console.error("Uso: npm run voz -- <Carpeta> <guion.ts> <voiceId> [--modelo eleven_v4] [--voz sofi] [--solo-cotizar]");
  process.exit(1);
}

const src = fs.readFileSync(guion, 'utf8');
const lines = [...src.matchAll(/\{\s*file:\s*'([^']+)'([^}]*)\}/g)].map((m) => {
  const body = m[2];
  const get = (k) => body.match(new RegExp(`${k}:\\s*'([^']*)'`))?.[1];
  return { file: m[1], text: get('text'), tts: get('tts'), voz: get('voz') ?? 'narradora' };
}).filter((l) => l.voz === opt('voz', 'narradora'));
// --voz <nombre>: solo las frases de esa voz (las que no dicen `voz` son de la narradora). Ver scripts/unir-voces.cjs
if (!lines.length) throw new Error('No encontré frases en el guion');
// Párrafo en blanco entre frases: la voz respira ahí y el corte encuentra el silencio
const text = lines.map((l) => l.tts ?? l.text).join('\n\n');
console.log(`${lines.length} frases · ${text.length} caracteres (marcas incluidas) · modelo ${modelo}`);
if (args.includes('--solo-cotizar')) process.exit(0);

const key = process.env.ELEVENLABS_API_KEY?.trim();
if (!key) throw new Error('Falta ELEVENLABS_API_KEY en .env');
const usados = async () => (await (await fetch('https://api.elevenlabs.io/v1/user/subscription', { headers: { 'xi-api-key': key } })).json()).character_count;
const antes = await usados();

// Ajustes para el narrador del canal con v4: stability por niveles (0 creativo, 0.5 natural, 1 estable)
// --estabilidad 0 (más expresiva) · 0.5 (natural, por defecto) · 1 (estable)   --velocidad 0.7–1.2 (1 por defecto)
const voice_settings = { stability: Number(opt('estabilidad', 0.5)), similarity_boost: 0.75, use_speaker_boost: true, speed: Number(opt('velocidad', 1.0)) };
const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
  method: 'POST',
  headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
  body: JSON.stringify({ text, model_id: modelo, seed: 42, voice_settings }),
});
if (!res.ok) {
  console.error(`Error ${res.status}: ${(await res.text()).slice(0, 400)}`);
  process.exit(1);
}
const data = await res.json();
const dir = path.join('public', 'voiceover', carpeta);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'narracion.mp3'), Buffer.from(data.audio_base64, 'base64'));
fs.writeFileSync(path.join(dir, 'alineacion.json'), JSON.stringify({ text, modelo, voiceId, alignment: data.alignment ?? data.normalized_alignment }, null, 1));
console.log(`Listo: ${dir}/narracion.mp3 y alineacion.json · créditos (contador puede tardar): ${(await usados()) - antes}`);
