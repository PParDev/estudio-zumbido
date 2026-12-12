// Sonido de "hielo" (canal dudas, modo prueba): voz plancton (Qwen, velocidad natural), sonidos de Tilo, efectos,
// celesta en La mayor 4/4 a 96 negras por minuto, mezcla a -14 LUFS / -1 dBTP, palabras.json y hitos.json.
// Uso: node scripts/dudas/sonido-hielo.cjs   (antes: voz con narrar_cinta_qwen.py -> public/audio/dudas/hielo/voz-cruda)
'use strict';
const fs = require('fs');
const path = require('path');
const { crearSonido } = require('./base-sonido.cjs');

const DIR = path.resolve(__dirname, '..', '..', 'public', 'audio', 'dudas', 'hielo');
const lineas = JSON.parse(fs.readFileSync(path.join(DIR, 'lineas.json'), 'utf8').replace(/^﻿/, '')).lineas;
const MED = JSON.parse(fs.readFileSync(path.join(DIR, 'voz-cruda', 'medidas.json'), 'utf8').replace(/^﻿/, ''));
const total = (id) => MED.medidas.find((m) => m.id === id && m.rate === 0).total;

// ── Inicios de cada frase: los del guion, empujados si la voz real no cabe ──────────────────────────────────────────
const GUION = [0.2, 4.4, 11.0, 14.8, 19.6, 28.4, 36.4, 42.2, 48.4, 57.0, 63.8, 72.6];
const inicios = [];
let fin = 0;
GUION.forEach((g, i) => {
  const t = Math.max(g, fin + (i ? 0.4 : 0));
  inicios.push(t);
  fin = t + total(lineas[i].id);
});
const tDesc = fin + 0.7;               // descongelado (guion 81.2)
const rel = (g) => tDesc + (g - 81.2); // un momento del remate, medido desde el descongelado
inicios.push(rel(88.0), rel(90.6));    // N13, N14
const DUR = Math.ceil((tDesc + 14.5) * 30) / 30;

const narr = lineas.map((l, i) => [`N${i + 1}`, +inicios[i].toFixed(3), l.texto, i + 1 < lineas.length ? +inicios[i + 1].toFixed(3) : DUR]);
const s = require('./base-sonido.cjs').crearSonido({ video: 'hielo', dur: DUR, narr, etiqueta: `hielo (prueba, ${DUR.toFixed(2)} s)` });
const { ef, instr, S } = s;

const N = s.narrador();
const m = s.mesa(N);
const r = m.r;
const hitos = [];
const hito = (id, t, que) => hitos.push({ id, t: +t.toFixed(3), que });

// ── Sonidos de Tilo (voz fija del canal, armados con vozTilo; sin palabras) ─────────────────────────────────────────
const TILO = {
  uf: () => s.vozTilo(0.5, [[0, 1.0, 'o', 0, 0.8], [0.05, 1.05, 'o', 0.8, 0.9], [0.2, 0.95, 'o', 0.7, 0.9], [0.5, 0.8, 'o', 0, 0.6]]),
  mm: () => s.TILO_SONIDOS.T2(),
  hm: () => s.vozTilo(0.5, [[0, 0.9, 'm', 0], [0.05, 0.95, 'm', 0.9], [0.25, 1.1, 'm', 0.8], [0.42, 1.35, 'o', 0.6], [0.5, 1.35, 'o', 0]]),
  oh: () => s.TILO_SONIDOS.T1(),
  risita: () => s.TILO_SONIDOS.T4(),
  aaah: () => s.vozTilo(0.8, [[0, 1.2, 'a', 0], [0.05, 1.4, 'a', 1], [0.4, 1.7, 'a', 1], [0.65, 1.5, 'a', 0.8], [0.8, 1.4, 'a', 0]]),
  ooh: () => s.vozTilo(0.9, [[0, 1.0, 'o', 0], [0.1, 1.1, 'o', 0.8], [0.5, 1.25, 'o', 0.9], [0.9, 1.1, 'o', 0]]),
  mmm: () => s.vozTilo(0.8, [[0, 0.85, 'm', 0], [0.08, 0.85, 'm', 0.9], [0.4, 0.9, 'm', 0.9], [0.8, 0.85, 'm', 0]]),
  ja: () => s.vozTilo(0.3, [[0, 1.4, 'a', 0, 0.3], [0.03, 1.6, 'a', 1, 0.4], [0.12, 1.45, 'a', 0.9], [0.3, 1.3, 'a', 0]]),
  alivio: () => s.vozTilo(1.1, [[0, 1.1, 'a', 0], [0.1, 1.2, 'a', 0.7, 0.6], [0.5, 1.0, 'a', 0.7, 0.6], [1.1, 0.8, 'o', 0]]),
  risa: () => s.TILO_SONIDOS.T5(),
};
const tilo = (k, t, rel = 7, pan = 0.1) => { m.pon(TILO[k](), t, rel, pan); hito('tilo-' + k, t, 'sonido de Tilo'); };

