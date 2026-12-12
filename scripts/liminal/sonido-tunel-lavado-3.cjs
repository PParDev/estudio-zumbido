// Sonido de "Túnel de lavado · Parte 3" (prueba), 93.5 s (Nadia Ruiz, sonido). Todo en Node, sin dependencias.
// Base: sonido-sobrepeso.cjs (voz, karaoke, master); lugar y foley nuevos.
//
// Genera en public/audio/liminal/tunel-lavado-3/: palabras.json (con "fuerte": true en la palabra en negritas),
// mezcla.wav (93.5 s, 48 kHz estéreo, −14 LUFS, pico ≤ −1 dBTP), mezcla-medidas.json.
// La voz (Mem con Qwen) va en voz-cruda-qwen/ (narrar_cinta_qwen.py en el laptop a partir de voz-tunel-lavado-3.json;
// el json sale de scripts/liminal/_voz-tl3-lineas.cjs). Línea de tiempo: canales/liminal/cintas/tunel-lavado-3/guion.md.
// Sin música. Uso: npm run sonido:tunel-lavado-3 [-- --sin-ffmpeg]
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const DIR_AUDIO = path.join(RAIZ, 'public', 'audio', 'liminal', 'tunel-lavado-3');
const CRUDA = path.join(DIR_AUDIO, 'voz-cruda-qwen');
const SIN_FFMPEG = process.argv.includes('--sin-ffmpeg');

const FN = path.join(__dirname, 'sonido-turno-siguiente-narrado.cjs');
const fuenteN = fs.readFileSync(FN, 'utf8');
if (!/\nmain\(\);\s*$/.test(fuenteN)) throw new Error('sonido-turno-siguiente-narrado.cjs cambió: ya no termina en "main();"');
const NL = new Function('require', '__dirname', '__filename', 'process',
  `${fuenteN.replace(/\nmain\(\);\s*$/, '\n')}\nreturn { P, clac, rebobinado, habla, karaoke, REW };`,
)(require, __dirname, FN, process);
const P = NL.P;

const DUR = 93.5;
const PARAMS = { ...P.PARAMS, DUR, SILENCIO: [1e6, 1e6], FIN_PILA: 92.3, DESGARRO: [1e6, 1e6], DESAFINA_DESDE: 1e6, PILA_FRENO: [1e6, 1e6] };
const B = new Function(...Object.keys(PARAMS), `${P.codigo}
return { SR, FPS, N, S, db, aDb, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, filtrar, lp, hp, bp, espacio,
  SALA, SALA_LEJOS, rmsActivo, rmsPico, normalizar, lufsIntegrado, picoReal, leerWavMono, escribirWav, remuestrear,
  capaZumbido, soplo, paso, ropa, golpeSeco, rafaga, limitar, contarNoCero, medirFfmpeg, expediente };`)(...Object.values(PARAMS));
const { SR, FPS, S, db, azar, ruido, estereo, mono2, colocar, escalar, lp, hp, bp, espacio, SALA_LEJOS, normalizar, rmsActivo, lineal } = B;
const NV = B.N;
if (NV !== Math.round(DUR * SR)) throw new Error('la biblioteca no quedó en 93.5 s');
const VOZ_REF = P.VOZ_REF;

// ---------------------------------------------------------------------------------------------------------------
// Línea de tiempo (guion.md)
// ---------------------------------------------------------------------------------------------------------------
const REW_T = 3.0; // rebobinado 3.0–4.0
const CLAC_FIN = 92.5, CERO_FIN = 92.8;
const T_CLAC_PUERTA = 8.4, T_SALIDA = 72.4;
const NIVEL = { // dB relativos a VOZ_REF; el narrador va a +2
  narrador: 2, motor: -16, banda: -19, chorros: -18, espuma: -26, cepillos: -15, secadores: -19,
  respira: -16, tics: -26, seguro: -14, gotas: -23, panel: -26, lamparas: -27, roce: -17, clacFinal: -8,
  clacPuerta: -11, aviso: -24, tiron: -9, pasoC: -14, pasos: -12,
};
const TOPE_VOZ = 3.2;

const leerJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const VN = leerJson(path.join(DIR_AUDIO, 'voz-tunel-lavado-3.json'));
const NARR = VN.lineas.map((l) => ({ id: l.id, guion: l.id.toUpperCase(), inicio: l.inicio, texto: l.texto, karaoke: [l.texto], termina: +(l.inicio + l.hueco).toFixed(2), hueco: l.hueco, fuerte: l.fuerte }));
const PROHIBIDO = [
  { que: 'rebobinado', a: REW_T, b: REW_T + 1 },
  { que: 'clac de la puerta 8.4', a: 8.3, b: 8.8 },
  { que: 'silencio 65.5–68.5', a: 65.5, b: 68.5 },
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
    pal = pal.map((p, k) => ({ ...p, a: t0 + p.a, b: t0 + p.b, fuerte: k === h.linea.fuerte }));
    frases.push({ h, t0, inicioHabla: h.linea.inicio, finHabla: h.linea.inicio + t.voz, compuerta: [t0 + a / SR, t0 + b / SR], palabras: pal });
  }
  return { capa, frases };
}

