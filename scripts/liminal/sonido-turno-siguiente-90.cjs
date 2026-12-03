// Sonido de "Turno siguiente", piloto de 90 s (Nadia Ruiz, sonido). Todo en Node, sin dependencias.
//
// Genera en public/audio/liminal/turno-siguiente-90/:
//   capas/zumbido.wav, megafonia.wav, operador.wav, foley.wav, camara.wav, cinta.wav, expediente.wav
//     (float 32, 48 kHz estéreo, cada una ya con la ganancia del master y las zonas de cero, sin limitador ni frenado
//     de la pila)
//   pa-bocina/pa-1..pa-5.wav, e5.wav   cada aviso ya procesado por la bocina, solo (para transcribir, D7)
//   mezcla.wav            89.5 s, 48 kHz estéreo, PCM 16 bit, −14 LUFS, pico real ≤ −1 dBTP
//   mezcla-medidas.json   medidas propias y de ffmpeg loudnorm, ceros comprobados, tiempos finales
//
// Reutiliza las funciones de la versión de 55 s SIN MODIFICARLA: se leen de scripts/liminal/sonido-turno-siguiente.cjs entre
// marcas de texto (como scripts/liminal/prueba-p5-90.cjs) y se evalúan con las constantes de este piloto (duración, desgarro,
// silencio, pila). La cadena del expediente se lee igual de scripts/liminal/prueba-p5-90.cjs. Lo nuevo de aquí: la línea de
// tiempo de 89.5 s, el bus del expediente (fuera de la cinta), E5 por la bocina, la persiana y el plan de respiración.
//
// Fuentes: tiempos = guion-90.md ("Línea de tiempo para código"); pasos, servo, AF, miedo, aguantada, mecidas =
// hoja-de-camara-90.md ("Datos para código", el JSON tal cual); luz = curva-luz.json de luz-y-render en
// public/audio/liminal/turno-siguiente-90/. Si la curva no existe, el script se detiene (no se inventa una); con --sin-curva
// construye todo lo demás y escribe mezcla-sin-zumbido.wav (no mezcla.wav).
//
// Uso: npm run sonido:turno-siguiente-90        (--sin-ffmpeg para saltar la medición con ffmpeg)
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const RAIZ = path.resolve(__dirname, '..', '..');
const DIR_CINTA = path.join(RAIZ, 'canales', 'liminal', 'cintas', 'turno-siguiente');
const DIR_AUDIO = path.join(RAIZ, 'public', 'audio', 'liminal', 'turno-siguiente-90');
const DIR_CAPAS = path.join(DIR_AUDIO, 'capas');
const DIR_PA = path.join(DIR_AUDIO, 'pa-bocina');
const CRUDA = path.join(DIR_AUDIO, 'voz-cruda');
const SIN_FFMPEG = process.argv.includes('--sin-ffmpeg');
const SIN_CURVA = process.argv.includes('--sin-curva');

// ---------------------------------------------------------------------------------------------------------------
// Constantes del piloto (hoja-de-sonido-90.md)
// ---------------------------------------------------------------------------------------------------------------
const DUR = 89.5;
const SILENCIO = [79.0, 81.0]; // [SILENCIO] cero digital en todos los buses
const FIN_PILA = 85.0; // pila agotada: la cinta en cero hasta 89.5 (E6 habla encima, fuera de la cinta)
const DESGARRO = [57.0, 57.6];
const DESAFINA_DESDE = 57.6;
const PILA_FRENO = [84.5, 85.0];
const RAMPA_APAGA = 0.08;
const RAMPA_PRENDE = 0.15;
const LUFS_OBJETIVO = -14;
const TECHO_DBTP = -1.3;
const VOZ_REF = 0.1;
// Niveles en dB relativos a la voz de megafonía ya procesada (los de la de 55 s, más el expediente y la persiana).
const NIVEL = {
  campana: -3,
  zumbido: -8,
  respira: (miedo) => -17 + 9 * miedo,
  respiraLejos: -21,
  pasos: -13,
  ropa: -22,
  crujido: -16,
  golpe: -9,
  riel: -11,
  manoseo: -16,
  servo: -25,
  servoBajoVoz: -29,
  motorAF: -32,
  ticAF: -21,
  cinta: -6,
  pila: -17,
  expediente: 2, // P5: ~2 dB arriba de la megafonía
  persiana: -20,
  respiraMuyBaja: -8, // 51.8–57.0: la hoja de cámara baja la amplitud × 0.4
};

