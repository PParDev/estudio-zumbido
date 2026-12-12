// Sonido de "unas" (canal dudas, prueba de morbo nivel 3): voz plancton (Qwen, velocidad natural), sonidos de Tilo
// T1-T11, efectos, música propia (La menor, 4/4 lento, 60 negras por minuto: armonio con bajo que desciende en
// cromático y motivo con tritono La-Do-Re#-Mi; tic-tac de reloj), mezcla a -14 LUFS / -1 dBTP, palabras.json y
// hitos.json.
// Uso: node scripts/dudas/sonido-unas.cjs   (antes: voz con narrar_cinta_qwen.py -> public/audio/dudas/unas/voz-cruda)
'use strict';
const fs = require('fs');
const path = require('path');
const { crearSonido } = require('./base-sonido.cjs');
const { armar } = require('./efectos-morbo.cjs');

const DIR = path.resolve(__dirname, '..', '..', 'public', 'audio', 'dudas', 'unas');
const FRASES = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'unas-frases.json'), 'utf8').replace(/^﻿/, ''));
const MED = JSON.parse(fs.readFileSync(path.join(DIR, 'voz-cruda', 'medidas.json'), 'utf8').replace(/^﻿/, ''));
const total = (id) => MED.medidas.find((m) => m.id === id.toLowerCase() && m.rate === 0).total;

// ── Inicios: los del guion, empujados si la voz no cabe. Congelado tras N4 (trampilla y bajada); un segundo de
//    silencio total tras N11; el remate cuelga del final de N16. ───────────────────────────────────────────────────
const GUION = [0.4, 2.4, 5.4, 11.7, 20.0, 25.3, 33.8, 38.8, 45.2, 50.8, 56.0, 61.8, 67.5, 74.3, 78.0, 83.0];
const inicios = [];
let fin = 0, CONG = 0, FINN11 = 0;
GUION.forEach((g, i) => {
  let t = Math.max(g, fin + 0.35);
  if (i === 4) { CONG = Math.max(16.0, fin + 0.5); t = Math.max(g, CONG + 3.6); }
  if (i === 11) t = Math.max(g, FINN11 + 1.0);
  inicios.push(+t.toFixed(3));
  fin = t + total(FRASES[i][0]);
  if (i === 10) FINN11 = fin;
});
const DESC = inicios[15] - 0.7;
const R0 = fin + 0.4;
const DUR = Math.round((R0 + 8.8) * 30) / 30;
const s = crearSonido({ video: 'unas', dur: DUR, narr: FRASES.map(([id, tx], i) => [id, inicios[i], tx, DUR]), semilla: 8303 });
const { ef, estereo, NV, SR, TAU } = s;
const B = s.B;
const N = s.narrador();
const m = s.mesa(N);
const pwx = m.pw;
const ST = m.s, EN = m.e;
const pw = (i, re, k = 0) => { try { return pwx(i, re, k); } catch (e) { console.log('aviso: palabra no hallada', re, 'frase', i + 1); return ST[i]; } };
const E = armar(s, m);

const hitos = [];
const hito = (id, t, que) => hitos.push({ id, t: +t.toFixed(3), que });
const X = (id, y, t, rel, pan = 0) => { m.pon(y, t, rel, pan); hito(id, t, id); };

// ── Momentos tomados de la voz ─────────────────────────────────────────────────────────────────────────────────────
const APAGA = ST[10] - 0.3; // el interruptor baja justo antes de N11
const T = {
  s1: pw(6, /^centimetro$/),
  s2: pw(7, /^tres$/),
  s3: pw(8, /^seis$/),
  s4: pw(11, /^no$/),
  boing: EN[12] - 0.3,
};

