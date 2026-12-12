// Sonido de "mar-salado" (canal dudas, modo prueba): voz plancton (Qwen, velocidad natural), sonidos de Tilo T1-T13,
// efectos, música propia (habanera en 2/4, Mi mayor, 80 negras por minuto, tambor metálico + bajo de marimba),
// mezcla a -14 LUFS / -1 dBTP, palabras.json y hitos.json.
// Uso: node scripts/dudas/sonido-mar-salado.cjs   (antes: voz con narrar_cinta_qwen.py -> public/audio/dudas/mar-salado/voz-cruda;
//      lineas.json sale de scripts/dudas/mar-salado-frases.json)
'use strict';
const fs = require('fs');
const path = require('path');
const { crearSonido } = require('./base-sonido.cjs');

const DIR = path.resolve(__dirname, '..', '..', 'public', 'audio', 'dudas', 'mar-salado');
const FRASES = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'mar-salado-frases.json'), 'utf8').replace(/^﻿/, ''));
const MED = JSON.parse(fs.readFileSync(path.join(DIR, 'voz-cruda', 'medidas.json'), 'utf8').replace(/^﻿/, ''));
const total = (id) => MED.medidas.find((m) => m.id === id.toLowerCase() && m.rate === 0).total;

// ── Inicios: los del guion, empujados si la voz real no cabe. Huecos mínimos: 3 s tras N4 (congelado y viaje por el
//    visor) y 1 s antes de N15 (el descongelado cabe antes de la voz). La duración cuelga del remate. ───────────────
const GUION = [0.3, 2.6, 6.2, 9.3, 16.6, 24.0, 30.7, 38.0, 43.4, 49.8, 60.0, 67.7, 72.4, 79.9, 88.4];
const HUECO = [0, 0.4, 0.4, 0.4, 2.9, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 1.0];
const inicios = [];
let fin = 0;
GUION.forEach((g, i) => {
  const t = Math.max(g, fin + HUECO[i]);
  inicios.push(+t.toFixed(3));
  fin = t + total(FRASES[i][0]);
});
const R0 = fin + 0.9; // el pez salta
const CRACK = R0 + 2.8;
const DUR = Math.round((CRACK + 1.9) * 30) / 30;
const s = crearSonido({ video: 'mar-salado', dur: DUR, narr: FRASES.map(([id, tx], i) => [id, inicios[i], tx, DUR]), semilla: 6262 });
const { ef, ruido, estereo, NV, SR, TAU } = s;
const B = s.B;
const N = s.narrador();
const m = s.mesa(N);
const r = m.r;
const pw = m.pw;
const ST = m.s, EN = m.e;
const mk = s.mk, ring = s.ring, barrido = s.barrido, mix2 = s.mix2;

const hitos = [];
const hito = (id, t, que) => hitos.push({ id, t: +t.toFixed(3), que });
const E = (id, y, t, rel, pan = 0) => { m.pon(y, t, rel, pan); hito(id, t, id); };

// ── Momentos tomados de la voz ─────────────────────────────────────────────────────────────────────────────────────
const T = {
  jala: pw(3, /^jala$/),
  desc: ST[14] - 0.95,
  crunch2: pw(1, /^crujiente$/) - 0.05,
  s1: pw(5, /^gota$/), s2: pw(6, /^cuatro$/), s3: pw(8, /^agua$/),
  evapora: pw(9, /^evapora$/), queda: pw(9, /^queda$/),
  s5: pw(12, /^ochenta$/), s6: pw(13, /^ciento$/),
};
const gate = (a, b) => (t) => (t >= a && t <= b ? 1 : 0);

