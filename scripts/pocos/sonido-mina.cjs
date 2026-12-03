// Sonido de pocos · mina (prueba). Sobre scripts/pocos/base-sonido.cjs; lo que no está en la base se hace aquí.
// Los tiempos salen de la voz (voz-cruda/medidas.json, Rate 1): frases corridas con ~0.3 s entre ellas y un solo
// silencio de 2.5 s entre N13 y N14. Uso: node scripts/pocos/sonido-mina.cjs [--sin-ffmpeg]
'use strict';
const fs = require('fs');
const path = require('path');
const { crearSonido } = require('./base-sonido.cjs');

const DIR = path.resolve(__dirname, '..', '..', 'public', 'audio', 'pocos', 'mina');
const med = JSON.parse(fs.readFileSync(path.join(DIR, 'voz-cruda', 'medidas.json'), 'utf8').replace(/^﻿/, ''));
const IDS = Array.from({ length: 17 }, (_, i) => `n${i + 1}`);
const voz = (id) => med.medidas.find((m) => m.id === id && m.rate === 1).voz;

// ── Plan de tiempos ─────────────────────────────────────────────────────────────────────────────────────────────
const GAP = [0.3, 0.28, 0.32, 0.3, 0.26, 0.34, 0.3, 0.28, 0.32, 0.3, 0.27, 0.33, 0.3, 0.3, 0.28, 0.3];
const T = {}; // id → [inicio, fin]
let t = 0.2;
IDS.forEach((id, k) => {
  const d = voz(id) + 0.03;
  T[id] = [t, t + d];
  if (id === 'n1') t += d + 0.2 + 0.6 + 0.25; // clic, negro y pitido de la cámara
  else if (id === 'n13') t += d + 2.5; // el momento
  else t += d + (GAP[k] ?? 0.3);
});
const T_CLIC = T.n1[1] + 0.2, T_PIT = T_CLIC + 0.6;
const T_SIL = [T.n13[1], T.n14[0]];
const DUR = +(T.n17[1] + 3).toFixed(2);
console.log(`Plan: clic ${T_CLIC.toFixed(2)}, pitido ${T_PIT.toFixed(2)}, silencio ${T_SIL[0].toFixed(2)}–${T_SIL[1].toFixed(2)}, DUR ${DUR}`);

const s = crearSonido({
  video: 'mina', dur: DUR,
  narr: IDS.map((id) => [id.toUpperCase(), T[id][0], T[id][1] + 0.35]),
  prohibido: [{ que: 'negro de cámara', a: T_CLIC - 0.02, b: T_PIT }],
  tramosLugar: [[0, T_CLIC, 0.003, 0.03], [T_PIT, DUR, 0.003, 0.002]],
});
const narr = s.narrador();
const { B, NV, SR, S, db, azar, ruido, lp, bp, estereo, mono2, lineal, colocar } = s;
const pw = (id, rx, def) => narr.palabraT(id, rx, def);
const ini = (id) => narr.frases.find((f) => f.h.linea.guion === id.toUpperCase()).inicioHabla;
const fin = (id) => narr.frases.find((f) => f.h.linea.guion === id.toUpperCase()).finHabla;

// Momentos de la imagen
const T_CAE = fin('N3') - 0.2; // empieza a caer
const T_FRENO = ini('N8') + 0.2; // se detiene
const T_FRENTE = ini('N11');
const T_MANO = pw('N12', /mano/, ini('N12'));
const T_FRIO = ini('N14');
const T_FIN = fin('N17');

// ── Ambientes ───────────────────────────────────────────────────────────────────────────────────────────────────
const capa = (bus, tabla, nivelDb, a, b) => { s.aplicarGanancia(bus, tabla); s.normalizarCapa(bus, nivelDb, a, b); return bus; };

