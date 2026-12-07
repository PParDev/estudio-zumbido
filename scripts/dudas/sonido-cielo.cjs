// Sonido de "El cielo que sí trae violeta" (canal dudas, modo prueba), ~94 s. Sobre scripts/dudas/base-sonido.cjs.
// Voz: plancton a velocidad natural en public/audio/dudas/cielo/voz-cruda/ (lineas.json). Cada frase se coloca en el
// inicio que dice el guion o, si la voz de la anterior no deja, justo después (huecos calculados con la voz real).
// Música propia: pizzicato en Mi bemol mayor, 2/4, 112 negras por minuto. Motivo de 7 notas que suben como el arcoíris
// (mib–fa–sol–lab–sib–do–re): la séptima, "la violeta", suena fantasma hasta el remate. Silencio de golpe en el congelado,
// base muy baja (bajo en el 1, tic en el 2) en la explicación, acorde en la respuesta, vuelve en el descongelado, motivo
// completo con la séptima fuerte en el remate, nota que baja en el segundo crac y cierra lento en mib.
// Uso: npm run sonido:cielo   (--sin-ffmpeg para saltar la medición con ffmpeg)
'use strict';
const fs = require('fs');
const path = require('path');
const { crearSonido } = require('./base-sonido.cjs');

const VIDEO = 'cielo';
const DIR = path.join(__dirname, '..', '..', 'public', 'audio', 'dudas', VIDEO);
const leer = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const TEXTOS = leer(path.join(DIR, 'lineas.json')).lineas.map((l) => l.texto);
const MED = leer(path.join(DIR, 'voz-cruda', 'medidas.json'));
const voz = (k) => MED.medidas.find((x) => x.id === 'n' + (k + 1) && x.rate === 0).voz;

// ── Colocación de las frases: inicio del guion, o tras la anterior con un hueco mínimo ────────────────────────────
const OBJ = [0.2, 4.6, 9.2, 11.6, 16.4, 22.4, 29.4, 36.8, 43.2, 48.0, 54.6, 60.4, 67.8, 73.2, null];
const MINGAP = [0.2, 0.35, 0.35, 0.35, 0.35, 1.0, 0.35, 0.35, 0.35, 0.8, 1.0, 0.35, 0.35, 0.35, 0.35];
const HUECOS = [];
const INI = [];
{
  let t = 0;
  TEXTOS.forEach((_, k) => {
    let ini;
    if (k === 14) { // remate: N15 = remate (descongelado + 1.2) + 7.4 s
      const tDesc = Math.max(81.4, INI[13] + voz(13) + 1.5);
      ini = tDesc + 1.2 + 7.4;
    } else ini = Math.max(t + MINGAP[k], OBJ[k]);
    HUECOS.push(+(ini - t).toFixed(3)); INI.push(ini); t = ini + voz(k);
  });
}
const FIN = 0.9;
const DUR = Math.ceil(Math.max(94, INI[14] + voz(14) + 1.5) * 100) / 100;

const s = crearSonido({ video: VIDEO, dur: DUR, narr: TEXTOS.map((t, k) => ['N' + (k + 1), t]), huecos: HUECOS, finHueco: FIN });
const { NV, TAU, S, B } = s;
const narr = s.narrador();
const m = s.mesa(narr);
const { pw, r } = m;
const ini = narr.frases.map((f) => f.inicioHabla), fin = narr.frases.map((f) => f.finHabla);
const e = s.ef;
const pon = m.pon;
const GUION = [0.2, 4.6, 9.2, 11.6, 16.4, 22.4, 29.4, 36.8, 43.2, 48.0, 54.6, 60.4, 67.8, 73.2, 90.0];

// ── Hitos ────────────────────────────────────────────────────────────────────────────────────────────────────────
const tCong = pw(2, /quieto/);                       // congelado
const tCaso = pw(13, /caso/);                        // respuesta S5
const tDesc = Math.max(81.4, fin[13] + 1.5);         // descongelado
const tR = tDesc + 1.2;                              // remate: pinta el cielo violeta
const tCrac2 = tR + 6.2;                             // segundo crac (88.8 en el guion)
const tN15 = ini[14];
// tiempo del guion ajustado a lo que corrió la voz hasta la frase `k`
const A = (k, t) => t + (ini[k] - GUION[k]);

