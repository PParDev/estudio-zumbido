// Sonido de "cebolla" (canal dudas, modo prueba): voz plancton (Qwen, velocidad natural), sonidos de Tilo, efectos,
// acordeón sintetizado en Si bemol mayor 4/4 a 104 negras por minuto, mezcla a -14 LUFS / -1 dBTP, palabras.json y hitos.json.
// Uso: node scripts/dudas/sonido-cebolla.cjs   (antes: voz con narrar_cinta_qwen.py -> public/audio/dudas/cebolla/voz-cruda;
//      lineas.json sale de scripts/dudas/cebolla-frases.json)
// Las frases se llaman como en el guion (N1, N2, N3, N5, N6, N8…N18; no hay N4 ni N7) y así quedan en palabras.json.
'use strict';
const fs = require('fs');
const path = require('path');
const { crearSonido } = require('./base-sonido.cjs');

const DIR = path.resolve(__dirname, '..', '..', 'public', 'audio', 'dudas', 'cebolla');
const FRASES = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'cebolla-frases.json'), 'utf8').replace(/^﻿/, ''));
const MED = JSON.parse(fs.readFileSync(path.join(DIR, 'voz-cruda', 'medidas.json'), 'utf8').replace(/^﻿/, ''));
const total = (id) => MED.medidas.find((m) => m.id === id.toLowerCase() && m.rate === 0).total;

// ── Inicios: los del guion, empujados si la voz real no cabe; la duración cuelga de N18 ──────────────────────────────
const GUION = [0.2, 4.6, 8.2, 12.0, 17.0, 23.4, 29.8, 33.4, 38.6, 44.0, 48.4, 54.0, 59.8, 65.4, 73.6, 81.6];
const inicios = [];
let fin = 0;
GUION.forEach((g, i) => {
  const t = Math.max(g, fin + (i ? 0.4 : 0));
  inicios.push(+t.toFixed(3));
  fin = t + total(FRASES[i][0]);
});
const DUR = Math.max(92, Math.round((inicios[15] + 10.4) * 30) / 30);
const s = crearSonido({ video: 'cebolla', dur: DUR, narr: FRASES.map(([id, tx], i) => [id, inicios[i], tx, DUR]), semilla: 5151 });
const { ef, ruido, estereo, NV, SR, TAU } = s;
const B = s.B;
const N = s.narrador();
const m = s.mesa(N);
const r = m.r;
const pw = m.pw;
const ST = m.s, EN = m.e; // inicio y fin de habla de cada frase (índice 0..15)

const hitos = [];
const hito = (id, t, que) => hitos.push({ id, t: +t.toFixed(3), que });
const E = (id, y, t, rel, pan = 0) => { m.pon(y, t, rel, pan); hito(id, t, id); };

// ── Momentos (tomados de la voz) ───────────────────────────────────────────────────────────────────────────────────
const T = {
  mm: EN[0] + 0.2, pregunta: EN[0] + 0.6, hm: ST[2] - 0.8, n3: ST[2], clang: EN[2] + 0.15,
  n5: ST[3], capas: pw(3, /^capas$/), cajitas: pw(3, /^cajitas$/),
  n6: ST[4], enzima1: pw(4, /^enzima$/), separadas: pw(4, /^separadas$/),
  n8: ST[5], rompen: pw(5, /^rompen$/), cambia: pw(5, /^cambia$/), segunda: pw(5, /^segunda$/), gas: pw(5, /^gas$/),
  n9: ST[6], ay: ST[7] - 0.8, n10: ST[7], ajo: pw(7, /^ajo$/), segunda2: pw(7, /^segunda$/),
  n11: ST[8], defensa: pw(8, /^defensa$/), morder: pw(8, /^morder$/), risa: ST[9] - 0.6,
  n12: ST[9], treinta: pw(9, /^treinta$/), n13: ST[10], escupe: pw(10, /^escupe$/), sesenta: pw(10, /^sesenta$/),
  glup: ST[11] - 0.6, n14: ST[11], cornea: pw(11, /^cornea$/), nervios: pw(11, /^nervios$/),
  n15: ST[12], alarma: pw(12, /^alarma$/), llave: pw(12, /^llave$/), lavar: pw(12, /^lavar$/),
  n16: ST[13], pica: pw(13, /^pica$/), lava: pw(13, /^lava$/), n17: ST[14], aire: pw(14, /^aire$/), enfriarla: pw(14, /^enfriarla$/),
  descongela: EN[14] + 0.4, n18: ST[15],
};
T.t6 = EN[13] + 0.1;
const R0 = T.n18 - 0.8;                    // igual que src/dudas/cebolla/video/tiempos.ts
const R = { avienta: R0, gota1: R0 + 1.6, gota2: R0 + 2.4, esconde: R0 + 3.2, reves: R0 + 3.9, ping: R0 + 4.6, quita: DUR - 4.2, huacal: DUR - 2.8, escurre: DUR - 2.2 };
const PING = []; // idéntico a tramosPing de actuacion.ts
PING.push({ t0: R.avienta, t1: R.avienta + 0.8, haciaElla: true }, { t0: R.reves, t1: R.reves + 0.6, haciaElla: false });
{ let t = R.ping, dur = 0.55, h = true; while (t + dur < R.quita - 0.05) { PING.push({ t0: t, t1: t + dur, haciaElla: h }); t += dur + 0.05; dur = Math.max(0.22, dur * 0.82); h = !h; } }

