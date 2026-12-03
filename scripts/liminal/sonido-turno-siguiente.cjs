// Sonido de "Turno siguiente" (Nadia Ruiz, sonido). Todo en Node, sin dependencias.
//
// Genera en public/audio/liminal/turno-siguiente/:
//   capas/zumbido.wav, megafonia.wav, operador.wav, foley.wav, camara.wav, cinta.wav  (float 32, 48 kHz estéreo,
//     cada una ya con la ganancia del master y las zonas de cero, sin limitador ni frenado de la pila)
//   pa-bocina/pa-0X.wav   cada aviso ya procesado por la bocina, solo (para la prueba de transcripción, D7)
//   mezcla.wav            55.0 s, 48 kHz estéreo, PCM 16 bit, −14 LUFS, pico real ≤ −1 dBTP
//   mezcla-medidas.json   medidas propias y de ffmpeg loudnorm, ceros comprobados, origen de la curva de luz
//
// Fuentes (ficha.md, "Decisiones y empates"): tiempos = guion.md ("Línea de tiempo para código");
// pasos, servo, AF, miedo, respiración aguantada = hoja-de-camara.md ("Datos para código", se lee el JSON tal cual);
// luz = curva-luz.json de luz-y-render. Si no existe, curva provisional (apagón 49.2–51.0, parpadeos lejanos con
// semilla 52) y se avisa.
//
// Uso: npm run sonido:turno-siguiente        (--sin-ffmpeg para saltar la medición con ffmpeg)
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const RAIZ = path.resolve(__dirname, '..', '..');
const DIR_CINTA = path.join(RAIZ, 'canales', 'liminal', 'cintas', 'turno-siguiente');
const DIR_AUDIO = path.join(RAIZ, 'public', 'audio', 'liminal', 'turno-siguiente');
const DIR_CAPAS = path.join(DIR_AUDIO, 'capas');
const DIR_PA = path.join(DIR_AUDIO, 'pa-bocina');
const SIN_FFMPEG = process.argv.includes('--sin-ffmpeg');

const SR = 48000;
const FPS = 30;
const DUR = 55.0;
const N = Math.round(DUR * SR);
const S = (t) => Math.round(t * SR);
const db = (x) => Math.pow(10, x / 20);
const aDb = (x) => 20 * Math.log10(Math.max(1e-12, x));
const ST = Math.pow(2, -1 / 12); // 1 semitono abajo (D10)

// ---------------------------------------------------------------------------------------------------------------
// Constantes de la cinta
// ---------------------------------------------------------------------------------------------------------------
const SILENCIO = [49.2, 51.0]; // [SILENCIO] cero digital (D2)
const FIN_PILA = 54.4; // pila agotada: cero hasta 55.0
const DESGARRO = [36.2, 36.8];
const DESAFINA_DESDE = 36.8;
const PILA_FRENO = [53.9, 54.4];
const RAMPA_APAGA = 0.08; // el zumbido se suelta en 80 ms y llega a cero justo en el apagón
const RAMPA_PRENDE = 0.15; // vuelve en 0.15 s junto con la campanita
const LUFS_OBJETIVO = -14;
const TECHO_DBTP = -1.3; // techo del limitador (4× sobremuestreo); ffmpeg tiene que leer ≤ −1.0

// Niveles en dB relativos a la voz de megafonía ya procesada (0 dB = RMS activo con ponderación K de la voz).
const NIVEL = {
  campana: -3,
  zumbido: -8, // ambiente ~8 dB debajo de las voces
  respira: (miedo) => -17 + 9 * miedo, // cerca del micrófono: −15 en calma, −9 con miedo 0.88
  respiraLejos: -21,
  pasos: -13,
  ropa: -22,
  crujido: -16,
  golpe: -9,
  riel: -11,
  manoseo: -16,
  servo: -25,
  servoBajoVoz: -29, // el de 10.0–10.8 cae debajo de PA-1 (hoja de cámara: −20 dB o menos)
  motorAF: -32,
  ticAF: -21,
  cinta: -6,
  pila: -17,
};
const VOZ_REF = 0.1; // RMS activo K de la voz procesada antes del master (−20 dBFS)

// ---------------------------------------------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------------------------------------------
function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const ruido = (n, r) => {
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = 2 * r() - 1;
  return x;
};
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const estereo = (n) => ({ L: new Float32Array(n), R: new Float32Array(n) });
const mono2 = (x) => ({ L: x, R: Float32Array.from(x) });

function lineal(tabla, t) {
  if (t <= tabla[0][0]) return tabla[0][1];
  for (let i = 1; i < tabla.length; i++) {
    if (t <= tabla[i][0]) {
      const [t0, v0] = tabla[i - 1];
      const [t1, v1] = tabla[i];
      return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
    }
  }
  return tabla[tabla.length - 1][1];
}

// Coloca una señal (mono o estéreo) en un bus estéreo en el tiempo t0.
function colocar(bus, sig, t0, gL = 1, gR = gL) {
  const s0 = S(t0);
  const L = sig.L || sig;
  const R = sig.R || sig;
  const n = L.length;
  for (let i = 0; i < n; i++) {
    const j = s0 + i;
    if (j < 0) continue;
    if (j >= bus.L.length) break;
    bus.L[j] += L[i] * gL;
    bus.R[j] += R[i] * gR;
  }
}
const escalar = (sig, g) => {
  for (const x of sig.L ? [sig.L, sig.R] : [sig]) for (let i = 0; i < x.length; i++) x[i] *= g;
  return sig;
};

// ---------------------------------------------------------------------------------------------------------------
// Filtros (RBJ)
// ---------------------------------------------------------------------------------------------------------------
function coef(tipo, f, q = Math.SQRT1_2, g = 0, sr = SR) {
  const w = (2 * Math.PI * Math.min(f, sr * 0.49)) / sr;
  const cs = Math.cos(w);
  const sn = Math.sin(w);
  const al = sn / (2 * q);
  const A = Math.pow(10, g / 40);
  let b0, b1, b2, a0, a1, a2;
  switch (tipo) {
    case 'lp':
      b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al;
      break;
    case 'hp':
      b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al;
      break;
    case 'bp':
      b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al;
      break;
    case 'peak':
      b0 = 1 + al * A; b1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cs; a2 = 1 - al / A;
      break;
    case 'hs': {
      const sq = 2 * Math.sqrt(A) * al;
      b0 = A * (A + 1 + (A - 1) * cs + sq); b1 = -2 * A * (A - 1 + (A + 1) * cs); b2 = A * (A + 1 + (A - 1) * cs - sq);
      a0 = A + 1 - (A - 1) * cs + sq; a1 = 2 * (A - 1 - (A + 1) * cs); a2 = A + 1 - (A - 1) * cs - sq;
      break;
    }
    default:
      throw new Error(tipo);
  }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}
function filtrar(x, tipo, f, q, g) {
  const [b0, b1, b2, a1, a2] = coef(tipo, f, q, g);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const x0 = x[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x0; y2 = y1; y1 = y0;
    x[i] = y0;
  }
  return x;
}
const lp = (x, f, q) => filtrar(x, 'lp', f, q);
const hp = (x, f, q) => filtrar(x, 'hp', f, q);
const bp = (x, f, q) => filtrar(x, 'bp', f, q);

// ---------------------------------------------------------------------------------------------------------------
// FFT, convolución y sala
// ---------------------------------------------------------------------------------------------------------------
function fft(re, im, inv) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let t = re[i]; re[i] = re[j]; re[j] = t;
      t = im[i]; im[i] = im[j]; im[j] = t;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inv ? 2 : -2) * Math.PI) / len;
    const half = len >> 1;
    const wr = new Float64Array(half);
    const wi = new Float64Array(half);
    for (let k = 0; k < half; k++) {
      wr[k] = Math.cos(ang * k);
      wi[k] = Math.sin(ang * k);
    }
    for (let i = 0; i < n; i += len) {
      for (let k = 0; k < half; k++) {
        const a = i + k;
        const b = a + half;
        const tr = re[b] * wr[k] - im[b] * wi[k];
        const ti = re[b] * wi[k] + im[b] * wr[k];
        re[b] = re[a] - tr; im[b] = im[a] - ti;
        re[a] += tr; im[a] += ti;
      }
    }
  }
  if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
// Convolución por bloques (overlap-add). Devuelve x.length + h.length − 1 muestras.
function convolver(x, h) {
  let size = 1;
  while (size < 2 * h.length) size <<= 1;
  size = Math.max(size, 1 << 15);
  const blk = size - h.length + 1;
  const Hr = new Float64Array(size);
  const Hi = new Float64Array(size);
  Hr.set(h);
  fft(Hr, Hi, false);
  const out = new Float32Array(x.length + h.length - 1);
  const re = new Float64Array(size);
  const im = new Float64Array(size);
  for (let s = 0; s < x.length; s += blk) {
    re.fill(0); im.fill(0);
    const m = Math.min(blk, x.length - s);
    let vacio = true;
    for (let i = 0; i < m; i++) { re[i] = x[s + i]; if (re[i] !== 0) vacio = false; }
    if (vacio) continue;
    fft(re, im, false);
    for (let i = 0; i < size; i++) {
      const a = re[i] * Hr[i] - im[i] * Hi[i];
      im[i] = re[i] * Hi[i] + im[i] * Hr[i];
      re[i] = a;
    }
    fft(re, im, true);
    const lim = Math.min(size, out.length - s);
    for (let i = 0; i < lim; i++) out[s + i] += re[i];
  }
  return out;
}
// Respuesta de sala sintética: ruido con caída exponencial, agudos que caen más rápido, primeras reflexiones.
// Energía normalizada a 1 (así "húmedo −14 dB" = energía de la cola 14 dB debajo de la señal seca).
function hacerSala({ rt60 = 1.4, pre = 0.025, largo = 2.2, semilla = 7, amortigua = 2.4, corte = 2500 } = {}) {
  const n = S(largo);
  const res = [];
  for (let c = 0; c < 2; c++) {
    const r = azar(semilla * 31 + c);
    const x = ruido(n, r);
    const bajo = lp(Float32Array.from(x), corte, 0.6);
    const kB = 6.9078 / rt60;
    const kA = (6.9078 * amortigua) / rt60;
    const p0 = S(pre);
    const h = new Float32Array(n);
    for (let i = p0; i < n; i++) {
      const t = (i - p0) / SR;
      const sube = Math.min(1, t / 0.035);
      h[i] = sube * (bajo[i] * Math.exp(-kB * t) + (x[i] - bajo[i]) * Math.exp(-kA * t));
    }
    for (let k = 0; k < 9; k++) {
      const t = pre * 0.4 + r() * 0.07;
      const i = S(t);
      if (i < n) h[i] += (r() < 0.5 ? -1 : 1) * (0.5 - k * 0.04) * 2.2;
    }
    res.push(h);
  }
  let e = 0;
  for (const h of res) for (let i = 0; i < h.length; i++) e += h[i] * h[i];
  const g = 1 / Math.sqrt(e / 2);
  for (const h of res) for (let i = 0; i < h.length; i++) h[i] *= g;
  return res;
}
const SALA_PA = hacerSala({ rt60: 1.4, pre: 0.025, largo: 2.2, semilla: 52 });
const SALA = hacerSala({ rt60: 1.5, pre: 0.012, largo: 2.2, semilla: 11 });
const SALA_LEJOS = hacerSala({ rt60: 1.8, pre: 0.045, largo: 2.6, semilla: 23, amortigua: 3 });