// ── Sonidos de Tilo (vozTilo, sin palabras; T1–T13 del guion) ───────────────────────────────────────────────────────
const silbido = () => {
  const n = s.S(0.55), y = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, u = t / 0.55; ph += (TAU * (2100 + 1000 * Math.sin(Math.PI * u) + 40 * Math.sin(TAU * 7 * t))) / SR; y[i] = Math.sin(Math.PI * u) ** 0.7 * (Math.sin(ph) + 0.08 * Math.sin(2 * ph)); }
  return y;
};
const TI = {
  T1: () => s.TILO_SONIDOS.T2(),
  T2: () => s.vozTilo(0.45, [[0, 0.9, 'm', 0], [0.05, 0.9, 'm', 0.9], [0.2, 1.0, 'm', 0.8], [0.35, 1.35, 'e', 0.7], [0.45, 1.4, 'e', 0]]),
  T3: () => s.vozTilo(1.3, [[0, 1.2, 'o', 0], [0.06, 1.3, 'o', 1], [0.5, 1.15, 'o', 0.9], [1.0, 0.95, 'o', 0.5], [1.3, 0.85, 'o', 0]]),
  T4: () => s.vozTilo(0.45, [[0, 1.2, 'u', 0, 0.8], [0.03, 1.1, 'u', 0.8, 0.8], [0.2, 0.8, 'o', 0.5, 1], [0.45, 0.7, 'o', 0, 1]]),
  T5: () => s.TILO_SONIDOS.T4(),
  T6: () => s.vozTilo(0.9, [[0, 1.0, 'u', 0], [0.06, 1.05, 'u', 0.9], [0.4, 1.5, 'o', 1], [0.7, 1.6, 'o', 0.8], [0.9, 1.5, 'o', 0]]),
  T7: () => s.TILO_SONIDOS.T1(),
  T8: () => s.vozTilo(1.0, [[0, 1.0, 'u', 0], [0.05, 1.1, 'u', 0.8, 0, 3], [0.3, 1.4, 'o', 0.8, 0, 3], [0.55, 0.9, 'o', 0.7, 0, 3], [0.8, 1.2, 'o', 0.5, 0, 3], [1.0, 1.0, 'o', 0]]),
  T9: () => s.vozTilo(0.7, [[0, 0.9, 'm', 0], [0.04, 0.9, 'm', 0.8], [0.22, 0.9, 'm', 0.6], [0.26, 0.7, 'm', 0], [0.34, 0.95, 'm', 0], [0.38, 1.0, 'm', 0.9], [0.55, 1.1, 'm', 0.7], [0.7, 1.1, 'm', 0]]),
  T10: silbido,
  T11: () => s.vozTilo(0.95, [[0, 1.0, 'm', 0], [0.05, 1.0, 'm', 0.8], [0.25, 1.0, 'm', 0.7], [0.3, 1.25, 'm', 0.8], [0.5, 1.25, 'm', 0.7], [0.55, 1.5, 'o', 0.9], [0.85, 1.45, 'o', 0.6], [0.95, 1.4, 'o', 0]]),
  T12: () => s.vozTilo(0.35, [[0, 1.7, 'a', 0, 0.3], [0.02, 1.8, 'a', 1, 0.3], [0.15, 1.6, 'a', 0.8], [0.35, 1.4, 'a', 0]]),
  T13: () => s.vozTilo(0.9, [[0, 0.8, 'm', 0], [0.05, 0.85, 'm', 0.7, 0.4, 3], [0.4, 0.95, 'e', 0.9, 0.5, 4], [0.7, 1.05, 'e', 0.8, 0.6, 5], [0.9, 1.0, 'e', 0, 0.5]]),
};
const tilo = (id, t, rel = 8, pan = 0.1) => { m.pon(TI[id](), t, rel, pan); hito('Tilo ' + id, t, 'sonido de Tilo ' + id); };
// T3: "¡oh!" que se aleja río arriba (a la izquierda): baja el nivel, se apaga el brillo y el paneo se va
function tiloLejos(t, rel) {
  const y = TI.T3(), n = y.length, oscuro = Float32Array.from(y); s.lp(oscuro, 650, 0.7);
  const L = new Float32Array(n), R = new Float32Array(n), g = (m.PREF * s.db(-rel)) / s.picoDe(y);
  for (let i = 0; i < n; i++) {
    const u = i / n, v = (y[i] * (1 - u) + oscuro[i] * u) * (1 - 0.85 * u * u) * g, p = 0.1 - 0.9 * u;
    L[i] = v * Math.cos(((p + 1) * Math.PI) / 4); R[i] = v * Math.sin(((p + 1) * Math.PI) / 4);
  }
  s.colocar(m.fx, { L, R }, t);
  hito('Tilo T3', t, 'sonido de Tilo T3 (se aleja)');
}

