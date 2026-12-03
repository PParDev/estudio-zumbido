// Sonido de "Turno siguiente", versión narrada de 93.0 s (Nadia Ruiz, sonido). Todo en Node, sin dependencias.
//
// Genera en public/audio/liminal/turno-siguiente-narrado/:
//   mezcla.wav            93.0 s, 48 kHz estéreo, PCM 16 bit, −14 LUFS, pico real ≤ −1 dBTP
//   palabras.json         tiempos por palabra del narrador, en tiempo del video, con el texto del karaoke (Beto)
//   mezcla-medidas.json   medidas propias y de ffmpeg, ceros comprobados, Rate elegido por frase, choques revisados
//   capas/cinta.wav, rew.wav, narrador.wav   (float 32, con la ganancia del master, sin limitador)
//   pa-bocina/pa-6.wav    PA-6 ya procesada por la bocina, sola (para transcribir, D7)
//   prueba-n3-pa1.wav     N3 seguido de PA-1 (la prueba que pide guion: dos cosas distintas)
//
// Reutiliza el piloto SIN MODIFICARLO: lee scripts/liminal/sonido-turno-siguiente-90.cjs, le quita la última línea
// (`main();`) y lo evalúa para tener sus funciones y datos (que a su vez leen la de 55 s). Con eso arma el bus de la
// cinta del piloto exactamente igual (zumbido, megafonía, operador, foley, cámara, desgarro, máscaras, freno de la
// pila), pero SIN la voz del expediente y con PA-6 en lugar de E5. Luego lo pega en la línea de tiempo del video:
//   0.0–2.5   adelanto = cinta del piloto 78.5–81.0 (zumbido con entrada de 0.15 s; desde 0.5 cero digital) + N1
//   2.5–3.5   rebobinado de la videocámara (clac de botón, motor y chirrido de cinta acelerados, clac; sintetizado)
//   3.5–93.0  cinta del piloto 0.0–89.5 (tiempo del video = tiempo del piloto + 3.5) + narrador N2–N25
// El narrador va en su propio bus, fuera de la cinta: seco, cerca, mono al centro, ~2 dB arriba de la megafonía, con
// compuerta (cero fuera del habla). No lo tocan el desgarro, el desafinado, el freno ni los ceros de la cinta.
//
// Voz: Sabina (System.Speech) con herramientas/voz-windows/voz-windows-palabras.ps1 → voz-cruda/rate-<r>/<id>.wav + medidas.json
// (con SpeakProgress por palabra). Este script elige el Rate de cada frase (ver elegirRates) y coloca las palabras.
// Fuentes: guion-narrado.md (tabla del narrador → voz-narrado.json; "Línea de tiempo para código" para comprobar),
// guion-90.md, hoja-de-camara-90.md y curva-luz.json del piloto (los lee el script del piloto).
//
// Uso: npm run sonido:turno-siguiente-narrado        (--sin-ffmpeg para saltar la medición con ffmpeg)
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const DIR_CINTA = path.join(RAIZ, 'canales', 'liminal', 'cintas', 'turno-siguiente');
const DIR_AUDIO = path.join(RAIZ, 'public', 'audio', 'liminal', 'turno-siguiente-narrado');
const DIR_CAPAS = path.join(DIR_AUDIO, 'capas');
const DIR_PA = path.join(DIR_AUDIO, 'pa-bocina');
const CRUDA = path.join(DIR_AUDIO, 'voz-cruda');
const DIR_PILOTO = path.join(RAIZ, 'public', 'audio', 'liminal', 'turno-siguiente-90');
const SIN_FFMPEG = process.argv.includes('--sin-ffmpeg');

// ---------------------------------------------------------------------------------------------------------------
// El piloto, como biblioteca (sin tocar el archivo)
// ---------------------------------------------------------------------------------------------------------------
const F90 = path.join(__dirname, 'sonido-turno-siguiente-90.cjs');
const fuente90 = fs.readFileSync(F90, 'utf8');
if (!/\nmain\(\);\s*$/.test(fuente90)) throw new Error('sonido-turno-siguiente-90.cjs cambió: ya no termina en "main();"');
const P = new Function(
  'require', '__dirname', '__filename', 'process',
  `${fuente90.replace(/\nmain\(\);\s*$/, '\n')}
return { B, codigo, PARAMS, CAM, GUION, NIVEL, crudo, capaOperador, capaFoley, capaCamara, capaZumbido90, cargarCurva,
  cero, DUR, SILENCIO, FIN_PILA, PILA_FRENO, DESAFINA_DESDE, DESGARRO, VOZ_REF, LUFS_OBJETIVO, TECHO_DBTP };`,
)(require, __dirname, F90, process);
const B = P.B;
const { SR, FPS, S, db, aDb, ST, estereo, mono2, colocar, escalar, lp, hp, bp, ruido, rmsActivo, normalizar, espacio } = B;
const NP = B.N; // muestras del piloto (89.5 s)