const mk = s.mk, ring = s.ring, barrido = s.barrido, mix2 = s.mix2;
const gate = (a, b) => (t) => (t >= a && t <= b ? 1 : 0);

// ── Sonidos de Tilo (vozTilo, sin palabras) ───────────────────────────────────────────────────────────────────────
const sorbido = () => { // inhalar con la nariz: aire que sube + un "mm" nasal chiquito
  const n = s.S(0.3), y = new Float32Array(n), x = barrido(ruido(n, r), 900, 3400, 1.2, (u) => u);
  for (let i = 0; i < n; i++) { const u = i / n; y[i] = 0.5 * x[i] * Math.min(1, i / s.S(0.03)) * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 0.6); }
  return mix2(y, s.vozTilo(0.25, [[0, 1.4, 'm', 0, 0.3], [0.05, 1.5, 'm', 0.7, 0.3], [0.2, 1.7, 'i', 0.5], [0.25, 1.7, 'i', 0]]), 0.5);
};
const hipo = () => s.vozTilo(0.2, [[0, 1.5, 'i', 0, 0.4], [0.025, 1.65, 'i', 0.9, 0.3], [0.1, 1.35, 'm', 0.7], [0.2, 1.2, 'm', 0]]); // sollozo corto
const TI = {
  T1: () => mix2(s.TILO_SONIDOS.T2(), sorbido(), 0.6),
  T2: () => s.vozTilo(0.5, [[0, 0.9, 'm', 0], [0.05, 0.95, 'm', 0.9], [0.2, 1.05, 'e', 0.9, 0.3], [0.45, 1.5, 'e', 0.7], [0.5, 1.5, 'e', 0]]),
  T3: () => s.vozTilo(0.55, [[0, 1.5, 'a', 0], [0.03, 1.65, 'a', 1], [0.2, 1.45, 'a', 0.9], [0.4, 1.1, 'e', 0.7], [0.55, 1.0, 'i', 0]]),
  T4: () => s.TILO_SONIDOS.T4(),
  T5: () => mix2(s.vozTilo(0.3, [[0, 1.2, 'u', 0], [0.03, 1.0, 'u', 1], [0.12, 0.6, 'o', 0.8], [0.3, 0.5, 'o', 0]]), ef.absorbe(), 0.5),
  T6: () => s.vozTilo(0.95, [[0, 1.3, 'a', 0, 0.3], [0.06, 1.45, 'a', 0.9, 0.3], [0.4, 1.35, 'a', 1, 0.4], [0.95, 1.0, 'a', 0, 0.5]]),
  T7: () => s.vozTilo(0.5, [[0, 1.4, 'u', 0], [0.05, 1.45, 'u', 0.95], [0.22, 1.0, 'i', 0.9], [0.5, 0.8, 'i', 0]]),
  T8: () => s.vozTilo(1.0, [[0, 1.1, 'o', 0, 0.6], [0.1, 1.15, 'o', 0.7, 0.8], [0.45, 0.95, 'o', 0.5, 1], [1.0, 0.7, 'o', 0, 1]]),
  T9: () => mix2(sorbido(), s.vozTilo(0.7, [[0, 0.9, 'm', 0], [0.1, 0.85, 'm', 0.7], [0.5, 0.7, 'm', 0.5], [0.7, 0.65, 'm', 0]]), 0.8),
};
const tilo = (id, t, rel = 8) => { m.pon(TI[id](), t, rel, 0.1); hito('Tilo ' + id, t, 'sonido de Tilo ' + id); };
const hip = (t, rel = 12) => m.pon(hipo(), t, rel, 0.1);