// ── Efectos propios ─────────────────────────────────────────────────────────────────────────────────────────────────
const cric = () => { const y = mk(0.1); B.golpeSeco(y, 0, { f0: 1700, f1: 900, tau: 0.004, amp: 0.8 }); ring(y, 0, 2300, 0.01, 0.3); return y; };
const crunch = () => { // cartón / galleta que se dobla
  const y = mk(0.4);
  B.golpeSeco(y, 0, { f0: 300, f1: 120, tau: 0.02, amp: 0.7 }); B.rafaga(y, 0, r, { tau: 0.06, amp: 0.3, lp: 700 });
  for (let k = 0; k < 10; k++) B.rafaga(y, 0.005 + k * 0.016 + 0.01 * r(), r, { tau: 0.006, amp: 0.5 + 0.4 * r(), bp: 2200 + 1800 * r(), q: 0.8 });
  return y;
};
const cristales = (dur, n) => { const y = mk(dur + 0.4); for (let k = 0; k < n; k++) ring(y, r() * dur * Math.pow(k / n + 0.05, 0.6), 3200 + r() * 3300, 0.04 + r() * 0.05, 0.3 + 0.5 * r()); return y; };
const gaviota = () => {
  const n = s.S(0.7), y = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, u = t / 0.7; ph += (TAU * (2300 - 900 * u + 150 * Math.sin(TAU * 14 * t))) / SR; y[i] = Math.sin(Math.PI * u) ** 2 * (Math.sin(ph) + 0.3 * Math.sin(2 * ph)); }
  s.lp(y, 3200, 0.7);
  return y;
};
const olas = (dur) => { const n = s.S(dur), z = ruido(n, r); s.lp(z, 750, 0.7); s.hp(z, 90, 0.7); for (let i = 0; i < n; i++) { const t = i / SR; z[i] *= 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(TAU * 0.13 * t), 1.5); } return z; };
const aguaCorre = (dur) => {
  const n = s.S(dur), z = ruido(n, r), y = barrido(z, 1200, 1800, 0.7, (u) => u);
  for (let k = 0; k < dur * 16; k++) { const t0 = r() * (dur - 0.1), f = 500 + r() * 900; for (let i = 0; i < s.S(0.07); i++) { const t = i / SR; y[s.S(t0) + i] += 0.5 * Math.exp(-t / 0.02) * Math.sin(TAU * (f + 2500 * t) * t); } }
  return y;
};
const gorgotLow = (dur, dens = 9) => { const y = mk(dur); for (let k = 0; k < dur * dens; k++) { const t0 = r() * (dur - 0.15), f = 120 + r() * 140; for (let i = 0; i < s.S(0.12); i++) { const t = i / SR; y[s.S(t0) + i] += 0.6 * Math.exp(-t / 0.04) * Math.sin(TAU * (f + 900 * t) * t); } } return y; };
const blup = (f) => { const y = mk(0.22); let ph = 0; for (let i = 0; i < s.S(0.2); i++) { const t = i / SR; ph += (TAU * f * (1 + 1.3 * Math.min(1, t / 0.12))) / SR; y[i] = Math.min(1, t / 0.003) * Math.exp(-t / 0.06) * Math.sin(ph); } return y; };
const plic = (f = 1100) => { const y = mk(0.2); B.golpeSeco(y, 0, { f0: f, f1: f * 0.4, tau: 0.02, amp: 0.8 }); ring(y, 0.002, f * 1.6, 0.04, 0.3); return y; };
const ting = () => { const y = mk(0.5); const f = 3200 + r() * 1600; ring(y, 0, f, 0.12, 0.6); ring(y, 0, f * 1.5, 0.07, 0.2); return y; };
const fsss = (dur) => { const n = s.S(dur), y = barrido(ruido(n, r), 2500, 4200, 0.8, (u) => u); for (let i = 0; i < n; i++) y[i] *= Math.min(1, i / s.S(0.15), (n - i) / s.S(0.3)) * (0.75 + 0.25 * Math.sin(TAU * 7 * i / SR)); return y; };
const sisea = (dur) => { const n = s.S(dur), y = barrido(ruido(n, r), 500, 3400, 0.9, (u) => u * u); for (let i = 0; i < n; i++) y[i] *= Math.sin(Math.PI * Math.pow(i / n, 0.8)) ** 1.3; return y; };
const zzzip = (dur) => {
  const n = s.S(dur), y = barrido(ruido(n, r), 400, 7000, 1.3, (u) => u * u); let ph = 0;
  for (let i = 0; i < n; i++) { const u = i / n; ph += (TAU * (300 * Math.pow(10, u))) / SR; y[i] = (y[i] * 0.8 + 0.35 * Math.sin(ph)) * Math.min(1, i / s.S(0.03), (n - i) / s.S(0.05)) * (0.4 + 0.6 * u); }
  return y;
};
const rechino = (dur) => { // sal que se dobla: serrucho con vaivén, a trompicones
  const n = s.S(dur), y = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, u = t / dur; ph += (TAU * (420 + 70 * Math.sin(TAU * 9 * t) + 260 * u)) / SR; y[i] = ((ph / Math.PI) % 2 - 1) * (0.5 + 0.5 * Math.sin(TAU * 13 * t + 1)) ** 1.5 * Math.min(1, t / 0.05, (dur - t) / 0.04); }
  s.bp(y, 1500, 0.6);
  return y;
};
const crack = () => { const y = mk(0.6); B.golpeSeco(y, 0, { f0: 1400, f1: 300, tau: 0.01, amp: 1 }); B.rafaga(y, 0, r, { tau: 0.012, amp: 0.8, bp: 3000, q: 0.6 }); ring(y, 0.002, 900, 0.05, 0.4); B.golpeSeco(y, 0.07, { f0: 1000, f1: 250, tau: 0.008, amp: 0.5 }); return y; };
const pasoVidrio = () => { const y = mk(0.2); B.golpeSeco(y, 0, { f0: 700, f1: 380, tau: 0.012, amp: 0.8 }); ring(y, 0, 2400, 0.03, 0.25); return y; };
const escurre = () => mix2(ef.arrastre(r, 0.5), gorgotLow(0.5, 10), 0.4);

