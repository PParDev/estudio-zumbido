// Sonido de "La nube que pesa" (canal dudas, modo prueba), ~62 s. Todo en Node.
//
// Genera en public/audio/dudas/nube/: palabras.json, mezcla.wav (48 kHz estéreo, −14 LUFS, pico ≤ −1 dBTP) y
// mezcla-medidas.json. La voz (plancton, velocidad natural) está en voz-cruda/. Copia de sonido-luz-apagada.cjs: la voz de
// Tilo (vozTilo, TILO y TILO_SONIDOS) es idéntica. Los inicios de cada frase salen de la duración real de la voz
// (huecos cortos); efectos y música cuelgan de esos inicios. Segundos del video.
//
// Uso: npm run sonido:nube   (--sin-ffmpeg para saltar la medición con ffmpeg)
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const DIR_AUDIO = path.join(RAIZ, 'public', 'audio', 'dudas', 'nube');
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

const DUR = 62.0;
const PARAMS = { ...P.PARAMS, DUR, SILENCIO: [1e6, 1e6], FIN_PILA: 1e6, DESGARRO: [1e6, 1e6], DESAFINA_DESDE: 1e6, PILA_FRENO: [1e6, 1e6] };
const B = new Function(...Object.keys(PARAMS), `${P.codigo}
return { SR, FPS, N, S, db, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, filtrar, lp, hp, bp, espacio,
  rmsActivo, rmsPico, lufsIntegrado, picoReal, leerWavMono, escribirWav, remuestrear, golpeSeco, rafaga, limitar, contarNoCero, medirFfmpeg };`)(...Object.values(PARAMS));
const { SR, FPS, S, db, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, lp, hp, bp, espacio, rmsActivo } = B;
const NV = B.N;
if (NV !== Math.round(DUR * SR)) throw new Error('la biblioteca no quedó en la duración pedida');
const VOZ_REF = P.VOZ_REF;
const TAU = 2 * Math.PI;

const NARR = [
  ['N1', 'Una nube tan esponjosa... ¿cuánto pesará?'],
  ['N2', '¿Nada? ¿Lo que pesa una almohada?'],
  ['N3', 'Congelemos el cielo. Esta nube es de las chiquitas, y aun así mide como un kilómetro por lado.'],
  ['N4', 'Por dentro es casi puro aire. El agua va en gotitas tan chiquitas que en un metro cúbico hay como medio gramo: unas diez gotas.'],
  ['N5', 'Pero en esta nube caben mil millones de esos cubos. Súmalos... ¡y salen unas quinientas toneladas! Como cien elefantes.'],
  ['N6', '¿Y cómo no se cae? Sí se cae, pero muy despacito: cada gotita baja apenas unos treinta metros en una hora.'],
  ['N7', 'Y desde abajo sube aire tibio que la empuja más rápido de lo que ella baja.'],
  ['N8', 'Además, el aire de ese mismo cubo pesa como dos mil veces más que el agua.'],
  ['N9', 'Así que sí: una nube pesa como cien elefantes. Solo que en gotitas, y el aire las carga.'],
  ['N10', 'Tilo quiere comprobarlo.'],
  ['N11', 'Bueno... ya pesa algo.'],
].map(([guion, texto]) => ({ id: guion.toLowerCase(), guion, inicio: 0, texto, karaoke: [texto], termina: DUR }));
// huecos antes de cada frase (el de N11 se calcula para que termine a DUR − 0.9)
const HUECOS = [0.4, 0.5, 1.4, 0.4, 0.4, 0.4, 0.35, 0.35, 0.4, 2.2, null];
function colocarFrases(MED) {
  let t = 0;
  NARR.forEach((l, i) => {
    const m = MED.medidas.find((x) => x.id === l.id && x.rate === 0);
    if (!m) throw new Error('falta ' + l.id);
    if (HUECOS[i] === null) t = Math.max(t, DUR - 0.9 - m.voz);
    else t += HUECOS[i];
    l.inicio = +t.toFixed(3);
    l.termina = +(t + m.voz).toFixed(3);
    l.vozDur = m.voz;
    t = l.termina;
  });
}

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

