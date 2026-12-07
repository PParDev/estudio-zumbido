// Fijos y hoja de contactos en una sola imagen, para revisar un video gastando poco.
//
// Versión común para todos los canales (copia de scripts/pocos/fijos.cjs, que se queda igual).
//   npm run fijos -- DudasLuzApagada 0.3 12.6 48.2                fijos de una composición (segundos del video)
//   npm run fijos -- --video canales/liminal/out/x/x.mp4 1.5 2.7    cuadros de un mp4
// La hoja de una composición va a canales/<canal>/out/ (canal por el nombre: Pocos…, Dudas…, lo demás liminal; o --canal).
//
// Opciones: --cada 2.2 (un cuadro cada tantos segundos, en lugar de la lista), --cols 5, --ancho 400 (de cada cuadro en la
// hoja), --salida ruta.png, --entrada src/otro.tsx, --sueltos (también guarda cada fijo aparte).
// Sin dependencias: abre el Chrome del proyecto una sola vez y arma el PNG en Node.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { spawnSync } = require('child_process');

const RAIZ = path.resolve(__dirname, '..');
const canalDe = (id) => (/^Pocos/.test(id) ? 'pocos' : /^Dudas/.test(id) ? 'dudas' : 'liminal');

// ── PNG ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (b) => {
  let c = 0xffffffff;
  for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
/** PNG de 8 bits RGB o RGBA sin entrelazar → { w, h, d: RGB }. */
const leerPng = (b) => {
  let w = 0;
  let h = 0;
  let canales = 3;
  const idat = [];
  for (let p = 8; p < b.length; ) {
    const n = b.readUInt32BE(p);
    const tipo = b.toString('latin1', p + 4, p + 8);
    const d = b.subarray(p + 8, p + 8 + n);
    if (tipo === 'IHDR') {
      w = d.readUInt32BE(0);
      h = d.readUInt32BE(4);
      if (d[8] !== 8 || (d[9] !== 2 && d[9] !== 6) || d[12]) throw new Error('PNG no soportado');
      canales = d[9] === 6 ? 4 : 3;
    } else if (tipo === 'IDAT') idat.push(d);
    p += 12 + n;
  }
  const z = zlib.inflateSync(Buffer.concat(idat));
  const fila = w * canales;
  const raw = Buffer.alloc(fila * h);
  for (let y = 0; y < h; y++) {
    const f = z[y * (fila + 1)];
    for (let i = 0; i < fila; i++) {
      const x = z[y * (fila + 1) + 1 + i];
      const a = i >= canales ? raw[y * fila + i - canales] : 0;
      const u = y ? raw[(y - 1) * fila + i] : 0;
      const c = y && i >= canales ? raw[(y - 1) * fila + i - canales] : 0;
      let pr = 0;
      if (f === 1) pr = a;
      else if (f === 2) pr = u;
      else if (f === 3) pr = (a + u) >> 1;
      else if (f === 4) {
        const q = a + u - c;
        const pa = Math.abs(q - a);
        const pb = Math.abs(q - u);
        const pc = Math.abs(q - c);
        pr = pa <= pb && pa <= pc ? a : pb <= pc ? u : c;
      }
      raw[y * fila + i] = (x + pr) & 255;
    }
  }
  if (canales === 3) return { w, h, d: raw };
  const d = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) raw.copy(d, i * 3, i * 4, i * 4 + 3);
  return { w, h, d };
};
const escribirPng = ({ w, h, d }) => {
  const z = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) d.copy(z, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  const trozo = (tipo, datos) => {
    const t = Buffer.concat([Buffer.from(tipo, 'latin1'), datos]);
    const n = Buffer.alloc(4);
    n.writeUInt32BE(datos.length);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(t));
    return Buffer.concat([n, t, c]);
  };
  const ih = Buffer.alloc(13);
  ih.writeUInt32BE(w, 0);
  ih.writeUInt32BE(h, 4);
  ih[8] = 8;
  ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo('IHDR', ih), trozo('IDAT', zlib.deflateSync(z, { level: 7 })), trozo('IEND', Buffer.alloc(0))]);
};