// ── Sonidos de Tilo (voz fija de la base; sin palabras) ──────────────────────────────────────────────────────────────
const inhala = () => { const n = s.S(0.7), z = s.ruido(n, m.r); s.bp(z, 1500, 0.6); for (let i = 0; i < n; i++) z[i] *= Math.sin(Math.PI * i / n) ** 1.5; return z; };
const silbido = () => { const n = s.S(0.5), y = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, u = t / 0.5; ph += (TAU * (1900 + 900 * Math.sin(Math.PI * u))) / SR; y[i] = Math.sin(Math.PI * u) ** 0.8 * Math.sin(ph); } return y; };
const TI = {
  T1: () => s.vozTilo(0.55, [[0, 0.85, 'm', 0], [0.06, 0.88, 'm', 0.7], [0.28, 0.88, 'm', 0.65], [0.4, 0.98, 'm', 0.6], [0.55, 1.2, 'o', 0]]), // "¿mm?" bajito
  T2: () => s.vozTilo(0.35, [[0, 1.1, 'o', 0], [0.04, 1.1, 'o', 0.7], [0.16, 0.8, 'u', 0.6], [0.35, 0.7, 'u', 0]]), // tragar saliva
  T3: () => s.vozTilo(0.6, [[0, 0.95, 'o', 0], [0.05, 1.0, 'o', 0.8], [0.35, 1.45, 'o', 0.8], [0.6, 1.5, 'o', 0]]), // "¿oh?"
  T5: () => s.vozTilo(0.35, [[0, 1.0, 'u', 0], [0.05, 1.05, 'u', 0.7], [0.2, 0.9, 'u', 0.5], [0.35, 0.85, 'u', 0]]), // "uh"
  T6: silbido,
  T7: () => s.TILO_SONIDOS.T1(), // "¡ah!"
  T8: () => s.TILO_SONIDOS.T4(), // risita
  T9: inhala, // respiración contenida
  T10: () => s.vozTilo(0.6, [[0, 0.9, 'a', 0], ...[0.06, 0.2, 0.34].map((t, k) => [t, 1.0 - 0.05 * k, 'a', 0.85 - 0.1 * k]), [0.6, 0.85, 'a', 0]]), // risa corta
  T11: () => E.risa(1.0, 0.72), // "jijiji" grave y teatral
};
const tilo = (id, t, rel = 8, pan = 0.1) => { m.pon(TI[id](), t, rel, pan); hito('Tilo ' + id, t, 'sonido de Tilo ' + id); };