// ---------------------------------------------------------------------------------------------------------------
// Capas continuas (cada una: señal estéreo normalizada + tabla de ganancia en dB por tiempo)
// ---------------------------------------------------------------------------------------------------------------
function ganancia(bus, tabla) { for (let i = 0; i < NV; i++) { const k = db(lineal(tabla, i / SR)); bus.L[i] *= k; bus.R[i] *= k; } }
function sumar(dst, src, g = 1) { for (let i = 0; i < NV; i++) { dst.L[i] += src.L[i] * g; dst.R[i] += src.R[i] * g; } }
function cero(bus, a, b) { for (let i = Math.max(0, S(a)); i < Math.min(bus.L.length, S(b)); i++) { bus.L[i] = 0; bus.R[i] = 0; } }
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
const FIN_LAVA = T_SALIDA; // 72.4: sales a la gasolinera
function capaMotor(r) { // ralentí de sedán: pulsos de encendido graves
  const x = new Float32Array(NV);
  const base = ruido(NV, r); lp(base, 180, 0.7);
  let ph = 0;
  for (let i = 0; i < NV; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (23.5 + 0.9 * Math.sin(2 * Math.PI * 0.31 * t) + 0.4 * Math.sin(2 * Math.PI * 1.7 * t))) / SR;
    let v = 0;
    for (let k = 1; k <= 9; k++) v += Math.sin(k * ph + 0.3 * k) / Math.pow(k, 1.15);
    x[i] = v * (0.85 + 0.15 * Math.sin(2 * Math.PI * 0.9 * t)) + 0.6 * base[i];
  }
  lp(x, 420, 0.7); hp(x, 20, 0.7);
  const sig = espacio(x, { seco: 0.9, humedo: 0.2, sala: SALA_LEJOS, pan: 0 });
  normalizar(sig, NIVEL.motor, 'activo', 20);
  ganancia(sig, [[0, -10], [2.9, -10], [3.0, -90], [4.0, -90], [4.2, -2], [72.2, -3], [72.8, -9], [80, -9], [84, -14], [92.4, -14], [92.5, -90], [93.5, -90]]);
  return sig;
}
function capaBanda(r) { // retumbo de la banda y cadena: lejana en el adelanto, parada 4–34.4, andando 34.4–72.0
  const x = ruido(NV, r); lp(x, 85, 0.8);
  const y = new Float32Array(NV);
  for (let i = 0; i < NV; i++) { const t = i / SR; y[i] = x[i] * (1 + 0.4 * Math.sin(2 * Math.PI * 1.9 * t)); }
  for (let t = 0; t < FIN_LAVA; t += 0.44 + 0.03 * r()) {
    B.golpeSeco(y, t, { f0: 160, f1: 90, tau: 0.012, amp: 0.25 * (0.6 + 0.8 * r()) });
    B.rafaga(y, t, r, { tau: 0.004, amp: 0.15, bp: 1400, q: 0.9 });
  }
  const sig = espacio(y, { seco: 1, humedo: 0.15, sala: SALA_LEJOS, pan: 0 });
  normalizar(sig, NIVEL.banda, 'activo', 20);
  ganancia(sig, [[0, -9], [2.9, -9], [3.0, -90], [20, -90], [21, -6], [47.5, -6], [48, 0], [58, 0], [62, -5], [65.5, -8], [68.5, -8], [72.3, -8], [72.4, -90], [93.5, -90]]);
  return sig;
}
function capaChorros(r) {
  const x = ruido(NV, r); hp(x, 1400, 0.7); bp(x, 4200, 0.35);
  const y = new Float32Array(NV);
  for (let i = 0; i < NV; i++) { const t = i / SR; y[i] = x[i] * (1 + 0.25 * Math.sin(2 * Math.PI * 3.1 * t) + 0.15 * Math.sin(2 * Math.PI * 7.3 * t)); }
  const sig = espacio(y, { seco: 0.9, humedo: 0.3, sala: SALA_LEJOS, pan: 0 });
  normalizar(sig, NIVEL.chorros, 'activo', 20);
  ganancia(sig, [[0, -90], [47.8, -90], [48.2, -2], [58, -2], [60.5, -90], [93.5, -90]]);
  return sig;
}
function capaEspuma(r) { // siseo suave de la espuma (solo con el lavado andando)
  const x = ruido(NV, r); bp(x, 1300, 0.4); lp(x, 3500, 0.7);
  const y = new Float32Array(NV);
  for (let i = 0; i < NV; i++) { const t = i / SR; y[i] = x[i] * (0.7 + 0.3 * Math.sin(2 * Math.PI * 0.45 * t)); }
  const sig = espacio(y, { seco: 0.9, humedo: 0.25, sala: SALA_LEJOS, pan: 0.1 });
  normalizar(sig, NIVEL.espuma, 'activo', 20);
  ganancia(sig, [[0, -90], [47.8, -90], [48.5, 0], [62, -6], [65, -14], [72.3, -14], [72.4, -90], [93.5, -90]]);
  return sig;
}
function capaCepillos(r) { // cilindros golpeando la lámina
  const x = ruido(NV, r); lp(x, 650, 0.7);
  const mid = ruido(NV, r); bp(mid, 1700, 0.5);
  const y = new Float32Array(NV);
  for (let i = 0; i < NV; i++) {
    const t = i / SR;
    const e = Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * 2.3 * t), 3) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.37 * t));
    y[i] = (x[i] + 0.35 * mid[i]) * (0.25 + e);
  }
  for (let t = 48.2; t < 66; t += 0.55 + 0.4 * r()) {
    B.golpeSeco(y, t, { f0: 140, f1: 60, tau: 0.04, amp: 0.7 * (0.6 + 0.6 * r()) });
    B.rafaga(y, t, r, { tau: 0.03, amp: 0.5, bp: 1100, q: 0.7 });
  }
  const sig = espacio(y, { seco: 1, humedo: 0.25, sala: SALA_LEJOS, pan: 0 });
  normalizar(sig, NIVEL.cepillos, 'activo', 20);
  ganancia(sig, [[0, -90], [47.9, -90], [48.2, 0], [57.5, 0], [63, -14], [66, -90], [93.5, -90]]);
  return sig;
}
function capaSecadores(r) { // soplador de aire con zumbido de turbina, 41–51
  const x = ruido(NV, r); bp(x, 700, 0.5); lp(x, 2200, 0.7);
  let ph = 0;
  for (let i = 0; i < NV; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (210 + 25 * Math.sin(2 * Math.PI * 0.8 * t))) / SR;
    x[i] = x[i] + 0.35 * Math.sin(ph) + 0.15 * Math.sin(2 * ph);
  }
  const sig = espacio(x, { seco: 0.9, humedo: 0.25, sala: SALA_LEJOS, pan: 0 });
  normalizar(sig, NIVEL.secadores, 'activo', 20);
  ganancia(sig, [[0, -90], [68.2, -90], [68.8, 0], [72.2, 0], [72.4, -90], [93.5, -90]]);
  return sig;
}
function capaPanel(r) { // zumbido del panel de la entrada: más brillante cuando se desespera (48–58)
  const x = new Float32Array(NV);
  const aire = ruido(NV, r); bp(aire, 3000, 0.9);
  for (let i = 0; i < NV; i++) {
    const t = i / SR;
    x[i] = Math.sin(2 * Math.PI * 120 * t) + 0.45 * Math.sin(2 * Math.PI * 240 * t) + 0.15 * Math.sin(2 * Math.PI * 360 * t) + 0.12 * aire[i] * (1 + Math.sin(2 * Math.PI * 120 * t));
  }
  const sig = espacio(x, { seco: 0.9, humedo: 0.2, sala: SALA_LEJOS, pan: 0.2 });
  normalizar(sig, NIVEL.panel, 'activo', 20);
  ganancia(sig, [[0, -3], [2.9, -3], [3.0, -90], [4.2, -10], [19.8, -10], [20.3, 0], [47.8, 0], [48.3, 3], [58, 3], [58.8, -8], [72.3, -8], [72.4, -90], [93.5, -90]]);
  return sig;
}
function capaLamparas(r) { // lámparas de la gasolinera: zumbido a 100 Hz con aire de noche
  const x = new Float32Array(NV);
  const aire = ruido(NV, r); bp(aire, 2400, 0.8);
  for (let i = 0; i < NV; i++) {
    const t = i / SR;
    x[i] = Math.sin(2 * Math.PI * 100 * t) + 0.5 * Math.sin(2 * Math.PI * 200 * t) + 0.2 * Math.sin(2 * Math.PI * 300 * t) + 0.18 * aire[i];
  }
  const sig = espacio(x, { seco: 0.9, humedo: 0.25, sala: SALA_LEJOS, pan: 0 });
  normalizar(sig, NIVEL.lamparas, 'activo', 20);
  ganancia(sig, [[0, -90], [72.3, -90], [72.9, 0], [92.4, 0], [92.5, -90], [93.5, -90]]);
  return sig;
}

