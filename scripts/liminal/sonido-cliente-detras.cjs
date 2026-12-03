// Sonido de "Cliente detrás" (prueba, modo ahorro), 85.0 s (Nadia Ruiz, sonido). Todo en Node, sin dependencias.
//
// Genera en public/audio/liminal/cliente-detras/:
//   voz-cliente.json + voz-cruda/   N0–N30 con Sabina (herramientas/voz-windows/voz-windows-palabras.ps1, Rate 0/1/2, sin costo)
//   palabras.json                   tiempos por palabra del narrador, en segundos del video (mismo formato que
//                                   turno-siguiente-narrado)
//   mezcla.wav                      85.0 s, 48 kHz estéreo, PCM 16 bit, −14 LUFS, pico real ≤ −1 dBTP
//   mezcla-medidas.json             Rate por frase, choques, ceros, LUFS y pico (propio y ffmpeg)
//
// Reutiliza SIN MODIFICARLOS: sonido-turno-siguiente-narrado.cjs (se evalúa sin su `main();` para tener clac,
// rebobinado, habla, karaoke y, a través de él, la biblioteca de la de 55 s/90 s) y voz-windows-palabras.ps1 (que ya
// corrige el AudioPosition de SpeakProgress a 22 050 Hz: t = tSapi × 16000 / 22050). La biblioteca se vuelve a armar
// con DUR = 85.0 (zumbido, limitador) sin desafinado ni desgarro.
//
// Curva de luz: no hay curva de luz-y-render para esta cinta; va una provisional (CURVA abajo). Si Sofía hace una,
// hay que cambiarla aquí para que zumbido e imagen parpadeen juntos.
//
// Uso: npm run sonido:cliente-detras        (narrador Qwen; --chatterbox o --sabina para las voces
//      anteriores; --sin-ffmpeg para saltar la medición con ffmpeg; --voz para regenerar la de Sabina)
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const RAIZ = path.resolve(__dirname, '..', '..');
const DIR_AUDIO = path.join(RAIZ, 'public', 'audio', 'liminal', 'cliente-detras');
// Narrador: por defecto Qwen (herramientas/qwen3tts/narrar_cinta_qwen.py → voz-cruda-qwen/, con tiempos por palabra de
// Whisper); --chatterbox usa voz-cruda-chatterbox/ (tiempos estimados) y --sabina la voz de Windows.
const SABINA = process.argv.includes('--sabina');
const QWEN = !SABINA && !process.argv.includes('--chatterbox');
const CRUDA = path.join(DIR_AUDIO, SABINA ? 'voz-cruda' : QWEN ? 'voz-cruda-qwen' : 'voz-cruda-chatterbox');
const SIN_FFMPEG = process.argv.includes('--sin-ffmpeg');
const REHACER_VOZ = process.argv.includes('--voz');

// ---------------------------------------------------------------------------------------------------------------
// Biblioteca: la versión narrada sin su main() (que a su vez carga la de 90 s y la de 55 s), sin tocar los archivos
// ---------------------------------------------------------------------------------------------------------------
const FN = path.join(__dirname, 'sonido-turno-siguiente-narrado.cjs');
const fuenteN = fs.readFileSync(FN, 'utf8');
if (!/\nmain\(\);\s*$/.test(fuenteN)) throw new Error('sonido-turno-siguiente-narrado.cjs cambió: ya no termina en "main();"');
const NL = new Function('require', '__dirname', '__filename', 'process',
  `${fuenteN.replace(/\nmain\(\);\s*$/, '\n')}\nreturn { P, clac, rebobinado, habla, karaoke, REW };`,
)(require, __dirname, FN, process);
const P = NL.P;

const DUR = 85.0;
const PARAMS = { ...P.PARAMS, DUR, SILENCIO: [71.5, 73.5], FIN_PILA: 84.2, DESGARRO: [1e6, 1e6], DESAFINA_DESDE: 1e6, PILA_FRENO: [1e6, 1e6] };
const B = new Function(...Object.keys(PARAMS), `${P.codigo}
return { SR, FPS, N, S, db, aDb, azar, ruido, smooth, estereo, mono2, lineal, colocar, escalar, filtrar, lp, hp, bp, espacio,
  SALA, SALA_LEJOS, rmsActivo, rmsPico, normalizar, lufsIntegrado, picoReal, leerWavMono, escribirWav, remuestrear,
  capaZumbido, soplo, paso, ropa, golpeSeco, rafaga, limitar, contarNoCero, medirFfmpeg, expediente };`)(...Object.values(PARAMS));
