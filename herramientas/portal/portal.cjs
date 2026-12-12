// Portal local para subir a mano los videos del estudio (YouTube Shorts y Facebook Reels).
// Uso: npm run portal  →  http://127.0.0.1:4321
// Solo escucha en este equipo. No se conecta a ninguna cuenta: muestra, copia y abre carpetas.
//
// De dónde salen los datos:
//   canales/<canal>/(videos|cintas)/<video>/              un video (guion.md da el nombre)
//   canales/<canal>/(videos|cintas)/<video>/publicar.md   "Título: …" y "Hashtags: …"
//        opcionales: "Render: <carpeta>/<archivo>.mp4" (relativo a out/) y "Ocultar: sí"
//   canales/<canal>/out/<video>[-algo]/*.mp4              renders; se muestra el más reciente (la versión aprobada)
//   canales/<canal>/out/<carpeta>/portal.json             portada elegida y fechas de subida (no va a git)
//   canales/<canal>/out/<carpeta>/miniatura.jpg           portada sacada del render
//
// Proyectos fuera del estudio: herramientas/portal/proyectos.local.json (no va a git), una lista de
//   { "nombre": "...", "carpeta": "C:/dev/otro", "videos": "src/videos", "out": "out/videos" }
// con la misma lógica: <carpeta>/<videos>/<video>/publicar.md y <carpeta>/<out>/<video>/*.mp4.

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

const RAIZ = path.resolve(__dirname, '..', '..');
const CANALES = path.join(RAIZ, 'canales');
const PUERTO = Number(process.env.PORTAL_PUERTO) || 4321;

const leer = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } };
const dirs = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name); } catch { return []; } };
const leerJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return {}; } };
const barra = (f) => f.split(path.sep).join('/');
const campo = (txt, nombre) => { const m = txt && txt.match(new RegExp(`^${nombre}:[ \\t]*(.+)$`, 'mi')); return m ? m[1].trim() : ''; };
const dentro = (abs, dir) => { const r = path.relative(dir, abs); return r && !r.startsWith('..') && !path.isAbsolute(r); };

// Cada fuente es un canal: dónde están sus documentos por video y dónde sus renders.
function fuentes() {
  const lista = dirs(CANALES).filter((c) => !c.startsWith('_')).map((c) => {
    const base = path.join(CANALES, c);
    const docs = ['videos', 'cintas'].find((d) => fs.existsSync(path.join(base, d)));
    // Canal con su propio proyecto de Remotion dentro (canales/resumenes): src/videos y out/videos.
    if (!docs && fs.existsSync(path.join(base, 'package.json')) && fs.existsSync(path.join(base, 'src', 'videos'))) {
      return { canal: c, raiz: base, docs: path.join(base, 'src', 'videos'), out: path.join(base, 'out', fs.existsSync(path.join(base, 'out', 'capitulos')) ? 'capitulos' : 'videos') };
    }
    return { canal: c, raiz: RAIZ, docs: docs && path.join(base, docs), out: path.join(base, 'out') };
  }).filter((f) => f.docs);
  // Cortos aparte dentro de un canal con proyecto propio (resumenes: src/cortos y out/cortos, 2026-12-11)
  for (const c of dirs(CANALES)) {
    const base = path.join(CANALES, c);
    if (fs.existsSync(path.join(base, 'src', 'cortos'))) lista.push({ canal: `${c}-cortos`, raiz: base, docs: path.join(base, 'src', 'cortos'), out: path.join(base, 'out', 'cortos') });
  }
  const extra = leerJson(path.join(__dirname, 'proyectos.local.json'));
  for (const p of Array.isArray(extra) ? extra : []) {
    if (!p.nombre || !p.carpeta || !fs.existsSync(p.carpeta)) continue;
    lista.push({ canal: p.nombre, raiz: path.resolve(p.carpeta), docs: path.resolve(p.carpeta, p.videos || 'src/videos'), out: path.resolve(p.carpeta, p.out || 'out/videos') });
  }
  return lista;
}

