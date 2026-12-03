// Sonido común del canal pocos: voz, ambientes, efectos, música, subtítulos de un renglón y master a −14 LUFS.
// Salió de sonido-aerogenerador.cjs y sonido-saturacion.cjs (que no lo usan). Efectos y parámetros: src/pocos/_base/CATALOGO.md.
// Lo que un video terminado usa no se cambia: un efecto mejor entra con otro nombre.
//
//   const s = require('./base-sonido.cjs').crearSonido({ video: 'mivideo', dur: 88, prohibido, tramosLugar, narr: [['N1', 0.2, 2.4], …] });
//   const narr = s.narrador();                         // coloca la voz (voz-cruda/ y lineas.json de public/audio/pocos/mivideo)
//   const foley = s.estereo(s.NV); const f = s.foley(foley, 1207);   // f.pon(efecto, t, humedad, dB, sala, pan), f.roce(…)
//   f.pon(s.ef.pasoRejilla(f.r), 8.7, 0.3, -10, s.salas.TORRE);
//   s.terminar({ narr, lugar: [ambiente, foley, s.musica(nivel, brillo)], clics: [2.5], pitidos: [2.82] });
//
// Uso del script del video: node scripts/pocos/sonido-mivideo.cjs   (--sin-ffmpeg para saltar la medición con ffmpeg)
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const SIN_FFMPEG = process.argv.includes('--sin-ffmpeg');
const leerJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));

// Biblioteca de liminal sin tocar los archivos
const FN = path.join(RAIZ, 'scripts', 'liminal', 'sonido-turno-siguiente-narrado.cjs');
const fuenteN = fs.readFileSync(FN, 'utf8');
if (!/\nmain\(\);\s*$/.test(fuenteN)) throw new Error('sonido-turno-siguiente-narrado.cjs cambió: ya no termina en "main();"');
const NL = new Function('require', '__dirname', '__filename', 'process',
  `${fuenteN.replace(/\nmain\(\);\s*$/, '\n')}\nreturn { P, clac, rebobinado, habla, karaoke, REW };`,
)(require, path.dirname(FN), FN, process);
const P = NL.P;

/** cfg: { video, dur, narr: [[id, inicio, tope]], prohibido: [{ que, a, b }], tramosLugar: [[desde, hasta, entra, sale]],
 *  dir? (entrada, public/audio/pocos/<video>), salida? (carpeta de salida, la misma), cruda? ('voz-cruda'), lineas? ('lineas.json'),
 *  salaTorre? / salaChica? (opciones de hacerSala), nivelNarrador? (+2 dB), voz? (texto para palabras.json) } */
