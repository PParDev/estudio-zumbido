// Crea src/videos/<video>/<Id>Difuminado.tsx: el video en formato difuminado (2026-12-09) con la voz plancton
// (src/voiceover/<Id>Plancton.ts) y el bucle de la música de cierre. <Id> sale del componente viejo del video o de
// src/videos/<video>/id.txt (videos nuevos). No toca Root.tsx: registrar la composición después de importar la voz.
// Uso: node scripts/nuevo-difuminado.cjs <video> [<video> …]
const fs = require('fs');
const path = require('path');

for (const v of process.argv.slice(2)) {
  const dir = path.join('src', 'videos', v);
  const fid = path.join(dir, 'id.txt');
  const id = fs.existsSync(fid)
    ? fs.readFileSync(fid, 'utf8').trim()
    : fs.readdirSync(dir).find((f) => f.endsWith('.tsx') && !/Difuminado|Narrada/.test(f)).replace('.tsx', '');
  const destino = path.join(dir, `${id}Difuminado.tsx`);
  if (fs.existsSync(destino)) {
    console.log(`ya existe: ${destino}`);
    continue;
  }
  fs.writeFileSync(
    destino,
    `// "${v}" en formato difuminado con la voz plancton (Qwen3-TTS en el laptop) y el bucle de la música de cierre.
import React from 'react';
import { totalFrames } from '../../shared/narration';
import { FPS } from '../../shared/ResumenComentado';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/${id}Plancton';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracion${id}Difuminado = totalFrames(narration, FPS);

export const ${id}Difuminado: React.FC = () => (
  <ResumenDifuminado
    idVoz="${id}Plancton"
    narracion={narration}
    guion={LINES}
    titulo={TITULO}
    tomas={tomas}
    musica={{ archivo: 'musica/creditos-bucle.wav', volumen: 0.6 }}
  />
);
`,
  );
  console.log(`creado: ${destino}`);
}