function nombreDe(docs, id) {
  const guion = leer(path.join(docs, 'guion.md'));
  if (guion) {
    const m = guion.match(/^#\s+(.+)$/m);
    if (m) return m[1].replace(/^Guion( narrado)?:\s*/i, '').replace(/\s*\(.*\)\s*$/, '');
  }
  const t = (leer(path.join(docs, 'script.ts')) || '').match(/TITULO\s*=\s*['"]([^'"]+)['"]/);
  return t ? t[1].charAt(0) + t[1].slice(1).toLowerCase() : id;
}

function videosDe(f) {
  const nombres = dirs(f.docs).filter((n) => !n.startsWith('_'));
  // Cada carpeta de out/ va con el video de nombre más largo que coincide (mina, mina-v2 → mina).
  const renders = {};
  for (const d of dirs(f.out)) {
    const dueno = nombres.filter((n) => d === n || d.startsWith(n + '-')).sort((a, b) => b.length - a.length)[0];
    if (!dueno) continue;
    for (const a of fs.readdirSync(path.join(f.out, d))) {
      if (!a.toLowerCase().endsWith('.mp4')) continue;
      const abs = path.join(f.out, d, a);
      (renders[dueno] ||= []).push({ abs, fecha: fs.statSync(abs).mtimeMs });
    }
  }
  const lista = [];
  for (const n of nombres) {
    const docs = path.join(f.docs, n);
    // bob-esponja guarda publicar.md junto al render
    const pub = leer(path.join(docs, 'publicar.md')) || leer(path.join(f.out, n, 'publicar.md'));
    if (/^s[ií]/i.test(campo(pub, 'Ocultar'))) continue;
    const fijo = campo(pub, 'Render') && path.join(f.out, campo(pub, 'Render'));
    let render = fijo && fs.existsSync(fijo) ? { abs: fijo, fecha: fs.statSync(fijo).mtimeMs } : null;
    if (!render && renders[n]) render = renders[n].sort((a, b) => b.fecha - a.fecha)[0];
    if (!render) continue;
    const carpeta = path.dirname(render.abs);
    const mini = path.join(carpeta, 'miniatura.jpg');
    lista.push({
      id: n,
      nombre: nombreDe(docs, n),
      docs: barra(path.relative(f.raiz, docs)),
      render: barra(render.abs),
      renderCorto: barra(path.relative(f.raiz, render.abs)),
      fechaRender: render.fecha,
      titulo: campo(pub, 'Título') || campo(pub, 'Titulo') || ((pub || '').match(/^1\.\s+(.+)$/m) || [])[1] || '',
      hashtags: campo(pub, 'Hashtags') || ((pub || '').match(/^## Hashtags\s*\n+(.+)$/m) || [])[1] || '',
      miniatura: fs.existsSync(mini) ? barra(mini) + '?v=' + Math.round(fs.statSync(mini).mtimeMs) : null,
      estado: leerJson(path.join(carpeta, 'portal.json')),
    });
  }
  return lista.sort((a, b) => b.fechaRender - a.fechaRender);
}

const todo = () => fuentes().map((f) => ({ canal: f.canal, videos: videosDe(f) }));

function buscar(canal, id) {
  const f = fuentes().find((x) => x.canal === canal);
  const v = f && videosDe(f).find((x) => x.id === id);
  if (!v) throw new Error('No encontré el video');
  const carpeta = path.dirname(path.resolve(v.render));
  return { v, carpeta, estadoF: path.join(carpeta, 'portal.json') };
}

// Solo se sirven videos e imágenes que estén dentro de la carpeta de renders de alguna fuente.
function seguro(ruta) {
  const abs = path.resolve(ruta);
  if (!/\.(mp4|jpg|png)$/i.test(abs) || !fs.existsSync(abs)) return null;
  return fuentes().some((f) => dentro(abs, f.out)) ? abs : null;
}

function servirArchivo(req, res, abs) {
  const tam = fs.statSync(abs).size;
  const tipo = { '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.png': 'image/png' }[path.extname(abs).toLowerCase()];
  const rango = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (rango) {
    const ini = rango[1] ? Number(rango[1]) : tam - Number(rango[2]);
    const fin = rango[1] && rango[2] ? Math.min(Number(rango[2]), tam - 1) : tam - 1;
    res.writeHead(206, { 'Content-Type': tipo, 'Content-Range': `bytes ${ini}-${fin}/${tam}`, 'Accept-Ranges': 'bytes', 'Content-Length': fin - ini + 1 });
    fs.createReadStream(abs, { start: ini, end: fin }).pipe(res);
  } else {
    res.writeHead(200, { 'Content-Type': tipo, 'Content-Length': tam, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' });
    fs.createReadStream(abs).pipe(res);
  }
}

const cuerpo = (req) => new Promise((ok) => { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => { try { ok(JSON.parse(b || '{}')); } catch { ok({}); } }); });
const json = (res, dato, cod = 200) => { res.writeHead(cod, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(dato)); };

const acciones = {
  // Saca el cuadro del segundo t del render como portada (tamaño completo, sin volver a renderizar).
  portada({ canal, id, t }) {
    const { v, carpeta, estadoF } = buscar(canal, id);
    const seg = Math.max(0, Number(t) || 0).toFixed(2);
    const r = spawnSync(process.execPath, [path.join(RAIZ, 'node_modules', '@remotion', 'cli', 'remotion-cli.js'), 'ffmpeg', '-loglevel', 'error', '-y', '-ss', seg, '-i', path.resolve(v.render), '-frames:v', '1', '-q:v', '2', path.join(carpeta, 'miniatura.jpg')], { cwd: RAIZ });
    if (r.status !== 0) throw new Error('ffmpeg falló: ' + String(r.stderr || '').slice(0, 300));
    fs.writeFileSync(estadoF, JSON.stringify({ ...leerJson(estadoF), portada: Number(seg) }, null, 2));
  },
  // Marca o desmarca "ya lo subí" en una plataforma, con la fecha.
  subido({ canal, id, plataforma, valor }) {
    if (!['youtube', 'facebook'].includes(plataforma)) throw new Error('Plataforma desconocida');
    const { estadoF } = buscar(canal, id);
    const e = leerJson(estadoF);
    e.subido = { ...(e.subido || {}) };
    if (valor) e.subido[plataforma] = new Date().toISOString(); else delete e.subido[plataforma];
    fs.writeFileSync(estadoF, JSON.stringify(e, null, 2));
  },
  // Abre el Explorador con el archivo seleccionado, para arrastrarlo a la página de subida.
  mostrar({ ruta }) {
    const abs = seguro(ruta || '');
    if (!abs) throw new Error('Ruta no permitida');
    spawn('explorer.exe', [`/select,"${abs}"`], { windowsVerbatimArguments: true, detached: true, stdio: 'ignore' }).unref();
  },
};

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
    }
    if (req.method === 'GET' && url.pathname === '/api/canales') return json(res, todo());
    if (req.method === 'GET' && url.pathname === '/archivo') {
      const abs = seguro(url.searchParams.get('ruta') || '');
      if (!abs) { res.writeHead(404); return res.end(); }
      return servirArchivo(req, res, abs);
    }
    // El encabezado propio impide que otra página del navegador mande acciones al portal.
    const accion = req.method === 'POST' && req.headers['x-portal'] === '1' && url.pathname.startsWith('/api/') && acciones[url.pathname.slice(5)];
    if (accion) { accion(await cuerpo(req)); return json(res, { ok: true }); }
    res.writeHead(404); res.end();
  } catch (e) {
    json(res, { error: e.message }, 400);
  }
}).listen(PUERTO, '127.0.0.1', () => console.log(`Portal del estudio: http://127.0.0.1:${PUERTO}`));
