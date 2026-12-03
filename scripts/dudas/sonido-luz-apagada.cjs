// Sonido de "La luz que se fue" (canal dudas, modo prueba), 62.6 s. Todo en Node.
//
// Genera en public/audio/dudas/luz-apagada/: palabras.json, mezcla.wav (48 kHz estéreo, −14 LUFS, pico ≤ −1 dBTP) y
// mezcla-medidas.json. La voz (plancton) ya está en voz-cruda/. Copia de sonido-pan-tostado.cjs: la voz de Tilo
// (vozTilo, TILO y TILO_SONIDOS) es idéntica; efectos y música son de este video. Todos los tiempos: segundos del video.
//
// Uso: npm run sonido:luz-apagada   (--sin-ffmpeg para saltar la medición con ffmpeg)
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const DIR_AUDIO = path.join(RAIZ, 'public', 'audio', 'dudas', 'luz-apagada');
const CRUDA = path.join(DIR_AUDIO, 'voz-cruda');
const SIN_FFMPEG = process.argv.includes('--sin-ffmpeg');

// ---------------------------------------------------------------------------------------------------------------
// Biblioteca de liminal sin tocar los archivos (igual que aerogenerador)
// ---------------------------------------------------------------------------------------------------------------
const FN = path.join(RAIZ, 'scripts', 'liminal', 'sonido-turno-siguiente-narrado.cjs');
const fuenteN = fs.readFileSync(FN, 'utf8');
if (!/\nmain\(\);\s*$/.test(fuenteN)) throw new Error('sonido-turno-siguiente-narrado.cjs cambió: ya no termina en "main();"');
const NL = new Function('require', '__dirname', '__filename', 'process',
  `${fuenteN.replace(/\nmain\(\);\s*$/, '\n')}\nreturn { P, habla, karaoke };`,
)(require, path.dirname(FN), FN, process);
const P = NL.P;

const DUR = 62.6;
const PARAMS = { ...P.PARAMS, DUR, SILENCIO: [1e6, 1e6], FIN_PILA: 1e6, DESGARRO: [1e6, 1e6], DESAFINA_DESDE: 1e6, PILA_FRENO: [1e6, 1e6] };
const B = new Function(...Object.keys(PARAMS), `${P.codigo}
return { SR, FPS, N, S, db, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, filtrar, lp, hp, bp, espacio,
  rmsActivo, rmsPico, lufsIntegrado, picoReal, leerWavMono, escribirWav, remuestrear, golpeSeco, rafaga, limitar, contarNoCero, medirFfmpeg };`)(...Object.values(PARAMS));
const { SR, FPS, S, db, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, lp, hp, bp, espacio, rmsActivo } = B;
const NV = B.N;
if (NV !== Math.round(DUR * SR)) throw new Error('la biblioteca no quedó en la duración pedida');
const VOZ_REF = P.VOZ_REF;
const TAU = 2 * Math.PI;

// [id, inicio, texto, tope]
const NARR = [
  ['N1', 0.5, 'Clic... ¡y adiós luz!', 2.3],
  ['N2', 3.3, 'Pero, ¿a dónde se fue? ¿Se salió por la ventana? ¿Se regresó al foco?', 7.6],
  ['N3', 8.3, 'Congelemos justo el clic. ¡Mira! Esta es la luz que ya iba en camino.', 12.8],
  ['N4', 13.0, 'No se escapa: rebota. De la pared al techo, del techo al piso, ¡y otra vez!', 18.8],
  ['N5', 19.0, 'Pero en cada rebote, la pared se queda con un poquito. Hasta una pared blanca: de cada cien partes, rebota unas ochenta y cinco.', 26.7],
  ['N6', 26.9, '¿Y si pones puros espejos? ¡Tampoco! Después de unos doscientos rebotes, quedan como dos de cada mil.', 33.6],
  ['N7', 33.8, 'Y todo eso pasa en unas cuatro millonésimas de segundo. Mientras parpadeas, ¡podría pasar más de veinte mil veces!', 41.2],
  ['N8', 41.4, 'Entonces, ¿a dónde se fue? ¡A las paredes! Ahí se volvió calor, tan poquito que ni se nota.', 47.4],
  ['N9', 48.6, 'Pero Tilo quiere guardar tantita para la noche.', 51.6],
  ['N10', 53.9, 'Y... nada.', 54.95],
  ['N11', 59.4, 'Bueno, por lo menos encontró la lámpara.', 62.0],
].map(([guion, inicio, texto, termina]) => ({ id: guion.toLowerCase(), guion, inicio, texto, karaoke: [texto], termina }));

const leerJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const normTxt = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ0-9]/g, '');
function toma(MED, id, rate) {
  const m = MED.medidas.find((x) => x.id === id && x.rate === rate);
  if (!m) throw new Error(`voz-cruda/medidas.json: falta ${id} en Rate ${rate}`);
  const { x, sr } = B.leerWavMono(path.join(CRUDA, m.archivo));
  const h = NL.habla(x, sr);
  const u = db(-40);
  const fr = Math.round(sr * 0.005);
  const activo = (s) => { let mx = 0; for (let i = s; i < s + fr && i < x.length; i++) mx = Math.max(mx, Math.abs(x[i])); return mx >= u; };
  const crudas = m.palabras.filter((p) => normTxt(p.texto) !== ''); // los "…" no son palabras
  const ini = crudas.map((p) => p.t);
  const palabras = crudas.map((p, k) => {
    const a = ini[k];
    const b = k + 1 < ini.length ? ini[k + 1] : h.fin + 0.001;
    let fin = null;
    for (let s = Math.floor(b * sr) - fr; s >= Math.floor(a * sr); s -= fr) if (activo(s)) { fin = Math.min(b, (s + fr) / sr); break; }
    return { dice: p.texto, inicio: a, fin: fin ?? b };
  });
  palabras[palabras.length - 1].fin = Math.min(palabras[palabras.length - 1].fin, h.fin);
  return { id, rate, src: x, sr, inicio: h.inicio, fin: h.fin, voz: h.fin - h.inicio, palabras };
}
function elegirTomas(MED) { // siempre velocidad natural (rate 0)
  return NARR.map((l) => {
    const t = toma(MED, l.id, 0);
    return { linea: l, toma: t, cabe: l.inicio + t.voz <= l.termina, inicioReal: l.inicio };
  });
}
function capaNarrador(elegidas) {
  const capa = estereo(NV);
  const frases = [];
  for (const h of elegidas) {
    const t = h.toma;
    const x = B.remuestrear(t.src, t.sr, SR);
    hp(x, 80, 0.7); // quita el fondo grave; la voz queda limpia (sin efecto de radio)
    const sig = mono2(x);
    escalar(sig, (VOZ_REF * db(2)) / rmsActivo(sig, 30));
    const a = S(Math.max(0, t.inicio - 0.012));
    const b = Math.min(sig.L.length, S(t.fin + 0.06));
    const f = S(0.006);
    for (const y of [sig.L, sig.R]) for (let i = 0; i < y.length; i++) {
      if (i < a || i >= b) y[i] = 0;
      else if (i < a + f) y[i] *= 0.5 - 0.5 * Math.cos((Math.PI * (i - a)) / f);
      else if (i >= b - f) y[i] *= 0.5 - 0.5 * Math.cos((Math.PI * (b - i)) / f);
    }
    const t0 = h.inicioReal - t.inicio;
    colocar(capa, sig, t0);
    let pal;
    try { pal = NL.karaoke({ linea: h.linea, toma: t }); } catch (e) {
      console.warn(`  ${h.linea.guion}: karaoke por lo que dice la voz (${e.message})`);
      pal = t.palabras.map((p) => ({ texto: p.dice, renglon: 0, dice: p.dice, a: p.inicio, b: p.fin }));
    }
    pal = pal.map((p) => ({ ...p, a: t0 + p.a, b: t0 + p.b }));
    frases.push({ h, t0, inicioHabla: h.inicioReal, finHabla: h.inicioReal + t.voz, palabras: pal });
  }
  return { capa, frases };
}

