// Sonido de "Nivel −4" (prueba), 88.5 s (Nadia Ruiz, sonido). Todo en Node, sin dependencias. Base: sonido-cliente-detras.cjs.
//
// Genera en public/audio/liminal/nivel-menos-4/:
//   palabras.json        tiempos por palabra del narrador, en segundos del video (formato de cliente-detras)
//   mezcla.wav           88.5 s, 48 kHz estéreo, PCM 16 bit, −14 LUFS, pico real ≤ −1 dBTP
//   mezcla-medidas.json  Rate por frase, choques, ceros, LUFS y pico
// La voz (Mem con Qwen) ya está en voz-cruda-qwen/ (herramientas/qwen3tts/narrar_cinta_qwen.py a partir de voz-nivel.json).
//
// Línea de tiempo: guion.md de canales/liminal/cintas/nivel-menos-4. El adelanto (0–3) es el mismo momento que 73.3–76.3:
// se arma toda la historia y luego se copia ese tramo del lugar a 0–3 (llaves a 2.3 = llaves a 75.6; N0 = N27, misma toma).
// Sin música. Uso: npm run sonido:nivel-menos-4   (--sin-ffmpeg para saltar la medición con ffmpeg)
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const DIR_AUDIO = path.join(RAIZ, 'public', 'audio', 'liminal', 'nivel-menos-4');
const CRUDA = path.join(DIR_AUDIO, 'voz-cruda-qwen');
const SIN_FFMPEG = process.argv.includes('--sin-ffmpeg');

// Biblioteca: la versión narrada sin su main() (clac, rebobinado, habla, karaoke) y, a través de ella, la base de 90 s.
const FN = path.join(__dirname, 'sonido-turno-siguiente-narrado.cjs');
const fuenteN = fs.readFileSync(FN, 'utf8');
if (!/\nmain\(\);\s*$/.test(fuenteN)) throw new Error('sonido-turno-siguiente-narrado.cjs cambió: ya no termina en "main();"');
const NL = new Function('require', '__dirname', '__filename', 'process',
  `${fuenteN.replace(/\nmain\(\);\s*$/, '\n')}\nreturn { P, clac, rebobinado, habla, karaoke, REW };`,
)(require, __dirname, FN, process);
const P = NL.P;

const DUR = 88.5;
const PARAMS = { ...P.PARAMS, DUR, SILENCIO: [1e6, 1e6], FIN_PILA: 87.0, DESGARRO: [1e6, 1e6], DESAFINA_DESDE: 1e6, PILA_FRENO: [1e6, 1e6] };
const B = new Function(...Object.keys(PARAMS), `${P.codigo}
return { SR, FPS, N, S, db, aDb, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, filtrar, lp, hp, bp, espacio,
  SALA, SALA_LEJOS, rmsActivo, rmsPico, normalizar, lufsIntegrado, picoReal, leerWavMono, escribirWav, remuestrear,
  capaZumbido, soplo, paso, ropa, golpeSeco, rafaga, limitar, contarNoCero, medirFfmpeg, expediente };`)(...Object.values(PARAMS));
const { SR, FPS, S, db, azar, ruido, estereo, mono2, colocar, escalar, lp, hp, bp, espacio, SALA_LEJOS, normalizar, rmsActivo, lineal } = B;
const NV = B.N;
if (NV !== Math.round(DUR * SR)) throw new Error('la biblioteca no quedó en 88.5 s');
const VOZ_REF = P.VOZ_REF;

// ---------------------------------------------------------------------------------------------------------------
// Línea de tiempo
// ---------------------------------------------------------------------------------------------------------------
const ADELANTO = { fin: 3.0, historia: 73.3 };
const REW_T = 3.0; // rebobinado 3.0–4.0
const DESGARROS = [[38.6, 39.0], [48.0, 48.4], [58.2, 58.6]];
const BOLETO = 11.55, BIP = 12.2;
const LLAVES = [2.3, 75.6];
const LLAVE_PUERTA = { topa: 43.2, raspa: 43.6, retira: 44.3 };
const GOTA = 52.7;
const LUZ_COCHE = 66.0;
const APAGONES = [76.4, 76.8, 77.2, 77.6];
const SILENCIO = [77.8, 78.4];
const ARRANQUE = 78.4, MOTOR = 79.2, VELOCIDAD = 86.9;
const CLAC_FIN = 87.2, CERO_FIN = 87.4;
const PARPADEOS = [8.4, 37.1, 50.2, 54.3, 60.6, 64.9, 70.9]; // tiempos.ts
const PASOS = [[4.4, 10.9, 0.56], [33.0, 38.3, 0.55], [39.6, 42.2, 0.56], [49.0, 50.6, 0.58]];
const NIVEL = { // dB relativos a VOZ_REF; el narrador va a +2
  narrador: 2, vent: -17, pasos: -15, boleto: -17, bip: -16, letrero: -19, desgarro: -10, llave: -14, gota: -15,
  clicLuz: -15, llaves: -17, balastro: -12, marcha: -8, motor: -16, velocidad: -9, clacFinal: -8,
};
const TOPE_VOZ = 3.2; // pico de la voz sobre su RMS activo (veces) antes del limitador

