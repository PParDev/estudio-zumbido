// Sonido de pocos · noche-polar (prueba). Sobre scripts/pocos/base-sonido.cjs.
// Voz: voz-cruda/medidas.json (Rate 1, 12 % más rápida). Frases corridas con ~0.3 s entre ellas y un solo silencio de
// 2.5 s tras N10 (el momento). Uso: node scripts/pocos/sonido-noche-polar.cjs [--sin-ffmpeg]
'use strict';
const fs = require('fs');
const path = require('path');
const { crearSonido } = require('./base-sonido.cjs');

const DIR = path.resolve(__dirname, '..', '..', 'public', 'audio', 'pocos', 'noche-polar');
const med = JSON.parse(fs.readFileSync(path.join(DIR, 'voz-cruda', 'medidas.json'), 'utf8').replace(/^﻿/, ''));
const IDS = Array.from({ length: 15 }, (_, i) => `n${i + 1}`);
const voz = (id) => med.medidas.find((m) => m.id === id && m.rate === 1).voz;

const GAP = [0.3, 0.28, 0.32, 0.3, 0.26, 0.34, 0.3, 0.28, 0.32, 0.3, 0.27, 0.33, 0.3, 0.3, 0.28];
const T = {};
let t = 0.2;
IDS.forEach((id, k) => {
  const d = voz(id) + 0.03;
  T[id] = [t, t + d];
  if (id === 'n1') t += d + 0.2 + 0.6 + 0.25; // clic, negro y pitido de la cámara
  else if (id === 'n10') t += d + 2.5; // el momento
  else t += d + (GAP[k] ?? 0.3);
});
const T_CLIC = T.n1[1] + 0.2, T_PIT = T_CLIC + 0.6;
const T_SIL = [T.n10[1], T.n11[0]];
const DUR = +(T.n15[1] + 3).toFixed(2);
console.log(`Plan: clic ${T_CLIC.toFixed(2)}, pitido ${T_PIT.toFixed(2)}, silencio ${T_SIL[0].toFixed(2)}–${T_SIL[1].toFixed(2)}, DUR ${DUR}`);

const s = crearSonido({
  video: 'noche-polar', dur: DUR,
  narr: IDS.map((id) => [id.toUpperCase(), T[id][0], T[id][1] + 0.35]),
  prohibido: [{ que: 'negro de cámara', a: T_CLIC - 0.02, b: T_PIT }],
  tramosLugar: [[0, T_CLIC, 0.003, 0.03], [T_PIT, DUR, 0.003, 0.002]],
});
const narr = s.narrador();
const { B, azar, estereo, normalizar } = s;
const pw = (id, rx, def) => narr.palabraT(id, rx, def);
const ini = (id) => narr.frases.find((f) => f.h.linea.guion === id.toUpperCase()).inicioHabla;
const fin = (id) => narr.frases.find((f) => f.h.linea.guion === id.toUpperCase()).finHabla;

const T_PUERTA = pw('N5', /puerta/, ini('N5') + 0.8) + 0.15; // la mano baja la manija
const T_SALE = T_PUERTA + 0.9; // golpe de viento
const T_APAGA = fin('N10') + 0.3; // clic de la lámpara, ya en el silencio
const T_HIELO = pw('N13', /hielo/, ini('N13') + 2.0);
const T_FIN = fin('N15');

const capa = (bus, tabla, nivelDb, a, b) => { s.aplicarGanancia(bus, tabla); s.normalizarCapa(bus, nivelDb, a, b); return bus; };

// ── Ambientes ───────────────────────────────────────────────────────────────────────────────────────────────────
// Adelanto: viento bajo afuera (hasta el clic)
const vientoAdel = capa(s.capas.viento([[0, 0.7], [T_CLIC - 0.1, 0.7], [T_CLIC, 0]], 17, { interior: false }), [[0, 1]], -27, 0.3, T_CLIC - 0.2);
// Vestíbulo: zumbido cálido de calefacción
const calefaccion = capa(s.capas.zumbido(23, { f0: 118, armonicos: [[1, 1], [2, 0.5], [3, 0.2]], aire: 500, bpHz: 1200, tonal: 236 }),
  [[T_PIT, 0], [T_PIT + 0.4, 1], [T_PUERTA - 0.2, 1], [T_SALE + 0.2, 0.1], [T_SALE + 1.5, 0]], -29, T_PIT + 1, T_PUERTA - 1);