// ---------------------------------------------------------------------------------------------------------------
// VOZ DE TILO (fija para todo el canal: no cambiar estos parámetros entre videos)
// Síntesis aditiva: armónicos de una fuente glotal cuya envolvente son 3 formantes (+ resonancia nasal) que se mueven
// entre vocales; tono agudo (~560 Hz base, formantes ×1.3 de "cabecita chica"), vibrato suave y un poquito de aire.
// ---------------------------------------------------------------------------------------------------------------
const TILO = Object.freeze({
  f0: 560, escala: 1.3, vibHz: 5.8, vibProf: 0.014, vibRetardo: 0.12, ataque: 0.012, relajo: 0.045, inclinacion: 1.15,
  aire: 0.035, aireHz: 2400, nivelRms: 0.2, semilla: 4242,
  vocales: Object.freeze({
    o: { f: [480, 860, 2700], bw: [90, 110, 160], g: [1, 0.55, 0.15], nasal: 0 },
    u: { f: [330, 700, 2500], bw: [80, 100, 160], g: [1, 0.4, 0.1], nasal: 0 },
    a: { f: [750, 1250, 2650], bw: [100, 120, 170], g: [1, 0.7, 0.2], nasal: 0 },
    e: { f: [500, 1850, 2650], bw: [90, 130, 170], g: [1, 0.65, 0.25], nasal: 0 },
    i: { f: [300, 2250, 3050], bw: [80, 150, 200], g: [1, 0.55, 0.3], nasal: 0.3 },
    m: { f: [270, 1050, 2300], bw: [70, 170, 220], g: [1, 0.1, 0.04], nasal: 1 },
  }),
});
// claves: [t, multiplicador de tono, vocal, amplitud 0–1, aire 0–1 (opcional), vibrato× (opcional)]
function vozTilo(dur, claves) {
  const n = S(dur);
  const y = new Float32Array(n);
  const r = azar(TILO.semilla + Math.round(dur * 1000));
  const BL = S(0.001);
  const nh = 18;
  const fase = new Float64Array(nh);
  let ampsA = new Float32Array(nh), ampsB = new Float32Array(nh);
  const interp = (t) => {
    let k = 0;
    while (k + 2 < claves.length && t > claves[k + 1][0]) k++;
    const a = claves[k], b = claves[k + 1];
    const u = b[0] > a[0] ? Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))) : 1;
    return { u, a, b };
  };
  const mezclaV = (va, vb, u) => {
    const A = TILO.vocales[va], Bv = TILO.vocales[vb];
    const mx = (p, q) => p + (q - p) * u;
    return { f: A.f.map((v, i) => mx(v, Bv.f[i])), bw: A.bw.map((v, i) => mx(v, Bv.bw[i])), g: A.g.map((v, i) => mx(v, Bv.g[i])), nasal: mx(A.nasal, Bv.nasal) };
  };
  const calcular = (t, f0, v, dest) => {
    for (let k = 1; k <= nh; k++) {
      const fk = k * f0;
      if (fk > 9000) { dest[k - 1] = 0; continue; }
      let s = 0.02;
      for (let j = 0; j < 3; j++) {
        const F = v.f[j] * TILO.escala, W = (v.bw[j] * TILO.escala) / 2;
        s += v.g[j] / (1 + ((fk - F) / W) ** 2);
      }
      const Fn = 260 * TILO.escala, Wn = 60;
      s += v.nasal * 1.2 / (1 + ((fk - Fn) / Wn) ** 2);
      if (v.nasal > 0) s *= 1 - 0.35 * v.nasal * Math.min(1, k / 4);
      dest[k - 1] = s * Math.pow(k, -TILO.inclinacion);
    }
  };
  const aire = new Float32Array(n);
  { const z = ruido(n, r); bp(z, TILO.aireHz, 0.7); for (let i = 0; i < n; i++) aire[i] = z[i]; }
  let primero = true;
  let blq = null;
  for (let i = 0; i < n; i++) {
    if (i % BL === 0) {
      const t = i / SR;
      const { u, a, b } = interp(t);
      const mult = a[1] + (b[1] - a[1]) * u;
      const vib = 1 + TILO.vibProf * (a[5] ?? 1) * Math.sin(TAU * TILO.vibHz * t) * smooth((t - TILO.vibRetardo) / 0.1);
      const f0 = TILO.f0 * mult * vib;
      const v = mezclaV(a[2], b[2], u);
      const amp = a[3] + (b[3] - a[3]) * u;
      const air = (a[4] ?? 0) + ((b[4] ?? 0) - (a[4] ?? 0)) * u;
      calcular(t, f0, v, ampsB);
      if (primero) { ampsA.set(ampsB); primero = false; }
      blq = { f0, amp, air, ini: i, A: Float32Array.from(ampsA), B: Float32Array.from(ampsB) };
      ampsA = Float32Array.from(ampsB);
    }
    const w = (i - blq.ini) / BL;
    let s = 0;
    for (let k = 0; k < nh; k++) {
      fase[k] += (TAU * (k + 1) * blq.f0) / SR;
      const a = blq.A[k] + (blq.B[k] - blq.A[k]) * w;
      s += a * Math.sin(fase[k]);
    }
    y[i] = blq.amp * (s + (TILO.aire + 0.25 * blq.air) * 3 * aire[i]);
  }
  // atenuación de bordes y nivel fijo (RMS de la parte activa)
  const at = S(TILO.ataque), re = S(TILO.relajo);
  for (let i = 0; i < n; i++) y[i] *= Math.min(1, i / at, (n - 1 - i) / re);
  let e = 0, c = 0;
  for (let i = 0; i < n; i++) if (Math.abs(y[i]) > 1e-4) { e += y[i] * y[i]; c++; }
  const g = TILO.nivelRms / Math.sqrt(e / Math.max(1, c));
  for (let i = 0; i < n; i++) y[i] *= g;
  return y;
}
// Los siete sonidos de Tilo (voz fija del canal). Cada uno devuelve su señal mono.
const TILO_SONIDOS = {
  T1: () => vozTilo(0.38, [[0, 1.1, 'o', 0, 0.2], [0.04, 1.4, 'o', 1, 0.2], [0.17, 1.25, 'o', 0.9], [0.3, 0.95, 'o', 0.5], [0.38, 0.9, 'o', 0]]), // "¡oh!" corto
  T2: () => vozTilo(0.66, [[0, 0.85, 'm', 0], [0.06, 0.9, 'm', 1], [0.28, 0.88, 'm', 0.95], [0.4, 1.0, 'm', 0.85], [0.58, 1.5, 'o', 0.8], [0.66, 1.55, 'o', 0]]), // "¿mm?"
  T3: () => vozTilo(1.0, [[0, 0.85, 'u', 0], [0.08, 0.9, 'u', 0.9], [0.3, 1.25, 'o', 1], [0.55, 1.55, 'a', 1], [0.8, 1.4, 'a', 0.7], [1.0, 1.2, 'o', 0]]), // "¡oh!" de entendido: sube y se abre
  T4: () => vozTilo(0.95, [[0, 1.5, 'i', 0, 0.5], ...[0.04, 0.2, 0.36, 0.52, 0.68].flatMap((t, k) => [[t + 0.02, 1.6 + 0.08 * k, 'i', 1, 0.5], [t + 0.1, 1.45 + 0.08 * k, 'm', 0.2, 0.3]]), [0.95, 1.7, 'm', 0]]), // risita por la nariz
  T5: () => vozTilo(0.8, [[0, 1.4, 'e', 0, 1], [0.03, 1.5, 'e', 0.9, 0.9], [0.17, 1.4, 'e', 0.8], [0.22, 1.4, 'e', 0.05, 1], [0.34, 1.65, 'e', 0.95, 0.9], [0.52, 1.5, 'e', 0.8], [0.62, 1.1, 'o', 0.4], [0.8, 1.0, 'o', 0]]), // "¡je je!"
  T6: () => vozTilo(0.75, [[0, 1.3, 'o', 0], [0.06, 1.35, 'o', 0.9], [0.3, 1.0, 'u', 1, 0, 2.2], [0.55, 0.85, 'u', 0.7, 0, 3], [0.75, 0.75, 'u', 0]]), // quejidito
  T7: () => vozTilo(1.0, [[0, 0.8, 'm', 0], [0.1, 0.78, 'm', 0.6], [0.45, 0.7, 'm', 0.55], [0.65, 0.72, 'm', 0.5], [0.85, 0.9, 'o', 0.45], [1.0, 0.95, 'o', 0]]), // "¿mm…?" cansado
};