// Seco + sala, con paneo suave (micrófono de videocámara casi mono).
function espacio(x, { seco = 1, humedo = 0, sala = SALA, pan = 0 } = {}) {
  const n = x.length + (humedo > 0 ? sala[0].length : 0);
  const out = estereo(n);
  const a = ((pan + 1) * Math.PI) / 4;
  const gL = Math.cos(a) * Math.SQRT2;
  const gR = Math.sin(a) * Math.SQRT2;
  for (let i = 0; i < x.length; i++) {
    out.L[i] = x[i] * seco * gL;
    out.R[i] = x[i] * seco * gR;
  }
  if (humedo > 0) {
    const wL = convolver(x, sala[0]);
    const wR = convolver(x, sala[1]);
    const a2 = ((pan * 0.5 + 1) * Math.PI) / 4;
    const hL = Math.cos(a2) * Math.SQRT2 * humedo;
    const hR = Math.sin(a2) * Math.SQRT2 * humedo;
    for (let i = 0; i < n; i++) {
      out.L[i] += (wL[i] || 0) * hL;
      out.R[i] += (wR[i] || 0) * hR;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Medición: ponderación K (BS.1770, 48 kHz), RMS activo, sonoridad integrada, pico real 4×
// ---------------------------------------------------------------------------------------------------------------
function kpond(x) {
  const y = new Float64Array(x.length);
  const etapas = [
    [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585],
    [1.0, -2.0, 1.0, -1.99004745483398, 0.99007225036621],
  ];
  for (let i = 0; i < x.length; i++) y[i] = x[i];
  for (const [b0, b1, b2, a1, a2] of etapas) {
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < y.length; i++) {
      const x0 = y[i];
      const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = x0; y2 = y1; y1 = y0;
      y[i] = y0;
    }
  }
  return y;
}
// Potencia media K por ventanas (L y R promediados).
function ventanasK(sig, win, hop) {
  const kL = kpond(sig.L || sig);
  const kR = sig.R ? kpond(sig.R) : kL;
  const pre = new Float64Array(kL.length + 1);
  for (let i = 0; i < kL.length; i++) pre[i + 1] = pre[i] + (kL[i] * kL[i] + kR[i] * kR[i]) / 2;
  const w = [];
  for (let s = 0; s + win <= kL.length; s += hop) w.push((pre[s + win] - pre[s]) / win);
  if (!w.length) w.push(pre[kL.length] / Math.max(1, kL.length));
  return w;
}
// RMS activo: media de las ventanas de 20 ms que están a menos de `rango` dB de la más fuerte.
function rmsActivo(sig, rango = 30) {
  const w = ventanasK(sig, S(0.02), S(0.01));
  const mx = Math.max(...w);
  const sel = w.filter((p) => p > mx * Math.pow(10, -rango / 10));
  return Math.sqrt(sel.reduce((a, b) => a + b, 0) / sel.length);
}
// RMS de la ventana de 50 ms más fuerte (para golpes y pasos).
function rmsPico(sig) {
  const w = ventanasK(sig, S(0.05), S(0.005));
  return Math.sqrt(Math.max(...w));
}
function normalizar(sig, objetivoDb, modo = 'activo', rango = 30) {
  const v = modo === 'pico' ? rmsPico(sig) : rmsActivo(sig, rango);
  return escalar(sig, (VOZ_REF * db(objetivoDb)) / Math.max(v, 1e-9));
}
function lufsIntegrado(sig) {
  // 400 ms con 75 % de traslape; L y R suman (BS.1770: suma de canales, no promedio)
  const w = ventanasK(sig, S(0.4), S(0.1)).map((p) => p * 2);
  const lk = (p) => -0.691 + 10 * Math.log10(Math.max(p, 1e-20));
  let g = w.filter((p) => lk(p) > -70);
  const m1 = g.reduce((a, b) => a + b, 0) / g.length;
  const rel = lk(m1) - 10;
  g = g.filter((p) => lk(p) > rel);
  return lk(g.reduce((a, b) => a + b, 0) / g.length);
}
// Interpolación a 1/4, 1/2 y 3/4 de muestra (sinc con ventana de Hann, 32 tomas).
const TP_TOMAS = [0.25, 0.5, 0.75].map((fr) => {
  const h = [];
  let s = 0;
  for (let k = -15; k <= 16; k++) {
    const d = fr - k;
    const sinc = Math.sin(Math.PI * d) / (Math.PI * d);
    const w = 0.5 + 0.5 * Math.cos((Math.PI * d) / 16.5);
    h.push(sinc * w);
    s += sinc * w;
  }
  return h.map((v) => v / s);
});
function picoPorMuestra(x, umbral) {
  const out = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    let p = Math.abs(x[i]);
    const vecino = Math.max(p, Math.abs(x[i + 1] || 0), Math.abs(x[i - 1] || 0));
    if (vecino > umbral) {
      for (const h of TP_TOMAS) {
        let acc = 0;
        for (let k = -15, j = 0; k <= 16; k++, j++) {
          const idx = i + k;
          if (idx >= 0 && idx < x.length) acc += x[idx] * h[j];
        }
        p = Math.max(p, Math.abs(acc));
      }
    }
    out[i] = p;
  }
  return out;
}
function picoReal(sig) {
  let m = 0;
  for (const x of [sig.L, sig.R]) {
    const p = picoPorMuestra(x, 0.3);
    for (let i = 0; i < p.length; i++) if (p[i] > m) m = p[i];
  }
  return aDb(m);
}

// ---------------------------------------------------------------------------------------------------------------
// WAV
// ---------------------------------------------------------------------------------------------------------------
function leerWavMono(file) {
  const b = fs.readFileSync(file);
  let o = 12, ch = 1, sr = 22050, bits = 16;
  while (b.toString('ascii', o, o + 4) !== 'data') {
    if (b.toString('ascii', o, o + 4) === 'fmt ') {
      ch = b.readUInt16LE(o + 10);
      sr = b.readUInt32LE(o + 12);
      bits = b.readUInt16LE(o + 22);
    }
    o += 8 + b.readUInt32LE(o + 4);
  }
  if (bits !== 16) throw new Error(`Se esperaba PCM 16 bit: ${file}`);
  const n = Math.floor(Math.min(b.readUInt32LE(o + 4), b.length - o - 8) / (2 * ch));
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = b.readInt16LE(o + 8 + i * ch * 2) / 32768;
  return { x, sr };
}
function escribirWav(file, sig, { flotante = false } = {}) {
  const n = sig.L.length;
  const bps = flotante ? 4 : 2;
  const b = Buffer.alloc(44 + n * 2 * bps);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + n * 2 * bps, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(flotante ? 3 : 1, 20);
  b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2 * bps, 28);
  b.writeUInt16LE(2 * bps, 32);
  b.writeUInt16LE(bps * 8, 34);
  b.write('data', 36);
  b.writeUInt32LE(n * 2 * bps, 40);
  let o = 44;
  for (let i = 0; i < n; i++) {
    for (const x of [sig.L, sig.R]) {
      if (flotante) { b.writeFloatLE(x[i], o); o += 4; }
      else { b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x[i] * 32767))), o); o += 2; }
    }
  }
  fs.writeFileSync(file, b);
}

// ---------------------------------------------------------------------------------------------------------------
// Remuestreo y cambio de tono a duración fija
// ---------------------------------------------------------------------------------------------------------------
function remuestrear(x, srIn, srOut) {
  const ratio = srOut / srIn;
  const nOut = Math.floor(x.length * ratio);
  const fc = Math.min(1, ratio);
  const half = 24;
  const out = new Float32Array(nOut);
  for (let n = 0; n < nOut; n++) {
    const t = n / ratio;
    const i0 = Math.floor(t);
    let acc = 0;
    for (let k = i0 - half + 1; k <= i0 + half; k++) {
      if (k < 0 || k >= x.length) continue;
      const d = t - k;
      const arg = Math.PI * d * fc;
      const sinc = d === 0 ? 1 : Math.sin(arg) / arg;
      acc += x[k] * sinc * (0.5 + 0.5 * Math.cos((Math.PI * d) / half));
    }
    out[n] = acc * fc;
  }
  return out;
}
// WSOLA: cambia la duración por `factor` sin cambiar el tono.
function wsola(x, factor) {
  const W = S(0.03);
  const Hs = W >> 1;
  const Ha = Hs / factor;
  const tol = S(0.008);
  const nOut = Math.round(x.length * factor);
  const out = new Float32Array(nOut + W);
  const peso = new Float32Array(nOut + W);
  const win = new Float32Array(W);
  for (let i = 0; i < W; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / W);
  let prev = 0;
  for (let k = 0; k * Hs < nOut; k++) {
    const nominal = Math.round(k * Ha);
    let mejor = Math.min(Math.max(0, nominal), Math.max(0, x.length - W));
    if (k > 0) {
      const obj = prev + Hs;
      let mc = -Infinity;
      for (let d = -tol; d <= tol; d++) {
        const p = nominal + d;
        if (p < 0 || p + W > x.length || obj + W > x.length) continue;
        let c = 0;
        for (let i = 0; i < W; i += 2) c += x[p + i] * x[obj + i];
        if (c > mc) { mc = c; mejor = p; }
      }
    }
    for (let i = 0; i < W; i++) {
      const j = k * Hs + i;
      out[j] += (x[mejor + i] || 0) * win[i];
      peso[j] += win[i];
    }
    prev = mejor;
  }
  for (let i = 0; i < nOut; i++) if (peso[i] > 1e-3) out[i] /= peso[i];
  return out.subarray(0, nOut);
}
// Acorta la pausa interna más larga del habla (PA-5) quitando `seg` de su centro, con cruce de 10 ms.
function recortarPausa(x, sr, seg) {
  const fr = Math.round(sr * 0.01);
  const umbral = db(-45);
  const callado = [];
  for (let s = 0; s + fr <= x.length; s += fr) {
    let e = 0;
    for (let i = 0; i < fr; i++) e += x[s + i] * x[s + i];
    callado.push(Math.sqrt(e / fr) < umbral);
  }
  const primero = callado.indexOf(false);
  const ultimo = callado.lastIndexOf(false);
  let mejor = null;
  for (let i = primero; i <= ultimo; i++) {
    if (!callado[i]) continue;
    let j = i;
    while (j <= ultimo && callado[j]) j++;
    if (!mejor || j - i > mejor[1] - mejor[0]) mejor = [i, j];
    i = j;
  }
  const largo = ((mejor[1] - mejor[0]) * fr) / sr;
  const quitar = Math.round(seg * sr);
  const centro = Math.round(((mejor[0] + mejor[1]) / 2) * fr);
  const a = centro - (quitar >> 1);
  const b = a + quitar;
  const xf = Math.round(sr * 0.01);
  const out = new Float32Array(x.length - quitar);
  out.set(x.subarray(0, a));
  for (let i = 0; i < xf; i++) {
    const u = i / xf;
    out[a - xf + i] = x[a - xf + i] * (1 - u) + x[b - xf + i] * u;
  }
  out.set(x.subarray(b), a);
  return { x: out, pausa: largo };
}

