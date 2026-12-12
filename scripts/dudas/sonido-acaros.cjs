// Sonido de "acaros" (canal dudas, prueba de morbo nivel 2): voz plancton (Qwen, velocidad natural), sonidos de Tilo
// T1-T13, efectos, música propia (7/8 cojo 2+2+3, Do# menor, 140 corcheas por minuto: caña grave en staccato con
// pizzicatos de patitas; el remate va más rápido y las rascadas de Tilo son parte del ritmo), mezcla a -14 LUFS /
// -1 dBTP, palabras.json y hitos.json.
// Uso: node scripts/dudas/sonido-acaros.cjs   (antes: voz con narrar_cinta_qwen.py -> public/audio/dudas/acaros/voz-cruda)
'use strict';
const fs = require('fs');
const path = require('path');
const { crearSonido } = require('./base-sonido.cjs');
const { armar } = require('./efectos-morbo.cjs');

const DIR = path.resolve(__dirname, '..', '..', 'public', 'audio', 'dudas', 'acaros');
const FRASES = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'acaros-frases.json'), 'utf8').replace(/^﻿/, ''));
const MED = JSON.parse(fs.readFileSync(path.join(DIR, 'voz-cruda', 'medidas.json'), 'utf8').replace(/^﻿/, ''));
const total = (id) => MED.medidas.find((m) => m.id === id.toLowerCase() && m.rate === 0).total;

// ── Inicios: los del guion, empujados si la voz no cabe. Congelado tras N3 (la borla). El remate cuelga de N18. ─────
const GUION = [0.3, 5.6, 7.6, 12.5, 17.0, 20.9, 26.0, 31.4, 39.0, 45.1, 51.0, 53.2, 60.5, 64.0, 72.0, 76.3, 78.8, 84.2];
const inicios = [];
let fin = 0, CONG = 0;
GUION.forEach((g, i) => {
  let t = Math.max(g, fin + 0.35);
  if (i === 3) { CONG = Math.max(11.6, fin + 0.6); t = Math.max(g, CONG + 0.9); }
  inicios.push(+t.toFixed(3));
  fin = t + total(FRASES[i][0]);
});
const DESC = inicios[17] - 1.0;
const R0 = fin + 0.35;
const CORCHEA = 60 / 160; // el remate va más rápido
const TELON = R0 + 17 * CORCHEA;
const DUR = Math.round((TELON + 2.3) * 30) / 30;
const s = crearSonido({ video: 'acaros', dur: DUR, narr: FRASES.map(([id, tx], i) => [id, inicios[i], tx, DUR]), semilla: 8202 });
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
const T = {
  s1: pw(5, /^tres$/),
  s2: pw(6, /^ocho$/),
  s3: pw(10, /^dos$/),
  s4: pw(12, /^tienen$/),
  s5: pw(13, /^diecin/, 1),
  boing: pw(13, /^diecin/, 1) + 0.9,
};

// ── Sonidos de Tilo (voz fija de la base; sin palabras) ──────────────────────────────────────────────────────────────
const TI = {
  T1: () => s.TILO_SONIDOS.T2(),
  T2: () => s.vozTilo(0.4, [[0, 1.0, 'u', 0], [0.05, 1.1, 'u', 0.8], [0.2, 1.2, 'u', 0.7], [0.4, 1.1, 'u', 0]]), // "uh" nervioso
  T3: () => s.vozTilo(0.3, [[0, 1.2, 'u', 0, 0.8], [0.04, 1.3, 'u', 0.9, 0.8], [0.15, 1.0, 'u', 0.5, 0.8], [0.3, 0.9, 'u', 0]]), // "hup"
  T4: () => s.vozTilo(0.55, [[0, 1.4, 'i', 0, 0.6], [0.04, 1.5, 'i', 0.9, 0.6], [0.25, 1.2, 'u', 0.7, 0.4], [0.55, 1.0, 'u', 0]]), // "iugh"
  T5: () => s.TILO_SONIDOS.T4(), // risita nerviosa
  T6: () => s.vozTilo(0.45, [[0, 0.8, 'a', 0], [0.05, 0.75, 'a', 0.8, 0.5, 6], [0.3, 0.7, 'a', 0.7, 0.5, 6], [0.45, 0.7, 'a', 0, 0.5]]), // arcada corta
  T7: () => s.vozTilo(0.3, [[0, 1.4, 'a', 0], [0.03, 1.5, 'a', 0.5], [0.18, 1.4, 'a', 0.3], [0.3, 1.3, 'a', 0]]), // "¡ay!" bajito
  T8: () => s.vozTilo(0.7, [[0, 1.2, 'o', 0], [0.05, 1.3, 'o', 0.9], [0.22, 1.1, 'o', 0.1], [0.3, 1.0, 'o', 0.8], [0.55, 0.8, 'o', 0.7], [0.7, 0.75, 'o', 0]]), // "¡oh-oh!"
  T9: () => s.TILO_SONIDOS.T1(), // "¡oh!"
  T10: () => s.vozTilo(0.95, [[0, 1.3, 'a', 0], [0.05, 1.4, 'a', 0.7], [0.35, 1.5, 'u', 0.8], [0.55, 1.2, 'u', 0.1], [0.62, 0.9, 'u', 0.8], [0.95, 0.8, 'u', 0]]), // "aww… ugh"
  T11: () => s.vozTilo(0.8, [[0, 1.2, 'u', 0], [0.05, 1.3, 'u', 0.8, 0, 7], [0.4, 1.35, 'u', 0.8, 0, 8], [0.8, 1.3, 'u', 0, 0, 7]]), // "brrr" con temblor
  T12: () => s.vozTilo(0.3, [[0, 1.5, 'a', 0, 0.3], [0.02, 1.6, 'a', 1, 0.3], [0.14, 1.4, 'a', 0.7], [0.3, 1.3, 'a', 0]]), // "¡hop!"
  T13: () => s.vozTilo(0.5, [[0, 1.0, 'e', 0], [0.05, 1.05, 'e', 0.8], [0.3, 1.3, 'e', 0.9], [0.5, 1.4, 'e', 0]]), // "¿eh?"
};
const tilo = (id, t, rel = 8, pan = 0.1) => { m.pon(TI[id](), t, rel, pan); hito('Tilo ' + id, t, 'sonido de Tilo ' + id); };