// ── Efectos propios de este video ────────────────────────────────────────────────────────────────────────────────
function plopHielo() { // el hielo cae al agua: plop + tin de vidrio
  const y = s.mk(0.9);
  y.set(ef.plopSeco());
  const g = ef.tin(3400, 0.07, 0.35); for (let i = 0; i < g.length; i++) y[S(0.03) + i] += g[i];
  return y;
}
function blub(f = 330) { // hielo que se hunde: burbuja que baja
  const y = s.mk(0.3);
  let ph = 0;
  for (let i = 0; i < S(0.25); i++) { const t = i / s.SR; ph += (s.TAU * f * (1 + 1.2 * Math.exp(-t / 0.05))) / s.SR; y[i] = Math.min(1, t / 0.004) * Math.exp(-t / 0.07) * Math.sin(ph); }
  return y;
}
function fiu() { return ef.whoosh(r, 0.3, 700, 3600, 1.8, 0.4); }             // hoja de libro desplegable
function fuup() { return ef.whoosh(r, 0.45, 400, 1800, 1.4, 0.5); }
function cascadaFichas(dur) { // trrrrrt: fichas que voltean en ola, cada vez mas rapido
  const y = s.mk(dur + 0.1);
  let t = 0, k = 0;
  while (t < dur) { const c = ef.tic(k % 2 === 0); for (let i = 0; i < c.length; i++) y[S(t) + i] += c[i] * (0.5 + 0.5 * Math.min(1, t / (dur * 0.6))); t += 0.16 * Math.pow(0.12, t / dur) + 0.012; k++; }
  return y;
}
function escarcha(dur) { const x = s.barrido(s.ruido(S(dur), r), 5200, 8200, 1.3); for (let i = 0; i < x.length; i++) x[i] *= Math.pow(Math.sin(Math.PI * i / x.length), 1.4); return x; }
function chorro(dur, sube = true, tenue = false) { // agua que cae de la jarra; sube de tono conforme se llena
  const n = S(dur), y = new Float32Array(n);
  const x = s.barrido(s.ruido(n, r), sube ? 900 : 1500, sube ? 2600 : 1100, 2.2);
  for (let i = 0; i < n; i++) { const t = i / s.SR; const e = Math.min(1, t / 0.05, (dur - t) / 0.2) * (tenue ? 1 : (1 - 0.65 * (t / dur))); y[i] = x[i] * e * (0.65 + 0.35 * Math.sin(s.TAU * 23 * t)); }
  return y;
}
function gluglu(dur) { const y = s.mk(dur); let t = 0; while (t < dur - 0.1) { const b = blub(260 + 160 * r()); for (let i = 0; i < b.length; i++) y[S(t) + i] += b[i] * 0.7; t += 0.11 + 0.08 * r(); } return y; }
function tip(f = 1900) { const y = s.mk(0.25); s.ring(y, 0, f, 0.03, 0.7); s.ring(y, 0, f * 1.9, 0.015, 0.3); return y; }
function clonc() { const y = s.mk(0.5); s.B.golpeSeco(y, 0, { f0: 150, f1: 58, tau: 0.09, amp: 1 }); s.ring(y, 0, 230, 0.12, 0.35); return y; }
function chapoteo(t) { return ef.splat(r, 0.5); }
function chicharras(dur) { // cigarras de verano + pajaritos lejos + un pato
  const n = S(dur), y = new Float32Array(n), z = s.ruido(n, r);
  s.bp(z, 4700, 0.9);
  for (let i = 0; i < n; i++) {
    const t = i / s.SR;
    const gate = 0.5 + 0.5 * Math.sin(s.TAU * 0.31 * t + 1) ;
    const gate2 = 0.5 + 0.5 * Math.sin(s.TAU * 0.43 * t);
    y[i] = z[i] * (0.55 + 0.45 * Math.sin(s.TAU * 71 * t)) * (0.35 + 0.65 * Math.max(gate, gate2) ** 2);
  }
  const chirp = (t0, f, k) => { for (let j = 0; j < k; j++) { const a = t0 + j * 0.11; for (let i = 0; i < S(0.07); i++) { const t = i / s.SR; y[S(a) + i] += 1.4 * Math.sin(Math.PI * t / 0.07) ** 2 * Math.sin(s.TAU * (f + 900 * t / 0.07 * (j % 2 ? -1 : 1)) * t); } } };
  [[2.1, 3300, 3], [5.6, 3700, 2], [8.4, 3100, 4]].forEach(([a, f, k]) => { if (a < dur - 1) chirp(a, f, k); });
  const pato = (t0) => { for (let j = 0; j < 2; j++) for (let i = 0; i < S(0.16); i++) { const t = i / s.SR, a = t0 + j * 0.26; const f = 420 - 110 * t / 0.16; y[S(a) + i] += 1.1 * Math.sin(Math.PI * t / 0.16) * (Math.sin(s.TAU * f * t) + 0.5 * Math.sin(s.TAU * 2 * f * t) + 0.3 * Math.sin(s.TAU * 3 * f * t)); } };
  if (dur > 9) pato(6.8);
  return y;
}