// ---------------------------------------------------------------------------------------------------------------
// Datos de la cinta
// ---------------------------------------------------------------------------------------------------------------
function bloque(md, titulo, marca) {
  const i = md.indexOf(titulo);
  if (i < 0) throw new Error(`No encuentro "${titulo}"`);
  const a = md.indexOf(marca, i);
  const b = md.indexOf('```', a + marca.length);
  return md.slice(a + marca.length, b);
}
const CAM = JSON.parse(bloque(fs.readFileSync(path.join(DIR_CINTA, 'hoja-de-camara.md'), 'utf8'), '## Datos para código', '```json'));
const GUION = (() => {
  const txt = bloque(fs.readFileSync(path.join(DIR_CINTA, 'guion.md'), 'utf8'), '## Línea de tiempo para código', '```');
  const pa = [];
  const campanas = [];
  for (const l of txt.split('\n')) {
    const m = l.match(/^\s*(\d+(?:\.\d+)?)\s*\|\s*([A-ZÁÉÍÓÚ]+)\s*\|\s*(.*)$/);
    if (!m) continue;
    if (m[2] === 'PA') pa.push({ t: Number(m[1]), detalle: m[3].trim() });
    if (m[2] === 'CAMPANA') campanas.push({ t: Number(m[1]), desafinada: /desafinad/i.test(m[3]) });
  }
  if (pa.length !== 6 || campanas.length !== 5) throw new Error(`guion: esperaba 6 PA y 5 campanas, hay ${pa.length} y ${campanas.length}`);
  return { pa, campanas };
})();
const VOZ = JSON.parse(fs.readFileSync(path.join(DIR_AUDIO, 'voz-pa.json'), 'utf8'));
const MEDIDAS_VOZ = JSON.parse(fs.readFileSync(path.join(DIR_AUDIO, 'voz-cruda', 'medidas.json'), 'utf8').replace(/^﻿/, ''));
const miedo = (t) => lineal(CAM.curvaMiedo, t);
const AGUANTADA = CAM.respiracionAguantada[0];

// ---------------------------------------------------------------------------------------------------------------
// Curva de luz
// ---------------------------------------------------------------------------------------------------------------
function aRango(v) {
  if (Array.isArray(v) && v.length === 2 && typeof v[0] === 'number') return [v[0], v[1]];
  if (v && typeof v === 'object') {
    const a = v.desde ?? v.inicio ?? v.t ?? v.t0 ?? v.start;
    const b = v.hasta ?? v.fin ?? v.t1 ?? v.end ?? (v.duracion != null && a != null ? a + v.duracion : undefined);
    if (typeof a === 'number' && typeof b === 'number') {
      // ¿vienen en cuadros?
      if (v.unidad === 'cuadros' || (a > DUR + 1 && b > DUR + 1)) return [a / FPS, b / FPS];
      return [a, b];
    }
  }
  return null;
}
function cargarCurvaLuz() {
  const f = path.join(DIR_AUDIO, 'curva-luz.json');
  if (!fs.existsSync(f)) return null;
  const j = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
  let valores = null;
  let clave = null;
  const esLista = (v) => Array.isArray(v) && v.length >= 1600 && typeof v[0] === 'number';
  if (esLista(j)) valores = j;
  else if (j.curva && esLista(j.curva.valores)) { valores = j.curva.valores; clave = 'curva.valores'; } // formato de luz-y-render
  else {
    const preferidas = ['lamparas', 'lamparasCerca', 'intensidad', 'valores', 'curva', 'luz', 'porCuadro', 'cuadros'];
    for (const k of preferidas) if (esLista(j[k])) { valores = j[k]; clave = k; break; }
    if (!valores) for (const [k, v] of Object.entries(j)) if (esLista(v)) { valores = v; clave = k; break; }
    if (!valores) {
      // un nivel más adentro ({ curva: { valores: [...] } })
      for (const [k, v] of Object.entries(j)) {
        if (v && typeof v === 'object' && !Array.isArray(v)) {
          for (const [k2, v2] of Object.entries(v)) if (esLista(v2)) { valores = v2; clave = `${k}.${k2}`; break; }
        }
        if (valores) break;
      }
    }
  }
  if (!valores) throw new Error('curva-luz.json existe pero no trae una lista de ~1650 valores por cuadro');
  let mx = 0;
  for (const v of valores) mx = Math.max(mx, v);
  const escala = mx > 1.0001 ? 1 / mx : 1;
  const parp = [];
  let listaP = Array.isArray(j) ? [] : j.parpadeos || j.flicker || j.parpadeo || [];
  if (!Array.isArray(listaP)) listaP = listaP.lista || listaP.eventos || [];
  for (const p of listaP) {
    const r = aRango(Array.isArray(p) && p.length === 2 && p[1] < 1 ? { t: p[0], duracion: p[1] } : p);
    if (r) parp.push({ t: r[0], fin: r[1], profundidad: p.profundidad ?? null, distancia: p.distancia ?? null, enCuadro: !!p.enCuadro });
  }
  let apagones = [];
  const ap = Array.isArray(j) ? null : j.apagon ?? j.apagones ?? j.apagón ?? null;
  if (ap) {
    const lista = Array.isArray(ap) && typeof ap[0] !== 'number' ? ap : [ap];
    for (const a of lista) { const r = aRango(a); if (r) apagones.push(r); }
  }
  if (!apagones.length) {
    // corridas de ceros de 0.5 s o más
    let i = 0;
    while (i < valores.length) {
      if (valores[i] * escala <= 0.001) {
        let k = i;
        while (k < valores.length && valores[k] * escala <= 0.001) k++;
        if ((k - i) / FPS >= 0.5) apagones.push([i / FPS, k / FPS]);
        i = k;
      } else i++;
    }
  }
  const vals = valores.map((v) => v * escala);
  const vivos = vals.filter((v) => v > 0.001).sort((a, b) => a - b);
  const lref = vivos[vivos.length >> 1] || 1; // "cuarto normal" = mediana de los cuadros encendidos
  const resp = j.respiracion && esLista(j.respiracion.valores) ? j.respiracion.valores : null;
  return { valores: vals, parpadeos: parp, apagones, clave, escala, lref, respiracion: resp, origen: 'curva-luz.json', generado: j.generado || null };
}
function curvaProvisional() {
  // De lo escrito: lámparas cercanas siempre encendidas (plano: "las lámparas junto a las hojas siempre encendidas"),
  // apagón 49.2–51.0 (D2), parpadeos solo de lámparas lejanas (> 10 m): 0.1 s cada 4–11 s al azar con semilla 52,
  // ninguno en 49.2–51.0 ni desde 54.4. Lejanos: el zumbido apenas baja (~2 dB) y truena el re-encendido.
  const valores = new Array(Math.round(DUR * FPS)).fill(1);
  const r = azar(52);
  const parpadeos = [];
  let t = 4 + 7 * r();
  while (t < 54.2) {
    const fin = t + 0.1;
    const enSilencio = fin > SILENCIO[0] - 0.3 && t < SILENCIO[1] + 0.3;
    const enDesgarro = fin > DESGARRO[0] && t < DESGARRO[1];
    if (!enSilencio && !enDesgarro && fin < FIN_PILA) parpadeos.push({ t, fin, profundidad: null, distancia: 10 + 30 * r() });
    t += 4 + 7 * r();
  }
  for (let k = Math.round(SILENCIO[0] * FPS); k < Math.round(SILENCIO[1] * FPS); k++) valores[k] = 0;
  return { valores, parpadeos, apagones: [SILENCIO.slice()], clave: null, escala: 1, lref: 1, respiracion: null, origen: 'provisional (ficha D2 + plano: parpadeos lejanos, semilla 52)' };
}

// Cuánto pesa un parpadeo lejano en lo que oye la cámara (la curva solo promedia lámparas a ≤ 10 m).
const pesoParpadeo = (p) => Math.min(1, 10 / Math.max(10, p.distancia ?? 20));

// Ganancia del zumbido muestra a muestra a partir de la curva (0–1 por cuadro): la amplitud sigue la suma de las
// lámparas cercanas (L / cuarto normal). Cada parpadeo lejano quita un poco de zumbido: cuadro 1 al 25 %, 2–3 al 3 %.
function gananciaZumbido(curva) {
  const g = new Float32Array(N);
  const a = Math.exp(-1 / (SR * 0.006)); // el tubo es casi instantáneo: 6 ms para no tronar
  const hueco = new Float32Array(N).fill(1);
  for (const p of curva.parpadeos) {
    const prof = p.profundidad ?? 0.15 * pesoParpadeo(p) ** 2;
    const s0 = S(p.t);
    const s1 = S(p.fin);
    const s01 = S(p.t + 1 / FPS);
    for (let i = s0; i < Math.min(N, s1); i++) hueco[i] = 1 - prof * (i < s01 ? 0.75 : 0.97);
  }
  let y = 1;
  for (let i = 0; i < N; i++) {
    const k = Math.min(curva.valores.length - 1, Math.floor((i / SR) * FPS));
    const L = Math.max(0, Math.min(1, curva.valores[k]));
    const obj = L <= 0.001 ? 0 : (L / curva.lref) * hueco[i];
    y = obj + (y - obj) * a;
    g[i] = y;
  }
  for (const [t0, t1] of curva.apagones) {
    const s0 = S(t0);
    const s1 = S(t1);
    const r0 = S(t0 - RAMPA_APAGA);
    const ref = g[Math.max(0, r0)];
    for (let i = Math.max(0, r0); i < s0; i++) g[i] = ref * (0.5 + 0.5 * Math.cos((Math.PI * (i - r0)) / (s0 - r0)));
    for (let i = s0; i < Math.min(N, s1); i++) g[i] = 0;
    const r1 = S(t1 + RAMPA_PRENDE);
    for (let i = s1; i < Math.min(N, r1); i++) {
      const u = (i - s1) / (r1 - s1);
      g[i] = Math.min(g[i], 0.5 - 0.5 * Math.cos(Math.PI * u));
    }
  }
  return g;
}