// ---------------------------------------------------------------------------------------------------------------
// Biblioteca de la de 55 s, por marcas (sin tocar ese archivo)
// ---------------------------------------------------------------------------------------------------------------
const F55 = path.join(__dirname, 'sonido-turno-siguiente.cjs');
const FP5 = path.join(__dirname, 'prueba-p5-90.cjs');
const fuente55 = fs.readFileSync(F55, 'utf8');
const fuenteP5 = fs.readFileSync(FP5, 'utf8');
function entre(fuente, a, b, nombre) {
  const i = fuente.indexOf(a);
  const j = fuente.indexOf(b, i + a.length);
  if (i < 0 || j < 0) throw new Error(`No encuentro las marcas "${a}" / "${b}" en ${nombre}`);
  return fuente.slice(i, j);
}
const cabeza = entre(fuente55, 'const SR = 48000;', '// Constantes de la cinta', '55 s');
if (!cabeza.includes('const DUR = 55.0;')) throw new Error('sonido-turno-siguiente.cjs cambió: no encuentro "const DUR = 55.0;"');
const codigo = [
  cabeza.replace('const DUR = 55.0;', ''),
  entre(fuente55, 'function azar(', '// Datos de la cinta', '55 s'),
  entre(fuente55, 'function aRango(', 'function curvaProvisional(', '55 s'),
  entre(fuente55, 'const pesoParpadeo', 'function compresor(', '55 s'),
  entre(fuente55, 'function compresor(', 'function capaMegafonia(', '55 s'),
  entre(fuente55, 'function cortar(', 'function capaOperador(', '55 s'),
  entre(fuente55, 'function golpeSeco(', 'function capaFoley(', '55 s'),
  entre(fuente55, 'function servo(', 'function capaCamara(', '55 s'),
  entre(fuente55, 'function cubica(', '// Bus, frenado', '55 s'),
  entre(fuente55, 'function mascaraLugar(', 'function ceroDuro(', '55 s'),
  entre(fuente55, 'function contarNoCero(', '// Principal', '55 s'),
  entre(fuente55, 'function frenarFundido(', '\nmain();', '55 s'),
  // la cadena del expediente de la prueba P5 (usa L.hp, L.filtrar, L.compresor)
  'const L = { hp, filtrar, compresor };',
  entre(fuenteP5, 'function expediente(', '// ----', 'prueba-p5-90.cjs'),
].join('\n');
const PARAMS = { fs, path, spawnSync, RAIZ, DIR_AUDIO, DUR, SILENCIO, FIN_PILA, DESGARRO, DESAFINA_DESDE, PILA_FRENO, RAMPA_APAGA, RAMPA_PRENDE, NIVEL, VOZ_REF };
const EXPORTA = [
  'SR', 'FPS', 'N', 'S', 'db', 'aDb', 'ST', 'azar', 'ruido', 'smooth', 'estereo', 'mono2', 'lineal', 'colocar', 'escalar',
  'filtrar', 'lp', 'hp', 'bp', 'hacerSala', 'SALA', 'SALA_LEJOS', 'espacio', 'rmsActivo', 'rmsPico', 'normalizar',
  'lufsIntegrado', 'picoReal', 'leerWavMono', 'escribirWav', 'remuestrear', 'wsola', 'recortarPausa', 'cargarCurvaLuz',
  'capaZumbido', 'rmsSimple', 'compresor', 'bocina', 'campanita', 'cortar', 'soplo', 'golpeSeco', 'rafaga', 'paso',
  'ropa', 'crujido', 'golpeCamara', 'manoseo', 'servo', 'motorAF', 'tic', 'motorPila', 'capaCinta', 'mascaraLugar',
  'mascaraCinta', 'frenarPila', 'limitar', 'contarNoCero', 'medirFfmpeg', 'frenarFundido', 'expediente',
];
const B = new Function(...Object.keys(PARAMS), `${codigo}\nreturn { ${EXPORTA.join(', ')} };`)(...Object.values(PARAMS));
const { SR, FPS, N, S, db, aDb, ST, azar, ruido, estereo, mono2, lineal, colocar, escalar, lp, hp, bp, filtrar, espacio, normalizar, rmsActivo } = B;

// ---------------------------------------------------------------------------------------------------------------
// Datos de la cinta
// ---------------------------------------------------------------------------------------------------------------
function bloque(md, titulo, marca) {
  const i = md.indexOf(titulo);
  if (i < 0) throw new Error(`No encuentro "${titulo}"`);
  const a = md.indexOf(marca, i);
  const b = md.indexOf('```', a + marca.length);
  return md.slice(a + marca.length, b);
}
const CAM = JSON.parse(bloque(fs.readFileSync(path.join(DIR_CINTA, 'hoja-de-camara-90.md'), 'utf8'), '## Datos para código', '```json'));
if (CAM.duracion !== DUR) throw new Error(`hoja-de-camara-90: duración ${CAM.duracion}, esperaba ${DUR}`);
const GUION = (() => {
  const txt = bloque(fs.readFileSync(path.join(DIR_CINTA, 'guion-90.md'), 'utf8'), '## Línea de tiempo para código', '```');
  const pa = [];
  const exp = [];
  const campanas = [];
  for (const l of txt.split('\n')) {
    const m = l.match(/^\s*(\d+(?:\.\d+)?)\s*\|\s*([A-ZÁÉÍÓÚ]+)\s*\|\s*(.*)$/);
    if (!m) continue;
    const t = Number(m[1]);
    if (m[2] === 'PA') pa.push({ t, id: m[3].match(/PA-(\d)/)[0].toLowerCase(), detalle: m[3].trim() });
    if (m[2] === 'EXP') exp.push({ t, id: m[3].match(/^E(\d)/)[0].toLowerCase(), bocina: /bocina/i.test(m[3]), detalle: m[3].trim() });
    if (m[2] === 'CAMPANA') campanas.push({ t, desafinada: /desafinad/i.test(m[3]) });
  }
  if (pa.length !== 5 || exp.length !== 6 || campanas.length !== 6) throw new Error(`guion-90: esperaba 5 PA, 6 EXP y 6 campanas; hay ${pa.length}, ${exp.length} y ${campanas.length}`);
  return { pa, exp, campanas };
})();
const VOZ = JSON.parse(fs.readFileSync(path.join(DIR_AUDIO, 'voz-90.json'), 'utf8'));
const MEDIDAS_VOZ = JSON.parse(fs.readFileSync(path.join(CRUDA, 'medidas.json'), 'utf8').replace(/^﻿/, ''));
const miedo = (t) => lineal(CAM.curvaMiedo, t);
const AGUANTADA = CAM.respiracionAguantada[0];
const SOBRESALTO = CAM.mano.sobresalto.t; // 35.02
const LEJOS_DESDE = CAM.mecidas[0].t; // 70.0: cámara apoyada, el operador ya no está pegado al micrófono
const SE_SIENTA = CAM.mecidas[1].t; // 70.2
const SE_LEVANTA = CAM.mecidas[2].t; // 76.0

// Crudo de una línea, con su Rate comprobado contra voz-90.json y medidas.json.
function crudo(id) {
  const cfg = VOZ.lineas.find((l) => l.id === id);
  const med = MEDIDAS_VOZ.medidas.find((m) => m.id === id);
  if (!cfg || !med) throw new Error(`${id}: no está en voz-90.json o en medidas.json`);
  if (cfg.rate !== med.rate) throw new Error(`${id}: voz-90.json pide Rate ${cfg.rate} y el crudo es Rate ${med.rate}`);
  const { x, sr } = B.leerWavMono(path.join(CRUDA, `${id}.wav`));
  let src = x;
  let pausa = null;
  if (cfg.recortePausa) {
    const rc = B.recortarPausa(x, sr, cfg.recortePausa);
    src = rc.x;
    pausa = rc.pausa;
  }
  // habla = primer a último sample sobre −40 dBFS (el mismo criterio de medidas.json), ya con el recorte
  const u = db(-40);
  let a = 0;
  while (a < src.length && Math.abs(src[a]) < u) a++;
  let b = src.length - 1;
  while (b > a && Math.abs(src[b]) < u) b--;
  return { cfg, src, sr, inicio: a / sr, fin: (b + 1) / sr, pausaOriginal: pausa };
}