const { SR, FPS, S, db, aDb, azar, ruido, estereo, mono2, colocar, escalar, filtrar, lp, hp, bp, espacio, SALA, normalizar, rmsActivo, lineal } = B;
const NV = B.N;
if (NV !== Math.round(DUR * SR)) throw new Error('la biblioteca no quedó en 85.0 s');
const VOZ_REF = P.VOZ_REF;

// ---------------------------------------------------------------------------------------------------------------
// Línea de tiempo (guion.md de canales/liminal/cintas/cliente-detras)
// ---------------------------------------------------------------------------------------------------------------
const REW_T = 3.0; // rebobinado 3.0–4.0 (la función de la narrada dura 1.0 s; clac a +0.88, cero desde +0.94)
const CAMPANITAS = [5.0, 73.5];
const SILENCIO = [71.5, 73.5]; // solo zumbido
const CLAC_FIN = 84.0;
const CERO_FIN = 84.2;
const CLICS_MONITOR = [29.5, 31.0, 32.5, 34.0, 35.5, 37.0, 45.5, 52.8, 64.0, 77.5];
const PUERTA_REFRI = { abre: 41.0, botella: 41.9, cierra: 42.7 };
const MONEDAS = 60.0;
const PASOS = [[5.7, 10.9, 0.56], [11.1, 16.7, 0.55], [37.3, 40.5, 0.54], [43.0, 45.0, 0.55], [69.2, 71.0, 0.6]];
// Respiración ajena: pegada al micrófono (0–3, 64–69) y lejana (53–59). [t, in/out, dur]
const RESP_CERCA = [[0.05, 'in', 1.05], [1.25, 'out', 1.6], [64.1, 'in', 1.2], [65.45, 'out', 1.6], [67.2, 'in', 1.1], [68.4, 'out', 0.6]];
const RESP_LEJOS = [[53.2, 'in', 1.0], [54.3, 'out', 1.3], [55.8, 'in', 1.0], [56.9, 'out', 1.3], [58.0, 'in', 0.85]];
// Curva de luz provisional (0–1 por cuadro): el zumbido baja 46–60 (guion: "el zumbido baja") y vuelve; 4 parpadeos.
const CURVA = {
  tabla: [[0, 1], [45.5, 1], [47.5, 0.6], [59.5, 0.6], [62.0, 1], [85, 1]],
  parpadeos: [{ t: 12.3, fin: 12.42, distancia: 18 }, { t: 39.2, fin: 39.3, distancia: 12 }, { t: 55.1, fin: 55.25, distancia: 8 }, { t: 72.4, fin: 72.5, distancia: 10 }],
};
const NIVEL = { // dB relativos a VOZ_REF (la voz de megafonía de la casa); el narrador va a +2
  narrador: 2, compresor: -15, pasos: -14, campanita: -5, puerta: -19, clicMonitor: -17, refri: -12, monedas: -11,
  respCerca: -11, respLejos: -24, clacFinal: -6,
};