// ---------------------------------------------------------------------------------------------------------------
// Capa 1: zumbido fluorescente
// ---------------------------------------------------------------------------------------------------------------
function chisporroteo(r, fuerza = 1) {
  const n = S(0.12);
  const x = new Float32Array(n);
  const k = 3 + Math.floor(r() * 12 * fuerza);
  const largo = 0.02 + 0.07 * r();
  for (let j = 0; j < k; j++) {
    const s0 = S(r() * largo);
    const tau = S(0.0003 + 0.0012 * r());
    const amp = (0.3 + 0.7 * r()) * (r() < 0.5 ? -1 : 1);
    for (let i = 0; i < tau * 6 && s0 + i < n; i++) x[s0 + i] += amp * Math.exp(-i / tau) * (2 * r() - 1);
  }
  hp(x, 1200, 0.7);
  filtrar(x, 'peak', 3000, 1.2, 5);
  return x;
}
function capaZumbido(curva) {
  const r = azar(120);
  const cama = estereo(N);
  const armon = [0.35, 1.0, 0.55, 0.42, 0.2, 0.17, 0.08, 0.06];
  const deriva = armon.map(() => [r() * 6.28, 0.05 + r() * 0.2]);
  const zumbante = new Float32Array(N);
  let ph = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const f0 = 120 * (t >= DESAFINA_DESDE ? ST : 1);
    ph += (2 * Math.PI * f0) / SR;
    if (ph > 2 * Math.PI * 1000) ph -= 2 * Math.PI * 1000;
    let v = 0;
    for (let k = 0; k < armon.length; k++) {
      const [fa, fr] = deriva[k];
      v += armon[k] * (1 + 0.08 * Math.sin(2 * Math.PI * fr * t + fa)) * Math.sin((k + 1) * ph + k * 0.7);
    }
    cama.L[i] = v;
    zumbante[i] = Math.tanh(7 * Math.sin(ph) + 0.15 * Math.sin(3 * ph));
  }
  hp(zumbante, 1000, 0.7); hp(zumbante, 1000, 0.7); lp(zumbante, 4000, 0.7);
  const hL = ruido(N, r);
  const hR = ruido(N, r);
  for (const h of [hL, hR]) { hp(h, 4000, 0.7); lp(h, 8000, 0.7); }
  const fluct = new Float32Array(N); // lámparas: ±0.4 dB lento
  {
    let v = 0;
    const a = Math.exp(-1 / (SR * 0.8));
    for (let i = 0; i < N; i++) { v = v * a + (1 - a) * (2 * r() - 1) * 30; fluct[i] = db(0.4 * Math.tanh(v)); }
  }
  // Mezcla interna de la cama: armónicos 0 dB, zumbante −13 dB, siseo de balastro −30 dB
  const gZ = db(-13) / rmsSimple(zumbante);
  const gH = db(-30) / rmsSimple(hL);
  const gA = 1 / rmsSimple(cama.L);
  for (let i = 0; i < N; i++) {
    const base = cama.L[i] * gA + zumbante[i] * gZ;
    cama.L[i] = (base + hL[i] * gH) * fluct[i];
    cama.R[i] = (base + hR[i] * gH) * fluct[i];
  }
  // Calibración: la cama encendida (L = 1) queda 8 dB debajo de la voz.
  const ref = rmsActivo({ L: cama.L.subarray(S(2), S(12)), R: cama.R.subarray(S(2), S(12)) }, 60);
  escalar(cama, (VOZ_REF * db(NIVEL.zumbido)) / ref);
  const rmsCama = VOZ_REF * db(NIVEL.zumbido);

  const g = gananciaZumbido(curva);
  // Pico del componente zumbante al re-encenderse el tubo (fin de cada parpadeo): sube ~2× y se calma en 50 ms.
  const pico = new Float32Array(N);
  for (const p of curva.parpadeos) {
    const s0 = S(p.fin);
    const prof = pesoParpadeo(p);
    for (let i = 0; i < S(0.2) && s0 + i < N; i++) pico[s0 + i] += prof * Math.exp(-i / S(0.05));
  }
  const gPico = ((rmsCama * db(-13)) / rmsSimple(zumbante)) * 2;
  for (let i = 0; i < N; i++) {
    const z = zumbante[i] * gPico * pico[i];
    cama.L[i] = (cama.L[i] + z) * g[i];
    cama.R[i] = (cama.R[i] + z) * g[i];
  }
  // Chisporroteos: al volver de cada parpadeo (fuerte) y esporádicos (débiles), nunca con la luz apagada.
  // Lejos = más bajo, más opaco y con más sala (−12 dB bajo la cama a 10 m, −24 a 40 m).
  const chis = estereo(N);
  const eventos = curva.parpadeos.map((p) => ({ t: p.fin + 0.005, fuerza: 1, peso: pesoParpadeo(p) }));
  let t = 1.5 + r() * 6;
  while (t < FIN_PILA - 0.5) { eventos.push({ t, fuerza: 0.5, peso: 0.35 }); t += 3 + r() * 9; }
  let n = 0;
  for (const e of eventos) {
    const gi = g[Math.min(N - 1, S(e.t))];
    if (gi < 0.05) continue;
    const c = chisporroteo(r, e.fuerza);
    lp(c, 2500 + 6000 * e.peso, 0.7);
    const sig = espacio(c, { seco: e.peso, humedo: 0.15 + 0.6 * (1 - e.peso), sala: SALA, pan: (r() - 0.5) * 0.5 });
    const amp = (rmsCama * db(-12 + aDb(e.peso))) / rmsPico(sig);
    escalar(sig, amp);
    colocar(chis, sig, e.t);
    n++;
  }
  // las colas de los chisporroteos también se apagan con la luz
  for (let i = 0; i < N; i++) {
    const gi = Math.min(1, g[i]);
    cama.L[i] += chis.L[i] * gi;
    cama.R[i] += chis.R[i] * gi;
  }
  return { capa: cama, chisporroteos: n };
}
function rmsSimple(x) {
  let e = 0;
  for (let i = 0; i < x.length; i++) e += x[i] * x[i];
  return Math.sqrt(e / x.length) || 1e-9;
}

// ---------------------------------------------------------------------------------------------------------------
// Capa 2: megafonía (bocina de techo) y campanita
// ---------------------------------------------------------------------------------------------------------------
function compresor(x, { umbralDb = -16, ratio = 3, ataque = 0.005, suelta = 0.12 } = {}) {
  let mx = 0;
  for (let i = 0; i < x.length; i++) mx = Math.max(mx, Math.abs(x[i]));
  const umbral = mx * db(umbralDb);
  const aA = Math.exp(-1 / (SR * ataque));
  const aS = Math.exp(-1 / (SR * suelta));
  let env = 0;
  for (let i = 0; i < x.length; i++) {
    const v = Math.abs(x[i]);
    env = v > env ? v + (env - v) * aA : v + (env - v) * aS;
    if (env > umbral) x[i] *= Math.pow(env / umbral, 1 / ratio - 1);
  }
  return x;
}
// Cadena de bocina (D7: sin el rebote de 90 ms, húmedo −14 dB).
function bocina(x, { humedoDb = -14 } = {}) {
  const y = new Float32Array(x.length + SALA_PA[0].length);
  y.set(x);
  hp(y, 300); hp(y, 300); lp(y, 3500); lp(y, 3500);
  filtrar(y, 'peak', 1200, 2, 4);
  filtrar(y, 'peak', 2500, 2, 3);
  compresor(y);
  let mx = 0;
  for (let i = 0; i < y.length; i++) mx = Math.max(mx, Math.abs(y[i]));
  const k = Math.tanh(1.8);
  for (let i = 0; i < y.length; i++) y[i] = Math.tanh((1.8 * y[i]) / mx) / k;
  lp(y, 4200);
  const wL = convolver(y, SALA_PA[0]);
  const wR = convolver(y, SALA_PA[1]);
  const g = db(humedoDb);
  const out = estereo(y.length);
  for (let i = 0; i < y.length; i++) {
    out.L[i] = y[i] + g * wL[i];
    out.R[i] = y[i] + g * wR[i];
  }
  return out;
}
function campanita(desafinada) {
  const r = desafinada ? ST : 1;
  const n = S(1.6);
  const x = new Float32Array(n);
  const tonos = [[659.26, 0], [523.25, 0.22]]; // mi5 → do5, original del estudio
  const parciales = [[1, 1, 0.3], [2.76, 0.32, 0.11], [5.4, 0.14, 0.05]];
  for (const [f, t0] of tonos) {
    const s0 = S(t0);
    for (const [m, a, tau] of parciales) {
      const w = (2 * Math.PI * f * m * r) / SR;
      for (let i = 0; s0 + i < n; i++) {
        const t = i / SR;
        x[s0 + i] += a * Math.min(1, t / 0.002) * Math.exp(-t / tau) * Math.sin(w * i);
      }
    }
  }
  return x;
}
function capaMegafonia() {
  const capa = estereo(N);
  const lineas = [];
  fs.mkdirSync(DIR_PA, { recursive: true });
  for (let k = 0; k < 6; k++) {
    const id = `pa-0${k}`;
    const med = MEDIDAS_VOZ.medidas.find((m) => m.id === id);
    const cfg = VOZ.lineas.find((l) => l.id === id);
    if (cfg.rate !== 3 || med.rate !== 3) throw new Error(`${id}: la voz cruda no es Rate 3 (D1)`);
    const { x: crudo, sr } = leerWavMono(path.join(DIR_AUDIO, 'voz-cruda', `${id}.wav`));
    const t = GUION.pa[k].t;
    const desafinar = t >= DESAFINA_DESDE;
    let src = crudo;
    let pausa = null;
    if (id === 'pa-05') {
      const rc = recortarPausa(crudo, sr, 0.15);
      src = rc.x;
      pausa = rc.pausa;
    }
    let y;
    if (desafinar) y = wsola(remuestrear(src, sr * ST, SR), ST);
    else y = remuestrear(src, sr, SR);
    const sig = bocina(y);
    escalar(sig, VOZ_REF / rmsActivo(sig, 30)); // se normaliza la señal ya procesada
    // Habla medida en el procesado seco equivalente (para la tabla de tiempos)
    const habla = med.voz - (id === 'pa-05' ? 0.15 : 0);
    let t0;
    let usar = sig;
    if (id === 'pa-00') {
      // la cinta entra a media frase: se procesa completa y se corta en 0.21 s del crudo ("...tanilla dos")
      const corte = S(0.21);
      usar = { L: sig.L.slice(corte), R: sig.R.slice(corte) };
      const fi = S(0.003);
      for (let i = 0; i < fi; i++) { usar.L[i] *= i / fi; usar.R[i] *= i / fi; }
      t0 = 0;
    } else t0 = t - med.inicio;
    colocar(capa, usar, t0);
    // Solo, para transcribir: pico −1 dBFS
    const solo = { L: Float32Array.from(sig.L), R: Float32Array.from(sig.R) };
    let mx = 0;
    for (const v of solo.L) mx = Math.max(mx, Math.abs(v));
    for (const v of solo.R) mx = Math.max(mx, Math.abs(v));
    escalar(solo, db(-1) / mx);
    escribirWav(path.join(DIR_PA, `${id}.wav`), solo);
    const inicioHabla = id === 'pa-00' ? 0 : t;
    const finHabla = id === 'pa-00' ? med.inicio + med.voz - 0.21 : t + habla;
    lineas.push({ id, guion: GUION.pa[k].t, inicioHabla: +inicioHabla.toFixed(3), finHabla: +finHabla.toFixed(3), habla: +(finHabla - inicioHabla).toFixed(3), desafinada: desafinar, pausaInternaOriginal: pausa });
  }
  const campanas = [];
  for (const c of GUION.campanas) {
    const sig = bocina(campanita(c.desafinada));
    escalar(sig, (VOZ_REF * db(NIVEL.campana)) / rmsActivo(sig, 20));
    colocar(capa, sig, c.t);
    campanas.push({ t: c.t, desafinada: c.desafinada });
  }
  return { capa, lineas, campanas };
}

