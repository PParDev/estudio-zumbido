// Sonido de "aranas" (canal dudas, prueba de morbo nivel 1): voz plancton (Qwen, velocidad natural), sonidos de Tilo
// T1-T13, efectos, música propia (vals lento en 3/4, Re menor, 66 negras por minuto: caja de música sobre contrabajo
// que baja en cromático; Re mayor tras el descongelado), mezcla a -14 LUFS / -1 dBTP, palabras.json y hitos.json.
// Uso: node scripts/dudas/sonido-aranas.cjs   (antes: voz con narrar_cinta_qwen.py -> public/audio/dudas/aranas/voz-cruda)
'use strict';
const fs = require('fs');
const path = require('path');
const { crearSonido } = require('./base-sonido.cjs');
const { armar } = require('./efectos-morbo.cjs');

const DIR = path.resolve(__dirname, '..', '..', 'public', 'audio', 'dudas', 'aranas');
const FRASES = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'aranas-frases.json'), 'utf8').replace(/^﻿/, ''));
const MED = JSON.parse(fs.readFileSync(path.join(DIR, 'voz-cruda', 'medidas.json'), 'utf8').replace(/^﻿/, ''));
const total = (id) => MED.medidas.find((m) => m.id === id.toLowerCase() && m.rate === 0).total;

// ── Inicios: los del guion, empujados si la voz no cabe. Congelado tras N4 (toque del hilo) y subida encogiéndose
//    (>= 1.4 s antes de N5). El remate cuelga del final de N17. ──────────────────────────────────────────────────────
const GUION = [0.3, 3.8, 6.6, 10.6, 15.0, 18.8, 23.0, 29.2, 36.2, 40.0, 47.5, 53.4, 58.0, 63.0, 68.2, 72.8, 79.0];
const inicios = [];
let fin = 0, CONG = 0;
GUION.forEach((g, i) => {
  let t = Math.max(g, fin + 0.35);
  if (i === 4) { CONG = Math.max(13.6, fin + 0.45); t = Math.max(g, CONG + 1.4); }
  inicios.push(+t.toFixed(3));
  fin = t + total(FRASES[i][0]);
});
const DESC = inicios[16] - 0.9;
const R0 = fin + 0.35;
const DUR = Math.round((R0 + 10.7) * 30) / 30;
const s = crearSonido({ video: 'aranas', dur: DUR, narr: FRASES.map(([id, tx], i) => [id, inicios[i], tx, DUR]), semilla: 8101 });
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
  toque: CONG - 0.4,
  sube: ST[4] - 1.1,
  s1: pw(7, /^ranuras$/),
  s2: pw(10, /^una$/),
  s3: pw(13, /^mito$/),
  boing: pw(13, /^mito$/) + 0.9,
  nadie: pw(13, /^nadie$/),
};

// ── Sonidos de Tilo (voz fija de la base; sin palabras) ──────────────────────────────────────────────────────────────
const oscuro = (y, hz) => { const o = Float32Array.from(y); s.lp(o, hz, 0.7); return o; };
const TI = {
  T1: () => oscuro(s.vozTilo(0.5, [[0, 0.9, 'm', 0], [0.05, 0.95, 'm', 0.9], [0.2, 1.0, 'm', 0.8], [0.35, 1.25, 'm', 0.7], [0.5, 1.2, 'm', 0]]), 1100), // "¡mmf!" ahogado
  T2: () => s.vozTilo(0.35, [[0, 1.1, 'o', 0], [0.04, 1.1, 'o', 0.8], [0.16, 0.8, 'u', 0.7], [0.35, 0.7, 'u', 0]]), // glup
  T3: () => s.vozTilo(1.1, [[0, 0.8, 'a', 0, 0.8], [0.2, 1.0, 'a', 0.7, 0.8], [0.5, 1.2, 'a', 0.9, 0.8], [0.7, 1.15, 'a', 0.1, 0.8], [0.8, 1.0, 'm', 0.5], [1.1, 0.9, 'm', 0]]), // bostezo reprimido
  T4: () => s.vozTilo(0.4, [[0, 1.2, 'u', 0], [0.03, 1.1, 'u', 0.8, 0.8], [0.18, 0.85, 'o', 0.5, 1], [0.4, 0.75, 'o', 0, 1]]), // "¡uop!"
  T5: () => s.vozTilo(0.8, [[0, 1.2, 'u', 0], [0.05, 1.3, 'u', 0.8], [0.25, 1.05, 'u', 0.1], [0.32, 1.25, 'u', 0.8], [0.6, 1.0, 'u', 0.6], [0.8, 0.95, 'u', 0]]), // "uh-uh"
  T6: () => s.vozTilo(0.55, [[0, 0.95, 'm', 0], [0.05, 0.95, 'm', 0.8], [0.2, 0.9, 'm', 0.1], [0.28, 1.1, 'm', 0.8], [0.55, 1.25, 'm', 0]]), // "mm-hm"
  T7: () => s.TILO_SONIDOS.T4(), // risita corta
  T8: () => s.TILO_SONIDOS.T1(), // "¡ah!"
  T9: () => s.vozTilo(0.5, [[0, 0.9, 'm', 0], [0.05, 0.88, 'm', 0.8], [0.3, 0.8, 'm', 0.7], [0.5, 0.8, 'm', 0]]), // "hm"
  T10: () => s.vozTilo(0.45, [[0, 1.1, 'u', 0, 0.8], [0.04, 1.0, 'u', 0.9, 0.8], [0.3, 0.8, 'u', 0.4], [0.45, 0.75, 'u', 0]]), // "uf"
  T12: () => s.TILO_SONIDOS.T2(), // "¿mm?"
  T13: () => oscuro(s.vozTilo(0.6, [[0, 0.95, 'm', 0], [0.05, 1.0, 'm', 0.8], [0.3, 1.3, 'm', 0.9], [0.6, 1.35, 'm', 0]]), 1500), // "mm!" con la boca cerrada
};
const tilo = (id, t, rel = 8, pan = 0.1) => { m.pon(TI[id](), t, rel, pan); hito('Tilo ' + id, t, 'sonido de Tilo ' + id); };