// Narrador: inicio del guion; tope = 0.15 s antes de lo siguiente (rebobinado, silencio, clac o la frase que sigue).
const NARR = [
  ['N0', 0.3, 'No voltees. Todavía no.', 2.9],
  ['N1', 4.4, 'Son las tres cuarenta y uno.'],
  ['N2', 6.8, 'Solo vienes por agua.'],
  ['N3', 8.6, 'La tienda lleva tres días cerrada.'],
  ['N4', 11.2, 'Pero las luces siguen prendidas.'],
  ['N5', 13.8, 'Y no hay nadie en la caja.'],
  ['N6', 15.8, 'Lo grabas. Para que te crean.'],
  ['N7', 18.0, 'Uno. Si no hay cajero, deje el dinero exacto.'],
  ['N8', 21.6, 'Dos. No use el baño.'],
  ['N9', 23.8, 'Tres. Si en el monitor aparece alguien detrás de usted,'],
  ['N10', 27.4, 'no voltee. Pague y salga.'],
  ['N11', 30.0, 'El monitor cambia de cámara.'],
  ['N12', 32.4, 'En todas estás tú.'],
  ['N13', 34.2, 'Solo.'],
  ['N14', 38.0, 'Vas por el agua.'],
  ['N15', 41.5, 'Tomas la botella. Está helada.'],
  ['N16', 46.0, 'Cámara dos.'],
  ['N17', 47.8, 'Al fondo del pasillo hay alguien.'],
  ['N18', 50.6, 'Con tus ojos, no hay nadie.'],
  ['N19', 53.0, 'Cámara tres. Más cerca.'],
  ['N20', 55.5, 'La puerta del refri se empaña.'],
  ['N21', 57.8, 'Como si alguien respirara.'],
  ['N22', 60.0, 'Dinero exacto. Doce pesos.'],
  ['N23', 62.3, 'Te tiemblan las manos.', 64.0],
  ['N24', 66.8, 'No voltees.'],
  ['N25', 70.0, 'La puerta no se abre.', 71.4],
  ['N26', 74.2, 'Se abre.'],
  ['N27', 75.2, 'Pero tú no te moviste.'],
  ['N28', 78.0, 'En la cámara uno, alguien sale.'],
  ['N29', 80.4, 'Trae tu chamarra.'],
  ['N30', 82.0, 'Y tú sigues adentro.', 83.9],
].map(([guion, inicio, texto, tope], k, arr) => ({
  id: guion.toLowerCase(), guion, inicio, texto, karaoke: [texto],
  termina: tope ?? +(arr[k + 1][1] - 0.15).toFixed(2),
}));
for (const l of NARR) l.hueco = +(l.termina - l.inicio).toFixed(3);
const GRUPOS = [['n7', 'n8', 'n9', 'n10']]; // la hoja de reglas se lee a un solo Rate
const PROHIBIDO = [
  { que: 'rebobinado', a: REW_T, b: REW_T + 1 },
  ...CAMPANITAS.map((t) => ({ que: `campanita ${t}`, a: t, b: t + 0.6 })),
  { que: 'silencio 71.5–73.5', a: SILENCIO[0], b: SILENCIO[1] },
  { que: 'clac final', a: CLAC_FIN, b: DUR },
];

// ---------------------------------------------------------------------------------------------------------------
// Voz cruda (Sabina, sin costo)
// ---------------------------------------------------------------------------------------------------------------
const leerJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
function asegurarVoz() {
  fs.mkdirSync(DIR_AUDIO, { recursive: true });
  if (!SABINA) {
    const fMed = path.join(CRUDA, 'medidas.json');
    if (!fs.existsSync(fMed)) throw new Error(`falta ${path.relative(RAIZ, fMed)}: corre ${QWEN ? 'herramientas/qwen3tts/narrar_cinta_qwen.py' : 'herramientas/chatterbox/narrar_cinta.py'} (o usa --sabina)`);
    const m = leerJson(fMed);
    const faltan = NARR.filter((l) => ![0, 1, 2].every((r) => m.medidas.some((x) => x.id === l.id && x.rate === r && x.texto === l.texto)));
    if (faltan.length) throw new Error(`${path.basename(CRUDA)} no tiene (o tiene con otro texto): ${faltan.map((l) => l.guion).join(', ')}`);
    return m;
  }
  const cfg = { voz: 'Microsoft Sabina Desktop', rates: [0, 1, 2], lineas: NARR.map((l) => ({ id: l.id, texto: l.texto, hueco: l.hueco })) };
  const fCfg = path.join(DIR_AUDIO, 'voz-cliente.json');
  const fMed = path.join(CRUDA, 'medidas.json');
  let igual = false;
  if (fs.existsSync(fMed) && !REHACER_VOZ) {
    const m = leerJson(fMed);
    igual = NARR.every((l) => [0, 1, 2].every((r) => m.medidas.some((x) => x.id === l.id && x.rate === r && x.texto === l.texto)));
  }
  if (igual) return leerJson(fMed);
  fs.writeFileSync(fCfg, JSON.stringify(cfg, null, 2));
  console.log('Generando voz con Sabina (voz-windows-palabras.ps1)…');
  const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(RAIZ, 'herramientas', 'voz-windows', 'voz-windows-palabras.ps1'), '-Lineas', fCfg, '-Salida', CRUDA], { encoding: 'utf8', cwd: RAIZ });
  if (r.status !== 0) throw new Error(`voz-windows-palabras.ps1 falló:\n${r.stdout}\n${r.stderr}`);
  return leerJson(fMed);
}