// ---------------------------------------------------------------------------------------------------------------
// Megafonía (bocina de techo): PA-1..PA-5, campanitas y E5 (cadencia del expediente por la bocina)
// ---------------------------------------------------------------------------------------------------------------
function soloParaTranscribir(sig, nombre) {
  const solo = { L: Float32Array.from(sig.L), R: Float32Array.from(sig.R) };
  let mx = 0;
  for (const v of solo.L) mx = Math.max(mx, Math.abs(v));
  for (const v of solo.R) mx = Math.max(mx, Math.abs(v));
  escalar(solo, db(-1) / mx);
  B.escribirWav(path.join(DIR_PA, `${nombre}.wav`), solo);
}
function capaMegafonia() {
  const capa = estereo(N);
  const lineas = [];
  fs.mkdirSync(DIR_PA, { recursive: true });
  const avisos = [...GUION.pa, ...GUION.exp.filter((e) => e.bocina)];
  for (const a of avisos) {
    const c = crudo(a.id);
    if (a.id.startsWith('pa') && c.cfg.rate !== 3) throw new Error(`${a.id}: la megafonía va en Rate 3 (D1)`);
    // PA-5 va −1 st (después del desgarro). E5 NO se desafina: lo que se reconoce detrás del filtro es la cadencia.
    const desafinar = a.id.startsWith('pa') && a.t >= DESAFINA_DESDE;
    const y = desafinar ? B.wsola(B.remuestrear(c.src, c.sr * ST, SR), ST) : B.remuestrear(c.src, c.sr, SR);
    const sig = B.bocina(y);
    escalar(sig, VOZ_REF / rmsActivo(sig, 30)); // se normaliza la señal ya procesada
    colocar(capa, sig, a.t - c.inicio);
    soloParaTranscribir(sig, a.id);
    lineas.push({ id: a.id, bus: 'cinta (bocina)', rate: c.cfg.rate, inicioHabla: a.t, finHabla: +(a.t + c.fin - c.inicio).toFixed(3), habla: +(c.fin - c.inicio).toFixed(3), desafinada: desafinar });
  }
  const campanas = [];
  for (const c of GUION.campanas) {
    const sig = B.bocina(B.campanita(c.desafinada));
    escalar(sig, (VOZ_REF * db(NIVEL.campana)) / rmsActivo(sig, 20));
    colocar(capa, sig, c.t);
    campanas.push({ t: c.t, desafinada: c.desafinada });
  }
  return { capa, lineas, campanas };
}

// ---------------------------------------------------------------------------------------------------------------
// Expediente (fuera de la cinta): E1–E4, E6 secos, cerca, mono al centro. Compuerta exacta: cero fuera del habla.
// ---------------------------------------------------------------------------------------------------------------
const EXP_ANTES = 0.012; // aire antes del primer sample sobre −40 dBFS
const EXP_DESPUES = 0.06; // cola de la última sílaba (seca: no hay sala)
const EXP_FUNDIDO = 0.006;
function capaExpediente() {
  const capa = estereo(N);
  const lineas = [];
  for (const e of GUION.exp.filter((x) => !x.bocina)) {
    const c = crudo(e.id);
    const sig = B.expediente(B.remuestrear(c.src, c.sr, SR));
    escalar(sig, (VOZ_REF * db(NIVEL.expediente)) / rmsActivo(sig, 30)); // ya procesada
    // compuerta: solo el tramo del habla, con fundidos de 6 ms (todo lo de fuera, cero digital)
    const a = S(Math.max(0, c.inicio - EXP_ANTES));
    const b = Math.min(sig.L.length, S(c.fin + EXP_DESPUES));
    const f = S(EXP_FUNDIDO);
    for (const x of [sig.L, sig.R]) {
      for (let i = 0; i < x.length; i++) {
        if (i < a || i >= b) x[i] = 0;
        else if (i < a + f) x[i] *= 0.5 - 0.5 * Math.cos((Math.PI * (i - a)) / f);
        else if (i >= b - f) x[i] *= 0.5 - 0.5 * Math.cos((Math.PI * (b - i)) / f);
      }
    }
    const t0 = e.t - c.inicio;
    colocar(capa, sig, t0);
    lineas.push({
      id: e.id, bus: 'EXP', rate: c.cfg.rate, recortePausa: c.cfg.recortePausa || 0, pausaOriginal: c.pausaOriginal,
      inicioHabla: e.t, finHabla: +(e.t + c.fin - c.inicio).toFixed(3), habla: +(c.fin - c.inicio).toFixed(3),
      compuerta: [+(t0 + a / SR).toFixed(4), +(t0 + b / SR).toFixed(4)],
    });
  }
  return { capa, lineas };
}

