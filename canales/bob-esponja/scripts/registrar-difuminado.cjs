// Registra en src/Root.tsx la composición <Id>Difuminado de cada video (después de importar su voz plancton).
// Uso: node scripts/registrar-difuminado.cjs <video> [<video> …]
// <Id> sale de src/videos/<video>/<Id>Difuminado.tsx. Si ya está registrada, no hace nada.
const fs = require('fs');
const path = require('path');

const root = path.join('src', 'Root.tsx');
let texto = fs.readFileSync(root, 'utf8');
for (const v of process.argv.slice(2)) {
  const archivo = fs.readdirSync(path.join('src', 'videos', v)).find((f) => f.endsWith('Difuminado.tsx'));
  if (!archivo) throw new Error(`No hay componente Difuminado en ${v}`);
  const id = archivo.replace('.tsx', '');
  if (texto.includes(`id="${id}"`)) { console.log('ya estaba:', id); continue; }
  const imp = `import { ${id}, duracion${id} } from "./videos/${v}/${id}";\n`;
  const comp = `      <Composition id="${id}" component={${id}} durationInFrames={duracion${id}} fps={30} width={1080} height={1920} />\n`;
  texto = texto.replace(/(import \{ PerlitaDifuminado[^\n]*\n)/, `$1${imp}`);
  texto = texto.replace(/(      <Composition id="PerlitaDifuminado"[^\n]*\n)/, `$1${comp}`);
  console.log('registrada:', id);
}
fs.writeFileSync(root, texto);
