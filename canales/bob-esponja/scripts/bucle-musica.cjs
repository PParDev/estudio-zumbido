// Saca de una pista un bucle corto que se repita sin que se note la unión: busca, cerca de la duración pedida, el
// punto donde la música más se parece a su propio inicio (correlación de la forma de onda), corta ahí, funde la unión
// unos milisegundos y deja el volumen bajo para fondo. Sale en WAV (el MP3 mete silencios que hacen brincar el bucle)
// y una prueba con el bucle repetido para escucharlo.
//
// Uso: npm run bucle -- "<pista>" <salida.wav> [--seg 5] [--margen 0.5] [--desde 0] [--lufs -30] [--prueba 30]
//   --largo: fija el largo exacto del bucle en segundos (sin buscar), p. ej. para recortar unos milisegundos
//   --desde: segundos a saltar al inicio (por ejemplo, si la pista entra con fundido y el bucle haría un "hueco")
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? Number(args[args.indexOf(`--${n}`) + 1]) : d);
const [pista, salida] = args;
if (!pista || !salida) throw new Error('Uso: npm run bucle -- "<pista>" <salida.wav> [--seg 5] [--margen 0.5] [--lufs -30]');
const SEG = opt('seg', 5);
const MARGEN = opt('margen', 0.5);
const LUFS = opt('lufs', -30);
const PRUEBA = opt('prueba', 30);
const DESDE = opt('desde', 0);
const LARGO = opt('largo', 0);

