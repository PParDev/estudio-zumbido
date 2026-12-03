// Sonido de "El pan que siempre cae mal" (canal dudas, modo prueba), 61.0 s (Nadia Ruiz, sonido). Todo en Node.
//
// Genera en public/audio/dudas/pan-tostado/:
//   voz-cruda/ + voz-pan-tostado.json   N1–N12 con Sabina (herramientas/voz-windows/voz-windows-palabras.ps1, Rate 0/1/2)
//   palabras.json                        tiempos por palabra del narrador, en segundos del video (formato de liminal/cliente-detras)
//   mezcla.wav                           61.0 s, 48 kHz estéreo, 16 bit, −14 LUFS, pico real ≤ −1 dBTP
//   mezcla-medidas.json                  Rate por frase, LUFS y pico (propio y ffmpeg)
//
// Base técnica: scripts/pocos/sonido-aerogenerador.cjs (copiado, no modificado). Reutiliza SIN MODIFICAR la biblioteca de
// liminal (se evalúa sin su `main();`) y voz-windows-palabras.ps1.
//
// "Voz de Tilo": la función vozTilo() y la constante TILO son iguales para todos los videos del canal (copiar tal cual).
//
// Uso: npm run sonido:pan-tostado   (--sin-ffmpeg para saltar la medición con ffmpeg; --sabina para la voz de Windows; con --sabina --voz se regenera)
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const RAIZ = path.resolve(__dirname, '..', '..');
const DIR_AUDIO = path.join(RAIZ, 'public', 'audio', 'dudas', 'pan-tostado');
const SABINA = process.argv.includes('--sabina'); // por omisión: plancton (Qwen3-TTS local, voz-cruda-v3/)
const CRUDA = path.join(DIR_AUDIO, SABINA ? 'voz-cruda' : 'voz-cruda-v3');
const SIN_FFMPEG = process.argv.includes('--sin-ffmpeg');
const REHACER_VOZ = process.argv.includes('--voz');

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

const RITMO = JSON.parse(fs.readFileSync(path.join(RAIZ, 'src', 'dudas', 'pan-tostado', 'video', 'ritmo.json'), 'utf8'));
const DUR = RITMO.duracion;
/** segundo de la historia (línea de tiempo de 61 s) → segundo del video */
const V = (h) => {
  const k = RITMO.claves;
  for (let i = 0; i < k.length - 1; i++) if (h < k[i + 1][1]) return k[i][0] + ((h - k[i][1]) / (k[i + 1][1] - k[i][1])) * (k[i + 1][0] - k[i][0]);
  return k[k.length - 1][0];
};
const PARAMS = { ...P.PARAMS, DUR, SILENCIO: [1e6, 1e6], FIN_PILA: 1e6, DESGARRO: [1e6, 1e6], DESAFINA_DESDE: 1e6, PILA_FRENO: [1e6, 1e6] };
const B = new Function(...Object.keys(PARAMS), `${P.codigo}
return { SR, FPS, N, S, db, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, filtrar, lp, hp, bp, espacio,
  rmsActivo, rmsPico, lufsIntegrado, picoReal, leerWavMono, escribirWav, remuestrear, golpeSeco, rafaga, limitar, contarNoCero, medirFfmpeg };`)(...Object.values(PARAMS));
const { SR, FPS, S, db, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, lp, hp, bp, espacio, rmsActivo } = B;
const NV = B.N;
if (NV !== Math.round(DUR * SR)) throw new Error('la biblioteca no quedó en la duración de ritmo.json');
const VOZ_REF = P.VOZ_REF;
const TAU = 2 * Math.PI;