const crearSonido = (cfg) => {
  const DUR = cfg.dur;
  const DIR_AUDIO = cfg.dir ?? path.join(RAIZ, 'public', 'audio', 'pocos', cfg.video);
  const SALIDA = cfg.salida ?? DIR_AUDIO;
  const CRUDA = path.join(DIR_AUDIO, cfg.cruda ?? 'voz-cruda');
  fs.mkdirSync(SALIDA, { recursive: true });
  const PARAMS = { ...P.PARAMS, DUR, SILENCIO: [1e6, 1e6], FIN_PILA: 1e6, DESGARRO: [1e6, 1e6], DESAFINA_DESDE: 1e6, PILA_FRENO: [1e6, 1e6] };
  const B = new Function(...Object.keys(PARAMS), `${P.codigo}
  return { SR, FPS, N, S, db, aDb, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, filtrar, lp, hp, bp, espacio,
    SALA, SALA_LEJOS, hacerSala, rmsActivo, rmsPico, normalizar, lufsIntegrado, picoReal, leerWavMono, escribirWav, remuestrear,
    soplo, paso, ropa, golpeSeco, rafaga, limitar, contarNoCero, medirFfmpeg, expediente };`)(...Object.values(PARAMS));
  const { SR, FPS, S, db, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, filtrar, lp, bp, espacio, normalizar, rmsActivo } = B;
  const NV = B.N;
  if (NV !== Math.round(DUR * SR)) throw new Error(`la biblioteca no quedó en ${DUR} s`);
  const VOZ_REF = P.VOZ_REF;
  const NIVEL = { narrador: cfg.nivelNarrador ?? 2, pitido: -6, clic: -3 }; // dB relativos a VOZ_REF

  const TEXTOS = leerJson(path.join(DIR_AUDIO, cfg.lineas ?? 'lineas.json')).lineas;
  const SEPARACION = 0.12; // entre frases; si una se pasa, la siguiente se recorre
  const NARR = cfg.narr.map(([guion, inicio, termina]) => {
    const texto = TEXTOS.find((l) => l.id === guion.toLowerCase()).texto;
    return { id: guion.toLowerCase(), guion, inicio, texto, karaoke: [texto], termina, hueco: +(termina - inicio).toFixed(3) };
  });
  const PROHIBIDO = [...(cfg.prohibido ?? []), { que: 'corte final', a: DUR, b: DUR + 11 }];
  const TRAMOS_LUGAR = cfg.tramosLugar ?? [[0, DUR, 0.003, 0.002]];
  const choques = [];

  // ── Voz ───────────────────────────────────────────────────────────────────────────────────────────────────────
  function asegurarVoz() {
    const fMed = path.join(CRUDA, 'medidas.json');
    const m = fs.existsSync(fMed) ? leerJson(fMed) : { medidas: [] };
    if (NARR.every((l) => [0, 1, 2].every((r) => m.medidas.some((x) => x.id === l.id && x.rate === r && x.texto === l.texto)))) return m;
    throw new Error('voz-cruda/medidas.json falta o no coincide: regenerar con herramientas/qwen3tts/narrar_cinta_qwen.py (lineas.json y la voz de referencia del canal) y scripts/dudas/alinear-palabras.py');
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
  /** Coloca la voz, avisa de choques y huecos. palabraT(id, /regex/, defecto): cuándo se dice una palabra. */
  function narrador() {
    const MED = asegurarVoz();
    const elegidas = elegirRates(MED);
    const narr = capaNarrador(elegidas);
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
    narr.palabraT = (id, rx, def) => { const f = narr.frases.find((q) => q.h.linea.guion === id); const p = f && f.palabras.find((w) => rx.test(w.dice.toLowerCase())); return p ? p.a : def; };
    return narr;
  }

  // ── Ambientes ─────────────────────────────────────────────────────────────────────────────────────────────────
  const gust = (t, fase) => 0.5 + 0.5 * (0.5 * Math.sin(2 * Math.PI * 0.23 * t + fase[0]) + 0.3 * Math.sin(2 * Math.PI * 0.41 * t + fase[1]) + 0.2 * Math.sin(2 * Math.PI * 0.77 * t + fase[2]));
  function rmsVentana(x, a, b) { let s = 0; const i0 = S(a), i1 = S(b); for (let i = i0; i < i1; i++) s += x[i] * x[i]; return Math.sqrt(s / (i1 - i0)); }

  /** Viento: `tabla` [[t, intensidad]]; `interior` lo filtra. */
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
  function capaMic(semilla, VIENTO_EXT, GOLPES_MIC) {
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

  // ── Efectos (cada uno recibe el azar r y devuelve mono) ───────────────────────────────────────────────────────
  const SALA_TORRE = B.hacerSala({ rt60: 1.1, pre: 0.008, largo: 1.6, semilla: 91, amortigua: 1.6, corte: 5200, ...cfg.salaTorre });
  const SALA_CHICA = B.hacerSala({ rt60: 0.7, pre: 0.01, largo: 1.2, semilla: 17, amortigua: 2.5, corte: 4000, ...cfg.salaChica });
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
  /** Aire o gas: ruido en banda con forma(u). */
  function siseo(r, dur, f, forma) { const n = S(dur); const x = ruido(n, r); bp(x, f, 0.6); for (let i = 0; i < n; i++) x[i] *= forma(i / n); return x; }
  function latido(a) { const y = new Float32Array(S(0.3)); B.golpeSeco(y, 0, { f0: 62, f1: 40, tau: 0.05, amp: a }); lp(y, 160, 0.7); return y; }
  function notaCristal(dur = 3.2, f1 = 1318.5, f2 = 1975.5) { const n = S(dur); const y = new Float32Array(n); for (let i = 0; i < n; i++) { const u = i / SR; y[i] = Math.sin((Math.PI * i) / n) ** 1.5 * (Math.sin(2 * Math.PI * f1 * u) + 0.4 * Math.sin(2 * Math.PI * f2 * u + 1)) * (0.8 + 0.2 * Math.sin(2 * Math.PI * 4.2 * u)); } return y; }
  const bajoAgua = (y, corte = 900) => { lp(y, corte, 0.7); return y; };

  /** Pulso de 120 BPM (latido, sacudidor, arpegio, pad). `nivel` [[t, dB]] respecto a la voz; `brillo` [[t, 0–1]]. Para en dur − 2 s. */
  function musica(MUS_DB, BRILLO) {
    const BEAT = 0.5, PASO = 0.25, T_FIN = DUR - 2, T_SOST = DUR - 2;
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
    segs.push([T_SOST, DUR + 0.4, acordes[0], 1.7]);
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

  // ── Mezcla ────────────────────────────────────────────────────────────────────────────────────────────────────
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
  /** Pone efectos en un bus: pon(efecto, t, humedad, nivel pico en dB, sala, pan). */
  function foley(bus, semilla) {
    const r = azar(semilla);
    const pon = (y, t, wet, nivel, sala, pan = 0) => { const s = espacio(y, { seco: 1, humedo: wet, sala, pan }); normalizar(s, nivel, 'pico'); colocar(bus, s, t); };
    return { r, rnd: (a) => (r() - 0.5) * a, pon, roce: (t, dur, dens, nivel, wet = 0.15, sala = SALA_CHICA) => pon(B.ropa(r, dur, dens), t, wet, nivel, sala) };
  }
  /** Respiración con regulador entre a y b cada per segundos (extra en dB; agua: exhala burbujas). */
  function respirador(bus, { r, rnd }) {
    const ponR = (y, t, nivel, pan = 0) => { const s = espacio(y, { seco: 1, humedo: 0.05, sala: SALA_CHICA, pan }); normalizar(s, nivel, 'activo', 20); colocar(bus, s, t); };
    const ciclo = (a, b, per, extra, agua) => {
      for (let t = a; t + per * 0.9 < b; t += per) {
        const x = B.soplo(r, { tipo: 'in', dur: per * 0.36, modo: 'boca', temblor: 0.03 });
        bp(x, 1500, 0.5);
        ponR(x, t, -15 + extra);
        if (agua) ponR(burbujas(azar(Math.round(t * 31)), per * 0.5), t + per * 0.42, -15 + extra, rnd(0.4));
        else { const y = B.soplo(r, { tipo: 'out', dur: per * 0.5, modo: 'boca', temblor: 0.03 }); lp(y, 1600, 0.7); ponR(y, t + per * 0.42, -17 + extra); }
      }
    };
    return { ciclo, ponR };
  }
  /** Suma todo, masteriza y escribe mezcla.wav, palabras.json y mezcla-medidas.json. lugar: buses que solo suenan en tramosLugar. */
  function terminar({ narr, lugar: buses, camara: extra = [], clics = [], pitidos = [] }) {
    const t0 = Date.now();
    const lugar = estereo(NV);
    for (const c of buses) sumar(lugar, c);
    soloEn(lugar, TRAMOS_LUGAR);
    const camara = estereo(NV);
    for (const t of clics) { const s = mono2(clicCamara(azar(Math.round(t * 10)))); normalizar(s, NIVEL.clic, 'pico'); colocar(camara, s, t); }
    for (const t of pitidos) { const s = mono2(pitido()); normalizar(s, NIVEL.pitido, 'pico'); colocar(camara, s, t); }
    const mix = estereo(NV);
    sumar(mix, lugar); sumar(mix, camara); sumar(mix, narr.capa);
    for (const c of extra) sumar(mix, c);
    { const f = S(0.002); for (let i = NV - f; i < NV; i++) { const g = (NV - i) / f; mix.L[i] *= g; mix.R[i] *= g; } }

    // Master: ganancia fija + limitador de pico real; medición propia y de ffmpeg
    let ganancia = P.LUFS_OBJETIVO - B.lufsIntegrado(mix);
    const salida = path.join(SALIDA, 'mezcla.wav');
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
      video: `${cfg.video} (prueba, ${DUR.toFixed(1)} s)`,
      generado: new Date().toISOString(),
      tiempo: `segundos del video (${DUR.toFixed(1)} s = ${Math.round(DUR * FPS)} cuadros a ${FPS} fps)`,
      nota: 'inicio = Whisper alineado sobre la toma de Qwen, colocado donde el guion pone el inicio. Cada frase va partida en renglones cortos (N2.1, N2.2…). cuadro = floor(t × 30).',
      voz: cfg.voz ?? 'Qwen3-TTS local (corte de prueba; la versión publicada lleva voz humana y hay que volver a medir)',
      frases: narr.frases.flatMap(enRenglones).map((f) => ({
        id: f.id, texto: f.texto, renglones: [f.texto], rate: f.h.toma.rate, pausaRecortada: 0,
        inicio: r3(f.palabras[0].a), fin: r3(f.palabras[f.palabras.length - 1].b), tope: f.h.linea.termina,
        palabras: f.palabras.map((p) => ({ texto: p.texto, renglon: p.renglon, inicio: r3(p.a), fin: r3(p.b), cuadroInicio: Math.floor(p.a * FPS), cuadroFin: Math.floor(p.b * FPS), dice: p.dice })),
      })),
    };
    fs.writeFileSync(path.join(SALIDA, 'palabras.json'), JSON.stringify(palabras, null, 2));
    const total = B.contarNoCero(salida, [0, 1]).totalArchivo;
    fs.writeFileSync(path.join(SALIDA, 'mezcla-medidas.json'), JSON.stringify({
      generado: new Date().toISOString(), archivo: 'mezcla.wav', segundos: total / SR,
      propio: { lufs: r3(propio), dbtp: r3(tpPropio) }, ffmpeg: ff,
      limitador: { maxDb: r3(lim.maxDb), porcentajeMasDe3dB: r3(lim.masDe3), techoDbtp: P.TECHO_DBTP }, gananciaMaster: r3(ganancia), choques,
      narrador: narr.frases.map((f) => ({ id: f.h.linea.guion, rate: f.h.toma.rate, cabe: f.h.cabe, inicioHabla: r3(f.inicioHabla), finHabla: r3(f.finHabla), tope: f.h.linea.termina, sobra: r3(f.h.linea.termina - f.finHabla), compuerta: f.compuerta.map(r3) })),
    }, null, 2));
    console.log(`Listo en ${((Date.now() - t0) / 1000).toFixed(1)} s → ${path.relative(RAIZ, salida)} (${(total / SR).toFixed(3)} s)`);
  }

  return {
    B, DUR, NV, SR, FPS, VOZ_REF, NIVEL, S, db, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, filtrar, lp, bp, espacio, normalizar, rmsActivo, rmsVentana,
    narrador, terminar, foley, respirador, sumar, aplicarGanancia, normalizarCapa, soloEn, musica,
    capas: { viento: capaViento, mic: capaMic, mar: capaMar, zumbido },
    salas: { TORRE: SALA_TORRE, CHICA: SALA_CHICA, LEJOS: B.SALA_LEJOS },
    ef: { ring, peldano, pasoRejilla, mosqueton, clacFreno, tapaTrampilla, pestillo, chirrido, tunc, crujidoEstructura, ticRele, whoosh, anemometro, burbujas, chapoteo, zambullida, parloteoHelio, clicCamara, pitido, siseo, latido, notaCristal, bajoAgua },
  };
};

module.exports = { crearSonido };