// ── Efectos propios ─────────────────────────────────────────────────────────────────────────────────────────────
const cric = () => { const y = mk(0.1); B.golpeSeco(y, 0, { f0: 1700, f1: 900, tau: 0.004, amp: 0.8 }); ring(y, 0, 2300, 0.01, 0.3); return y; }; // trinquete de la manivela
const chop = (rr) => { const y = mk(0.2); B.golpeSeco(y, 0, { f0: 260, f1: 130, tau: 0.03, amp: 0.7 }); B.rafaga(y, 0, rr, { tau: 0.03, amp: 0.4, bp: 900, q: 0.7 }); return y; };
const gota = () => { const y = mk(0.3); B.golpeSeco(y, 0, { f0: 1000, f1: 320, tau: 0.03, amp: 0.9 }); ring(y, 0.002, 1500, 0.05, 0.3); return y; };
const madera = () => { const y = mk(0.15); B.golpeSeco(y, 0, { f0: 1100, f1: 700, tau: 0.012, amp: 0.8 }); ring(y, 0, 1650, 0.02, 0.3); return y; };
const rodar = (dur, abajo = true) => { // cortina metálica enrollable
  const n = s.S(dur), z = ruido(n, r), y = new Float32Array(n);
  const b = barrido(z, abajo ? 260 : 400, abajo ? 1100 : 900, 1.3, (u) => u);
  for (let i = 0; i < n; i++) { const t = i / SR; y[i] = b[i] * (0.55 + 0.45 * Math.sin(TAU * (22 + 14 * (abajo ? t / dur : 1 - t / dur)) * t)) * Math.min(1, t / 0.08, (dur - t) / (abajo ? 0.02 : 0.15)); }
  return y;
};
const clang = () => {
  const y = mk(1.6);
  B.golpeSeco(y, 0, { f0: 200, f1: 70, tau: 0.08, amp: 1 });
  B.rafaga(y, 0, r, { tau: 0.03, amp: 0.8, bp: 2400, q: 0.5 });
  [[300, 0.5, 0.5], [760, 0.35, 0.4], [1190, 0.3, 0.3], [1830, 0.2, 0.2], [2610, 0.14, 0.12]].forEach(([f, tau, a]) => ring(y, 0.002, f, tau * 1.4, a));
  return y;
};
const campana = () => { // ¡riiing! corto, de campanilla de alarma que vibra
  const y = mk(0.95);
  [[1480, 0.5], [2210, 0.35], [3330, 0.25]].forEach(([f, a]) => ring(y, 0, f, 0.4, a));
  for (let i = 0; i < y.length; i++) y[i] *= 0.55 + 0.45 * Math.sin(TAU * 27 * (i / SR)) ** 2;
  return y;
};
const chorro = (dur) => { const n = s.S(dur), z = ruido(n, r), y = barrido(z, 1800, 3200, 0.9, (u) => u); for (let i = 0; i < n; i++) y[i] *= Math.min(1, i / s.S(0.1), (n - i) / s.S(0.2)) * (0.8 + 0.2 * Math.sin(TAU * 13 * i / SR)); for (let k = 0; k < dur * 14; k++) ring(y, r() * (dur - 0.1), 700 + r() * 600, 0.02, 0.3); return y; };
const mordisco = () => { const y = mk(0.3); B.golpeSeco(y, 0, { f0: 420, f1: 190, tau: 0.02, amp: 1 }); B.rafaga(y, 0, r, { tau: 0.012, amp: 0.5, bp: 2800, q: 0.8 }); B.golpeSeco(y, 0.07, { f0: 330, f1: 160, tau: 0.02, amp: 0.8 }); return y; };
const puf = () => { const y = mk(0.4), z = barrido(ruido(s.S(0.3), r), 1400, 500, 0.9, (u) => u); for (let i = 0; i < z.length; i++) y[i] = z[i] * Math.exp(-i / SR / 0.07); B.golpeSeco(y, 0, { f0: 200, f1: 90, tau: 0.04, amp: 0.7 }); return y; };
const plinkSube = (f) => { const y = mk(0.2); ring(y, 0, f, 0.03, 0.8); ring(y, 0, f * 2.01, 0.015, 0.3); return y; };
const murmullo = (dur) => { // voces lejanas sin palabras: ruido con formantes y sílabas que van y vienen
  const n = s.S(dur), y = new Float32Array(n);
  for (const [f, q, ritmo] of [[480, 0.7, 3.1], [1250, 0.8, 4.3], [380, 0.6, 2.2]]) {
    const z = ruido(n, r); s.bp(z, f, q);
    const k = Math.ceil(dur * 8) + 2, v = Array.from({ length: k }, () => Math.pow(r(), 2));
    for (let i = 0; i < n; i++) { const u = (i / SR) * 8, j = Math.floor(u), a = v[j] + (v[j + 1] - v[j]) * (u - j); y[i] += z[i] * a * (0.6 + 0.4 * Math.sin(TAU * ritmo * i / SR)); }
  }
  return y;
};
const gorgoteo = (dur) => { const y = mk(dur); for (let k = 0; k < dur * 9; k++) { const t0 = r() * (dur - 0.12), f = 300 + r() * 300; for (let i = 0; i < s.S(0.1); i++) { const t = i / SR; y[s.S(t0) + i] += 0.5 * Math.exp(-t / 0.03) * Math.sin(TAU * (f + 1800 * t) * t); } } return y; };