// ---------------------------------------------------------------------------------------------------------------
// Operador (respiración)
// ---------------------------------------------------------------------------------------------------------------
const frecResp = (t) => 0.27 + 0.35 * Math.max(0, miedo(t) - 0.2);
const CICLO = { inh: 0.38, arriba: 0.05, exh: 0.45, descanso: 0.12 };
// Pausas de "solo zumbido" del guion: ahí no se oye aire (como la de 12.1–12.9 en la de 55 s).
const PAUSAS_SIN_AIRE = [[19.71, 21.0], [45.31, 45.8]];
const MUY_BAJA = CAM.mano.respiracion.baja[0]; // [51.8, 57.0, 0.4]
function evento(tipo, t, dur, extra = {}) {
  const m = miedo(t);
  const muyBaja = t >= MUY_BAJA[0] && t < MUY_BAJA[1];
  return {
    tipo, t, dur, modo: extra.modo || (m >= 0.7 ? 'boca' : 'nariz'), lejos: t >= LEJOS_DESDE,
    temblor: extra.temblor ?? (m >= 0.75 ? 0.15 : 0), nivelExtra: (extra.nivelExtra || 0) + (muyBaja ? NIVEL.respiraMuyBaja : 0),
    cortarEn: extra.cortarEn ?? null, fadeCorte: extra.fadeCorte ?? 0.03,
  };
}
// Sin la señal de luz-y-render: el mismo módulo de la hoja de cámara (frecuencia por miedo, una exhalación termina en
// 20.9, el ciclo vuelve a empezar desde una inhalación en 37.8 y en 57.6).
function planRespiracion() {
  const ev = [];
  const A = [];
  let fin = CAM.mano.respiracion.exhalacionTermina; // 20.9
  for (;;) {
    const T = 1 / frecResp(fin);
    const exI = fin - CICLO.exh * T;
    const inI = exI - CICLO.arriba * T - CICLO.inh * T;
    A.unshift(['in', inI, CICLO.inh * T], ['out', exI, CICLO.exh * T]);
    fin = inI - CICLO.descanso * T;
    if (inI + CICLO.inh * T < 0) break;
  }
  for (const [tipo, t, d] of A) if (t + d > 0) ev.push(evento(tipo, t, d));
  const tramo = (desde, hasta, { cortar = false, fade = 0.03 } = {}) => {
    let t = desde;
    for (;;) {
      const T = 1 / frecResp(t);
      const fEx = t + (CICLO.inh + CICLO.arriba + CICLO.exh) * T;
      if (t >= hasta || (!cortar && fEx > hasta)) break;
      const corte = cortar ? { cortarEn: hasta, fadeCorte: fade } : {};
      const tOut = t + (CICLO.inh + CICLO.arriba) * T;
      ev.push(evento('in', t, CICLO.inh * T, t + CICLO.inh * T > hasta ? corte : {}));
      if (tOut < hasta) ev.push(evento('out', tOut, CICLO.exh * T, fEx > hasta ? corte : {}));
      t = fEx + CICLO.descanso * T;
    }
  };
  const ultimo = A[A.length - 1];
  // el sobresalto (35.02) interrumpe la respiración que venga: se corta con fundido de 30 ms
  tramo(ultimo[1] + ultimo[2] + CICLO.descanso / frecResp(ultimo[1]), SOBRESALTO, { cortar: true, fade: 0.03 });
  tramo(CAM.mano.respiracion.exhalacionLarga[1], DESGARRO[0], { cortar: true, fade: 0.004 });
  tramo(CAM.mano.respiracion.reinicioFase, SE_LEVANTA, { cortar: true, fade: 0.05 });
  return ev;
}
// Con la señal `respiracion` de luz-y-render (−1 = fin de exhalación, +1 = fin de inhalación).
function planDesdeSenal(resp) {
  const ext = [];
  for (let i = 1; i < resp.length - 1; i++) {
    const a = resp[i - 1], b = resp[i], c = resp[i + 1];
    const esMin = b <= a && b < c;
    const esMax = b >= a && b > c;
    if (!esMin && !esMax) continue;
    const den = a - 2 * b + c;
    const d = den !== 0 ? (0.5 * (a - c)) / den : 0;
    ext.push({ t: (i + d) / FPS, tipo: esMin ? 'min' : 'max' });
  }
  if (ext.length > 1) {
    const medio = ext[1].t - ext[0].t;
    ext.unshift({ t: ext[0].t - medio, tipo: ext[0].tipo === 'min' ? 'max' : 'min' });
  }
  const crudo = [];
  for (let k = 0; k + 1 < ext.length; k++) {
    const a = ext[k], b = ext[k + 1];
    const d = b.t - a.t;
    if (a.tipo === 'min' && b.tipo === 'max') crudo.push({ tipo: 'in', t: a.t + 0.18 * d, fin: b.t });
    if (a.tipo === 'max' && b.tipo === 'min') crudo.push({ tipo: 'out', t: a.t + 0.06 * d, fin: b.t });
  }
  const ventanas = [[-10, SOBRESALTO, 0.03], [CAM.mano.respiracion.exhalacionLarga[1] - 0.02, DESGARRO[0], 0.004], [DESGARRO[1], SE_LEVANTA, 0.05]];
  const ev = [];
  for (const e of crudo) {
    const dur = e.fin - e.t;
    for (const [a, b, fade] of ventanas) {
      if (e.fin <= a + 1e-3 || e.t >= b - 1e-3) continue;
      const t = Math.max(e.t, a);
      if (t > e.t && e.fin - t < 0.6 * dur) continue;
      ev.push(evento(e.tipo, t, t > e.t ? e.fin - t : dur, e.fin > b + 1e-3 ? { cortarEn: b, fadeCorte: fade } : {}));
    }
  }
  return ev;
}
function planOperador(curva) {
  let ev = curva && curva.respiracion ? planDesdeSenal(curva.respiracion) : planRespiracion();
  // nada de aire en la aguantada (35.2–36.6) ni desde el sobresalto
  ev = ev.filter((e) => !((e.cortarEn ?? e.t + e.dur) > SOBRESALTO + 1e-3 && e.t < AGUANTADA[1]));
  // pausas de solo zumbido: se quita lo que caiga adentro; si solo la cola entra, se corta con fundido de 80 ms
  const out = [];
  for (const e of ev) {
    let quitar = false;
    for (const [a, b] of PAUSAS_SIN_AIRE) {
      if (e.t + e.dur <= a || e.t >= b) continue;
      if (e.t < a && a - e.t >= 0.6 * e.dur) { e.cortarEn = e.cortarEn ? Math.min(e.cortarEn, a) : a; e.fadeCorte = 0.08; }
      else quitar = true;
    }
    if (!quitar) out.push(e);
  }
  out.push(evento('in', SOBRESALTO, AGUANTADA[0] - SOBRESALTO, { modo: 'boca', nivelExtra: 3, temblor: 0 })); // sobresalto
  const [x0, x1] = CAM.mano.respiracion.exhalacionLarga;
  out.push(evento('out', x0, x1 - x0, { modo: 'boca', temblor: 0.55, nivelExtra: 1 })); // exhalación larga
  return out.sort((a, b) => a.t - b.t);
}
function capaOperador(curva) {
  const r = azar(46);
  const capa = estereo(N);
  const plan = planOperador(curva);
  for (const e of plan) {
    const x = B.soplo(r, e);
    let sig;
    if (e.lejos) {
      lp(x, 1400, 0.7);
      sig = espacio(x, { seco: 1, humedo: 0.6, sala: B.SALA, pan: -0.15 });
      normalizar(sig, NIVEL.respiraLejos + (e.tipo === 'in' ? -2 : 0), 'activo', 20);
    } else {
      sig = mono2(x);
      const nivel = NIVEL.respira(miedo(e.t)) + e.nivelExtra + (e.tipo === 'in' && e.modo === 'nariz' ? -2 : 0);
      normalizar(sig, nivel, 'activo', 12);
    }
    colocar(capa, B.cortar(sig, e), e.t);
  }
  return { capa, plan };
}