// ---------------------------------------------------------------------------------------------------------------
// Constantes de la versión narrada (guion-narrado.md)
// ---------------------------------------------------------------------------------------------------------------
const DUR = 93.0;
const NV = Math.round(DUR * SR);
const OFF = 3.5; // tiempo del video = tiempo del piloto + 3.5
const ADELANTO = { desde: 0.0, hasta: 2.5, piloto: 78.5, rampa: 0.15 };
const REW = { desde: 2.5, hasta: 3.5, clacFinal: 3.38, cero: [3.44, 3.5] };
const v = (tPiloto) => tPiloto + OFF;
const SILENCIO_V = P.SILENCIO.map(v); // 82.5–84.5
const FIN_PILA_V = v(P.FIN_PILA); // 88.5
const ADELANTO_CERO = [P.SILENCIO[0] - ADELANTO.piloto, ADELANTO.hasta]; // 0.5–2.5 (la cinta del piloto ya es cero)
const PA6 = { id: 'pa-6', tPiloto: 85.1 - OFF, tope: 87.9 }; // guion-narrado: voz 85.1–~87.1 (tope 87.9)
const NIVEL_NARRADOR = 2; // dB sobre la megafonía procesada (como el expediente del piloto)
const NIVEL_REW = { motor: -7, chirrido: -15, clacBoton: -9, clacFinal: -6 };
const NARR_ANTES = 0.012; // aire antes del primer sample sobre −40 dBFS
const NARR_DESPUES = 0.06; // cola de la última sílaba (seca)
const NARR_FUNDIDO = 0.006;
const HOLGURA_CORTE = 0.04; // si hay que recortar una pausa, que la frase quede 40 ms antes del tope
const PAUSA_MINIMA = 0.25; // lo menos que puede quedar de la pausa recortada
const UMBRAL_HABLA = db(-40);
// Las reglas de una misma hoja van al mismo Rate (no cambia la velocidad a media hoja ni a media regla).
const GRUPOS = [['n6', 'n7', 'n8'], ['n10', 'n11', 'n12'], ['n15', 'n16', 'n17'], ['n21', 'n22']];

// ---------------------------------------------------------------------------------------------------------------
// Datos
// ---------------------------------------------------------------------------------------------------------------
const leerJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const VOZN = leerJson(path.join(DIR_AUDIO, 'voz-narrado.json'));
const MED = leerJson(path.join(CRUDA, 'medidas.json'));
const NARR = VOZN.lineas.filter((l) => /^n\d+$/.test(l.id));
if (NARR.length !== 25) throw new Error(`voz-narrado.json: esperaba N1–N25, hay ${NARR.length}`);
// Comprobación contra la "Línea de tiempo para código" de guion-narrado.md (inicio y tope de cada NARR, y PA-6)
(() => {
  const md = fs.readFileSync(path.join(DIR_CINTA, 'guion-narrado.md'), 'utf8');
  const i = md.indexOf('## Línea de tiempo para código');
  const a = md.indexOf('```', i);
  const txt = md.slice(a + 3, md.indexOf('```', a + 3));
  let n = 0;
  let pa6 = false;
  for (const l of txt.split('\n')) {
    const m = l.match(/^\s*(\d+(?:\.\d+)?)\s*\|\s*NARR\s*\|\s*(N\d+).*≤\s*(\d+(?:\.\d+)?)/);
    if (m) {
      const linea = NARR.find((x) => x.guion === m[2]);
      if (!linea || Math.abs(linea.inicio - Number(m[1])) > 1e-6 || Math.abs(linea.termina - Number(m[3])) > 1e-6) {
        throw new Error(`${m[2]}: voz-narrado.json no coincide con guion-narrado.md (${m[1]}, ≤ ${m[3]})`);
      }
      n++;
    }
    if (/\|\s*PA\s*\|\s*PA-6/.test(l)) pa6 = Math.abs(Number(l.split('|')[0]) - v(PA6.tPiloto)) < 1e-6;
  }
  if (n !== 25 || !pa6) throw new Error(`guion-narrado.md: esperaba 25 NARR y PA-6 en ${v(PA6.tPiloto)}; hay ${n} NARR, PA-6 ${pa6}`);
})();
const medida = (id, rate) => {
  const m = MED.medidas.find((x) => x.id === id && x.rate === rate);
  if (!m) throw new Error(`voz-cruda/medidas.json: falta ${id} en Rate ${rate} (corre herramientas/voz-windows/voz-windows-palabras.ps1)`);
  return m;
};

// ---------------------------------------------------------------------------------------------------------------
// Voz cruda: habla, recorte de pausa, palabras
// ---------------------------------------------------------------------------------------------------------------
function habla(x, sr) {
  let a = 0;
  while (a < x.length && Math.abs(x[a]) < UMBRAL_HABLA) a++;
  let b = x.length - 1;
  while (b > a && Math.abs(x[b]) < UMBRAL_HABLA) b--;
  return { inicio: a / sr, fin: (b + 1) / sr };
}
// Pausas internas (tramos de 10 ms bajo −45 dBFS entre el primer y el último tramo con voz)
function pausas(x, sr) {
  const fr = Math.round(sr * 0.01);
  const u = db(-45);
  const callado = [];
  for (let s = 0; s + fr <= x.length; s += fr) {
    let e = 0;
    for (let i = 0; i < fr; i++) e += x[s + i] * x[s + i];
    callado.push(Math.sqrt(e / fr) < u);
  }
  const p = callado.indexOf(false);
  const q = callado.lastIndexOf(false);
  const out = [];
  for (let i = p; i <= q; i++) {
    if (!callado[i]) continue;
    let j = i;
    while (j <= q && callado[j]) j++;
    out.push({ a: (i * fr) / sr, b: (j * fr) / sr, dur: ((j - i) * fr) / sr });
    i = j;
  }
  return out.sort((m, n) => n.dur - m.dur);
}
// Quita `seg` del centro de la pausa interna más larga (cruce de 10 ms), como recortarPausa de la de 55 s, pero
// devuelve dónde cortó para recorrer las palabras. No acelera la voz: solo acorta un silencio.
function recortar(x, sr, seg) {
  const larga = pausas(x, sr)[0];
  if (!larga || larga.dur - seg < PAUSA_MINIMA) return null;
  const quitar = Math.round(seg * sr);
  const a = Math.round(((larga.a + larga.b) / 2) * sr) - (quitar >> 1);
  const b = a + quitar;
  const xf = Math.round(sr * 0.01);
  const out = new Float32Array(x.length - quitar);
  out.set(x.subarray(0, a));
  for (let i = 0; i < xf; i++) {
    const u = i / xf;
    out[a - xf + i] = x[a - xf + i] * (1 - u) + x[b - xf + i] * u;
  }
  out.set(x.subarray(b), a);
  return { x: out, desde: a / sr, quitado: quitar / sr, pausa: larga.dur, queda: larga.dur - quitar / sr };
}
// Una toma: crudo (con recorte si hace falta), habla y palabras en tiempo del archivo.
function toma(id, rate, recorte = 0) {
  const m = medida(id, rate);
  const { x, sr } = B.leerWavMono(path.join(CRUDA, m.archivo));
  let src = x;
  let corte = null;
  if (recorte > 0) {
    corte = recortar(x, sr, recorte);
    if (!corte) return null;
    src = corte.x;
  }
  const h = habla(src, sr);
  const desplaza = (t) => (corte && t >= corte.desde ? t - corte.quitado : t);
  const ini = m.palabras.map((p) => desplaza(p.t));
  // fin de cada palabra: último tramo de 5 ms sobre −40 dBFS antes de que empiece la siguiente
  const fr = Math.round(sr * 0.005);
  const activo = (s) => {
    let mx = 0;
    for (let i = s; i < s + fr && i < src.length; i++) mx = Math.max(mx, Math.abs(src[i]));
    return mx >= UMBRAL_HABLA;
  };
  const palabras = m.palabras.map((p, k) => {
    const a = ini[k];
    const b = k + 1 < ini.length ? ini[k + 1] : h.fin + 0.001;
    let fin = null;
    for (let s = Math.floor(b * sr) - fr; s >= Math.floor(a * sr); s -= fr) if (activo(s)) { fin = Math.min(b, (s + fr) / sr); break; }
    return { dice: p.texto, inicio: a, fin: fin ?? b };
  });
  palabras[palabras.length - 1].fin = Math.min(palabras[palabras.length - 1].fin, h.fin);
  return { id, rate, src, sr, inicio: h.inicio, fin: h.fin, voz: h.fin - h.inicio, corte, palabras, medida: m };
}