// ---------------------------------------------------------------------------------------------------------------
// Línea de tiempo (guion.md de canales/dudas/videos/pan-tostado)
// ---------------------------------------------------------------------------------------------------------------
// [id, inicio, texto del karaoke, texto para Sabina, tope] — tope = fin de la ventana del guion
const NARR = [ // inicios en segundos del VIDEO (los efectos van en segundos de la historia y V() los pasa a video)
  ['N1', 0.1, 'Tilo solo quería desayunar.', null, 1.5],
  ['N2', 3.0, 'Y claro... ¡del lado de la mantequilla! ¿Pura mala suerte? A ver, ¡regresemos el tiempo!', null, 9.0],
  ['N3', 9.75, 'Fíjate: nadie lo aventó. Se asoma por la orilla, se inclina, ¡y empieza a girar!', null, 14.9],
  ['N11', 15.3, '¿Será que la mantequilla pesa más? ¡No! Ese peso casi no cuenta.', null, 19.6],
  ['N4', 20.2, 'Pero la mesa mide unos setenta y cinco centímetros, ¡así que cae en menos de medio segundo!', null, 24.9],
  ['N5', 25.2, '¿Y qué le da tiempo de hacer? ¡Media vuelta, nada más! Si empezó con la mantequilla arriba... ¡acaba abajo!', null, 31.7],
  ['N6', 33.0, 'Para que cayera bien, la mesa tendría que medir unos tres metros. ¡Suerte alcanzando el desayuno!', null, 38.5],
  ['N7', 38.9, 'Y sí lo probaron: niños de muchas escuelas tiraron miles de panes, ¡y sesenta y dos de cada cien cayeron con la mantequilla abajo!', null, 46.7],
  ['N12', 46.9, 'O sea que no es siempre... ¡pero sí casi dos de cada tres veces!', null, 50.9],
  ['N8', 51.8, 'Pero ahora, ¡Tilo tiene un plan!', null, 53.8],
  ['N9', 55.95, '¡Y funciona!', null, 56.9],
  ['N10', 60.2, 'Bueno... casi.', null, 61.5],
].map(([guion, inicio, texto, tts, termina]) => ({ id: guion.toLowerCase(), guion, inicio, texto: tts || texto, karaoke: [texto], termina }));
const SEPARACION = 0.12; // aire mínimo entre frases si hay que recorrer una

