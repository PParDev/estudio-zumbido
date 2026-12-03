// Prueba P5 del piloto de 90 s de "Turno siguiente" (Nadia Ruiz, sonido). Todo en Node, sin dependencias.
//
// Pone seguidos E2 (expediente: seco, cerca, banda completa) y PA-1, el 048 (megafonía: campanita + bocina de techo)
// y mide si se distinguen: banda, espectro, cola de sala, hondura de las pausas y ritmo. También mide el ritmo de
// todos los crudos de voz-cruda/ (PA en Rate 3, expediente en Rate −1, 0, 1 y 2).
//
// La cadena de bocina y la campanita son las MISMAS de la versión de 55 s: se leen de
// scripts/liminal/sonido-turno-siguiente.cjs (sin modificarlo) entre marcas de texto, para no copiar código.
//
// Sale en public/audio/liminal/turno-siguiente-90/:
//   prueba-p5.wav            48 kHz estéreo PCM 16: E2 → 1.5 s → campanita → 0.6 s → PA-1
//   prueba-p5-e2.wav, prueba-p5-pa1.wav   cada voz procesada sola (para transcribir u oír aparte)
//   prueba-p5-medidas.json
//
// Uso: node scripts/liminal/prueba-p5-90.cjs [--e2-rate -1|0|1|2] [--e2-recorte s]
//   (por defecto, Rate y recortePausa de E2 en voz-90.json)
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const DIR = path.join(RAIZ, 'public', 'audio', 'liminal', 'turno-siguiente-90');
const CRUDA = path.join(DIR, 'voz-cruda');

// --- Biblioteca de la de 55 s, por marcas (utilidades, filtros, sala, medición, WAV, remuestreo, bocina, campanita)
const fuente = fs.readFileSync(path.join(__dirname, 'sonido-turno-siguiente.cjs'), 'utf8');
function entre(a, b) {
  const i = fuente.indexOf(a);
  const j = fuente.indexOf(b, i);
  if (i < 0 || j < 0) throw new Error(`No encuentro las marcas "${a}" / "${b}" en sonido-turno-siguiente.cjs`);
  return fuente.slice(i, j);
}
const codigo = [
  entre('const SR = 48000;', '// Datos de la cinta'),
  entre('function rmsSimple(', 'function capaMegafonia('),
].join('\n');
const L = new Function('require', '__dirname', 'fs', 'path', `${codigo}
return { SR, S, db, aDb, estereo, colocar, escalar, filtrar, hp, lp, fft, rmsActivo, lufsIntegrado, picoReal,
  leerWavMono, escribirWav, remuestrear, recortarPausa, compresor, bocina, campanita, VOZ_REF, NIVEL };`)(require, __dirname, fs, path);
const { SR, S, db, aDb } = L;

const CFG = JSON.parse(fs.readFileSync(path.join(DIR, 'voz-90.json'), 'utf8'));
const linea = (id) => CFG.lineas.find((l) => l.id === id);
const arg = process.argv.indexOf('--e2-rate');
const E2_RATE = arg > 0 ? Number(process.argv[arg + 1]) : linea('e2').rate;
const argR = process.argv.indexOf('--e2-recorte');
// segundos que se quitan de la pausa interna más larga de E2 (la del punto), sin acelerar la voz; 0 = sin recorte
const E2_RECORTE = argR > 0 ? Number(process.argv[argR + 1]) : linea('e2').recortePausa || 0;