// ── Escena por escena ────────────────────────────────────────────────────────────────────────────────────────────────
// ambiente: lluvia en el techo y tic-tac; se cortan de golpe en el congelado (reloj incluido) y vuelven en el descongelado
m.fondo(E.lluviaTecho(CONG), 0, 33, [[0, 0], [1, 1], [CONG - 0.01, 1], [CONG, 0]]);
m.fondo(E.lluviaTecho(DUR - DESC), DESC + 0.3, 33, [[0, 0], [1, 1], [DUR - DESC, 1]]);
for (let t = 0.7, k = 0; t < CONG - 0.2; t += 1, k++) m.pon(E.tictac(k % 2), t, 30, -0.4);
for (let t = DESC + 0.7, k = 0; t < R0 + 8.2; t += 1, k++) m.pon(E.tictac(k % 2), t, 30, -0.4);
// 1–4: trueno lejano sin golpe, pregunta, relámpago mudo y trueno 2 s después, tablas, mecedora
m.pon(E.trueno(2.6), 1.0, 31, -0.3);
X('pregunta', ef.sello(m.r, 0.5), 3.0, 14); X('boing-?', ef.boing(240, 560, 0.4, 0.2), 3.5, 13); tilo('T1', 4.0);
tilo('T2', pw(2, /^igual$/) - 1.0, 9);
m.pon(E.trueno(3.0), ST[2] + 2.8, 29, 0.3);
m.pon(E.rechinidoTablas(0.9), ST[3] + 0.1, 28, 0.1); m.pon(E.crujidoHamaca(0.7), pw(3, /^jura$/), 29, 0.4);
// 5: bisagra, congelado (se calla también el reloj), pasos con eco en la escalera
X('bisagra', E.bisagra(0.9), CONG - 0.6, 20, 0.1);
X('congelado', ef.congelado(m.r), CONG, 11); hito('silencio-de-golpe', CONG, 'se corta la musica, el reloj y la lluvia');
m.fondo(ef.zumbidoCongelado(R0 - CONG, m.r), CONG + 0.3, 28, [[0, 0], [0.4, 1], [DESC - CONG - 0.1, 1], [DESC - CONG + 0.3, 0.0], [R0 - CONG, 0]]);
tilo('T3', CONG + 0.5, 9);
X('pasos-eco', E.pasosEco(6, 0.34), CONG + 1.5, 21, 0.1);
// 6–7: maquinaria suave y rítmica de gis, que dura hasta que se apaga
const dMaq = APAGA - ST[4];
m.fondo(E.maquinaria(dMaq, 96), ST[4], 26, [[0, 0], [1.2, 1], [dMaq - 0.05, 1], [dMaq, 0]]);
m.pon(E.toc(240), pw(5, /^endurecen$/) + 0.5, 22, 0.1);
tilo('T5', pw(5, /^pelo$/) + 0.4, 9);
// 8: marca de la regla
X('S1', ef.sello(m.r, 1), T.s1, 8); m.pon(ef.tin(2200, 0.14), T.s1 + 0.4, 24, 0.2);
// 9: la banda más lenta y grave (por debajo)
m.pon(E.crujidoLargo(0.8), ST[7] + 0.5, 29, -0.2);
X('S2', ef.sello(m.r, 1), T.s2, 8);
// 10: seis hojas que caen (seis "tin" lentos)
for (let k = 0; k < 6; k++) m.pon(ef.tin(1500 + 140 * k, 0.2), pw(8, /^seis$/) - 0.3 + 0.62 * k, 23, -0.2 + 0.08 * k);
X('S3', ef.sello(m.r, 1), T.s3, 8); tilo('T6', EN[8] + 0.6, 9);
// 11: burbujeo suave en los tubos
m.pon(E.burbujeo(4.0), ST[9] + 0.5, 28, 0.2);
// 12: interruptor, la maquinaria se frena, silencio total 1 s
X('clac-interruptor', E.clac(true), APAGA, 14, 0.1);
X('frenado', E.frenado(3.2), APAGA + 0.15, 20, 0);
hito('silencio-total', FINN11, 'un segundo de silencio total, solo el zumbido de congelado');
// 13: S4 con un acorde bajo y quieto (organo, a través del bus de música)
X('S4', ef.sello(m.r, 1.6), T.s4, 8);
// 14: arrugado de pasa, boing
m.pon(E.arrugado(3.5), pw(12, /^seca$/), 24, 0.1);
X('boing-!', ef.boing(300, 900, 0.4, 0.2), T.boing, 9); tilo('T7', T.boing, 8);
// 15: tin doble, risita
m.pon(ef.tin(2300, 0.14), pw(13, /^palillos$/), 22, -0.2); m.pon(ef.tin(2700, 0.14), pw(13, /^pasa$/), 22, 0.2); tilo('T8', EN[13] + 0.2, 9);
// 16: parpadeo de foquito y pff
m.pon(E.tic(3000), pw(14, /^celula$/), 26, 0.2); m.pon(E.pffff(0.5), pw(14, /^aguante$/) + 0.5, 25);
// 17: descongelado, tapa del baúl
X('descongelado', ef.descongelado(m.r), DESC - 0.3, 9);
X('tapa-baul', E.tapaBaul(), DESC + 1.2, 18, 0.2);
// 18: remate sin voz: sombra que crece (trémolo, no golpe), foco que regresa, cadena
tilo('T9', R0 + 1.1, 11);
X('tremolo-sombra', E.tremolo(1.5, 110), R0 + 1.0, 21, 0); X('tremolo-sombra-2', E.tremolo(1.2, 120), R0 + 3.3, 24, 0);
tilo('T10', R0 + 3.1, 9);
X('foco-regresa', E.zumbidoFoco(1.4), R0 + 4.4, 24, -0.2);
X('clic-cadena', E.clac(false), R0 + 5.8, 17, -0.3); m.pon(E.tic(3200), R0 + 5.85, 21, -0.3);
tilo('T11', R0 + 6.5, 9);