// Adelanto: enfriador lejano y goteo (el goteo va en el foley)
const enfri = capa(s.capas.zumbido(11, { f0: 170, armonicos: [[1, 1], [2, 0.4]], aire: 900, bpHz: 2200, tonal: 340 }),
  [[0, 0], [0.2, 1], [T_CLIC, 1], [T_PIT, 0], [T_FRENTE - 0.5, 0], [T_FRENTE + 1.5, 0.45], [T_FRIO - 0.3, 0.4], [T_FRIO + 0.8, 1], [T_FIN + 1, 1], [DUR, 0]], -27, T_FRIO + 1, T_FIN);
// Boca del tiro: máquina grave y viento de afuera
const maquina = capa(s.capas.zumbido(23, { f0: 52, armonicos: [[1, 1], [2, 0.6], [3, 0.3]], aire: 260, bpHz: 600, tonal: 104 }),
  [[T_PIT, 0], [T_PIT + 0.4, 1], [T_CAE, 1], [T_CAE + 2, 0.15], [T_CAE + 4, 0]], -26, T_PIT + 1, T_CAE - 1);
const vientoTiro = capa(s.capas.viento([[T_PIT, 0], [T_PIT + 0.5, 0.8], [T_CAE, 0.8], [T_CAE + 1.5, 0]], 31, { interior: false }),
  [[0, 1]], -29, T_PIT + 1, T_CAE - 1);
// Jaula: rugido de cables, aire que corre y malla que vibra
const jaula = (() => {
  const r = azar(41), out = estereo(NV);
  for (const x of [out.L, out.R]) {
    const g = ruido(NV, r); lp(g, 210, 0.8);
    const m = ruido(NV, r); bp(m, 650, 0.6);
    const a = ruido(NV, r); bp(a, 1700, 0.5);
    const v = ruido(NV, r); bp(v, 2600, 1.3);
    for (let i = 0; i < NV; i++) {
      const tt = i / SR;
      const e = lineal([[T_CAE - 0.3, 0], [T_CAE + 1.2, 1], [T_FRENO - 2.2, 1], [T_FRENO, 0.35], [T_FRENO + 1.2, 0.04], [T_FRENO + 2, 0]], tt);
      if (e <= 0) continue;
      const vib = 0.5 + 0.5 * Math.sin(2 * Math.PI * 27 * tt) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.7 * tt));
      x[i] = e * (1.0 * g[i] * (0.8 + 0.4 * Math.sin(2 * Math.PI * 0.9 * tt)) + 0.55 * m[i] + 0.7 * a[i] * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.31 * tt)) + 0.3 * v[i] * vib);
    }
  }
  return capa(out, [[0, 1]], -17, T_CAE + 2, T_FRENO - 2.5);
})();
// Galería y frente: ventilador lejano
const ventilador = capa(s.capas.zumbido(53, { f0: 96, armonicos: [[1, 1], [2, 0.5], [4, 0.25]], aire: 420, bpHz: 900, tonal: 192 }),
  [[T_FRENO, 0], [T_FRENO + 1.5, 0.6], [T_FRENTE, 1], [T_FIN + 1, 1], [DUR, 0]], -33, T_FRENO + 3, T_FIN);
// Aire de la galería / frente (cuerpo del lugar): roce de aire en banda baja
const aire = capa(s.capas.viento([[T_FRENO, 0], [T_FRENO + 1.5, 0.3], [T_FRENTE, 0.45], [DUR, 0.45]], 61, { interior: true }),
  [[0, 1]], -35, T_FRENO + 3, T_FIN);

// Siseo del aire frío (nuevo): chorro con neblina, sube cuando dice "frío"
const siseoFrio = (() => {
  const r = azar(71), out = estereo(NV);
  for (const [k, x] of [out.L, out.R].entries()) {
    const a = ruido(NV, r); bp(a, 2800 + 300 * k, 0.5);
    const b = ruido(NV, r); bp(b, 5200, 0.7);
    for (let i = 0; i < NV; i++) {
      const tt = i / SR;
      const e = lineal([[T_FRIO - 0.4, 0], [T_FRIO + 0.4, 0.7], [ini('N15'), 1], [T_FIN + 0.8, 1], [T_FIN + 1.8, 0]], tt);
      x[i] = e * (a[i] * (0.85 + 0.15 * Math.sin(2 * Math.PI * 0.4 * tt)) + 0.4 * b[i]);
    }
  }
  return capa(out, [[0, 1]], -26, T_FRIO + 1, T_FIN);
})();