// ---------------------------------------------------------------------------------------------------------------
// Voz cruda (Sabina)
// ---------------------------------------------------------------------------------------------------------------
const leerJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
function asegurarVoz() {
  fs.mkdirSync(DIR_AUDIO, { recursive: true });
  const cfg = { voz: 'Microsoft Sabina Desktop', rates: [0, 1, 2], lineas: NARR.map((l) => ({ id: l.id, texto: l.texto, hueco: +(l.termina - l.inicio).toFixed(3) })) };
  const fCfg = path.join(DIR_AUDIO, 'voz-pan-tostado.json');
  const fMed = path.join(CRUDA, 'medidas.json');
  if (fs.existsSync(fMed) && !(REHACER_VOZ && SABINA)) {
    const m = leerJson(fMed);
    if (NARR.every((l) => [0, 1, 2].every((r) => m.medidas.some((x) => x.id === l.id && x.rate === r && x.texto === l.texto)))) return m;
  }
  fs.writeFileSync(fCfg, JSON.stringify(cfg, null, 2));
  if (!SABINA) throw new Error('voz-cruda-v3/medidas.json falta o no coincide con el guion: regenerar con herramientas/qwen3tts/narrar_cinta_qwen.py (lineas-v3.json, plancton_ref.wav, y luego scripts/dudas/alinear-palabras.py)');
  console.log('Generando voz con Sabina (voz-windows-palabras.ps1)…');
  const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(RAIZ, 'herramientas', 'voz-windows', 'voz-windows-palabras.ps1'), '-Lineas', fCfg, '-Salida', CRUDA], { encoding: 'utf8', cwd: RAIZ });
  if (r.status !== 0) throw new Error(`voz-windows-palabras.ps1 falló:\n${r.stdout}\n${r.stderr}`);
  return leerJson(fMed);
}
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
// Rate más bajo que cabe; si una frase anterior se pasó, esta se recorre (inicio real) y se avisa.
function elegirRates(MED) {
  const out = [];
  let finPrevio = -1;
  for (const l of NARR) {
    const inicioReal = Math.max(l.inicio, finPrevio + SEPARACION);
    const tomas = [0, 1, 2].map((r) => toma(MED, l.id, r));
    let k = tomas.findIndex((t) => inicioReal + t.voz <= l.termina); // versión 3: velocidad natural (Rate 0)
    const cabe = k >= 0;
    if (!cabe) k = 2;
    const t = tomas[k];
    finPrevio = inicioReal + t.voz;
    out.push({ linea: l, toma: t, cabe, inicioReal, motivo: `Rate ${k}${cabe ? '' : ' — NO CABE'}${inicioReal > l.inicio + 1e-6 ? ` (recorrida +${(inicioReal - l.inicio).toFixed(2)} s)` : ''}` });
  }
  return out;
}
function capaNarrador(elegidas) {
  const capa = estereo(NV);
  const frases = [];
  for (const h of elegidas) {
    const t = h.toma;
    const x = B.remuestrear(t.src, t.sr, SR);
    hp(x, 80, 0.7); // quita el fondo grave; Sabina queda limpia y cálida (sin efecto de radio)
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
function tocPlato() {
  const y = mk(0.4);
  B.golpeSeco(y, 0, { f0: 520, f1: 300, tau: 0.02, amp: 0.7 });
  ring(y, 0, 1850, 0.06, 0.35); ring(y, 0, 3100, 0.035, 0.2); ring(y, 0.001, 4600, 0.02, 0.1);
  return y;
}
function roceCeramica() {
  const y = mk(0.25);
  ring(y, 0, 2400, 0.05, 0.3); ring(y, 0, 3700, 0.03, 0.2);
  return y;
}
function whoosh(r, dur, fa, fb, q = 1.6, pico = 0.5) {
  const n = S(dur);
  const x = barrido(ruido(n, r), fa, fb, q);
  for (let i = 0; i < n; i++) x[i] *= Math.pow(Math.sin(Math.PI * Math.pow(i / n, 1 - pico + 0.2)), 2);
  return x;
}
function splat(r, tam = 1) {
  const y = mk(0.5);
  B.golpeSeco(y, 0, { f0: 140 * Math.sqrt(tam), f1: 52, tau: 0.09 * tam, amp: 1 });
  const x = barrido(ruido(S(0.25 * tam), r), 2000, 420, 1.2, (u) => Math.pow(u, 0.6));
  for (let i = 0; i < x.length; i++) y[i] += 0.8 * x[i] * Math.exp(-i / SR / (0.06 * tam));
  for (let k = 0; k < 3; k++) { // burbujitas de mantequilla
    const t = 0.05 + 0.05 * k + 0.02 * r();
    const f = 420 + 160 * k + 80 * r();
    for (let i = 0; i < S(0.06); i++) { const tt = i / SR; y[S(t) + i] += 0.28 * Math.exp(-tt / 0.015) * Math.sin(TAU * (f + 900 * tt) * tt); }
  }
  return y;
}
function plopSeco() {
  const y = mk(0.25);
  B.golpeSeco(y, 0, { f0: 480, f1: 200, tau: 0.05, amp: 1 });
  B.golpeSeco(y, 0, { f0: 120, f1: 80, tau: 0.04, amp: 0.4 });
  return y;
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
function tinLargo(r, dur) { // "tiiin" que sube
  const n = S(dur + 0.5);
  const y = new Float32Array(n);
  let ph = 0, ph2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, u = Math.min(1, t / dur);
    const f = 700 * Math.pow(3.7, smooth(u) * 0.9 + 0.1 * u);
    ph += (TAU * f) / SR; ph2 += (TAU * f * 2.76) / SR;
    const env = Math.min(1, t / 0.01) * (t < dur ? 0.55 + 0.45 * u : Math.exp(-(t - dur) / 0.14));
    y[i] = env * (0.7 * Math.sin(ph) + 0.22 * Math.sin(ph2) + 0.1 * Math.sin(ph * 0.5));
  }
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
function rebobinado(r) { // cinta acelerada al revés, versión caricatura (2.0 s; se corta al congelar)
  const dur = V(9) - V(7), n = S(dur);
  const y = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) { // zumbido que sube con tremolo cada vez más rápido
    const t = i / SR, u = t / dur;
    const f = 260 * Math.pow(7, u * u * 0.5 + u * 0.5);
    ph += (TAU * f) / SR;
    const saw = ((ph / Math.PI) % 2) - 1;
    y[i] = (0.5 + 0.5 * u) * (0.45 * saw + 0.35 * Math.sin(ph)) * (0.75 + 0.25 * Math.sin(TAU * (14 + 40 * u * u) * t));
  }
  lp(y, 3600, 0.7);
  const x = barrido(ruido(n, r), 400, 3800, 1.4, (u) => u * u);
  for (let i = 0; i < n; i++) y[i] += 0.55 * x[i] * (0.3 + 0.7 * (i / n));
  let t = 0.05; // tic-tic-tic que acelera
  while (t < dur - 0.05) {
    const u = t / dur;
    const c = mk(0.02);
    B.golpeSeco(c, 0, { f0: 1800, f1: 1000, tau: 0.003, amp: 0.5 });
    colocar({ L: y, R: y }, c, t);
    t += 1 / (10 + 55 * u * u);
  }
  for (let i = 0; i < n; i++) y[i] *= Math.min(1, i / S(0.12));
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
function resbalon(r) { // rechinido de goma + roce
  const dur = 0.42, n = S(dur);
  const y = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = t < 0.28 ? 620 + 1250 * smooth(t / 0.28) + 40 * Math.sin(TAU * 38 * t) : 1870 * Math.pow(0.22, (t - 0.28) / 0.14);
    ph += (TAU * f) / SR;
    const saw = ((ph / Math.PI) % 2) - 1;
    y[i] = Math.min(1, t / 0.01) * Math.min(1, (dur - t) / 0.03) * (0.6 * saw + 0.3 * Math.sin(ph));
  }
  bp(y, 1900, 0.5);
  const x = barrido(ruido(n, r), 1000, 1500, 1, (u) => u);
  for (let i = 0; i < n; i++) y[i] += 0.5 * x[i] * Math.min(1, i / S(0.01)) * Math.exp(-i / SR / 0.25);
  return y;
}
function untado(r, dur) { // cuchillo untando: dos pasadas suaves
  const n = S(dur);
  const x = barrido(ruido(n, r), 900, 1600, 0.9, (u) => u);
  for (let i = 0; i < n; i++) { const u = i / n; x[i] *= Math.pow(Math.max(0, Math.sin(TAU * u * 1.5 - 0.3)), 0.8) * Math.min(1, i / S(0.04)); }
  const t = S(0.0); B.rafaga(x, t, r, { tau: 0.02, amp: 0.2, lp: 1200 });
  return x;
}
function arrastre(r, dur) { // pan con mantequilla deslizándose, húmedo y blando
  const n = S(dur);
  const x = barrido(ruido(n, r), 350, 700, 0.8, (u) => u);
  for (let i = 0; i < n; i++) { const t = i / SR; x[i] *= Math.min(1, t / 0.06, (dur - t) / 0.1) * (0.7 + 0.3 * Math.sin(TAU * 9 * t)); }
  return x;
}
function saltito(r) { return mix2(pasoBlando(r, 1.25), boingCorto(), 0.5); }
function boingCorto() { return boing(260, 520, 0.25, 0.25); }
function mix2(a, b, g) { const y = new Float32Array(Math.max(a.length, b.length)); a.forEach((v, i) => { y[i] += v; }); b.forEach((v, i) => { y[i] += v * g; }); return y; }
function palomita(f) { // chasquido suave de palomita marcada
  const y = mk(0.3);
  ring(y, 0, f, 0.05, 0.6); ring(y, 0.07, f * 1.5, 0.09, 0.6);
  return y;
}

// ---------------------------------------------------------------------------------------------------------------
// Motivo musical propio: marimba (alegre) y pizzicato (duda / sigiloso), todo sintetizado
// ---------------------------------------------------------------------------------------------------------------
const nota = (m) => 261.6256 * Math.pow(2, (m - 60) / 12);
function marimba(y, t0, midi, amp, dur = 0.7) {
  const f = nota(midi), s0 = S(t0), tau = Math.min(0.5, 0.32 * Math.pow(440 / f, 0.35));
  const w = (TAU * f) / SR;
  for (let i = 0; s0 + i < y.length && i < S(dur); i++) {
    const t = i / SR;
    const a = Math.min(1, t / 0.0015);
    y[s0 + i] += amp * a * (Math.exp(-t / tau) * Math.sin(w * i) + 0.4 * Math.exp(-t / 0.06) * Math.sin(4 * w * i) + 0.12 * Math.exp(-t / 0.03) * Math.sin(9.2 * w * i));
  }
}
function pizz(y, t0, midi, amp, dur = 0.4) {
  const f = nota(midi), s0 = S(t0), w = (TAU * f) / SR;
  for (let i = 0; s0 + i < y.length && i < S(dur); i++) {
    const t = i / SR;
    y[s0 + i] += amp * Math.min(1, t / 0.001) * (Math.exp(-t / 0.11) * Math.sin(w * i) + 0.45 * Math.exp(-t / 0.07) * Math.sin(2 * w * i + 0.4) + 0.2 * Math.exp(-t / 0.04) * Math.sin(3 * w * i + 1));
  }
}
const BASE = [V(9) + 0.62, V(49.3) - 0.35]; // base rítmica de la explicación, después del silencio del congelado
const D0 = 56.95; // acorde de victoria, después de "¡Y funciona!"
function musica() {
  const m = new Float32Array(NV);
  // A (0–1.9): motivo alegre de marimba (se corta con el splat)
  [72, 76, 79, 76, 81, 79, 76, 79].forEach((p, k) => marimba(m, k * 0.25, p, 0.9));
  marimba(m, 0, 48, 0.8); marimba(m, 1.0, 53, 0.8);
  // B (2.9 → congelado): el motivo dudando, pizzicato a paso vivo (se corta en seco al congelar)
  for (let t = 2.9, k = 0; t < V(9) - 0.05; t += 0.3, k++) pizz(m, t, [57, 60, 64, 60, 55, 59, 62, 59][k % 8], k % 4 === 0 ? 0.9 : 0.6);
  // Base (explicación): bajo en pizzicato y marimba saltarina a 126 por minuto; se anima en "media vuelta" y en la lluvia
  const n = 60 / 126 / 2;
  const acordes = [[48, 64, 67, 72], [45, 60, 64, 69], [53, 65, 69, 72], [43, 62, 67, 71]];
  for (let k = 0; BASE[0] + k * n < BASE[1]; k++) {
    const t = BASE[0] + k * n;
    const c = acordes[Math.floor(k / 8) % 4];
    const q = k % 8;
    if (q === 0 || q === 3 || q === 6) pizz(m, t, c[0], 0.95, 0.5);
    const vivo = (t > V(25.4) && t < V(32.6)) || t > V(38.6);
    if (q === 2 || q === 4 || q === 7 || (vivo && q % 2 === 1)) marimba(m, t, c[1 + ((k * 5) % 3)] + (vivo ? 12 : 0), vivo ? 0.5 : 0.42, 0.4);
  }
  // C (remate): sigiloso, pizzicato sincopado con cromatismo
  const barra = [[0, 60], [0.24, 63], [0.48, 67], [0.72, 66], [1.08, 63], [1.32, 60]];
  for (let b = 0; b < 3; b++) for (const [d, p] of barra) { const t = V(49.55) + b * 1.44 + d; if (t < V(53.9)) pizz(m, t, p, 0.85); }
  // D: acorde de victoria y carrerita de marimba
  [60, 64, 67, 72].forEach((p, k) => marimba(m, D0 + 0.018 * k, p + 12, 0.8, 1.2));
  [[0.2, 79], [0.34, 84], [0.48, 88]].forEach(([t, p]) => marimba(m, D0 + t, p, 0.6));
  marimba(m, D0, 48, 0.8, 1.2);
  // E: nota final corta
  marimba(m, DUR - 0.5, 72, 0.9, 0.5); marimba(m, DUR - 0.5, 60, 0.7, 0.5);
  return m;
}
// [desde, hasta, fundido de salida, nivel RMS en dB respecto al narrador]
const SEGMENTOS_MUSICA = [[0, 1.9, 0.006, -11], [2.9, V(9), 0.005, -19], [BASE[0], BASE[1], 0.02, -20], [V(49.3), V(53.9), 0.04, -18], [D0, V(56.0), 0.006, -9], [DUR - 0.5, DUR, 0.12, -10]];
function busMusica() {
  const m = musica();
  const bus = estereo(NV);
  // eco corto tipo cuarto chico (tres rebotes por canal) para que la marimba no suene seca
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
  const MED = asegurarVoz();
  const elegidas = elegirRates(MED);
  const narr = capaNarrador(elegidas);
  for (const f of narr.frases) {
    const h = f.h;
    console.log(`${h.linea.guion.padEnd(4)} ${h.cabe ? '   ' : '!! '}${f.inicioHabla.toFixed(2)}–${f.finHabla.toFixed(2)} (≤ ${h.linea.termina}, sobra ${(h.linea.termina - f.finHabla).toFixed(2)}) ${h.motivo}`);
  }
  const PREF = picoDe(narr.capa.L); // pico del narrador: referencia de los efectos
  const r = azar(2027);
  const fx = estereo(NV);
  // y: señal mono, t: segundo de la historia, rel: dB bajo el pico del narrador, pan −1..1
  const pon = (y, t, rel, pan = 0) => ponV(y, V(t), rel, pan);
  const ponV = (y, v, rel, pan = 0) => { // v: segundo del video
    const g = (PREF * db(-rel)) / Math.max(picoDe(y), 1e-9);
    const s = espacio(Float32Array.from(y, (v) => v * g), { seco: 1, humedo: 0, pan });
    colocar(fx, s, v);
  };
  const tilo = (id, t, rel = 7, pan = 0.1) => pon(TILO_SONIDOS[id](), t, rel, pan);

  // 0–1.9 la duda: pasos, toc del plato, roce del codo, whoosh y splat
  [0.18, 0.6, 0.98].forEach((t, k) => pon(pasoBlando(r), t, 17, -0.1 + 0.05 * k));
  pon(tocPlato(), 1.02, 15, 0.1);
  pon(roceCeramica(), 1.24, 20, 0.1);
  pon(whoosh(r, 0.35, 500, 1900, 1.5), 1.32, 14, 0.2);
  tilo('T1', 1.5);
  pon(splat(r, 1), 1.9, 8, 0.15);
  // 2.2 el remolino se hace ?
  tilo('T2', 2.3);
  pon(boing(280, 780, 0.38, 0.3), 2.2, 13, 0);

  // 7.0–9.0 rebobinado, 9.0 congelado
  pon(rebobinado(r), 7.0, 17, 0);
  { const z = congelado(r); pon(z, 9.0, 11, 0); }
  { const z = zumbidoCongelado(V(49.3) - V(9), azar(3)); const D = V(49.3) - V(9); // zumbido suave mientras dura el congelado
    const bus = espacio(Float32Array.from(z, (v, i) => v * lineal([[0, 0], [0.4, 1], [D - 0.3, 1], [D, 0]], i / SR)), { seco: 1, humedo: 0, pan: 0 });
    const g = (PREF * db(-31)) / picoDe(z);
    for (let i = 0; i < bus.L.length; i++) { bus.L[i] *= g; bus.R[i] *= g; }
    colocar(fx, bus, V(9));
  }
  // pasos de Tilo en el congelado (caminando hacia la orilla y hacia la línea de medida)
  [9.6, 10.0].forEach((t, k) => pon(pasoBlando(r, 0.9), t, 22, -0.2 + 0.1 * k));
  [17.9, 18.3, 18.75].forEach((t, k) => pon(pasoBlando(r, 0.9), t, 22, 0.1 + 0.05 * k));

  // gis: flecha de giro (10.2–14.4), línea de medida (17.6–19), pan fantasma (21.6), cinco panes (24.6–26.6)
  pon(tin(2100), 10.2, 17, -0.2);
  pon(rasgado(r, 1.6, 1), 10.35, 28, -0.15);
  pon(rasgado(r, 1.2, 1), 12.6, 28, -0.15);
  pon(tin(2400), 14.4, 17, -0.2);
  pon(rasgado(r, 0.9, 1), 17.65, 28, 0.15);
  pon(tin(2200), 17.8, 17, 0.1);
  pon(tin(2200), 18.5, 17, 0.1);
  pon(sello(r, 0.8), 18.95, 10, 0.1);
  pon(whoosh(r, 0.18, 800, 2600, 1.4), 21.7, 17, 0.1);
  [[24.95, 1.0], [25.3, 1.122], [25.65, 1.26], [26.0, 1.5], [26.35, 1.68]].forEach(([t, k], i) => pon(tin(1900 * k, 0.16), t, 16, -0.2 + 0.1 * i));
  pon(sello(r, 1.8), 26.1, 5, 0);

  // 28.6–32.5 le cae el veinte
  pon(boing(300, 1500, 1.1, 0.22), 31.4, 12, 0);
  tilo('T3', 31.5);

  // 33.2–36 mesa de 3 m, 38.5–43.7 lluvia de panes, 45 sello del 62 %
  pon(tinLargo(r, 1.9), 33.4, 18, 0);
  pon(sello(r, 1.3), 36.0, 8, 0);
  { const pent = [0, 2, 4, 7, 9];
    for (let t = 38.6, k = 0; t < 43.6; k++) { const f = 1700 * Math.pow(2, (pent[Math.floor(r() * 5)] + 12 * Math.floor(r() * 2)) / 12); pon(tin(f, 0.06, 1), t, 25 + 5 * r(), -0.8 + 1.6 * r()); t += 0.07 + 0.2 * r() * (1 - 0.4 * Math.sin((Math.PI * (t - 38.6)) / 5)); }
    [44.2, 44.4, 44.6, 44.8].forEach((t, k) => pon(palomita(2600 + 150 * k), t, 22, -0.3 + 0.2 * k)); }
  pon(sello(r, 1.3), 44.1, 8, 0);

  // 49.3 descongelado, pan que termina de caer
  pon(descongelado(r), 49.3, 11, 0);
  pon(splat(r, 0.45), 49.72, 15, 0.1);

  // remate (50–60)
  pon(untado(r, 0.6), 50.6, 23, 0.05);
  tilo('T4', 51.6);
  pon(arrastre(r, 0.45), 52.95, 26, 0.1);
  pon(whoosh(r, 0.4, 400, 1500, 1.5), 53.55, 16, 0.2);
  pon(plopSeco(), 54.07, 10, 0.1);
  tilo('T5', 54.9, 9);
  // el mito de la mantequilla: flecha y tache (segundos del video)
  ponV(tin(2000), 16.3, 17, -0.1);
  ponV(tin(1700), 17.4, 15, -0.1);
  ponV(tin(1500), 17.58, 15, -0.1);
  pon(saltito(r), 54.85, 14, 0);
  pon(pasoBlando(r, 1.1), 55.7, 18, -0.1); pon(pasoBlando(r, 1.1), 55.78, 18, 0.1); // manos en la mesa
  pon(resbalon(r), 56.0, 9, 0);
  pon(whoosh(r, 0.4, 500, 1600, 1.5), 56.0, 14, 0);
  pon(splat(r, 1.0), 56.33, 9, 0);
  tilo('T6', 57.6);
  pon(boing(150, 260, 0.6, 0.35, 1), 59.5, 14, 0);
  tilo('T7', 59.6, 8, 0);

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
    video: `pan-tostado (prueba, versión 3, ${DUR} s)`,
    generado: new Date().toISOString(),
    tiempo: `segundos del video (${DUR} s = ${Math.round(DUR * FPS)} cuadros a 30 fps)`,
    nota: SABINA ? 'inicio = evento SpeakProgress de System.Speech (AudioPosition corregido a 22050 Hz: × 16000/22050), colocado donde el guion pone el "Inicio" de la frase (primer sample sobre −40 dBFS); si una frase anterior se pasó, la siguiente se recorre (ver pausaRecortada/recorrida). fin = último tramo de 5 ms sobre −40 dBFS antes de la palabra siguiente. texto = como va en el karaoke (un renglón por frase); dice = lo que dice la voz. cuadro = floor(t × 30).' : 'inicio = Whisper sobre la toma (o estimado, ver voz-cruda-v3/medidas.json), colocado donde el guion pone el inicio de la frase. cuadro = floor(t × 30).',
    voz: SABINA ? 'Microsoft Sabina Desktop (corte de prueba; la versión publicada lleva voz humana y hay que volver a medir)' : 'plancton, Qwen3-TTS local (corte de prueba)',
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