// ---------------------------------------------------------------------------------------------------------------
// Capa 3: operador (respiración)
// ---------------------------------------------------------------------------------------------------------------
const frecResp = (t) => 0.27 + 0.35 * Math.max(0, miedo(t) - 0.2);
const CICLO = { inh: 0.38, arriba: 0.05, exh: 0.45, descanso: 0.12 };
function planRespiracion() {
  const ev = [];
  const modo = (t) => (miedo(t) >= 0.7 ? 'boca' : 'nariz');
  const add = (tipo, t, dur, extra = {}) => ev.push({ tipo, t, dur, modo: extra.modo || modo(t), lejos: !!extra.lejos, temblor: extra.temblor || 0, nivelExtra: extra.nivelExtra || 0 });
  // A: 0–12.1, hacia atrás, para que una exhalación termine en 12.1 (la pausa 12.1–12.9 es solo zumbido)
  const A = [];
  let fin = 12.1;
  for (;;) {
    const T = 1 / frecResp(fin);
    const exI = fin - CICLO.exh * T;
    const inI = exI - CICLO.arriba * T - CICLO.inh * T;
    A.unshift(['in', inI, CICLO.inh * T], ['out', exI, CICLO.exh * T]);
    fin = inI - CICLO.descanso * T;
    if (inI + CICLO.inh * T < 0) break;
  }
  for (const [tipo, t, d] of A) if (t + d > 0) add(tipo, t, d);
  // B, C, D, E: hacia adelante
  const tramo = (desde, hasta, { cortar = false, lejos = false } = {}) => {
    let t = desde;
    for (;;) {
      const T = 1 / frecResp(t);
      const fEx = t + (CICLO.inh + CICLO.arriba + CICLO.exh) * T;
      if (!cortar && fEx > hasta) break;
      if (t >= hasta) break;
      add('in', t, CICLO.inh * T, { lejos });
      add('out', t + (CICLO.inh + CICLO.arriba) * T, CICLO.exh * T, { lejos });
      t = fEx + CICLO.descanso * T;
    }
  };
  tramo(12.9, 25.55);
  add('in', 25.62, 0.18, { modo: 'boca', nivelExtra: 3 }); // sobresalto
  // AGUANTADA (25.8–27.2): nada de aire
  add('out', AGUANTADA[1], 1.2, { modo: 'boca', temblor: 0.55, nivelExtra: 1 }); // exhalación larga 27.2–28.4
  tramo(28.65, DESGARRO[0], { cortar: true }); // el desgarro la corta
  tramo(DESGARRO[1] + 0.12, 42.8, { cortar: true });
  tramo(43.05, 46.2, { lejos: true }); // cámara apoyada: lejos del micrófono; se levanta en 46.4
  return ev.filter((e) => !(e.t < AGUANTADA[1] && e.t + e.dur > AGUANTADA[0] && e.t !== 25.62));
}
// Con la señal de respiración de luz-y-render (mismo módulo que mueve la cámara: −1 = fin de exhalación,
// +1 = fin de inhalación). Sonido decide la aguantada (25.8–27.2), el sobresalto y la exhalación larga (27.2–28.4),
// la pausa de solo zumbido (12.1–12.9), el corte del desgarro y que se levanta en 46.4.
function planDesdeSenal(resp) {
  const ext = [];
  for (let i = 1; i < resp.length - 1; i++) {
    const a = resp[i - 1], b = resp[i], c = resp[i + 1];
    const esMin = b <= a && b < c;
    const esMax = b >= a && b > c;
    if (!esMin && !esMax) continue;
    const den = a - 2 * b + c;
    const d = den !== 0 ? (0.5 * (a - c)) / den : 0;
    ext.push({ t: (i + d) / FPS, tipo: esMin ? 'min' : 'max' });
  }
  if (ext.length > 1) {
    // lo que ya venía antes del primer cuadro (la cinta empieza a media respiración)
    const medio = ext[1].t - ext[0].t;
    ext.unshift({ t: ext[0].t - medio, tipo: ext[0].tipo === 'min' ? 'max' : 'min' });
  }
  const crudo = [];
  for (let k = 0; k + 1 < ext.length; k++) {
    const a = ext[k], b = ext[k + 1];
    const d = b.t - a.t;
    if (a.tipo === 'min' && b.tipo === 'max') crudo.push({ tipo: 'in', t: a.t + 0.18 * d, fin: b.t });
    if (a.tipo === 'max' && b.tipo === 'min') crudo.push({ tipo: 'out', t: a.t + 0.06 * d, fin: b.t });
  }
  const ventanas = [[-10, 12.1, 0.03], [12.9, CAM.crujido.t, 0.03], [28.5, DESGARRO[0], 0.004], [DESGARRO[1], CAM.mecidas[2].t, 0.05]];
  const ev = [];
  for (const e of crudo) {
    const dur = e.fin - e.t;
    for (const [a, b, fade] of ventanas) {
      if (e.fin <= a + 1e-3 || e.t >= b - 1e-3) continue;
      const t = Math.max(e.t, a);
      if (t > e.t && e.fin - t < 0.6 * dur) continue; // recortada de entrada: no se oye a medias
      const m = miedo(t);
      ev.push({
        tipo: e.tipo, t, dur: t > e.t ? e.fin - t : dur, modo: m >= 0.7 ? 'boca' : 'nariz', lejos: t >= CAM.mecidas[0].t,
        temblor: m >= 0.75 ? 0.15 : 0, nivelExtra: 0, cortarEn: e.fin > b + 1e-3 ? b : null, fadeCorte: fade,
      });
    }
  }
  ev.push({ tipo: 'in', t: CAM.mano.sobresalto.t, dur: AGUANTADA[0] - CAM.mano.sobresalto.t, modo: 'boca', lejos: false, temblor: 0, nivelExtra: 3 });
  ev.push({ tipo: 'out', t: AGUANTADA[1], dur: 1.2, modo: 'boca', lejos: false, temblor: 0.55, nivelExtra: 1 });
  return ev.sort((a, b) => a.t - b.t);
}
function cortar(sig, e) {
  if (!e.cortarEn) return sig;
  const idx = S(e.cortarEn - e.t);
  const f = Math.max(1, S(e.fadeCorte));
  for (const x of [sig.L, sig.R]) for (let i = Math.max(0, idx - f); i < x.length; i++) x[i] *= i >= idx ? 0 : (idx - i) / f;
  return sig;
}
function soplo(r, e) {
  const n = S(e.dur + 0.05);
  const x = ruido(n, r);
  const brillo = e.tipo === 'in' ? 1.35 : 1;
  hp(x, e.modo === 'boca' ? 160 : 260, 0.7);
  if (e.modo === 'nariz') {
    filtrar(x, 'peak', 1150 * brillo, 1.1, 9);
    filtrar(x, 'peak', 2500 * brillo, 1.6, 5);
    lp(x, 4200 * brillo, 0.7);
  } else {
    filtrar(x, 'peak', 650, 1.0, 6);
    filtrar(x, 'peak', 1700 * brillo, 1.2, 6);
    lp(x, 6500, 0.7);
  }
  const a = e.tipo === 'in' ? 0.55 : 0.22;
  const f1 = 6.5 + r() * 2;
  const f2 = 10 + r() * 3;
  const fa = r() * 6.28;
  for (let i = 0; i < n; i++) {
    const u = Math.min(1, i / S(e.dur));
    let env = u < a ? Math.pow(Math.sin(((Math.PI / 2) * u) / a), 2) : Math.pow(Math.cos(((Math.PI / 2) * (u - a)) / (1 - a)), 1.6);
    if (u >= 1) env = 0;
    const t = i / SR;
    if (e.temblor) env *= 1 + e.temblor * (0.55 * Math.sin(2 * Math.PI * f1 * t + fa) + 0.3 * Math.sin(2 * Math.PI * f2 * t));
    x[i] *= Math.max(0, env);
  }
  return x;
}
function capaOperador(curva) {
  const r = azar(46);
  const capa = estereo(N);
  const plan = curva.respiracion ? planDesdeSenal(curva.respiracion) : planRespiracion();
  for (const e of plan) {
    let x = soplo(r, e);
    let sig;
    if (e.lejos) {
      lp(x, 1400, 0.7);
      sig = espacio(x, { seco: 1, humedo: 0.6, sala: SALA, pan: -0.15 });
      normalizar(sig, NIVEL.respiraLejos + (e.tipo === 'in' ? -2 : 0), 'activo', 20);
    } else {
      sig = mono2(x);
      const nivel = NIVEL.respira(miedo(e.t)) + e.nivelExtra + (e.tipo === 'in' && e.modo === 'nariz' ? -2 : 0);
      normalizar(sig, nivel, 'activo', 12);
    }
    colocar(capa, cortar(sig, e), e.t);
  }
  return { capa, plan };
}