// ── Efectos ─────────────────────────────────────────────────────────────────────────────────────────────────────
const foley = estereo(NV);
const f = s.foley(foley, 1207);
const { r: R } = f;
const TORRE = s.salas.TORRE, CHICA = s.salas.CHICA;

// Nuevos (no están en la base)
const reja = (rr, dur) => { // reja de malla que corre: traqueteo metálico con resonancias
  const y = new Float32Array(S(dur + 0.4));
  const n = Math.round(dur * 55);
  for (let j = 0; j < n; j++) {
    const tj = (j / n) * dur * (0.9 + 0.1 * rr());
    B.rafaga(y, tj, rr, { tau: 0.008, amp: 0.3 + 0.5 * rr(), bp: 2400 + 1600 * rr(), q: 1 });
    if (j % 5 === 0) B.golpeSeco(y, tj, { f0: 300 + 200 * rr(), f1: 200, tau: 0.02, amp: 0.25 });
  }
  s.ef.ring(y, 0, 1650, 0.25, 0.1);
  s.ef.ring(y, 0, 2900, 0.18, 0.07);
  B.golpeSeco(y, dur, { f0: 400, f1: 220, tau: 0.03, amp: 0.8 }); // tope
  B.rafaga(y, dur, rr, { tau: 0.015, amp: 0.7, bp: 2000, q: 0.8 });
  s.ef.ring(y, dur, 1200, 0.2, 0.25);
  return y;
};
const campana = (rr) => { // campana de señal: golpe de metal con parciales inarmónicos
  const y = new Float32Array(S(2.2));
  B.rafaga(y, 0, rr, { tau: 0.004, amp: 0.5, bp: 3200, q: 1 });
  for (const [fr, tau, a] of [[780, 0.55, 0.5], [1250, 0.4, 0.35], [1980, 0.28, 0.3], [2760, 0.2, 0.18], [3410, 0.12, 0.1]]) s.ef.ring(y, 0.001, fr * (1 + 0.004 * (rr() - 0.5)), tau, a);
  return y;
};
const pasoTierra = (rr) => { // bota en tierra húmeda: golpe sordo y chasquido de barro
  const y = new Float32Array(S(0.45));
  B.golpeSeco(y, 0, { f0: 140 + 20 * rr(), f1: 65, tau: 0.045, amp: 1 });
  B.rafaga(y, 0, rr, { tau: 0.04, amp: 0.55, lp: 650 });
  B.rafaga(y, 0.03 + 0.03 * rr(), rr, { tau: 0.025, amp: 0.22, bp: 1500, q: 0.8 });
  B.rafaga(y, 0.12, rr, { tau: 0.015, amp: 0.08 + 0.08 * rr(), bp: 2600, q: 1.2 });
  return y;
};
const gota = (rr) => { // gota que cae en un charco
  const y = new Float32Array(S(0.35));
  const f0 = 1500 + 900 * rr();
  let ph = 0;
  for (let i = 0; i < y.length; i++) { const u = i / SR; ph += (2 * Math.PI * f0 * (1 + 1.4 * Math.exp(-u / 0.012))) / SR; y[i] = Math.sin(ph) * Math.exp(-u / 0.022) * Math.min(1, u / 0.0008); }
  B.rafaga(y, 0, rr, { tau: 0.003, amp: 0.25, bp: 3500, q: 1 });
  return y;
};
const guanteRoca = (rr) => { // guante apoyado en roca mojada
  const y = new Float32Array(S(0.6));
  B.golpeSeco(y, 0, { f0: 120, f1: 70, tau: 0.03, amp: 0.8 });
  B.rafaga(y, 0, rr, { tau: 0.05, amp: 0.5, lp: 900 });
  B.rafaga(y, 0.05, rr, { tau: 0.12, amp: 0.2, bp: 2200, q: 0.6 });
  return y;
};
const frenado = (rr, dur) => { // freno de la jaula: chirrido grave que baja
  const y = s.ef.chirrido(rr, dur, 520, 140, 0.5);
  const x = ruido(y.length, rr); bp(x, 900, 0.5);
  for (let i = 0; i < y.length; i++) y[i] += 0.18 * x[i] * Math.pow(Math.sin((Math.PI * Math.min(1, i / S(dur))) / 1), 0.8);
  return y;
};