// ── Efectos propios del video ───────────────────────────────────────────────────────────────────────────────────
const crac = () => { // gis que se desmorona + soplo de polvo (el mismo las dos veces)
  const rr = s.azar(777), y = s.mk(0.9);
  B.golpeSeco(y, 0, { f0: 1900, f1: 650, tau: 0.012, amp: 1 });
  B.golpeSeco(y, 0.045, { f0: 1300, f1: 500, tau: 0.01, amp: 0.6 });
  B.rafaga(y, 0.01, rr, { tau: 0.05, amp: 0.45, bp: 2600, q: 0.8 });
  const w = e.whoosh(rr, 0.55, 1400, 3200, 1.1, 0.35);
  for (let i = 0; i < w.length; i++) y[S(0.08) + i] += 0.5 * w[i];
  return y;
};
const shh = (dur) => { // escoba
  const n = S(dur), x = s.barrido(s.ruido(n, r), 2300, 3600, 0.9);
  for (let i = 0; i < n; i++) { const u = i / n; x[i] *= Math.pow(Math.sin(Math.PI * u), 1.2); }
  return x;
};
const wub = (f, am, dur) => { // rojo: grave y lento; violeta: agudo y rápido
  const n = S(dur), y = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR2, u = t / dur;
    ph += (TAU * f * (1 + 0.04 * Math.sin(TAU * am * t))) / SR2;
    y[i] = Math.sin(Math.PI * u) * (0.55 + 0.45 * Math.sin(TAU * am * t)) * (Math.sin(ph) + 0.3 * Math.sin(2 * ph));
  }
  return y;
};
const SR2 = s.SR;
const bajada = (f0, f1, dur) => { // nota de pizzicato que baja
  const n = S(dur), y = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR2; ph += (TAU * f0 * Math.pow(f1 / f0, Math.min(1, t / dur))) / SR2; y[i] = Math.min(1, t / 0.002) * Math.exp(-t / 0.18) * (Math.sin(ph) + 0.4 * Math.sin(2 * ph)); }
  return y;
};
const arpegio = (midis, paso, amp = 0.8) => { // arpegio de pizzicato + campanita
  const y = new Float32Array(S(paso * midis.length + 1.2));
  midis.forEach((md, k) => { s.instr.pizz(y, k * paso, md, amp, 0.5); s.instr.celesta(y, k * paso + 0.01, md + 12, amp * 0.5, 0.9); });
  return y;
};
const voces = { // sonidos de Tilo del guion que la base no trae, con vozTilo (sin palabras)
  hm: () => s.vozTilo(0.55, [[0, 0.9, 'm', 0], [0.05, 0.95, 'm', 1], [0.25, 1.0, 'm', 0.9], [0.4, 1.35, 'e', 0.8], [0.55, 1.4, 'e', 0]]),
  eh: () => s.vozTilo(0.5, [[0, 1.2, 'e', 0], [0.04, 1.2, 'e', 1], [0.2, 1.3, 'e', 0.9], [0.35, 1.6, 'e', 0.8], [0.5, 1.6, 'e', 0]]),
  aah: () => s.vozTilo(1.1, [[0, 1.0, 'a', 0], [0.08, 1.1, 'a', 1], [0.5, 1.5, 'a', 1, 0, 1.5], [0.9, 1.6, 'a', 0.7], [1.1, 1.5, 'a', 0]]),
  suspiro: () => s.vozTilo(1.2, [[0, 1.2, 'a', 0, 0.8], [0.15, 1.25, 'a', 0.6, 0.9], [0.6, 1.0, 'o', 0.5, 0.9], [1.2, 0.8, 'o', 0, 0.9]]),
  uh: () => s.vozTilo(0.5, [[0, 0.9, 'u', 0], [0.05, 0.95, 'u', 1], [0.3, 1.3, 'u', 0.9], [0.5, 1.35, 'u', 0]]),
  ay: () => s.vozTilo(0.6, [[0, 1.3, 'a', 0], [0.04, 1.4, 'a', 1], [0.2, 1.2, 'i', 0.9], [0.45, 0.95, 'i', 0.6], [0.6, 0.9, 'i', 0]]),
};
const tiloV = (k, t, rel = 7, pan = 0.1) => pon(voces[k](), t, rel, pan);