// Afuera: viento fuerte y constante; en el momento baja
const vientoFuera = capa(s.capas.viento([[T_SALE - 0.3, 0], [T_SALE + 0.3, 1], [T_SALE + 1.2, 0.7], [T_SIL[0] - 1.0, 0.8], [T_SIL[0] + 0.3, 0.12],
  [T_SIL[1] + 0.5, 0.2], [T_HIELO - 0.5, 0.2], [T_HIELO + 1, 0.3], [T_FIN + 1.0, 0.3], [DUR, 0]], 31, { interior: false }), [[0, 1]], -22, T_SALE + 1, T_SIL[0] - 1.5);

// ── Efectos ─────────────────────────────────────────────────────────────────────────────────────────────────────
const foley = estereo(s.NV);
const f = s.foley(foley, 1207);
const { r: R } = f;
const TORRE = s.salas.TORRE, CHICA = s.salas.CHICA;

const pasoNieve = (rr) => { // bota pesada en nieve helada: golpe sordo y crujido fino
  const y = new Float32Array(s.S(0.5));
  B.golpeSeco(y, 0, { f0: 110 + 15 * rr(), f1: 60, tau: 0.05, amp: 0.8 });
  B.rafaga(y, 0.01, rr, { tau: 0.09, amp: 0.45, bp: 2600 + 800 * rr(), q: 0.7 });
  B.rafaga(y, 0.06, rr, { tau: 0.12, amp: 0.3, bp: 4200, q: 0.9 });
  return y;
};
const velcro = (rr) => { // tira de velcro que se abre
  const y = new Float32Array(s.S(0.5));
  for (let j = 0; j < 38; j++) B.rafaga(y, j * 0.011 * (0.9 + 0.2 * rr()), rr, { tau: 0.004, amp: 0.2 + 0.5 * rr(), bp: 3000 + 2500 * rr(), q: 1.2 });
  return y;
};
const cierre = (rr, dur) => { // cierre de parka que sube
  const y = new Float32Array(s.S(dur + 0.2));
  const n = Math.round(dur * 55);
  for (let j = 0; j < n; j++) B.rafaga(y, (j / n) * dur, rr, { tau: 0.003, amp: 0.25 + 0.2 * rr(), bp: 4500 + 700 * (j / n), q: 1.4 });
  return y;
};

