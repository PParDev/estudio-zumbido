// Genera el fondo musical del canal con código (100 % propio, sin derechos de nadie): un colchón de acordes alegres,
// oleaje lejano, burbujas y un punteo tipo ukulele muy suave. Sale en bucle perfecto para ponerlo bajito bajo la voz.
//
// Uso: npm run fondo            -> public/musica/fondo-mar.mp3 (32 s en bucle, un acorde cada 8 s)
//      npm run fondo -- --seg 48 --semilla 7 --salida public/musica/otro.mp3
//      Bucle corto (2 compases a 100 bpm = 4.8 s, dos acordes de 2.4 s), en WAV para que la unión no brinque:
//      npm run fondo -- --seg 4.8 --acorde 2.4 --ola 4.8 --salida out/pruebas/musica/fondo-bucle.wav
// Las frecuencias se ajustan para que cada onda dé un número entero de vueltas en --seg: el colchón se repite exacto.
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const SEG = Number(opt('seg', 32)); // múltiplo de --acorde para que el bucle cierre en el mismo acorde
const DUR_ACORDE = Number(opt('acorde', 8));
const OLA = Number(opt('ola', 8)); // periodo del oleaje (usar --seg o un divisor para que el bucle cierre)
const BPM = Number(opt('bpm', 100)); // el punteo; --seg debería durar compases completos (4 tiempos = 240/BPM s)
const salida = opt('salida', path.join('public', 'musica', 'fondo-mar.mp3'));
let semilla = Number(opt('semilla', 3));
const azar = () => ((semilla = (semilla * 1664525 + 1013904223) % 4294967296) / 4294967296);

const SR = 44100;
const CRUCE = 2; // segundos que se generan de más y se funden con el inicio para que el bucle no se note
const N = Math.round((SEG + CRUCE) * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);
const nota = (m) => 440 * 2 ** ((m - 69) / 12);
// Frecuencia ajustada para que quepa un número entero de ciclos en SEG (el error es menor a 1/SEG Hz, inaudible)
const q = (f) => Math.max(1, Math.round(f * SEG)) / SEG;

// Acordes (MIDI): Fmaj7 · Dm9 · Bbmaj7 · C6 — luminosos, de playa tranquila
const ACORDES = [
  [53, 57, 60, 64],
  [50, 57, 60, 64],
  [46, 53, 57, 62],
  [48, 55, 57, 64],
];
const N_ACORDES = Math.max(1, Math.min(ACORDES.length, Math.round(SEG / DUR_ACORDE)));

// 1) Colchón: senos suaves con un poco de desafinación y paneo, fundidos de un acorde al siguiente
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const k = Math.floor(t / DUR_ACORDE);
  const fase = (t % DUR_ACORDE) / DUR_ACORDE;
  // peso del acorde actual y del siguiente (cruce en el último cuarto)
  const cruce = fase < 0.75 ? 0 : (fase - 0.75) / 0.25;
  const pesos = [[ACORDES[k % N_ACORDES], Math.cos((cruce * Math.PI) / 2)], [ACORDES[(k + 1) % N_ACORDES], Math.sin((cruce * Math.PI) / 2)]];
  let l = 0;
  let r = 0;
  for (const [acorde, w] of pesos) {
    if (w < 1e-4) continue;
    acorde.forEach((m, j) => {
      const f = nota(m);
      const tremolo = 0.8 + 0.2 * Math.sin(2 * Math.PI * q(0.11 + j * 0.03) * t + j);
      const v = (Math.sin(2 * Math.PI * q(f) * t) + 0.25 * Math.sin(2 * Math.PI * q(f * 2.003) * t) + 0.5 * Math.sin(2 * Math.PI * q(f * 0.997) * t)) * tremolo * w;
      const pan = 0.5 + (j - 1.5) * 0.18;
      l += v * (1 - pan);
      r += v * pan;
    });
  }
  L[i] += l * 0.05;
  R[i] += r * 0.05;
}