// ---------------------------------------------------------------------------------------------------------------
// Capa 4: foley (pasos, ropa, crujido, riel, golpe, manoseo)
// ---------------------------------------------------------------------------------------------------------------
function golpeSeco(y, t0, { f0, f1, tau, amp }) {
  let ph = 0;
  const s0 = S(t0);
  for (let i = 0; s0 + i < y.length && i < tau * SR * 7; i++) {
    const t = i / SR;
    const f = f1 + (f0 - f1) * Math.exp(-t / 0.03);
    ph += (2 * Math.PI * f) / SR;
    y[s0 + i] += amp * Math.min(1, t / 0.001) * Math.exp(-t / tau) * Math.sin(ph);
  }
}
function rafaga(y, t0, r, { tau, amp, lp: fl, bp: fb, q = 0.8 }) {
  const n = Math.min(S(tau * 7), y.length - S(t0));
  if (n <= 0) return;
  const x = ruido(n, r);
  if (fl) lp(x, fl, 0.7);
  if (fb) { bp(x, fb, q); bp(x, fb, q); }
  let m = 0;
  for (const v of x) m = Math.max(m, Math.abs(v));
  const s0 = S(t0);
  for (let i = 0; i < n; i++) y[s0 + i] += (amp / (m || 1)) * Math.min(1, i / S(0.0008)) * Math.exp(-i / SR / tau) * x[i];
}
function paso(r, { rechinido = 0.35 } = {}) {
  const y = new Float32Array(S(0.45));
  const tp = 0.07 + 0.03 * r();
  golpeSeco(y, 0, { f0: 130 + 30 * r(), f1: 65, tau: 0.028, amp: 1 });
  rafaga(y, 0, r, { tau: 0.014, amp: 0.55, lp: 900 });
  rafaga(y, 0.001, r, { tau: 0.007, amp: 0.3, bp: 2300, q: 0.9 });
  golpeSeco(y, tp, { f0: 110, f1: 70, tau: 0.02, amp: 0.4 + 0.15 * r() });
  rafaga(y, tp, r, { tau: 0.03, amp: 0.18, bp: 1500, q: 0.7 });
  if (r() < rechinido) {
    const t0 = tp - 0.02 + 0.03 * r();
    const d = 0.05 + 0.04 * r();
    const f = 1700 + 500 * r();
    const a = 0.08 + 0.06 * r();
    let ph = 0;
    for (let i = 0; i < S(d); i++) {
      const u = i / S(d);
      const fi = f * (1 + 0.25 * u) * (1 + 0.03 * Math.sin(2 * Math.PI * 25 * (i / SR)));
      ph += (2 * Math.PI * fi) / SR;
      const j = S(t0) + i;
      if (j < y.length) y[j] += a * Math.sin(Math.PI * u) * (Math.sin(ph) + 0.35 * Math.sin(2 * ph));
    }
  }
  return y;
}
function ropa(r, dur, densidad = 60) {
  const n = S(dur + 0.08);
  const y = new Float32Array(n);
  const k = Math.round(densidad * dur);
  for (let j = 0; j < k; j++) {
    const t = r() * dur;
    const u = t / dur;
    const env = Math.pow(Math.sin(Math.PI * u), 0.8);
    rafaga(y, t, r, { tau: 0.004 + 0.01 * r(), amp: env * (0.3 + 0.7 * r()), bp: 2500 + 1500 * r(), q: 0.6 });
  }
  hp(y, 700, 0.7);
  return y;
}
function crujido(r, dur, { cerca = false } = {}) {
  const n = S(dur + 0.3);
  const imp = new Float32Array(n);
  let t = 0;
  while (t < dur) {
    const u = t / dur;
    const env = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.1)), 1.3);
    const rate = (cerca ? 35 : 22) + 55 * Math.pow(Math.sin(Math.PI * u), 0.7);
    imp[S(t)] += env * (0.6 + 0.8 * r());
    t += (1 / rate) * (0.7 + 0.6 * r());
  }
  const modos = cerca
    ? [[420, 10, 1], [910, 12, 0.8], [1560, 14, 0.6], [2450, 16, 0.45], [3900, 30, 0.25]]
    : [[380, 9, 1], [820, 11, 0.8], [1450, 13, 0.55], [2300, 15, 0.35]];
  const metal = [[1130, 45, 0.25], [1870, 55, 0.18], [3120, 60, 0.1]];
  const y = new Float32Array(n);
  for (const [f, q, w] of [...modos, ...metal]) {
    const z = bp(Float32Array.from(imp), f * (0.97 + 0.06 * r()), q);
    for (let i = 0; i < n; i++) y[i] += z[i] * w * q * 0.1;
  }
  return y;
}
function golpeCamara(r) {
  const y = new Float32Array(S(0.4));
  golpeSeco(y, 0, { f0: 95, f1: 58, tau: 0.05, amp: 1 });
  rafaga(y, 0, r, { tau: 0.012, amp: 0.6, lp: 1500 });
  rafaga(y, 0.0005, r, { tau: 0.02, amp: 0.22, bp: 1800, q: 6 });
  golpeSeco(y, 0.06, { f0: 80, f1: 60, tau: 0.02, amp: 0.22 });
  lp(y, 1500, 0.7);
  let m = 0;
  for (const v of y) m = Math.max(m, Math.abs(v));
  const k = Math.tanh(1.5);
  for (let i = 0; i < y.length; i++) y[i] = Math.tanh((1.5 * y[i]) / m) / k; // limitador suave: no es susto
  return y;
}
function manoseo(r, dur) {
  const n = S(dur);
  const y = new Float32Array(n);
  const rum = ruido(n, r);
  lp(rum, 250, 0.7); lp(rum, 250, 0.7);
  const bultos = Array.from({ length: 5 }, () => [r() * dur, 0.08 + 0.15 * r(), 0.5 + r()]);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let e = 0;
    for (const [c, w, a] of bultos) e += a * Math.exp(-(((t - c) / w) ** 2));
    y[i] += rum[i] * e * 4;
  }
  const roce = ropa(r, dur, 30);
  for (let i = 0; i < n; i++) y[i] += roce[i] * 0.6;
  for (let k = 0; k < 3; k++) rafaga(y, 0.1 + r() * (dur - 0.2), r, { tau: 0.006, amp: 0.35, bp: 2600, q: 10 });
  for (let i = 0; i < n; i++) y[i] *= Math.min(1, i / S(0.04), (n - i) / S(0.04));
  return y;
}
function capaFoley() {
  const r = azar(77);
  const capa = estereo(N);
  const pasos = CAM.pasos.slice();
  // Pasos del operador (cerca, apenas sala). El tramo rápido 34.85–35.6 pisa más fuerte; 37.5 y 37.9 más suave.
  for (const t of pasos) {
    const x = paso(r);
    const sig = espacio(x, { seco: 1, humedo: 0.12 });
    const extra = t > 34.7 && t < 35.7 ? 2 : t > 37.4 && t < 38 ? -2 : 0;
    normalizar(sig, NIVEL.pasos + extra + (r() - 0.5) * 2, 'pico');
    colocar(capa, sig, t - 0.002);
    // roce de ropa con cada paso
    const rp = mono2(ropa(r, 0.25, 40));
    normalizar(rp, NIVEL.ropa - 5, 'activo', 20);
    colocar(capa, rp, t - 0.05);
  }
  // Rodilla 38.1
  {
    const y = new Float32Array(S(0.3));
    golpeSeco(y, 0, { f0: 100, f1: 70, tau: 0.04, amp: 1 });
    rafaga(y, 0, r, { tau: 0.02, amp: 0.4, lp: 800 });
    const sig = mono2(y);
    normalizar(sig, NIVEL.pasos - 3, 'pico');
    colocar(capa, sig, 38.1);
  }
  // Ropa en los giros (de los cuadros clave de la hoja de cámara)
  const giros = [[2.9, 3.45], [8.3, 8.85], [15.15, 15.6], [21.0, 21.6], [27.6, 28.2], [30.0, 30.45], [34.6, 35.2], [37.3, 38.15]];
  for (const [a, b] of giros) {
    const sig = mono2(ropa(r, b - a, 70));
    normalizar(sig, NIVEL.ropa, 'activo', 20);
    colocar(capa, sig, a);
  }
  // Crujido lejano 25.6 (D3): zona B, a 23.3 m, más eco que señal, apenas a la derecha
  {
    const x = crujido(r, 0.6);
    lp(x, 2000, 0.7); lp(x, 2000, 0.7);
    const sig = espacio(x, { seco: 0.35, humedo: 1.6, sala: SALA_LEJOS, pan: 0.18 });
    normalizar(sig, NIVEL.crujido, 'pico');
    colocar(capa, sig, CAM.crujido.t);
  }
  // Manoseo 42.0–42.8, golpe en el asiento 42.8
  {
    const sig = mono2(manoseo(r, 0.8));
    normalizar(sig, NIVEL.manoseo, 'activo', 20);
    colocar(capa, sig, 42.0);
    const g = mono2(golpeCamara(r));
    normalizar(g, NIVEL.golpe, 'pico');
    colocar(capa, g, CAM.mecidas[0].t);
  }
  // Riel cerca: se sienta (43.0) y se levanta (46.4), en el mismo riel que la cámara
  for (const [t, sentarse] of [[CAM.mecidas[1].t, true], [CAM.mecidas[2].t, false]]) {
    const x = crujido(r, sentarse ? 0.45 : 0.38, { cerca: true });
    if (sentarse) golpeSeco(x, 0.02, { f0: 80, f1: 60, tau: 0.07, amp: 0.25 });
    const sig = espacio(x, { seco: 1, humedo: 0.15, pan: -0.2 });
    normalizar(sig, NIVEL.riel + (sentarse ? 0 : -1), 'pico');
    colocar(capa, sig, t);
    const rp = mono2(ropa(r, 0.5, 50));
    normalizar(rp, NIVEL.ropa - 2, 'activo', 20);
    colocar(capa, rp, t - 0.05, 0.9, 1.1);
  }
  // Pasos que se alejan hacia las ventanillas (a la izquierda), cada uno más bajo, más opaco y con más eco.
  const lejos = [46.62, 47.14, 47.66, 48.16, 48.62];
  lejos.forEach((t, k) => {
    const u = k / (lejos.length - 1);
    const x = paso(r, { rechinido: 0.5 });
    lp(x, 4000 - 2700 * u, 0.7);
    const sig = espacio(x, { seco: 1 - 0.7 * u, humedo: 0.25 + 1.0 * u, sala: SALA, pan: -0.15 - 0.45 * u });
    normalizar(sig, NIVEL.pasos - 1 - 18 * u, 'pico');
    colocar(capa, sig, t);
  });
  // Las colas de sala de los pasos mueren antes de 49.0 (y el zumbido se suelta 49.12–49.2)
  const a = S(48.75);
  const b = S(49.0);
  for (let i = a; i < N; i++) {
    const g = i >= b ? 0 : 0.5 + 0.5 * Math.cos((Math.PI * (i - a)) / (b - a));
    if (i >= S(SILENCIO[0])) break;
    capa.L[i] *= g; capa.R[i] *= g;
  }
  return { capa, pasos: pasos.length + lejos.length };
}

