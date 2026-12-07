// Sonido de "Sobrepeso" (prueba), 88.0 s (Nadia Ruiz, sonido). Todo en Node, sin dependencias. Base: sonido-sobrepeso.cjs.
//
// Genera en public/audio/liminal/sobrepeso/: palabras.json, mezcla.wav (88.0 s, 48 kHz estéreo, −14 LUFS, pico ≤ −1 dBTP),
// mezcla-medidas.json. La voz (Mem con Qwen) va en voz-cruda-qwen/ (narrar_cinta_qwen.py a partir de voz-sobrepeso.json).
// Línea de tiempo: canales/liminal/cintas/sobrepeso/guion.md. Sin música. Uso: npm run sonido:sobrepeso [-- --sin-ffmpeg]
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const DIR_AUDIO = path.join(RAIZ, 'public', 'audio', 'liminal', 'sobrepeso');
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

const DUR = 88.0;
const PARAMS = { ...P.PARAMS, DUR, SILENCIO: [1e6, 1e6], FIN_PILA: 86.8, DESGARRO: [1e6, 1e6], DESAFINA_DESDE: 1e6, PILA_FRENO: [1e6, 1e6] };
const B = new Function(...Object.keys(PARAMS), `${P.codigo}
return { SR, FPS, N, S, db, aDb, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, filtrar, lp, hp, bp, espacio,
  SALA, SALA_LEJOS, rmsActivo, rmsPico, normalizar, lufsIntegrado, picoReal, leerWavMono, escribirWav, remuestrear,
  capaZumbido, soplo, paso, ropa, golpeSeco, rafaga, limitar, contarNoCero, medirFfmpeg, expediente };`)(...Object.values(PARAMS));
const { SR, FPS, S, db, azar, ruido, estereo, mono2, colocar, escalar, lp, hp, bp, espacio, SALA_LEJOS, normalizar, rmsActivo, lineal } = B;
const NV = B.N;
if (NV !== Math.round(DUR * SR)) throw new Error('la biblioteca no quedó en 88.0 s');
const VOZ_REF = P.VOZ_REF;


// ---------------------------------------------------------------------------------------------------------------
// Línea de tiempo (guion.md)
// ---------------------------------------------------------------------------------------------------------------
const REW_T = 3.0; // rebobinado 3.0–4.0
const CLAC_FIN = 86.6, CERO_FIN = 86.8;
const PARPADEOS = [0.5, 1.4, 2.2, 60.0, 60.2, 60.45];
const PUERTAS = [8.5, 13.2, 62.4, 80.2]; // abre, cierra, abre, cierra
const TIMBRE = 8.2, BOTON = 12.6, FRENON = 60.0;
const PASOS_OFICINA = [4.4, 8.1, 0.56];
const PASOS_ENTRA = [8.9, 9.4, 0.5];
const PASOS_SALEN = [74.2, 77.0, 0.62];
const TICS = [35.2, 36.6, 38.0, 40.0, 42.0, 44.0, 46.0];
const ALARMAS = [[0.1, 3.0], [60.05, 63.0]];
const RESPIRA = [2.2, 56.0];
const NIVEL = { // dB relativos a VOZ_REF; el narrador va a +2
  narrador: 2, cables: -17, pasos: -15, pasosSalen: -10, timbre: -15, puerta: -15, boton: -15, tic: -17, alarma: -16, respira: -15,
  golpe: -8, clacFinal: -8,
};
const TOPE_VOZ = 3.2;

const leerJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const VN = leerJson(path.join(DIR_AUDIO, 'voz-sobrepeso.json'));
const NARR = VN.lineas.map((l) => ({ id: l.id, guion: l.id.toUpperCase(), inicio: l.inicio, texto: l.texto, karaoke: [l.texto], termina: +(l.inicio + l.hueco).toFixed(2), hueco: l.hueco }));
const PROHIBIDO = [
  { que: 'rebobinado', a: REW_T, b: REW_T + 1 },
  { que: 'calla 57.0–60.0', a: 57.0, b: 60.0 },
  { que: 'calla 71.6–74.0', a: 71.6, b: 74.0 },
  { que: 'clac final', a: CLAC_FIN, b: DUR },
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
  return NARR.map((l) => {
    const tomas = [0, 1, 2].map((r) => toma(MED, l.id, r));
    let k = tomas.findIndex((t) => t.voz <= l.hueco);
    const cabe = k >= 0;
    if (!cabe) k = 2;
    return { linea: l, toma: tomas[k], cabe, motivo: `Rate ${k}${cabe ? '' : ' — NO CABE'}` };
  });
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
// Lugar
// ---------------------------------------------------------------------------------------------------------------
function curvaLuz() {
  const tabla = [[0, 0.55], [3.0, 0.55], [4.0, 0.5], [8.4, 0.5], [8.6, 1], [59.95, 1], [60.0, 0.4], [60.6, 0.9], [62.0, 0.75], [80.0, 0.75], [86.6, 0.75], [88, 0]];
  const nC = Math.ceil(DUR * FPS);
  const valores = Array.from({ length: nC }, (_, k) => lineal(tabla, k / FPS));
  const parpadeos = PARPADEOS.map((t) => ({ t, fin: t + 0.1, distancia: 12 }));
  return { valores, parpadeos, apagones: [], lref: 1, escala: 1, origen: 'curva propia por tramos (cabina)' };
}
function capaCables(r) { // zumbido grave de cables y poleas dentro de la cabina
  const x = new Float32Array(NV);
  const aire = ruido(NV, r); lp(aire, 300, 0.7); hp(aire, 40, 0.7);
  let ph = 0;
  for (let i = 0; i < NV; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (52 + 1.5 * Math.sin(2 * Math.PI * 0.07 * t))) / SR;
    x[i] = 0.8 * aire[i] * (1 + 0.3 * Math.sin(2 * Math.PI * 0.2 * t)) + 0.5 * Math.sin(ph) + 0.2 * Math.sin(2 * ph);
  }
  const sig = espacio(x, { seco: 0.7, humedo: 0.4, sala: SALA_LEJOS, pan: 0 });
  normalizar(sig, NIVEL.cables, 'activo', 20);
  const g = [[0, -90], [13.3, -90], [13.9, -6], [34, -3], [48, 2], [59.9, 3], [60.0, -90], [80.3, -90], [80.9, -8], [86.5, -8], [88, -8]];
  for (let i = 0; i < NV; i++) { const k = db(lineal(g, i / SR)); sig.L[i] *= k; sig.R[i] *= k; }
  return sig;
}