// ── Hoja ────────────────────────────────────────────────────────────────────────────────────────────────────────
const DIGITOS = { 0: '755555557', 1: '226222227', 2: '711744447', 3: '711711117', 4: '555711111', 5: '744711117', 6: '744755557', 7: '711222222', 8: '755755557', 9: '755711117', '.': '000000002' };
const rotulo = (im, texto) => {
  const k = 3;
  const px = (x, y, v) => {
    if (x < im.w && y < im.h) im.d.fill(0, (y * im.w + x) * 3, (y * im.w + x) * 3 + 3), v.forEach((c, i) => (im.d[(y * im.w + x) * 3 + i] = c));
  };
  for (let y = 0; y < 9 * k + 8; y++) for (let x = 0; x < texto.length * 4 * k + 8; x++) px(x, y, [0, 0, 0]);
  [...texto].forEach((ch, n) => {
    [...DIGITOS[ch]].forEach((f, y) => {
      for (let x = 0; x < 3; x++) if ((Number(f) >> (2 - x)) & 1) for (let i = 0; i < k * k; i++) px(5 + n * 4 * k + x * k + (i % k), 4 + y * k + Math.floor(i / k), [80, 255, 80]);
    });
  });
};
/** Hoja con los cuadros ({ nombre, im }), de izquierda a derecha y de arriba abajo. */
const hoja = (cuadros, cols) => {
  const { w, h } = cuadros[0].im;
  const n = Math.min(cols, cuadros.length);
  const W = w * n;
  const H = h * Math.ceil(cuadros.length / n);
  const d = Buffer.alloc(W * H * 3);
  cuadros.forEach(({ nombre, im }, i) => {
    rotulo(im, nombre);
    const x = (i % n) * w;
    const y = Math.floor(i / n) * h;
    for (let f = 0; f < h; f++) im.d.copy(d, ((y + f) * W + x) * 3, f * w * 3, (f + 1) * w * 3);
  });
  return { w: W, h: H, d };
};

// ── Fuentes de cuadros ──────────────────────────────────────────────────────────────────────────────────────────
const remotion = (args) => spawnSync(process.execPath, [path.join(RAIZ, 'node_modules', '@remotion', 'cli', 'remotion-cli.js'), ...args], { cwd: RAIZ, maxBuffer: 1 << 28 });

const deVideo = (video, ts, ancho) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fijos-'));
  try {
    return ts.map((t) => {
      const f = path.join(tmp, 'c.png');
      fs.rmSync(f, { force: true });
      const r = remotion(['ffmpeg', '-loglevel', 'error', '-y', '-ss', String(t), '-i', video, '-frames:v', '1', '-s', `${ancho}x${Math.round((ancho * 16) / 9 / 2) * 2}`, '-pix_fmt', 'rgb24', f]);
      if (!fs.existsSync(f)) throw new Error(`No salió el cuadro ${t}: ${r.stderr}`);
      return { t, png: fs.readFileSync(f) };
    });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
};

/** Duración de un mp4 en segundos. */
const duracionVideo = (video) => Number(String(remotion(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).stdout).trim().split('\n').pop());

