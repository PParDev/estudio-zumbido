// Arma un corto "¿Qué pasó?" (src/cortos/<carpeta>/) desde una especificación corta, a partir de un video que ya tiene
// resumen (usa su tomas.json para el original y, si se pide, sus tomas por frase).
// Uso: node scripts/nuevo-corto.cjs <spec.json> [<spec2.json> …]   (cada archivo: una spec o una lista)
// spec: {
//   "carpeta": "corto-cofre", "id": "CortoCofre", "de": "si-lo-encuentras", "titulo": "¿QUÉ HABÍA ENTERRADO?",
//   "recorteAbajo": 0.17,                                  (opcional)
//   "publicar": { "titulo": "…", "hashtags": "#a #b #c" },
//   "lineas": [
//     { "o": [173.0, 2.2], "text": "«…»" },               momento original (texto igual a la transcripción)
//     { "text": "…", "tomas": [[170.8], [173.6, 2]] },     frase del narrador con sus tomas
//     { "text": "…", "de": "f04" },                        … o con las tomas de esa frase del resumen
//     { "text": "¿…?", "pregunta": [176.4] }               la pausa: una captura congelada y cuenta regresiva
//   ]
// }
// Los ids se ponen solos (o01…, f01…). Luego: npm run tomas, voz-laptop, registrar y render-laptop.
const fs = require('fs');
const path = require('path');

const q = (t) => `'${t.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
// Un archivo puede traer una especificación o una lista de ellas.
const specs = process.argv.slice(2).flatMap((a) => [].concat(JSON.parse(fs.readFileSync(a, 'utf8'))));
for (const s of specs) {
  const resumen = JSON.parse(fs.readFileSync(path.join('src', 'videos', s.de, 'tomas.json'), 'utf8'));
  const dir = path.join('src', 'cortos', s.carpeta);
  fs.mkdirSync(dir, { recursive: true });
  let nO = 0;
  let nF = 0;
  let pregunta = null;
  const tomas = {};
  const lineas = s.lineas.map((l) => {
    if (l.o) {
      const id = `o${String(++nO).padStart(2, '0')}`;
      return `  { file: '${id}', text: ${q(l.text)}, pause: 0.1, original: [${l.o[0]}, ${l.o[1]}] },`;
    }
    const id = `f${String(++nF).padStart(2, '0')}`;
    if (l.pregunta) {
      pregunta = id;
      tomas[id] = [l.pregunta];
      return `  { file: '${id}', text: ${q(l.text)}, pause: 1.3, comentario: true },`;
    }
    tomas[id] = l.tomas || resumen.tomas[l.de];
    if (!tomas[id]) throw new Error(`${s.carpeta} ${id}: sin tomas (¿existe ${l.de} en ${s.de}?)`);
    return `  { file: '${id}', text: ${q(l.text)}, pause: ${l.pause ?? 0.1} },`;
  });
  if (!pregunta) throw new Error(`${s.carpeta}: falta la línea "pregunta"`);
  fs.writeFileSync(
    path.join(dir, 'script.ts'),
    `// Corto "¿Qué pasó?" de "${s.de}" (${new Date().toISOString().slice(0, 10)}), hecho con scripts/nuevo-corto.cjs.
// Gancho, contexto, pausa congelada con cuenta regresiva (PREGUNTA), revelación y cierre que empata con el gancho.
// Momentos originales: \`original: [segundo del video, duración]\`. Cada objeto en una sola línea (los scripts usan regex).
import type { Linea } from '../../shared/guion';

export const TITULO = ${q(s.titulo)};
export const PREGUNTA = '${pregunta}';

export const LINES: Linea[] = [
${lineas.join('\n')}
];
`,
  );
  fs.writeFileSync(
    path.join(dir, 'tomas.json'),
    JSON.stringify({ episodio: resumen.episodio, carpeta: s.carpeta, nota: `Corto de ${s.de}. ${pregunta} es la pausa (una captura).`, tomas, foco: {} }, null, 2) + '\n',
  );
  const recorte = s.recorteAbajo ? ` recorteAbajo={${s.recorteAbajo}}` : '';
  fs.writeFileSync(
    path.join(dir, `${s.id}.tsx`),
    `// Corto "¿Qué pasó?" de "${s.de}". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/${s.id}';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracion${s.id} = duracionCorto(LINES, narration);

export const ${s.id}: React.FC = () => (
  <CortoSuspenso idVoz="${s.id}" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA}${recorte} />
);
`,
  );
  fs.writeFileSync(path.join(dir, 'publicar.md'), `# Publicar\n\nTítulo: ${s.publicar.titulo}\nHashtags: ${s.publicar.hashtags}\n`);
  const trab = path.join('trabajo', s.carpeta);
  fs.mkdirSync(trab, { recursive: true });
  fs.copyFileSync(path.join('trabajo', s.de, 'audio16k.palabras.json'), path.join(trab, 'audio16k.palabras.json'));
  console.log(`${s.carpeta}: ${nF} frases, ${nO} originales, pregunta ${pregunta}`);
}