// ── Escena por escena ───────────────────────────────────────────────────────────────────────────────────────────
// 1–2: marchanta, molino, lágrimas de Tilo
m.fondo(murmullo(T.clang + 0.2), 0, 30, [[0, 0], [0.4, 1], [T.clang - 0.01, 1], [T.clang, 0]]);
for (let t = 0.3; t < 7.8; t += 0.24) m.pon(cric(), t, 26, -0.3);
for (let t = 0.8; t < 7.8; t += 0.5) m.pon(chop(r), t, 28, -0.3);
m.pon(sorbido(), 1.9, 16, 0.1); hip(2.15, 14); hip(2.55, 14); hip(2.95, 15); hito('lagrimas', 2.0, 'saltan los dos chorritos');
tilo('T1', T.mm); E('boing-?', ef.boing(260, 620, 0.35, 0.25), T.mm + 0.1, 12);
E('golpe-pregunta', ef.sello(r, 0.5), T.pregunta, 12);
// 4: revisa la cebolla (sin tocarse los ojos)
m.pon(ef.roceCeramica(), T.n2 + 1.2, 28); m.pon(ef.tic(false), T.n2 + 2.0, 30); hip(T.hm - 1.0, 15);
tilo('T2', T.hm);
// 5: baja la cortina y se congela
m.pon(ef.tocPlato(), T.n3 + 0.4, 18); m.pon(ef.saltito(r), T.n3 + 0.95, 14);
{ const tr = Math.min(T.n3 + 1.5, T.clang - 0.9); m.pon(rodar(T.clang - tr, true), tr, 13); }
E('clang', clang(), T.clang, 5); E('congelado', ef.congelado(r), T.clang + 0.02, 11); hito('silencio-de-golpe', T.clang, 'se corta la musica y el murmullo');
// 6: congelado
m.fondo(ef.zumbidoCongelado(2.4, r), T.clang + 0.3, 27, [[0, 0], [0.5, 1], [1.4, 1], [2.4, 0]]);
E('tin-lagrima', s.ef.tin(2637, 0.3, 1), T.clang + 1.25, 21);
// 7: capas y cajitas → huacal de gis
m.pon(ef.rasgado(r, 0.5, 1), T.capas - 0.1, 24); m.pon(ef.tin(1976, 0.16), T.capas + 0.1, 24); m.pon(ef.tin(2349, 0.16), T.capas + 0.3, 24);
for (let k = 0; k < 4; k++) m.pon(ef.tin(1760 + 300 * k, 0.1), T.cajitas - 0.4 + 0.18 * k, 25);
const aterriza = T.cajitas + 1.4;
E('huacal-cae', ef.plopSeco(), aterriza, 9); hito('huacal-cae', aterriza, 'golpe hueco: cae el huacal de gis');
// 8: bolitas y maquinita 1
for (let k = 0; k < 6; k++) m.pon(ef.rebote(1400 + 220 * (k % 3), 0.5), T.n6 + 0.5 + 0.32 * k, 27);
m.pon(ef.rebote(520, 1), T.separadas - 1.6, 16); m.pon(ef.rebote(480, 1), T.separadas - 0.2, 16);
for (let t = T.enzima1; t < T.n8 - 0.3; t += 0.31) m.pon(ef.tic(Math.round(t * 3) % 2 === 0), t, 29);
// 9: se rompe, dos enzimas
E('crujido-gis', mix2(ef.rasgado(r, 0.5, 1), ef.plopSeco(), 0.5), T.rompen - 0.05, 13);
E('ñam-ptu', mix2(ef.boing(220, 90, 0.3, 0.2), puf(), 0.5), T.cambia, 15);
E('boing-fsss', mix2(ef.boing(300, 700, 0.35, 0.3), puf(), 0.6), T.segunda - 0.3, 13);
E('S1', ef.sello(r, 1), T.segunda, 7);
for (let k = 0; k < 3; k++) m.pon(s.ef.boing(500 + 80 * k, 900, 0.2, 0.2), T.gas + 0.25 * k, 22);
// 10: nubecita pasa frente a Tilo
tilo('T3', T.ay);
// 11: ajo
E('tache', ef.rasgado(r, 0.3, 1), T.segunda2 - 0.2, 15); m.pon(ef.tin(1500, 0.1), T.segunda2 + 0.2, 22);
// 12: conejito
E('mordisco', mordisco(), T.morder - 0.3, 15); E('puf-conejo', puf(), T.morder, 14);
for (let k = 0; k < 4; k++) m.pon(s.ef.saltito(r), T.morder + 0.4 + 0.3 * k, 22 + 2 * k, 0.4 + 0.1 * k);
tilo('T4', T.risa);
// 13: reloj y nube
for (let t = T.n12 + 0.4, k = 0; t < T.n13 - 0.3; t += 0.5, k++) m.pon(madera(), t, 20);
E('nube-fuuu', ef.whoosh(r, 1.8, 380, 1500, 1.2, 0.6), T.treinta - 0.3, 18); E('S2', ef.sello(r, 1), T.treinta, 7);
// 14: capa globo, gotitas, regla
E('pfssht', ef.whoosh(r, 0.35, 1500, 6000, 1.3, 0.3), T.escupe - 0.15, 12);
for (let k = 0; k < 9; k++) m.pon(plinkSube(1400 * Math.pow(1.09, k)), T.escupe + 0.1 + 0.19 * k, 24 - k * 0.4, -0.3 + 0.07 * k);
E('S3', ef.sello(r, 1), T.sesenta, 7); tilo('T5', T.glup);
// 15: ojo y nervios
for (let k = 0; k < 6; k++) m.pon(ef.palomita(1800 + 150 * (k % 3)), T.nervios + 0.12 * k, 23 - (k % 2) * 2, -0.4 + 0.15 * k);
hito('nervios-rojos', T.nervios, 'palomitas de nervio');
// 16: alarma y llave
E('campana', campana(), T.alarma, 11); m.pon(ef.resbalon(r), T.llave - 0.2, 20); m.pon(ef.tic(true), T.llave + 0.4, 24);
E('chorro-agua', chorro(Math.max(1.2, T.n16 - T.lavar - 0.1)), T.lavar, 17); m.pon(gorgoteo(1.5), T.lavar + 0.4, 22);
// 17–18: respuesta
E('boing-!', ef.boing(300, 900, 0.4, 0.2), T.pica - 0.05, 9);
E('S4', ef.sello(r, 2), T.pica, 4); E('S4-chico', ef.sello(r, 0.7), T.lava, 11);
tilo('T6', T.t6, 8);
// 19: trucos
E('viento-gis', ef.whoosh(r, 1.1, 350, 1800, 1.2, 0.5), T.aire - 0.2, 20); m.pon(ef.tin(3951, 0.3, 0.8), T.enfriarla + 0.3, 25); m.pon(ef.destello(), T.enfriarla + 0.4, 29);
// 20: descongelado
E('descongelado', ef.descongelado(r), T.descongela - 0.4, 9);
m.pon(rodar(0.9, false), T.descongela - 0.9, 17);
m.fondo(murmullo(R0 + 1.2 - T.descongela), T.descongela, 29, [[0, 0], [0.5, 1], [R0 + 0.9 - T.descongela, 1], [R0 + 1.2 - T.descongela, 0]]);
m.pon(gota(), T.descongela + 0.3, 20);
for (let t = T.descongela + 0.2; t < R0 + 0.9; t += 0.24) m.pon(cric(), t, 26, -0.3);
// 21–22: remate. Aventones = apretones del fuelle (en la música); aquí: aire, gotas de la marchanta y sollozos de Tilo
PING.forEach((tr) => {
  m.pon(ef.whoosh(r, 0.2, 500, 2800, 1.3, 0.4), tr.t0, 20, tr.haciaElla ? 0.3 : -0.3);
  if (tr.haciaElla) m.pon(gota(), tr.t1 + 0.12, 15, 0.45); else hip(tr.t1 + 0.05, 13);
});
hito('aventones', R.avienta, 'primer aventon');
m.pon(gota(), R.gota1, 14, 0.45); m.pon(gota(), R.gota2, 14, 0.45); hito('gotas', R.gota1, 'plic de la marchanta');
tilo('T7', R.esconde + 0.2);
// 23: la marchanta le quita el aventador
m.pon(madera(), R.quita + 0.15, 17); m.pon(ef.whoosh(r, 0.9, 1400, 400, 1.2, 0.3), R.quita + 0.3, 22);
tilo('T8', R.quita + 0.8);
// 24: huacal de cebollas y fin
E('huacal-golpe', ef.choqueLampara(r), R.huacal, 11); hito('huacal-golpe', R.huacal, 'golpe sordo del huacal');
m.fondo(murmullo(DUR - R.huacal), R.huacal, 31, [[0, 0], [0.8, 1], [DUR - R.huacal - 0.2, 1], [DUR - R.huacal, 0.3]]);
for (let t = R.huacal + 0.5; t < DUR - 0.1; t += 0.26) m.pon(cric(), t, 26, -0.3);
E('remolino-escurrido', ef.boing(600, 200, 0.4, 0.15), R.escurre, 16);
tilo('T9', R.escurre + 0.6, 8);