// ── Escena por escena ───────────────────────────────────────────────────────────────────────────────────────────────
// fondo del muelle: olitas y gaviotas lejanas; se corta de golpe en el congelado y vuelve con el descongelado
m.fondo(olas(T.jala), 0, 31, [[0, 0], [0.8, 1], [T.jala - 0.01, 1], [T.jala, 0]]);
m.fondo(olas(DUR - T.desc), T.desc + 0.3, 31, [[0, 0], [0.6, 1], [DUR - T.desc, 1]]);
[[3.4, -0.7], [7.5, 0.6], [T.desc + 3, 0.5]].forEach(([t, p]) => m.pon(gaviota(), t, 34, p));
// 1–2: crunch del trapo, cristales, trapo del río, pregunta y remolino
E('crunch-1', crunch(), 1.0, 14, 0.2); m.pon(cristales(0.8, 12), 1.1, 24, 0.2);
tilo('T1', 1.3);
m.pon(ef.arrastre(r, 0.4), pw(1, /^suavecito$/) - 0.1, 30, -0.2);
E('crunch-2', crunch(), T.crunch2, 14, 0.2); m.pon(cristales(0.5, 7), T.crunch2 + 0.1, 25, 0.2);
E('pregunta', ef.sello(r, 0.6), 2.0, 13); E('boing-?', ef.boing(260, 620, 0.35, 0.25), 3.0, 12);
// 3: voltea de un lado al otro
tilo('T2', EN[2] + 0.15);
// 4: manivela, congelado y viaje por el visor
for (let t = ST[3] + 1.0, d = 0.14; t < T.jala - 0.3; t += d, d = Math.max(0.07, d * 0.96)) m.pon(cric(), t, 24, 0.2);
m.pon(ef.resbalon(r), ST[3] + 0.8, 24, 0.2);
E('congelado', ef.congelado(r), T.jala + 0.02, 11); hito('silencio-de-golpe', T.jala, 'se corta la musica y el fondo');
m.fondo(ef.zumbidoCongelado(2.4, r), T.jala + 0.3, 27, [[0, 0], [0.4, 1], [1.4, 1], [2.4, 0]]);
E('whoosh-visor', ef.whoosh(r, 3.1, 250, 2600, 1.2, 0.6), T.jala + 0.2, 13);
tiloLejos(T.jala + 0.2, 8);
// 5: aterriza, lluvia de gis
E('plop-aterriza', ef.plopSeco(), ST[4] + 0.4, 10); tilo('T4', ST[4] + 0.4);
m.fondo(ef.lluvia(r, EN[7] - ST[4] + 1), ST[4], 31, [[0, 0], [1, 1], [EN[7] - ST[4] - 1, 1], [EN[7] - ST[4] + 1, 0]]);
m.pon(ef.tin(2000, 0.14), pw(4, /^gas$/), 25); m.pon(ef.tin(2400, 0.14), pw(4, /^acida$/), 25);
// 6: roca: plic y ting por migaja, S1
for (let t = ST[5] + 0.6; t < EN[5] - 0.6; t += 0.34 + 0.1 * r()) { m.pon(plic(900 + 500 * r()), t, 27, -0.2); m.pon(ting(), t + 0.07, 29, 0.2); }
E('S1', ef.sello(r, 1), T.s1, 7);
// 7: río de gis, balsa, S2
m.fondo(aguaCorre(EN[7] - ST[6]), ST[6], 31, [[0, 0], [1, 1], [EN[7] - ST[6] - 1.5, 1], [EN[7] - ST[6], 0.4]]);
tilo('T5', ST[6] + 0.8);
m.pon(ef.whoosh(r, 0.7, 400, 1600, 1.2, 0.5), ST[6] + 2.2, 24, -0.3); m.pon(ef.whoosh(r, 0.7, 400, 1600, 1.2, 0.5), ST[6] + 4.6, 24, 0.3);
E('S2', ef.sello(r, 1), T.s2, 7);
// 9: frascos: granito solo, montoncito, S3
m.pon(ef.tin(2637, 0.3, 1), pw(8, /^gramo$/), 21, -0.3);
for (let k = 0; k < 7; k++) m.pon(ting(), pw(8, /^treinta$/) - 0.15 + 0.07 * k, 24 - 0.5 * k, 0.3);
E('S3', ef.sello(r, 1), T.s3, 7); tilo('T6', EN[8] + 0.2);
// 10: mar congelado, gotas-globo, S4 y !
for (let k = 0; k < 6; k++) m.pon(pasoVidrio(), ST[9] + 0.6 + 0.45 * k, 27, 0.1);
for (let k = 0; k < 8; k++) m.pon(blup(420 * Math.pow(1.07, k)), T.evapora + 0.15 + 0.2 * k, 21 - 0.3 * k, -0.4 + 0.12 * k);
E('S4', ef.sello(r, 2), T.evapora, 4);
E('boing-!', ef.boing(300, 900, 0.4, 0.2), T.queda, 9); tilo('T7', T.queda + 0.1, 8);
// 11: flecha del ciclo
m.pon(ef.rasgado(r, 1.4, 1), pw(10, /^llover$/) - 0.1, 24); m.pon(ef.tin(2349, 0.2), pw(10, /^llover$/) + 1.35, 22);
for (let k = 0; k < 3; k++) m.pon(ef.tin(1760 + 260 * k, 0.12), pw(10, /^vuelta$/) + 0.3 * k, 24);
tilo('T8', EN[10] + 0.1, 8);
// 12: grieta del fondo
m.fondo(fsss(EN[11] - ST[11] + 0.8), ST[11] + 0.2, 28, [[0, 0], [0.4, 1], [EN[11] - ST[11] + 0.2, 1], [EN[11] - ST[11] + 0.8, 0]]);
m.fondo(gorgotLow(EN[11] - ST[11] + 0.8), ST[11] + 0.2, 25, [[0, 0], [0.5, 1], [EN[11] - ST[11] + 0.2, 1], [EN[11] - ST[11] + 0.8, 0]]);
// 13: granitos de gis, salero, S5
for (let k = 0; k < 8; k++) m.pon(ting(), T.s5 - 0.2 + 0.09 * k, 25 - (k % 3), -0.3 + 0.08 * k);
E('S5', ef.sello(r, 1), T.s5, 7); m.pon(ef.tin(2093, 0.25), pw(12, /^sal$/), 21, 0.3);
tilo('T9', EN[12] + 0.1);
// 14: capa de sal sube, edificio piso por piso, S6
E('sisea-capa', sisea(3.0), pw(13, /^extendieras$/) - 0.1, 17);
for (let k = 0; k < 14; k++) m.pon(ef.tin(1500 + 90 * k, 0.07), pw(13, /^tierra$/) + 0.2 + 0.15 * k, 24 - 0.2 * k, 0.4);
E('S6', ef.sello(r, 1.5), T.s6, 6);
tilo('T10', EN[13] + 0.15, 9);
// 15: descongelado, caída de pie, enjuague, exprimido, orgullo
E('descongelado', ef.descongelado(r), T.desc - 0.3, 9);
E('plop-pie', ef.plopSeco(), T.desc + 0.5, 12);
m.pon(gorgotLow(1.2, 14), pw(14, /^enjuagarlo$/) + 0.05, 20, -0.3); m.pon(ef.chop ? ef.chop(r) : plic(500), pw(14, /^enjuagarlo$/), 22, -0.3);
m.pon(escurre(), EN[14] - 0.7, 22, -0.2);
tilo('T11', EN[14] + 0.05, 9);
// 16: remate sin voz
E('pez-salta', ef.whoosh(r, 0.4, 500, 2500, 1.3, 0.5), R0 - 0.5, 15, 0.6);
E('chapuzon', mix2(ef.splat(r, 1.2), gorgotLow(0.5, 12), 0.5), R0 - 0.1, 11, 0.6);
tilo('T12', R0, 8);
E('zzzip-timelapse', zzzip(1.5), R0 + 0.6, 14);
E('rechinido', rechino(0.75), R0 + 1.95, 17); tilo('T13', R0 + 2.4, 9);
E('crack', crack(), CRACK, 6); m.pon(cristales(0.7, 14), CRACK + 0.05, 20); hito('ultimo-cristal', CRACK + 0.75, 'corte en el ultimo cristal');