// ---------------------------------------------------------------------------------------------------------------
// Narrador (voz-nivel.json); tope = inicio + hueco
// ---------------------------------------------------------------------------------------------------------------
const leerJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const VN = leerJson(path.join(DIR_AUDIO, 'voz-nivel.json'));
const NARR = VN.lineas.map((l) => {
  let hueco = l.hueco;
  if (l.id === 'n24') hueco = Math.min(hueco, 65.55 - l.inicio); // el guion calla 65.6–68.9
  return { id: l.id, guion: l.id.toUpperCase(), inicio: l.inicio, texto: l.texto, karaoke: [l.texto], termina: +(l.inicio + hueco).toFixed(2), hueco };
});
const GRUPOS = [['n0', 'n27']]; // adelanto y N27: la misma toma
const PROHIBIDO = [
  { que: 'rebobinado', a: REW_T, b: REW_T + 1 },
  ...DESGARROS.map(([a, b]) => ({ que: `desgarro ${a}`, a, b })),
  { que: 'calla 65.6–68.9', a: 65.6, b: 68.9 },
  { que: 'lámparas/silencio/marcha 76.4–80.5', a: 76.4, b: 80.5 },
  { que: 'velocidad/clac final', a: VELOCIDAD, b: DUR },
];

function asegurarVoz() {
  const fMed = path.join(CRUDA, 'medidas.json');
  if (!fs.existsSync(fMed)) throw new Error('falta voz-cruda-qwen/medidas.json');
  const m = leerJson(fMed);
  const faltan = NARR.filter((l) => ![0, 1, 2].every((r) => m.medidas.some((x) => x.id === l.id && x.rate === r && x.texto === l.texto)));
  if (faltan.length) throw new Error(`voz-cruda-qwen no tiene: ${faltan.map((l) => l.guion).join(', ')}`);
  return m;
}
function toma(MED, id, rate) {
  const m = MED.medidas.find((x) => x.id === id && x.rate === rate);
  const { x, sr } = B.leerWavMono(path.join(CRUDA, m.archivo));
  const h = NL.habla(x, sr);
  const u = db(-40);
  const fr = Math.round(sr * 0.005);
  const activo = (s) => { let mx = 0; for (let i = s; i < s + fr && i < x.length; i++) mx = Math.max(mx, Math.abs(x[i])); return mx >= u; };
  const ini = m.palabras.map((p) => p.t);
  const palabras = m.palabras.map((p, k) => {
    const a = ini[k];
    const b = k + 1 < ini.length ? ini[k + 1] : h.fin + 0.001;
    let fin = null;
    for (let s = Math.floor(b * sr) - fr; s >= Math.floor(a * sr); s -= fr) if (activo(s)) { fin = Math.min(b, (s + fr) / sr); break; }
    return { dice: p.texto, inicio: a, fin: fin ?? b };
  });
  palabras[palabras.length - 1].fin = Math.min(palabras[palabras.length - 1].fin, h.fin);
  return { id, rate, src: x, sr, inicio: h.inicio, fin: h.fin, voz: h.fin - h.inicio, corte: null, palabras, tiempos: m.tiempos };
}
function elegirRates(MED) {
  const grupoDe = (id) => GRUPOS.find((g) => g.includes(id)) || [id];
  const hechos = new Map();
  for (const l of NARR) {
    if (hechos.has(l.id)) continue;
    const g = grupoDe(l.id).map((id) => NARR.find((x) => x.id === id));
    const tomas = [0, 1, 2].map((r) => g.map((x) => toma(MED, x.id, r)));
    let k = tomas.findIndex((ts) => ts.every((t, j) => t.voz <= g[j].hueco));
    const cabe = k >= 0;
    if (!cabe) k = 2;
    g.forEach((x, j) => hechos.set(x.id, { linea: x, toma: tomas[k][j], cabe: tomas[k][j].voz <= x.hueco, motivo: `Rate ${k}${g.length > 1 ? ' (misma toma)' : ''}${cabe ? '' : ' — NO CABE'}` }));
  }
  // N27 usa la misma grabación que N0 (el adelanto y 73.3–76.3 son el mismo momento)
  const h0 = hechos.get('n0'), h27 = hechos.get('n27');
  hechos.set('n27', { ...h27, toma: h0.toma, cabe: h0.toma.voz <= h27.linea.hueco, motivo: h27.motivo + ' (grabación de N0)' });
  return NARR.map((l) => hechos.get(l.id));
}
function capaNarrador(elegidas) {
  const capa = estereo(NV);
  const frases = [];
  for (const h of elegidas) {
    const t = h.toma;
    const sig = B.expediente(B.remuestrear(t.src, t.sr, SR));
    escalar(sig, (VOZ_REF * db(NIVEL.narrador)) / rmsActivo(sig, 30));
    // picos de la voz: compresión suave para que el limitador trabaje poco
    const tope = VOZ_REF * db(NIVEL.narrador) * TOPE_VOZ;
    for (const x of [sig.L, sig.R]) for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > tope * 0.6) x[i] = Math.sign(x[i]) * (tope * 0.6 + tope * 0.4 * Math.tanh((a - tope * 0.6) / (tope * 0.4))); }
    const a = S(Math.max(0, t.inicio - 0.012));
    const b = Math.min(sig.L.length, S(t.fin + 0.06));
    const f = S(0.006);
    for (const x of [sig.L, sig.R]) for (let i = 0; i < x.length; i++) {
      if (i < a || i >= b) x[i] = 0;
      else if (i < a + f) x[i] *= 0.5 - 0.5 * Math.cos((Math.PI * (i - a)) / f);
      else if (i >= b - f) x[i] *= 0.5 - 0.5 * Math.cos((Math.PI * (b - i)) / f);
    }
    const t0 = h.linea.inicio - t.inicio;
    colocar(capa, sig, t0);
    let pal;
    try { pal = NL.karaoke(h); } catch (e) {
      console.warn(`  ${h.linea.guion}: karaoke por lo que dice la voz (${e.message})`);
      pal = t.palabras.map((p) => ({ texto: p.dice, renglon: 0, dice: p.dice, a: p.inicio, b: p.fin }));
    }
    pal = pal.map((p) => ({ ...p, a: t0 + p.a, b: t0 + p.b }));
    frases.push({ h, t0, inicioHabla: h.linea.inicio, finHabla: h.linea.inicio + t.voz, compuerta: [t0 + a / SR, t0 + b / SR], palabras: pal });
  }
  return { capa, frases };
}