// ---------------------------------------------------------------------------------------------------------------
// Persiana de la ventanilla 3 (nuevo): lamas de aluminio con cordón, detrás del vidrio, 53.0–54.8, sin golpe
// ---------------------------------------------------------------------------------------------------------------
const SALA_CORTA = B.hacerSala({ rt60: 0.35, pre: 0.004, largo: 0.6, semilla: 31, amortigua: 3, corte: 1800 });
const PERSIANA = { t: 53.0, dur: 1.8, recoge: [53.54, 53.83, 54.08, 54.42] }; // plano-del-lugar-90.md
function lamaTic(y, t0, r, amp) {
  // una lama de aluminio de 25 mm que toca a otra: modos de 2.8, 4.1 y 5.6 kHz (±3 % por lama), caída de 15–30 ms
  const modos = [[2800, 0.03, 1], [4100, 0.022, 0.6], [5600, 0.015, 0.35]];
  const s0 = S(t0);
  for (const [f, tau, w] of modos) {
    const fi = f * (0.97 + 0.06 * r());
    const ta = tau * (0.5 + 0.5 * r());
    const ph = r() * 6.283;
    const w1 = (2 * Math.PI * fi) / SR;
    for (let i = 0; i < S(ta * 6) && s0 + i < y.length; i++) y[s0 + i] += amp * w * Math.min(1, i / 12) * Math.exp(-i / SR / ta) * Math.sin(w1 * i + ph);
  }
  B.rafaga(y, t0, r, { tau: 0.0005, amp: amp * 0.5, bp: 3500, q: 0.7 });
}
function persiana(r) {
  const D = PERSIANA.dur;
  const n = S(D + 0.5);
  // velocidad del riel: derivada de smootherstep (Fermín), 0 al arrancar y al parar, 1 en el medio
  const vel = (t) => { const u = t / D; return u <= 0 || u >= 1 ? 0 : (30 * u * u * (1 - u) * (1 - u)) / 1.875; };
  const lamas = new Float32Array(n);
  // 1) las lamas de la escalera se rozan y tintinean mientras el riel se mueve (densidad según velocidad)
  let t = 0.03;
  while (t < D) {
    const v = vel(t);
    if (v > 0.04) lamaTic(lamas, t, r, 0.12 * v * (0.4 + 0.6 * r()));
    t += (1 / (5 + 20 * v)) * (0.6 + 0.8 * r());
  }
  // 2) las cuatro lamas que se recogen sobre el riel: un tic chico cada una, más claro
  for (const tr of PERSIANA.recoge) lamaTic(lamas, tr - PERSIANA.t, r, 0.32 + 0.06 * r());
  // 3) roce de las lamas entre sí: ruido en banda 1.5–5 kHz que sigue la velocidad, granulado
  const roce = ruido(n, r);
  hp(roce, 1500, 0.7); lp(roce, 5000, 0.7);
  // 4) cordón en la polea: fricción opaca (400–1500 Hz) y un chirrido muy bajo, suavizados (arranca y para despacio)
  const cordon = ruido(n, r);
  hp(cordon, 400, 0.7); lp(cordon, 1500, 0.7);
  const y = new Float32Array(n);
  let ph = 0;
  let grano = 1;
  let sigGrano = 0;
  for (let i = 0; i < n; i++) {
    const tt = i / SR;
    const v = vel(tt);
    if (i >= sigGrano) { grano = 0.4 + 1.2 * r(); sigGrano = i + S(0.008 + 0.02 * r()); }
    const rug = 1 + 0.35 * Math.sin(2 * Math.PI * 18 * tt) + 0.2 * Math.sin(2 * Math.PI * 41 * tt);
    const f = 950 + 180 * v;
    ph += (2 * Math.PI * f) / SR;
    const chirrido = 0.015 * v * v * (0.5 + 0.5 * Math.sin(2 * Math.PI * 2.3 * tt)) * (Math.sin(ph) + 0.3 * Math.sin(2 * ph));
    y[i] = lamas[i] + roce[i] * 0.05 * v * grano + cordon[i] * 0.16 * Math.pow(v, 0.8) * rug + chirrido;
  }
  // detrás del vidrio esmerilado: se come los agudos (pasa-bajos 3 kHz, −6 dB); por el hueco para papeles abierto
  // (10 cm, al pie del vidrio) llega algo más de brillo
  const vidrio = lp(lp(Float32Array.from(y), 3000, 0.7), 3000, 0.7);
  const hueco = lp(Float32Array.from(y), 6000, 0.7);
  for (let i = 0; i < n; i++) y[i] = vidrio[i] * db(-6) + hueco[i] * db(-12);
  return espacio(y, { seco: 1, humedo: 0.35, sala: SALA_CORTA, pan: 0 });
}