// ---------------------------------------------------------------------------------------------------------------
// Efectos de caricatura
// ---------------------------------------------------------------------------------------------------------------
const mk = (dur) => new Float32Array(S(dur));
function ring(y, t0, f, tau, amp) {
  const s0 = S(t0), w = (TAU * f) / SR;
  for (let i = 0; s0 + i < y.length && i < S(tau * 6); i++) y[s0 + i] += amp * Math.min(1, i / S(0.0005)) * Math.exp(-i / SR / tau) * Math.sin(w * i);
}
// Filtro de estado variable con frecuencia que se mueve: devuelve la banda
function barrido(ruidoIn, fa, fb, q, curva = (u) => u) {
  const n = ruidoIn.length;
  const out = new Float32Array(n);
  let lo = 0, ba = 0;
  for (let i = 0; i < n; i++) {
    const fc = fa * Math.pow(fb / fa, curva(i / n));
    const f = 2 * Math.sin((Math.PI * Math.min(fc, 9000)) / SR);
    const hi = ruidoIn[i] - lo - ba / q;
    ba += f * hi; lo += f * ba;
    out[i] = ba;
  }
  return out;
}
function pasoBlando(r, peso = 1) {
  const y = mk(0.3);
  B.golpeSeco(y, 0, { f0: 150 * peso, f1: 70, tau: 0.04, amp: 0.9 });
  B.rafaga(y, 0, r, { tau: 0.035, amp: 0.3, lp: 650 });
  B.rafaga(y, 0.012, r, { tau: 0.02, amp: 0.1, bp: 1500, q: 0.7 }); // el "pf" de la suela blanda
  return y;
}
function whoosh(r, dur, fa, fb, q = 1.6, pico = 0.5) {
  const n = S(dur);
  const x = barrido(ruido(n, r), fa, fb, q);
  for (let i = 0; i < n; i++) x[i] *= Math.pow(Math.sin(Math.PI * Math.pow(i / n, 1 - pico + 0.2)), 2);
  return x;
}
function sello(r, tam) { // "plop" de gis: golpe redondo + pop + resonancia de pizarrón
  const y = mk(0.9);
  B.golpeSeco(y, 0, { f0: 190, f1: 62, tau: 0.13 * tam, amp: 1 });
  B.golpeSeco(y, 0, { f0: 520, f1: 260, tau: 0.04, amp: 0.55 });
  B.rafaga(y, 0, r, { tau: 0.012, amp: 0.45, bp: 2400, q: 0.8 });
  ring(y, 0.004, 1760, 0.18 * tam, 0.2); ring(y, 0.004, 2640, 0.12 * tam, 0.12);
  return y;
}
function tin(f, tau = 0.14, amp = 1) { // gis contra el pizarrón
  const y = mk(tau * 6 + 0.02);
  ring(y, 0, f, tau, 0.7 * amp); ring(y, 0, f * 2.76, tau * 0.45, 0.28 * amp); ring(y, 0, f * 5.4, tau * 0.18, 0.12 * amp);
  ring(y, 0, f * 0.5, tau * 0.6, 0.12 * amp);
  return y;
}
function rasgado(r, dur, nivel = 1) { // gis rayando
  const n = S(dur);
  const x = barrido(ruido(n, r), 3400, 4300, 1.1);
  for (let i = 0; i < n; i++) { const t = i / SR; x[i] *= nivel * Math.min(1, t / 0.05, (dur - t) / 0.08) * (0.55 + 0.45 * Math.sin(TAU * 11 * t + 1.7) * Math.sin(TAU * 4.3 * t)); }
  return x;
}
function boing(f0, f1, dur, prof, desafina = 0) { // resorte: tono que sube con rebote de frecuencia
  const n = S(dur);
  const y = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, u = t / dur;
    const base = f0 * Math.pow(f1 / f0, Math.min(1, u * 1.6)) * (1 - 0.15 * Math.max(0, u - 0.6));
    const f = base * (1 + prof * Math.exp(-t / (dur * 0.35)) * Math.sin(TAU * (7 + 3 * desafina) * t)) * (1 + desafina * 0.03 * Math.sin(TAU * 31 * t));
    ph += (TAU * f) / SR;
    y[i] = Math.min(1, t / 0.006) * Math.exp(-t / (dur * 0.55)) * (Math.sin(ph) + 0.3 * Math.sin(2 * ph + 0.5) + 0.1 * Math.sin(3 * ph));
  }
  return y;
}
function congelado(r) { // todo se calla: barrido que cae + cristal
  const y = mk(1.6);
  let ph = 0;
  for (let i = 0; i < S(0.5); i++) {
    const t = i / SR, f = 1500 * Math.pow(0.11, smooth(t / 0.5));
    ph += (TAU * f) / SR;
    y[i] += 0.7 * Math.min(1, t / 0.004) * Math.exp(-t / 0.22) * (Math.sin(ph) + 0.25 * Math.sin(2 * ph));
  }
  B.golpeSeco(y, 0.48, { f0: 110, f1: 55, tau: 0.1, amp: 0.7 });
  for (const [f, a, d] of [[3136, 0.25, 0.7], [3951, 0.2, 0.55], [4699, 0.15, 0.4]]) ring(y, 0.04, f, d, a);
  B.rafaga(y, 0.03, r, { tau: 0.05, amp: 0.15, bp: 5200, q: 1.2 });
  return y;
}
function descongelado(r) { // todo vuelve: whoosh que sube + pop + chispitas
  const y = mk(1.0);
  const x = barrido(ruido(S(0.4), r), 300, 5200, 1.5, (u) => u * u);
  for (let i = 0; i < x.length; i++) y[i] += 0.9 * x[i] * Math.pow(i / x.length, 1.2) * Math.min(1, (x.length - i) / S(0.01));
  let ph = 0;
  for (let i = 0; i < S(0.4); i++) { const t = i / SR; ph += (TAU * (200 * Math.pow(8, t / 0.4))) / SR; y[i] += 0.5 * Math.sin(ph) * Math.pow(t / 0.4, 1.5); }
  B.golpeSeco(y, 0.4, { f0: 600, f1: 220, tau: 0.07, amp: 1 });
  B.rafaga(y, 0.4, r, { tau: 0.015, amp: 0.4, bp: 2600, q: 0.8 });
  [[0.46, 3136], [0.52, 3951], [0.58, 4699]].forEach(([t, f]) => ring(y, t, f, 0.12, 0.2));
  return y;
}
function zumbidoCongelado(dur, r) { // zumbido suave mientras el tiempo está congelado
  const n = S(dur);
  const y = new Float32Array(n);
  const aire = ruido(n, r); lp(aire, 600, 0.7);
  let p1 = 0, p2 = 0, p3 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    p1 += (TAU * 164) / SR; p2 += (TAU * 247.5) / SR; p3 += (TAU * 330.8) / SR;
    y[i] = (Math.sin(p1) * 0.8 + 0.45 * Math.sin(p2) + 0.2 * Math.sin(p3)) * (0.8 + 0.2 * Math.sin(TAU * 0.35 * t)) + 0.18 * aire[i];
  }
  return y;
}
function mix2(a, b, g) { const y = new Float32Array(Math.max(a.length, b.length)); a.forEach((v, i) => { y[i] += v; }); b.forEach((v, i) => { y[i] += v * g; }); return y; }
function palomita(f) { // chasquido suave de palomita marcada
  const y = mk(0.3);
  ring(y, 0, f, 0.05, 0.6); ring(y, 0.07, f * 1.5, 0.09, 0.6);
  return y;
}