// ---------------------------------------------------------------------------------------------------------------
// Capa 5: cámara (servo del zoom, motor y tics del AF, motor de arrastre al agotarse la pila)
// ---------------------------------------------------------------------------------------------------------------
function servo(r, dur, cierra) {
  const n = S(dur);
  const y = new Float32Array(n);
  const f0 = cierra ? 1150 : 1020;
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const sube = smooth(t / 0.05);
    const baja = smooth((dur - t) / 0.07);
    const f = f0 * (0.7 + 0.3 * sube) * (0.75 + 0.25 * baja) * (1 + 0.004 * Math.sin(2 * Math.PI * 3 * t));
    ph += (2 * Math.PI * f) / SR;
    let v = 0;
    for (let k = 1; k <= 6; k++) v += Math.sin(k * ph) / k;
    const engrane = 1 + 0.3 * Math.sin((2 * Math.PI * f * t) / 18);
    y[i] = v * engrane * sube * baja;
  }
  const z = ruido(n, r);
  bp(z, f0, 3);
  for (let i = 0; i < n; i++) y[i] += z[i] * 0.6 * Math.min(1, i / S(0.05), (n - i) / S(0.07));
  hp(y, 400, 0.7);
  return y;
}
function motorAF(r, dur) {
  const n = S(dur);
  const y = new Float32Array(n);
  let t = 0;
  while (t < dur) {
    rafaga(y, t, r, { tau: 0.0008, amp: 0.6 + 0.4 * r(), bp: 2500, q: 3 });
    t += 1 / (170 + 40 * r());
  }
  for (let i = 0; i < n; i++) y[i] *= Math.min(1, i / S(0.02), (n - i) / S(0.02));
  return y;
}
function tic(r) {
  const y = new Float32Array(S(0.04));
  rafaga(y, 0, r, { tau: 0.0006, amp: 1, bp: 5000, q: 0.8 });
  rafaga(y, 0.0002, r, { tau: 0.004, amp: 0.5, bp: 3400, q: 8 });
  return y;
}
function motorPila(r, dur) {
  const n = S(dur);
  const y = new Float32Array(n);
  let t = 0;
  let inter = 0.03;
  while (t < dur) {
    const u = t / dur;
    rafaga(y, t, r, { tau: 0.005, amp: (1 - 0.5 * u) * (0.7 + 0.3 * r()), bp: 900, q: 4 });
    golpeSeco(y, t, { f0: 220, f1: 180, tau: 0.004, amp: 0.4 * (1 - 0.5 * u) });
    t += inter;
    inter *= 1.1 + 0.18 * r();
  }
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const tt = i / SR;
    const u = tt / dur;
    const f = 420 * Math.pow(150 / 420, u) * (1 + 0.04 * Math.sin(2 * Math.PI * 9 * tt));
    ph += (2 * Math.PI * f) / SR;
    let v = 0;
    for (let k = 1; k <= 8; k++) v += Math.sin(k * ph) / k;
    y[i] += 0.25 * v * (1 - u) * (0.8 + 0.2 * Math.sin(2 * Math.PI * 13 * tt));
  }
  hp(y, 120, 0.7);
  return y;
}
function capaCamara(lineas) {
  const r = azar(9);
  const capa = estereo(N);
  const bajoVoz = (a, b) => lineas.some((l) => a < l.finHabla && b > l.inicioHabla);
  for (const [a, b, fDesde, fHasta] of CAM.servoZoom) {
    const sig = mono2(servo(r, b - a, fHasta < fDesde));
    normalizar(sig, bajoVoz(a, b) ? NIVEL.servoBajoVoz : NIVEL.servo, 'activo', 20);
    colocar(capa, sig, a);
  }
  for (const [a, b] of CAM.caceriasAF) {
    const sig = mono2(motorAF(r, b - a));
    normalizar(sig, NIVEL.motorAF, 'activo', 20);
    colocar(capa, sig, a);
    const tk = mono2(tic(r)); // el motor para: tic
    normalizar(tk, NIVEL.ticAF, 'pico');
    colocar(capa, tk, b);
  }
  const p = mono2(motorPila(r, PILA_FRENO[1] - PILA_FRENO[0]));
  normalizar(p, NIVEL.pila, 'activo', 20);
  colocar(capa, p, PILA_FRENO[0]);
  return { capa, tics: CAM.caceriasAF.map((c) => c[1]) };
}

// ---------------------------------------------------------------------------------------------------------------
// Capa 6: cinta (desgarro de tracking 36.2–36.8)
// ---------------------------------------------------------------------------------------------------------------
function cubica(x, p) {
  const i = Math.floor(p);
  const f = p - i;
  const a = x[i - 1] || 0, b = x[i] || 0, c = x[i + 1] || 0, d = x[i + 2] || 0;
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}
function capaCinta(lugar) {
  const r = azar(362);
  const [t0, t1] = DESGARRO;
  const n = S(t1 - t0);
  const out = estereo(n);
  // audio arrastrado: el propio lugar, leído con velocidad que lloriquea y se rompe
  let pos = S(t0 - 0.05);
  let gate = 1;
  let cambio = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const u = t / (t1 - t0);
    const vel = 0.85 - 0.35 * u + 0.18 * Math.sin(2 * Math.PI * 3.3 * t) + 0.07 * Math.sin(2 * Math.PI * 7.7 * t);
    pos += Math.max(0.2, vel);
    if (i >= cambio) { gate = r() < 0.25 + 0.5 * u ? 0 : 1; cambio = i + S(0.02 + 0.06 * r()); }
    const g = gate * (1 - 0.7 * u);
    out.L[i] = cubica(lugar.L, pos) * g;
    out.R[i] = cubica(lugar.R, pos) * g;
  }
  lp(out.L, 2500, 0.7); lp(out.R, 2500, 0.7);
  // siseo que sube
  const sL = ruido(n, r);
  const sR = ruido(n, r);
  for (const s of [sL, sR]) { hp(s, 1500, 0.7); lp(s, 9000, 0.7); }
  // zumbido de cambio de cabeza a 60 Hz, a ráfagas
  const cab = new Float32Array(n);
  let on = 1;
  let sig = 0;
  for (let i = 0; i < n; i++) {
    if (i >= sig) { on = r() < 0.7 ? 1 : 0.15; sig = i + S(0.03 + 0.08 * r()); }
    const ph = ((i / SR) * 60) % 1;
    cab[i] = (ph < 0.06 ? 1 : -0.064) * on;
  }
  hp(cab, 100, 0.7); lp(cab, 3000, 0.7);
  const rs = rmsSimple(sL);
  const rc = rmsSimple(cab);
  const ra = Math.max(rmsSimple(out.L), 1e-6);
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const sube = 0.35 + 0.65 * smooth(u * 1.4);
    const fl = 1 + 0.3 * Math.sin(2 * Math.PI * 17 * (i / SR));
    out.L[i] = (out.L[i] / ra) * 0.5 + (sL[i] / rs) * sube * fl * 0.7 + (cab[i] / rc) * 0.45;
    out.R[i] = (out.R[i] / ra) * 0.5 + (sR[i] / rs) * sube * fl * 0.7 + (cab[i] / rc) * 0.45;
  }
  normalizar(out, NIVEL.cinta, 'activo', 30);
  const capa = estereo(N);
  colocar(capa, out, t0);
  return capa;
}

// ---------------------------------------------------------------------------------------------------------------
// Bus, frenado de la pila, master
// ---------------------------------------------------------------------------------------------------------------
// Máscara del lugar: cero en el desgarro (cruces de 4 ms), en el silencio y desde la pila agotada.
function mascaraLugar() {
  const m = new Float32Array(N).fill(1);
  const xf = S(0.004);
  const [d0, d1] = [S(DESGARRO[0]), S(DESGARRO[1])];
  for (let i = d0 - xf; i < d1 + xf; i++) {
    if (i < d0) m[i] = Math.min(m[i], (d0 - i) / xf);
    else if (i >= d1) m[i] = Math.min(m[i], (i - d1) / xf);
    else m[i] = 0;
  }
  for (let i = S(SILENCIO[0]); i < S(SILENCIO[1]); i++) m[i] = 0;
  for (let i = S(FIN_PILA); i < N; i++) m[i] = 0;
  return m;
}
function mascaraCinta() {
  const m = new Float32Array(N);
  const xf = S(0.004);
  const [d0, d1] = [S(DESGARRO[0]), S(DESGARRO[1])];
  for (let i = d0 - xf; i < d1 + xf; i++) m[i] = i < d0 ? 1 - (d0 - i) / xf : i >= d1 ? 1 - (i - d1) / xf : 1;
  return m;
}
function frenarPila(bus) {
  // La pila se agota: todo baja de tono hasta −30 centésimas como cinta que se frena; fundido de 8 ms a cero en 54.4.
  const s0 = S(PILA_FRENO[0]);
  const s1 = S(PILA_FRENO[1]);
  const L = bus.L.slice(s0 - 64, s1 + 64);
  const R = bus.R.slice(s0 - 64, s1 + 64);
  const fin = Math.pow(2, -30 / 1200);
  let pos = 64;
  for (let i = s0; i < s1; i++) {
    const u = (i - s0) / (s1 - s0);
    const vel = 1 - (1 - fin) * smooth(u) + 0.003 * u * Math.sin(2 * Math.PI * 4 * ((i - s0) / SR));
    bus.L[i] = cubica(L, pos);
    bus.R[i] = cubica(R, pos);
    pos += vel;
  }
  const f0 = S(FIN_PILA - 0.008);
  for (let i = f0; i < s1; i++) {
    const g = 0.5 + 0.5 * Math.cos((Math.PI * (i - f0)) / (s1 - f0));
    bus.L[i] *= g; bus.R[i] *= g;
  }
  for (let i = s1; i < N; i++) { bus.L[i] = 0; bus.R[i] = 0; }
}
function limitar(bus, techoDb) {
  const techo = db(techoDb);
  const L = S(0.005);
  const HOLD = S(0.02);
  const pL = picoPorMuestra(bus.L, techo * 0.5);
  const pR = picoPorMuestra(bus.R, techo * 0.5);
  const need = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const p = Math.max(pL[i], pR[i]);
    need[i] = p > techo ? techo / p : 1;
  }
  const m = new Float32Array(N);
  const dq = new Int32Array(N + L);
  let head = 0, tail = 0;
  for (let j = 0; j < N + L; j++) {
    if (j < N) {
      while (tail > head && need[dq[tail - 1]] >= need[j]) tail--;
      dq[tail++] = j;
    }
    const i = j - L;
    if (i < 0) continue;
    while (dq[head] < i - L - HOLD) head++;
    m[i] = need[dq[head]];
  }
  // suelta suave (80 ms) sin pasar nunca de lo necesario
  const aS = Math.exp(-1 / (SR * 0.08));
  let g = 1;
  for (let i = 0; i < N; i++) { g = Math.min(m[i], 1 - (1 - g) * aS); m[i] = g; }
  const pre = new Float64Array(N + 1);
  for (let i = 0; i < N; i++) pre[i + 1] = pre[i] + m[i];
  const h = L >> 1;
  let max = 0, cuenta = 0;
  for (let i = 0; i < N; i++) {
    const lo = Math.max(0, i - h);
    const hi = Math.min(N - 1, i + h);
    const k = (pre[hi + 1] - pre[lo]) / (hi - lo + 1);
    const red = -aDb(k);
    if (red > max) max = red;
    if (red > 3) cuenta++;
    bus.L[i] *= k; bus.R[i] *= k;
  }
  return { maxDb: max, masDe3: (100 * cuenta) / N };
}
function ceroDuro(bus) {
  for (const [a, b] of [[SILENCIO[0], SILENCIO[1]], [FIN_PILA, DUR]]) {
    for (let i = S(a); i < Math.min(N, S(b)); i++) { bus.L[i] = 0; bus.R[i] = 0; }
  }
}
function contarNoCero(file, [a, b]) {
  const buf = fs.readFileSync(file);
  let o = 12;
  while (buf.toString('ascii', o, o + 4) !== 'data') o += 8 + buf.readUInt32LE(o + 4);
  const d = o + 8;
  const n = buf.readUInt32LE(o + 4) / 4;
  let c = 0;
  for (let i = S(a); i < Math.min(n, S(b)); i++) if (buf.readInt16LE(d + i * 4) !== 0 || buf.readInt16LE(d + i * 4 + 2) !== 0) c++;
  return { muestras: S(b) - S(a), noCero: c, totalArchivo: n };
}
function medirFfmpeg(file) {
  const r = spawnSync(`npx remotion ffmpeg -hide_banner -nostats -i "${file}" -af loudnorm=print_format=json -f null -`, { shell: true, encoding: 'utf8', cwd: RAIZ });
  const e = r.stderr || '';
  const a = e.lastIndexOf('{');
  const b = e.lastIndexOf('}');
  if (a < 0) throw new Error(`ffmpeg no midió:\n${e.slice(-800)}`);
  const j = JSON.parse(e.slice(a, b + 1));
  return { lufs: Number(j.input_i), dbtp: Number(j.input_tp), lra: Number(j.input_lra) };
}