// ── Escena por escena ────────────────────────────────────────────────────────────────────────────────────────────────
// ambiente: zumbido de microscopio al inicio, murmullo del público tras el telón; se cortan en el congelado
m.fondo(E.zumbido(3.6, 70, 0.1), 0, 30, [[0, 0], [0.2, 1], [3.0, 1], [3.6, 0]]);
m.fondo(E.murmullo(CONG), 3.2, 33, [[0, 0], [1, 1], [CONG - 3.2 - 0.01, 1], [CONG - 3.2, 0]]);
m.fondo(E.murmullo(DUR - DESC), DESC + 0.3, 33, [[0, 0], [1, 1], [R0 - DESC, 1], [R0 - DESC + 2, 0.4], [TELON - DESC, 0.4], [DUR - DESC, 0]]);
// 1: squish leve, ácaro que se hunde
X('squish', E.squish(), 2.3, 20, -0.2);
// 2: pregunta, rascadita
X('pregunta', ef.sello(m.r, 0.6), 3.0, 13); X('boing-?', ef.boing(260, 620, 0.35, 0.25), 4.0, 12);
m.pon(E.rasposo(0.35, 22), 4.0, 27, 0.1); tilo('T1', 4.2);
// 3: golpe de bastón lejano, nervios
m.pon(E.baston(), ST[2] + 1.8, 28, -0.5); tilo('T2', ST[2] + 2.4);
// 4: puf de borla, congelado, tic por brinco (cada uno más agudo)
X('puf-borla', E.puf(), CONG - 0.8, 14, 0.1);
X('congelado', ef.congelado(m.r), CONG, 11); hito('silencio-de-golpe', CONG, 'se corta la musica y el fondo');
m.fondo(ef.zumbidoCongelado(DESC - CONG + 0.4, m.r), CONG + 0.3, 28, [[0, 0], [0.4, 1], [DESC - CONG - 0.2, 1], [DESC - CONG + 0.4, 0]]);
for (let k = 0; k < 7; k++) m.pon(E.tic(1500 + 220 * k), CONG + 1.9 + 0.42 * k, 20, 0.1);
tilo('T3', CONG + 1.8, 10);
// 5: roce húmedo, iugh
m.pon(E.rocesito(0.6), ST[4] + 1.2, 28, -0.2); tilo('T4', ST[4] + 3.0);
// 6: ácaros en el alfiler: tin por ácaro, pasitos
for (let k = 0; k < 5; k++) m.pon(ef.tin(1900 + 120 * k, 0.12), T.s1 + 0.3 * k, 24, -0.2 + 0.1 * k);
m.pon(E.rasposo(1.5, 14), ST[5] + 1.0, 27, -0.2);
X('S1', ef.sello(m.r, 1), T.s1, 8);
// 7: pasitos de ocho patas (7/8)
for (let k = 0; k < 8; k++) m.pon(E.tic(2200 + 80 * (k % 3)), T.s2 + 0.4 + 0.14 * k + (k > 3 ? 0.07 : 0), 27, 0.2);
X('S2', ef.sello(m.r, 1), T.s2, 8); tilo('T5', EN[6] + 0.3, 9);
// 8: goteo lento, masticar, arcada
m.pon(E.goteo(4.5), ST[7] + 1.0, 27, 0.1); m.pon(E.masticar(3.0), pw(7, /^grasa$/) - 0.1, 29, -0.2);
tilo('T6', EN[7] + 0.1, 9);
// 9: anochecer: grillos de gis, pasitos, nubecita
m.fondo(E.grillos(EN[8] - ST[8] + 0.6, 5200), ST[8] + 0.5, 37, [[0, 0], [1, 1], [EN[8] - ST[8] - 1, 1], [EN[8] - ST[8] + 0.6, 0]]);
m.pon(E.pasitos(2.0, 9, 2200), pw(8, /^caminar$/), 29, -0.2);
X('plop-nubecita', E.plop(), pw(8, /^pareja$/) + 0.2, 17, 0.2); tilo('T7', EN[8] + 0.6, 10);
// 10: siseo, pasitos que se aceleran
m.pon(E.siseo(3.0), ST[9] + 0.3, 27, 0.1);
for (let k = 0, t = 0; k < 9; k++, t += 0.38 - 0.03 * k) m.pon(E.tic(2400), pw(9, /^sustancia$/) + t, 28, -0.2);
// 11: arena, tin al voltear
m.pon(ef.tin(2400, 0.16), ST[10] + 0.1, 22); m.pon(E.arena(2.0), ST[10] + 0.5, 27, 0.2);
X('S3', ef.sello(m.r, 1), T.s3, 8);
// 12: globo que se estira
m.pon(E.rechinidoGlobo(2.0), pw(11, /^ano$/) - 0.6, 24); tilo('T8', EN[11] + 0.5, 9);
// 13: pfff, sello chico con palomita
X('pfff', E.pffff(0.9), ST[12] - 0.1, 22); X('S4', ef.sello(m.r, 0.7), T.s4, 9); m.pon(ef.palomita(2400), T.s4 + 0.35, 20);
// 14: respuesta: diecinueve tin en escalera, S5 grande, boing
for (let k = 0; k < 19; k++) m.pon(ef.tin(1500 + 60 * k, 0.07), T.s5 - 2.3 + 0.11 * k, 26 - 0.15 * k, -0.3 + 0.032 * k);
X('S5', ef.sello(m.r, 1.5), T.s5, 6);
X('boing-!', ef.boing(300, 900, 0.4, 0.2), T.boing, 9); tilo('T9', T.boing, 8);
// 15: arrullo de dos notas en la marimba, pasito
{ const y = new Float32Array(NV); s.instr.marimba(y, ST[14] + 0.6, 76, 0.8, 0.9); s.instr.marimba(y, ST[14] + 1.1, 71, 0.8, 1.0);
  const bus2 = s.busMusica(y, [[ST[14] + 0.5, ST[14] + 2.3, 0.3, -17]]); hito('arrullo', ST[14] + 0.6, 'arrullo de dos notas'); s.sumar(m.fx, bus2); }