// Toma de una frase: crudo, habla y palabras (fin = último tramo de 5 ms sobre −40 dBFS antes de la siguiente),
// igual que toma() de la versión narrada (sin recorte de pausa).
function toma(MED, id, rate) {
  const m = MED.medidas.find((x) => x.id === id && x.rate === rate);
  if (!m) throw new Error(`voz-cruda/medidas.json: falta ${id} en Rate ${rate}`);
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
  return { id, rate, src: x, sr, inicio: h.inicio, fin: h.fin, voz: h.fin - h.inicio, corte: null, palabras };
}
function elegirRates(MED) {
  const grupoDe = (id) => GRUPOS.find((g) => g.includes(id)) || [id];
  const hechos = new Map();
  for (const l of NARR) {
    if (hechos.has(l.id)) continue;
    const g = grupoDe(l.id).map((id) => NARR.find((x) => x.id === id));
    const tomas = [0, 1, 2].map((r) => g.map((x) => toma(MED, x.id, r)));
    let k = tomas.findIndex((ts) => ts.every((t, j) => t.voz <= g[j].hueco));
    const cabe = k >= 0;
    if (!cabe) k = 2;
    g.forEach((x, j) => hechos.set(x.id, { linea: x, toma: tomas[k][j], cabe: tomas[k][j].voz <= x.hueco, motivo: `Rate ${k}${g.length > 1 ? ' (toda la hoja)' : ''}${cabe ? '' : ' — NO CABE'}` }));
  }
  return NARR.map((l) => hechos.get(l.id));
}
function capaNarrador(elegidas) {
  const capa = estereo(NV);
  const frases = [];
  for (const h of elegidas) {
    const t = h.toma;
    const sig = B.expediente(B.remuestrear(t.src, t.sr, SR)); // la cadena seca del narrador de turno-siguiente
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
// Lugar: zumbido (curva provisional), compresor de refrigeradores
// ---------------------------------------------------------------------------------------------------------------
function curvaProvisional() {
  const nC = Math.ceil(DUR * FPS);
  const valores = Array.from({ length: nC }, (_, k) => lineal(CURVA.tabla, k / FPS));
  return { valores, parpadeos: CURVA.parpadeos, apagones: [], lref: 1, escala: 1, origen: 'provisional (sonido, sin curva de luz-y-render)' };
}
// Afuera (4.0–5.0) la tienda se oye por el vidrio: −12 dB, y entra al abrirse la puerta (5.0–6.0).
const afuera = (t) => (t < 4.0 ? 1 : t < 5.0 ? db(-12) : t < 6.0 ? db(-12 * (1 - B.smooth(t - 5.0))) : 1);
function capaCompresor() {
  const r = azar(310);
  const x = new Float32Array(NV);
  const traqueteo = ruido(NV, r);
  bp(traqueteo, 320, 1.2);
  const aire = ruido(NV, r);
  lp(aire, 900, 0.7);
  let ph = 0;
  for (let i = 0; i < NV; i++) {
    const t = i / SR;
    const f = 58.5 + 0.4 * Math.sin(2 * Math.PI * 0.07 * t);
    ph += (2 * Math.PI * f) / SR;
    const zumba = Math.sin(ph) + 0.6 * Math.sin(2 * ph + 0.4) + 0.35 * Math.sin(3 * ph + 1.3) + 0.15 * Math.sin(5 * ph);
    const vibra = 1 + 0.5 * Math.sin(2 * Math.PI * 7.3 * t) * Math.sin(2 * Math.PI * 0.11 * t);
    x[i] = 0.5 * zumba + 0.9 * traqueteo[i] * vibra + 0.6 * aire[i];
  }
  hp(x, 40, 0.7);
  const sig = espacio(x.subarray(0, NV), { seco: 0.7, humedo: 0, pan: 0.15 });
  normalizar(sig, NIVEL.compresor, 'activo', 20);
  // distancia a los refris (fondo de la tienda) y puerta abierta 41.0–42.7
  const dist = [[0, -2], [11, -2], [17, 0], [37, 0], [39.5, 5], [41.0, 5], [41.1, 8], [42.7, 8], [42.8, 5], [44.5, 2], [46, 0], [69, 0], [71.0, -3]];
  for (let i = 0; i < NV; i++) {
    const t = i / SR;
    let g = db(lineal(dist, t)) * afuera(t);
    if (t >= SILENCIO[0] - 0.5 && t < SILENCIO[0]) g *= 0.5 + 0.5 * Math.cos((Math.PI * (t - (SILENCIO[0] - 0.5))) / 0.5); // se apaga
    else if (t >= SILENCIO[0] && t < SILENCIO[1]) g = 0;
    else if (t >= SILENCIO[1] && t < SILENCIO[1] + 1.2) g *= B.smooth((t - SILENCIO[1]) / 1.2); // y vuelve a arrancar
    sig.L[i] *= g; sig.R[i] *= g;
  }
  return sig;
}

// ---------------------------------------------------------------------------------------------------------------
// Foley
// ---------------------------------------------------------------------------------------------------------------
function campanitaPuerta() {
  // sensor de puerta: dos tonos de timbre (sol5 → mi♭5), original del estudio, distinta de la de megafonía
  const n = S(1.4);
  const x = new Float32Array(n);
  for (const [f, t0, amp, tau] of [[783.99, 0, 1, 0.32], [622.25, 0.3, 0.9, 0.22]]) {
    for (const [m, a, k] of [[1, 1, 1], [2.0, 0.18, 0.5], [3.01, 0.22, 0.35], [4.2, 0.06, 0.2]]) {
      const w = (2 * Math.PI * f * m) / SR;
      for (let i = 0; S(t0) + i < n; i++) { const t = i / SR; x[S(t0) + i] += amp * a * Math.min(1, t / 0.003) * Math.exp(-t / (tau * k)) * Math.sin(w * i); }
    }
  }
  hp(x, 300, 0.7); lp(x, 5000, 0.7); // bocinita barata del sensor
  return espacio(x, { seco: 1, humedo: 0.25, sala: SALA, pan: -0.2 });
}
function motorPuerta(r) {
  const n = S(1.6);
  const x = ruido(n, r);
  bp(x, 480, 0.9);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (92 + 18 * Math.min(1, t / 0.3))) / SR;
    const env = Math.min(1, t / 0.15) * (t > 1.2 ? Math.max(0, 1 - (t - 1.2) / 0.35) : 1);
    x[i] = env * (0.5 * x[i] + 0.4 * Math.sin(ph) + 0.2 * Math.sin(3 * ph));
  }
  return espacio(x, { seco: 1, humedo: 0.15, pan: -0.15 });
}
function clicMonitor(r) {
  const y = new Float32Array(S(0.2));
  B.rafaga(y, 0, r, { tau: 0.0015, amp: 1, bp: 2800, q: 0.9 });
  B.golpeSeco(y, 0, { f0: 650, f1: 420, tau: 0.006, amp: 0.45 });
  const st = ruido(S(0.13), r); // estática del cambio de canal
  hp(st, 1500, 0.7); lp(st, 6500, 0.7);
  for (let i = 0; i < st.length; i++) y[S(0.004) + i] += 0.22 * Math.exp(-i / S(0.035)) * st[i];
  return espacio(y, { seco: 1, humedo: 0.08, pan: 0.2 });
}
function puertaRefri(r) {
  const n = S(2.4);
  const y = new Float32Array(n);
  const { abre, botella, cierra } = PUERTA_REFRI;
  // sello que se despega + vidrio que vibra
  B.rafaga(y, 0, r, { tau: 0.03, amp: 0.8, lp: 600 });
  B.golpeSeco(y, 0, { f0: 90, f1: 60, tau: 0.04, amp: 0.5 });
  for (const d of [0.02, 0.05, 0.09, 0.13]) B.rafaga(y, d, r, { tau: 0.004, amp: 0.25, bp: 3600, q: 1.2 });
  // botella de plástico contra la parrilla
  const tb = botella - abre;
  B.golpeSeco(y, tb, { f0: 1900, f1: 1600, tau: 0.008, amp: 0.25 });
  B.rafaga(y, tb, r, { tau: 0.012, amp: 0.3, bp: 1200, q: 0.8 });
  // cierre: golpe sordo con el imán del sello y el vidrio
  const tc = cierra - abre;
  B.golpeSeco(y, tc, { f0: 85, f1: 55, tau: 0.05, amp: 1 });
  B.rafaga(y, tc, r, { tau: 0.02, amp: 0.6, lp: 450 });
  for (const d of [0.01, 0.04, 0.08]) B.rafaga(y, tc + d, r, { tau: 0.003, amp: 0.2, bp: 4000, q: 1.2 });
  return espacio(y, { seco: 1, humedo: 0.2, pan: 0.1 });
}
function moneda(y, t0, r, amp) {
  const fs0 = [2150, 5050, 7350].map((f) => f * (0.95 + 0.1 * r()));
  const taus = [0.14, 0.07, 0.045];
  const s0 = S(t0);
  for (let k = 0; k < 3; k++) {
    const w = (2 * Math.PI * fs0[k]) / SR;
    for (let i = 0; s0 + i < y.length && i < S(taus[k] * 6); i++) y[s0 + i] += amp * (k ? 0.5 : 1) * Math.exp(-i / SR / taus[k]) * Math.sin(w * i + k);
  }
  B.rafaga(y, t0, r, { tau: 0.002, amp: amp * 0.8, bp: 6000, q: 0.8 });
}
function monedas(r) {
  const y = new Float32Array(S(2.2));
  for (const [t, a] of [[0, 1], [0.24, 0.9], [0.43, 0.95], [0.78, 0.85]]) {
    moneda(y, t, r, a);
    let d = 0.035 + 0.03 * r();
    for (let b = 1; b <= 3; b++) { moneda(y, t + d, r, a * Math.pow(0.4, b)); d += 0.03 / b; }
  }
  // la última se queda girando sobre el mostrador
  let t = 0.95, iv = 0.085, a = 0.35;
  while (iv > 0.009 && t < 1.9) { B.rafaga(y, t, r, { tau: 0.003, amp: a, bp: 4800, q: 1 }); moneda(y, t, r, a * 0.25); t += iv; iv *= 0.86; a *= 0.97; }
  B.golpeSeco(y, t, { f0: 2300, f1: 2100, tau: 0.01, amp: 0.3 });
  lp(y, 9000, 0.7);
  return espacio(y, { seco: 1, humedo: 0.12, pan: 0.05 });
}
function respiracion(r, plan, { cerca }) {
  const capa = estereo(NV);
  for (const [t, tipo, dur] of plan) {
    const x = B.soplo(r, { tipo, dur, modo: 'boca', temblor: cerca ? 0.15 : 0.05 });
    let sig;
    if (cerca) {
      filtrar(x, 'peak', 180, 0.8, 5); // pegada a la cápsula: efecto de proximidad
      lp(x, 2600, 0.7);
      sig = mono2(x);
      normalizar(sig, NIVEL.respCerca + (tipo === 'in' ? 0 : -1), 'activo', 20);
    } else {
      lp(x, 1200, 0.7);
      sig = espacio(x, { seco: 0.35, humedo: 0.8, sala: B.SALA_LEJOS, pan: 0.35 });
      normalizar(sig, NIVEL.respLejos, 'activo', 20);
    }
    colocar(capa, sig, t);
  }
  return capa;
}