// ── Escena por escena ────────────────────────────────────────────────────────────────────────────────────────────────
// ambiente: grillos y viento; se cortan de golpe en el congelado y vuelven en el descongelado
m.fondo(E.grillos(CONG), 0, 34, [[0, 0], [0.8, 1], [CONG - 0.01, 1], [CONG, 0]]);
m.fondo(E.viento(CONG), 0, 33, [[0, 0], [1, 1], [CONG - 0.01, 1], [CONG, 0]]);
m.fondo(E.grillos(DUR - DESC), DESC + 0.2, 34, [[0, 0], [0.8, 1], [DUR - DESC, 1]]);
m.fondo(E.viento(DUR - DESC), DESC + 0.2, 33, [[0, 0], [1, 1], [DUR - DESC, 1]]);
// polillas contra el foco (tic-tic suave)
for (let t = 0.9; t < CONG - 0.5; t += 0.7 + 0.9 * m.r()) m.pon(E.tic(2300), t, 31, 0.45);
for (let t = DESC + 1; t < R0; t += 0.8 + 1.1 * m.r()) m.pon(E.tic(2300), t, 31, 0.45);
// 1: "tink" cada vez que la araña suelta hilo
[0.9, 1.5, 2.1, 2.7].forEach((t) => m.pon(E.hilo(), t, 27, -0.3));
// 2: ronquido suave de Tilo que se corta, manos a la boca
m.pon(E.ronquido(1.9, 0.4), 1.0, 24, 0.2);
tilo('T1', 6.8); X('pregunta', ef.sello(m.r, 0.6), 2.8, 13); X('boing-?', ef.boing(260, 620, 0.35, 0.25), 6.9, 12);
// 3: crujir de hamaca, glup
m.pon(E.crujidoHamaca(0.7), ST[2] + 0.4, 25, 0.2);
tilo('T2', pw(2, /^ocho$/) + 0.2);
// 4: bostezo cortado
tilo('T3', pw(3, /^nunca$/) - 1.4, 9);
// 5: tiiing de cuerda, congelado, whoosh que sube, T4 al llegar
X('tiing', ef.tinLargo(m.r, 0.8), T.toque, 14);
X('congelado', ef.congelado(m.r), CONG, 11); hito('silencio-de-golpe', CONG, 'se corta la musica y el fondo');
m.fondo(ef.zumbidoCongelado(DESC - CONG + 0.4, m.r), CONG + 0.2, 28, [[0, 0], [0.5, 1], [DESC - CONG - 0.2, 1], [DESC - CONG + 0.4, 0]]);
X('whoosh-sube', ef.whoosh(m.r, 3.0, 300, 2800, 1.2, 0.6), CONG + 0.9, 14);
tilo('T4', ST[4] - 0.3);
// 6: base de la explicación: latido grave en los anillos (más abajo)
// 7: anillos del cerro: tum-tum, respiración, ronquido de gis, vibrar de cuerda
for (let k = 0; k < 4; k++) m.pon(E.tum(55), ST[6] + 0.3 + 1.0 * k, 17 + k, -0.1);
m.pon(E.viento(2.2, 350), ST[6] + 1.2, 28, 0.1);
m.pon(E.ronquido(1.6, 1), pw(6, /^ronca$/) - 0.3, 21, 0.2);
m.pon(E.tremolo(1.2, 220), pw(6, /^mas$/) - 0.2, 28);
tilo('T5', ST[6] + 4.3);
// 8: ranuras
for (let k = 0; k < 7; k++) m.pon(ef.tin(2000 + 150 * k, 0.12), ST[7] + 0.7 + 0.28 * k, 24, -0.2 + 0.07 * k);
X('S1', ef.sello(m.r, 1), T.s1, 8);
// 9: pasitos de ocho patas
m.pon(E.pasitos(0.7, 22, 3400), pw(8, /^peligro$/) - 0.9, 24, -0.2);
// 10: trazo de plano, moscas de gis
m.pon(ef.rasgado(m.r, 1.2, 1), ST[9] + 0.3, 24); m.pon(E.mosquito(1.5), ST[9] + 4, 36, 0.5);
tilo('T6', pw(9, /^rincones$/) + 0.5);
// 11: calendario, dos tin
m.pon(E.hojas(1.6), ST[10] + 0.1, 24, -0.2);
X('S2', ef.sello(m.r, 1), T.s2, 8);
m.pon(ef.tin(2300, 0.14), T.s2 + 0.5, 23, -0.3); m.pon(ef.tin(2700, 0.14), T.s2 + 1.2, 23, 0.3);
// 12: viento tibio + araña de gis empujada
m.fondo(E.viento(EN[11] - ST[11] + 0.6, 900), ST[11] + 0.7, 30, [[0, 0], [0.4, 1], [EN[11] - ST[11] - 0.4, 1], [EN[11] - ST[11] + 0.2, 0]]);
tilo('T7', EN[11] + 0.4, 9);
// 13: pasito y plink del ojo de gis
m.pon(E.pasitos(0.4, 12), ST[12] + 1.2, 25, -0.2); m.pon(ef.tin(1600, 0.1), pw(12, /^despierta$/), 22);
// 14: respuesta
X('S3', ef.sello(m.r, 1.4), T.s3, 9);
X('boing-!', ef.boing(300, 900, 0.4, 0.2), T.boing, 9); tilo('T8', T.boing, 8);
// 15: moneda que se queda parada
X('moneda', E.moneda(), ST[14] + 0.8, 22, 0.3);
// 16: revista, letras que se revuelven, borrador
m.pon(E.frufru(0.6), ST[15] + 0.3, 27); m.pon(E.cascabeleo(0.8), pw(15, /^inventada$/) - 0.6, 24, 0.2);
m.pon(E.borrador(0.7), pw(15, /^inventada$/) + 0.4, 25, -0.1);
tilo('T9', EN[15] + 0.4, 9);
// 17: descongelado, caída en la hamaca, crujido
X('descongelado', ef.descongelado(m.r), DESC - 0.3, 9);
tilo('T10', DESC + 0.2, 9); m.pon(E.crujidoHamaca(0.6), DESC + 0.25, 22, 0.2);
// 18: remate sin voz
X('ronquido-falso', E.ronquido(2.2, 2.5), R0 + 0.3, 14, 0.1); hito('Tilo T11', R0 + 0.3, 'ronquido falso de Tilo (T11)');
m.pon(E.crujidoHamaca(1.8), R0 + 0.5, 28, 0.2);
for (let k = 0; k < 2; k++) m.pon(E.mosquito(1.8), R0 + 3.2 + 1.4 * k, 25, [-0.7, 0.7][k]);
m.pon(E.mosquito(1.6), R0 + 4.6, 25, 0);
tilo('T12', R0 + 3.2, 9);
m.pon(ef.whoosh(m.r, 0.25, 800, 3000, 1.2, 0.4), R0 + 5.2, 20); m.pon(E.zip(0.3), R0 + 5.2, 19); m.pon(E.zip(0.35), R0 + 6.5, 21);
m.pon(E.frufru(0.5), R0 + 5.9, 21, 0.1);
tilo('T13', R0 + 7.8, 9);