// Adelanto: respiración fuerte bajo la máscara
const resp = s.respirador(foley, f);
resp.ciclo(0.3, T_CLIC - 0.3, 3.0, -4, false);
// Vestíbulo: roce de tela (N2), velcro, cierre y gogles (N3)
f.roce(ini('N2') + 0.7, 1.4, 0.6, -22, 0.1);
f.roce(ini('N2') + 3.0, 1.6, 0.6, -22, 0.1);
f.pon(velcro(R), ini('N3') + 0.15, 0.2, -17, CHICA, -0.2);
f.pon(velcro(R), ini('N3') + 1.0, 0.2, -18, CHICA, 0.2);
f.pon(cierre(R, 0.9), pw('N3', /guantes/, ini('N3') + 0.1) + 1.0, 0.2, -18, CHICA, 0.1);
f.roce(ini('N3') + 1.9, 1.0, 0.6, -22, 0.1);
f.pon(s.ef.pestillo(R), pw('N3', /gogles/, ini('N3') + 2.0) + 0.3, 0.2, -20, CHICA, 0);
// Pasos en piso duro hacia la puerta (N4–N5)
{
  let tp = ini('N4') + 0.4, k = 0;
  while (tp < T_PUERTA - 0.5) {
    f.pon(s.ef.pasoRejilla(R), tp, 0.3, -20 + (k % 2 ? 0.5 : 0), CHICA, k % 2 ? 0.15 : -0.15);
    if (k % 3 === 0) f.roce(tp - 0.05, 0.4, 0.5, -28, 0.1);
    tp += 0.62 + f.rnd(0.06); k++;
  }
}
// Puerta de congelador: palanca, golpe pesado y viento
f.pon(s.ef.pestillo(R), T_PUERTA - 0.25, 0.3, -12, CHICA, 0.1);
f.pon(s.ef.tapaTrampilla(R), T_PUERTA + 0.1, 0.35, -11, TORRE, 0);
f.pon(s.ef.chirrido(R, 0.7, 380, 220, 0.4), T_PUERTA + 0.1, 0.3, -20, CHICA, 0);
f.pon(s.ef.siseo(R, 1.4, 900, (u) => Math.pow(Math.sin(Math.PI * Math.min(1, u)), 1.5)), T_PUERTA + 0.3, 0.2, -12, TORRE, 0);
f.pon(s.ef.siseo(R, 1.0, 1800, (u) => 1 - u), T_SALE, 0.2, -13, TORRE, 0);
// Afuera: respiración fuerte y pasos pesados en nieve
resp.ciclo(T_SALE + 0.8, T_SIL[0] - 0.3, 3.0, -4, false);
{
  let tp = ini('N6') + 0.2, k = 0;
  while (tp < T_APAGA - 0.4) {
    if (!(tp > ini('N6') + 4.0 && tp < ini('N7') - 0.2)) // se detiene un instante al mirar atrás
      f.pon(pasoNieve(R), tp, 0.2, -16 + (k % 2 ? 0.6 : 0), CHICA, k % 2 ? 0.15 : -0.15);
    if (k % 3 === 0) f.roce(tp - 0.05, 0.5, 0.5, -26, 0.1);
    tp += 0.78 + f.rnd(0.08); k++;
  }
}
// La mano sube al casco y clic
f.roce(T_APAGA - 0.7, 0.55, 0.7, -22, 0.1);
// En el momento: casi nada, un latido lejano
f.pon(s.ef.latido(1), T_SIL[0] + 1.2, 0.2, -26, CHICA);
// El hielo: crujido grave y lejano
f.pon(s.ef.crujidoEstructura(R, 1.6), T_HIELO - 0.1, 0.5, -19, TORRE, -0.2);
f.pon(s.ef.crujidoEstructura(R, 1.0), T_HIELO + 1.6, 0.5, -22, TORRE, 0.3);
f.pon(s.ef.latido(1), T_HIELO + 0.2, 0.3, -20, CHICA);
// Nota final
f.pon(s.ef.notaCristal(3.0, 520, 523), Math.min(ini('N15') + 0.5, T_FIN - 2.5), 0.5, -26, TORRE, 0);

// ── Música: pulso suave; en el silencio sube abierta y sigue hasta el final ──────────────────────────────────────
const musica = s.musica(
  [[0, -90], [T_PIT + 0.5, -90], [T_PIT + 2.0, -32], [T_SALE, -30], [T_SIL[0] - 0.6, -32], [T_SIL[0] + 0.3, -30], [T_SIL[0] + 2.5, -21], [T_SIL[1] + 1.5, -19],
   [T_FIN, -17], [T_FIN + 1, -23], [DUR, -23]],
  [[0, 0.2], [T_SIL[0], 0.3], [T_SIL[1] + 1, 0.8], [DUR, 0.7]]);

s.terminar({ narr, lugar: [vientoAdel, calefaccion, vientoFuera, foley, musica], clics: [T_CLIC, T_APAGA], pitidos: [T_PIT] });

const r2 = (x) => +x.toFixed(2);
const sellos = { D1: pw('N1', /seis/, 0), D2: pw('N4', /sesenta/, 0), D5: pw('N8', /cincuenta/, 0), D8: pw('N13', /tres/, 0), D9: pw('N14', /diez/, 0) };
console.log('TIEMPOS ' + JSON.stringify({
  lineas: Object.fromEntries(IDS.map((id) => [id.toUpperCase(), [r2(ini(id)), r2(fin(id))]])),
  clic: r2(T_CLIC), pitido: r2(T_PIT), puerta: r2(T_PUERTA), clicApaga: r2(T_APAGA), silencio: T_SIL.map(r2),
  sellos: Object.fromEntries(Object.entries(sellos).map(([k, v]) => [k, r2(v)])), dur: DUR,
}));