// ── Música: celesta en La mayor, 4/4, 96 negras por minuto (negra = 0.625 s) ───────────────────────────────────────
const BEAT = 60 / 96;
const MOTIVO = [[0, 76], [1, 74], [2, 73], [3, 71], [4, 69], [6, 81]]; // mi re do# si la ... y salto a la aguda (en negras)
const ACORDES = [[45, 52, [64, 69, 73]], [50, 52, [62, 66, 69]]];      // compas 1: La; compas 2: Re y Mi
/** un pase del motivo (2 compases) desde t0; v = velocidad (1 normal, 2 doble) */
function motivo(y, t0, v = 1, amp = 1, juguetón = false) {
  const b = BEAT / v;
  MOTIVO.forEach(([k, n], i) => instr.celesta(y, t0 + k * b, n, 0.5 * amp, i === 4 ? 1.5 / v : 0.9 / v + 0.3));
  // bajo en 1 y 3 de cada compás, y arpegio suave en los contratiempos
  for (let c = 0; c < 2; c++) {
    const [b1, b3, arp] = ACORDES[c];
    instr.celesta(y, t0 + (4 * c) * b, b1, 0.5 * amp, 1.0);
    instr.celesta(y, t0 + (4 * c + 2) * b, b3 === 52 && c === 0 ? 52 : b3, 0.4 * amp, 1.0);
    for (let j = 0; j < 4; j++) {
      const t = t0 + (4 * c + j + 0.5) * b;
      instr.celesta(y, t, arp[(j + c) % 3], 0.17 * amp, 0.5);
      if (juguetón && j % 2 === 1) instr.celesta(y, t + b * 0.25, arp[(j + 1) % 3] + 12, 0.1 * amp, 0.4);
    }
  }
}
const capa = (build, segs) => { const y = new Float32Array(s.NV); build(y); return s.busMusica(y, segs); };
const capas = [];
const musica = (build, segs) => capas.push(capa(build, segs));

