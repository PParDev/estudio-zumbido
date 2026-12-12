// Deja lista la carpeta de un capítulo, out/capitulos/<video>/: el render (video.mp4) y la miniatura (miniatura.png) se
// generan ahí directamente, y este script escribe publicar.md (títulos, descripción, hashtags, comentario fijado y
// segundo de portada) y avisa si falta algo. No sube nada: publicar lo hace el usuario.
//
// Uso: npm run empaquetar -- <video>            (p. ej. santuario)
//      npm run empaquetar -- --todos
// Lee src/videos/<video>/publicar.json:
//   { "titulos": [...],
//     "descripcion": "...", "hashtags": [...], "comentario": "...", "portadaSegundo": 1.0, "musica": "propia" | "cierre" }
// ("video" y "miniatura" son opcionales: solo si vienen de otro lugar se copian a la carpeta.)
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const videos = args.includes('--todos')
  ? fs.readdirSync(path.join('src', 'videos')).filter((v) => fs.existsSync(path.join('src', 'videos', v, 'publicar.json')))
  : args;
if (!videos.length) throw new Error('Uso: npm run empaquetar -- <video> | --todos');

for (const v of videos) {
  const datos = JSON.parse(fs.readFileSync(path.join('src', 'videos', v, 'publicar.json'), 'utf8'));
  const dir = path.join('out', 'capitulos', v);
  fs.mkdirSync(dir, { recursive: true });
  for (const [origen, destino] of [[datos.video, 'video.mp4'], [datos.miniatura, 'miniatura.png']]) {
    const final = path.join(dir, destino);
    if (origen && path.resolve(origen) !== path.resolve(final)) fs.copyFileSync(origen, final);
    if (!fs.existsSync(final)) throw new Error(`${v}: falta ${final}`);
  }
  const largos = datos.titulos.filter((t) => t.length > 60);
  if (largos.length) console.warn(`${v}: títulos de más de 60 caracteres: ${largos.join(' | ')}`);
  const md = `# ${datos.titulos[0]}

## Títulos (elige uno)
${datos.titulos.map((t, i) => `${i + 1}. ${t}`).join('\n')}

## Descripción
${datos.descripcion}

## Hashtags
${datos.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ')}

## Comentario fijado
${datos.comentario}

## Portada
- \`miniatura.png\` (vertical, a pantalla completa). Si la app pide elegir un cuadro del video, usa el segundo **${datos.portadaSegundo}**.

## Antes de subir
- [ ] Subirlo como Reel / Short (vertical, a pantalla completa).
- [ ] Título elegido y descripción pegada.
- [ ] Portada: \`miniatura.png\`.
- [ ] ${datos.musica === 'cierre' ? 'Lleva de fondo un bucle de la música de cierre de la serie: es lo que más detectan los sistemas de derechos (pueden silenciarlo o bloquearlo).' : 'Música de fondo propia (sin derechos de nadie).'}
- [ ] Voz generada con IA: si la plataforma lo pregunta, márcalo.${datos.nota ? `\n- [ ] Ojo: ${datos.nota}` : ''}
- [ ] Contestar los primeros comentarios en la primera hora.
`;
  fs.writeFileSync(path.join(dir, 'publicar.md'), md);
  console.log(`Listo: ${dir} (video.mp4, miniatura.png, publicar.md)`);
}