// Efectos propios de "nube"
function brisa(dur, r) { // viento suave en el pasto
  const n = S(dur), z = ruido(n, r); lp(z, 900, 0.7); hp(z, 120, 0.7);
  for (let i = 0; i < n; i++) { const t = i / SR; z[i] *= 0.6 + 0.4 * Math.sin(TAU * 0.23 * t) * Math.sin(TAU * 0.11 * t + 1); }
  return z;
}
function choqueSuave(r) { // báscula de resorte al pisar el pasto
  const y = mk(0.5);
  B.golpeSeco(y, 0, { f0: 190, f1: 80, tau: 0.05, amp: 0.8 });
  B.rafaga(y, 0, r, { tau: 0.04, amp: 0.3, lp: 900 });
  ring(y, 0.01, 1200, 0.05, 0.25); ring(y, 0.02, 2100, 0.03, 0.15);
  return y;
}
function lluvia(r, dur) { // lluvia chiquita de caricatura, solo gotas
  const n = S(Math.max(0.5, dur)), y = new Float32Array(n);
  for (let k = 0; k < dur * 38; k++) {
    const t = r() * (dur - 0.05), f = 1500 + r() * 2600;
    ring(y, t, f, 0.012 + r() * 0.01, 0.3 + r() * 0.5);
  }
  const z = ruido(n, r); hp(z, 3500, 0.7);
  for (let i = 0; i < n; i++) { const t = i / SR; y[i] += 0.06 * z[i] * Math.min(1, t / 0.3, (dur - t) / 0.3); }
  return y;
}
function sacudida(r) { // se sacude como perrito: temblor mojado
  const n = S(0.6), y = new Float32Array(n), z = ruido(n, r); bp(z, 1800, 0.8);
  for (let i = 0; i < n; i++) { const t = i / SR; y[i] = z[i] * Math.sin(TAU * 17 * t) ** 2 * Math.min(1, t / 0.02) * Math.exp(-t / 0.3); }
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
let SEGMENTOS_MUSICA = [];
let LAY = null; // inicios y finales de cada frase (se llena en main)
// Motivo propio: marimba/pizzicato y celesta en do mayor, de paseo en el pasto. Silencio de golpe al congelar.
function musica() {
  const m = new Float32Array(NV);
  const q = 60 / 132;
  // A: paseo bobo antes del congelado
  const pasea = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]];
  for (let t = 0.35, k = 0; t < LAY.s3 - 0.05; t += q, k++) {
    const c = pasea[Math.floor(k / 3) % 4], p = k % 3;
    pizz(m, t, p === 0 ? c[0] - 12 : c[p], p === 0 ? 0.95 : 0.55);
    if (p === 0 && k > 2) celesta(m, t, c[2] + 12, 0.4, 0.6);
  }
  // B: base de la explicación, vals suave (bajo, acorde, celesta que canta)
  const ac = [[48, 64, 67], [53, 65, 69], [55, 67, 71], [48, 64, 67], [57, 64, 69], [53, 65, 69], [55, 67, 71], [48, 67, 72]];
  const mel = [[76, 0, 79], [0, 77, 76], [74, 0, 77], [0, 76, 74], [72, 0, 76], [0, 74, 72], [71, 0, 74], [72, 0, 0]];
  for (let k = 0; LAY.s4 + k * q < LAY.e9 + 0.05; k++) {
    const t = LAY.s4 + k * q, compas = Math.floor(k / 3), p = k % 3, c = ac[compas % 8];
    if (p === 0) pizz(m, t, c[0], 1, 0.5); else { pizz(m, t, c[1], 0.45); pizz(m, t, c[2], 0.4); }
    const n = mel[compas % 8][p];
    if (n) celesta(m, t, n, 0.5);
    if (t > LAY.s7 && t < LAY.e8 && p > 0) celesta(m, t + q / 2, c[p] + 12, 0.28, 0.4);
  }
  // C: descongelado y a la báscula: pizzicato travieso que se corta al llover
  for (let t = LAY.e9 + 1.65, k = 0; t < LAY.cOff; t += q * 0.5, k++) pizz(m, t, [60, 67, 64, 67, 62, 67, 65, 69][k % 8], k % 2 === 0 ? 0.9 : 0.55);
  // D: remate
  [76, 71, 64].forEach((p, k) => celesta(m, LAY.fin + 0.012 * k, p, 0.8, 0.58));
  return m;
}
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
  colocarFrases(MED);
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

  const F = narr.frases;
  const pw = (i, re, k = 0) => { // inicio (s) de la palabra que casa con re en la frase i
    const m = F[i].palabras.filter((p) => re.test(normTxt(p.texto)));
    if (!m[k]) throw new Error('palabra no hallada: ' + re + ' en ' + F[i].h.linea.guion);
    return m[k].a;
  };
  const s = F.map((f) => f.inicioHabla), e = F.map((f) => f.finHabla);
  LAY = { s3: s[2], s4: s[3], s7: s[6], e8: e[7], e9: e[8], cOff: s[10] - 1.25, fin: e[10] + 0.12 };
  const gis = (t, dur, rel = 31) => pon(rasgado(r, dur), t, rel, 0.1);

  // N1: pasto, brisa; Tilo alza la mano y pellizca la nube; "¿mm?" en "pesará"
  { const Dz = LAY.s3 - 0.1, z = brisa(Dz, azar(5)), g = (PREF * db(-35)) / picoDe(z);
    colocar(fx, espacio(Float32Array.from(z, (v, i) => v * g * lineal([[0, 0], [0.5, 1], [Dz - 0.3, 1], [Dz, 0]], i / SR)), { seco: 1, humedo: 0, pan: 0 }), 0); }
  pon(whoosh(r, 0.3, 500, 1400, 1.4), s[0] + 0.7, 24, 0.1);
  pon(tic(true), s[0] + 1.25, 20, 0.2); // pellizco
  tilo('T2', pw(0, /pesara/) - 0.05);
  // N2: sopla; almohada; risita en el hueco
  pon(whoosh(r, 0.45, 400, 1800, 1.3, 0.3), s[1] + 0.2, 20, -0.1);
  pon(boing(200, 520, 0.3, 0.2), pw(1, /almohada/), 14);
  tilo('T4', e[1] + 0.12, 9);
  // congelado
  pon(clic(r, false), s[2] - 0.03, 8, 0.1);
  pon(congelado(r), s[2] - 0.01, 11);
  { const a0 = s[2], Dz = e[8] + 1.2 - a0, z = zumbidoCongelado(Dz, azar(3)), g = (PREF * db(-32)) / picoDe(z);
    colocar(fx, espacio(Float32Array.from(z, (v, i) => v * g * lineal([[0, 0], [0.4, 1], [Dz - 0.3, 1], [Dz, 0]], i / SR)), { seco: 1, humedo: 0, pan: 0 }), a0); }
  // N3: Tilo camina, el cubo de alambre se dibuja, S1 "kilómetro"
  [0.7, 1.1, 1.5].forEach((d, k) => pon(pasoBlando(r, 0.9), s[2] + d, 23, -0.2 + 0.2 * k));
  gis(s[2] + 1.9, 1.4); pon(tin(2300, 0.14), s[2] + 3.3, 18, 0.15);
  pon(sello(r, 1.3), pw(2, /kilometro/), 7);
  // N4: cubito de 1 m, diez gotitas, S2 "medio gramo"
  pon(tin(1800, 0.12), s[3] + 0.3, 17, -0.1);
  { const t0 = pw(3, /diez/); for (let k = 0; k < 10; k++) pon(tin(1500 + 130 * k, 0.06), t0 + 0.14 * k, 23, -0.4 + 0.08 * k); }
  pon(sello(r, 1.2), pw(3, /medio/), 8);
  // N5: rejilla que se multiplica, S3 y S4, elefantes
  { const t0 = pw(4, /mil/); for (let k = 0; k < 24; k++) pon(tic(k % 2 === 0), t0 + 0.9 + 0.5 * Math.pow(0.93, k) * k * 0.4 + 0.02 * k, 26, -0.6 + 0.05 * k); }
  pon(sello(r, 1.3), pw(4, /toneladas/), 7);
  [0, 1, 2].forEach((k) => pon(boing(160 - 15 * k, 300 - 25 * k, 0.4, 0.2), pw(4, /elefantes/) - 0.25 + 0.2 * k, 16, -0.3 + 0.3 * k));
  pon(sello(r, 1.8), pw(4, /elefantes/), 5);
  tilo('T1', pw(4, /elefantes/) + 0.7, 13, 0.2);
  // N6: gotita grande que baja lentísimo; S5 "una hora"
  pon(whoosh(r, 0.5, 300, 1200, 1.4), s[5] + 0.3, 20);
  gis(pw(5, /despacito/), 0.8, 32);
  pon(tin(2000, 0.12), pw(5, /treinta/), 17, 0.1);
  pon(sello(r, 1.3), pw(5, /hora/), 7);
  pon(parpado(true), pw(5, /hora/) + 0.3, 20);
  // N7: aire tibio que sube y empuja
  [0, 0.45, 0.9, 1.35].forEach((d, k) => pon(whoosh(r, 0.55, 250, 1100 + 150 * k, 1.5, 0.6), pw(6, /aire/) + d, 24, -0.5 + 0.35 * k));
  pon(boing(300, 650, 0.35, 0.15), pw(6, /rapido/), 16);
  // N8: el cubo se pinta de gis, balanza que se va al lado del aire, S6 "dos mil"
  gis(s[7] + 0.4, 1.0, 31);
  pon(boing(500, 120, 0.9, 0.1), pw(7, /dos/) - 0.3, 18);
  pon(sello(r, 1.3), pw(7, /dos/), 7);
  // N9: respuesta
  pon(sello(r, 1.9), pw(8, /cien/), 5);
  pon(boing(300, 1500, 1.0, 0.22), pw(8, /cien/) + 0.02, 13);
  tilo('T3', e[8] + 0.1);
  // descongelado
  pon(descongelado(r), e[8] + 1.2, 12); // su "pop" (a 0.4 s) cae en e9 + 1.6
  [0.15, 0.5, 0.85, 1.2, 1.55].forEach((d, k) => pon(pasoBlando(r), e[8] + 1.65 + d - 0.2 + 0.0, 17, -0.2 + 0.1 * k));
  // N10 y báscula
  pon(clic(r, true), s[9] - 0.1, 9, 0.1);
  const tb = e[9] + 0.35;
  pon(choqueSuave(r), tb, 12, 0);                       // pone la báscula en el pasto
  pon(boing(180, 300, 0.4, 0.3), tb + 0.55, 14, 0.1);  // Tilo se sube
  pon(tic(false), tb + 0.9, 18, 0.15);                  // la aguja marca 0
  pon(fiasco(), tb + 1.3, 12);
  pon(whoosh(r, 0.9, 250, 900, 1.3, 0.3), tb + 2.3, 20, 0.2); // baja la nubecita
  pon(lluvia(r, LAY.cOff - (tb + 2.8)), tb + 2.8, 24, 0);       // llueve solo sobre él
  { const t1 = tb + 3.3, t2 = LAY.cOff; for (let k = 0; t1 + k * 0.4 < t2; k++) pon(tic(k % 3 !== 0), t1 + k * 0.4, 21 - Math.min(5, k * 0.6), 0.15); }
  // N11: sacude el agua y suspira
  pon(sacudida(r), s[10] - 1.45, 17, 0);
  tilo('T7', s[10] - 1.0, 9, 0);
  pon(boing(150, 260, 0.6, 0.35, 1), e[10] - 0.35, 17);
  pon(tic(true), e[10] - 0.05, 20, 0.15);

  SEGMENTOS_MUSICA = [[0.35, LAY.s3 - 0.05, 0.01, -19], [LAY.s4, LAY.e9 + 0.05, 0.25, -20], [LAY.e9 + 1.65, LAY.cOff, 0.01, -18], [LAY.fin, DUR, 0.1, -10]];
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
    video: `nube (prueba, ${DUR} s)`,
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