// ---------------------------------------------------------------------------------------------------------------
// Foley suelto
// ---------------------------------------------------------------------------------------------------------------
function golpeTecho(r, sordo = 1) { // golpe en el techo del coche: lámina y forro
  const y = new Float32Array(S(1.6));
  B.golpeSeco(y, 0, { f0: 120, f1: 52, tau: 0.13, amp: 1 });
  B.golpeSeco(y, 0.002, { f0: 240, f1: 160, tau: 0.05, amp: 0.4 });
  B.rafaga(y, 0, r, { tau: 0.07, amp: 0.7, lp: 500 });
  B.rafaga(y, 0, r, { tau: 0.012, amp: 0.5 / sordo, bp: 1300, q: 0.8 });
  B.rafaga(y, 0.012, r, { tau: 0.25, amp: 0.12, bp: 380, q: 6 }); // retumbo de la lámina
  for (const d of [0.1, 0.23]) B.golpeSeco(y, d, { f0: 100, f1: 60, tau: 0.05, amp: 0.15 });
  if (sordo > 1) lp(y, 900, 0.7);
  return espacio(y, { seco: 1, humedo: 0.3, sala: SALA_LEJOS, pan: 0 });
}
function pasoTecho(r, pan = 0) { // pie mojado sobre la lámina, con el forro que cede
  const y = new Float32Array(S(0.9));
  B.golpeSeco(y, 0, { f0: 95, f1: 48, tau: 0.06, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.05, amp: 0.55, lp: 350 });
  B.rafaga(y, 0.015, r, { tau: 0.1, amp: 0.4, bp: 650, q: 0.6 }); // chapoteo
  B.rafaga(y, 0.25 + 0.05 * r(), r, { tau: 0.06, amp: 0.25, bp: 800, q: 0.7 }); // despegue
  const d = 0.35, f = 170;
  let ph = 0;
  for (let i = 0; i < S(d); i++) { // tela que se estira
    const u = i / S(d);
    ph += (2 * Math.PI * f * (1 - 0.25 * u)) / SR;
    const j = S(0.04) + i;
    if (j < y.length) y[j] += 0.18 * Math.sin(Math.PI * u) * (Math.sin(ph) + 0.4 * Math.sin(2 * ph)) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 22 * (i / SR)));
  }
  lp(y, 1100, 0.7);
  return espacio(y, { seco: 1, humedo: 0.3, sala: SALA_LEJOS, pan: pan + (r() - 0.5) * 0.1 });
}
function respiracion(r) {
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
function tic(r, f = 2200, amp = 1) { // tambor del parcial: trinquete
  const y = new Float32Array(S(0.12));
  B.golpeSeco(y, 0, { f0: f, f1: f * 0.9, tau: 0.006, amp: 0.4 * amp });
  B.rafaga(y, 0, r, { tau: 0.003, amp: 0.6 * amp, bp: 4200, q: 1 });
  return espacio(y, { seco: 1, humedo: 0.08, pan: 0.1 });
}
function seguro(r) { // botón de seguro de puerta: clic y tope
  const y = new Float32Array(S(0.25));
  B.rafaga(y, 0, r, { tau: 0.002, amp: 1, bp: 2400, q: 0.9 });
  B.golpeSeco(y, 0, { f0: 520, f1: 330, tau: 0.008, amp: 0.4 });
  B.rafaga(y, 0.028, r, { tau: 0.003, amp: 0.55, bp: 3200, q: 1 });
  B.golpeSeco(y, 0.028, { f0: 380, f1: 260, tau: 0.01, amp: 0.25 });
  return espacio(y, { seco: 1, humedo: 0.12, pan: 0.3 });
}
function clancBanda(r) { // el coche cae en la banda
  const y = new Float32Array(S(1.4));
  B.golpeSeco(y, 0, { f0: 210, f1: 70, tau: 0.09, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.015, amp: 0.8, bp: 1800, q: 0.8 });
  B.rafaga(y, 0.02, r, { tau: 0.2, amp: 0.25, bp: 420, q: 5 });
  B.golpeSeco(y, 0.12, { f0: 160, f1: 70, tau: 0.05, amp: 0.4 });
  return espacio(y, { seco: 1, humedo: 0.3, pan: 0 });
}
function tiras(r) { // cortina de tiras de plástico sobre el coche
  const y = new Float32Array(S(2.2));
  for (let t = 0; t < 1.9; t += 0.02 + 0.05 * r()) {
    const env = Math.sin(Math.PI * Math.min(1, t / 1.9)) ** 0.7;
    B.rafaga(y, t, r, { tau: 0.012 + 0.02 * r(), amp: 0.5 * env * (0.4 + 0.8 * r()), bp: 2500 + 1500 * r(), q: 0.7 });
  }
  return espacio(y, { seco: 1, humedo: 0.2, pan: 0 });
}
function impresora(r) { // impresora térmica del kiosco: motorcito y trama
  const y = new Float32Array(S(1.3));
  let ph = 0;
  for (let i = 0; i < S(0.95); i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (700 + 280 * (t / 0.95))) / SR;
    y[i] += 0.3 * Math.min(1, t / 0.03) * Math.min(1, (0.95 - t) / 0.05) * Math.sign(Math.sin(ph)) * 0.5;
  }
  for (let t = 0.02; t < 0.93; t += 0.045) B.rafaga(y, t, r, { tau: 0.008, amp: 0.45, bp: 3000, q: 0.9 });
  B.rafaga(y, 1.0, r, { tau: 0.006, amp: 0.9, bp: 2000, q: 0.8 }); // cuchilla
  B.golpeSeco(y, 1.0, { f0: 600, f1: 400, tau: 0.012, amp: 0.4 });
  bp(y, 2200, 0.35);
  return espacio(y, { seco: 1, humedo: 0.2, pan: 0.5 });
}
function gota(r) { // gota que cae en la espuma o en el techo
  const y = new Float32Array(S(0.4));
  const f = 900 + 500 * r();
  for (let i = 0; i < S(0.3); i++) { const t = i / SR; y[i] += Math.exp(-t / 0.05) * Math.min(1, t / 0.001) * Math.sin(2 * Math.PI * f * (1 + 1.5 * t) * t); }
  B.rafaga(y, 0, r, { tau: 0.004, amp: 0.3, bp: 3000, q: 0.8 });
  return espacio(y, { seco: 1, humedo: 0.25, sala: SALA_LEJOS, pan: (r() - 0.5) * 0.6 });
}
function crujido(r, dur = 1.6) { // el forro y la lámina cediendo despacio
  const y = new Float32Array(S(dur));
  let ph = 0, ag = 1, t0g = 0;
  for (let i = 0; i < y.length; i++) {
    const t = i / SR;
    if (t - t0g > 0.02 + 0.03 * r()) { t0g = t; ag = r() < 0.55 ? 1 : 0.15; }
    ph += (2 * Math.PI * (130 - 28 * (t / dur) + 6 * Math.sin(2 * Math.PI * 4 * t))) / SR;
    const saw = ((ph / (2 * Math.PI)) % 1) * 2 - 1;
    y[i] = Math.sin(Math.PI * t / dur) ** 1.5 * ag * saw;
  }
  bp(y, 420, 1.2);
  return espacio(y, { seco: 0.9, humedo: 0.3, sala: SALA_LEJOS, pan: 0 });
}
function roce(r, dur) { // dedo-seguro que sube: plástico contra metal, a tirones lentos
  const y = new Float32Array(S(dur + 0.2));
  const x = ruido(y.length, r); bp(x, 1700, 2); hp(x, 700, 0.7);
  let ag = 0, tg = 0;
  for (let i = 0; i < S(dur); i++) {
    const t = i / SR;
    if (t - tg > 0.05 + 0.1 * r()) { tg = t; ag = r() < 0.5 ? 1 : 0.2; }
    const e = Math.sin(Math.PI * t / dur) ** 0.8;
    y[i] = x[i] * e * (0.35 + 0.65 * ag);
  }
  B.rafaga(y, dur - 0.01, r, { tau: 0.003, amp: 0.9, bp: 2600, q: 0.9 }); // tope arriba
  B.golpeSeco(y, dur - 0.01, { f0: 420, f1: 300, tau: 0.008, amp: 0.35 });
  return espacio(y, { seco: 1, humedo: 0.1, pan: 0.35 });
}
function relé(r) {
  const y = new Float32Array(S(0.15));
  B.rafaga(y, 0, r, { tau: 0.003, amp: 1, bp: 1500, q: 1 });
  B.golpeSeco(y, 0, { f0: 800, f1: 600, tau: 0.006, amp: 0.4 });
  return espacio(y, { seco: 1, humedo: 0.1, pan: 0.15 });
}
function golpeParo(r) { // la banda y los cepillos se paran de golpe
  const y = new Float32Array(S(1.2));
  B.golpeSeco(y, 0, { f0: 100, f1: 42, tau: 0.12, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.05, amp: 0.7, lp: 700 });
  B.rafaga(y, 0, r, { tau: 0.01, amp: 0.5, bp: 1800, q: 0.9 });
  return espacio(y, { seco: 1, humedo: 0.3, pan: 0 });
}