// Rate por frase: el más lento (0 → 2) en que el habla cabe en el hueco del guion. Las reglas de una hoja comparten
// Rate. Si ni en Rate 2 cabe, se recorta la pausa más larga (lo que falte + 40 ms), dejando ≥ 0.25 s de pausa; si ni
// así, la frase queda marcada "no cabe" y se coloca igual (para oírla), con el aviso para guion.
function elegirRates() {
  const grupoDe = (id) => GRUPOS.find((g) => g.includes(id)) || [id];
  const hechos = new Map();
  for (const l of NARR) {
    if (hechos.has(l.id)) continue;
    const g = grupoDe(l.id).map((id) => NARR.find((x) => x.id === id));
    let elegido = null;
    for (const r of [0, 1, 2]) {
      if (g.every((x) => medida(x.id, r).voz <= x.hueco)) { elegido = r; break; }
    }
    for (const x of g) {
      if (elegido !== null) {
        hechos.set(x.id, { linea: x, toma: toma(x.id, elegido), cabe: true, motivo: g.length > 1 ? `Rate ${elegido} para toda la hoja` : `Rate ${elegido}` });
        continue;
      }
      const m2 = medida(x.id, 2);
      if (m2.voz <= x.hueco) { hechos.set(x.id, { linea: x, toma: toma(x.id, 2), cabe: true, motivo: 'Rate 2 (la hoja no cabe más lenta)' }); continue; }
      const falta = m2.voz - x.hueco;
      const t = toma(x.id, 2, falta + HOLGURA_CORTE);
      if (t) hechos.set(x.id, { linea: x, toma: t, cabe: true, recortada: true, falta, motivo: `Rate 2 y pausa recortada ${t.corte.quitado.toFixed(2)} s (${t.corte.pausa.toFixed(2)} → ${t.corte.queda.toFixed(2)} s)` });
      else hechos.set(x.id, { linea: x, toma: toma(x.id, 2), cabe: false, falta, motivo: `NO CABE en Rate 2: sobran ${falta.toFixed(2)} s` });
    }
  }
  return NARR.map((l) => hechos.get(l.id));
}