m.pon(E.tic(2600), pw(14, /^abraza$/) - 0.2, 26, -0.1); tilo('T10', EN[14] + 0.3, 9);
// 16: bosque de pestañas, crujido de tronco, brrr
m.pon(E.crujidoLargo(1.2), ST[15] + 0.2, 25); tilo('T11', ST[15] + 1.4, 9);
// 17: ácaros vuelven, pasitos que se alejan
m.pon(E.pasitos(2.5, 9, 2200), pw(16, /^hacen$/), 30, 0.4);
// 18: descongelado, polvo que cae, luz de trabajo
X('descongelado', ef.descongelado(m.r), DESC - 0.3, 9);
m.pon(E.arena(2.0), DESC + 0.2, 31, 0.1); tilo('T12', DESC + 0.2, 9);

// 19: remate: rascadas en los tiempos fuertes (0,2,4 de cada 7 corcheas), telón, reflector, aplauso, caravana
const RM0 = R0 + 0.15;
const fuertes = [0, 2, 4, 7, 9, 11, 14, 16];
const qs = ['guiro', 'lija', 'escobilla'];
fuertes.forEach((c, k) => { m.pon(E.rascadas[qs[k % 3]](), RM0 + c * CORCHEA, 19, -0.2 + 0.15 * (k % 3)); hito('rascada', RM0 + c * CORCHEA, 'rascada ' + qs[k % 3]); });
X('telon', E.telon(1.0), TELON - 0.7, 20, 0); X('clank', E.clank(), TELON - 0.1, 16, 0.3);
tilo('T13', TELON + 0.1, 9);
X('aplauso', E.aplauso(2.3), TELON + 0.2, 18);