// ── Música propia: habanera en 2/4, Mi mayor, 80 negras por minuto ───────────────────────────────────────────────────
const BEAT = 60 / 80;
const nota = s.instr.nota;
function lamina(y, t0, midi, amp, dur = 0.9) { // tambor metálico afinado: parciales casi armónicos que mueren rápido
  const f = nota(midi), s0 = s.S(t0), w = (TAU * f) / SR;
  for (let i = 0; s0 + i < y.length && i < s.S(dur); i++) {
    const t = i / SR;
    y[s0 + i] += amp * Math.min(1, t / 0.001, (dur - t) / 0.02) * (Math.exp(-t / 0.3) * Math.sin(w * i) + 0.5 * Math.exp(-t / 0.17) * Math.sin(2.01 * w * i + 0.3) + 0.25 * Math.exp(-t / 0.06) * Math.sin(3.98 * w * i) + 0.15 * Math.exp(-t / 0.03) * Math.sin(5.9 * w * i));
  }
}
const marimbaBajo = (y, t, midi, amp) => s.instr.marimba(y, t, midi, amp, 0.8);
const shaker = (y, t, amp) => B.rafaga(y, t, r, { tau: 0.025, amp, bp: 6500, q: 0.7 });
/** Una unidad de 2 compases (4 negras = 3 s): bajo en 0, 1.5, 2, 3 (negra con puntillo, corchea, negra, negra) */
function bajo(y, t0, amp) {
  [[0, 40, 1], [1.5, 47, 0.8], [2, 47, 0.9], [3, 42, 0.8]].forEach(([b, n, a]) => marimbaBajo(y, t0 + b * BEAT, n, amp * a));
}
function unidad(y, t0, o = {}) {
  const { amp = 1, melodia = true, acordes = true, sh = 0 } = o;
  bajo(y, t0, 0.9 * amp);
  if (acordes) {
    [56, 59, 64].forEach((n) => s.instr.pizz(y, t0 + 1 * BEAT, n, 0.16 * amp, 0.25));
    [54, 59, 63, 66].forEach((n) => s.instr.pizz(y, t0 + 3 * BEAT, n, 0.13 * amp, 0.25));
  }
  if (melodia) { // Mi–Sol#–Si–Do# sube como ola; Si–Sol#–Fa# baja
    [[0, 64, 0.5], [0.5, 68, 0.5], [1, 71, 0.5], [1.5, 73, 0.5], [2, 71, 1], [3, 68, 0.5], [3.5, 66, 0.5]].forEach(([b, n, d]) => lamina(y, t0 + b * BEAT, n, 0.8 * amp, d * BEAT * 1.6));
  }
  if (sh) for (let k = 0; k < 8; k++) shaker(y, t0 + k * 0.5 * BEAT, sh * (k % 2 ? 0.5 : 1));
}
const capa = (build, segs) => { const y = new Float32Array(NV); build(y); return s.busMusica(y, segs); };
const bus = estereo(NV);
const sumar = (c) => s.sumar(bus, c);