// ── Música: acordeón sintetizado, Si bemol mayor, 4/4, 104 negras por minuto ──────────────────────────────────────
const BEAT = 60 / 104;
const TABLA = (() => { const n = 2048, w = new Float32Array(n); for (let k = 1; k <= 9; k++) { const a = (k % 2 ? 1 : 0.65) / Math.pow(k, 1.05); for (let i = 0; i < n; i++) w[i] += a * Math.sin((TAU * k * i) / n + 0.3 * k); } let mx = 0; w.forEach((v) => { mx = Math.max(mx, Math.abs(v)); }); return w.map((v) => v / mx); })();
const tab = (p) => { const i = Math.floor(p) & 2047, f = p - Math.floor(p); return TABLA[i] + (TABLA[(i + 1) & 2047] - TABLA[i]) * f; };
/** lengüeta de acordeón: 3 voces apenas desafinadas (musette), trémolo del fuelle, ataque y soltado; g0→g1 = semitonos de deslizamiento */
function acc(y, t0, midi, amp, dur, o = {}) {
  const { rel = 0.07, g0 = 0, g1 = 0, tremD = 0.07, atk = 0.025, swell = 0 } = o;
  const s0 = s.S(t0), n = Math.min(s.S(dur + rel), y.length - s0);
  if (n <= 0) return;
  const f0 = s.instr.nota(midi);
  let p1 = 0, p2 = 0, p3 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, u = Math.min(1, t / Math.max(dur, 1e-3));
    const f = f0 * Math.pow(2, (g0 + (g1 - g0) * u) / 12) * (1 + 0.003 * Math.sin(TAU * 5.4 * t) * Math.min(1, t / 0.3));
    const inc = (f * 2048) / SR;
    p1 += inc; p2 += inc * 1.0052; p3 += inc * 0.9948;
    const v = (tab(p1) + 0.8 * tab(p2) + 0.8 * tab(p3)) / 2.6;
    const env = Math.min(1, t / atk) * (t < dur ? 1 : Math.max(0, 1 - (t - dur) / rel)) * (swell ? 0.45 + 0.55 * Math.min(1, t / (dur * swell)) : 1);
    y[s0 + i] += amp * env * (1 - tremD * (0.5 + 0.5 * Math.sin(TAU * 5.3 * t))) * v;
  }
}
const acorde = (y, t0, midis, amp, dur, o) => midis.forEach((x) => acc(y, t0, x, amp / Math.sqrt(midis.length), dur, o));
function aire(y, t0, dur, amp, fa = 700, fb = 1400) { // el fuelle respira: aire sin notas
  const n = s.S(dur), x = barrido(ruido(n, r), fa, fb, 0.8, (u) => u), s0 = s.S(t0);
  for (let i = 0; i < n && s0 + i < y.length; i++) y[s0 + i] += amp * x[i] * Math.pow(Math.sin(Math.PI * i / n), 2);
}
const BB = [58, 62, 65], F7 = [57, 60, 63];
/** El motivo de 8 notas: sube fa–si♭–re–fa y baja por medios tonos mi♭–re–re♭–do, cae en si♭. d = duración de la corchea. */
function motivo(y, t0, d, o = {}) {
  const { amp = 1, stac = 0.85, final = 6, extra = 0 } = o;
  [65, 70, 74, 77].forEach((nn, k) => acc(y, t0 + k * d, nn, 0.9 * amp, d * stac, { atk: 0.015, rel: 0.05 }));
  [75, 74, 73, 72].forEach((nn, k) => acc(y, t0 + (4 + k) * d, nn, 0.85 * amp, d * (k === 3 ? 0.98 : 0.95), { atk: 0.02, g0: 0.05, g1: -0.3 - extra, rel: 0.05 })); // el "moqueo"
  acc(y, t0 + 8 * d, 70, 1.0 * amp, d * final, { atk: 0.03, rel: 0.12, tremD: 0.1 });
}
/** Acompañamiento de un compás: bajo en 1 y 3, acorde cortito en 2 y 4 (cadencia si♭ → fa7 en la 2ª mitad si `dom`) */
function compas(y, t0, beat, dom, amp = 1, corto = 0.14) {
  acc(y, t0, 46, 0.75 * amp, beat * 0.55, { atk: 0.01, rel: 0.05 });
  acorde(y, t0 + beat, BB, 0.5 * amp, corto, { atk: 0.01, rel: 0.04 });
  acc(y, t0 + 2 * beat, dom ? 41 : 53, 0.7 * amp, beat * 0.55, { atk: 0.01, rel: 0.05 });
  acorde(y, t0 + 3 * beat, dom ? F7 : BB, 0.5 * amp, corto, { atk: 0.01, rel: 0.04 });
}
const capa = (build, segs) => { const y = new Float32Array(NV); build(y); return s.busMusica(y, segs); };
const bus = estereo(NV);
const sumar = (c) => s.sumar(bus, c);