// ---------------------------------------------------------------------------------------------------------------
// Principal
// ---------------------------------------------------------------------------------------------------------------
function main() {
  const t0 = Date.now();
  fs.mkdirSync(DIR_CAPAS, { recursive: true });
  let curva = cargarCurvaLuz();
  const provisional = !curva;
  if (!curva) curva = curvaProvisional();
  console.log(`Curva de luz: ${curva.origen}${curva.clave ? ` (clave "${curva.clave}")` : ''}, ${curva.valores.length} valores, ${curva.parpadeos.length} parpadeos, apagones ${JSON.stringify(curva.apagones)}`);
  if (provisional) console.warn('AVISO: no existe public/audio/liminal/turno-siguiente/curva-luz.json; zumbido con curva PROVISIONAL.');
  if (curva.valores.length !== Math.round(DUR * FPS)) console.warn(`AVISO: la curva trae ${curva.valores.length} valores (esperaba ${Math.round(DUR * FPS)}).`);

  const mega = capaMegafonia();
  console.log('Megafonía:', mega.lineas.map((l) => `${l.id} ${l.inicioHabla.toFixed(2)}–${l.finHabla.toFixed(2)}${l.desafinada ? ' (−1 st)' : ''}`).join(' · '));
  const zum = capaZumbido(curva);
  const ope = capaOperador(curva);
  const fol = capaFoley();
  const cam = capaCamara(mega.lineas);
  const capas = { zumbido: zum.capa, megafonia: mega.capa, operador: ope.capa, foley: fol.capa, camara: cam.capa };

  const lugar = estereo(N);
  for (const c of Object.values(capas)) for (let i = 0; i < N; i++) { lugar.L[i] += c.L[i]; lugar.R[i] += c.R[i]; }
  const cinta = capaCinta(lugar);
  capas.cinta = cinta;
  const mL = mascaraLugar();
  const mC = mascaraCinta();
  for (const [k, c] of Object.entries(capas)) {
    const m = k === 'cinta' ? mC : mL;
    for (let i = 0; i < N; i++) { c.L[i] *= m[i]; c.R[i] *= m[i]; }
  }
  // El motor de la pila suena aunque el lugar se frene: va después del frenado. Se separa de la capa de cámara.
  const motor = estereo(N);
  for (let i = S(PILA_FRENO[0]); i < S(PILA_FRENO[1]) + S(0.1) && i < N; i++) { motor.L[i] = cam.capa.L[i]; motor.R[i] = cam.capa.R[i]; }
  const bus = estereo(N);
  for (const c of Object.values(capas)) for (let i = 0; i < N; i++) { bus.L[i] += c.L[i]; bus.R[i] += c.R[i]; }
  for (let i = 0; i < N; i++) { bus.L[i] -= motor.L[i]; bus.R[i] -= motor.R[i]; }
  frenarPila(bus);
  for (let i = 0; i < S(FIN_PILA); i++) { bus.L[i] += motor.L[i]; bus.R[i] += motor.R[i]; }
  frenarFundido(bus);
  ceroDuro(bus);
  // la cinta ya venía grabando: sin fundido de entrada, solo 2 ms para que la primera muestra no truene
  for (let i = 0; i < S(0.002); i++) { const g = i / S(0.002); bus.L[i] *= g; bus.R[i] *= g; }

  // Master: ganancia fija para −14 LUFS + limitador de pico real; se repite con la medición de ffmpeg.
  const antes = lufsIntegrado(bus);
  let ganancia = LUFS_OBJETIVO - antes;
  const salida = path.join(DIR_AUDIO, 'mezcla.wav');
  let lim, propio, ff = null, tpPropio;
  for (let pasada = 0; pasada < 4; pasada++) {
    const m = { L: Float32Array.from(bus.L), R: Float32Array.from(bus.R) };
    escalar(m, db(ganancia));
    lim = limitar(m, TECHO_DBTP);
    ceroDuro(m);
    propio = lufsIntegrado(m);
    tpPropio = picoReal(m);
    escribirWav(salida, m);
    ff = SIN_FFMPEG ? null : medirFfmpeg(salida);
    const leido = ff ? ff.lufs : propio;
    console.log(`Pasada ${pasada + 1}: ganancia ${ganancia.toFixed(2)} dB, limitador hasta ${lim.maxDb.toFixed(1)} dB (>3 dB el ${lim.masDe3.toFixed(2)} %), propio ${propio.toFixed(2)} LUFS / ${tpPropio.toFixed(2)} dBTP${ff ? `, ffmpeg ${ff.lufs.toFixed(2)} LUFS / ${ff.dbtp.toFixed(2)} dBTP` : ''}`);
    if (Math.abs(leido - LUFS_OBJETIVO) <= 0.05 && (!ff || ff.dbtp <= -1.0)) break;
    ganancia += LUFS_OBJETIVO - leido;
  }
  // Capas (sin limitador ni frenado): misma ganancia del master, en float para que no recorten.
  for (const [k, c] of Object.entries(capas)) {
    escalar(c, db(ganancia));
    ceroDuro(c);
    escribirWav(path.join(DIR_CAPAS, `${k}.wav`), c, { flotante: true });
  }
  const ceros = { silencio: contarNoCero(salida, SILENCIO), pila: contarNoCero(salida, [FIN_PILA, DUR]) };
  const medidas = {
    generado: new Date().toISOString(),
    archivo: 'mezcla.wav',
    formato: { sr: SR, canales: 2, bits: 16, muestras: ceros.silencio.totalArchivo, segundos: ceros.silencio.totalArchivo / SR },
    propio: { lufs: +propio.toFixed(2), dbtp: +tpPropio.toFixed(2) },
    ffmpeg: ff,
    limitador: { maxDb: +lim.maxDb.toFixed(2), porcentajeMasDe3dB: +lim.masDe3.toFixed(3), techoDbtp: TECHO_DBTP },
    gananciaMaster: +ganancia.toFixed(2),
    ceros: { '49.2-51.0': ceros.silencio, '54.4-55.0': ceros.pila },
    curvaLuz: { origen: curva.origen, provisional, clave: curva.clave, valores: curva.valores.length, parpadeos: curva.parpadeos.map((p) => +p.t.toFixed(3)), apagones: curva.apagones },
    megafonia: mega.lineas,
    campanas: mega.campanas,
    respiracion: ope.plan.map((e) => ({ tipo: e.tipo, t: +e.t.toFixed(3), dur: +e.dur.toFixed(3), modo: e.modo, lejos: e.lejos })),
    pasos: fol.pasos,
    ticsAF: cam.tics,
    chisporroteos: zum.chisporroteos,
  };
  fs.writeFileSync(path.join(DIR_AUDIO, 'mezcla-medidas.json'), JSON.stringify(medidas, null, 2));
  console.log(`Ceros: 49.2–51.0 ${ceros.silencio.noCero} muestras no cero de ${ceros.silencio.muestras}; 54.4–55.0 ${ceros.pila.noCero} de ${ceros.pila.muestras}`);
  console.log(`Listo en ${((Date.now() - t0) / 1000).toFixed(1)} s → ${path.relative(RAIZ, salida)} (${(ceros.silencio.totalArchivo / SR).toFixed(3)} s)`);
  if (provisional) console.warn('AVISO: mezcla hecha con curva de luz PROVISIONAL. Vuelve a correr cuando exista curva-luz.json.');
}
// Re-aplica el fundido de 8 ms después de sumar el motor de la pila (el motor también se corta en 54.4).
function frenarFundido(bus) {
  const f0 = S(FIN_PILA - 0.008);
  const s1 = S(FIN_PILA);
  for (let i = f0; i < s1; i++) {
    const g = 0.5 + 0.5 * Math.cos((Math.PI * (i - f0)) / (s1 - f0));
    bus.L[i] *= g; bus.R[i] *= g;
  }
}

main();