// ── Efectos de la línea de tiempo ───────────────────────────────────────────────────────────────────────────────
// 1: gancho (el crac a 2.9 y el T1 "¿mm?" a 3.2 van anclados a N1; N1 no se mueve)
pon(e.rasgado(r, 2.2, 0.8), 0.55, 18, -0.2);
pon(crac(), 2.9, 11, 0);
m.tilo('T2', 3.2);                                    // T1 "¿mm?" = T2 de la base
pon(e.boing(300, 760, 0.35, 0.2), 3.3, 13, 0);
pon(e.tic(true), 3.6, 14, 0);                         // golpecito de la pregunta
// 4: raya morada
pon(e.rasgado(r, 0.8, 0.8), A(1, 5.2), 18, 0);
tiloV('hm', A(1, 8.4), 7);                            // T2 "¿hm?"
// 5: congelado
pon(e.congelado(r), tCong, 8, 0);
m.fondo(e.zumbidoCongelado(tDesc - tCong + 0.4, r), tCong + 0.3, 27, [[0, 0.1], [0.5, 1], [2.2, 1], [3, 0.3], [tDesc - tCong - 0.4, 0.3], [tDesc - tCong + 0.4, 0]]);
// 6: tonk de vidrio
pon(e.tin(1350, 0.08, 1), A(2, 10.8), 12, 0); pon(e.tin(1080, 0.08, 1), A(2, 10.98), 12, 0);
// 7: ola de mar, tache en "Aquí no hay mar"
[12.2, 12.5, 12.8, 13.1].forEach((t, k) => pon(e.tin(1500 + 140 * k, 0.1, 0.9), A(3, t), 15, -0.2 + 0.1 * k));
pon(e.rasgado(r, 0.5, 0.8), pw(3, /aqui/), 17, 0);
// 8: prisma
pon(e.tin(1700, 0.1, 0.9), ini[4] + 0.3, 15, 0.1);
pon(e.arrastre(r, 2.6), ini[4] + 3.2, 13, 0.1);
pon(arpegio([75, 79, 82, 87, 91, 94], 0.07, 0.8), pw(4, /prisma/), 12, 0);
pon(s.TILO_SONIDOS.T3(), fin[4] + 0.1, 7, 0.1);       // T3 "¡ooh!"
// 9: rojo y violeta, sellos
pon(wub(110, 3, 1.2), pw(5, /rojo/) - 0.1, 13, -0.3);
pon(e.sello(r, 1.3), pw(5, /setecientos/), 9, 0);
pon(wub(1800, 38, 0.8), pw(5, /violeta/) - 0.1, 17, 0.3);
pon(e.sello(r, 1.3), pw(5, /cuatrocientos/), 9, 0);
pon(e.sello(r, 0.7), pw(5, /millonesimas/), 13, 0);
// 10: el aire
[0.3, 0.7, 1.1, 1.5, 1.8].forEach((t, k) => pon(e.tin(3000 + 600 * ((k * 5) % 3), 0.05, 0.6), ini[6] + t, 20, (k % 2 ? 1 : -1) * 0.5));
pon(e.tic(true), ini[6] + 2.2, 14, 0.2);
for (let k = 0; k < 9; k++) pon(e.rebote(1700 + 700 * ((k * 7) % 4), 0.6), pw(6, /rebotan/) + 0.15 * k, 17, ((k * 37) % 20) / 10 - 1);
// 11: chispitas paneadas, S3
for (let k = 0; k < 10; k++) pon(e.rebote(2000 + 500 * ((k * 5) % 4), 0.7), ini[7] + 0.4 + 0.5 * k, 16, k % 2 ? 0.8 : -0.8);
pon(e.sello(r, 1.2), pw(7, /diez/), 9, 0);
// 12: la escoba y la ventana negra
[0.2, 0.8, 1.4, 2.0].forEach((t) => pon(shh(0.5), ini[8] + t, 17, 0.1));
m.tilo('T1', fin[8] + 0.1);                           // T4 "¡oh!" = T1 de la base
// 13: el giro
pon(e.boing(380, 780, 0.5, 0.2), ini[9] - 0.4, 12, 0);
pon(e.boing(720, 240, 0.8, 0.35, 1), pw(9, /entonces/) - 0.5, 12, 0);
tiloV('eh', fin[9] + 0.3, 7);                         // T5 "¿eh?"
// 14: ancho del azul y del violeta
pon(e.rasgado(r, 0.4, 0.8), ini[10] + 0.4, 18, 0); pon(e.rasgado(r, 0.4, 0.8), ini[10] + 1.8, 18, 0);
{ const y = new Float32Array(S(2)); [70, 67, 63].forEach((md, k) => s.instr.pizz(y, 0.4 * k, md, [0.8, 0.4, 0.15][k], 0.6)); pon(y, ini[10] + 3.0, 15, 0); }
// 15: las barras
pon((() => { const y = s.mk(0.6); B.golpeSeco(y, 0, { f0: 120, f1: 50, tau: 0.12, amp: 1 }); return y; })(), ini[11] + 0.2, 8, 0);
pon(e.sello(r, 1.2), pw(11, /cien/), 9, 0);
pon(e.sello(r, 0.6), pw(11, /cien/) + 0.35, 14, 0);
pon(e.tic(true), pw(11, /ojo/) + 0.9, 13, 0.2);
// 16: ojo, vasitos, igualdad
[0.2, 0.5, 0.8].forEach((t, k) => pon(e.tin(1300 + 220 * k, 0.1, 0.8), ini[12] + t, 16, 0));
for (let k = 0; k < 16; k++) {
  const azul = k % 3 !== 2;
  const y = s.mk(0.7); s.instr.pizz(y, 0, azul ? 84 + [0, 3, 7][k % 3] : 79, 0.8, 0.4);
  pon(y, ini[12] + 1.2 + 0.28 * k, 18, azul ? 0.3 : -0.3);
}
[0, 0.2, 0.55, 0.75].forEach((t, k) => pon(e.tin(1200 + 150 * k, 0.1, 0.8), pw(12, /igual/) - 0.5 + t, 16, 0));
// 17–18: la respuesta
pon(e.sello(r, 1.8), tCaso, 7, 0);
pon(e.boing(300, 800, 0.4, 0.2), tCaso + 0.05, 12, 0);
tiloV('aah', fin[13] + 0.2, 7);                       // T6 "¡aaah!"
// 19: descongelado
pon(e.descongelado(r), tDesc - 0.4, 8, 0);
// 20: remate, Tilo pinta su cielo violeta
for (let k = 0; k < 6; k++) pon(e.rasgado(r, 0.22, 0.9), tR + 0.7 + 0.4 * k, 18, ((k * 3) % 5 - 2) * 0.15);
m.tilo('T4', tR + 1.4);                               // T7 risita = T4 de la base
// 21: acostado
tiloV('suspiro', tR + 4.0, 8);                        // T8
pon(e.rasgado(r, 0.9, 0.5), tR + 4.3, 20, 0);
// 22–23: se levanta, el gis se desmorona otra vez
tiloV('uh', tR + 5.6, 7);                             // T9
pon(crac(), tCrac2, 11, 0);
tiloV('ay', tCrac2 + 0.2, 7);                         // T10
// 24: la nube
pon(e.boing(300, 700, 0.35, 0.2), tN15 - 0.1, 14, 0);
m.tilo('T5', Math.max(tN15 + 2.8, fin[14] + 0.15));   // T11 risa corta = T5 de la base