// ---------------------------------------------------------------------------------------------------------------
// Foley (pasos, ropa, crujido, persiana, manoseo, golpe, riel, pasos que se alejan)
// ---------------------------------------------------------------------------------------------------------------
// Roces de ropa en los giros (de los cuadros clave de hoja-de-camara-90.md) [inicio, fin, extra dB, densidad]
const GIROS = [
  [5.8, 8.0, 0, 70], // paneo de 143° a la entrada
  [15.2, 16.4, 0, 60], // regreso a las filas
  [23.4, 24.6, -3, 50], // paneo corto sobre los asientos (caminando)
  [30.0, 30.6, 0, 70], // giro a la columna
  [41.0, 42.0, -2, 55], // giro despacio a la zona B
  [42.5, 43.5, 3, 110], // volteo de golpe hacia el aviso
  [46.3, 47.4, -2, 60], // paneo 6-5-4-3 caminando
  [51.8, 52.55, -2, 50], // paso atrás
  [62.85, 64.4, 0, 70], // giro a la primera fila
  [64.4, 65.15, 1, 80], // se agacha
];
const PASOS_ALEJAN = [76.35, 76.87, 77.39, 77.9, 78.4];
function capaFoley() {
  const r = azar(77);
  const capa = estereo(N);
  // Pasos del operador (vinil: talón + punta, rechinido leve), cerca, apenas sala
  const pasos = [
    ...CAM.pasos.map((t) => ({ t, tipo: t === 52.15 ? 'atras' : 'normal' })),
    ...CAM.pasosSuaves.map((t) => ({ t, tipo: 'suave' })),
  ].sort((a, b) => a.t - b.t);
  for (const p of pasos) {
    const x = B.paso(r, { rechinido: p.tipo === 'normal' ? 0.35 : p.tipo === 'suave' ? 0.1 : 0 });
    if (p.tipo === 'atras') lp(x, 2500, 0.7); // un paso atrás, más suave y sin rechinido
    const sig = espacio(x, { seco: 1, humedo: 0.12 });
    const extra = p.tipo === 'atras' ? -3 : p.tipo === 'suave' ? -5 : 0;
    normalizar(sig, NIVEL.pasos + extra + (r() - 0.5) * 2, 'pico');
    colocar(capa, sig, p.t - 0.002);
    const rp = mono2(B.ropa(r, 0.25, 40));
    normalizar(rp, NIVEL.ropa - 5 + (p.tipo === 'normal' ? 0 : -2), 'activo', 20);
    colocar(capa, rp, p.t - 0.05);
  }
  // Rodilla
  for (const t of CAM.rodilla) {
    const y = new Float32Array(S(0.3));
    B.golpeSeco(y, 0, { f0: 100, f1: 70, tau: 0.04, amp: 1 });
    B.rafaga(y, 0, r, { tau: 0.02, amp: 0.4, lp: 800 });
    const sig = mono2(y);
    normalizar(sig, NIVEL.pasos - 3, 'pico');
    colocar(capa, sig, t);
  }
  for (const [a, b, extra, dens] of GIROS) {
    const sig = mono2(B.ropa(r, b - a, dens));
    normalizar(sig, NIVEL.ropa + extra, 'activo', 20);
    colocar(capa, sig, a);
  }
  // Crujido lejano 35.0: el de la de 55 s (zona B, a 23.3 m, más sala que señal, apenas a la derecha)
  {
    const x = B.crujido(r, 0.6);
    lp(x, 2000, 0.7); lp(x, 2000, 0.7);
    const sig = espacio(x, { seco: 0.35, humedo: 1.6, sala: B.SALA_LEJOS, pan: 0.18 });
    normalizar(sig, NIVEL.crujido, 'pico');
    colocar(capa, sig, CAM.crujido.t);
  }
  // Persiana de la ventanilla 3, 53.0–54.8
  {
    const sig = persiana(r);
    normalizar(sig, NIVEL.persiana, 'activo', 30);
    colocar(capa, sig, PERSIANA.t);
  }
  // Manoseo 69.2–70.0 (gira 170° en las manos), golpe en el asiento 70.0
  {
    const sig = mono2(B.manoseo(r, 0.8));
    normalizar(sig, NIVEL.manoseo, 'activo', 20);
    colocar(capa, sig, LEJOS_DESDE - 0.8);
    const g = mono2(B.golpeCamara(r));
    normalizar(g, NIVEL.golpe, 'pico');
    colocar(capa, g, CAM.mecidas[0].t);
  }
  // Riel cerca: se sienta (70.2) y se levanta (76.0), en el mismo riel que la cámara
  for (const [t, sentarse] of [[SE_SIENTA, true], [SE_LEVANTA, false]]) {
    const x = B.crujido(r, sentarse ? 0.45 : 0.38, { cerca: true });
    if (sentarse) B.golpeSeco(x, 0.02, { f0: 80, f1: 60, tau: 0.07, amp: 0.25 });
    const sig = espacio(x, { seco: 1, humedo: 0.15, pan: -0.2 });
    normalizar(sig, NIVEL.riel + (sentarse ? 0 : -1), 'pico');
    colocar(capa, sig, t);
    const rp = mono2(B.ropa(r, 0.5, 50));
    normalizar(rp, NIVEL.ropa - 2, 'activo', 20);
    colocar(capa, rp, t - 0.05, 0.9, 1.1);
  }
  // Pasos que se alejan a la izquierda (76.2–78.8): cada uno más bajo, más opaco y con más sala
  PASOS_ALEJAN.forEach((t, k) => {
    const u = k / (PASOS_ALEJAN.length - 1);
    const x = B.paso(r, { rechinido: 0.5 });
    lp(x, 4000 - 2700 * u, 0.7);
    const sig = espacio(x, { seco: 1 - 0.7 * u, humedo: 0.25 + 1.0 * u, sala: B.SALA, pan: -0.15 - 0.45 * u });
    normalizar(sig, NIVEL.pasos - 1 - 18 * u, 'pico');
    colocar(capa, sig, t);
  });
  // Las colas de sala de los pasos mueren antes de 78.95 (el zumbido se suelta 78.92–79.0)
  const a = S(78.7);
  const b = S(78.95);
  for (let i = a; i < S(SILENCIO[0]); i++) {
    const g = i >= b ? 0 : 0.5 + 0.5 * Math.cos((Math.PI * (i - a)) / (b - a));
    capa.L[i] *= g; capa.R[i] *= g;
  }
  return { capa, pasos: pasos.length + PASOS_ALEJAN.length, persiana: PERSIANA };
}