function palma(r, pan) { // espuma que se aplasta contra el vidrio: chasquido húmedo, crujido de burbujas y chirrido breve
  const y = new Float32Array(S(1.5));
  B.golpeSeco(y, 0, { f0: 180, f1: 90, tau: 0.03, amp: 0.5 });
  B.rafaga(y, 0, r, { tau: 0.03, amp: 0.8, bp: 1500, q: 0.7 });
  B.rafaga(y, 0.015, r, { tau: 0.12, amp: 0.35, bp: 3200, q: 0.6 });
  for (let t = 0.03, n = 0; t < 1.1; n++) { // burbujas que revientan, cada vez más espaciadas
    B.rafaga(y, t, r, { tau: 0.002 + 0.003 * r(), amp: 0.5 * Math.exp(-t / 0.45) * (0.4 + 0.8 * r()), bp: 2500 + 3000 * r(), q: 1 });
    t += 0.012 + 0.03 * r() + t * 0.05;
  }
  { const d = 0.5; let ph = 0; for (let i = 0; i < S(d); i++) { const u = i / S(d); ph += (2 * Math.PI * (1250 + 250 * u)) / SR; const j = S(0.06) + i; y[j] += 0.14 * Math.sin(Math.PI * u) ** 2 * Math.sin(ph) * (0.6 + 0.4 * r()); } }
  return espacio(y, { seco: 1, humedo: 0.2, pan });
}
function nudillos(r) { // un golpe con los nudillos en vidrio
  const y = new Float32Array(S(0.9));
  B.golpeSeco(y, 0, { f0: 700, f1: 420, tau: 0.01, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.003, amp: 0.9, bp: 2600, q: 0.8 });
  B.golpeSeco(y, 0, { f0: 150, f1: 90, tau: 0.04, amp: 0.7 });
  for (let i = 0; i < S(0.5); i++) { const t = i / SR; y[i] += 0.18 * Math.exp(-t / 0.12) * Math.sin(2 * Math.PI * 1900 * t) + 0.1 * Math.exp(-t / 0.09) * Math.sin(2 * Math.PI * 3100 * t); }
  return espacio(y, { seco: 1, humedo: 0.25, sala: SALA_LEJOS, pan: 0.35 });
}
function manija(r, dur) { // palanca interior que se levanta sola: chirrido de plástico y resorte, tope al final
  const y = new Float32Array(S(dur + 0.3));
  const x = ruido(y.length, r); bp(x, 1200, 1.6); hp(x, 500, 0.7);
  let ag = 0, tg = 0;
  for (let i = 0; i < S(dur); i++) {
    const t = i / SR;
    if (t - tg > 0.04 + 0.08 * r()) { tg = t; ag = r() < 0.6 ? 1 : 0.2; }
    y[i] = x[i] * Math.sin(Math.PI * t / dur) ** 1.2 * (0.3 + 0.7 * ag);
  }
  for (let t = 0.05; t < dur; t += 0.11) B.rafaga(y, t, r, { tau: 0.002, amp: 0.35, bp: 2200, q: 1 });
  B.golpeSeco(y, dur, { f0: 380, f1: 260, tau: 0.01, amp: 0.4 });
  return espacio(y, { seco: 1, humedo: 0.12, pan: 0.4 });
}
function clacPuerta(r) { // el pestillo de la puerta suelta: clac metálico y golpe amortiguado
  const y = new Float32Array(S(0.6));
  B.golpeSeco(y, 0, { f0: 260, f1: 110, tau: 0.03, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.004, amp: 1, bp: 2200, q: 0.8 });
  B.rafaga(y, 0.02, r, { tau: 0.012, amp: 0.5, bp: 900, q: 0.8 });
  B.golpeSeco(y, 0.05, { f0: 180, f1: 100, tau: 0.02, amp: 0.35 });
  return espacio(y, { seco: 1, humedo: 0.15, pan: 0.4 });
}
function sello(r) { // el sello de goma de la puerta que se despega
  const y = new Float32Array(S(0.9));
  const x = ruido(y.length, r); bp(x, 900, 0.6); lp(x, 2400, 0.7);
  for (let i = 0; i < y.length; i++) { const t = i / SR; y[i] = x[i] * Math.sin(Math.PI * Math.min(1, t / 0.8)) ** 1.5 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 17 * t)); }
  return espacio(y, { seco: 1, humedo: 0.15, pan: 0.4 });
}
function aviso(r) { // aviso de puerta abierta de los 90: tin-tin-tin suave, cada ~0.55 s
  const y = new Float32Array(S(3.4));
  for (let t = 0; t < 3.2; t += 0.55) {
    for (const k of [0, 0.14, 0.28]) for (let i = 0; i < S(0.12); i++) {
      const tt = i / SR, j = S(t + k) + i;
      if (j < y.length) y[j] += Math.min(1, tt / 0.002) * Math.exp(-tt / 0.03) * (Math.sin(2 * Math.PI * 2093 * tt) + 0.25 * Math.sin(2 * Math.PI * 4186 * tt)) * (k === 0.14 ? 0.85 : 1);
    }
  }
  return espacio(y, { seco: 1, humedo: 0.2, sala: SALA_LEJOS, pan: 0.2 });
}