/** Solo se copian los .json de public/ (tiempos por palabra): copiar todo public/ tarda y no hace falta. */
const deComposicion = async (id, pedir, ancho, entrada) => {
  const { bundle } = require('@remotion/bundler');
  const { renderStill, selectComposition, openBrowser } = require('@remotion/renderer');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fijos-'));
  const pub = path.join(tmp, 'public');
  const copiar = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const de = path.join(dir, e.name);
      if (e.isDirectory()) copiar(de);
      else if (e.name.endsWith('.json')) {
        const a = path.join(pub, path.relative(path.join(RAIZ, 'public'), de));
        fs.mkdirSync(path.dirname(a), { recursive: true });
        fs.copyFileSync(de, a);
      }
    }
  };
  copiar(path.join(RAIZ, 'public'));
  process.chdir(RAIZ); // así Remotion usa el Chrome del proyecto
  const chromiumOptions = { gl: 'angle' };
  let br = null;
  try {
    const serveUrl = await bundle({ entryPoint: entrada, rootDir: RAIZ, publicDir: pub, outDir: path.join(tmp, 'bundle') });
    br = await openBrowser('chrome', { chromiumOptions, logLevel: 'error' });
    const composition = await selectComposition({ serveUrl, id, puppeteerInstance: br, chromiumOptions, timeoutInMilliseconds: 240000, logLevel: 'error' });
    const ts = pedir(composition.durationInFrames / composition.fps);
    const out = [];
    for (const t of ts) {
      const avisos = [];
      const { buffer } = await renderStill({
        composition,
        serveUrl,
        frame: Math.min(composition.durationInFrames - 1, Math.round(t * composition.fps)),
        scale: ancho / composition.width,
        imageFormat: 'png',
        puppeteerInstance: br,
        chromiumOptions,
        timeoutInMilliseconds: 240000,
        logLevel: 'error',
        onBrowserLog: (l) => {
          if ((l.type === 'error' && !/status of 404/.test(l.text)) || /shader error|Program Info Log.*error/i.test(l.text)) avisos.push(l.text.slice(0, 600));
        },
      });
      avisos.forEach((a) => console.error(`[${t}] ${a}`));
      out.push({ t, png: buffer });
    }
    return out;
  } finally {
    if (br) await br.close({ silent: true });
    fs.rmSync(tmp, { recursive: true, force: true });
  }
};

const principal = async () => {
  const a = process.argv.slice(2);
  const op = { cols: '5', ancho: '400' };
  const sueltos = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--sueltos') op.sueltos = true;
    else if (a[i].startsWith('--')) op[a[i].slice(2)] = a[++i];
    else sueltos.push(a[i]);
  }
  const id = op.video ? null : sueltos.shift();
  if (!op.video && !id) throw new Error('Falta la composición o --video (ver el encabezado de herramientas/fijos.cjs)');
  const ancho = Number(op.ancho);
  const pedir = (dur) => (op.cada ? Array.from({ length: Math.floor(dur / Number(op.cada)) }, (_, i) => Math.round((i + 0.5) * Number(op.cada) * 10) / 10) : sueltos.map(Number));
  if (!op.cada && (!sueltos.length || sueltos.some((s) => !Number.isFinite(Number(s))))) throw new Error('Faltan los segundos (o --cada)');
  const video = op.video && path.resolve(op.video);
  if (video && !fs.existsSync(video)) throw new Error(`No existe ${video}`);
  const cuadros = video ? deVideo(video, pedir(op.cada ? duracionVideo(video) : 0), ancho) : await deComposicion(id, pedir, ancho, path.resolve(RAIZ, op.entrada ?? 'src/index.ts'));
  const nombre = video ? path.basename(video, path.extname(video)) : id;
  const salida = path.resolve(op.salida ?? (video ? path.join(path.dirname(video), `hoja-${nombre}.png`) : path.join(RAIZ, 'canales', op.canal ?? canalDe(id), 'out', `hoja-${nombre}.png`)));
  fs.mkdirSync(path.dirname(salida), { recursive: true });
  if (op.sueltos) for (const c of cuadros) fs.writeFileSync(salida.replace(/\.png$/i, `-${c.t.toFixed(1)}.png`), c.png);
  const h = hoja(cuadros.map((c) => ({ nombre: c.t.toFixed(1), im: leerPng(c.png) })), Number(op.cols));
  fs.writeFileSync(salida, escribirPng(h));
  console.log(`${salida}  ${h.w}×${h.h}  ${cuadros.length} cuadros`);
};

module.exports = { leerPng, escribirPng, hoja, deComposicion, deVideo };
if (require.main === module)
  principal().then(
    () => process.exit(0),
    (e) => {
      console.error(e.message);
      process.exit(1);
    },
  );