// 0 → ¡CLANG!: el motivo en bucle (compás 1: motivo; compás 2: cae en si♭ y respira)
sumar(capa((y) => {
  const comp = 8 * BEAT / 2; // 4 negras = 1 compás
  for (let b = 0; b * comp < T.clang + 0.2; b++) {
    const t0 = b * comp;
    if (b % 2 === 0) { motivo(y, t0, BEAT / 2, { final: 5 }); compas(y, t0, BEAT, true); }
    else { compas(y, t0, BEAT, false, 0.9); aire(y, t0 + 1.3 * BEAT, 0.9 * BEAT, 0.05, 600, 1100); }
  }
}, [[0, T.clang, 0.012, -15]]));

// explicación: fuelle respirando en 1 y 3 + tic de madera en 2 y 4, muy bajo (desde 12.0 hasta la respuesta)
sumar(capa((y) => {
  for (let k = Math.ceil(T.n5 / BEAT); k * BEAT < T.pica; k++) {
    const t = k * BEAT;
    if (k % 2 === 0) aire(y, t - 0.05, 1.7 * BEAT, 0.08 + (Math.abs(t - T.segunda2 - 0.4) < 0.3 ? 0.1 : 0), 600, 1200);
    else { B.golpeSeco(y, t, { f0: 1100, f1: 700, tau: 0.012, amp: 0.5 }); ring(y, t, 1650, 0.02, 0.18); }
  }
  aire(y, T.segunda2 + 0.35, 0.9, 0.35, 500, 1500); // el ajo: el fuelle sube, sin melodía
}, [[T.n5, T.pica - 0.03, 0.15, -23]]));

