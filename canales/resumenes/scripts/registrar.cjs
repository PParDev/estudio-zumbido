// Registra en src/Root.tsx la composición de un video (si no está ya). La cola lo corre después de generar la voz,
// porque el componente importa src/voiceover/<Id>.ts y Root no puede apuntar a un archivo que aún no existe.
// Uso: node scripts/registrar.cjs <IdComposicion> <carpeta>
const fs = require('fs');
const path = require('path');

const [id, carpeta] = process.argv.slice(2);
if (!id || !carpeta) throw new Error('Uso: node scripts/registrar.cjs <IdComposicion> <carpeta>');
const tipo = carpeta.startsWith('corto-') ? 'cortos' : 'videos'; // cortos "¿Qué pasó?" van aparte (2026-12-11)
const comp = path.join('src', tipo, carpeta, `${id}.tsx`);
if (!fs.existsSync(comp)) throw new Error(`No existe ${comp}`);
const root = path.join('src', 'Root.tsx');
let txt = fs.readFileSync(root, 'utf8');
if (txt.includes(`id="${id}"`)) {
  console.log(`${id} ya estaba en Root.tsx`);
  process.exit(0);
}
const imp = `import { ${id}, duracion${id} } from "./${tipo}/${carpeta}/${id}";\n`;
const ultimoImport = txt.lastIndexOf('\nimport ');
const finLinea = txt.indexOf('\n', ultimoImport + 1);
txt = txt.slice(0, finLinea + 1) + imp + txt.slice(finLinea + 1);
const marca = '      {/* Herramienta interna';
if (!txt.includes(marca)) throw new Error('No encuentro dónde agregar la composición en Root.tsx');
const linea = `      <Composition id="${id}" component={${id}} durationInFrames={duracion${id}} fps={30} width={1080} height={1920} />\n`;
txt = txt.replace(marca, linea + marca);
fs.writeFileSync(root, txt);
console.log(`${id} registrado en Root.tsx`);
