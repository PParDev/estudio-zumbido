// Sonido de "Arriba de un aerogenerador" (canal pocos, modo prueba), 88.0 s (Nadia Ruiz, sonido). Todo en Node.
//
// Genera en public/audio/pocos/aerogenerador/:
//   voz-cruda-v3/                          N1–N21 (v3, plancton con Qwen3-TTS; las genera herramientas/qwen3tts/narrar_cinta_qwen.py)
//   palabras.json                          tiempos por palabra del narrador, en segundos del video (formato de liminal/cliente-detras)
//   mezcla.wav                             88.0 s, 48 kHz estéreo, 16 bit, −14 LUFS, pico real ≤ −1 dBTP, con pulso de música sintetizado (v2)
//   mezcla-medidas.json                    Rate por frase, LUFS y pico (propio y ffmpeg)
//
// Base: scripts/liminal/sonido-cliente-detras.cjs (copiado, no modificado). Reutiliza SIN MODIFICAR la biblioteca de
// liminal (se evalúa sin su `main();`) y voz-windows-palabras.ps1.
//
// Uso: npm run sonido:aerogenerador        (--sin-ffmpeg para saltar la medición con ffmpeg; --voz para regenerar la voz)
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const RAIZ = path.resolve(__dirname, '..', '..');
const DIR_AUDIO = path.join(RAIZ, 'public', 'audio', 'pocos', 'aerogenerador');
const CRUDA = path.join(DIR_AUDIO, 'voz-cruda-v3'); // plancton, Qwen3-TTS local (v2 con Sabina: voz-cruda/ y sonido-v2.cjs)
const SIN_FFMPEG = process.argv.includes('--sin-ffmpeg');

// ---------------------------------------------------------------------------------------------------------------
// Biblioteca de liminal sin tocar los archivos (igual que cliente-detras)
// ---------------------------------------------------------------------------------------------------------------
const FN = path.join(RAIZ, 'scripts', 'liminal', 'sonido-turno-siguiente-narrado.cjs');
const fuenteN = fs.readFileSync(FN, 'utf8');
if (!/\nmain\(\);\s*$/.test(fuenteN)) throw new Error('sonido-turno-siguiente-narrado.cjs cambió: ya no termina en "main();"');
const NL = new Function('require', '__dirname', '__filename', 'process',
  `${fuenteN.replace(/\nmain\(\);\s*$/, '\n')}\nreturn { P, clac, rebobinado, habla, karaoke, REW };`,
)(require, path.dirname(FN), FN, process);
const P = NL.P;

const DUR = 88.0;
const PARAMS = { ...P.PARAMS, DUR, SILENCIO: [1e6, 1e6], FIN_PILA: 1e6, DESGARRO: [1e6, 1e6], DESAFINA_DESDE: 1e6, PILA_FRENO: [1e6, 1e6] };
const B = new Function(...Object.keys(PARAMS), `${P.codigo}
return { SR, FPS, N, S, db, aDb, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, filtrar, lp, hp, bp, espacio,
  SALA, SALA_LEJOS, hacerSala, rmsActivo, rmsPico, normalizar, lufsIntegrado, picoReal, leerWavMono, escribirWav, remuestrear,
  soplo, paso, ropa, golpeSeco, rafaga, limitar, contarNoCero, medirFfmpeg, expediente };`)(...Object.values(PARAMS));
const { SR, FPS, S, db, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, filtrar, lp, bp, espacio, normalizar, rmsActivo } = B;
const NV = B.N;
if (NV !== Math.round(DUR * SR)) throw new Error('la biblioteca no quedó en 88.0 s');
const VOZ_REF = P.VOZ_REF;

// ---------------------------------------------------------------------------------------------------------------
// Línea de tiempo (guion.md de canales/pocos/videos/aerogenerador)
// ---------------------------------------------------------------------------------------------------------------
// [id, inicio, texto, tope] — tope = fin de la ventana del guion
// v3: textos en public/audio/pocos/aerogenerador/lineas-v3.json; aquí [id, inicio, tope]. Si una frase se pasa, la siguiente se recorre.
const TEXTOS = JSON.parse(fs.readFileSync(path.join(DIR_AUDIO, 'lineas-v3.json'), 'utf8')).lineas;
const SEPARACION = 0.12;
const NARR = [
  ['N1', 0.2, 2.52],
  ['N2', 3.5, 8.2],
  ['N3', 8.5, 11.4],
  ['N4', 11.85, 17.2],
  ['N5', 17.6, 22.6],
  ['N6', 22.9, 24.4],
  ['N7', 24.7, 28.05],
  ['N8', 28.15, 30.33],
  ['N9', 31.55, 37.5],
  ['N10', 37.9, 42.8],
  ['N11', 43.1, 47.1],
  ['N12', 47.4, 51],
  ['N13', 51.6, 54],
  ['N14', 54.2, 58.5],
  ['N15', 58.8, 61.8],
  ['N16', 62.8, 65.8],
  ['N17', 66.1, 69.2],
  ['N18', 69.7, 74.8],
  ['N19', 75.2, 79.9],
  ['N19b', 80, 81.9],
  ['N20', 82.1, 84.5],
  ['N21', 84.7, 87.4],
].map(([guion, inicio, termina]) => [guion, inicio, TEXTOS.find((l) => l.id === guion.toLowerCase()).texto, termina]).map(([guion, inicio, texto, termina]) => ({ id: guion.toLowerCase(), guion, inicio, texto, karaoke: [texto], termina, hueco: +(termina - inicio).toFixed(3) }));
// Donde la voz no puede sonar (clics, pitidos, silencio del narrador, corte final)
const PROHIBIDO = [
  { que: 'apagado y encendido 2.6–3.4', a: 2.6, b: 3.4 },
  { que: 'apagado y encendido 30.4–31.4', a: 30.4, b: 31.4 },
  { que: 'corte final', a: 88.0, b: 99 },
];
// Dónde existe el lugar (el resto es silencio de cámara apagada): [desde, hasta, fundido de entrada, fundido de salida]
const TRAMOS_LUGAR = [[0, 2.6, 0.003, 0.002], [3.4, 30.4, 0.15, 0.002], [31.4, 88.0, 0.15, 0.002]];