// respuesta: acorde completo de si♭ mayor (y su cola hasta N17)
sumar(capa((y) => {
  const dur = Math.max(2.6, T.n17 - T.pica - 1.1);
  aire(y, T.pica - 0.04, 0.4, 0.12, 900, 2400);
  acc(y, T.pica, 34, 0.6, dur, { atk: 0.05, rel: 1.0, tremD: 0.12 });
  acc(y, T.pica, 46, 0.7, dur, { atk: 0.05, rel: 1.0, tremD: 0.12 });
  acorde(y, T.pica, [58, 62, 65, 70, 74, 77], 1.3, dur, { atk: 0.05, rel: 1.0, tremD: 0.12 });
}, [[T.pica - 0.03, T.n17 - 0.02, 1.0, -14]]));

const t0S = T.descongela - 0.1;
// descongelado: regresa el motivo, más juguetón (corto y a prisa: cabe antes del primer aventón)
sumar(capa((y) => {
  const d = 0.1, t0 = T.descongela - 0.1;
  motivo(y, t0, d, { stac: 0.55, final: 0.6, extra: 0.1 });
  [0, 4, 8].forEach((k) => acc(y, t0 + k * d, 46, 0.7, d * 1.5, { atk: 0.01, rel: 0.04 }));
  [2, 6].forEach((k) => acorde(y, t0 + k * d, BB, 0.4, d * 0.8, { atk: 0.01, rel: 0.03 }));
}, [[t0S, R0 + 0.9, 0.25, -15]]));