const bin = path.join('node_modules', '@remotion', `compositor-${process.platform}-${process.arch}${process.platform === 'win32' ? '-msvc' : ''}`);
const ffmpeg = path.join(bin, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
const ff = (a) => execFileSync(ffmpeg, ['-hide_banner', '-v', 'error', '-y', ...a]);

// PCM estéreo 44.1 kHz de los primeros segundos
const SR = 44100;
const tmp = path.join(os.tmpdir(), `bucle-${process.pid}.wav`);
ff(['-i', pista, '-t', String(DESDE + SEG + MARGEN + 2), '-ac', '2', '-ar', String(SR), '-c:a', 'pcm_s16le', tmp]);
// El WAV de ffmpeg puede traer bloques extra (LIST) antes del audio: se busca el bloque "data"
const wav = fs.readFileSync(tmp);
fs.unlinkSync(tmp);
const d = wav.indexOf('data', 12);
const pcm = wav.subarray(d + 8, d + 8 + wav.readUInt32LE(d + 4));
const n = Math.floor(pcm.length / 4);
const L = new Float32Array(n);
const R = new Float32Array(n);
for (let i = 0; i < n; i++) {
  L[i] = pcm.readInt16LE(i * 4) / 32768;
  R[i] = pcm.readInt16LE(i * 4 + 2) / 32768;
}

// Inicio: el primer momento con sonido (salta un posible silencio inicial)
let inicio = Math.round(DESDE * SR);
while (inicio < n && Math.abs(L[inicio]) + Math.abs(R[inicio]) < 0.01) inicio++;

// Busca el largo (±MARGEN alrededor de SEG) cuyo tramo siguiente más se parece al inicio: correlación normalizada de
// una ventana de 0.75 s (mono) entre [inicio, inicio+V] y [inicio+largo, inicio+largo+V]
const V = Math.round(0.75 * SR);
const mono = (i) => L[i] + R[i];
let mejor = { largo: Math.round(SEG * SR), corr: -2 };
const paso = 8; // muestras; luego se afina alrededor del mejor
const buscar = (desde, hasta, p) => {
  for (let largo = desde; largo <= hasta; largo += p) {
    let sab = 0;
    let saa = 0;
    let sbb = 0;
    for (let k = 0; k < V; k += 4) {
      const a = mono(inicio + k);
      const b = mono(inicio + largo + k);
      sab += a * b;
      saa += a * a;
      sbb += b * b;
    }
    const c = sab / Math.sqrt(saa * sbb + 1e-12);
    if (c > mejor.corr) mejor = { largo, corr: c };
  }
};
if (LARGO > 0) buscar(Math.round(LARGO * SR), Math.round(LARGO * SR), 1);
else {
  buscar(Math.round((SEG - MARGEN) * SR), Math.round((SEG + MARGEN) * SR), paso);
  buscar(mejor.largo - paso, mejor.largo + paso, 1);
}
const largo = mejor.largo;

// Bucle con fundido en la unión: el tramo que sigue al final se mezcla sobre el inicio (40 ms, curvas de igual potencia)
const F = Math.round(0.04 * SR);
const outL = new Float32Array(largo);
const outR = new Float32Array(largo);
for (let i = 0; i < largo; i++) {
  outL[i] = L[inicio + i];
  outR[i] = R[inicio + i];
}
for (let i = 0; i < F; i++) {
  const w = i / F;
  const a = Math.sin((w * Math.PI) / 2);
  const b = Math.cos((w * Math.PI) / 2);
  outL[i] = L[inicio + i] * a + L[inicio + largo + i] * b;
  outR[i] = R[inicio + i] * a + R[inicio + largo + i] * b;
}

// WAV y luego volumen al objetivo (medido con el bucle repetido, que es como va a sonar)
const escribir = (archivo, l, r) => {
  const buf = Buffer.alloc(44 + l.length * 4);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + l.length * 4, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(l.length * 4, 40);
  for (let i = 0; i < l.length; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r[i])) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(archivo, buf);
};
fs.mkdirSync(path.dirname(salida), { recursive: true });
const crudo = path.join(os.tmpdir(), `bucle-crudo-${process.pid}.wav`);
escribir(crudo, outL, outR);
// loudnorm imprime la medición en stderr
const err = spawnSync(ffmpeg, ['-hide_banner', '-stream_loop', '5', '-i', crudo, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const m = err.match(/"input_i"\s*:\s*"(-?[\d.]+)"/);
const lufsActual = m ? Number(m[1]) : null;
const ganancia = lufsActual === null ? 1 : 10 ** ((LUFS - lufsActual) / 20);
for (let i = 0; i < largo; i++) {
  outL[i] *= ganancia;
  outR[i] *= ganancia;
}
escribir(salida, outL, outR);
fs.unlinkSync(crudo);

// Prueba: el bucle repetido hasta ~PRUEBA s, en MP3 para escucharlo rápido
const prueba = salida.replace(/\.wav$/i, `-prueba-${PRUEBA}s.mp3`);
ff(['-stream_loop', String(Math.ceil(PRUEBA / (largo / SR))), '-i', salida, '-t', String(PRUEBA), '-c:a', 'libmp3lame', '-b:a', '192k', prueba]);

// Salto en la unión: diferencia entre la última muestra y la primera, contra el tamaño típico de un paso entre muestras
const salto = Math.max(Math.abs(outL[largo - 1] - outL[0]), Math.abs(outR[largo - 1] - outR[0]));
let pasoTipico = 0;
for (let i = 1; i < largo; i++) pasoTipico += Math.abs(outL[i] - outL[i - 1]);
pasoTipico /= largo - 1;
console.log(`Bucle: ${(largo / SR).toFixed(3)} s desde ${(inicio / SR).toFixed(3)} s · parecido inicio/final ${(mejor.corr * 100).toFixed(1)} %`);
const rmsDb = (arr, a, z) => {
  let q = 0;
  for (let i = a; i < z; i++) q += arr[i] * arr[i];
  return 10 * Math.log10(q / (z - a) + 1e-12);
};
const W = Math.round(0.1 * SR);
console.log(`Nivel en la unión: primeros 100 ms ${rmsDb(outL, 0, W).toFixed(1)} dB · últimos 100 ms ${rmsDb(outL, largo - W, largo).toFixed(1)} dB`);
console.log(`Volumen: ${lufsActual?.toFixed(1)} → ${LUFS} LUFS · salto en la unión ${(salto * 32768).toFixed(0)} (paso típico ${(pasoTipico * 32768).toFixed(0)})`);
console.log(`Listo: ${salida} y ${prueba}`);