// Efectos propios de este video
function clic(r, prende) { // apagador de palanca: dos golpecitos de plástico, más agudo al prender
  const y = mk(0.25), k = prende ? 1.2 : 1;
  B.golpeSeco(y, 0, { f0: 1500 * k, f1: 700 * k, tau: 0.006, amp: 0.8 });
  B.rafaga(y, 0, r, { tau: 0.005, amp: 0.7, bp: 3200 * k, q: 0.9 });
  B.golpeSeco(y, 0.028, { f0: 900 * k, f1: 420 * k, tau: 0.014, amp: 1 });
  B.rafaga(y, 0.028, r, { tau: 0.008, amp: 0.5, bp: 2200 * k, q: 0.9 });
  ring(y, 0.03, 1150 * k, 0.03, 0.18);
  return y;
}
function rebote(f, fuerza = 1) { // la bolita de luz pega: "bip" de vidrio con brinquito de tono
  const y = mk(0.6);
  let ph = 0;
  for (let i = 0; i < S(0.12); i++) { const t = i / SR; ph += (TAU * f * (0.7 + 0.5 * Math.min(1, t / 0.04))) / SR; y[i] += 0.7 * fuerza * Math.min(1, t / 0.002) * Math.exp(-t / 0.03) * Math.sin(ph); }
  ring(y, 0.005, f * 2, 0.1, 0.4 * fuerza); ring(y, 0.005, f * 3.01, 0.06, 0.16 * fuerza);
  return y;
}
function absorbe() { // la pared se queda con un poquito: "glup" suave que baja
  const y = mk(0.35);
  let ph = 0;
  for (let i = 0; i < S(0.3); i++) { const t = i / SR; ph += (TAU * 420 * Math.pow(0.4, t / 0.2)) / SR; y[i] = Math.min(1, t / 0.006) * Math.exp(-t / 0.08) * (Math.sin(ph) + 0.3 * Math.sin(2 * ph)); }
  return y;
}
function destello() { // brillo de espejo
  const y = mk(1.2);
  [[0, 2637], [0.06, 3322], [0.12, 3951], [0.18, 5274]].forEach(([t, f]) => { ring(y, t, f, 0.16, 0.4); ring(y, t, f * 1.006, 0.16, 0.25); });
  return y;
}
function fiasco() { // "¡tampoco!": dos notas que se caen
  const y = mk(0.7);
  let ph = 0;
  for (let i = 0; i < S(0.65); i++) { const t = i / SR; const f = t < 0.2 ? 330 : 247 * Math.pow(0.8, (t - 0.2) / 0.45) * (1 + 0.02 * Math.sin(TAU * 7 * t)); ph += (TAU * f) / SR; const g = t < 0.2 ? Math.min(1, t / 0.01, (0.2 - t) / 0.03) : Math.min(1, (t - 0.2) / 0.01) * Math.exp(-(t - 0.2) / 0.2); y[i] = g * (Math.sin(ph) + 0.4 * Math.sin(2 * ph) + 0.25 * Math.sin(3 * ph)); }
  return y;
}
function tic(alto) { const y = mk(0.12); B.golpeSeco(y, 0, { f0: alto ? 2400 : 1900, f1: alto ? 1800 : 1400, tau: 0.006, amp: 0.9 }); ring(y, 0, alto ? 3100 : 2500, 0.015, 0.25); return y; }
function parpado(baja) { // párpado lentísimo: tono que baja o sube, blando
  const n = S(0.45), y = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) { const u = i / n; ph += (TAU * (baja ? 520 - 300 * u : 220 + 300 * u)) / SR; y[i] = Math.pow(Math.sin(Math.PI * u), 1.5) * (Math.sin(ph) + 0.25 * Math.sin(2 * ph)); }
  return y;
}
function calorcito(r, dur) { // la pared se entibia: acorde grave que crece y se va
  const n = S(dur), y = new Float32Array(n);
  const z = ruido(n, r); lp(z, 500, 0.7);
  for (let i = 0; i < n; i++) { const t = i / SR, e = Math.pow(Math.sin(Math.PI * Math.min(1, t / dur)), 1.3); y[i] = e * (0.6 * Math.sin(TAU * 130.8 * t) + 0.45 * Math.sin(TAU * 196 * t) + 0.3 * Math.sin(TAU * 261.6 * t + Math.sin(TAU * 3 * t) * 0.3) + 0.5 * z[i]); }
  return y;
}
function frasco(tapa) { // vidrio + rosca (tapa) o pop (abre)
  const y = mk(0.7);
  if (tapa) {
    ring(y, 0, 2050, 0.09, 0.5); ring(y, 0, 3420, 0.05, 0.3); B.golpeSeco(y, 0, { f0: 700, f1: 380, tau: 0.02, amp: 0.8 });
    [0.1, 0.16, 0.22].forEach((t, k) => ring(y, t, 2500 + 250 * k, 0.02, 0.3));
  } else {
    B.golpeSeco(y, 0, { f0: 900, f1: 260, tau: 0.04, amp: 1 }); ring(y, 0.02, 1750, 0.16, 0.35); ring(y, 0.02, 2900, 0.1, 0.18);
  }
  return y;
}
function choqueLampara(r) { // "pum" hueco + tela + base que da vueltas hasta quedarse quieta (0.8 s)
  const y = mk(1.3);
  B.golpeSeco(y, 0, { f0: 170, f1: 62, tau: 0.09, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.03, amp: 0.6, lp: 1800 });
  ring(y, 0.005, 640, 0.14, 0.3); ring(y, 0.005, 1490, 0.07, 0.16);
  const z = barrido(ruido(S(0.2), r), 900, 400, 1);
  for (let i = 0; i < z.length; i++) y[S(0.06) + i] += 0.35 * z[i] * Math.sin((Math.PI * i) / z.length);
  let t = 0.2, d = 0.15; // tambaleo cada vez más rápido
  while (t < 0.78) { B.golpeSeco(y, t, { f0: 420, f1: 250, tau: 0.018, amp: 0.45 }); ring(y, t, 980, 0.03, 0.14); t += d; d = Math.max(0.028, d * 0.8); }
  B.golpeSeco(y, 0.8, { f0: 230, f1: 110, tau: 0.04, amp: 0.6 });
  return y;
}