// ---------------------------------------------------------------------------------------------------------------
// Karaoke: de lo que dice la voz al texto del subtítulo
// ---------------------------------------------------------------------------------------------------------------
const NUMEROS = { 1: 'uno', 2: 'dos', 3: 'tres', 4: 'cuatro', 5: 'cinco', 6: 'seis', 7: 'siete', 8: 'ocho', 9: 'nueve' };
const DECENAS = { 4: 'cuarenta', 5: 'cincuenta' };
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ0-9]/g, '');
function dichoDe(token) {
  let m = token.match(/^(\d)\.$/);
  if (m) return [NUMEROS[m[1]]];
  m = token.match(/^A-0(\d)(\d)\.?$/); // turno: "A-052" se dice "A, cero cincuenta y dos"
  if (m) return ['a', 'cero', DECENAS[m[1]], ...(m[2] !== '0' ? ['y', NUMEROS[m[2]]] : [])];
  return [norm(token)];
}
function karaoke(h) {
  const tokens = [];
  h.linea.karaoke.forEach((renglon, k) => renglon.split(/\s+/).filter(Boolean).forEach((t) => tokens.push({ texto: t, renglon: k })));
  const dichas = h.toma.palabras;
  let j = 0;
  const out = [];
  for (const tk of tokens) {
    const esperado = dichoDe(tk.texto);
    const grupo = dichas.slice(j, j + esperado.length);
    if (grupo.length !== esperado.length || grupo.some((p, k) => norm(p.dice) !== esperado[k])) {
      throw new Error(`${h.linea.guion}: el karaoke "${tk.texto}" no casa con lo que dice la voz (${dichas.slice(j, j + esperado.length).map((p) => p.dice).join(' ')})`);
    }
    j += esperado.length;
    out.push({ texto: tk.texto, renglon: tk.renglon, dice: grupo.map((p) => p.dice).join(' '), a: grupo[0].inicio, b: grupo[grupo.length - 1].fin });
  }
  if (j !== dichas.length) throw new Error(`${h.linea.guion}: sobran palabras dichas (${dichas.slice(j).map((p) => p.dice).join(' ')})`);
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Narrador (fuera de la cinta): seco, cerca, mono al centro, compuerta exacta
// ---------------------------------------------------------------------------------------------------------------
function capaNarrador(elegidas) {
  const capa = estereo(NV);
  const frases = [];
  for (const h of elegidas) {
    const t = h.toma;
    const sig = B.expediente(B.remuestrear(t.src, t.sr, SR)); // misma cadena seca que el expediente del piloto
    escalar(sig, (P.VOZ_REF * db(NIVEL_NARRADOR)) / rmsActivo(sig, 30)); // se normaliza ya procesada
    const a = S(Math.max(0, t.inicio - NARR_ANTES));
    const b = Math.min(sig.L.length, S(t.fin + NARR_DESPUES));
    const f = S(NARR_FUNDIDO);
    for (const x of [sig.L, sig.R]) {
      for (let i = 0; i < x.length; i++) {
        if (i < a || i >= b) x[i] = 0;
        else if (i < a + f) x[i] *= 0.5 - 0.5 * Math.cos((Math.PI * (i - a)) / f);
        else if (i >= b - f) x[i] *= 0.5 - 0.5 * Math.cos((Math.PI * (b - i)) / f);
      }
    }
    const t0 = h.linea.inicio - t.inicio; // el habla empieza justo en el "Inicio" del guion
    colocar(capa, sig, t0);
    const pal = karaoke(h).map((p) => ({ ...p, a: t0 + p.a, b: t0 + p.b }));
    frases.push({
      h, t0, inicioHabla: h.linea.inicio, finHabla: h.linea.inicio + t.voz,
      compuerta: [t0 + a / SR, t0 + b / SR], palabras: pal,
    });
  }
  return { capa, frases };
}

// ---------------------------------------------------------------------------------------------------------------
// Megafonía del piloto con PA-6 en lugar de E5 (tiempo del piloto)
// ---------------------------------------------------------------------------------------------------------------
function soloParaTranscribir(sig, nombre) {
  const solo = { L: Float32Array.from(sig.L), R: Float32Array.from(sig.R) };
  let mx = 0;
  for (const x of [solo.L, solo.R]) for (const s of x) mx = Math.max(mx, Math.abs(s));
  escalar(solo, db(-1) / mx);
  B.escribirWav(path.join(DIR_PA, `${nombre}.wav`), solo);
}
function crudoPa6() {
  const m = medida(PA6.id, 3);
  const { x, sr } = B.leerWavMono(path.join(CRUDA, m.archivo));
  const h = habla(x, sr);
  return { src: x, sr, inicio: h.inicio, fin: h.fin, rate: 3 };
}
function capaMegafonia() {
  const capa = estereo(NP);
  const lineas = [];
  fs.mkdirSync(DIR_PA, { recursive: true });
  const avisos = [...P.GUION.pa.map((a) => ({ ...a, c: P.crudo(a.id) })), { id: PA6.id, t: PA6.tPiloto, c: crudoPa6() }];
  const bocinas = {};
  for (const a of avisos) {
    const c = a.c;
    const rate = c.cfg ? c.cfg.rate : c.rate;
    if (rate !== 3) throw new Error(`${a.id}: la megafonía va en Rate 3`);
    const desafinar = a.t >= P.DESAFINA_DESDE; // PA-5 y PA-6: −1 st, como todo el lugar después del desgarro
    const y = desafinar ? B.wsola(B.remuestrear(c.src, c.sr * ST, SR), ST) : B.remuestrear(c.src, c.sr, SR);
    const sig = B.bocina(y);
    escalar(sig, P.VOZ_REF / rmsActivo(sig, 30));
    colocar(capa, sig, a.t - c.inicio);
    bocinas[a.id] = sig;
    if (a.id === PA6.id) soloParaTranscribir(sig, a.id);
    lineas.push({ id: a.id, rate, inicioHabla: a.t, finHabla: +(a.t + c.fin - c.inicio).toFixed(3), habla: +(c.fin - c.inicio).toFixed(3), desafinada: desafinar });
  }
  for (const c of P.GUION.campanas) {
    const sig = B.bocina(B.campanita(c.desafinada));
    escalar(sig, (P.VOZ_REF * db(P.NIVEL.campana)) / rmsActivo(sig, 20));
    colocar(capa, sig, c.t);
  }
  return { capa, lineas, campanas: P.GUION.campanas, bocinas, avisos };
}

// ---------------------------------------------------------------------------------------------------------------
// Bus de la cinta del piloto (igual que main() del piloto, sin el expediente). Tiempo del piloto, 89.5 s.
// ---------------------------------------------------------------------------------------------------------------
function busCintaPiloto(curva, mega) {
  const capas = {};
  capas.zumbido = P.capaZumbido90(curva).capa;
  capas.megafonia = mega.capa;
  capas.operador = P.capaOperador(curva).capa;
  capas.foley = P.capaFoley().capa;
  const cam = P.capaCamara(mega.lineas);
  capas.camara = cam.capa;
  const lugar = estereo(NP);
  for (const c of Object.values(capas)) for (let i = 0; i < NP; i++) { lugar.L[i] += c.L[i]; lugar.R[i] += c.R[i]; }
  capas.cinta = B.capaCinta(lugar);
  const mL = B.mascaraLugar();
  const mC = B.mascaraCinta();
  for (const [k, c] of Object.entries(capas)) {
    const m = k === 'cinta' ? mC : mL;
    for (let i = 0; i < NP; i++) { c.L[i] *= m[i]; c.R[i] *= m[i]; }
  }
  const motor = estereo(NP);
  for (let i = S(P.PILA_FRENO[0]); i < S(P.PILA_FRENO[1]) + S(0.1) && i < NP; i++) { motor.L[i] = cam.capa.L[i]; motor.R[i] = cam.capa.R[i]; }
  const bus = estereo(NP);
  for (const c of Object.values(capas)) for (let i = 0; i < NP; i++) { bus.L[i] += c.L[i]; bus.R[i] += c.R[i]; }
  for (let i = 0; i < NP; i++) { bus.L[i] -= motor.L[i]; bus.R[i] -= motor.R[i]; }
  B.frenarPila(bus);
  for (let i = 0; i < S(P.FIN_PILA); i++) { bus.L[i] += motor.L[i]; bus.R[i] += motor.R[i]; }
  B.frenarFundido(bus);
  P.cero(bus, ...P.SILENCIO);
  P.cero(bus, P.FIN_PILA, P.DUR);
  for (let i = 0; i < S(0.002); i++) { const g = i / S(0.002); bus.L[i] *= g; bus.R[i] *= g; }
  return { bus, capas };
}
// Comprueba que el bus sea el del piloto: hasta 79.0 (antes de E5/PA-6) tiene que ser la suma de las capas del piloto
// (sin el expediente) dividida entre la ganancia de su master.
function compararConPiloto(bus) {
  const med = leerJson(path.join(DIR_PILOTO, 'mezcla-medidas.json'));
  const leerF = (f) => {
    const b = fs.readFileSync(f);
    let o = 12;
    while (b.toString('ascii', o, o + 4) !== 'data') o += 8 + b.readUInt32LE(o + 4);
    const n = b.readUInt32LE(o + 4) / 8;
    const L = new Float32Array(n);
    const R = new Float32Array(n);
    for (let i = 0; i < n; i++) { L[i] = b.readFloatLE(o + 8 + i * 8); R[i] = b.readFloatLE(o + 12 + i * 8); }
    return { L, R };
  };
  const nombres = ['zumbido', 'megafonia', 'operador', 'foley', 'camara', 'cinta'];
  const ini = S(0.002); // el bus lleva el anticlic de 2 ms del piloto al arrancar; las capas no
  const fin = S(P.SILENCIO[0]);
  const suma = new Float64Array(fin);
  for (const k of nombres) { const c = leerF(path.join(DIR_PILOTO, 'capas', `${k}.wav`)); for (let i = 0; i < fin; i++) suma[i] += c.L[i]; }
  let num = 0, den = 0, err = 0, ref = 0;
  for (let i = ini; i < fin; i++) { num += suma[i] * bus.L[i]; den += bus.L[i] * bus.L[i]; }
  const g = num / den;
  for (let i = ini; i < fin; i++) { const d = suma[i] - g * bus.L[i]; err += d * d; ref += suma[i] * suma[i]; }
  return { tramo: [0.002, P.SILENCIO[0]], gananciaPilotoDb: med.gananciaMaster, gananciaMedidaDb: +aDb(g).toFixed(3), residuoDb: +(10 * Math.log10(err / ref)).toFixed(1) };
}

// ---------------------------------------------------------------------------------------------------------------
// Rebobinado de la videocámara (2.5–3.5): clac del botón, motor y cinta acelerados, chirrido, clac final, cero
// ---------------------------------------------------------------------------------------------------------------
function clac(r, { grave = 110, cuerpo = 0.6, brillo = 2600, rebote = 0.012 } = {}) {
  const y = new Float32Array(S(0.12));
  // plástico del mecanismo: un golpe grave corto, un clic brillante y el rebote del seguro unos ms después
  B.golpeSeco(y, 0, { f0: grave * 1.4, f1: grave, tau: 0.012, amp: cuerpo });
  B.rafaga(y, 0, r, { tau: 0.0015, amp: 1, bp: brillo, q: 0.9 });
  B.rafaga(y, rebote, r, { tau: 0.001, amp: 0.45, bp: brillo * 1.3, q: 0.9 });
  const w = (2 * Math.PI * brillo * 0.7) / SR; // resorte metálico que vibra un instante
  for (let i = 0; i < S(0.04); i++) y[i] += 0.12 * Math.exp(-i / S(0.008)) * Math.sin(w * i);
  return y;
}
function rebobinado() {
  const r = B.azar(2500);
  const D = REW.hasta - REW.desde;
  const n = S(D);
  const tPara = REW.clacFinal - REW.desde; // 0.88: el motor se frena justo antes del clac
  // velocidad del arrastre: arranca en ~0.15 s, se sostiene, se frena en 50 ms
  const vel = (t) => {
    if (t < 0.03 || t > tPara) return 0;
    const sube = B.smooth ? B.smooth((t - 0.03) / 0.15) : Math.min(1, (t - 0.03) / 0.15);
    const baja = t > tPara - 0.05 ? (tPara - t) / 0.05 : 1;
    return sube * baja * baja;
  };
  // 1) motor de arrastre (cepillos): fundamental que sube con la velocidad + armónicos + ruido de escobillas
  const motor = new Float32Array(n);
  const escobillas = ruido(n, r);
  bp(escobillas, 1800, 0.8);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const u = vel(t);
    const f = 140 + 560 * u + 12 * Math.sin(2 * Math.PI * 9 * t) * u;
    ph += (2 * Math.PI * f) / SR;
    const tono = Math.sin(ph) + 0.5 * Math.sin(2 * ph + 0.3) + 0.28 * Math.sin(3 * ph + 1.1) + 0.12 * Math.sin(5 * ph);
    const conmuta = 0.6 + 0.4 * Math.sign(Math.sin(6 * ph)); // el conmutador del motor
    motor[i] = u * (0.6 * tono + 0.5 * escobillas[i] * conmuta);
  }
  // carretes y cinta corriendo: ruido de fricción que sube de banda con la velocidad, con el bamboleo del carrete
  const friccion = ruido(n, r);
  hp(friccion, 700, 0.7); lp(friccion, 5000, 0.7);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const u = vel(t);
    motor[i] += friccion[i] * 0.55 * u * (1 + 0.3 * Math.sin(2 * Math.PI * (6 + 16 * u) * t));
  }
  // 2) chirrido de la cinta en las guías: tono agudo que se pega y se suelta (stick-slip), sube con la velocidad
  const chirrido = new Float32Array(n);
  let ph2 = 0;
  let pega = 0;
  let sigCambio = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const u = vel(t);
    if (i >= sigCambio) { pega = r() < 0.65 ? 1 : 0.2; sigCambio = i + S(0.015 + 0.05 * r()); }
    const f = 2900 + 1300 * u + 160 * Math.sin(2 * Math.PI * 23 * t);
    ph2 += (2 * Math.PI * f) / SR;
    chirrido[i] = u * u * pega * (Math.sin(ph2) + 0.25 * Math.sin(2.01 * ph2));
  }
  lp(chirrido, 5500, 0.7);
  // 3) por el micrófono interno de la cámara: mono, sin graves, un poco opaco, casi sin sala
  const mic = (x) => { hp(x, 150, 0.7); lp(x, 7000, 0.7); return mono2(x); };
  const out = estereo(n);
  const sm = mic(motor);
  normalizar(sm, NIVEL_REW.motor, 'activo', 20);
  const sc = mic(chirrido);
  normalizar(sc, NIVEL_REW.chirrido, 'activo', 20);
  const cb = mic(clac(r, { grave: 140, cuerpo: 0.4, brillo: 3200, rebote: 0.009 }));
  normalizar(cb, NIVEL_REW.clacBoton, 'pico');
  const cf = mic(clac(r, { grave: 95, cuerpo: 0.9, brillo: 2200, rebote: 0.016 }));
  normalizar(cf, NIVEL_REW.clacFinal, 'pico');
  colocar(out, sm, 0);
  colocar(out, sc, 0);
  colocar(out, cb, 0);
  colocar(out, cf, tPara);
  // nada después del clac final: cero desde 3.44 (fundido de 4 ms antes)
  const z = S(REW.cero[0] - REW.desde);
  const f = S(0.004);
  for (let i = z - f; i < n; i++) { const g = i >= z ? 0 : 0.5 + 0.5 * Math.cos((Math.PI * (i - (z - f))) / f); out.L[i] *= g; out.R[i] *= g; }
  for (let i = 0; i < S(0.002); i++) { const g = i / S(0.002); out.L[i] *= g; out.R[i] *= g; }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Medidas