// inicio → congelado: la habanera entera; se corta de golpe en "jala"
sumar(capa((y) => { for (let t = 0.1; t < T.jala; t += 4 * BEAT) unidad(y, t); }, [[0, T.jala, 0.012, -15]]));
// explicación: solo el bajo de habanera muy bajo y el shaker muy suave (la lluvia)
sumar(capa((y) => { for (let t = ST[4]; t < T.desc; t += 4 * BEAT) unidad(y, t, { melodia: false, acordes: false, sh: 0.5 }); }, [[ST[4] - 0.05, T.desc - 0.05, 0.3, -25]]));
// descongelado → crack: vuelve entera
const t0V = T.desc + 0.3;
sumar(capa((y) => { for (let t = t0V; t < CRACK; t += 4 * BEAT) unidad(y, t, { amp: 1 }); }, [[t0V, CRACK - 0.01, 0.04, -15]]));
// cierre: dos notas (Si–Mi) en el último cristal
sumar(capa((y) => {
  lamina(y, CRACK + 0.5, 71, 0.9, 0.6); lamina(y, CRACK + 0.9, 76, 1, DUR - CRACK - 0.95);
  marimbaBajo(y, CRACK + 0.9, 40, 0.7);
}, [[CRACK + 0.45, DUR - 0.02, 0.05, -12]]));
hito('musica-corta', T.jala, 'silencio de golpe'); hito('musica-vuelve', t0V, 'vuelve la habanera'); hito('musica-cierre', CRACK + 0.5, 'dos notas Si–Mi');