// ---------------------------------------------------------------------------------------------------------------
// Música propia de este video: vals nocturno de celesta y pizzicato en re menor (no es el motivo del pan)
// ---------------------------------------------------------------------------------------------------------------
const nota = (m) => 261.6256 * Math.pow(2, (m - 60) / 12);
function celesta(y, t0, midi, amp, dur = 0.9) {
  const f = nota(midi), s0 = S(t0), w = (TAU * f) / SR;
  for (let i = 0; s0 + i < y.length && i < S(dur); i++) {
    const t = i / SR;
    y[s0 + i] += amp * Math.min(1, t / 0.001, (dur - t) / 0.03) * (Math.exp(-t / 0.32) * Math.sin(w * i) + 0.3 * Math.exp(-t / 0.12) * Math.sin(3 * w * i) + 0.14 * Math.exp(-t / 0.05) * Math.sin(6.3 * w * i));
  }
}
function pizz(y, t0, midi, amp, dur = 0.4) {
  const f = nota(midi), s0 = S(t0), w = (TAU * f) / SR;
  for (let i = 0; s0 + i < y.length && i < S(dur); i++) {
    const t = i / SR;
    y[s0 + i] += amp * Math.min(1, t / 0.001) * (Math.exp(-t / 0.11) * Math.sin(w * i) + 0.45 * Math.exp(-t / 0.07) * Math.sin(2 * w * i + 0.4) + 0.2 * Math.exp(-t / 0.04) * Math.sin(3 * w * i + 1));
  }
}
const BASE = [10.0, 47.35];
function musica() {
  const m = new Float32Array(NV);
  const q = 60 / 152; // negra del vals
  // B a oscuras: pizzicato de puntitas, se corta al prender; luego celesta corta hasta el congelado
  for (let t = 2.9, k = 0; t < 7.65; t += q, k++) pizz(m, t, [50, 57, 62, 49, 57, 61, 48, 57, 60, 47, 55, 59][k % 12], k % 3 === 0 ? 0.95 : 0.55);
  [74, 77, 81].forEach((p, k) => celesta(m, 7.75 + 0.14 * k, p, 0.8));
  // base: vals suave, bajo en 1, acorde en 2 y 3, celesta cantando por frases
  const ac = [[50, 65, 69], [46, 65, 70], [53, 65, 69], [48, 64, 67]];
  const mel = [[81, 0, 77], [0, 79, 77], [81, 0, 84], [79, 0, 0], [77, 0, 74], [0, 74, 77], [79, 0, 77], [74, 0, 0]];
  for (let k = 0; BASE[0] + k * q < BASE[1]; k++) {
    const t = BASE[0] + k * q, compas = Math.floor(k / 3), p = k % 3, c = ac[compas % 4];
    if (p === 0) pizz(m, t, c[0], 1, 0.5); else { pizz(m, t, c[1], 0.45); pizz(m, t, c[2], 0.4); }
    const n = mel[compas % 8][p];
    const vivo = t > 29.6 && t < 41.2; // espejos y cronómetro: más chispa
    if (n) celesta(m, t, n, 0.5);
    if (vivo && p > 0) celesta(m, t + q / 2, c[p] + 12, 0.3, 0.4);
  }
  // C: plan del frasco, mayor y travieso (se corta al apagar)
  for (let k = 0; 48.6 + k * q < 52.55; k++) { const t = 48.6 + k * q, p = k % 3; pizz(m, t, p === 0 ? [50, 55, 57][Math.floor(k / 3) % 3] : [66, 67, 64][Math.floor(k / 3) % 3] + (p === 2 ? 3 : 0), p === 0 ? 1 : 0.6); if (p === 0) celesta(m, t, [78, 79, 81][Math.floor(k / 3) % 3], 0.5); }
  // D: de puntitas a oscuras hasta el choque
  [50, 51, 52, 53, 54].forEach((p, k) => pizz(m, 55.5 + 0.36 * k, p, 0.9));
  // E: final
  [74, 69, 62].forEach((p, k) => celesta(m, 62.0 + 0.012 * k, p, 0.8, 0.58));
  return m;
}
const SEGMENTOS_MUSICA = [[2.9, 7.68, 0.01, -19], [7.75, 9.3, 0.005, -17], [BASE[0], BASE[1], 0.25, -20], [48.6, 52.6, 0.006, -18], [55.5, 57.35, 0.01, -18], [62.0, DUR, 0.1, -10]];
function busMusica() {
  const m = musica();
  const bus = estereo(NV);
  // eco corto tipo cuarto chico (tres rebotes por canal)
  const taps = { L: [[0, 1], [0.021, 0.3], [0.043, 0.18], [0.067, 0.1]], R: [[0, 1], [0.027, 0.3], [0.049, 0.18], [0.073, 0.1]] };
  for (const c of ['L', 'R']) for (const [d, g] of taps[c]) { const o = S(d); for (let i = 0; i + o < NV; i++) bus[c][i + o] += m[i] * g; }
  for (let i = 0; i < NV; i++) {
    const t = i / SR;
    let g = 0;
    for (const [a, b, fo] of SEGMENTOS_MUSICA) if (t >= a && t < b) g = Math.max(g, Math.min(1, (t - a) / 0.002, (b - t) / fo));
    bus.L[i] *= g; bus.R[i] *= g;
  }
  for (const [a, b, , nivel] of SEGMENTOS_MUSICA) { // cada tramo a su nivel (RMS del tramo)
    let e = 0; const i0 = S(a), i1 = S(b);
    for (let i = i0; i < i1; i++) e += bus.L[i] * bus.L[i] + bus.R[i] * bus.R[i];
    const g = (VOZ_REF * db(2) * db(nivel)) / Math.sqrt(e / (2 * (i1 - i0)) + 1e-12);
    for (let i = i0; i < i1; i++) { bus.L[i] *= g; bus.R[i] *= g; }
  }
  return bus;
}

