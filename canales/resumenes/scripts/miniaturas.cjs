// Saca la miniatura de cada video: node scripts/miniaturas.cjs <carpeta> [<carpeta> …]
// Lee src/videos/<carpeta>/miniatura.json (props de la composición Miniatura) y deja out/videos/<carpeta>/miniatura.jpg,
// que es la portada que muestra el portal.
const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');
for (const c of process.argv.slice(2)) {
  const props = path.resolve('src/videos', c, 'miniatura.json');
  const out = path.resolve('out/videos', c, 'miniatura.jpg');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const r = spawnSync('npx', ['remotion', 'still', 'Miniatura', `"${out}"`, `--props="${props}"`, '--image-format=jpeg', '--jpeg-quality=92', '--log=error'], { shell: true, stdio: 'inherit' });
  console.log(c, r.status === 0 ? 'listo' : 'falló');
}