// ── Música propia: La menor, 4/4 lento, 60 negras por minuto ─────────────────────────────────────────────────────────
const BEAT = 1.0;
const org = E.organo, cb = E.contrabajo;
const capa = (build, segs) => { const y = new Float32Array(NV); build(y); return s.busMusica(y, segs); };
const bajoCro = [33, 32, 31, 30, 29, 28]; // La–Sol#–Sol–Fa#–Fa–Mi, un compás cada uno
/** Un compás: bajo que baja y, cada dos compases, el motivo La–Do–Re#–Mi (tritono La–Re#) en el armonio */
function compas(y, t0, k, amp = 1) {
  cb(y, t0, bajoCro[k % 6], 0.9 * amp, 3.8);
  org(y, t0, bajoCro[k % 6] + 24, 0.18 * amp, 3.8);
  if (k % 2 === 0) [57, 60, 63, 64].forEach((n, j) => org(y, t0 + j * BEAT, n, 0.3 * amp, 0.95 * BEAT));
  else [57, 64].forEach((n) => org(y, t0 + 0.5, n, 0.14 * amp, 3.0));
}
const bus = estereo(NV);
const sumar = (c) => s.sumar(bus, c);
// entra muy baja → congelado: el armonio con el bajo cromático, se corta de golpe
sumar(capa((y) => { for (let t = 0.2, k = 0; t < CONG; t += 4 * BEAT, k++) compas(y, t, k); }, [[0, CONG, 0.012, -19]]));
// explicación: solo un colchón grave muy quieto debajo de la maquinaria (la maquinaria es de efectos)
sumar(capa((y) => { org(y, ST[4], 33, 0.5, APAGA - ST[4]); org(y, ST[4], 40, 0.25, APAGA - ST[4]); }, [[ST[4], APAGA, 0.5, -30]]));
// S4: acorde bajo y quieto
const tS4 = T.s4 - 0.2;
sumar(capa((y) => { org(y, tS4, 33, 0.6, 3.4); org(y, tS4, 40, 0.4, 3.4); org(y, tS4, 45, 0.3, 3.4); }, [[tS4, tS4 + 3.4, 0.6, -22]]));
// descongelado → remate: vuelve entera, trémolo bajo cuando crece la sombra
const t0V = DESC + 0.3;
sumar(capa((y) => { for (let t = t0V, k = 0; t < R0 + 7.5; t += 4 * BEAT, k++) compas(y, t, k, 1); }, [[t0V, R0 + 7.5, 0.1, -18]]));
sumar(capa((y) => { const tr = E.tremolo(1.6, 55); const o = Math.round((R0 + 0.9) * SR); for (let i = 0; i < tr.length && o + i < y.length; i++) y[o + i] += tr[i]; }, [[R0 + 0.9, R0 + 2.5, 0.3, -25]]));
// cierre: dos notas de órgano (Mi–La) en la sonrisa
sumar(capa((y) => { org(y, R0 + 7.6, 52, 0.9, 0.9); org(y, R0 + 8.0, 57, 1, DUR - R0 - 8.0); cb(y, R0 + 8.0, 33, 0.6, DUR - R0 - 8.0); }, [[R0 + 7.55, DUR - 0.02, 0.1, -14]]));
hito('musica-corta', CONG, 'silencio de golpe, reloj incluido'); hito('musica-vuelve', t0V, 'vuelve el armonio con el tic-tac'); hito('musica-cierre', R0 + 7.6, 'dos notas Mi-La en la sonrisa');

// ── Mezcla ───────────────────────────────────────────────────────────────────────────────────────────────────────────
{ const rms = (x, a, b) => { let e = 0; const i0 = s.S(a), i1 = s.S(b); for (let i = i0; i < i1; i++) e += x[i] * x[i]; return Math.sqrt(e / (i1 - i0)); };
  const dB = (x) => (20 * Math.log10(x + 1e-9)).toFixed(1);
  for (const [n, a, b] of [['intro', 0, CONG], ['explic', ST[4] + 3, APAGA - 1], ['vuelta', DESC, R0], ['remate', R0, DUR]]) console.log('nivel', n, 'musica', dB(rms(bus.L, a, b)), 'fx', dB(rms(m.fx.L, a, b)), 'voz', dB(rms(N.capa.L, a, b)));
}
s.terminar({ narr: N, fx: m.fx, mus: bus });

const inic = Object.fromEntries(N.frases.map((f) => [f.h.linea.guion, +f.inicioHabla.toFixed(3)]));
fs.writeFileSync(path.join(DIR, 'hitos.json'), JSON.stringify({
  video: 'unas', nota: 'segundos del video; mandan palabras.json para la voz y estos hitos para los efectos',
  duracion: +DUR.toFixed(3), congelado: +CONG.toFixed(3), descongelado: +DESC.toFixed(3), apagado: +APAGA.toFixed(3), silencioTotal: +FINN11.toFixed(3), inicios: inic,
  sellos: { S1: +T.s1.toFixed(3), S2: +T.s2.toFixed(3), S3: +T.s3.toFixed(3), S4: +T.s4.toFixed(3), exclamacion: +T.boing.toFixed(3) },
  remate: { sombraCrece: +(R0 + 1.0).toFixed(3), sombraSeEncoge: +(R0 + 2.6).toFixed(3), focoRegresa: +(R0 + 4.4).toFixed(3), cadena: +(R0 + 5.8).toFixed(3), sonrisa: +(R0 + 6.6).toFixed(3), notasFinales: +(R0 + 7.6).toFixed(3) },
  hitos: hitos.sort((a, b) => a.t - b.t),
}, null, 2));
console.log('DUR', DUR, 'inicios', JSON.stringify(inic));