// ---------------------------------------------------------------------------------------------------------------
// Principal
// ---------------------------------------------------------------------------------------------------------------
const picoDe = (x) => { let m = 0; for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i])); return m; };
function sumar(dst, src, g = 1) { for (let i = 0; i < NV; i++) { dst.L[i] += src.L[i] * g; dst.R[i] += src.R[i] * g; } }

function main() {
  const t0 = Date.now();
  const MED = leerJson(path.join(CRUDA, 'medidas.json'));
  for (const l of NARR) if (!MED.medidas.some((x) => x.id === l.id && x.rate === 0 && x.texto === l.texto)) throw new Error(`voz-cruda no coincide con el guion: ${l.guion}`);
  const elegidas = elegirTomas(MED);
  const narr = capaNarrador(elegidas);
  for (const f of narr.frases) {
    const h = f.h;
    console.log(`${h.linea.guion.padEnd(4)} ${h.cabe ? '   ' : '!! '}${f.inicioHabla.toFixed(2)}–${f.finHabla.toFixed(2)} (≤ ${h.linea.termina}, sobra ${(h.linea.termina - f.finHabla).toFixed(2)})`);
  }
  const PREF = picoDe(narr.capa.L); // pico del narrador: referencia de los efectos
  const r = azar(3031);
  const fx = estereo(NV);
  // y: señal mono, t: segundo del video, rel: dB bajo el pico del narrador, pan −1..1
  const pon = (y, t, rel, pan = 0) => {
    const g = (PREF * db(-rel)) / Math.max(picoDe(y), 1e-9);
    colocar(fx, espacio(Float32Array.from(y, (v) => v * g), { seco: 1, humedo: 0, pan }), t);
  };
  const tilo = (id, t, rel = 7, pan = 0.1) => pon(TILO_SONIDOS[id](), t, rel, pan);

  // duda
  pon(pasoBlando(r), 0.04, 18, -0.1); pon(boing(420, 620, 0.22, 0.12), 0.2, 20); // se para de puntitas
  pon(clic(r, false), 0.5, 6, 0.1);
  tilo('T2', 2.3); pon(boing(280, 780, 0.38, 0.3), 2.2, 13);
  [3.3, 5.4, 6.9].forEach((t, k) => pon(whoosh(r, 0.22, 500, 1500, 1.4), t, 22, [-0.2, 0.3, 0][k]));
  pon(clic(r, true), 7.7, 8, 0.1);

  // congelado
  pon(clic(r, false), 9.28, 8, 0.1);
  pon(congelado(r), 9.3, 11);
  { const a = 9.3, Dz = 47.6 - a, z = zumbidoCongelado(Dz, azar(3)), g = (PREF * db(-32)) / picoDe(z);
    const bus = espacio(Float32Array.from(z, (v, i) => v * g * lineal([[0, 0], [0.4, 1], [Dz - 0.3, 1], [Dz, 0]], i / SR)), { seco: 1, humedo: 0, pan: 0 });
    colocar(fx, bus, a); }
  [0, 2, 4, 7, 9, 12].forEach((p, k) => pon(rebote(1318 * Math.pow(2, p / 12), 0.8), 9.5 + 0.075 * k, 20, -0.6 + 0.24 * k));
  [10.35, 10.75, 11.15, 11.55].forEach((t, k) => pon(pasoBlando(r, 0.9), t, 22, -0.2 + 0.1 * k));
  pon(tin(2300, 0.12), 12.0, 17, 0.15); // toca una y vibra

  // rebotes: ventana, pared, techo, piso, pared
  [[13.9, 880, 0.35], [15.24, 988, 0.5], [15.68, 1175, 0], [16.42, 1175, -0.2], [16.9, 784, -0.1], [17.6, 988, 0.5]].forEach(([t, f, p]) => pon(rebote(f), t, 12, p));
  [[14.0, 1.1], [15.3, 0.35], [15.75, 0.6], [16.5, 0.35], [17.0, 0.55]].forEach(([t, d]) => pon(rasgado(r, d), t, 31, 0.1));

  // la pared se queda con un poquito; 100 puntos
  [[19.55, 1046], [20.45, 1017]].forEach(([t, f]) => { pon(rebote(f), t, 13, 0.1); pon(absorbe(), t + 0.06, 18, 0.1); });
  pon(rebote(988), 21.3, 12, 0.2); pon(absorbe(), 21.36, 13, 0.2);
  for (let k = 0; k < 10; k++) pon(tin(1500 + 130 * k, 0.06), 23.5 + 0.15 * k, 23, -0.4 + 0.08 * k);
  pon(absorbe(), 25.45, 17, 0.1);
  pon(sello(r, 1.3), 25.6, 7);

  // espejos
  pon(destello(), 27.7, 15, 0.2);
  pon(fiasco(), 28.7, 13);
  for (let t = 29.7, k = 0; t < 32.3; k++) { pon(rebote(1480 * Math.pow(0.985, k), 1), t, 17 + 0.7 * k, k % 2 ? 0.45 : -0.45); t += 0.2 * Math.pow(0.965, k); }
  pon(sello(r, 1.0), 30.5, 10);
  pon(sello(r, 1.0), 32.3, 10);

  // cronómetro y parpadeo
  pon(tin(2400, 0.2), 33.8, 14, 0.2);
  for (let k = 0; k < 6; k++) pon(tic(k % 2 === 0), 34.1 + 0.5 * k, 22, 0.2);
  pon(sello(r, 1.2), 35.2, 8);
  pon(parpado(true), 37.6, 15); pon(parpado(false), 38.15, 15);
  pon(sello(r, 1.3), 39.7, 7);

  // respuesta
  for (let k = 0; k < 26; k++) { const t = 42.2 + 1.8 * (k / 26) + 0.04 * r(); pon(whoosh(r, 0.16, 900, 2400, 1.4), t, 30, -0.8 + 1.6 * r()); pon(absorbe(), t + 0.14, 25, -0.8 + 1.6 * r()); }
  pon(calorcito(r, 3.2), 43.6, 22);
  pon(sello(r, 1.9), 44.9, 5);
  pon(boing(300, 1500, 1.0, 0.22), 44.92, 13);
  tilo('T3', 46.7);

  // descongelado y frasco
  pon(descongelado(r), 47.6 - 0.4, 12); // su "pop" (a 0.4 s) cae en 47.6
  pon(clic(r, true), 48.2, 8, 0.1);
  pon(whoosh(r, 0.3, 500, 1500, 1.5), 50.4, 18, 0.1);
  pon(frasco(true), 51.7, 10, 0.1);
  tilo('T4', 51.9, 9);
  pon(clic(r, false), 52.6, 7, 0.1);
  pon(frasco(false), 53.3, 10, 0.05);
  tilo('T6', 55.0);
  [55.5, 55.86, 56.22, 56.58, 56.94].forEach((t, k) => pon(pasoBlando(r), t, 16, -0.2 + 0.1 * k));
  pon(choqueLampara(r), 57.4, 4, 0.2);
  pon(clic(r, true), 59.0, 8, -0.1);
  pon(boing(150, 260, 0.6, 0.35, 1), 60.9, 14);
  tilo('T7', 61.58, 8, 0);

  // música (bus propio con su nivel) y mezcla
  const mus = busMusica();
  const mix = estereo(NV);
  sumar(mix, fx); sumar(mix, mus); sumar(mix, narr.capa);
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
    video: `luz-apagada (prueba, ${DUR} s)`,
    generado: new Date().toISOString(),
    tiempo: `segundos del video (${DUR} s = ${Math.round(DUR * FPS)} cuadros a 30 fps)`,
    nota: 'inicio = Whisper alineado sobre la toma, colocado donde el guion pone el inicio de la frase. cuadro = floor(t × 30).',
    voz: 'plancton, Qwen3-TTS local',
    frases: narr.frases.map((f) => ({
      id: f.h.linea.guion, texto: f.h.linea.karaoke[0], renglones: f.h.linea.karaoke, rate: f.h.toma.rate, pausaRecortada: 0, recorrida: r3(f.h.inicioReal - f.h.linea.inicio),
      inicio: r3(f.palabras[0].a), fin: r3(f.palabras[f.palabras.length - 1].b), tope: f.h.linea.termina,
      palabras: f.palabras.map((p) => ({ texto: p.texto, renglon: p.renglon, inicio: r3(p.a), fin: r3(p.b), cuadroInicio: Math.floor(p.a * FPS), cuadroFin: Math.floor(p.b * FPS), dice: p.dice })),
    })),
  };
  fs.writeFileSync(path.join(DIR_AUDIO, 'palabras.json'), JSON.stringify(palabras, null, 2));
  const total = B.contarNoCero(salida, [0, 1]).totalArchivo;
  fs.writeFileSync(path.join(DIR_AUDIO, 'mezcla-medidas.json'), JSON.stringify({
    generado: new Date().toISOString(), archivo: 'mezcla.wav', segundos: total / SR,
    propio: { lufs: r3(propio), dbtp: r3(tpPropio) }, ffmpeg: ff,
    limitador: { maxDb: r3(lim.maxDb), porcentajeMasDe3dB: r3(lim.masDe3), techoDbtp: P.TECHO_DBTP }, gananciaMaster: r3(ganancia),
    narrador: narr.frases.map((f) => ({ id: f.h.linea.guion, rate: f.h.toma.rate, cabe: f.h.cabe, inicioGuion: f.h.linea.inicio, inicioHabla: r3(f.inicioHabla), finHabla: r3(f.finHabla), tope: f.h.linea.termina, sobra: r3(f.h.linea.termina - f.finHabla) })),
  }, null, 2));
  console.log(`Listo en ${((Date.now() - t0) / 1000).toFixed(1)} s → ${path.relative(RAIZ, salida)} (${(total / SR).toFixed(3)} s)`);
}

main();