// ---------------------------------------------------------------------------------------------------------------
// Lugar: zumbido (curva por tramos de tiempos.ts), ventilación con eco
// ---------------------------------------------------------------------------------------------------------------
// Lámparas (0–1): −1…−3 completas (−3 más bajas), −4 solo 4 lámparas y casi a oscuras; baja a 66.0; se apagan 76.4–77.6.
function curvaLuz() {
  const tabla = [[0, 0.35], [3.0, 0.35], [4.0, 1], [47.9, 1], [48.4, 0.6], [58.2, 0.6], [58.6, 0.55], [65.9, 0.55], [66.0, 0.35], [76.35, 0.35],
    [76.45, 0.26], [76.8, 0.26], [76.85, 0.17], [77.2, 0.17], [77.25, 0.08], [77.6, 0.08], [77.65, 0], [87.5, 0], [88.5, 0]];
  const nC = Math.ceil(DUR * FPS);
  const valores = Array.from({ length: nC }, (_, k) => lineal(tabla, k / FPS));
  const parpadeos = PARPADEOS.map((t) => ({ t, fin: t + 0.1, distancia: 12 }));
  return { valores, parpadeos, apagones: [], lref: 1, escala: 1, origen: 'tiempos.ts (curva propia por tramos)' };
}
function capaVentilacion() {
  const r = azar(404);
  const x = new Float32Array(NV);
  const aire = ruido(NV, r); lp(aire, 380, 0.7); hp(aire, 55, 0.7);
  const soplo = ruido(NV, r); bp(soplo, 850, 0.6);
  let ph = 0;
  for (let i = 0; i < NV; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (47 + 1.2 * Math.sin(2 * Math.PI * 0.05 * t))) / SR;
    const giro = 1 + 0.35 * Math.sin(2 * Math.PI * 0.16 * t) + 0.15 * Math.sin(2 * Math.PI * 17.1 * t) * Math.sin(2 * Math.PI * 0.07 * t);
    x[i] = 0.9 * aire[i] * giro + 0.35 * soplo[i] * (1 + 0.6 * Math.sin(2 * Math.PI * 0.11 * t + 1)) + 0.3 * Math.sin(ph);
  }
  const sig = espacio(x, { seco: 0.5, humedo: 0.7, sala: SALA_LEJOS, pan: -0.1 });
  normalizar(sig, NIVEL.vent, 'activo', 20);
  const g = [[0, 0], [65.9, 0], [66.0, -6], [69, -6], [70, -2.5], [76.3, -2.5], [77.4, -8], [88.5, -6]];
  for (let i = 0; i < NV; i++) { const k = db(lineal(g, i / SR)); sig.L[i] *= k; sig.R[i] *= k; }
  return sig;
}