const NIVEL = { // dB relativos a VOZ_REF (el narrador va a +2)
  narrador: 2, viento: -15, vientoTorre: -22, mic: -9, torre: -17, gondola: -15, tic: -20,
  resp: -10, rung: -5, hueca: -5, mosq: -4, clac: -3, tapa: 0, crujido: -12, pitido: -6, clic: -3, whoosh: -24, freno: -28, anemo: -32,
};

// ---------------------------------------------------------------------------------------------------------------
// Voz cruda (Sabina)
// ---------------------------------------------------------------------------------------------------------------
const leerJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
function asegurarVoz() {
  const fMed = path.join(CRUDA, 'medidas.json');
  const m = fs.existsSync(fMed) ? leerJson(fMed) : { medidas: [] };
  if (NARR.every((l) => [0, 1, 2].every((r) => m.medidas.some((x) => x.id === l.id && x.rate === r && x.texto === l.texto)))) return m;
  throw new Error('voz-cruda-v3/medidas.json falta o no coincide: regenerar con herramientas/qwen3tts/narrar_cinta_qwen.py (lineas-v3.json, plancton_ref.wav) y scripts/dudas/alinear-palabras.py');
}
function toma(MED, id, rate) {
  const m = MED.medidas.find((x) => x.id === id && x.rate === rate);
  if (!m) throw new Error(`voz-cruda/medidas.json: falta ${id} en Rate ${rate}`);
  const { x, sr } = B.leerWavMono(path.join(CRUDA, m.archivo));
  const h = NL.habla(x, sr);
  const u = db(-40);
  const fr = Math.round(sr * 0.005);
  const activo = (s) => { let mx = 0; for (let i = s; i < s + fr && i < x.length; i++) mx = Math.max(mx, Math.abs(x[i])); return mx >= u; };
  const crudas = m.palabras.filter((p) => /[a-z0-9áéíóúüñ]/i.test(p.texto));
  const ini = crudas.map((p) => p.t);
  const palabras = crudas.map((p, k) => {
    const a = ini[k];
    const b = k + 1 < ini.length ? ini[k + 1] : h.fin + 0.001;
    let fin = null;
    for (let s = Math.floor(b * sr) - fr; s >= Math.floor(a * sr); s -= fr) if (activo(s)) { fin = Math.min(b, (s + fr) / sr); break; }
    return { dice: p.texto, inicio: a, fin: fin ?? b };
  });
  palabras[palabras.length - 1].fin = Math.min(palabras[palabras.length - 1].fin, h.fin);
  return { id, rate, src: x, sr, inicio: h.inicio, fin: h.fin, voz: h.fin - h.inicio, corte: null, palabras };
}
function elegirRates(MED) {
  let finPrevio = -1;
  return NARR.map((l) => {
    const inicioReal = Math.max(l.inicio, finPrevio + SEPARACION);
    const tomas = [1, 2].map((r) => toma(MED, l.id, r));
    let k = tomas.findIndex((t) => inicioReal + t.voz <= l.termina);
    const cabe = k >= 0;
    if (!cabe) k = 1;
    finPrevio = inicioReal + tomas[k].voz;
    return { linea: { ...l, inicio: inicioReal }, toma: tomas[k], cabe, motivo: `Rate ${k + 1}${cabe ? '' : ' — NO CABE'}${inicioReal > l.inicio + 1e-6 ? ` (recorrida +${(inicioReal - l.inicio).toFixed(2)})` : ''}` };
  });
}
function capaNarrador(elegidas) {
  const capa = estereo(NV);
  const frases = [];
  for (const h of elegidas) {
    const t = h.toma;
    const sig = B.expediente(B.remuestrear(t.src, t.sr, SR));
    escalar(sig, (VOZ_REF * db(NIVEL.narrador)) / rmsActivo(sig, 30));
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
// Viento (exterior y filtrado por la torre), golpes en el micrófono
// ---------------------------------------------------------------------------------------------------------------
// Intensidad relativa (1 = nivel de referencia de 53–59 s). Crece con la altura.
const VIENTO_EXT = [[0, 1.8], [2.6, 1.8], [2.7, 0], [51.1, 0], [51.2, 2.6], [52.2, 1.5], [53, 1.0], [59.4, 1.25], [60.6, 2.0], [63.5, 2.3], [66, 1.5], [67.5, 1.0], [88, 1.15]];
// Dentro: por la puerta (3.4) más lejano; sube con la altura y se oye en la carcasa de la góndola.
const VIENTO_INT = [[3.4, 0.12], [14, 0.2], [30.4, 0.5], [31.4, 0.55], [37.4, 0.9], [45, 1.1], [51.0, 1.4], [51.3, 0]];
const GOLPES_MIC = [[0.2, 1.0], [1.15, 0.8], [1.9, 0.9], [51.2, 1.6], [60.3, 1.0], [61.9, 0.9], [63.4, 1.2], [64.8, 0.9], [65.6, 1.0], [72.4, 0.5]];
const gust = (t, fase) => 0.5 + 0.5 * (0.5 * Math.sin(2 * Math.PI * 0.23 * t + fase[0]) + 0.3 * Math.sin(2 * Math.PI * 0.41 * t + fase[1]) + 0.2 * Math.sin(2 * Math.PI * 0.77 * t + fase[2]));
function rmsVentana(x, a, b) { let s = 0; const i0 = S(a), i1 = S(b); for (let i = i0; i < i1; i++) s += x[i] * x[i]; return Math.sqrt(s / (i1 - i0)); }

function capaViento(tabla, semilla, { interior }) {
  const r = azar(semilla);
  const out = estereo(NV);
  const fase = [r() * 6.28, r() * 6.28, r() * 6.28];
  const comun = ruido(NV, r);
  lp(comun, interior ? 380 : 700, 0.7);
  for (const [k, x] of [out.L, out.R].entries()) {
    const cuerpo = ruido(NV, r);
    lp(cuerpo, interior ? 420 : 750, 0.7);
    const silbo = ruido(NV, r);
    bp(silbo, interior ? 900 : 1900 + 300 * k, 0.9);
    for (let i = 0; i < NV; i++) {
      const t = i / SR;
      const g = lineal(tabla, t);
      if (g <= 0) continue;
      const gu = gust(t, fase);
      const env = g * (0.5 + 0.9 * gu);
      x[i] = env * (0.55 * cuerpo[i] + 0.45 * comun[i] + (interior ? 0.1 : 0.35) * env * silbo[i] * gu);
    }
  }
  return out;
}
// Viento que golpea la cápsula: graves saturados, siguen la ráfaga y la intensidad
function capaMic(semilla) {
  const r = azar(semilla);
  const out = estereo(NV);
  const fase = [r() * 6.28, r() * 6.28, r() * 6.28];
  for (const x of [out.L, out.R]) {
    const rum = ruido(NV, r);
    lp(rum, 85, 0.8);
    let m = 0; for (let i = 0; i < NV; i++) m += rum[i] * rum[i];
    const k = 1 / Math.sqrt(m / NV);
    for (let i = 0; i < NV; i++) {
      const t = i / SR;
      const g = lineal(VIENTO_EXT, t);
      if (g <= 0) continue;
      const gu = gust(t, fase);
      const e = Math.max(0, g - 0.9) * (0.2 + 1.2 * gu * gu);
      x[i] = Math.tanh(1.8 * rum[i] * k * e) * 0.9;
    }
  }
  for (const [t, a] of GOLPES_MIC) {
    const y = new Float32Array(S(0.7));
    B.golpeSeco(y, 0, { f0: 85, f1: 38, tau: 0.09, amp: 1 });
    B.rafaga(y, 0, r, { tau: 0.14, amp: 0.8, lp: 260 });
    for (let i = 0; i < y.length; i++) y[i] = Math.tanh(2.2 * y[i]) * a;
    colocar(out, mono2(y), t);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Zumbidos: torre (transformador y ventilación) y góndola (cálido)
// ---------------------------------------------------------------------------------------------------------------
function zumbido(semilla, { f0, armonicos, aire, bpHz, tonal }) {
  const r = azar(semilla);
  const out = estereo(NV);
  for (const [k, x] of [out.L, out.R].entries()) {
    const n = ruido(NV, r);
    lp(n, aire, 0.7);
    const n2 = ruido(NV, r);
    bp(n2, bpHz, 0.8);
    let ph = 0, ph2 = 0;
    for (let i = 0; i < NV; i++) {
      const t = i / SR;
      ph += (2 * Math.PI * (f0 + 0.25 * Math.sin(2 * Math.PI * 0.09 * t + k))) / SR;
      let z = 0;
      armonicos.forEach(([m, a], j) => { z += a * Math.sin(m * ph + j * 1.3); });
      ph2 += (2 * Math.PI * tonal) / SR;
      x[i] = 0.55 * z + 0.7 * n[i] + 0.4 * n2[i] * (1 + 0.25 * Math.sin(2 * Math.PI * 0.6 * t)) + 0.05 * Math.sin(ph2);
    }
  }
  return out;
}
function aplicarGanancia(bus, tabla) {
  for (let i = 0; i < NV; i++) { const g = lineal(tabla, i / SR); bus.L[i] *= g; bus.R[i] *= g; }
}
function normalizarCapa(bus, nivelDb, a, b) {
  const v = Math.max(rmsVentana(bus.L, a, b), rmsVentana(bus.R, a, b), 1e-9);
  escalar(bus, (VOZ_REF * db(nivelDb)) / v);
}

// ---------------------------------------------------------------------------------------------------------------
// Efectos de foley
// ---------------------------------------------------------------------------------------------------------------
const SALA_TORRE = B.hacerSala({ rt60: 2.7, pre: 0.02, largo: 3.2, semilla: 91, amortigua: 1.1, corte: 6500 });
const SALA_GONDOLA = B.hacerSala({ rt60: 0.7, pre: 0.01, largo: 1.2, semilla: 17, amortigua: 2.5, corte: 4000 });
function ring(y, t0, f, tau, amp) { // resonancia metálica
  const s0 = S(t0), w = (2 * Math.PI * f) / SR;
  for (let i = 0; s0 + i < y.length && i < S(tau * 6); i++) y[s0 + i] += amp * Math.exp(-i / SR / tau) * Math.sin(w * i);
}
function peldano(r) { // bota + guante en peldaño de aluminio
  const y = new Float32Array(S(0.6));
  B.golpeSeco(y, 0, { f0: 170 + 25 * r(), f1: 90, tau: 0.03, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.012, amp: 0.6, lp: 1100 });
  B.rafaga(y, 0.004, r, { tau: 0.006, amp: 0.25, bp: 2600, q: 0.9 });
  ring(y, 0.002, 1450 + 100 * r(), 0.06, 0.12);
  ring(y, 0.002, 2300, 0.04, 0.06);
  const tg = 0.34 + 0.05 * r(); // guante agarrando el peldaño siguiente
  B.rafaga(y, tg, r, { tau: 0.03, amp: 0.2, bp: 1900, q: 0.6 });
  B.golpeSeco(y, tg, { f0: 240, f1: 160, tau: 0.012, amp: 0.15 });
  return y;
}
function pasoRejilla(r) { // bota en rejilla de aluminio: hueca y con traqueteo
  const y = new Float32Array(S(0.7));
  B.golpeSeco(y, 0, { f0: 230, f1: 120, tau: 0.05, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.02, amp: 0.55, bp: 800, q: 0.8 });
  B.rafaga(y, 0.01, r, { tau: 0.07, amp: 0.3, bp: 3300, q: 1.3 });
  ring(y, 0.003, 520, 0.12, 0.18);
  ring(y, 0.003, 1250, 0.08, 0.1);
  return y;
}
function mosqueton(r, fuerte) { // clic metálico de mosquetón: choque y resorte
  const y = new Float32Array(S(0.5));
  B.golpeSeco(y, 0, { f0: 3100, f1: 2500, tau: 0.004, amp: 0.8 });
  B.rafaga(y, 0, r, { tau: 0.003, amp: 0.7, bp: 4200, q: 1.1 });
  ring(y, 0.001, 2750, 0.05, 0.25);
  ring(y, 0.001, 4600, 0.03, 0.15);
  const d = 0.05 + 0.02 * r();
  B.golpeSeco(y, d, { f0: 2200, f1: 1800, tau: 0.004, amp: 0.6 });
  B.rafaga(y, d, r, { tau: 0.005, amp: 0.5, bp: 3000, q: 0.9 });
  if (fuerte) ring(y, d, 1900, 0.09, 0.2);
  return y;
}
function clacFreno(r) { // freno anticaídas al trabarse: golpe de acero seco
  const y = new Float32Array(S(0.6));
  B.golpeSeco(y, 0, { f0: 420, f1: 250, tau: 0.02, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.012, amp: 0.8, bp: 2200, q: 0.8 });
  ring(y, 0.002, 1750, 0.09, 0.3);
  ring(y, 0.002, 800, 0.1, 0.2);
  return y;
}
function tapaTrampilla(r) { // tapa de la trampilla de la plataforma: golpe grave metálico
  const y = new Float32Array(S(1.6));
  B.golpeSeco(y, 0, { f0: 110, f1: 55, tau: 0.12, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.09, amp: 0.8, bp: 700, q: 0.6 });
  B.rafaga(y, 0.002, r, { tau: 0.04, amp: 0.6, bp: 3000, q: 0.8 });
  ring(y, 0.003, 2200, 0.25, 0.25);
  ring(y, 0.003, 640, 0.35, 0.3);
  ring(y, 0.003, 340, 0.4, 0.3);
  B.golpeSeco(y, 0.11, { f0: 140, f1: 80, tau: 0.04, amp: 0.3 }); // rebote
  return y;
}
function pestillo(r) {
  const y = new Float32Array(S(0.6));
  B.golpeSeco(y, 0, { f0: 900, f1: 500, tau: 0.008, amp: 0.8 });
  B.rafaga(y, 0, r, { tau: 0.006, amp: 0.7, bp: 2800, q: 1 });
  ring(y, 0.001, 1500, 0.06, 0.2);
  B.rafaga(y, 0.07, r, { tau: 0.06, amp: 0.35, bp: 1700, q: 1.4 }); // deslizamiento
  B.golpeSeco(y, 0.2, { f0: 600, f1: 400, tau: 0.01, amp: 0.5 });
  B.rafaga(y, 0.2, r, { tau: 0.01, amp: 0.4, bp: 2500, q: 1 });
  return y;
}
function chirrido(r, dur, f0, f1, amp) { // fricción de la tapa que cede
  const n = S(dur + 0.1);
  const y = new Float32Array(n);
  let ph = 0;
  const j1 = 6 + 4 * r();
  for (let i = 0; i < n; i++) {
    const u = Math.min(1, i / S(dur));
    const t = i / SR;
    const f = (f0 + (f1 - f0) * u) * (1 + 0.06 * Math.sin(2 * Math.PI * j1 * t) + 0.03 * (r() - 0.5));
    ph += (2 * Math.PI * f) / SR;
    const env = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.1)), 0.7) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 9 * t));
    const saw = ((ph / Math.PI) % 2) - 1;
    y[i] = amp * Math.max(0, env) * (0.7 * saw + 0.3 * Math.sin(2 * ph));
  }
  bp(y, ((f0 + f1) / 2) * 2.2, 0.7);
  return y;
}
function tunc(r) { // ráfaga que golpea la carcasa
  const y = new Float32Array(S(0.9));
  B.golpeSeco(y, 0, { f0: 140, f1: 70, tau: 0.1, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.15, amp: 0.7, lp: 500 });
  ring(y, 0.003, 310, 0.25, 0.25);
  return y;
}
function crujidoEstructura(r, dur) {
  const n = S(dur);
  const y = new Float32Array(n);
  const k = 14;
  for (let j = 0; j < k; j++) {
    const t = (j / k) * dur * (0.7 + 0.3 * r());
    const env = Math.sin((Math.PI * t) / dur);
    B.golpeSeco(y, t, { f0: 160 + 120 * r(), f1: 90, tau: 0.01 + 0.02 * r(), amp: 0.3 + 0.7 * r() * env });
    B.rafaga(y, t, r, { tau: 0.006, amp: 0.3 * env, bp: 700 + 500 * r(), q: 1 });
  }
  lp(y, 2500, 0.7);
  return y;
}
function ticRele(r) {
  const y = new Float32Array(S(0.2));
  B.golpeSeco(y, 0, { f0: 1700, f1: 1200, tau: 0.003, amp: 0.7 });
  B.rafaga(y, 0, r, { tau: 0.004, amp: 0.7, bp: 3500, q: 1 });
  B.rafaga(y, 0.05, r, { tau: 0.003, amp: 0.3, bp: 2500, q: 1 });
  return y;
}
function whoosh(r) { // turbina lejana: una pala que pasa
  const n = S(1.5);
  const x = ruido(n, r);
  bp(x, 330, 0.6);
  lp(x, 750, 0.7);
  for (let i = 0; i < n; i++) x[i] *= Math.pow(Math.sin((Math.PI * i) / n), 2.2);
  return x;
}
function anemometro(r) { // giro suave de cazoletas, casi inaudible
  const n = S(5.0);
  const x = ruido(n, r);
  bp(x, 2300, 1.4);
  for (let i = 0; i < n; i++) x[i] *= (0.5 + 0.5 * Math.sin(2 * Math.PI * 5.5 * (i / SR))) * Math.pow(Math.sin((Math.PI * i) / n), 0.5);
  return x;
}
// Cámara: clic de apagado y pitido de encendido (dos tonos)
function clicCamara(r) {
  const y = new Float32Array(S(0.15));
  B.rafaga(y, 0, r, { tau: 0.0015, amp: 1, bp: 3000, q: 0.9 });
  B.golpeSeco(y, 0, { f0: 1500, f1: 800, tau: 0.004, amp: 0.45 });
  B.golpeSeco(y, 0.012, { f0: 600, f1: 400, tau: 0.006, amp: 0.2 });
  return y;
}
function pitido() {
  const x = new Float32Array(S(0.32));
  for (const [f, t0, d] of [[2600, 0, 0.075], [3400, 0.115, 0.095]]) {
    const w = (2 * Math.PI * f) / SR;
    for (let i = 0; i < S(d); i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.003) * Math.min(1, (d - t) / 0.006);
      x[S(t0) + i] += env * (Math.sin(w * i) + 0.25 * Math.sin(2 * w * i) + 0.08 * Math.sin(3 * w * i));
    }
  }
  lp(x, 9000, 0.7);
  return x;
}