// Adelanto: clic y pitido van por terminar(); goteo antes del clic
for (const tg of [0.9, 2.1]) f.pon(gota(R), tg, 0.4, -20, CHICA, f.rnd(0.6));
// Boca del tiro: reja que se cierra, campana (dos toques), cables
f.pon(s.ef.tapaTrampilla(R), ini('N2') + 1.9, 0.3, -17, TORRE, -0.2); // paso sobre la plataforma
for (const [k, tp] of [ini('N3') + 0.25, ini('N3') + 0.6, ini('N3') + 0.95].entries()) f.pon(s.ef.pasoRejilla(R), tp, 0.3, -17 + k * 0.5, TORRE, 0.2);
const T_REJA = pw('N3', /reja/, ini('N3') + 0.5) - 0.05;
f.pon(reja(R, 0.7), T_REJA, 0.3, -11, TORRE, 0.1);
const T_CAMP = pw('N3', /campana/, ini('N3') + 2.2);
f.pon(campana(R), T_CAMP, 0.35, -10, TORRE, -0.3);
f.pon(campana(azar(5)), T_CAMP + 0.42, 0.35, -11, TORRE, -0.3);
f.pon(s.ef.crujidoEstructura(R, 1.2), T_CAE - 0.5, 0.25, -17, TORRE); // la jaula se suelta
f.pon(s.ef.clacFreno(R), T_CAE - 0.05, 0.3, -12, TORRE);
// Estaciones de nivel: un whoosh cada una, de N4 a N7 (más graves y cálidas hacia el fondo)
{
  const a = ini('N4') + 2.2, b = fin('N7') - 1.0, n = 6;
  for (let k = 0; k < n; k++) {
    const tw = a + ((b - a) * k) / (n - 1) + f.rnd(0.35);
    const fc = 1500 - 650 * (k / (n - 1));
    const y = s.ef.siseo(R, 0.62, fc, (u) => Math.pow(Math.sin(Math.PI * u), 2.2));
    B.golpeSeco(y, S(0.25) / SR, { f0: 90, f1: 55, tau: 0.08, amp: 0.4 });
    f.pon(y, tw, 0.35, -15 + k * 0.3, TORRE, (k % 2 ? 0.35 : -0.35));
  }
}
// Sacudidas de la malla durante la caída
for (let tg = T_CAE + 1.5; tg < T_FRENO - 3; tg += 1.1 + 1.3 * R()) f.pon(s.ef.tunc(R), tg, 0.2, -21, TORRE, f.rnd(0.8));
// Frenado, reja y salida
f.pon(frenado(R, 1.5), T_FRENO - 1.5, 0.3, -16, TORRE);
f.pon(s.ef.clacFreno(R), T_FRENO, 0.35, -11, TORRE);
f.pon(s.ef.tapaTrampilla(R), T_FRENO + 0.12, 0.3, -18, TORRE);
f.pon(reja(R, 0.8), pw('N8', /reja/, ini('N8') + 1.0) - 0.05, 0.35, -11, TORRE, -0.1);
// Pasos en tierra húmeda: de la galería al frente
{
  let tp = pw('N8', /caminar/, ini('N8') + 2.0) + 0.2;
  const ft = T_MANO - 0.6;
  let k = 0;
  while (tp < ft) {
    const frente = tp > T_FRENTE;
    f.pon(pasoTierra(R), tp, 0.28, frente ? -17 : -14, CHICA, k % 2 ? 0.15 : -0.15);
    if (k % 3 === 0) f.roce(tp - 0.05, 0.45, 0.5, -26, 0.1);
    tp += (frente ? 0.62 : 0.52) + f.rnd(0.06);
    k++;
  }
}
// Goteo del frente y crujidos de roca
for (let tg = T_FRENTE + 1.0; tg < T_FIN; tg += 1.4 + 2.4 * R()) {
  if (tg > T_SIL[0] - 0.2 && tg < T_SIL[1] + 0.2) continue;
  f.pon(gota(R), tg, 0.4, -20, CHICA, f.rnd(0.8));
}
f.pon(gota(azar(9)), T_SIL[0] + 1.35, 0.5, -13, CHICA, 0.05); // la gota que cae en el haz, en el momento
f.pon(gota(azar(10)), T_SIL[0] + 0.45, 0.5, -19, CHICA, -0.3);
f.pon(s.ef.crujidoEstructura(R, 0.8), T_SIL[0] + 0.2, 0.45, -17, CHICA, -0.3);
f.pon(s.ef.crujidoEstructura(R, 0.6), T_SIL[0] + 1.75, 0.45, -18, CHICA, 0.35);
f.pon(s.ef.crujidoEstructura(R, 0.9), ini('N15') + 3.5, 0.45, -22, CHICA, -0.2);
// Guante en roca
f.pon(guanteRoca(R), T_MANO + 0.05, 0.25, -12, CHICA, 0.0);
f.roce(T_MANO - 0.3, 0.4, 0.6, -24, 0.1);
// Pulso grave que sube en el momento: latidos más seguidos y fuertes
{
  let tp = T_SIL[0] + 0.1, per = 0.95, a = 0.35;
  while (tp < T_SIL[1] + 0.05) {
    const y = s.ef.latido(1);
    f.pon(y, tp, 0.1, -20 + 8 * (a - 0.35) / 0.65, CHICA);
    f.pon(s.ef.latido(1), tp + 0.18, 0.1, -23 + 8 * (a - 0.35) / 0.65, CHICA);
    tp += per; per = Math.max(0.5, per - 0.1); a = Math.min(1, a + 0.2);
  }
}
// Respiración algo agitada en el frente (con más ritmo hacia el final)
{
  const resp = s.respirador(foley, f);
  resp.ciclo(T_FRENTE + 0.3, T_SIL[0] - 0.2, 2.5, -2, false);
  resp.ciclo(T_SIL[1] + 0.3, T_FIN, 2.1, -2, false);
  resp.ciclo(T_FRENO + 3.2, T_FRENTE, 3.0, -6, false);
}