// remate: cada aventón es un apretón del fuelle (uaaa al ir, uiii al volver), acelerando
sumar(capa((y) => {
  PING.forEach((tr) => {
    const d = Math.max(0.18, tr.t1 - tr.t0);
    if (tr.haciaElla) acorde(y, tr.t0, [58, 62, 65], 1.2, d * 0.9, { atk: 0.04, rel: 0.1, g0: 0.8, g1: -2.8, swell: 0.4, tremD: 0.18 });
    else acorde(y, tr.t0, [58, 62, 65, 70], 1.2, d * 0.9, { atk: 0.04, rel: 0.1, g0: -2, g1: 3.5, swell: 0.4, tremD: 0.18 });
    aire(y, tr.t0, d, 0.1, 800, tr.haciaElla ? 400 : 1800);
  });
}, [[R0 - 0.05, R.quita - 0.1, 0.2, -10]]));

// cierre: el motivo una vez, lento; su bajada de medios tonos cae con el sorbido de Tilo (T9) y cierra en si♭
sumar(capa((y) => {
  const tD = R.escurre + 0.6, d = 0.3;
  const t0 = tD - 4 * d;
  [65, 70, 74, 77].forEach((nn, k) => acc(y, t0 + k * d, nn, 0.85, d * 0.9, { atk: 0.02, rel: 0.06 }));
  [75, 74, 73, 72].forEach((nn, k) => acc(y, tD + k * d, nn, 0.85, d * 0.95, { atk: 0.03, g0: 0.05, g1: -0.4, rel: 0.06 }));
  const tF = tD + 4 * d, durF = Math.max(0.3, DUR - 0.12 - tF);
  acorde(y, tF, [58, 70], 1.0, durF, { atk: 0.03, rel: 0.1, tremD: 0.1 });
  acc(y, tF, 46, 0.6, durF, { atk: 0.03, rel: 0.1 });
  acc(y, t0, 46, 0.6, 0.5, { rel: 0.05 }); acc(y, tD, 41, 0.6, 0.5, { rel: 0.05 });
  hito('cierre-bajada', tD, 'bajada de medios tonos con el sorbido'); hito('cierre-si-bemol', tF, 'cierra en si bemol');
}, [[R.huacal + 0.15, DUR - 0.02, 0.05, -12]]));

hito('motivo-vuelve', T.descongela, 'regresa el motivo');
hito('acorde-completo', T.pica, 'acorde de si bemol mayor');
hito('musica-corta', T.clang, 'silencio de golpe');

// ── Mezcla ───────────────────────────────────────────────────────────────────────────────────────────────────────
{ const rms = (x, a, b) => { let e = 0; const i0 = s.S(a), i1 = s.S(b); for (let i = i0; i < i1; i++) e += x[i] * x[i]; return Math.sqrt(e / (i1 - i0)); };
  const dB = (x) => (20 * Math.log10(x + 1e-9)).toFixed(1);
  for (const [n, a, b] of [['intro', 0, T.clang], ['explic', 17, 60], ['acorde', T.pica, T.n17], ['remate', R0, R.quita], ['cierre', R.huacal, DUR]]) console.log('nivel', n, 'musica', dB(rms(bus.L, a, b)), 'fx', dB(rms(m.fx.L, a, b)), 'voz', dB(rms(N.capa.L, a, b)));
}
s.terminar({ narr: N, fx: m.fx, mus: bus });

const inic = Object.fromEntries(N.frases.map((f) => [f.h.linea.guion, +f.inicioHabla.toFixed(3)]));
fs.writeFileSync(path.join(DIR, 'hitos.json'), JSON.stringify({
  video: 'cebolla', nota: 'segundos del video; mandan palabras.json para la voz y estos hitos para los efectos',
  duracion: +DUR.toFixed(3), clang: +T.clang.toFixed(3), descongelado: +T.descongela.toFixed(3), inicios: inic,
  sellos: { S1: +T.segunda.toFixed(3), S2: +T.treinta.toFixed(3), S3: +T.sesenta.toFixed(3), S4: +T.pica.toFixed(3), 'S4-chico': +T.lava.toFixed(3) },
  remate: R, ping: PING.map((p) => ({ t0: +p.t0.toFixed(3), t1: +p.t1.toFixed(3), haciaElla: p.haciaElla })),
  hitos: hitos.sort((a, b) => a.t - b.t),
}, null, 2));
console.log('DUR', DUR, 'inicios', JSON.stringify(inic));