// ---------------------------------------------------------------------------------------------------------------
// Música: pulso suave ~100 BPM (latido grave + arpegio + pad), sintetizada a la medida
// ---------------------------------------------------------------------------------------------------------------
const MUS_DB = [[0, -15], [2.6, -15], [3.4, -60], [3.5, -19], [30.4, -19], [31.4, -18], [47.0, -18], [50.8, -14], [51.4, -18], [61.4, -18], [62.2, -12], [63.0, -12], [63.6, -18], [75.0, -18], [80, -16], [86.8, -18], [88, -20]];
const BRILLO = [[0, 0.3], [51.1, 0.3], [51.3, 1.0], [88, 1.0]]; // se abre con el golpe de viento
function musica() {
  const BEAT = 0.5, PASO = 0.25, T_FIN = 86.0, T_SOST = 86.0; // v3: 120 BPM
  const out = estereo(NV);
  const mono = new Float32Array(NV);
  const mid = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const acordes = [[45, [0, 7, 12, 15]], [41, [0, 7, 12, 16]], [48, [0, 7, 12, 16]], [43, [0, 7, 12, 16]]];
  const sum = (t0, y) => { const s0 = S(t0); for (let i = 0; i < y.length && s0 + i < NV; i++) mono[s0 + i] += y[i]; };
  // latido grave
  for (let t = 0; t < T_FIN; t += BEAT) {
    const n = S(0.28); const y = new Float32Array(n); let ph = 0;
    for (let i = 0; i < n; i++) { const u = i / SR; const f = 40 + 40 * Math.exp(-u / 0.035); ph += (2 * Math.PI * f) / SR; y[i] = Math.sin(ph) * Math.exp(-u / 0.09) * Math.min(1, u / 0.003) * 1.1; }
    sum(t, y);
  }
  // sacudidor suave en los contratiempos (v3)
  { const rs = azar(77); for (let t = 0.25; t < T_FIN; t += BEAT) { const n = S(0.09); const y = ruido(n, rs); bp(y, 5200, 0.7); for (let i = 0; i < n; i++) y[i] *= 0.5 * Math.min(1, i / S(0.004)) * Math.exp(-i / SR / 0.022); sum(t, y); } }
  // arpegio
  for (let k = 0, t = 0; t < T_FIN; k++, t += PASO) {
    const [raiz, ints] = acordes[Math.floor(t / 2 + 1e-6) % acordes.length];
    const idx = [0, 1, 2, 3, 2, 1, 2, 1][k % 8];
    const f = mid(raiz + ints[idx] + 12);
    const br = lineal(BRILLO, t);
    const n = S(0.5); const y = new Float32Array(n);
    for (let i = 0; i < n; i++) { const u = i / SR; const e = Math.exp(-u / 0.17) * Math.min(1, u / 0.004); const w = 2 * Math.PI * f * u; y[i] = e * (Math.sin(w) + 0.35 * br * Math.sin(2 * w) + 0.15 * br * Math.sin(3 * w)) * (k % 2 ? 0.45 : 0.6); }
    sum(t, y);
  }
  // pad
  const segs = [];
  for (let t = 0; t < T_FIN; t += 2) segs.push([t, Math.min(t + 2, T_FIN), acordes[Math.floor(t / 2 + 1e-6) % acordes.length], 1]);
  segs.push([T_SOST, 88.4, acordes[0], 1.7]);
  for (const [a, b, [raiz, ints], g] of segs) {
    const at = 0.5, rl = 0.5, n = S(b - a + rl); const y = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const u = i / SR; const e = Math.min(1, u / at) * (u > b - a ? Math.max(0, 1 - (u - (b - a)) / rl) : 1);
      let z = 0; for (const iv of [0, 7, ints[3]]) { const f = mid(raiz + iv); z += Math.sin(2 * Math.PI * f * u) + Math.sin(2 * Math.PI * f * 1.004 * u + 1); }
      y[i] = e * z * 0.12 * g;
    }
    sum(a, y);
  }
  lp(mono, 4200, 0.7);
  const ref = rmsVentana(mono, 10, 30);
  const k0 = VOZ_REF / ref;
  for (let i = 0; i < NV; i++) { const g = k0 * db(lineal(MUS_DB, i / SR)); out.L[i] = mono[i] * g * 0.95; out.R[i] = mono[i] * g * 1.0; }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Principal