// ---------------------------------------------------------------------------------------------------------------
function cero(bus, a, b) {
  for (let i = Math.max(0, S(a)); i < Math.min(bus.L.length, S(b)); i++) { bus.L[i] = 0; bus.R[i] = 0; }
}
// Zonas de cero digital del guion, menos las compuertas del narrador que caen adentro (N1 en el adelanto, N25 en el
// congelado). El silencio de 82.5–84.5 no puede tener narrador (se comprueba antes).
function huecosCero(frases) {
  const zonas = [ADELANTO_CERO, REW.cero, SILENCIO_V, [FIN_PILA_V, DUR]];
  const out = [];
  for (const [a, b] of zonas) {
    let tramos = [[a, b]];
    for (const f of frases) {
      const [g0, g1] = f.compuerta;
      tramos = tramos.flatMap(([x, y]) => (g1 <= x || g0 >= y ? [[x, y]] : [[x, g0], [g1, y]].filter(([p, q]) => q - p > 1e-4)));
    }
    out.push(...tramos);
  }
  return out;
}
function choques(frases, mega) {
  const prohibido = [
    ...mega.lineas.map((l) => ({ que: `[PA] ${l.id}`, a: v(l.inicioHabla), b: v(l.finHabla) + 0.3 })),
    ...mega.campanas.map((c) => ({ que: `campanita ${v(c.t).toFixed(1)}`, a: v(c.t), b: v(c.t) + 0.6 })),
    { que: 'crujido, aguantada y exhalación', a: v(P.CAM.crujido.t), b: v(P.CAM.mano.respiracion.exhalacionLarga[1]) },
    { que: 'desgarro', a: v(P.DESGARRO[0]), b: v(P.DESGARRO[1]) },
    { que: 'apagón y [SILENCIO]', a: SILENCIO_V[0], b: SILENCIO_V[1] },
    { que: 'rebobinado', a: REW.desde, b: REW.hasta },
  ];
  const lista = [];
  for (const f of frases) {
    const [g0, g1] = f.compuerta;
    for (const p of prohibido) if (g0 < p.b && g1 > p.a) lista.push(`${f.h.linea.guion} (${g0.toFixed(2)}–${g1.toFixed(2)}) pisa ${p.que} (${p.a.toFixed(2)}–${p.b.toFixed(2)})`);
    if (f.finHabla > f.h.linea.termina + 1e-6) lista.push(`${f.h.linea.guion} termina en ${f.finHabla.toFixed(3)} y el tope es ${f.h.linea.termina}`);
  }
  return lista;
}
// Energía fuera de la banda de la bocina (< 300 Hz y > 3.5 kHz) de una señal: para la prueba N3 contra PA-1.
function fueraDeBanda(sig) {
  const x = Float32Array.from(sig.L);
  const total = x.reduce((s, q) => s + q * q, 0);
  const g = lp(lp(Float32Array.from(x), 300, 0.7), 300, 0.7);
  const a = hp(hp(Float32Array.from(x), 3500, 0.7), 3500, 0.7);
  const e = (y) => y.reduce((s, q) => s + q * q, 0);
  return { graves: +(10 * Math.log10(e(g) / total)).toFixed(1), agudos: +(10 * Math.log10(e(a) / total)).toFixed(1) };
}

