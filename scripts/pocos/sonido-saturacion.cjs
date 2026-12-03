// Sonido de "Buzo de saturación" (canal pocos, modo prueba), 88.0 s. Todo en Node. Base: sonido-aerogenerador.cjs (copiado).
//
// Genera en public/audio/pocos/saturacion/: palabras.json (subtítulos de un renglón), mezcla.wav (88.0 s, 48 kHz estéreo,
// −14 LUFS, pico real ≤ −1 dBTP) y mezcla-medidas.json. La voz (voz-cruda/, plancton con Qwen3-TTS) la generan
// herramientas/qwen3tts/narrar_cinta_qwen.py (lineas.json) y scripts/dudas/alinear-palabras.py.
//
// Uso: npm run sonido:saturacion        (--sin-ffmpeg para saltar la medición con ffmpeg)
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const RAIZ = path.resolve(__dirname, '..', '..');
const DIR_AUDIO = path.join(RAIZ, 'public', 'audio', 'pocos', 'saturacion');
const CRUDA = path.join(DIR_AUDIO, 'voz-cruda');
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
// Línea de tiempo (guion.md de canales/pocos/videos/saturacion)
// ---------------------------------------------------------------------------------------------------------------
// [id, inicio, texto, tope] — tope = fin de la ventana del guion
// v3: textos en public/audio/pocos/saturacion/lineas.json; aquí [id, inicio, tope]. Si una frase se pasa, la siguiente se recorre.
const TEXTOS = JSON.parse(fs.readFileSync(path.join(DIR_AUDIO, 'lineas.json'), 'utf8')).lineas;
const SEPARACION = 0.12;
const NARR = [
  ['N1', 0.2, 2.42],
  ['N2', 3.3, 8.3],
  ['N3', 8.5, 13.9],
  ['N4', 14.1, 19.95],
  ['N5', 20.1, 25],
  ['N6', 25.2, 28.3],
  ['N7', 29.4, 34.65],
  ['N8', 35.4, 39.6],
  ['N9', 39.9, 46.1],
  ['N10', 46.3, 48.6],
  ['N11', 49.2, 54.4],
  ['N12', 54.6, 58.3],
  ['N13', 58.5, 61.95],
  ['N14', 62.1, 62.95],
  ['N15', 64.2, 66.4],
  ['N16', 66.5, 69.6],
  ['N17', 69.8, 76.8],
  ['N18', 77, 81.6],
  ['N19', 81.8, 87.2],
].map(([guion, inicio, termina]) => [guion, inicio, TEXTOS.find((l) => l.id === guion.toLowerCase()).texto, termina]).map(([guion, inicio, texto, termina]) => ({ id: guion.toLowerCase(), guion, inicio, texto, karaoke: [texto], termina, hueco: +(termina - inicio).toFixed(3) }));
// Donde la voz no puede sonar (clics, pitidos, silencio del narrador, corte final)
const PROHIBIDO = [
  { que: 'apagado y encendido 2.5–3.2', a: 2.5, b: 3.2 },
  { que: 'apagado y encendido 34.75–35.3', a: 34.75, b: 35.3 },
  { que: 'corte final', a: 88.0, b: 99 },
];
// Dónde existe el lugar (el resto es silencio de cámara apagada): [desde, hasta, fundido de entrada, fundido de salida]
const TRAMOS_LUGAR = [[0, 2.5, 0.003, 0.002], [3.2, 34.75, 0.15, 0.002], [35.3, 88.0, 0.15, 0.002]];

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
  throw new Error('voz-cruda/medidas.json falta o no coincide: regenerar con herramientas/qwen3tts/narrar_cinta_qwen.py (lineas.json, plancton_ref.wav) y scripts/dudas/alinear-palabras.py');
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
function rmsVentana(x, a, b) { let s = 0; const i0 = S(a), i1 = S(b); for (let i = i0; i < i1; i++) s += x[i] * x[i]; return Math.sqrt(s / (i1 - i0)); }