// ---------------------------------------------------------------------------------------------------------------
// Foley
// ---------------------------------------------------------------------------------------------------------------
function tick(r, f = 2400, amp = 1) { // metal contra metal
  const y = new Float32Array(S(0.25));
  B.golpeSeco(y, 0, { f0: f, f1: f * 0.9, tau: 0.01, amp: 0.4 * amp });
  B.golpeSeco(y, 0, { f0: f * 1.7, f1: f * 1.6, tau: 0.006, amp: 0.25 * amp });
  B.rafaga(y, 0, r, { tau: 0.004, amp: 0.6 * amp, bp: 4200, q: 1 });
  return espacio(y, { seco: 1, humedo: 0.12, pan: 0.05 });
}
function timbre() { // llegada del elevador: dos notas
  const y = new Float32Array(S(1.2));
  for (const [t0, f] of [[0, 880], [0.4, 660]]) for (let i = 0; i < S(0.75) && S(t0) + i < y.length; i++) {
    const t = i / SR;
    y[S(t0) + i] += Math.min(1, t / 0.004) * Math.exp(-t / 0.22) * (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(2 * Math.PI * f * 2.01 * t));
  }
  return espacio(y, { seco: 1, humedo: 0.3, sala: SALA_LEJOS, pan: 0.1 });
}
function puerta(r) { // hojas de acero que se deslizan 0.9 s y topan
  const n = S(1.1);
  const y = new Float32Array(n);
  const x = ruido(n, r); bp(x, 900, 0.6); bp(x, 1700, 0.5);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (150 + 40 * Math.sin(Math.PI * t / 0.9))) / SR;
    const env = Math.min(1, t / 0.08) * (t < 0.85 ? 1 : Math.exp(-(t - 0.85) / 0.02)) * (0.75 + 0.25 * Math.sin(2 * Math.PI * 5 * t));
    y[i] = env * (0.7 * x[i] + 0.3 * Math.sin(ph) + 0.1 * Math.sin(2 * ph));
  }
  B.golpeSeco(y, 0.86, { f0: 130, f1: 80, tau: 0.03, amp: 0.7 });
  B.rafaga(y, 0.86, r, { tau: 0.008, amp: 0.5, bp: 2400, q: 1 });
  return espacio(y, { seco: 1, humedo: 0.25, pan: 0.05 });
}
function boton(r) {
  const y = new Float32Array(S(0.2));
  B.rafaga(y, 0, r, { tau: 0.002, amp: 1, bp: 2200, q: 0.9 });
  B.golpeSeco(y, 0, { f0: 500, f1: 320, tau: 0.008, amp: 0.4 });
  return espacio(y, { seco: 1, humedo: 0.12, pan: 0.3 });
}
function alarma(dur) { // pitido intermitente de sobrepeso
  const y = new Float32Array(S(dur));
  for (let t0 = 0; t0 < dur - 0.05; t0 += 0.5) for (let i = 0; i < S(0.24) && S(t0) + i < y.length; i++) {
    const t = i / SR; const e = Math.min(1, t / 0.004) * Math.min(1, (0.24 - t) / 0.01);
    y[S(t0) + i] += e * (Math.sign(Math.sin(2 * Math.PI * 2300 * t)) * 0.4 + Math.sin(2 * Math.PI * 2300 * t) * 0.6);
  }
  lp(y, 5000, 0.7); hp(y, 800, 0.7);
  return espacio(y, { seco: 1, humedo: 0.15, pan: 0.2 });
}
function respiracion(r) { // lenta, cerca, detrás: inhala y exhala
  const n = S(2.4);
  const x = ruido(n, r); bp(x, 700, 0.6); hp(x, 180, 0.7);
  const y = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const inh = t < 0.9 ? Math.sin(Math.PI * t / 0.9) ** 2 * 0.6 : 0;
    const exh = t > 1.2 && t < 2.3 ? Math.sin(Math.PI * (t - 1.2) / 1.1) ** 2 : 0;
    y[i] = x[i] * (inh + exh) * (1 + 0.15 * Math.sin(2 * Math.PI * 9 * t));
  }
  lp(y, 1800, 0.7);
  return espacio(y, { seco: 0.8, humedo: 0.4, sala: SALA_LEJOS, pan: -0.3 });
}
function golpe(r) { // frenón: golpe metálico y vibración
  const y = new Float32Array(S(1.0));
  B.golpeSeco(y, 0, { f0: 95, f1: 45, tau: 0.09, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.05, amp: 0.7, lp: 800 });
  B.rafaga(y, 0, r, { tau: 0.012, amp: 0.7, bp: 1800, q: 0.9 });
  for (const d of [0.09, 0.19, 0.31]) B.rafaga(y, d, r, { tau: 0.01, amp: 0.3, bp: 2200, q: 1 });
  return espacio(y, { seco: 1, humedo: 0.3, pan: 0 });
}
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

  const curva = curvaLuz();
  const zumbido = B.capaZumbido(curva).capa;
  const cables = capaCables(azar(404));

  const r = azar(1112);
  const foley = estereo(NV);
  const caminar = ([a, b, p], nivel, extra = {}) => {
    for (let t = a; t <= b + 1e-6; t += p * (0.96 + 0.08 * r())) {
      const s = espacio(B.paso(r, { rechinido: 0.05 }), { seco: 1, humedo: 0.3, sala: SALA_LEJOS, pan: (r() - 0.5) * 0.1 });
      lp(s.L, 700, 0.7); lp(s.R, 700, 0.7); // alfombra
      const nv = typeof nivel === 'function' ? nivel(t) : nivel;
      normalizar(s, nv + (r() - 0.5) * 2, 'pico');
      colocar(foley, s, t);
    }
  };
  caminar(PASOS_OFICINA, NIVEL.pasos);
  caminar(PASOS_ENTRA, NIVEL.pasos + 2);
  caminar(PASOS_SALEN, (t) => NIVEL.pasosSalen - 10 * (t - PASOS_SALEN[0]) / (PASOS_SALEN[1] - PASOS_SALEN[0]));
  { const s = timbre(); normalizar(s, NIVEL.timbre, 'pico'); colocar(foley, s, TIMBRE); }
  for (const t of PUERTAS) { const s = puerta(r); normalizar(s, NIVEL.puerta, 'pico'); colocar(foley, s, t); }
  { const s = boton(r); normalizar(s, NIVEL.boton, 'pico'); colocar(foley, s, BOTON); }
  for (const t of TICS) { const s = tick(r, 2200, 0.8); normalizar(s, NIVEL.tic, 'pico'); colocar(foley, s, t); }
  for (const [a, b] of ALARMAS) {
    const s = alarma(b - a);
    normalizar(s, NIVEL.alarma, 'activo', 20);
    colocar(foley, s, a);
  }
  for (const t of RESPIRA) { const s = respiracion(r); normalizar(s, NIVEL.respira, 'activo', 20); colocar(foley, s, t); }
  { const s = golpe(r); normalizar(s, NIVEL.golpe, 'pico'); colocar(foley, s, FRENON); }

  const lugar = estereo(NV);
  sumar(lugar, zumbido); sumar(lugar, cables); sumar(lugar, foley);
  for (let i = 0; i < S(0.15); i++) { const g = 0.5 - 0.5 * Math.cos((Math.PI * i) / S(0.15)); lugar.L[i] *= g; lugar.R[i] *= g; }
  silenciar(lugar, [[REW_T, REW_T + 1.0], [CLAC_FIN + 0.012, DUR + 1]], 0.006);
  for (let i = S(REW_T + 1.0); i < S(REW_T + 1.15); i++) { const g = 0.5 - 0.5 * Math.cos((Math.PI * (i - S(REW_T + 1.0))) / S(0.15)); lugar.L[i] *= g; lugar.R[i] *= g; }
  silenciar(lugar, [[63.0, 63.0]], 0.006);

  const camara = estereo(NV);
  colocar(camara, NL.rebobinado(), REW_T);
  {
    const x = NL.clac(azar(8800), { grave: 95, cuerpo: 0.9, brillo: 2200, rebote: 0.016 });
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
    cinta: 'sobrepeso (prueba, 88.0 s)',
    generado: new Date().toISOString(),
    tiempo: 'segundos del video (88.0 s = 2640 cuadros a 30 fps)',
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