// 1. Entra el motivo (0 -> congelado 11.0, corte de golpe)
const tCong = m.pw(2, /^pausa$/);
musica((y) => { for (let t = 0; t < tCong; t += 8 * BEAT) motivo(y, t); }, [[0, tCong, 0.012, -17]]);
// 2. En la explicacion: solo un tin muy bajito en el 2 y el 4, como hielos que chocan
const tExpl = inicios[3];
musica((y) => { for (let k = 1; k < 400; k += 2) { const t = k * BEAT; if (t > tDesc - 0.2) break; if (t >= tExpl) instr.celesta(y, t, k % 4 === 1 ? 88 : 93, 0.4, 0.5); } }, [[tExpl, tDesc - 0.2, 0.15, -33]]);
// 3. N8: las seis notas del anillo (la-do#-mi-la-mi-do#), una por molecula
const tAnillo = m.pw(7, /^anillos$/) + 0.15;
musica((y) => { [69, 73, 76, 81, 76, 73].forEach((n, i) => { instr.celesta(y, tAnillo + i * 0.26, n, 0.5, 1.2); instr.celesta(y, tAnillo + i * 0.26 + 0.005, n + 12, 0.15, 0.8); }); }, [[tAnillo - 0.05, tAnillo + 2.9, 0.4, -20]]);
// 4. La respuesta: acorde de La mayor con sexta (La, Do#, Mi, Fa#)
const tS4 = m.pw(8, /^nueve$/);
musica((y) => { [57, 61, 64, 66, 69, 73].forEach((n, i) => instr.celesta(y, tS4 + i * 0.012, n, 0.45, 2.6)); }, [[tS4 - 0.05, tS4 + 3.0, 0.5, -13]]);
// 5. Remate: regresa el motivo, mas juguetón
const tCam = rel(84.6), tFest = rel(87.6), tDer = rel(90.0), tFinal = rel(91.8);
musica((y) => { for (let t = tDesc + 0.15; t < tCam - 0.01; t += 8 * BEAT) motivo(y, t, 1, 1, true); }, [[tDesc + 0.15, tCam, 0.05, -17]]);
// 6. Camara rapida: el motivo al doble de rapido, como reloj
musica((y) => { for (let t = tCam; t < tFest; t += 4 * BEAT) motivo(y, t, 2, 1, false); }, [[tCam, tFest, 0.05, -17]]);
// 7. Festejo: la nota de arriba, fuerte; sigue el motivo normal bajito
musica((y) => { instr.celesta(y, tFest, 93, 0.6, 1.6); instr.celesta(y, tFest, 81, 0.45, 1.6); instr.celesta(y, tFest, 57, 0.4, 1.6); }, [[tFest - 0.02, tFest + 1.6, 0.4, -10]]);
musica((y) => { for (let t = tFest + 1.0; t < tDer - 0.05; t += 8 * BEAT) motivo(y, t, 1, 0.8, true); }, [[tFest + 1.0, tDer - 0.05, 0.05, -20]]);
// 8. Derrame: el salto final se cae (glissando hacia abajo)
musica((y) => { for (let i = 0; i < 14; i++) instr.celesta(y, tDer + i * 0.065, 93 - i * 1.7, 0.45, 0.35); }, [[tDer - 0.02, tDer + 1.3, 0.3, -14]]);
// 9. Cierre: el motivo una vez, lento, y termina en La
const L = [0, 0.5, 1.05, 1.65, 2.4];
musica((y) => {
  [76, 74, 73, 71].forEach((n, i) => instr.celesta(y, tFinal + L[i], n, 0.5, 1.0));
  instr.celesta(y, tFinal + L[4], 69, 0.55, 2.6); instr.celesta(y, tFinal + L[4], 57, 0.45, 2.6); instr.celesta(y, tFinal + L[4], 45, 0.5, 2.6); instr.celesta(y, tFinal + L[4], 64, 0.2, 2.6);
  instr.celesta(y, tFinal, 45, 0.45, 1.0); instr.celesta(y, tFinal + 1.05, 50, 0.4, 1.0);
}, [[tFinal - 0.02, DUR, 1.2, -17]]);
hito('musica-entra', 0.0, 'entra el motivo de celesta');
hito('congelado', tCong, 'silencio de golpe: se corta la musica y las chicharras');
hito('acorde-respuesta', tS4, 'acorde de La mayor con sexta en +9 %');

// ── Efectos y sonidos de Tilo, momento por momento ──────────────────────────────────────────────────────────────────
const E = (nombre, y, t, rel, pan = 0) => { m.pon(y, t, rel, pan); hito(nombre, t, 'efecto'); };

// Ambiente: chicharras (se cortan en el congelado y regresan al descongelar)
m.fondo(chicharras(tCong + 0.1), 0, 24, [[0, 0], [0.4, 1], [tCong, 1], [tCong + 0.012, 0], [tCong + 0.1, 0]]);
const tChi = tDesc + 0.4;
m.fondo(chicharras(DUR - tChi), tChi, 24, [[0, 0], [0.6, 1], [DUR - tChi - 1.2, 1], [DUR - tChi, 0.5]]);