// ── Música: pulso grave; sube en la jaula; en el momento solo queda el latido; vuelve con el aire frío ─────────
const musica = s.musica(
  [[0, -90], [T_PIT + 0.5, -90], [T_PIT + 1.5, -26], [T_CAE, -22], [T_CAE + 3, -18], [T_FRENO - 1, -20], [T_FRENO + 1.5, -25], [T_FRENTE, -24],
   [T_SIL[0] - 0.6, -26], [T_SIL[0] + 0.5, -36], [T_SIL[1] - 0.2, -36], [T_FRIO + 0.2, -19], [T_FIN, -17], [T_FIN + 1, -23], [DUR, -23]],
  [[0, 0.2], [T_CAE, 0.5], [T_FRIO, 0.8], [DUR, 0.6]]);

s.terminar({ narr, lugar: [enfri, maquina, vientoTiro, jaula, ventilador, aire, siseoFrio, foley, musica], clics: [T_CLIC], pitidos: [T_PIT] });

// Tiempos reales para el guion
const r2 = (x) => +x.toFixed(2);
const sellos = { D1: pw('N1', /cuatro/, 0), D2: pw('N4', /cuarenta/, 0), D5: pw('N12', /cincuenta/, 0), D8: pw('N16', /cinco/, 0) };
console.log('TIEMPOS ' + JSON.stringify({
  lineas: Object.fromEntries(IDS.map((id) => [id.toUpperCase(), [r2(ini(id)), r2(fin(id))]])),
  clic: r2(T_CLIC), pitido: r2(T_PIT), silencio: T_SIL.map(r2), sellos: Object.fromEntries(Object.entries(sellos).map(([k, v]) => [k, r2(v)])), dur: DUR,
}));