// ---------------------------------------------------------------------------------------------------------------
// Cámara (servo del zoom, motor y tics del AF, motor de arrastre al agotarse la pila)
// ---------------------------------------------------------------------------------------------------------------
function capaCamara(lineas) {
  const r = azar(9);
  const capa = estereo(N);
  // debajo de una voz de la cinta o de una campanita va más bajo (que no tape "cero cincuenta")
  const ocupado = [...lineas.map((l) => [l.inicioHabla, l.finHabla]), ...GUION.campanas.map((c) => [c.t, c.t + 0.6])];
  const bajo = (a, b) => ocupado.some(([x, y]) => a < y && b > x);
  const servos = [];
  for (const [a, b, fDesde, fHasta] of CAM.servoZoom) {
    const sig = mono2(B.servo(r, b - a, fHasta < fDesde));
    const nivel = bajo(a, b) ? NIVEL.servoBajoVoz : NIVEL.servo;
    normalizar(sig, nivel, 'activo', 20);
    colocar(capa, sig, a);
    servos.push({ desde: a, hasta: b, nivel });
  }
  for (const [a, b] of CAM.caceriasAF) {
    const sig = mono2(B.motorAF(r, b - a));
    normalizar(sig, NIVEL.motorAF, 'activo', 20);
    colocar(capa, sig, a);
  }
  for (const t of CAM.ticsAF) {
    const tk = mono2(B.tic(r));
    normalizar(tk, NIVEL.ticAF, 'pico');
    colocar(capa, tk, t);
  }
  const p = mono2(B.motorPila(r, PILA_FRENO[1] - PILA_FRENO[0]));
  normalizar(p, NIVEL.pila, 'activo', 20);
  colocar(capa, p, PILA_FRENO[0]);
  return { capa, tics: CAM.ticsAF, servos };
}