// ---------------------------------------------------------------------------------------------------------------
function sumar(dst, src, g = 1) { for (let i = 0; i < NV; i++) { dst.L[i] += src.L[i] * g; dst.R[i] += src.R[i] * g; } }
function soloEn(bus, tramos) {
  for (let i = 0; i < NV; i++) {
    const t = i / SR;
    let g = 0;
    for (const [a, b, fa, fb] of tramos) if (t >= a && t < b) g = Math.max(g, Math.min(smooth((t - a) / fa), smooth((b - t) / fb)));
    bus.L[i] *= g; bus.R[i] *= g;
  }
}

// Subtítulos de un renglón (hasta 26 letras): el corte más parejo, de preferencia en la puntuación y sin palabras sueltas
function enRenglones(f) {
  const w = f.palabras, n = w.length, MAX = 26;
  const mejor = [{ c: 0, de: -1 }];
  for (let j = 1; j <= n; j++) {
    mejor[j] = { c: Infinity, de: -1 };
    for (let i = j - 1; i >= 0; i--) {
      const txt = w.slice(i, j).map((q) => q.texto).join(' ');
      if (txt.length > MAX && j - i > 1) break;
      const fin = w[j - 1].texto;
      const corte = j === n || /[.!?]$/.test(fin) ? 0 : /[,:;…]$/.test(fin) ? 20 : /^(a|al|de|del|la|el|las|los|y|en|por|para|que|se|te|ya|muy|más|una|un|está)$/i.test(fin.replace(/[¡¿]/g, '')) ? 160 : 90;
      const dentro = w.slice(i, j - 1).filter((q) => /[.!?]$/.test(q.texto) && !/...$/.test(q.texto)).length * 60;
      const corto = Math.max(0, 12 - txt.length) ** 2 * 1.5;
      const c = mejor[i].c + 40 + corte + dentro + corto;
      if (c < mejor[j].c) mejor[j] = { c, de: i };
    }
  }
  const trozos = [];
  for (let j = n; j > 0; j = mejor[j].de) trozos.unshift(w.slice(mejor[j].de, j));
  return trozos.map((pal, k) => ({ ...f, id: `${f.h.linea.guion}${trozos.length > 1 ? '.' + (k + 1) : ''}`, palabras: pal.map((p) => ({ ...p, renglon: 0 })), texto: pal.map((p) => p.texto).join(' ') }));
}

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
  { // huecos de voz > 0.8 s
    const ps = narr.frases.flatMap((f) => f.palabras.map((w) => [w.a, w.b])).sort((a, b) => a[0] - b[0]);
    const hs = [];
    for (let i = 1; i < ps.length; i++) { const g = ps[i][0] - ps[i - 1][1]; if (g > 0.8) hs.push(`${ps[i - 1][1].toFixed(2)}–${ps[i][0].toFixed(2)} (${g.toFixed(2)} s)`); }
    console.log('Huecos de voz > 0.8 s: ' + (hs.join(' | ') || 'ninguno'));
  }
  if (choques.length) console.warn('Choques del narrador:\n  ' + choques.join('\n  '));

  // Viento y micrófono
  const vExt = capaViento(VIENTO_EXT, 701, { interior: false });
  normalizarCapa(vExt, NIVEL.viento, 53, 59);
  const mic = capaMic(702);
  escalar(mic, (VOZ_REF * db(NIVEL.mic)) / Math.max(rmsVentana(mic.L, 60, 66), 1e-9));
  const vInt = capaViento(VIENTO_INT, 703, { interior: true });
  normalizarCapa(vInt, NIVEL.vientoTorre, 20, 30);

  // Zumbidos
  const torre = zumbido(710, { f0: 60, armonicos: [[1, 1], [2, 0.7], [3, 0.3], [6, 0.12]], aire: 600, bpHz: 240, tonal: 118 });
  aplicarGanancia(torre, [[3.4, 1], [30.4, 1], [31.4, 0.8], [37.4, 0.3], [38.5, 0]]);
  normalizarCapa(torre, NIVEL.torre, 10, 25);
  const gondola = zumbido(711, { f0: 60, armonicos: [[1, 1], [2, 0.5], [3, 0.8], [4, 0.3], [6, 0.2]], aire: 900, bpHz: 520, tonal: 420 });
  aplicarGanancia(gondola, [[31.4, 0.2], [37.4, 1], [50.9, 1], [51.3, 0], [88, 0]]);
  normalizarCapa(gondola, NIVEL.gondola, 40, 50);

  // Palabra clave -> tiempo en el video (para efectos que caen con la palabra)
  const palabraT = (id, rx, def) => { const f = narr.frases.find((q) => q.h.linea.guion === id); const p = f && f.palabras.find((w) => rx.test(w.dice.toLowerCase())); return p ? p.a : def; };
  const tGancho15 = palabraT('N12', /mosquet/, 48.2), tPest = palabraT('N12', /pestillo/, 49.6), tGancho18 = palabraT('N15', /enganchas/, 59.6);
  console.log(`Palabras: mosquetón ${tGancho15.toFixed(2)}, pestillo ${tPest.toFixed(2)}, enganchas ${tGancho18.toFixed(2)}`);

  // Foley
  const r = azar(2026);
  const foley = estereo(NV);
  const T = SALA_TORRE, G = SALA_GONDOLA, LEJOS = B.SALA_LEJOS;
  const metal = (y, t, wet, nivel, sala, pan = 0) => {
    const sig = espacio(y, { seco: 1, humedo: wet, sala, pan });
    normalizar(sig, nivel, 'pico');
    colocar(foley, sig, t);
  };
  const roce = (t, dur, dens, nivel, wet, sala) => metal(B.ropa(r, dur, dens), t, wet, nivel, sala);
  const rnd = (a) => (r() - 0.5) * a;
  // Torre: monta el freno al pecho y lo prueba (8–13)
  roce(8.6, 0.5, 90, -16, 0.2, T);
  metal(mosqueton(r, false), 9.8, 0.5, NIVEL.mosq, T, -0.1);
  roce(11.3, 0.6, 110, -16, 0.2, T);
  metal(clacFreno(r), 11.6, 0.5, NIVEL.clac, T, 0.1);
  // Subida 1: peldaños cada ~0.8 s (13.8–18.9)
  for (let t = 13.8; t < 19.0; t += 0.8) metal(peldano(r), t, 0.55, NIVEL.rung + rnd(2), T, rnd(0.2));
  // Plataforma 1: salir y caminar en la rejilla
  roce(19.0, 0.8, 80, -14, 0.3, T);
  for (const t of [19.7, 20.5, 21.6, 22.4, 23.2, 24.1]) metal(pasoRejilla(r), t, 0.5, NIVEL.hueca + rnd(2), T, rnd(0.2));
  roce(25.5, 0.7, 70, -16, 0.2, T);
  metal(tapaTrampilla(r), 26.0, 0.8, NIVEL.tapa, T);
  metal(mosqueton(r, true), 27.4, 0.5, NIVEL.mosq, T, 0.1);
  // Último tramo: peldaños más espaciados (~1.1 s)
  for (let t = 31.7; t < 37.4; t += 1.1) metal(peldano(r), t, 0.5, NIVEL.rung + 1 + rnd(2), T, rnd(0.2));
  // Góndola: pasos en rejilla, tunc de la carcasa 45.0
  for (let t = 38.2; t < 41.6; t += 0.68) metal(pasoRejilla(r), t, 0.25, NIVEL.hueca - 1 + rnd(2), G, rnd(0.3));
  for (let t = 42.4; t < 46.7; t += 0.62) metal(pasoRejilla(r), t, 0.25, NIVEL.hueca - 1 + rnd(2), G, rnd(0.3));
  metal(tunc(r), 45.0, 0.3, NIVEL.tapa - 3, G);
  // Escalerita al techo, mosquetón 48.2, pestillo 49.6, tapa con esfuerzo 50.6
  for (const t of [46.9, 47.35, 47.8, 48.0]) metal(peldano(r), t, 0.2, NIVEL.rung, G);
  metal(mosqueton(r, false), tGancho15, 0.2, NIVEL.mosq, G, 0.1);
  metal(pestillo(r), tPest, 0.2, NIVEL.mosq - 1, G, -0.1);
  metal(chirrido(r, 0.65, 160, 260, 0.6), 50.45, 0.2, -6, G);
  metal(tunc(r), 51.12, 0.1, NIVEL.tapa - 2, G);
  // Techo: gancho al anillo, ponerse de pie, crujidos, ráfaga sobre la estructura
  metal(mosqueton(r, false), tGancho18 + 0.05, 0.0, NIVEL.mosq - 6, LEJOS, 0.1);
  for (const t of [59.6, 60.5, 61.4]) { const p = B.paso(r, { rechinido: 0.1 }); lp(p, 3500, 0.7); metal(p, t, 0.0, -12, LEJOS, rnd(0.2)); }
  roce(59.4, 1.4, 60, -17, 0.0, LEJOS);
  metal(crujidoEstructura(r, 0.9), 62.2, 0.15, NIVEL.crujido, LEJOS, 0.2);
  roce(64.2, 1.2, 40, -20, 0.0, LEJOS);
  metal(tunc(r), 71.0, 0.1, NIVEL.tapa - 6, G);
  { // zumbido grave de la estructura 70.6–73.8
    const n = S(3.2); const y = new Float32Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) { ph += (2 * Math.PI * (48 + 4 * Math.sin(2 * Math.PI * 0.8 * (i / SR)))) / SR; y[i] = Math.pow(Math.sin((Math.PI * i) / n), 1.5) * (Math.sin(ph) + 0.4 * Math.sin(2 * ph + 1)); }
    metal(y, 70.6, 0.0, -20, G);
  }
  // Tics de relé en la góndola
  for (const t of [33.8, 36.9, 39.4, 42.9, 44.2, 48.9, 50.0]) metal(ticRele(r), t, 0.1, NIVEL.tic, G, rnd(0.4));
  // Freno corriendo por el cable: siseo suave, un empujón por peldaño
  const freno = estereo(NV);
  for (const [a, b, per, ini] of [[14.0, 19.0, 0.8, 13.8], [31.6, 37.3, 1.1, 31.7]]) {
    const n = S(b - a);
    const x = ruido(n, r); bp(x, 3600, 0.8);
    for (let i = 0; i < n; i++) { const u = i / n; const ph = (((a + i / SR - ini) % per) + per) % per / per; x[i] *= Math.min(1, u * 8, (1 - u) * 8) * (0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * ph)), 2)); }
    colocar(freno, espacio(x, { seco: 1, humedo: 0.3, sala: T }), a);
  }
  normalizarCapa(freno, NIVEL.freno, 14, 19);

  // Respiración pegada a la cápsula: [t, tipo, dur, dB extra, modo, temblor]
  const plan = [];
  const ciclo = (a, b, per, extra, modo, temblor) => { for (let t = a; t + per < b; t += per) { plan.push([t, 'in', per * 0.38, extra, modo, temblor]); plan.push([t + per * 0.4, 'out', per * 0.55, extra - 1, modo, temblor]); } };
  ciclo(3.9, 8.2, 3.6, -3, 'nariz', 0.05);
  ciclo(8.2, 13.6, 3.2, -2, 'nariz', 0.05);
  ciclo(13.8, 19.0, 2.5, 1, 'boca', 0.12);
  ciclo(19.2, 25.3, 3.2, 0, 'boca', 0.1);
  ciclo(25.4, 28.4, 3.2, -2, 'boca', 0.06);
  plan.push([28.5, 'in', 1.4, 2, 'boca', 0.08], [29.0, 'out', 1.3, 1, 'boca', 0.08]);
  ciclo(31.8, 37.4, 2.0, 2, 'boca', 0.2);
  ciclo(37.6, 47.0, 2.9, 0, 'boca', 0.1);
  ciclo(47.4, 51.0, 2.6, 1, 'boca', 0.1);
  ciclo(53.0, 59.3, 3.0, -4, 'boca', 0.08);
  ciclo(60.8, 66.0, 3.6, -1, 'boca', 0.05); // se calma
  ciclo(66.2, 87.0, 3.9, -6, 'boca', 0.04);
  const respBus = estereo(NV);
  for (const [t, tipo, dur, extra, modo, temblor] of plan) {
    const x = B.soplo(r, { tipo, dur, modo, temblor });
    filtrar(x, 'peak', 180, 0.8, 4);
    lp(x, 3200, 0.7);
    const sig = espacio(x, { seco: 1, humedo: t < 38 ? 0.12 : 0, sala: T });
    normalizar(sig, NIVEL.resp + extra, 'activo', 20);
    colocar(respBus, sig, t);
  }

  // Anemómetro (61–66) y turbinas lejanas (desde 76)
  const lejos = estereo(NV);
  { const s = espacio(anemometro(r), { seco: 1, humedo: 0, pan: 0.5 }); normalizar(s, NIVEL.anemo, 'activo', 20); colocar(lejos, s, 61.0); }
  for (let k = 0, t = 75.9; t < 87.9; k++, t += 1.83) {
    const s = espacio(whoosh(r), { seco: 1, humedo: 0.15, sala: LEJOS, pan: Math.sin(k * 1.7) * 0.5 });
    normalizar(s, NIVEL.whoosh, 'pico');
    escalar(s, Math.min(1, 0.35 + k * 0.22));
    colocar(lejos, s, t);
  }

  // Bus del lugar: lo que oye la cámara (solo cuando está encendida)
  const lugar = estereo(NV);
  const mus = musica();
  for (const c of [vExt, mic, vInt, torre, gondola, foley, freno, respBus, lejos, mus]) sumar(lugar, c);
  soloEn(lugar, TRAMOS_LUGAR);

  // Cámara: clics de apagado y pitidos de encendido
  const camara = estereo(NV);
  for (const t of [2.6, 30.4]) { const s = mono2(clicCamara(azar(Math.round(t * 10)))); normalizar(s, NIVEL.clic, 'pico'); colocar(camara, s, t); }
  for (const t of [3.0, 31.0]) { const s = mono2(pitido()); normalizar(s, NIVEL.pitido, 'pico'); colocar(camara, s, t); }

  const mix = estereo(NV);
  sumar(mix, lugar); sumar(mix, camara); sumar(mix, narr.capa);
  { const f = S(0.002); for (let i = NV - f; i < NV; i++) { const g = (NV - i) / f; mix.L[i] *= g; mix.R[i] *= g; } }

  // Master: ganancia fija + limitador de pico real; medición propia y de ffmpeg
  let ganancia = P.LUFS_OBJETIVO - B.lufsIntegrado(mix);
  const salida = path.join(DIR_AUDIO, 'mezcla.wav');
  let lim, propio, tpPropio, ff = null;
  for (let pasada = 0; pasada < 6; pasada++) {
    const m = { L: Float32Array.from(mix.L), R: Float32Array.from(mix.R) };
    escalar(m, db(ganancia));
    lim = B.limitar(m, P.TECHO_DBTP);
    propio = B.lufsIntegrado(m);
    tpPropio = B.picoReal(m);
    B.escribirWav(salida, m);
    ff = SIN_FFMPEG ? null : B.medirFfmpeg(salida);
    const leido = ff ? ff.lufs : propio;
    console.log(`Pasada ${pasada + 1}: ganancia ${ganancia.toFixed(2)} dB, limitador hasta ${lim.maxDb.toFixed(1)} dB, propio ${propio.toFixed(2)} LUFS / ${tpPropio.toFixed(2)} dBTP${ff ? `, ffmpeg ${ff.lufs.toFixed(2)} LUFS / ${ff.dbtp.toFixed(2)} dBTP` : ''}`);
    if (Math.abs(leido - P.LUFS_OBJETIVO) <= 0.05 && (!ff || ff.dbtp <= -1.0)) break;
    ganancia += P.LUFS_OBJETIVO - leido;
  }

  const r3 = (x) => +x.toFixed(3);
  const palabras = {
    video: 'aerogenerador (prueba, 88.0 s)',
    generado: new Date().toISOString(),
    tiempo: 'segundos del video (88.0 s = 2640 cuadros a 30 fps)',
    nota: 'inicio = Whisper alineado sobre la toma de Qwen, colocado donde el guion pone el inicio. Cada frase va partida en renglones cortos (N2.1, N2.2…). cuadro = floor(t × 30).',
    voz: 'plancton, Qwen3-TTS local (corte de prueba; la versión publicada lleva voz humana y hay que volver a medir)',
    frases: narr.frases.flatMap(enRenglones).map((f) => ({
      id: f.id, texto: f.texto, renglones: [f.texto], rate: f.h.toma.rate, pausaRecortada: 0,
      inicio: r3(f.palabras[0].a), fin: r3(f.palabras[f.palabras.length - 1].b), tope: f.h.linea.termina,
      palabras: f.palabras.map((p) => ({ texto: p.texto, renglon: p.renglon, inicio: r3(p.a), fin: r3(p.b), cuadroInicio: Math.floor(p.a * FPS), cuadroFin: Math.floor(p.b * FPS), dice: p.dice })),
    })),
  };
  fs.writeFileSync(path.join(DIR_AUDIO, 'palabras.json'), JSON.stringify(palabras, null, 2));
  const total = B.contarNoCero(salida, [0, 1]).totalArchivo;
  fs.writeFileSync(path.join(DIR_AUDIO, 'mezcla-medidas.json'), JSON.stringify({
    generado: new Date().toISOString(), archivo: 'mezcla.wav', segundos: total / SR,
    propio: { lufs: r3(propio), dbtp: r3(tpPropio) }, ffmpeg: ff,
    limitador: { maxDb: r3(lim.maxDb), porcentajeMasDe3dB: r3(lim.masDe3), techoDbtp: P.TECHO_DBTP }, gananciaMaster: r3(ganancia), choques,
    narrador: narr.frases.map((f) => ({ id: f.h.linea.guion, rate: f.h.toma.rate, cabe: f.h.cabe, inicioHabla: r3(f.inicioHabla), finHabla: r3(f.finHabla), tope: f.h.linea.termina, sobra: r3(f.h.linea.termina - f.finHabla), compuerta: f.compuerta.map(r3) })),
  }, null, 2));
  console.log(`Listo en ${((Date.now() - t0) / 1000).toFixed(1)} s → ${path.relative(RAIZ, salida)} (${(total / SR).toFixed(3)} s)`);
}

main();