function tiron(r) { // la puerta jalada desde afuera: golpe sordo de pestillo y chirrido de sello
  const y = new Float32Array(S(0.6));
  B.golpeSeco(y, 0, { f0: 200, f1: 90, tau: 0.04, amp: 0.9 });
  B.rafaga(y, 0, r, { tau: 0.01, amp: 0.7, bp: 1100, q: 0.8 });
  B.rafaga(y, 0.03, r, { tau: 0.08, amp: 0.3, bp: 500, q: 4 });
  B.rafaga(y, 0.06, r, { tau: 0.12, amp: 0.15, bp: 1500, q: 1.5 });
  return espacio(y, { seco: 1, humedo: 0.15, pan: 0.4 });
}
function pasoConcreto(r, pan = 0) { // tu zapato en el concreto de la gasolinera
  const y = new Float32Array(S(0.4));
  B.golpeSeco(y, 0, { f0: 130, f1: 62, tau: 0.03, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.02, amp: 0.6, lp: 600 });
  B.rafaga(y, 0.004, r, { tau: 0.005, amp: 0.3, bp: 2600, q: 0.9 }); // arenilla
  return espacio(y, { seco: 1, humedo: 0.12, pan });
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
  if (choques.length) console.warn('Choques del narrador:\n  ' + choques.join('\n  '));

  const r = azar(3317);
  const lugar = estereo(NV);
  sumar(lugar, capaMotor(azar(11)));
  sumar(lugar, capaBanda(azar(13)));
  sumar(lugar, capaChorros(azar(14)));
  sumar(lugar, capaEspuma(azar(15)));
  sumar(lugar, capaCepillos(azar(16)));
  sumar(lugar, capaSecadores(azar(17)));
  sumar(lugar, capaPanel(azar(18)));
  sumar(lugar, capaLamparas(azar(19)));

  const foley = estereo(NV);
  const poner = (s, nivel, t, modo = 'pico') => { normalizar(s, nivel, modo, 20); colocar(foley, s, t); };
  // adelanto (0–3): aviso de puerta abierta
  poner(aviso(r), NIVEL.aviso, 0.0, 'activo');
  // 4–12: aviso, te estiras, jalas; clac al primer seguro a 8.4 (el aviso sigue)
  poner(aviso(r), NIVEL.aviso, 4.2, 'activo');
  poner(roce(r, 0.5), NIVEL.roce - 3, 6.5, 'activo');
  poner(manija(r, 1.1), NIVEL.roce + 2, 7.2, 'activo');
  poner(clacPuerta(r), NIVEL.clacPuerta, T_CLAC_PUERTA);
  poner(sello(r), NIVEL.roce - 4, T_CLAC_PUERTA + 0.1, 'activo');
  for (const t of [8.95, 12.15, 15.35, 18.55]) poner(aviso(r), NIVEL.aviso, t, 'activo');
  for (const t of [5.4, 10.2, 13.6, 18.0]) poner(respiracion(r), NIVEL.respira, t, 'activo');
  // 12–20: tirones desde afuera
  [[12.3, 0], [13.45, 1], [14.2, 0], [15.6, 2], [16.15, 0], [17.4, 2], [18.7, 1], [19.5, 3]].forEach(([t, k]) => poner(tiron(r), NIVEL.tiron - 2 + k, t));
  poner(manija(r, 0.35), NIVEL.roce, 17.3, 'activo');
  // 20–30: los tirones paran; el panel cambia
  poner(relé(r), -22, 20.7); poner(relé(r), -22, 23.5); poner(relé(r), -21, 26.1); poner(relé(r), -21, 28.5);
  for (const t of [21.8, 25.3, 30.0, 33.5, 37.9, 42.2, 45.0]) poner(gota(r), NIVEL.gotas, t);
  poner(respiracion(r), NIVEL.respira - 2, 27.0, 'activo');
  // 30–48: la mano tiembla sobre la palanca y se retira
  for (const t of [36.4, 37.0, 38.4, 39.1, 40.2, 43.8, 44.4, 45.9, 46.5]) poner(seguro(r), NIVEL.seguro - 10, t);
  poner(respiracion(r), NIVEL.respira - 2, 38.5, 'activo');
  poner(roce(r, 0.45), NIVEL.roce - 4, 47.0, 'activo');
  // 48–58: el panel se desespera; parcial a toda prisa; 58–63 se frena solo
  for (let t = 48.1; t < 58; t += 0.28 + 0.22 * r()) poner(relé(r), -23, t);
  { let t = 48.0; while (t < 62.8) { const p = t < 58 ? 0.12 : 0.12 + 0.2 * ((t - 58) / 4.8); poner(tic(r, 2100 + 150 * r(), 0.7), NIVEL.tics, t); t += p * (0.95 + 0.1 * r()); } }
  poner(roce(r, 0.5), NIVEL.roce - 5, 59.4, 'activo');
  for (const t of [57.4, 61.4]) poner(respiracion(r), NIVEL.respira - 2, t, 'activo');
  // 68.5–72.4: las tiras te pegan en el parabrisas
  poner(tiras(r), -17, 69.7); poner(tiras(r), -15, 71.0);
  // sales: afuera, la gasolinera
  poner(golpeParo(r), -16, T_SALIDA);
  for (const t of [73.6, 77.9]) poner(gota(r), NIVEL.gotas - 2, t);
  // 80: bajas del coche (puerta del conductor) y caminas a verlo
  poner(clacPuerta(r), NIVEL.clacPuerta - 1, 80.1); poner(sello(r), NIVEL.roce - 5, 80.2, 'activo');
  [81.0, 81.7, 82.5, 83.2, 84.0, 84.8, 85.5, 86.2, 87.0, 87.8, 93.5, 89.3, 90.1, 90.9, 91.6].forEach((t, k) => poner(pasoConcreto(r, 0.15 * Math.sin(k)), NIVEL.pasoC - (k > 9 ? 2 : 0), t));
  // 84–92: las pisadas de espuma en el techo; aviso de puerta abierta bajito desde adentro
  [[86.3, 0.2], [87.1, 0.25], [87.9, 0.3], [88.8, 0.4], [89.6, 0.45]].forEach(([t, p], k) => poner(pasoTecho(r, p), NIVEL.pasos - 10 + k, t));
  for (const t of [84.0, 87.3, 90.6]) poner(aviso(r), NIVEL.aviso - 3, t, 'activo');

  sumar(lugar, foley);
  for (let i = 0; i < S(0.15); i++) { const g = 0.5 - 0.5 * Math.cos((Math.PI * i) / S(0.15)); lugar.L[i] *= g; lugar.R[i] *= g; }
  silenciar(lugar, [[REW_T, REW_T + 1.0], [CLAC_FIN + 0.012, DUR + 1]], 0.006);
  for (let i = S(REW_T + 1.0); i < S(REW_T + 1.15); i++) { const g = 0.5 - 0.5 * Math.cos((Math.PI * (i - S(REW_T + 1.0))) / S(0.15)); lugar.L[i] *= g; lugar.R[i] *= g; }

  const camara = estereo(NV);
  colocar(camara, NL.rebobinado(), REW_T);
  {
    const x = NL.clac(azar(8800), { grave: 95, cuerpo: 0.9, brillo: 2200, rebote: 0.016 });
    hp(x, 150, 0.7); lp(x, 7000, 0.7);
    const sig = mono2(x);
    normalizar(sig, NIVEL.clacFinal, 'pico');
    colocar(camara, sig, CLAC_FIN);
    // ruido de cinta: el REC se apaga
    const h = new Float32Array(S(0.3));
    const nz = ruido(h.length, azar(8801)); hp(nz, 400, 0.7);
    for (let i = 0; i < h.length; i++) h[i] = nz[i] * Math.exp(-i / SR / 0.08);
    const hs = mono2(h); normalizar(hs, NIVEL.clacFinal - 8, 'activo', 20);
    colocar(camara, hs, CLAC_FIN + 0.01);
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

  const r3 = (x) => +x.toFixed(3);
  const estimados = narr.frases.filter((f) => f.h.toma.tiempos !== 'whisper').map((f) => f.h.linea.guion);
  const palabras = {
    cinta: 'tunel-lavado-3 (prueba, 93.5 s)',
    generado: new Date().toISOString(),
    tiempo: 'segundos del video (93.5 s = 2805 cuadros a 30 fps)',
    nota: `Los tiempos por palabra son de Whisper sobre la toma de Qwen (medidas.json de voz-cruda-qwen), colocados donde el guion pone el "Inicio" de la frase (primer sample sobre −40 dBFS).${estimados.length ? ` Estimados (Whisper no coincidió con el guion): ${estimados.join(', ')}.` : ''} fin = último tramo de 5 ms sobre −40 dBFS antes de la palabra siguiente. texto = como va en el karaoke (un renglón por frase); dice = lo que dice la voz. fuerte = true en la palabra en negritas (la de ** en el guion). cuadro = floor(t × 30).`,
    voz: `${MED.voz} (corte de prueba)`,
    frases: narr.frases.map((f) => ({
      id: f.h.linea.guion, texto: f.h.linea.texto, renglones: f.h.linea.karaoke, rate: f.h.toma.rate, pausaRecortada: 0,
      inicio: r3(f.palabras[0].a), fin: r3(f.palabras[f.palabras.length - 1].b), tope: f.h.linea.termina,
      palabras: f.palabras.map((p) => ({ texto: p.texto, renglon: p.renglon, inicio: r3(p.a), fin: r3(p.b), cuadroInicio: Math.floor(p.a * FPS), cuadroFin: Math.floor(p.b * FPS), dice: p.dice, ...(p.fuerte ? { fuerte: true } : {}) })),
    })),
  };
  fs.writeFileSync(path.join(DIR_AUDIO, 'palabras.json'), JSON.stringify(palabras, null, 2));

  const ceros = huecos.map(([a, b]) => ({ desde: r3(a), hasta: r3(b), dura: r3(b - a), ...B.contarNoCero(salida, [a, b]) }));
  fs.writeFileSync(path.join(DIR_AUDIO, 'mezcla-medidas.json'), JSON.stringify({
    generado: new Date().toISOString(), archivo: 'mezcla.wav',
    segundos: ceros[0].totalArchivo / SR, propio: { lufs: r3(propio), dbtp: r3(tpPropio) }, ffmpeg: ff,
    limitador: { maxDb: r3(lim.maxDb), porcentajeMasDe3dB: r3(lim.masDe3), techoDbtp: P.TECHO_DBTP }, gananciaMaster: r3(gan),
    ceros, estimados, choques,
    narrador: narr.frases.map((f) => ({ id: f.h.linea.guion, rate: f.h.toma.rate, cabe: f.h.cabe, inicioHabla: r3(f.inicioHabla), finHabla: r3(f.finHabla), tope: f.h.linea.termina, sobra: r3(f.h.linea.termina - f.finHabla), compuerta: f.compuerta.map(r3) })),
  }, null, 2));
  console.log(`Ceros: ${ceros.map((c) => `${c.desde}–${c.hasta} (${c.noCero} no cero)`).join(' · ')}`);
  console.log(`Listo en ${((Date.now() - t0) / 1000).toFixed(1)} s → ${path.relative(RAIZ, salida)} (${(ceros[0].totalArchivo / SR).toFixed(3)} s)`);
}

main();