// ---------------------------------------------------------------------------------------------------------------
// Ceros y medición
// ---------------------------------------------------------------------------------------------------------------
function cero(bus, a, b) {
  for (let i = Math.max(0, S(a)); i < Math.min(bus.L.length, S(b)); i++) { bus.L[i] = 0; bus.R[i] = 0; }
}
// Huecos de 85.0–89.5 fuera de E6 (E6 habla sobre el congelado)
function huecosFinales(e6) {
  return [[FIN_PILA, e6.compuerta[0]], [e6.compuerta[1], DUR]];
}
function cerosMezcla(bus, e6) {
  cero(bus, ...SILENCIO);
  for (const [a, b] of huecosFinales(e6)) cero(bus, a, b);
}
function cargarCurva() {
  try {
    return B.cargarCurvaLuz();
  } catch (e) {
    throw new Error(`curva-luz.json del piloto no se pudo leer: ${e.message}`);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Principal
// ---------------------------------------------------------------------------------------------------------------
function main() {
  const t0 = Date.now();
  fs.mkdirSync(DIR_CAPAS, { recursive: true });
  const curva = cargarCurva();
  if (!curva && !SIN_CURVA) {
    console.error('No existe public/audio/liminal/turno-siguiente-90/curva-luz.json (luz-y-render). No se inventa una curva.');
    console.error('Para construir todo lo demás sin zumbido: node scripts/liminal/sonido-turno-siguiente-90.cjs --sin-curva');
    process.exit(2);
  }
  if (curva) {
    console.log(`Curva de luz: ${curva.origen}${curva.clave ? ` (clave "${curva.clave}")` : ''}, ${curva.valores.length} valores, ${curva.parpadeos.length} parpadeos, apagones ${JSON.stringify(curva.apagones)}, respiración ${curva.respiracion ? 'sí' : 'no'}`);
    if (curva.valores.length !== Math.round(DUR * FPS)) console.warn(`AVISO: la curva trae ${curva.valores.length} valores (esperaba ${Math.round(DUR * FPS)}).`);
    const ap = curva.apagones.find(([a, b]) => Math.abs(a - SILENCIO[0]) < 0.05 && Math.abs(b - SILENCIO[1]) < 0.05);
    if (!ap) console.warn(`AVISO: la curva no trae el apagón ${SILENCIO.join('–')} (trae ${JSON.stringify(curva.apagones)}).`);
  } else console.warn('AVISO: SIN curva de luz: no hay zumbido. Sale mezcla-sin-zumbido.wav, no mezcla.wav.');

  const mega = capaMegafonia();
  console.log('Megafonía:', mega.lineas.map((l) => `${l.id} ${l.inicioHabla.toFixed(2)}–${l.finHabla.toFixed(2)}${l.desafinada ? ' (−1 st)' : ''}`).join(' · '));
  const exp = capaExpediente();
  console.log('Expediente:', exp.lineas.map((l) => `${l.id} ${l.inicioHabla.toFixed(2)}–${l.finHabla.toFixed(2)}`).join(' · '));
  const capas = {};
  let zum = null;
  if (curva) { zum = capaZumbido90(curva); capas.zumbido = zum.capa; }
  capas.megafonia = mega.capa;
  const ope = capaOperador(curva);
  capas.operador = ope.capa;
  const fol = capaFoley();
  capas.foley = fol.capa;
  const cam = capaCamara(mega.lineas);
  capas.camara = cam.capa;

  // Bus de la cinta: el lugar, el desgarro, el freno de la pila, los ceros
  const lugar = estereo(N);
  for (const c of Object.values(capas)) for (let i = 0; i < N; i++) { lugar.L[i] += c.L[i]; lugar.R[i] += c.R[i]; }
  capas.cinta = B.capaCinta(lugar);
  const mL = B.mascaraLugar();
  const mC = B.mascaraCinta();
  for (const [k, c] of Object.entries(capas)) {
    const m = k === 'cinta' ? mC : mL;
    for (let i = 0; i < N; i++) { c.L[i] *= m[i]; c.R[i] *= m[i]; }
  }
  const motor = estereo(N);
  for (let i = S(PILA_FRENO[0]); i < S(PILA_FRENO[1]) + S(0.1) && i < N; i++) { motor.L[i] = cam.capa.L[i]; motor.R[i] = cam.capa.R[i]; }
  const bus = estereo(N);
  for (const c of Object.values(capas)) for (let i = 0; i < N; i++) { bus.L[i] += c.L[i]; bus.R[i] += c.R[i]; }
  for (let i = 0; i < N; i++) { bus.L[i] -= motor.L[i]; bus.R[i] -= motor.R[i]; }
  B.frenarPila(bus);
  for (let i = 0; i < S(FIN_PILA); i++) { bus.L[i] += motor.L[i]; bus.R[i] += motor.R[i]; }
  B.frenarFundido(bus);
  cero(bus, ...SILENCIO);
  cero(bus, FIN_PILA, DUR);
  for (let i = 0; i < S(0.002); i++) { const g = i / S(0.002); bus.L[i] *= g; bus.R[i] *= g; }

  // + bus del expediente (fuera de la cinta: no lo tocan desgarro, desafinado, freno ni el cero de 85.0)
  capas.expediente = exp.capa;
  for (let i = 0; i < N; i++) { bus.L[i] += exp.capa.L[i]; bus.R[i] += exp.capa.R[i]; }
  const e6 = exp.lineas.find((l) => l.id === 'e6');
  cerosMezcla(bus, e6);

  // Master: ganancia fija para −14 LUFS + limitador de pico real; se repite con la medición de ffmpeg.
  const antes = B.lufsIntegrado(bus);
  let ganancia = LUFS_OBJETIVO - antes;
  const salida = path.join(DIR_AUDIO, curva ? 'mezcla.wav' : 'mezcla-sin-zumbido.wav');
  let lim, propio, ff = null, tpPropio;
  for (let pasada = 0; pasada < 5; pasada++) {
    const m = { L: Float32Array.from(bus.L), R: Float32Array.from(bus.R) };
    escalar(m, db(ganancia));
    lim = B.limitar(m, TECHO_DBTP);
    cerosMezcla(m, e6);
    propio = B.lufsIntegrado(m);
    tpPropio = B.picoReal(m);
    B.escribirWav(salida, m);
    ff = SIN_FFMPEG ? null : B.medirFfmpeg(salida);
    const leido = ff ? ff.lufs : propio;
    console.log(`Pasada ${pasada + 1}: ganancia ${ganancia.toFixed(2)} dB, limitador hasta ${lim.maxDb.toFixed(1)} dB (>3 dB el ${lim.masDe3.toFixed(2)} %), propio ${propio.toFixed(2)} LUFS / ${tpPropio.toFixed(2)} dBTP${ff ? `, ffmpeg ${ff.lufs.toFixed(2)} LUFS / ${ff.dbtp.toFixed(2)} dBTP` : ''}`);
    if (Math.abs(leido - LUFS_OBJETIVO) <= 0.05 && (!ff || ff.dbtp <= -1.0)) break;
    ganancia += LUFS_OBJETIVO - leido;
  }
  // Capas (sin limitador ni frenado): misma ganancia del master, en float para que no recorten.
  for (const [k, c] of Object.entries(capas)) {
    escalar(c, db(ganancia));
    cero(c, ...SILENCIO);
    if (k !== 'expediente') cero(c, FIN_PILA, DUR);
    else for (const [a, b] of huecosFinales(e6)) cero(c, a, b);
    B.escribirWav(path.join(DIR_CAPAS, `${k}.wav`), c, { flotante: true });
  }
  const ceros = {
    silencio: B.contarNoCero(salida, SILENCIO),
    huecos: huecosFinales(e6).map((h) => ({ desde: +h[0].toFixed(4), hasta: +h[1].toFixed(4), ...B.contarNoCero(salida, h) })),
    e6: B.contarNoCero(salida, e6.compuerta),
  };
  const medidas = {
    generado: new Date().toISOString(),
    archivo: path.basename(salida),
    completa: !!curva,
    formato: { sr: SR, canales: 2, bits: 16, muestras: ceros.silencio.totalArchivo, segundos: ceros.silencio.totalArchivo / SR },
    propio: { lufs: +propio.toFixed(2), dbtp: +tpPropio.toFixed(2) },
    ffmpeg: ff,
    limitador: { maxDb: +lim.maxDb.toFixed(2), porcentajeMasDe3dB: +lim.masDe3.toFixed(3), techoDbtp: TECHO_DBTP },
    gananciaMaster: +ganancia.toFixed(2),
    ceros,
    curvaLuz: curva ? { origen: curva.origen, generado: curva.generado, clave: curva.clave, valores: curva.valores.length, parpadeos: curva.parpadeos.map((p) => +p.t.toFixed(3)), apagones: curva.apagones, respiracion: !!curva.respiracion } : null,
    megafonia: mega.lineas,
    expediente: exp.lineas,
    campanas: mega.campanas,
    respiracion: ope.plan.map((e) => ({ tipo: e.tipo, t: +e.t.toFixed(3), dur: +e.dur.toFixed(3), modo: e.modo, lejos: e.lejos, cortarEn: e.cortarEn })),
    pasos: fol.pasos,
    persiana: fol.persiana,
    ticsAF: cam.tics,
    servos: cam.servos,
    chisporroteos: zum ? zum.chisporroteos : null,
  };
  fs.writeFileSync(path.join(DIR_AUDIO, curva ? 'mezcla-medidas.json' : 'mezcla-sin-zumbido-medidas.json'), JSON.stringify(medidas, null, 2));
  console.log(`Ceros: ${SILENCIO.join('–')} ${ceros.silencio.noCero} muestras no cero de ${ceros.silencio.muestras}; ` + ceros.huecos.map((h) => `${h.desde}–${h.hasta} ${h.noCero} de ${h.muestras}`).join('; '));
  console.log(`Listo en ${((Date.now() - t0) / 1000).toFixed(1)} s → ${path.relative(RAIZ, salida)} (${(ceros.silencio.totalArchivo / SR).toFixed(3)} s)`);
  if (!curva) console.warn('AVISO: mezcla SIN zumbido (falta curva-luz.json). Vuelve a correr cuando exista.');
}
// El zumbido de la de 55 s, tal cual, con las constantes de este piloto (desafinado desde 57.6, apagón de la curva).
function capaZumbido90(curva) {
  return B.capaZumbido(curva);
}

main();