// ── Música ──────────────────────────────────────────────────────────────────────────────────────────────────────
const mus = new Float32Array(NV);
const NEG = 60 / 112, CORCHEA = NEG / 2, COMPAS = NEG * 2;
const MOTIVO = [63, 65, 67, 68, 70, 72, 74];
const AMP = [0.8, 0.65, 0.7, 0.7, 0.75, 0.8];
const motivo = (t0, sep = CORCHEA, ultima = 0.12, amp = 1) => {
  MOTIVO.forEach((md, i) => s.instr.pizz(mus, t0 + i * sep, md, (i < 6 ? AMP[i] : ultima) * amp, 0.4));
};
const bajo = (t0, compases, amp = 1.1, tic = true) => {
  for (let c = 0; c < compases; c++) {
    const t = t0 + c * COMPAS;
    s.instr.pizz(mus, t, c % 2 ? 46 : 51, amp, 0.5);
    if (tic) { const y = e.tic(false); for (let i = 0; i < y.length; i++) if (S(t + NEG) + i < NV) mus[S(t + NEG) + i] += 0.3 * amp * y[i]; }
  }
};
const acordeTriada = (t, amp = 0.5) => { s.instr.pizz(mus, t, 67, amp, 0.3); s.instr.pizz(mus, t, 70, amp * 0.8, 0.3); };
// A: gancho, hasta el congelado
for (let t = 0.2; t < tCong; t += 2 * COMPAS) { motivo(t); bajo(t, 2, 1.0, false); acordeTriada(t + NEG, 0.25); acordeTriada(t + COMPAS + NEG, 0.25); }
// B: explicación, base muy baja
const tB = ini[3] - 0.05, tB1 = tCaso - 0.1;
bajo(tB, Math.floor((tB1 - tB) / COMPAS), 1.0, true);
// C: acorde de la respuesta
[51, 58, 63, 67, 70, 75].forEach((md, k) => s.instr.pizz(mus, tCaso + 0.02 * k, md, 0.8, 0.9));
[0.5, 1.0].forEach((d, k) => [63, 67, 70].forEach((md) => s.instr.pizz(mus, tCaso + d, md, 0.3 / (k + 1), 0.4)));
// D: descongelado (séptima fantasma) y remate (séptima fuerte), hasta el segundo crac
{
  const sepD = CORCHEA * 0.9;
  motivo(tDesc, sepD, 0.12, 1.0); bajo(tDesc, 1, 1.0, true);
  let t = tR, primera = true;
  while (t + 7 * sepD < tCrac2 - 0.05) {
    motivo(t, sepD, primera ? 1.1 : 1.0, 1.0); bajo(t, 2, 1.0, true); acordeTriada(t + NEG * 0.9 * 1, 0.3);
    primera = false; t += 2 * COMPAS * 0.9;
  }
  const y = bajada(s.instr.nota(70), s.instr.nota(58), 0.7); for (let i = 0; i < y.length; i++) mus[S(tCrac2) + i] += y[i];
}
// E: cierre, el motivo una vez, lento, y mib
{
  const sep = 0.36;
  motivo(tN15 + 0.1, sep, 0.4, 0.9);
  s.instr.pizz(mus, tN15 + 0.1 + 7 * sep, 75, 1.0, 1.0); s.instr.pizz(mus, tN15 + 0.1 + 7 * sep, 51, 1.0, 1.0); s.instr.pizz(mus, tN15 + 0.1 + 7 * sep, 63, 0.7, 1.0);
}
const bus = s.busMusica(mus, [
  [0.0, tCong, 0.02, -20],
  [tB, tB1, 0.3, -29],
  [tCaso - 0.02, tDesc, 0.8, -19],
  [tDesc, tCrac2 + 0.9, 0.3, -19],
  [tN15, DUR, 0.8, -19],
]);

s.terminar({ narr, fx: m.fx, mus: bus });
console.log('Inicios (s):', narr.frases.map((f) => `${f.h.linea.guion} ${f.inicioHabla.toFixed(2)}`).join(' | '), `| DUR ${DUR}`);