// ---------------------------------------------------------------------------------------------------------------
// Foley
// ---------------------------------------------------------------------------------------------------------------
function boletoEntra(r) { // ranura: roce de papel contra los rodillos, tope al fondo
  const n = S(0.7);
  const y = new Float32Array(n);
  const x = ruido(n, r); bp(x, 1900, 0.8); bp(x, 3200, 0.7);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.04) * (t < 0.5 ? 1 : Math.exp(-(t - 0.5) / 0.03)) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 38 * t));
    ph += (2 * Math.PI * (150 + 90 * Math.min(1, t / 0.4))) / SR; // motorcito
    y[i] = env * (0.9 * x[i] + 0.25 * Math.sin(ph) + 0.1 * Math.sin(3 * ph));
  }
  B.golpeSeco(y, 0.52, { f0: 200, f1: 120, tau: 0.012, amp: 0.5 });
  B.rafaga(y, 0.52, r, { tau: 0.006, amp: 0.4, bp: 2600, q: 1 });
  return espacio(y, { seco: 1, humedo: 0.18, pan: 0.05 });
}
function bip() { // dos pulsos cortos de bocina de cajero
  const y = new Float32Array(S(0.4));
  for (const [t0, d] of [[0, 0.09], [0.14, 0.09]]) for (let i = 0; i < S(d); i++) {
    const t = i / SR; const e = Math.min(1, t / 0.003) * Math.min(1, (d - t) / 0.006);
    y[S(t0) + i] += e * (Math.sign(Math.sin(2 * Math.PI * 2600 * t)) * 0.35 + Math.sin(2 * Math.PI * 2600 * t) * 0.65);
  }
  lp(y, 5200, 0.7); hp(y, 700, 0.7);
  return espacio(y, { seco: 1, humedo: 0.12, pan: 0.1 });
}
function letrero(dur) { // balastro y tubo del letrero verde
  const n = S(dur);
  const x = new Float32Array(n);
  const r = azar(77);
  const hu = ruido(n, r); hp(hu, 3000, 0.7); lp(hu, 7000, 0.7);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * 100) / SR;
    x[i] = Math.tanh(4 * Math.sin(ph) + 0.4 * Math.sin(3 * ph)) * 0.7 + 0.12 * hu[i] * (1 + 0.5 * Math.sin(2 * Math.PI * 3.1 * t));
  }
  lp(x, 3200, 0.7); hp(x, 80, 0.7);
  return espacio(x, { seco: 1, humedo: 0.2, pan: 0.15 });
}
function desgarro(r, dur) { // tracking: bandas de ruido que saltan por líneas + zumbido de 60 Hz
  const n = S(dur);
  const x = ruido(n, r); hp(x, 250, 0.7); lp(x, 6500, 0.7);
  const y = new Float32Array(n);
  let i = 0;
  while (i < n) {
    const len = S(0.006 + 0.02 * r());
    const g = r() < 0.3 ? 0.1 : 0.4 + 0.6 * r();
    for (let k = 0; k < len && i + k < n; k++) y[i + k] = x[i + k] * g;
    i += len;
  }
  for (let k = 0; k < n; k++) {
    const t = k / SR;
    const env = Math.min(1, t / 0.01) * Math.min(1, (dur - t) / 0.03);
    y[k] = env * (y[k] + 0.3 * Math.sin(2 * Math.PI * 60 * t) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 9 * t)));
  }
  return mono2(y);
}
function tick(r, f = 2400, amp = 1) { // metal contra metal
  const y = new Float32Array(S(0.25));
  B.golpeSeco(y, 0, { f0: f, f1: f * 0.9, tau: 0.01, amp: 0.4 * amp });
  B.golpeSeco(y, 0, { f0: f * 1.7, f1: f * 1.6, tau: 0.006, amp: 0.25 * amp });
  B.rafaga(y, 0, r, { tau: 0.004, amp: 0.6 * amp, bp: 4200, q: 1 });
  return espacio(y, { seco: 1, humedo: 0.12, pan: 0.05 });
}
function raspa(r) { // llave que no entra: stick-slip
  const n = S(0.55);
  const x = ruido(n, r); bp(x, 2900, 1.4); bp(x, 4300, 1.0);
  const y = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.02) * Math.exp(-t / 0.28);
    const sl = Math.max(0, Math.sin(2 * Math.PI * (70 + 30 * Math.sin(2 * Math.PI * 4 * t)) * t)) ** 1.5;
    y[i] = env * (0.3 + 0.9 * sl) * x[i];
  }
  return espacio(y, { seco: 1, humedo: 0.12, pan: 0.05 });
}
function gota(r) {
  const y = new Float32Array(S(0.3));
  let ph = 0;
  for (let i = 0; i < y.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (1500 + 700 * Math.exp(-t / 0.015))) / SR;
    y[i] = Math.min(1, t / 0.0008) * Math.exp(-t / 0.035) * Math.sin(ph);
  }
  B.rafaga(y, 0, r, { tau: 0.003, amp: 0.15, bp: 3000, q: 1 });
  return espacio(y, { seco: 0.6, humedo: 0.9, sala: SALA_LEJOS, pan: -0.15 });
}
function clicLuz(r) { // interruptor de la luz de adentro
  const y = new Float32Array(S(0.2));
  B.rafaga(y, 0, r, { tau: 0.0018, amp: 1, bp: 2600, q: 0.9 });
  B.golpeSeco(y, 0, { f0: 700, f1: 420, tau: 0.007, amp: 0.45 });
  B.rafaga(y, 0.014, r, { tau: 0.0012, amp: 0.4, bp: 3600, q: 1 });
  return espacio(y, { seco: 1, humedo: 0.15, sala: SALA_LEJOS, pan: 0.25 });
}
function llaves(r) { // llavero: choques metálicos que se espacian
  const n = S(1.5);
  const y = new Float32Array(n);
  let t = 0;
  let iv = 0.03;
  let a = 1;
  while (t < 1.05) {
    const fs0 = [2800 + 1400 * r(), 4600 + 1800 * r(), 6900 + 1500 * r()];
    for (let k = 0; k < 3; k++) {
      const w = (2 * Math.PI * fs0[k]) / SR;
      const tau = [0.09, 0.05, 0.03][k];
      for (let i = 0; S(t) + i < n && i < S(tau * 6); i++) y[S(t) + i] += a * (k ? 0.5 : 1) * Math.exp(-i / SR / tau) * Math.sin(w * i + k);
    }
    B.rafaga(y, t, r, { tau: 0.002, amp: a * 0.6, bp: 5000, q: 0.8 });
    t += iv; iv *= 1.12 + 0.1 * r(); iv += 0.015 * r(); a *= 0.9 * (0.7 + 0.5 * r());
  }
  hp(y, 1500, 0.7);
  return espacio(y, { seco: 1, humedo: 0.18, pan: -0.1 });
}
function balastro(r) { // lámpara que se apaga: descarga, golpe seco y siseo que cae
  const n = S(0.45);
  const y = new Float32Array(n);
  B.golpeSeco(y, 0, { f0: 110, f1: 55, tau: 0.06, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.03, amp: 0.7, lp: 700 });
  B.rafaga(y, 0.002, r, { tau: 0.004, amp: 0.7, bp: 4500, q: 1 });
  for (const d of [0.015, 0.04, 0.075]) B.rafaga(y, d, r, { tau: 0.002, amp: 0.3, bp: 3500, q: 1.1 });
  const z = ruido(S(0.3), r); hp(z, 3500, 0.7);
  for (let i = 0; i < z.length; i++) y[S(0.02) + i] += 0.12 * Math.exp(-i / SR / 0.07) * z[i];
  return espacio(y, { seco: 1, humedo: 0.3, sala: SALA_LEJOS, pan: (r() - 0.5) * 0.4 });
}
// Motor: pulsos de encendido (freq(t) en Hz), cigüeñal desigual, admisión y escape.
function motor(dur, freq, r) {
  const n = S(dur);
  const y = new Float32Array(n);
  const aire = ruido(n, r); lp(aire, 500, 0.7);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * freq(t)) / SR;
    const j = 1 + 0.06 * Math.sin(ph * 0.5) + 0.03 * Math.sin(2 * Math.PI * 3.3 * t);
    let v = 0;
    for (let k = 1; k <= 9; k++) v += Math.pow(k, -1.25) * Math.sin(k * ph + 0.9 * k * Math.sin(ph * 0.5)) * (k % 2 ? 1 : 0.8);
    y[i] = v * j + 0.25 * aire[i] * (1 + Math.sin(ph));
  }
  lp(y, 900, 0.7); hp(y, 28, 0.7);
  return y;
}
function marcha(r) { // 0.8 s: motor de arranque con el motor tomando
  const y = motor(0.8, (t) => 6 + 9 * Math.min(1, t / 0.7) ** 2, r);
  const n = y.length;
  const m = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (210 + 60 * Math.min(1, t / 0.6))) / SR;
    const pulso = 0.55 + 0.45 * Math.sin(2 * Math.PI * (7 + 7 * Math.min(1, t / 0.7)) * t);
    m[i] = pulso * (Math.tanh(2 * Math.sin(ph)) * 0.6 + 0.3 * Math.sin(2 * ph));
  }
  lp(m, 2200, 0.7);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = (y[i] * 0.9 + m[i] * 0.5) * Math.min(1, i / S(0.03)) * Math.min(1, (n - i) / S(0.02));
  return espacio(out, { seco: 0.8, humedo: 0.4, sala: SALA_LEJOS, pan: 0.05 });
}
function motorRalenti(r) { // 79.2–88.5: prende con un golpe de gas y se asienta; a 86.9 mete velocidad
  const dur = DUR - MOTOR + 0.3;
  const tv = VELOCIDAD - MOTOR;
  const y = motor(dur, (t) => {
    const base = 27 + 14 * Math.exp(-t / 0.35);
    if (t < tv) return base;
    const u = Math.min(1, (t - tv) / 0.35);
    return base + 36 * u * u;
  }, r);
  for (let i = 0; i < y.length; i++) {
    const t = i / SR;
    y[i] *= 1 + 1.4 * Math.exp(-t / 0.3) + (t > tv ? 3.5 * Math.min(1, (t - tv) / 0.3) ** 2 : 0);
  }
  return espacio(y, { seco: 0.75, humedo: 0.5, sala: SALA_LEJOS, pan: 0.0 });
}
function velocidadClunk(r) { // meter la velocidad: golpe de la palanca
  const y = new Float32Array(S(0.4));
  B.golpeSeco(y, 0, { f0: 120, f1: 70, tau: 0.03, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.012, amp: 0.5, lp: 900 });
  B.rafaga(y, 0.0, r, { tau: 0.004, amp: 0.3, bp: 2200, q: 1 });
  return espacio(y, { seco: 1, humedo: 0.2, sala: SALA_LEJOS, pan: 0 });
}