// ---------------------------------------------------------------------------------------------------------------
// Principal
// ---------------------------------------------------------------------------------------------------------------
function cero(bus, a, b) { for (let i = Math.max(0, S(a)); i < Math.min(bus.L.length, S(b)); i++) { bus.L[i] = 0; bus.R[i] = 0; } }
function sumar(dst, src, g = 1) { for (let i = 0; i < NV; i++) { dst.L[i] += src.L[i] * g; dst.R[i] += src.R[i] * g; } }
// Ganancia por tramos con fundidos: g(t) = 0 en cada [a, b] con rampas de `f` s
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

function main() {
  const t0 = Date.now();
  const MED = asegurarVoz();

  // Narrador
  const elegidas = elegirRates(MED);
  const narr = capaNarrador(elegidas);
  const choques = [];
  for (const f of narr.frases) {
    const h = f.h;
    for (const p of PROHIBIDO) if (f.compuerta[0] < p.b && f.compuerta[1] > p.a) choques.push(`${h.linea.guion} (${f.compuerta[0].toFixed(2)}–${f.compuerta[1].toFixed(2)}) pisa ${p.que}`);
    console.log(`${h.linea.guion.padEnd(4)} ${h.cabe ? '   ' : '!! '}${f.inicioHabla.toFixed(2)}–${f.finHabla.toFixed(3)} (≤ ${h.linea.termina}, sobra ${(h.linea.termina - f.finHabla).toFixed(3)}) ${h.motivo}`);
  }
  if (choques.length) console.warn('Choques del narrador:\n  ' + choques.join('\n  '));

  // Lugar
  const curva = curvaProvisional();
  const zumbido = B.capaZumbido(curva).capa;
  for (let i = 0; i < NV; i++) { const g = afuera(i / SR); zumbido.L[i] *= g; zumbido.R[i] *= g; }
  const compresor = capaCompresor();

  // Foley
  const r = azar(1998);
  const foley = estereo(NV);
  const pasos = [];
  for (const [a, b, paso] of PASOS) for (let t = a; t <= b + 1e-6; t += paso * (0.96 + 0.08 * r())) pasos.push(t);
  for (const t of pasos) {
    const p = B.paso(r, { rechinido: 0.4 }); // tenis en loseta: a veces rechina
    const sig = espacio(p, { seco: 1, humedo: 0.12, pan: (r() - 0.5) * 0.1 });
    normalizar(sig, NIVEL.pasos + (r() - 0.5) * 2, 'pico');
    colocar(foley, sig, t);
  }
  { const s = B.ropa(r, 0.5, 70); const sig = mono2(s); normalizar(sig, -22, 'activo', 20); colocar(foley, sig, 49.4); } // volteas rápido
  for (const t of CAMPANITAS) {
    const c = campanitaPuerta(); normalizar(c, NIVEL.campanita, 'pico'); colocar(foley, c, t);
    const m = motorPuerta(r); normalizar(m, NIVEL.puerta, 'activo', 20); colocar(foley, m, t + 0.05);
  }
  for (const t of CLICS_MONITOR) { const c = clicMonitor(r); normalizar(c, NIVEL.clicMonitor, 'pico'); colocar(foley, c, t); }
  { const p = puertaRefri(r); normalizar(p, NIVEL.refri, 'pico'); colocar(foley, p, PUERTA_REFRI.abre); }
  { const m = monedas(r); normalizar(m, NIVEL.monedas, 'pico'); colocar(foley, m, MONEDAS); }
  const respCerca = respiracion(azar(64), RESP_CERCA, { cerca: true });
  const respLejos = respiracion(azar(53), RESP_LEJOS, { cerca: false });

  // Bus del lugar: lo que oye la videocámara
  const lugar = estereo(NV);
  sumar(lugar, zumbido); sumar(lugar, compresor); sumar(lugar, foley); sumar(lugar, respCerca); sumar(lugar, respLejos);
  // silencio 71.5–73.5: solo zumbido (la campanita de 73.5 entra justo al final)
  const resto = estereo(NV);
  sumar(resto, foley); sumar(resto, respCerca); sumar(resto, respLejos);
  for (let i = S(SILENCIO[0]); i < S(SILENCIO[1]); i++) { lugar.L[i] -= resto.L[i]; lugar.R[i] -= resto.R[i]; }
  // adelanto: el zumbido entra en 0.15 s (bucle sin chasquido); rebobinado 3.0–4.0 y desde el clac final: sin lugar
  for (let i = 0; i < S(0.15); i++) { const g = 0.5 - 0.5 * Math.cos((Math.PI * i) / S(0.15)); lugar.L[i] *= g; lugar.R[i] *= g; }
  silenciar(lugar, [[REW_T, REW_T + 1.0], [CLAC_FIN + 0.012, DUR + 1]], 0.006);
  for (let i = S(REW_T + 1.0); i < S(REW_T + 1.15); i++) { const g = 0.5 - 0.5 * Math.cos((Math.PI * (i - S(REW_T + 1.0))) / S(0.15)); lugar.L[i] *= g; lugar.R[i] *= g; }

  // Cámara: rebobinado y clac final (funciones de la versión narrada)
  const camara = estereo(NV);
  colocar(camara, NL.rebobinado(), REW_T);
  {
    const rc = azar(8400);
    const x = NL.clac(rc, { grave: 95, cuerpo: 0.9, brillo: 2200, rebote: 0.016 });
    hp(x, 150, 0.7); lp(x, 7000, 0.7);
    const sig = mono2(x);
    normalizar(sig, NIVEL.clacFinal, 'pico');
    colocar(camara, sig, CLAC_FIN);
  }

  const mix = estereo(NV);
  sumar(mix, lugar); sumar(mix, camara); sumar(mix, narr.capa);
  const ceroRew = [REW_T + (NL.REW.cero[0] - NL.REW.desde), REW_T + 1.0]; // 3.94–4.0
  const fadeFin = S(0.004);
  for (let i = S(CERO_FIN) - fadeFin; i < S(CERO_FIN); i++) { const g = 0.5 + 0.5 * Math.cos((Math.PI * (i - (S(CERO_FIN) - fadeFin))) / fadeFin); mix.L[i] *= g; mix.R[i] *= g; }
  const huecos = [ceroRew, [CERO_FIN, DUR]];
  for (const [a, b] of huecos) cero(mix, a, b);

  // Master: ganancia fija + limitador de pico real; medición propia y de ffmpeg
  let ganancia = P.LUFS_OBJETIVO - B.lufsIntegrado(mix);
  const salida = path.join(DIR_AUDIO, 'mezcla.wav');
  let lim, propio, tpPropio, ff = null;
  for (let pasada = 0; pasada < 5; pasada++) {
    const m = { L: Float32Array.from(mix.L), R: Float32Array.from(mix.R) };
    escalar(m, db(ganancia));
    lim = B.limitar(m, P.TECHO_DBTP);
    for (const [a, b] of huecos) cero(m, a, b);
    propio = B.lufsIntegrado(m);
    tpPropio = B.picoReal(m);
    B.escribirWav(salida, m);
    ff = SIN_FFMPEG ? null : B.medirFfmpeg(salida);
    const leido = ff ? ff.lufs : propio;
    console.log(`Pasada ${pasada + 1}: ganancia ${ganancia.toFixed(2)} dB, limitador hasta ${lim.maxDb.toFixed(1)} dB, propio ${propio.toFixed(2)} LUFS / ${tpPropio.toFixed(2)} dBTP${ff ? `, ffmpeg ${ff.lufs.toFixed(2)} LUFS / ${ff.dbtp.toFixed(2)} dBTP` : ''}`);
    if (Math.abs(leido - P.LUFS_OBJETIVO) <= 0.05 && (!ff || ff.dbtp <= -1.0)) break;
    ganancia += P.LUFS_OBJETIVO - leido;
  }

  // palabras.json
  const r3 = (x) => +x.toFixed(3);
  const palabras = {
    cinta: 'cliente-detras (prueba, 85.0 s)',
    generado: new Date().toISOString(),
    tiempo: 'segundos del video (85.0 s = 2550 cuadros a 30 fps)',
    nota: 'inicio = evento SpeakProgress de System.Speech (AudioPosition corregido a 22050 Hz: × 16000/22050), colocado donde el guion pone el "Inicio" de la frase (primer sample sobre −40 dBFS). fin = último tramo de 5 ms sobre −40 dBFS antes de la palabra siguiente. texto = como va en el karaoke (un renglón por frase); dice = lo que dice la voz. cuadro = floor(t × 30).',
    voz: SABINA
      ? 'Microsoft Sabina Desktop (corte de prueba; la versión publicada lleva voz humana y hay que volver a medir)'
      : `${MED.voz} — ${MED.nota} (corte de prueba; la nota de SpeakProgress es solo de Sabina)`,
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
    limitador: { maxDb: r3(lim.maxDb), porcentajeMasDe3dB: r3(lim.masDe3), techoDbtp: P.TECHO_DBTP }, gananciaMaster: r3(ganancia),
    ceros, curvaLuz: curva.origen, choques,
    narrador: narr.frases.map((f) => ({ id: f.h.linea.guion, rate: f.h.toma.rate, cabe: f.h.cabe, inicioHabla: r3(f.inicioHabla), finHabla: r3(f.finHabla), tope: f.h.linea.termina, sobra: r3(f.h.linea.termina - f.finHabla), compuerta: f.compuerta.map(r3) })),
  }, null, 2));
  console.log(`Ceros: ${ceros.map((c) => `${c.desde}–${c.hasta} (${c.noCero} no cero)`).join(' · ')}`);
  console.log(`Listo en ${((Date.now() - t0) / 1000).toFixed(1)} s → ${path.relative(RAIZ, salida)} (${(ceros[0].totalArchivo / SR).toFixed(3)} s)`);
}

main();