// ---------------------------------------------------------------------------------------------------------------
// Ritmo del crudo: habla, pausas internas, sílabas
// ---------------------------------------------------------------------------------------------------------------
function silabas(texto) {
  // núcleos vocálicos por palabra (sin sinalefa entre palabras; igual para todas las líneas, así que compara bien)
  return texto
    .toLowerCase()
    .replace(/[^a-záéíóúüñ\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .reduce((n, p) => n + (p === 'y' ? 1 : (p.match(/[aeiouáéíóúü]+/g) || []).length), 0);
}
function ritmo(x, sr, texto) {
  const fr = Math.round(sr * 0.01);
  const umbral = db(-40);
  const on = [];
  for (let s = 0; s + fr <= x.length; s += fr) {
    let e = 0;
    for (let i = 0; i < fr; i++) e += x[s + i] * x[s + i];
    on.push(Math.sqrt(e / fr) >= umbral * 0.5);
  }
  const a = on.indexOf(true);
  const b = on.lastIndexOf(true);
  const pausas = [];
  for (let i = a; i <= b; i++) {
    if (on[i]) continue;
    let j = i;
    while (j <= b && !on[j]) j++;
    const dur = (j - i) / 100;
    if (dur >= 0.12) pausas.push({ desde: +(i / 100).toFixed(2), dura: +dur.toFixed(2) });
    i = j;
  }
  const habla = (b - a + 1) / 100;
  const enPausa = pausas.reduce((s, p) => s + p.dura, 0);
  const sil = silabas(texto);
  return {
    inicio: +(a / 100).toFixed(2),
    fin: +((b + 1) / 100).toFixed(2),
    habla: +habla.toFixed(2),
    pausas,
    enPausa: +enPausa.toFixed(2),
    silabas: sil,
    silabasPorSeg: +(sil / habla).toFixed(2),
    articulacion: +(sil / (habla - enPausa)).toFixed(2), // sílabas por segundo de voz sin pausas
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Cadena del expediente (P5): seco, cerca, banda completa
// ---------------------------------------------------------------------------------------------------------------
function expediente(x) {
  const y = Float32Array.from(x);
  L.hp(y, 80); L.hp(y, 80); // paso alto bajo
  L.filtrar(y, 'peak', 150, 0.9, 2); // cuerpo de cerca, +2 dB en 150 Hz
  L.compresor(y, { umbralDb: -18, ratio: 2, ataque: 0.008, suelta: 0.15 }); // suave, para que se sienta pegada
  return { L: y, R: Float32Array.from(y) }; // mono al centro, sin sala, sin paso de cinta
}

// ---------------------------------------------------------------------------------------------------------------
// Medidas de la señal procesada
// ---------------------------------------------------------------------------------------------------------------
function espectro(sig, [t0, t1]) {
  const n = 4096;
  const x = sig.L;
  const a = S(t0);
  const b = Math.min(x.length, S(t1));
  const win = new Float64Array(n);
  for (let i = 0; i < n; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n);
  const tramos = [];
  for (let s = a; s + n <= b; s += n >> 1) {
    let e = 0;
    for (let i = 0; i < n; i++) e += x[s + i] * x[s + i];
    tramos.push({ s, e });
  }
  const mx = Math.max(...tramos.map((t) => t.e));
  const P = new Float64Array(n / 2);
  let k = 0;
  for (const { s, e } of tramos) {
    if (e < mx * 1e-3) continue; // solo tramos activos (a menos de 30 dB del más fuerte)
    const re = new Float64Array(n);
    const im = new Float64Array(n);
    for (let i = 0; i < n; i++) re[i] = x[s + i] * win[i];
    L.fft(re, im, false);
    for (let i = 0; i < n / 2; i++) P[i] += re[i] * re[i] + im[i] * im[i];
    k++;
  }
  const hz = (i) => (i * SR) / n;
  const banda = (f0, f1) => {
    let e = 0;
    for (let i = 1; i < n / 2; i++) if (hz(i) >= f0 && hz(i) < f1) e += P[i];
    return e;
  };
  const total = banda(0, SR / 2);
  const pct = (f0, f1) => +((100 * banda(f0, f1)) / total).toFixed(1);
  let c = 0;
  for (let i = 1; i < n / 2; i++) c += hz(i) * P[i];
  // tercios de octava para los bordes de banda (−20 dB del tercio más fuerte)
  const tercios = [];
  for (let f = 50; f < 16000; f *= Math.pow(2, 1 / 3)) {
    const e = banda(f / Math.pow(2, 1 / 6), f * Math.pow(2, 1 / 6));
    tercios.push({ f: Math.round(f), db: 10 * Math.log10(Math.max(e, 1e-30)) });
  }
  const top = Math.max(...tercios.map((t) => t.db));
  const dentro = tercios.filter((t) => t.db >= top - 20);
  let acum = 0;
  let rolloff = 0;
  for (let i = 1; i < n / 2; i++) {
    acum += P[i];
    if (acum >= 0.95 * total) { rolloff = hz(i); break; }
  }
  return {
    tramos: k,
    centroideHz: Math.round(c / total),
    rolloff95Hz: Math.round(rolloff),
    banda20dB: [dentro[0].f, dentro[dentro.length - 1].f],
    pctEnergia: { '<300': pct(0, 300), '300–3500': pct(300, 3500), '3500–8000': pct(3500, 8000), '>8000': pct(8000, SR / 2) },
    tercios: tercios.map((t) => ({ f: t.f, db: +(t.db - top).toFixed(1) })),
  };
}
// RMS K por ventanas de 50 ms relativo al RMS activo de la voz: cola tras la última palabra y fondo de las pausas
function nivelK(sig, t0, t1) {
  const a = S(t0);
  const b = S(t1);
  const tro = { L: sig.L.subarray(a, b), R: sig.R.subarray(a, b) };
  const v = L.rmsActivo(tro, 200); // rango enorme = media K de todas las ventanas de 20 ms del tramo (sin compuerta)
  return Number.isFinite(v) ? v : 0; // tramo en cero digital
}
function cola(sig, finHabla, ref) {
  const pasos = [];
  for (let t = finHabla; t < finHabla + 1.5; t += 0.05) {
    const v = nivelK(sig, t, t + 0.05);
    pasos.push({ t: +(t - finHabla).toFixed(2), db: +aDb(v / ref).toFixed(1) });
  }
  const a30 = pasos.find((p) => p.db <= -30);
  const a45 = pasos.find((p) => p.db <= -45);
  return { hasta30dB: a30 ? a30.t : '>1.5', hasta45dB: a45 ? a45.t : '>1.5', primeros: pasos.slice(0, 8) };
}
function fondoPausas(sig, pausas, desplaza, ref) {
  return pausas.map((p) => {
    const m = p.desde + desplaza + p.dura / 2;
    const v = nivelK(sig, m - 0.03, m + 0.03);
    return { desde: p.desde, dura: p.dura, fondoDb: +aDb(v / ref).toFixed(1) };
  });
}

// ---------------------------------------------------------------------------------------------------------------
function main() {
  const medidas = { generado: new Date().toISOString().slice(0, 16).replace('T', ' '), e2Rate: E2_RATE, e2RecortePausa: E2_RECORTE, crudos: {} };

  // 1) ritmo de todos los crudos
  const carpetas = { '': 'por línea', 'rate-m1': -1, 'rate-0': 0, 'rate-1': 1, 'rate-2': 2 };
  for (const [sub, nombre] of Object.entries(carpetas)) {
    const dir = path.join(CRUDA, sub);
    if (!fs.existsSync(dir)) continue;
    for (const l of CFG.lineas) {
      const f = path.join(dir, `${l.id}.wav`);
      if (!fs.existsSync(f)) continue;
      if (sub !== '' && l.id.startsWith('pa')) continue;
      const { x, sr } = L.leerWavMono(f);
      medidas.crudos[`${l.id}@${nombre === 'por línea' ? 'R' + l.rate : 'R' + nombre}`] = ritmo(x, sr, l.texto);
    }
  }

  // 2) prueba P5: E2 seco + campanita + PA-1 bocina
  const subE2 = { '-1': 'rate-m1', 0: 'rate-0', 1: 'rate-1', 2: 'rate-2' }[E2_RATE];
  const e2c = L.leerWavMono(path.join(CRUDA, subE2, 'e2.wav'));
  if (E2_RECORTE > 0) e2c.x = L.recortarPausa(e2c.x, e2c.sr, E2_RECORTE).x;
  const pac = L.leerWavMono(path.join(CRUDA, 'pa-1.wav'));
  const rE2 = ritmo(e2c.x, e2c.sr, linea('e2').texto);
  const rPA = ritmo(pac.x, pac.sr, linea('pa-1').texto);

  const e2 = expediente(L.remuestrear(e2c.x, e2c.sr, SR));
  L.escalar(e2, (L.VOZ_REF * db(2)) / L.rmsActivo(e2, 30)); // ~2 dB arriba de la megafonía (P5), ya procesada
  const pa = L.bocina(L.remuestrear(pac.x, pac.sr, SR));
  L.escalar(pa, L.VOZ_REF / L.rmsActivo(pa, 30)); // se normaliza la señal ya procesada
  const cam = L.bocina(L.campanita(false));
  L.escalar(cam, (L.VOZ_REF * db(L.NIVEL.campana)) / L.rmsActivo(cam, 20));

  // línea de tiempo de la prueba
  const t0E2 = 0.4; // empieza el habla de E2
  const finE2 = t0E2 + (rE2.fin - rE2.inicio);
  const tCam = finE2 + 1.5;
  const t0PA = tCam + 0.6; // habla de PA-1 (como en el guion: campanita 0.6 s antes)
  const finPA = t0PA + (rPA.fin - rPA.inicio);
  const dur = finPA + 2.0;
  const bus = L.estereo(S(dur));
  L.colocar(bus, e2, t0E2 - rE2.inicio);
  L.colocar(bus, cam, tCam);
  L.colocar(bus, pa, t0PA - rPA.inicio);

  // nivel de escucha: −16 LUFS o el que deje el pico real en −1.5 dBTP, lo que sea más bajo (sobre lo ya procesado)
  const lufs0 = L.lufsIntegrado(bus);
  const tp0 = L.picoReal(bus);
  const g = Math.min(-16 - lufs0, -1.5 - tp0);
  L.escalar(bus, db(g));
  L.escalar(e2, db(g));
  L.escalar(pa, db(g));
  L.escribirWav(path.join(DIR, 'prueba-p5.wav'), bus);
  L.escribirWav(path.join(DIR, 'prueba-p5-e2.wav'), e2);
  L.escribirWav(path.join(DIR, 'prueba-p5-pa1.wav'), pa);

  // 3) medidas de cada voz ya procesada (sola, sin la otra)
  const refE2 = L.rmsActivo(e2, 30);
  const refPA = L.rmsActivo(pa, 30);
  const hE2 = [rE2.inicio, rE2.fin]; // segundos: mismo origen en el crudo y en la señal procesada a 48 kHz
  const hPA = [rPA.inicio, rPA.fin];
  medidas.prueba = {
    archivo: 'prueba-p5.wav',
    duracion: +dur.toFixed(2),
    lineaDeTiempo: {
      e2: [+t0E2.toFixed(2), +finE2.toFixed(2)],
      campanita: +tCam.toFixed(2),
      pa1: [+t0PA.toFixed(2), +finPA.toFixed(2)],
    },
    lufs: +L.lufsIntegrado(bus).toFixed(2),
    picoRealDbtp: +L.picoReal(bus).toFixed(2),
    diferenciaNivelK_dB: +aDb(refE2 / refPA).toFixed(1),
    e2: {
      rate: E2_RATE,
      ritmo: rE2,
      espectro: espectro(e2, hE2),
      cola: cola(e2, hE2[1], refE2),
      pausas: fondoPausas(e2, rE2.pausas, 0, refE2),
    },
    pa1: {
      rate: 3,
      ritmo: rPA,
      espectro: espectro(pa, hPA),
      cola: cola(pa, hPA[1], refPA),
      pausas: fondoPausas(pa, rPA.pausas, 0, refPA),
    },
  };
  fs.writeFileSync(path.join(DIR, 'prueba-p5-medidas.json'), JSON.stringify(medidas, null, 2));

  // resumen en consola
  const m = medidas.prueba;
  const fila = (n, v) => console.log(n.padEnd(34), String(v.e2).padEnd(26), String(v.pa));
  console.log(`prueba-p5.wav  ${m.duracion} s  ${m.lufs} LUFS  ${m.picoRealDbtp} dBTP  (E2 Rate ${E2_RATE}, pausa del punto −${E2_RECORTE} s)`);
  console.log(''.padEnd(34), 'E2 expediente'.padEnd(26), 'PA-1 bocina');
  fila('banda a −20 dB (tercios, Hz)', { e2: m.e2.espectro.banda20dB.join('–'), pa: m.pa1.espectro.banda20dB.join('–') });
  fila('centroide (Hz)', { e2: m.e2.espectro.centroideHz, pa: m.pa1.espectro.centroideHz });
  fila('95 % de la energía bajo (Hz)', { e2: m.e2.espectro.rolloff95Hz, pa: m.pa1.espectro.rolloff95Hz });
  for (const b of ['<300', '300–3500', '3500–8000', '>8000']) fila(`energía ${b} Hz (%)`, { e2: m.e2.espectro.pctEnergia[b], pa: m.pa1.espectro.pctEnergia[b] });
  fila('cola: cae 30 dB en (s)', { e2: m.e2.cola.hasta30dB, pa: m.pa1.cola.hasta30dB });
  fila('cola: cae 45 dB en (s)', { e2: m.e2.cola.hasta45dB, pa: m.pa1.cola.hasta45dB });
  fila('fondo de las pausas (dB)', { e2: m.e2.pausas.map((p) => p.fondoDb).join(' / '), pa: m.pa1.pausas.map((p) => p.fondoDb).join(' / ') });
  fila('habla (s)', { e2: m.e2.ritmo.habla, pa: m.pa1.ritmo.habla });
  fila('pausas internas (s)', { e2: m.e2.ritmo.pausas.map((p) => p.dura).join(' + '), pa: m.pa1.ritmo.pausas.map((p) => p.dura).join(' + ') });
  fila('sílabas / s (con pausas)', { e2: m.e2.ritmo.silabasPorSeg, pa: m.pa1.ritmo.silabasPorSeg });
  fila('articulación (síl/s sin pausas)', { e2: m.e2.ritmo.articulacion, pa: m.pa1.ritmo.articulacion });
  console.log(`nivel K E2 − PA-1: ${m.diferenciaNivelK_dB} dB`);
  console.log('\nRitmo de los crudos (habla s · pausas s · síl/s · articulación):');
  for (const [k, r] of Object.entries(medidas.crudos)) {
    console.log(k.padEnd(10), String(r.habla).padEnd(6), r.pausas.map((p) => p.dura).join('+').padEnd(16), String(r.silabasPorSeg).padEnd(6), r.articulacion);
  }
}
main();