function capaMar(semilla) { // agua que envuelve: graves con vaivén lento
  const r = azar(semilla);
  const out = estereo(NV);
  for (const [k, x] of [out.L, out.R].entries()) {
    const a = ruido(NV, r); lp(a, 170, 0.8);
    const b = ruido(NV, r); bp(b, 420, 0.5);
    for (let i = 0; i < NV; i++) { const t = i / SR; x[i] = a[i] * (1 + 0.35 * Math.sin(2 * Math.PI * 0.11 * t + k)) + 0.12 * b[i] * (1 + 0.5 * Math.sin(2 * Math.PI * 0.19 * t + 2 * k)); }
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
// Efectos de foley (los del aerogenerador, más los de agua y la voz de helio)
// ---------------------------------------------------------------------------------------------------------------
const SALA_TORRE = B.hacerSala({ rt60: 1.1, pre: 0.008, largo: 1.6, semilla: 91, amortigua: 1.6, corte: 5200 });
const SALA_TUBO = SALA_TORRE;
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
function burbujas(r, dur) { // racimo de burbujas: tonos cortos que suben
  const n = S(dur); const y = new Float32Array(n + S(0.1));
  const k = Math.round(dur * 34);
  for (let j = 0; j < k; j++) {
    const t = Math.pow(r(), 0.8) * dur * 0.92, f0 = 180 + 620 * r() * r(), tau = 0.012 + 0.03 * r(), a = 0.25 + 0.75 * r();
    const s0 = S(t), m = S(tau * 4); let ph = 0;
    for (let i = 0; i < m && s0 + i < y.length; i++) { const u = i / SR; ph += (2 * Math.PI * f0 * (1 + 2.2 * u / (tau * 4))) / SR; y[s0 + i] += a * Math.sin(ph) * Math.exp(-u / tau) * Math.min(1, u / 0.002) * Math.sin(Math.PI * Math.min(1, 0.15 + t / dur)); }
  }
  const x = ruido(y.length, r); bp(x, 500, 0.6);
  for (let i = 0; i < y.length; i++) y[i] += 0.12 * x[i] * Math.sin(Math.PI * Math.min(1, i / n)) ** 0.7;
  return y;
}
function chapoteo(r, dur) {
  const y = burbujas(r, dur); const x = ruido(y.length, r); bp(x, 1300, 0.5);
  for (let i = 0; i < y.length; i++) y[i] += 0.5 * x[i] * Math.exp(-i / SR / 0.07);
  return y;
}
function zambullida(r) { // golpe de agua y cortina de burbujas que se despeja
  const n = S(2.2); const y = new Float32Array(n);
  B.golpeSeco(y, 0, { f0: 120, f1: 42, tau: 0.16, amp: 1.1 });
  const x = ruido(n, r); lp(x, 2600, 0.7);
  for (let i = 0; i < n; i++) { const u = i / SR; y[i] += x[i] * (1.1 * Math.exp(-u / 0.12) + 0.35 * Math.exp(-u / 0.6)); }
  const b = burbujas(r, 1.9); for (let i = 0; i < b.length && i < n; i++) y[i] += 0.8 * b[i];
  let z = 0; for (let i = 0; i < n; i++) { const fc = 300 + 5200 * Math.exp(-i / SR / 0.22); const k = 1 - Math.exp((-2 * Math.PI * fc) / SR); z += k * (y[i] - z); y[i] = z; } // se cierra como al hundir la cabeza
  return y;
}
function parloteoHelio(r) { // "voz" de helio sin palabras: sílabas agudas sintetizadas con formantes corridos
  const n = S(1.05); const y = new Float32Array(n);
  const sil = [[0.0, 0.13, 420, 900, 2900], [0.16, 0.11, 470, 1500, 3600], [0.3, 0.16, 520, 1100, 3100], [0.5, 0.1, 440, 700, 2700], [0.63, 0.14, 560, 1700, 3900], [0.8, 0.2, 480, 1000, 3000]];
  for (const [t0, d, f0, f1, f2] of sil) {
    let ph = 0; const m = S(d), s0 = S(t0);
    for (let i = 0; i < m && s0 + i < n; i++) {
      const u = i / m; const f = f0 * (1 + 0.12 * Math.sin(Math.PI * u) + 0.02 * Math.sin(2 * Math.PI * 6 * i / SR)); ph += (2 * Math.PI * f) / SR;
      let v = 0; for (let h = 1; h <= 12; h++) { const hz = h * f; const g = Math.exp(-(((hz - f1 * 1.3) / 420) ** 2)) + 0.6 * Math.exp(-(((hz - f2 * 1.2) / 600) ** 2)) + 0.15 / h; v += g * Math.sin(h * ph); }
      y[s0 + i] += v * Math.sin(Math.PI * u) ** 0.6 * (0.9 + 0.1 * r());
    }
  }
  bp(y, 1900, 0.3);
  return y;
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
const MUS_DB = [[0, -15], [2.5, -15], [3.2, -60], [3.35, -19], [27.6, -19], [28.2, -28], [29.2, -28], [29.5, -18], [34.75, -18], [35.4, -18], [47.2, -16], [48.2, -14], [49.0, -18], [62.6, -18], [63.1, -42], [66.2, -42], [66.4, -17], [75.4, -18], [76.2, -15], [80.2, -15], [81.5, -18], [86.8, -17], [88, -20]];
const BRILLO = [[0, 0.2], [2.6, 0.2], [2.7, 0.8], [48.2, 0.8], [48.5, 0.15], [66.3, 0.15], [76, 0.5], [88, 0.6]]; // se apaga bajo el agua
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
    console.log(`${h.linea.guion.padEnd(4)} ${h.cabe ? '   ' : '!! '}${f.inicioHabla.toFixed(2)}–${f.finHabla.toFixed(3)} (≤ ${h.linea.termina}) ${h.motivo}`);
  }
  {
    const ps = narr.frases.flatMap((f) => f.palabras.map((w) => [w.a, w.b])).sort((a, b) => a[0] - b[0]);
    const hs = [];
    for (let i = 1; i < ps.length; i++) { const g = ps[i][0] - ps[i - 1][1]; if (g > 0.8) hs.push(`${ps[i - 1][1].toFixed(2)}–${ps[i][0].toFixed(2)} (${g.toFixed(2)} s)`); }
    console.log('Huecos de voz > 0.8 s: ' + (hs.join(' | ') || 'ninguno'));
  }
  if (choques.length) console.warn('Choques del narrador:\n  ' + choques.join('\n  '));

  const r = azar(1207);
  const rnd = (a) => (r() - 0.5) * a;
  const tabla = (bus, tab) => { aplicarGanancia(bus, tab); return bus; };

  // ── Ambientes ─────────────────────────────────────────────────────────────────────────────────────────────────
  const tubo = zumbido(710, { f0: 55, armonicos: [[1, 1], [2, 0.6], [3, 0.35], [5, 0.15]], aire: 800, bpHz: 420, tonal: 180 });
  normalizarCapa(tubo, -17, 10, 25);
  tabla(tubo, [[3.2, 1], [32, 1], [32.6, 0.7], [34.75, 0.7], [35.3, 0.35], [48.3, 0.35], [48.5, 0], [88, 0]]);
  const mar = capaMar(703); // agua: graves con vaivén
  normalizarCapa(mar, -15, 50, 60);
  tabla(mar, [[0, 1], [2.5, 1], [2.6, 0], [35.2, 0], [35.4, 0.45], [40.9, 0.45], [41.9, 0.75], [48.4, 0.8], [48.5, 1.25], [50, 1], [62.9, 1], [63.2, 0.4], [66.2, 0.4], [66.4, 1], [88, 1]]);

  // ── Foley ─────────────────────────────────────────────────────────────────────────────────────────────────────
  const foley = estereo(NV);
  const T = SALA_TUBO, G = SALA_GONDOLA, LEJOS = B.SALA_LEJOS;
  const pon = (y, t, wet, nivel, sala, pan = 0) => { const s = espacio(y, { seco: 1, humedo: wet, sala, pan }); normalizar(s, nivel, 'pico'); colocar(foley, s, t); };
  const roce = (t, dur, dens, nivel) => pon(B.ropa(r, dur, dens), t, 0.15, nivel, G);
  const bajoAgua = (y, corte = 900) => { lp(y, corte, 0.7); return y; };
  const siseo = (dur, f, forma) => { const n = S(dur); const x = ruido(n, r); bp(x, f, 0.6); for (let i = 0; i < n; i++) x[i] *= forma(i / n); return x; };
  // Cámara del barco
  roce(3.6, 0.8, 70, -16); roce(5.5, 1.0, 110, -13);
  for (const t of [8.7, 9.3, 10.0]) pon(pasoRejilla(r), t, 0.3, -10 + rnd(2), T, rnd(0.3));
  for (const t of [11.0, 11.4]) pon(tunc(r), t, 0.4, -11, T, 0.2);
  pon(siseo(1.1, 4200, (u) => Math.sin(Math.PI * u) ** 2), 11.9, 0.2, -18, G, -0.3);
  for (const t of [14.2, 14.9, 15.6, 16.3]) pon(pasoRejilla(r), t, 0.3, -11 + rnd(2), T, rnd(0.3));
  pon(crujidoEstructura(r, 0.8), 17.4, 0.4, -15, T, 0.3);
  pon(chirrido(r, 0.6, 240, 330, 0.5), 20.6, 0.25, -13, G, 0.2);
  pon(siseo(0.5, 3600, (u) => (1 - u) ** 2), 21.2, 0.2, -12, G, 0.2);
  pon(pestillo(r), 21.5, 0.3, -8, G, 0.2);
  pon(chirrido(r, 0.4, 150, 220, 0.4), 22.5, 0.25, -16, G, 0.2);
  pon(mosqueton(r, false), 23.6, 0.3, -15, G, 0.1); // cubiertos en la charola
  for (const t of [25.2, 25.9, 26.6, 27.3]) pon(pasoRejilla(r), t, 0.3, -11 + rnd(2), T, rnd(0.3));
  // Voz de helio: parloteo agudo sin palabras (sintetizado, no es de nadie)
  pon(parloteoHelio(azar(55)), 28.22, 0.25, -7, G, 0.05);
  // Túnel, campana y casco
  roce(30.5, 1.1, 120, -12);
  for (const t of [30.6, 31.3]) pon(tunc(r), t, 0.4, -11, T, rnd(0.3));
  for (const t of [31.9, 32.5]) pon(pasoRejilla(r), t, 0.25, -11, G, rnd(0.3));
  pon(pestillo(r), 33.2, 0.2, -5, G); pon(clacFreno(r), 33.55, 0.15, -6, G);
  pon(siseo(0.9, 2600, (u) => (1 - u) ** 1.5), 33.7, 0.1, -13, G);
  // Bajada
  for (const t of [36.4, 38.2, 39.2]) pon(bajoAgua(crujidoEstructura(r, 1.0), 1200), t, 0.5, -12, T, rnd(0.6));
  for (let t = 35.5; t < 39.5; t += 0.9) pon(bajoAgua(burbujas(azar(Math.round(t * 100)), 0.7), 1800), t, 0.1, -19, G, rnd(0.8));
  // Escotilla del piso
  pon(pestillo(r), 40.3, 0.2, -8, G, -0.1); pon(pestillo(r), 40.65, 0.2, -9, G, 0.1);
  pon(chirrido(r, 0.9, 130, 210, 0.6), 40.9, 0.25, -11, G);
  pon(tapaTrampilla(r), 41.9, 0.4, -4, G);
  for (const t of [42.5, 43.4, 44.1, 45.0]) pon(chapoteo(azar(Math.round(t * 10)), 0.5), t, 0.2, t > 44 && t < 44.5 ? -9 : -15, G, rnd(0.5));
  roce(46.3, 1.0, 90, -14);
  // Zambullida
  pon(zambullida(azar(484)), 48.35, 0.2, -1, G);
  // Agua: botas en el lodo, volante de la válvula, lámpara, aleteo
  for (const t of [56.8, 57.5, 58.2]) { const y = new Float32Array(S(0.5)); B.golpeSeco(y, 0, { f0: 75, f1: 38, tau: 0.09, amp: 1 }); pon(y, t, 0.2, -8, T, rnd(0.3)); }
  for (const [t, d] of [[0.5, 0.7], [1.5, 0.6], [59.6, 0.8], [60.9, 0.9], [66.9, 0.7], [68.2, 0.8]]) pon(bajoAgua(chirrido(r, d, 170, 250, 0.7), 1400), t, 0.35, -10, T, 0.1);
  pon(clicCamara(r), 63.0, 0.0, -4, G); pon(clicCamara(r), 66.3, 0.0, -3, G);
  pon(bajoAgua(siseo(0.45, 700, (u) => Math.sin(Math.PI * u) * Math.abs(Math.sin(u * 26))), 1500), 66.45, 0.1, -9, G, 0.5); // pez que huye
  roce(70.8, 1.0, 40, -20);
  // Latido en lo negro
  for (let t = 63.25; t < 66.2; t += 0.78) for (const [d, a] of [[0, 1], [0.2, 0.6]]) { const y = new Float32Array(S(0.3)); B.golpeSeco(y, 0, { f0: 62, f1: 40, tau: 0.05, amp: a }); lp(y, 160, 0.7); pon(y, t + d, 0, a === 1 ? -7 : -11, G); }
  // Medusa que cruza: una nota de cristal
  { const n = S(3.2); const y = new Float32Array(n); for (let i = 0; i < n; i++) { const u = i / SR; y[i] = Math.sin((Math.PI * i) / n) ** 1.5 * (Math.sin(2 * Math.PI * 1318.5 * u) + 0.4 * Math.sin(2 * Math.PI * 1975.5 * u + 1)) * (0.8 + 0.2 * Math.sin(2 * Math.PI * 4.2 * u)); } pon(y, 78.2, 0.6, -20, SALA_TUBO, 0.2); }

  // ── Respirador (con casco: adelanto y desde 33.9): válvula que entra, burbujas que salen ───────────────────────
  const resp = estereo(NV);
  const ponR = (y, t, nivel, pan = 0) => { const s = espacio(y, { seco: 1, humedo: 0.05, sala: G, pan }); normalizar(s, nivel, 'activo', 20); colocar(resp, s, t); };
  const ciclo = (a, b, per, extra, agua) => {
    for (let t = a; t + per * 0.9 < b; t += per) {
      const x = B.soplo(r, { tipo: 'in', dur: per * 0.36, modo: 'boca', temblor: 0.03 });
      bp(x, 1500, 0.5);
      ponR(x, t, -15 + extra);
      if (agua) ponR(burbujas(azar(Math.round(t * 31)), per * 0.5), t + per * 0.42, -15 + extra, rnd(0.4));
      else { const y = B.soplo(r, { tipo: 'out', dur: per * 0.5, modo: 'boca', temblor: 0.03 }); lp(y, 1600, 0.7); ponR(y, t + per * 0.42, -17 + extra); }
    }
  };
  ciclo(0.05, 2.6, 2.4, 1, true);
  ciclo(35.5, 48.2, 3.4, -2, false);
  ciclo(49.4, 62.9, 3.4, 0, true);
  ciclo(63.1, 66.4, 3.0, 1, true);
  ciclo(66.8, 87.8, 3.6, -1, true);
  for (const t of [4.2, 7.4, 16.6, 24.4]) { const y = B.soplo(r, { tipo: 'out', dur: 1.2, modo: 'nariz', temblor: 0.03 }); lp(y, 2400, 0.7); ponR(y, t, -20); }

  // Bus del lugar
  const lugar = estereo(NV);
  const mus = musica();
  for (const c of [tubo, mar, foley, resp, mus]) sumar(lugar, c);
  soloEn(lugar, TRAMOS_LUGAR);

  const camara = estereo(NV);
  for (const t of [2.5, 34.75]) { const s = mono2(clicCamara(azar(Math.round(t * 10)))); normalizar(s, NIVEL.clic, 'pico'); colocar(camara, s, t); }
  for (const t of [2.82, 34.95]) { const s = mono2(pitido()); normalizar(s, NIVEL.pitido, 'pico'); colocar(camara, s, t); }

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
    video: 'saturacion (prueba, 88.0 s)',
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