// ── Música propia: 7/8 (2+2+3), Do# menor, 140 corcheas por minuto (160 en el remate) ────────────────────────────────
const nota = s.instr.nota;
const cana = E.cana, pizz = s.instr.pizz;
const capa = (build, segs) => { const y = new Float32Array(NV); build(y); return s.busMusica(y, segs); };
/** Un compás de 7 corcheas: Do#–Mi–Re#–Do# / Sol#–La–Sol# en la caña (octava grave), pizzicatos agudos entre medias */
function compas(y, t0, c, amp = 1) {
  [49, 52, 51, 49, 56, 57, 56].forEach((n, k) => cana(y, t0 + k * c, n, 0.7 * amp * ([0, 2, 4].includes(k) ? 1 : 0.75), c * 0.7));
  [1, 3, 5, 6].forEach((k, j) => pizz(y, t0 + k * c, [85, 88, 87, 85][j], 0.12 * amp, 0.12));
}
const bus = estereo(NV);
const sumar = (c) => s.sumar(bus, c);
const C0 = 60 / 140;
// inicio → congelado: el motivo entero (entra baja), se corta de golpe
sumar(capa((y) => { for (let t = 0.2; t < CONG; t += 7 * C0) compas(y, t, C0); }, [[0, CONG, 0.012, -19]]));
// explicación: solo los pizzicatos de patitas muy bajos en 7/8 y un zumbido grave
sumar(capa((y) => {
  for (let t = ST[4]; t < DESC; t += 7 * C0) [0, 2, 4, 5, 6].forEach((k) => pizz(y, t + k * C0, [85, 88, 87, 90, 85][k % 5], 0.5, 0.12));
  const z = E.zumbido(DESC - ST[4], 69, 0.05); for (let i = 0; i < z.length && Math.round(ST[4] * SR) + i < y.length; i++) y[Math.round(ST[4] * SR) + i] += 0.35 * z[i];
}, [[ST[4] - 0.05, DESC - 0.05, 0.3, -26]]));
// descongelado → telón: vuelve entera, más rápida
const t0V = DESC + 0.3;
sumar(capa((y) => {
  for (let t = t0V; t < RM0; t += 7 * C0) compas(y, t, C0);
  for (let t = RM0, k = 0; t < TELON; t += 7 * CORCHEA, k++) compas(y, t, CORCHEA, 1.1);
}, [[t0V, TELON, 0.05, -18]]));
// cierre: dos notas (Sol#–Do#) en la caravana, con el aplauso encima
sumar(capa((y) => { cana(y, TELON + 1.0, 56, 0.9, 0.5); cana(y, TELON + 1.4, 61, 1, 0.9); s.instr.marimba(y, TELON + 1.4, 49, 0.8, 0.8); }, [[TELON + 0.95, DUR - 0.02, 0.05, -14]]));
hito('musica-corta', CONG, 'silencio de golpe'); hito('musica-vuelve', t0V, 'vuelve el motivo'); hito('musica-cierre', TELON + 1.0, 'dos notas Sol#-Do# en la caravana');

// ── Mezcla ───────────────────────────────────────────────────────────────────────────────────────────────────────────
{ const rms = (x, a, b) => { let e = 0; const i0 = s.S(a), i1 = s.S(b); for (let i = i0; i < i1; i++) e += x[i] * x[i]; return Math.sqrt(e / (i1 - i0)); };
  const dB = (x) => (20 * Math.log10(x + 1e-9)).toFixed(1);
  for (const [n, a, b] of [['intro', 0, CONG], ['explic', ST[4] + 3, DESC - 1], ['vuelta', DESC, R0], ['remate', R0, DUR]]) console.log('nivel', n, 'musica', dB(rms(bus.L, a, b)), 'fx', dB(rms(m.fx.L, a, b)), 'voz', dB(rms(N.capa.L, a, b)));
}
s.terminar({ narr: N, fx: m.fx, mus: bus });

const inic = Object.fromEntries(N.frases.map((f) => [f.h.linea.guion, +f.inicioHabla.toFixed(3)]));
fs.writeFileSync(path.join(DIR, 'hitos.json'), JSON.stringify({
  video: 'acaros', nota: 'segundos del video; mandan palabras.json para la voz y estos hitos para los efectos',
  duracion: +DUR.toFixed(3), congelado: +CONG.toFixed(3), descongelado: +DESC.toFixed(3), inicios: inic,
  sellos: { S1: +T.s1.toFixed(3), S2: +T.s2.toFixed(3), S3: +T.s3.toFixed(3), S4: +T.s4.toFixed(3), S5: +T.s5.toFixed(3), exclamacion: +T.boing.toFixed(3) },
  remate: { primeraRascada: +RM0.toFixed(3), telon: +TELON.toFixed(3), reflector: +(TELON - 0.1).toFixed(3), aplauso: +(TELON + 0.2).toFixed(3), caravana: +(TELON + 1.4).toFixed(3) },
  hitos: hitos.sort((a, b) => a.t - b.t),
}, null, 2));
console.log('DUR', DUR, 'inicios', JSON.stringify(inic));