// 1-5: gancho
tilo('uf', 0.5);
E('plop-hielo', plopHielo(), 1.2, 9, -0.1);
tilo('mm', 3.4);
E('boing-remolino-?', ef.boing(260, 620, 0.35, 0.25), 3.4, 12);
E('golpe-pregunta', ef.sello(r, 0.5), 3.8, 12);
[[4.9, 'hunde'], [7.1, 'hunde'], [10.45, 'hunde']].forEach(([t, k]) => E('blub-' + k, blub(), t, 11));
[[5.8, 'sale'], [7.9, 'sale']].forEach(([t, k]) => E('plop-' + k, ef.plopSeco(), t, 11));
tilo('hm', 8.6);
// congelado
E('congelado', ef.congelado(r), tCong, 8);
m.fondo(ef.zumbidoCongelado(tDesc - tCong, r), tCong + 0.5, 25, [[0, 0], [0.5, 1], [tDesc - tCong - 1.2, 1], [tDesc - tCong - 0.5, 0]]);
// 6: el mantel
E('cascada-fichas', cascadaFichas(1.0), 12.9, 14);
E('fuup-mantel-resbala', fuup(), 13.7, 12);
E('flap-mantel-pasto', ef.choqueSuave(r), 14.2, 12);
tilo('oh', 14.0);
// libro desplegable: una hoja por dibujo
[15.0, 19.8, 28.6, 57.2, 64.0].forEach((t) => E('fiu-hoja', fiu(), t, 15));
E('rasp-tache', ef.rasgado(r, 0.4), 17.6, 16, -0.2);
// 8: balanza
E('rechinido-balanza', ef.resbalon(r), 21.0, 13);
E('rechinido-balanza', ef.resbalon(r), 24.6, 13);
E('sello-1kg', ef.sello(r, 1.2), m.pw(4, /^kilo$/), 7);
E('sello-920g', ef.sello(r, 1.2), m.pw(4, /^gramos$/), 7);
hito('S1', m.pw(4, /^kilo$/), 'sello 1 kg');
hito('S2', m.pw(4, /^gramos$/), 'sello 920 g');
// 9: moleculas, bups de globo
{ let t = 29.4; for (let i = 0; i < 18; i++) { E('bup-globo', ef.rebote(380 + 260 * r(), 0.5), t, 17 + 3 * r(), (r() - 0.5) * 0.8); t += 0.28 + 0.3 * r(); } }
tilo('risita', 33.4);
// 10: manitas
E('escarcha', escarcha(0.9), 37.0, 15);
{ let t = 37.9; for (let i = 0; i < 10; i++) { E('clic-manita', ef.clic(r, true), t, 15 + 2 * r(), (r() - 0.5) * 0.8); t += 0.16 + 0.1 * r(); } }
const tS3 = m.pw(6, /^vecinos$/);
E('sello-4vecinos', ef.sello(r, 1), tS3, 7); hito('S3', tS3, 'sello 4 vecinos');
// 11: anillos y la tapa que no cierra
E('tapa-rebota', ef.rebote(310, 1), m.pw(7, /^caben$/) + 0.1, 14);
E('tapa-rebota', ef.rebote(290, 0.8), m.pw(7, /^caben$/) + 0.45, 15);
hito('anillo-seis-notas', tAnillo, 'seis tin en circulo (la do# mi la mi do#)');
// 12: la caja crece, tapa salta, sello +9 %
const tCrece = m.pw(8, /^crece$/);
E('pop-tapa', ef.splat(r, 0.4), tCrece + 0.5, 9);
E('regla-gis', ef.tin(2300, 0.1, 0.8), tCrece + 1.0, 14);
E('sello-+9%', ef.sello(r, 1.8), tS4, 5); hito('S4', tS4, 'sello +9 % (la respuesta)');
const tFlota = m.pw(8, /^flota$/);
E('boing-remolino-!', ef.boing(300, 760, 0.35, 0.2), tFlota, 10);
E('plof-flota', ef.plopSeco(), tFlota - 0.15, 14);
tilo('aaah', tFlota + 0.55);
// 14: frascos
const tHunde = m.pw(9, /^hunde$/);
E('clonc', clonc(), tHunde, 9); E('tin-hielo', ef.tin(2600, 0.12, 0.9), 57.9, 13);
// 15: lago
[64.5, 66.0, 67.7].forEach((t, i) => E('blub-apagado', blub(210 + 40 * i), t, 18));
const tS5 = m.pw(10, /^grados$/);
E('sello-4grados', ef.sello(r, 1), tS5, 7); hito('S5', tS5, 'sello 4 grados');
tilo('ooh', m.pw(10, /^peces$/) + 0.3);
// 16: gis y el sello 0 gotas
E('gis-raya-punteada', ef.rasgado(r, 0.6), m.pw(11, /^derrite$/), 15);
E('dibujos-se-acuestan', ef.whoosh(r, 0.5, 2600, 500, 1.5, 0.4), inicios[11] + 0.1, 15);
const tS6 = m.pw(11, /^gota$/);
E('sello-0gotas', ef.sello(r, 1), tS6, 7); hito('S6', tS6, 'sello 0 gotas');
{ const y = s.mk(1.2); instr.celesta(y, 0, 93, 0.6, 1.1); E('gotita-celesta-que-no-cae', y, tS6 + 0.5, 12); }
// 17: descongelado
E('descongelado', ef.descongelado(r), tDesc, 8); hito('descongelado', tDesc, 'regresa el color y la musica');
// 18: remate, el hielo grande y la jarra
E('plop-hielo-grande', plopHielo(), rel(82.5), 9);
E('chorro-jarra', chorro(1.5), rel(83.1), 13); E('tip-ultima-gota', tip(1700), rel(84.45), 12);
tilo('mmm', rel(83.0));
// 19: camara rapida: tic-tac de celesta/reloj
{ let k = 0; for (let t = tCam; t < tFest - 0.1; t += 0.3125) { E('tic-tac', ef.tic(k % 2 === 0), t, 20); k++; } }
hito('camara-rapida', tCam, 'musica al doble, tic-tac');
// 20: festejo
tilo('ja', rel(87.6)); hito('festejo', tFest, 'nota de arriba fuerte');
E('boing-remolino-!-alto', ef.boing(320, 840, 0.35, 0.2), tFest + 0.35, 11);
// 21: otro hielo, derrame
E('plop-hielo-otro', plopHielo(), tDer, 9, 0.1); hito('plop-derrame', tDer, 'mismo plop del inicio, a proposito');
E('glu-glu-derrame', gluglu(1.2), tDer + 0.1, 13);
E('chorrito-mesa', chorro(1.2, false, true), tDer + 0.4, 17);
{ let t = rel(91.0); for (let i = 0; i < 5; i++) { E('tip-tenis', tip(1500 + 120 * i), t, 14, 0.3); t += 0.2 + 0.05 * r(); } }
E('derretido-remolino', ef.fiasco(), rel(91.0), 13); hito('derrite-remolino', rel(91.0), 'el ! se derrite');
// 22: charquito fresco
tilo('alivio', rel(92.6));
{ let t = rel(93.1); for (let i = 0; i < 4; i++) { E('chapoteo', chapoteo(), t, 15, (i % 2 ? 0.3 : -0.3)); t += 0.28; } }
tilo('risa', rel(93.8));
E('boing-remolino-regresa', ef.boing(280, 650, 0.3, 0.2), rel(93.4), 12);

// ── Mezcla ───────────────────────────────────────────────────────────────────────────────────────────────────────
const mus = s.estereo(s.NV);
capas.forEach((c) => s.sumar(mus, c));
s.terminar({ narr: N, fx: m.fx, mus });

hito('N-inicios', 0, N.frases.map((f) => `${f.h.linea.guion}=${f.inicioHabla.toFixed(2)}`).join(' '));
fs.writeFileSync(path.join(DIR, 'hitos.json'), JSON.stringify({
  video: 'hielo', nota: 'segundos del video; mandan palabras.json para la voz y estos hitos para los efectos',
  duracion: +DUR.toFixed(3), descongelado: +tDesc.toFixed(3),
  inicios: Object.fromEntries(N.frases.map((f) => [f.h.linea.guion, +f.inicioHabla.toFixed(3)])),
  hitos: hitos.sort((a, b) => a.t - b.t),
}, null, 2));