// ── Mezcla ───────────────────────────────────────────────────────────────────────────────────────────────────────────
{ const rms = (x, a, b) => { let e = 0; const i0 = s.S(a), i1 = s.S(b); for (let i = i0; i < i1; i++) e += x[i] * x[i]; return Math.sqrt(e / (i1 - i0)); };
  const dB = (x) => (20 * Math.log10(x + 1e-9)).toFixed(1);
  for (const [n, a, b] of [['intro', 0, T.jala], ['explic', 20, 60], ['vuelta', T.desc, R0], ['cierre', CRACK, DUR]]) console.log('nivel', n, 'musica', dB(rms(bus.L, a, b)), 'fx', dB(rms(m.fx.L, a, b)), 'voz', dB(rms(N.capa.L, a, b)));
}
s.terminar({ narr: N, fx: m.fx, mus: bus });

const inic = Object.fromEntries(N.frases.map((f) => [f.h.linea.guion, +f.inicioHabla.toFixed(3)]));
fs.writeFileSync(path.join(DIR, 'hitos.json'), JSON.stringify({
  video: 'mar-salado', nota: 'segundos del video; mandan palabras.json para la voz y estos hitos para los efectos',
  duracion: +DUR.toFixed(3), congelado: +T.jala.toFixed(3), descongelado: +T.desc.toFixed(3), inicios: inic,
  sellos: { S1: +T.s1.toFixed(3), S2: +T.s2.toFixed(3), S3: +T.s3.toFixed(3), S4: +T.evapora.toFixed(3), exclamacion: +T.queda.toFixed(3), S5: +T.s5.toFixed(3), S6: +T.s6.toFixed(3) },
  remate: { pez: +R0.toFixed(3), tieso: +(R0 + 1.5).toFixed(3), intento: +(R0 + 2.2).toFixed(3), crack: +CRACK.toFixed(3), ultimoCristal: +(CRACK + 0.75).toFixed(3) },
  hitos: hitos.sort((a, b) => a.t - b.t),
}, null, 2));
console.log('DUR', DUR, 'inicios', JSON.stringify(inic));