// ---------------------------------------------------------------------------------------------------------------
// Principal
// ---------------------------------------------------------------------------------------------------------------
function main() {
  const t0 = Date.now();
  fs.mkdirSync(DIR_CAPAS, { recursive: true });
  const curva = P.cargarCurva();
  if (!curva) { console.error('No existe public/audio/liminal/turno-siguiente-90/curva-luz.json: no se inventa una curva.'); process.exit(2); }

  // Narrador: Rate por frase y palabras
  const elegidas = elegirRates();
  const narr = capaNarrador(elegidas);
  for (const f of narr.frases) {
    const h = f.h;
    console.log(`${h.linea.guion.padEnd(4)} ${h.cabe ? '   ' : '!! '}${f.inicioHabla.toFixed(2)}–${f.finHabla.toFixed(3)} (≤ ${h.linea.termina}, sobra ${(h.linea.termina - f.finHabla).toFixed(3)}) ${h.motivo}`);
  }

  // Cinta del piloto con PA-6
  const mega = capaMegafonia();
  console.log('Megafonía:', mega.lineas.map((l) => `${l.id} ${v(l.inicioHabla).toFixed(2)}–${v(l.finHabla).toFixed(2)}${l.desafinada ? ' (−1 st)' : ''}`).join(' · '));
  const pa6 = mega.lineas.find((l) => l.id === PA6.id);
  if (v(pa6.finHabla) > PA6.tope) throw new Error(`PA-6 termina en ${v(pa6.finHabla)} y el tope es ${PA6.tope}`);
  const { bus } = busCintaPiloto(curva, mega);
  const comparacion = compararConPiloto(bus);
  console.log(`Bus de la cinta contra las capas del piloto (0–79.0): ganancia ${comparacion.gananciaMedidaDb} dB (piloto ${comparacion.gananciaPilotoDb}), residuo ${comparacion.residuoDb} dB`);

  const lista = choques(narr.frases, mega);
  if (lista.length) { console.error('El narrador pisa algo:\n  ' + lista.join('\n  ')); process.exit(3); }

  // Línea de tiempo del video
  const cinta = estereo(NV);
  const a0 = S(ADELANTO.piloto);
  const fr = S(ADELANTO.rampa);
  for (let i = 0; i < S(ADELANTO.hasta); i++) {
    const g = i < fr ? 0.5 - 0.5 * Math.cos((Math.PI * i) / fr) : 1; // el zumbido entra en 0.15 s (bucle sin chasquido)
    cinta.L[i] = bus.L[a0 + i] * g;
    cinta.R[i] = bus.R[a0 + i] * g;
  }
  const rew = estereo(NV);
  colocar(rew, rebobinado(), REW.desde);
  const o = S(OFF);
  for (let i = 0; i < NP; i++) { cinta.L[o + i] = bus.L[i]; cinta.R[o + i] = bus.R[i]; }

  const mix = estereo(NV);
  for (const c of [cinta, rew, narr.capa]) for (let i = 0; i < NV; i++) { mix.L[i] += c.L[i]; mix.R[i] += c.R[i]; }
  const huecos = huecosCero(narr.frases);
  for (const [a, b] of huecos) cero(mix, a, b);

  // Master (ganancia fija + limitador de pico real a 93.0 s) con la medición de ffmpeg
  const B93 = new Function(...Object.keys(P.PARAMS), `${P.codigo}\nreturn { limitar };`)(...Object.values({ ...P.PARAMS, DUR }));
  let ganancia = P.LUFS_OBJETIVO - B.lufsIntegrado(mix);
  const salida = path.join(DIR_AUDIO, 'mezcla.wav');
  let lim, propio, tpPropio, ff = null;
  for (let pasada = 0; pasada < 5; pasada++) {
    const m = { L: Float32Array.from(mix.L), R: Float32Array.from(mix.R) };
    escalar(m, db(ganancia));
    lim = B93.limitar(m, P.TECHO_DBTP);
    for (const [a, b] of huecos) cero(m, a, b);
    propio = B.lufsIntegrado(m);
    tpPropio = B.picoReal(m);
    B.escribirWav(salida, m);
    ff = SIN_FFMPEG ? null : B.medirFfmpeg(salida);
    const leido = ff ? ff.lufs : propio;
    console.log(`Pasada ${pasada + 1}: ganancia ${ganancia.toFixed(2)} dB, limitador hasta ${lim.maxDb.toFixed(1)} dB (>3 dB el ${lim.masDe3.toFixed(2)} %), propio ${propio.toFixed(2)} LUFS / ${tpPropio.toFixed(2)} dBTP${ff ? `, ffmpeg ${ff.lufs.toFixed(2)} LUFS / ${ff.dbtp.toFixed(2)} dBTP` : ''}`);
    if (Math.abs(leido - P.LUFS_OBJETIVO) <= 0.05 && (!ff || ff.dbtp <= -1.0)) break;
    ganancia += P.LUFS_OBJETIVO - leido;
  }
  // Capas (sin limitador): misma ganancia del master, en float
  for (const [k, c] of Object.entries({ cinta, rew, narrador: narr.capa })) {
    escalar(c, db(ganancia));
    B.escribirWav(path.join(DIR_CAPAS, `${k}.wav`), c, { flotante: true });
  }

  // Prueba de guion: N3 (narrador) y, 0.4 s después, PA-1 (bocina), cada uno a su nivel de la mezcla
  {
    const n3 = narr.frases.find((f) => f.h.linea.id === 'n3');
    const [g0, g1] = n3.compuerta;
    const pa1 = mega.bocinas['pa-1'];
    const largo = S(g1 - g0) + S(0.4) + pa1.L.length;
    const pr = estereo(largo);
    for (let i = 0; i < S(g1 - g0); i++) { pr.L[i] = narr.capa.L[S(g0) + i] / db(ganancia); pr.R[i] = narr.capa.R[S(g0) + i] / db(ganancia); }
    colocar(pr, pa1, g1 - g0 + 0.4);
    let mx = 0;
    for (const x of [pr.L, pr.R]) for (const s of x) mx = Math.max(mx, Math.abs(s));
    escalar(pr, db(-1) / mx);
    B.escribirWav(path.join(DIR_AUDIO, 'prueba-n3-pa1.wav'), pr);
  }
  const n3sig = (() => { const t = elegidas.find((h) => h.linea.id === 'n3').toma; return B.expediente(B.remuestrear(t.src, t.sr, SR)); })();
  const prueba = { n3: fueraDeBanda(n3sig), pa1: fueraDeBanda(mega.bocinas['pa-1']) };

  // palabras.json (Beto, karaoke)
  const r3 = (x) => +x.toFixed(3);
  const palabras = {
    cinta: 'turno-siguiente (narrado, 93.0 s)',
    generado: new Date().toISOString(),
    tiempo: 'segundos del video (93.0 s = 2790 cuadros a 30 fps). Tiempo del video = tiempo del piloto + 3.5.',
    nota: 'inicio = evento SpeakProgress de System.Speech (AudioPosition corregido a 22050 Hz: × 16000/22050), colocado donde el guion pone el "Inicio" de la frase (primer sample sobre −40 dBFS). fin = último tramo de 5 ms sobre −40 dBFS antes de la palabra siguiente. texto = como va en el karaoke (renglones de guion-narrado.md); dice = lo que dice la voz. Un número de regla ("2.") se resalta con "Dos"; "A-052." se resalta entero con "A, cero cincuenta y dos". cuadro = floor(t × 30). Si una frase tiene la pausa recortada, los tiempos ya la descuentan.',
    voz: 'Microsoft Sabina Desktop (corte de prueba; la versión publicada lleva voz humana y hay que volver a medir)',
    frases: narr.frases.map((f) => ({
      id: f.h.linea.guion,
      texto: f.h.linea.texto,
      renglones: f.h.linea.karaoke,
      rate: f.h.toma.rate,
      pausaRecortada: f.h.toma.corte ? r3(f.h.toma.corte.quitado) : 0,
      inicio: r3(f.palabras[0].a),
      fin: r3(f.palabras[f.palabras.length - 1].b),
      tope: f.h.linea.termina,
      palabras: f.palabras.map((p) => ({ texto: p.texto, renglon: p.renglon, inicio: r3(p.a), fin: r3(p.b), cuadroInicio: Math.floor(p.a * FPS), cuadroFin: Math.floor(p.b * FPS), dice: p.dice })),
    })),
  };
  fs.writeFileSync(path.join(DIR_AUDIO, 'palabras.json'), JSON.stringify(palabras, null, 2));

  const ceros = huecos.filter(([a, b]) => b - a > 0.001).map(([a, b]) => ({ desde: r3(a), hasta: r3(b), dura: r3(b - a), ...B.contarNoCero(salida, [a, b]) }));
  const medidas = {
    generado: new Date().toISOString(),
    archivo: 'mezcla.wav',
    formato: { sr: SR, canales: 2, bits: 16, muestras: ceros[0].totalArchivo, segundos: ceros[0].totalArchivo / SR },
    propio: { lufs: +propio.toFixed(2), dbtp: +tpPropio.toFixed(2) },
    ffmpeg: ff,
    limitador: { maxDb: +lim.maxDb.toFixed(2), porcentajeMasDe3dB: +lim.masDe3.toFixed(3), techoDbtp: P.TECHO_DBTP },
    gananciaMaster: +ganancia.toFixed(2),
    ceros,
    comparacionConPiloto: comparacion,
    narrador: narr.frases.map((f) => ({
      id: f.h.linea.guion, rate: f.h.toma.rate, cabe: f.h.cabe, motivo: f.h.motivo, inicioHabla: r3(f.inicioHabla), finHabla: r3(f.finHabla),
      tope: f.h.linea.termina, sobra: r3(f.h.linea.termina - f.finHabla), habla: r3(f.h.toma.voz), compuerta: f.compuerta.map(r3),
      pausaRecortada: f.h.toma.corte ? { quitado: r3(f.h.toma.corte.quitado), pausa: r3(f.h.toma.corte.pausa), queda: r3(f.h.toma.corte.queda) } : null,
      noCabia: f.h.falta ? r3(f.h.falta) : 0,
    })),
    megafonia: mega.lineas.map((l) => ({ ...l, inicioVideo: r3(v(l.inicioHabla)), finVideo: r3(v(l.finHabla)) })),
    campanas: mega.campanas.map((c) => ({ t: r3(v(c.t)), desafinada: c.desafinada })),
    rebobinado: { ...REW, niveles: NIVEL_REW },
    pruebaN3PA1: { ...prueba, nota: 'dB de energía bajo 300 Hz y sobre 3.5 kHz respecto del total: el narrador tiene banda completa, la bocina no' },
  };
  fs.writeFileSync(path.join(DIR_AUDIO, 'mezcla-medidas.json'), JSON.stringify(medidas, null, 2));
  console.log(`Ceros: ${ceros.map((c) => `${c.desde}–${c.hasta} (${c.noCero} no cero)`).join(' · ')}`);
  console.log(`Prueba N3/PA-1: narrador graves ${prueba.n3.graves} dB, agudos ${prueba.n3.agudos} dB · bocina graves ${prueba.pa1.graves} dB, agudos ${prueba.pa1.agudos} dB`);
  console.log(`Listo en ${((Date.now() - t0) / 1000).toFixed(1)} s → ${path.relative(RAIZ, salida)} (${(ceros[0].totalArchivo / SR).toFixed(3)} s)`);
}

main();