// ── Música propia: vals en 3/4, Re menor, 66 negras por minuto ───────────────────────────────────────────────────────
const BEAT = 60 / 66;
const caja = E.caja, cb = E.contrabajo;
/** Unidad de 2 compases (6 negras): bajo que baja por escalones, motivo La–Fa–Re / Mi–Fa–Sol#–La en la caja */
function unidad(y, t0, k, o = {}) {
  const { amp = 1, mayor = false } = o;
  const raiz = mayor ? [38, 38, 43, 38][k % 4] : [38, 37, 36, 35][k % 4];
  [0, 3].forEach((b) => cb(y, t0 + b * BEAT, raiz, 0.9 * amp, 1.2 * BEAT * (b ? 1.5 : 1.7)));
  [1, 2, 4, 5].forEach((b) => cb(y, t0 + b * BEAT, raiz + 12, 0.1 * amp, 0.25));
  const fa = mayor ? 66 : 65;
  [[0, 69, 1], [1, fa, 1], [2, 62, 1], [3, 64, 0.5], [3.5, fa, 0.5], [4, mayor ? 66 : 68, 1], [5, 69, 1]].forEach(([b, n, d]) => caja(y, t0 + b * BEAT, n + 12, 0.55 * amp, d * BEAT * 1.4));
}
const capa = (build, segs) => { const y = new Float32Array(NV); build(y); return s.busMusica(y, segs); };
const bus = estereo(NV);
const sumar = (c) => s.sumar(bus, c);
// entra muy baja → congelado: el vals entero, se corta de golpe
sumar(capa((y) => { for (let t = 0.1, k = 0; t < CONG; t += 6 * BEAT, k++) unidad(y, t, k); }, [[0, CONG, 0.012, -19]]));
// explicación: latido grave (~60 por minuto) y un trémolo de cuerdas casi inaudible
sumar(capa((y) => {
  for (let t = ST[4]; t < DESC; t += 1.0) { const u = E.tum(52); for (let i = 0; i < u.length && S0(t) + i < y.length; i++) y[S0(t) + i] += 0.9 * u[i]; }
  const tr = E.tremolo(DESC - ST[4], 147); for (let i = 0; i < tr.length && S0(ST[4]) + i < y.length; i++) y[S0(ST[4]) + i] += 0.12 * tr[i];
}, [[ST[4] - 0.05, DESC - 0.05, 0.3, -26]]));
function S0(t) { return Math.round(t * SR); }
// descongelado → remate: vuelve entera, ya en Re mayor
const t0V = DESC + 0.3;
sumar(capa((y) => { for (let t = t0V, k = 0; t < R0 + 9.7; t += 6 * BEAT, k++) unidad(y, t, k, { mayor: true }); }, [[t0V, R0 + 9.7, 0.05, -18]]));
// cierre: dos notas (La–Re) en la pata levantada
sumar(capa((y) => { caja(y, R0 + 9.8, 69, 0.9, 0.7); caja(y, R0 + 10.15, 74, 1, DUR - R0 - 10.2); cb(y, R0 + 10.15, 38, 0.6, DUR - R0 - 10.2); }, [[R0 + 9.75, DUR - 0.02, 0.05, -14]]));
hito('musica-corta', CONG, 'silencio de golpe'); hito('musica-vuelve', t0V, 'vuelve el vals en Re mayor'); hito('musica-cierre', R0 + 9.8, 'dos notas La-Re en la pata levantada');