// ---------------------------------------------------------------------------------------------------------------
// Principal
// ---------------------------------------------------------------------------------------------------------------
function cero(bus, a, b) { for (let i = Math.max(0, S(a)); i < Math.min(bus.L.length, S(b)); i++) { bus.L[i] = 0; bus.R[i] = 0; } }
function sumar(dst, src, g = 1) { for (let i = 0; i < NV; i++) { dst.L[i] += src.L[i] * g; dst.R[i] += src.R[i] * g; } }
function silenciar(bus, tramos, f = 0.01) {
  for (const [a, b] of tramos) {
    const fa = S(f);
    for (let i = Math.max(0, S(a) - fa); i < Math.min(NV, S(b) + fa); i++) {
      let g = 0;
      if (i < S(a)) g = 0.5 + 0.5 * Math.cos((Math.PI * (i - (S(a) - fa))) / fa);
      else if (i >= S(b)) g = 0.5 - 0.5 * Math.cos((Math.PI * (i - S(b))) / fa);
      bus.L[i] *= g; bus.R[i] *= g;
    }
  }
}
function ganancia(bus, tabla) { for (let i = 0; i < NV; i++) { const k = db(lineal(tabla, i / SR)); bus.L[i] *= k; bus.R[i] *= k; } }

function main() {
  const t0 = Date.now();
  const MED = asegurarVoz();

  const elegidas = elegirRates(MED);
  const narr = capaNarrador(elegidas);
  const choques = [];
  for (const f of narr.frases) {
    const h = f.h;
    for (const p of PROHIBIDO) if (f.compuerta[0] < p.b && f.compuerta[1] > p.a) choques.push(`${h.linea.guion} (${f.compuerta[0].toFixed(2)}–${f.compuerta[1].toFixed(2)}) pisa ${p.que}`);
    console.log(`${h.linea.guion.padEnd(4)} ${h.cabe ? '   ' : '!! '}${f.inicioHabla.toFixed(2)}–${f.finHabla.toFixed(3)} (≤ ${h.linea.termina}, sobra ${(h.linea.termina - f.finHabla).toFixed(3)}) ${h.motivo}`);
  }
  if (choques.length) console.warn('Choques del narrador:\n  ' + choques.join('\n  '));

  // Lugar
  const curva = curvaLuz();
  const zumbido = B.capaZumbido(curva).capa;
  const vent = capaVentilacion();

  const r = azar(2306);
  const foley = estereo(NV);
  const pasos = [];
  for (const [a, b, p] of PASOS) for (let t = a; t <= b + 1e-6; t += p * (0.96 + 0.08 * r())) pasos.push(t);
  for (const t of pasos) {
    const p = B.paso(r, { rechinido: 0.15 });
    const sig = espacio(p, { seco: 1, humedo: 0.4, sala: SALA_LEJOS, pan: (r() - 0.5) * 0.1 });
    normalizar(sig, NIVEL.pasos + (r() - 0.5) * 2, 'pico');
    colocar(foley, sig, t);
  }
  { const s = boletoEntra(r); normalizar(s, NIVEL.boleto, 'pico'); colocar(foley, s, BOLETO); }
  { const s = bip(); normalizar(s, NIVEL.bip, 'pico'); colocar(foley, s, BIP); }
  // letrero verde: en −1 (32.0–38.6) y −2 (45.6–48.0)
  for (const [a, b] of [[31.9, 38.6], [45.6, 48.0]]) {
    const s = letrero(b - a + 0.1);
    normalizar(s, NIVEL.letrero + (a > 40 ? -2 : 0), 'activo', 20);
    for (let i = 0; i < s.L.length; i++) { const t = i / SR; const g = Math.min(1, t / 0.3) * Math.min(1, Math.max(0, (b - a - t) / 0.06)); s.L[i] *= g; s.R[i] *= g; }
    colocar(foley, s, a);
  }
  { const s = tick(r, 2400, 0.8); normalizar(s, NIVEL.llave - 4, 'pico'); colocar(foley, s, LLAVE_PUERTA.topa); }
  { const s = raspa(r); normalizar(s, NIVEL.llave, 'pico'); colocar(foley, s, LLAVE_PUERTA.raspa); }
  { const s = tick(r, 2000, 0.6); normalizar(s, NIVEL.llave - 6, 'pico'); colocar(foley, s, LLAVE_PUERTA.retira); }
  { const s = gota(r); normalizar(s, NIVEL.gota, 'pico'); colocar(foley, s, GOTA); }
  { const s = clicLuz(r); normalizar(s, NIVEL.clicLuz, 'pico'); colocar(foley, s, LUZ_COCHE); }
  const ll = llaves(azar(2306)); // la misma toma en 75.6 y en 2.3 (el adelanto además se copia del lugar)
  normalizar(ll, NIVEL.llaves, 'pico');
  for (const t of LLAVES) colocar(foley, ll, t);
  for (const t of APAGONES) { const s = balastro(r); normalizar(s, NIVEL.balastro, 'pico'); colocar(foley, s, t); }
  { const s = marcha(azar(11)); normalizar(s, NIVEL.marcha, 'activo', 20); colocar(foley, s, ARRANQUE); }
  const mot = motorRalenti(azar(12));
  { // el ralentí asentado (3–5 s después de prender) queda muy por debajo de N28–N30
    const ref = rmsActivo({ L: mot.L.subarray(S(3.0), S(5.0)), R: mot.R.subarray(S(3.0), S(5.0)) }, 20);
    escalar(mot, (VOZ_REF * db(NIVEL.motor)) / ref);
  }
  colocar(foley, mot, MOTOR);
  { const s = velocidadClunk(r); normalizar(s, NIVEL.velocidad, 'pico'); colocar(foley, s, VELOCIDAD); }

  // Bus del lugar
  const lugar = estereo(NV);
  sumar(lugar, zumbido); sumar(lugar, vent); sumar(lugar, foley);
  // en cada desgarro el lugar se hunde y entra el ruido de tracking
  ganancia(lugar, [[0, 0], ...DESGARROS.flatMap(([a, b]) => [[a - 0.01, 0], [a, -18], [b, -18], [b + 0.03, 0]]), [DUR, 0]]);
  for (const [a, b] of DESGARROS) {
    const s = desgarro(azar(Math.round(a * 10)), b - a);
    normalizar(s, NIVEL.desgarro, 'activo', 20);
    colocar(lugar, s, a);
  }
  // el adelanto (0–3) es el mismo momento que 73.3–76.3: copia del lugar (zumbido, ventilación y llaves incluidas)
  const dA = S(ADELANTO.fin), oA = S(ADELANTO.historia);
  for (let i = 0; i < dA; i++) { lugar.L[i] = lugar.L[oA + i]; lugar.R[i] = lugar.R[oA + i]; }
  // el adelanto entra en 0.15 s; el rebobinado y todo desde el clac final: sin lugar
  for (let i = 0; i < S(0.15); i++) { const g = 0.5 - 0.5 * Math.cos((Math.PI * i) / S(0.15)); lugar.L[i] *= g; lugar.R[i] *= g; }
  silenciar(lugar, [[REW_T, REW_T + 1.0], [CLAC_FIN + 0.012, DUR + 1]], 0.006);
  for (let i = S(REW_T + 1.0); i < S(REW_T + 1.15); i++) { const g = 0.5 - 0.5 * Math.cos((Math.PI * (i - S(REW_T + 1.0))) / S(0.15)); lugar.L[i] *= g; lugar.R[i] *= g; }
  silenciar(lugar, [SILENCIO], 0.006); // silencio 77.8–78.4: nada

  // Cámara: rebobinado y clac final
  const camara = estereo(NV);
  colocar(camara, NL.rebobinado(), REW_T);
  {
    const rc = azar(8800);
    const x = NL.clac(rc, { grave: 95, cuerpo: 0.9, brillo: 2200, rebote: 0.016 });
    hp(x, 150, 0.7); lp(x, 7000, 0.7);
    const sig = mono2(x);
    normalizar(sig, NIVEL.clacFinal, 'pico');
    colocar(camara, sig, CLAC_FIN);
  }

  const mix = estereo(NV);
  sumar(mix, lugar); sumar(mix, camara); sumar(mix, narr.capa);
  const ceroRew = [REW_T + (NL.REW.cero[0] - NL.REW.desde), REW_T + 1.0];
  const fadeFin = S(0.004);
  for (let i = S(CERO_FIN) - fadeFin; i < S(CERO_FIN); i++) { const g = 0.5 + 0.5 * Math.cos((Math.PI * (i - (S(CERO_FIN) - fadeFin))) / fadeFin); mix.L[i] *= g; mix.R[i] *= g; }
  const huecos = [ceroRew, [CERO_FIN, DUR]];
  for (const [a, b] of huecos) cero(mix, a, b);

  // Master
  let gan = P.LUFS_OBJETIVO - B.lufsIntegrado(mix);
  const salida = path.join(DIR_AUDIO, 'mezcla.wav');
  let lim, propio, tpPropio, ff = null;
  for (let pasada = 0; pasada < 5; pasada++) {
    const m = { L: Float32Array.from(mix.L), R: Float32Array.from(mix.R) };
    escalar(m, db(gan));
    lim = B.limitar(m, P.TECHO_DBTP);
    for (const [a, b] of huecos) cero(m, a, b);
    propio = B.lufsIntegrado(m);
    tpPropio = B.picoReal(m);
    B.escribirWav(salida, m);
    ff = SIN_FFMPEG ? null : B.medirFfmpeg(salida);
    const leido = ff ? ff.lufs : propio;
    console.log(`Pasada ${pasada + 1}: ganancia ${gan.toFixed(2)} dB, limitador hasta ${lim.maxDb.toFixed(1)} dB, propio ${propio.toFixed(2)} LUFS / ${tpPropio.toFixed(2)} dBTP${ff ? `, ffmpeg ${ff.lufs.toFixed(2)} LUFS / ${ff.dbtp.toFixed(2)} dBTP` : ''}`);
    if (Math.abs(leido - P.LUFS_OBJETIVO) <= 0.05 && (!ff || ff.dbtp <= -1.0)) break;
    gan += P.LUFS_OBJETIVO - leido;
  }

  // palabras.json
  const r3 = (x) => +x.toFixed(3);
  const estimados = narr.frases.filter((f) => f.h.toma.tiempos !== 'whisper').map((f) => f.h.linea.guion);
  const palabras = {
    cinta: 'nivel-menos-4 (prueba, 88.5 s)',
    generado: new Date().toISOString(),
    tiempo: 'segundos del video (88.5 s = 2655 cuadros a 30 fps)',
    nota: `Los tiempos por palabra son de Whisper sobre la toma de Qwen (medidas.json de voz-cruda-qwen), colocados donde el guion pone el "Inicio" de la frase (primer sample sobre −40 dBFS).${estimados.length ? ` Estimados (Whisper no coincidió con el guion): ${estimados.join(', ')}.` : ''} fin = último tramo de 5 ms sobre −40 dBFS antes de la palabra siguiente. texto = como va en el karaoke (un renglón por frase); dice = lo que dice la voz. cuadro = floor(t × 30).`,
    voz: `${MED.voz} (corte de prueba)`,
    frases: narr.frases.map((f) => ({
      id: f.h.linea.guion, texto: f.h.linea.texto, renglones: f.h.linea.karaoke, rate: f.h.toma.rate, pausaRecortada: 0,
      inicio: r3(f.palabras[0].a), fin: r3(f.palabras[f.palabras.length - 1].b), tope: f.h.linea.termina,
      palabras: f.palabras.map((p) => ({ texto: p.texto, renglon: p.renglon, inicio: r3(p.a), fin: r3(p.b), cuadroInicio: Math.floor(p.a * FPS), cuadroFin: Math.floor(p.b * FPS), dice: p.dice })),
    })),
  };
  fs.writeFileSync(path.join(DIR_AUDIO, 'palabras.json'), JSON.stringify(palabras, null, 2));

  const ceros = huecos.map(([a, b]) => ({ desde: r3(a), hasta: r3(b), dura: r3(b - a), ...B.contarNoCero(salida, [a, b]) }));
  fs.writeFileSync(path.join(DIR_AUDIO, 'mezcla-medidas.json'), JSON.stringify({
    generado: new Date().toISOString(), archivo: 'mezcla.wav',
    segundos: ceros[0].totalArchivo / SR, propio: { lufs: r3(propio), dbtp: r3(tpPropio) }, ffmpeg: ff,
    limitador: { maxDb: r3(lim.maxDb), porcentajeMasDe3dB: r3(lim.masDe3), techoDbtp: P.TECHO_DBTP }, gananciaMaster: r3(gan),
    ceros, curvaLuz: curva.origen, estimados, choques,
    narrador: narr.frases.map((f) => ({ id: f.h.linea.guion, rate: f.h.toma.rate, cabe: f.h.cabe, inicioHabla: r3(f.inicioHabla), finHabla: r3(f.finHabla), tope: f.h.linea.termina, sobra: r3(f.h.linea.termina - f.finHabla), compuerta: f.compuerta.map(r3) })),
  }, null, 2));
  console.log(`Ceros: ${ceros.map((c) => `${c.desde}–${c.hasta} (${c.noCero} no cero)`).join(' · ')}`);
  console.log(`Listo en ${((Date.now() - t0) / 1000).toFixed(1)} s → ${path.relative(RAIZ, salida)} (${(ceros[0].totalArchivo / SR).toFixed(3)} s)`);
}

main();