// 2) Oleaje: ruido muy filtrado (grave) que sube y baja cada ~8 s
let lpL = 0;
let lpR = 0;
let lp2L = 0;
let lp2R = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const ola = 0.35 + 0.65 * Math.pow(0.5 - 0.5 * Math.cos((2 * Math.PI * t) / OLA), 1.5);
  const a = 0.012; // filtro paso bajo de un polo (~85 Hz), dos veces
  lpL += a * (azar() * 2 - 1 - lpL);
  lpR += a * (azar() * 2 - 1 - lpR);
  lp2L += a * 4 * (lpL - lp2L);
  lp2R += a * 4 * (lpR - lp2R);
  L[i] += lp2L * 0.9 * ola;
  R[i] += lp2R * 0.9 * ola;
}

// 3) Burbujas: pitiditos cortos que suben de tono, al azar y muy bajos
for (let b = 0; b < SEG * 0.9; b++) {
  const t0 = azar() * SEG;
  const f0 = 500 + azar() * 500;
  const dur = 0.04 + azar() * 0.05;
  const pan = azar();
  const vol = 0.02 + azar() * 0.03;
  const i0 = Math.round(t0 * SR);
  let ph = 0;
  for (let n = 0; n < dur * SR && i0 + n < N; n++) {
    const x = n / (dur * SR);
    ph += (2 * Math.PI * f0 * (1 + 1.6 * x)) / SR;
    const v = Math.sin(ph) * Math.sin(Math.PI * x) * vol;
    L[i0 + n] += v * (1 - pan);
    R[i0 + n] += v * pan;
  }
}

// 4) Punteo tipo ukulele (cuerda pulsada, Karplus-Strong) siguiendo el acorde, a 100 bpm y escaso
const corchea = 60 / BPM / 2;
const PATRON = [0, 2, 1, 3, 2, 1, null, 3]; // índices dentro del acorde (null = silencio)
for (let paso = 0; paso * corchea < SEG + CRUCE; paso++) {
  const idx = PATRON[paso % PATRON.length];
  if (idx === null) continue;
  const t0 = paso * corchea;
  const acorde = ACORDES[Math.floor(t0 / DUR_ACORDE) % N_ACORDES];
  const f = nota(acorde[idx] + 12);
  const periodo = Math.round(SR / f);
  const buf = Float32Array.from({ length: periodo }, () => azar() * 2 - 1);
  const i0 = Math.round(t0 * SR);
  const pan = 0.35 + 0.3 * (idx / 3);
  const vol = paso % 2 === 0 ? 0.05 : 0.035;
  let p = 0;
  for (let n = 0; n < 1.2 * SR && i0 + n < N; n++) {
    const sig = (p + 1) % periodo;
    const v = buf[p];
    buf[p] = 0.996 * 0.5 * (buf[p] + buf[sig]);
    p = sig;
    L[i0 + n] += v * vol * (1 - pan);
    R[i0 + n] += v * vol * pan;
  }
}

// Bucle: lo que sobra después de SEG se funde con el inicio
const M = Math.round(SEG * SR);
const C = N - M;
for (let n = 0; n < C; n++) {
  const w = n / C;
  L[n] = L[n] * w + L[M + n] * (1 - w);
  R[n] = R[n] * w + R[M + n] * (1 - w);
}

// Normaliza a −3 dBFS de pico
let pico = 0;
for (let i = 0; i < M; i++) pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.708 / pico;

// WAV de 16 bits y luego MP3 con el ffmpeg de Remotion
const wav = Buffer.alloc(44 + M * 4);
wav.write('RIFF', 0);
wav.writeUInt32LE(36 + M * 4, 4);
wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(SR, 24);
wav.writeUInt32LE(SR * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write('data', 36);
wav.writeUInt32LE(M * 4, 40);
for (let i = 0; i < M; i++) {
  wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4);
  wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4);
}
const tmp = path.join(os.tmpdir(), `fondo-${process.pid}.wav`);
fs.writeFileSync(tmp, wav);
fs.mkdirSync(path.dirname(salida), { recursive: true });
const ffmpeg = path.join('node_modules', '@remotion', `compositor-${process.platform}-${process.arch}${process.platform === 'win32' ? '-msvc' : ''}`, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
if (salida.toLowerCase().endsWith('.wav')) fs.copyFileSync(tmp, salida);
else execFileSync(ffmpeg, ['-hide_banner', '-v', 'error', '-y', '-i', tmp, '-c:a', 'libmp3lame', '-b:a', '192k', salida]);
fs.unlinkSync(tmp);
console.log(`Listo: ${salida} (${SEG} s en bucle)`);