// ── Mezcla ───────────────────────────────────────────────────────────────────────────────────────────────────────────
{ const rms = (x, a, b) => { let e = 0; const i0 = s.S(a), i1 = s.S(b); for (let i = i0; i < i1; i++) e += x[i] * x[i]; return Math.sqrt(e / (i1 - i0)); };
  const dB = (x) => (20 * Math.log10(x + 1e-9)).toFixed(1);
  for (const [n, a, b] of [['intro', 0, CONG], ['explic', ST[4] + 3, DESC - 1], ['vuelta', DESC, R0], ['remate', R0, DUR]]) console.log('nivel', n, 'musica', dB(rms(bus.L, a, b)), 'fx', dB(rms(m.fx.L, a, b)), 'voz', dB(rms(N.capa.L, a, b)));
}
s.terminar({ narr: N, fx: m.fx, mus: bus });

const inic = Object.fromEntries(N.frases.map((f) => [f.h.linea.guion, +f.inicioHabla.toFixed(3)]));
fs.writeFileSync(path.join(DIR, 'hitos.json'), JSON.stringify({
  video: 'aranas', nota: 'segundos del video; mandan palabras.json para la voz y estos hitos para los efectos',
  duracion: +DUR.toFixed(3), congelado: +CONG.toFixed(3), descongelado: +DESC.toFixed(3), inicios: inic,
  sellos: { S1: +T.s1.toFixed(3), S2: +T.s2.toFixed(3), S3: +T.s3.toFixed(3), exclamacion: +T.boing.toFixed(3) },
  remate: { ronquidoFalso: +(R0 + 0.3).toFixed(3), mosquito: +(R0 + 3.2).toFixed(3), hiloBaja: +(R0 + 5.2).toFixed(3), pulgar: +(R0 + 7.8).toFixed(3), notasFinales: +(R0 + 9.8).toFixed(3) },
  hitos: hitos.sort((a, b) => a.t - b.t),
}, null, 2));
console.log('DUR', DUR, 'inicios', JSON.stringify(inic));
