// Sonido de "Los dedos de pasita" (canal dudas, modo prueba), ~93 s. Sobre scripts/dudas/base-sonido.cjs.
// Voz: plancton a velocidad natural en public/audio/dudas/dedos-arrugados/voz-cruda/. Duración = voz + huecos cortos + remate
// sin voz de ~7 s antes de N13. Efectos colgados de las palabras. Música propia: pizzicato en Fa mayor, 6/8, ~60 por
// negra con puntillo (compás de 2 s): motivo burbuja-gota (do–fa–la suben, la→re cae) con "blup" grave en el tiempo fuerte.
// Silencio de golpe en "quieta", base muy baja desde la yema, vuelve en el descongelado y se acelera con el desagüe.
// Uso: npm run sonido:dedos-arrugados   (--sin-ffmpeg para saltar la medición con ffmpeg)
'use strict';
const fs = require('fs');
const path = require('path');
const { crearSonido } = require('./base-sonido.cjs');

const VIDEO = 'dedos-arrugados';
const TEXTOS = [
  'Tilo lleva media hora en la tina… y sus dedos ya parecen pasitas.',
  'Los de los pies, igual. Pero los cachetes… lisitos. ¿Por qué solo ahí?',
  'A ver: que se quede quieta esa gota… y miremos de cerquita.',
  'Esta es la yema de su dedo. Las rayas son la huella, y están llenas de poros: por ahí sale el sudor.',
  '¿Será que la piel se hincha de agua, como esponja? Con eso no alcanza.',
  'En mil novecientos treinta y seis, unos médicos vieron algo raro: si el nervio de un dedo estaba dañado, ese dedo no se arrugaba. Ni con horas de agua.',
  'O sea: no lo hace el agua sola. Lo hace el cuerpo, solito, sin preguntarle a nadie.',
  'La idea más aceptada: el agua entra por los poros, le baja la sal a la piel… y los nervios dan el aviso.',
  'Y aquí está la respuesta: las venitas de abajo se aprietan, el dedo se desinfla un poquito… y la piel de arriba, que no se encoge, se tiene que doblar.',
  'Solo pasa en palmas y plantas, la piel sin pelo. Y en agua tibia, empieza a los pocos minutos.',
  '¿Y para qué? Una idea: son llantas para lo mojado. En dos mil trece, con dedos arrugados, unas personas pasaron canicas mojadas doce por ciento más rápido.',
  'Pero en dos mil catorce, otro equipo probó con cuarenta personas… y no vio diferencia. Eso todavía se discute.',
  'Agarre: buenísimo. Puntería… todavía no.',
];
// huecos antes de cada frase (s): el de N4 deja el viaje a la yema; el de N13 es el remate sin voz
const HUECOS = [0.3, 0.8, 0.9, 2.8, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.4, 7.0];
const FIN = 0.9;

const MED = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'public', 'audio', 'dudas', VIDEO, 'voz-cruda', 'medidas.json'), 'utf8').replace(/^﻿/, ''));
const voz = (k) => MED.medidas.find((x) => x.id === 'n' + (k + 1) && x.rate === 0).voz;
const DUR = Math.ceil((HUECOS.reduce((a, b) => a + b, 0) + TEXTOS.reduce((a, _, k) => a + voz(k), 0) + FIN) * 100) / 100;

const s = crearSonido({ video: VIDEO, dur: DUR, narr: TEXTOS.map((t, k) => ['N' + (k + 1), t]), huecos: HUECOS, finHueco: FIN });
const { SR, NV, TAU, S } = s;
const narr = s.narrador();
const m = s.mesa(narr);
const { pw, r } = m;
const ini = narr.frases.map((f) => f.inicioHabla), fin = narr.frases.map((f) => f.finHabla);
const e = s.ef;

// ── Hitos ──────────────────────────────────────────────────────────────────────────────────────────────────────
const tQuieta = pw(2, /quieta/);
const tNo = pw(5, /arrugaba/);
const tDoblar = pw(8, /doblar/);
const tDoce = pw(10, /doce/);
const tCuarenta = pw(11, /cuarenta/);
const tN13 = ini[12];
const tD = fin[11] + 0.7; // descongelado
const tBloop = fin[2] + 0.35;

// ── Efectos ────────────────────────────────────────────────────────────────────────────────────────────────────
const plic = (t, rel = 22) => m.pon(e.rebote(1500, 0.5), t, rel, 0.2);
const pon = m.pon;
const brrr = s.vozTilo(1.0, [[0, 0.9, 'm', 0], [0.06, 0.95, 'u', 0.8, 0, 9], [0.9, 0.9, 'u', 0.7, 0, 9], [1.0, 0.9, 'u', 0]]);
const mandon = s.vozTilo(0.6, [[0, 1.0, 'm', 0], [0.05, 1.05, 'm', 0.9], [0.2, 0.95, 'm', 0.8], [0.26, 0.95, 'm', 0.05], [0.36, 1.0, 'm', 0.9], [0.55, 0.9, 'm', 0.8], [0.6, 0.85, 'm', 0]]);

// N1: tina, burbujas, gota de la llave
[0.5, 0.9, 1.6, 2.1, 3.0].forEach((t, k) => pon(e.plopSeco(), t, 26 + (k % 2) * 3, -0.3 + 0.2 * k));
plic(1.3); plic(3.4, 24);
m.tilo('T2', fin[0] + 0.1, 9);                       // "¿mm?"
pon(e.boing(300, 700, 0.4, 0.3), fin[0] + 0.8, 15, 0);   // remolino en ?
pon(e.tin(1800, 0.1, 0.8), ini[0] + 3.5, 20);        // golpecito de la pregunta
// N2: chapoteo, picar el cachete
pon(e.arrastre(r, 0.5), ini[1] - 0.1, 20); pon(e.saltito(r), ini[1] + 0.6, 22);
m.tilo('T1', pw(1, /lisitos/) + 0.5, 11);
[0.0, 0.5].forEach((d) => pon(e.tic(true), pw(1, /cachetes/) - 0.6 + d, 20));
// N3: congelado en "quieta", zumbido y salida al bloop
pon(e.congelado(r), tQuieta, 14);
m.fondo(e.zumbidoCongelado(Math.max(2, tBloop - tQuieta + 0.4), r), tQuieta + 0.3, 27, [[0, 0], [0.4, 1], [tBloop - tQuieta - 0.1, 1], [tBloop - tQuieta + 0.3, 0]]);
pon(e.absorbe(), tBloop, 14);                              // bloop
pon(e.whoosh(r, 1.2, 2600, 260, 1.4, 0.4), tBloop + 0.3, 17); // encogerse, baja la burbuja
pon(e.plopSeco(), tBloop + 1.7, 15);                       // revienta (plip)
pon(e.resbalon(r), tBloop + 1.95, 17); m.tilo('T6', tBloop + 1.85, 10);
// N4: pasos mojados y eco del poro
[0.2, 0.75, 1.3, 1.85, 2.4].forEach((d, k) => pon(e.pasoBlando(r, 0.8), ini[3] + d, 22, k % 2 ? 0.3 : -0.3));
pon(e.rebote(900, 0.5), pw(3, /poros/) + 0.1, 19, 0); pon(e.rebote(1350, 0.35), pw(3, /poros/) + 0.5, 24, 0.2);
// N5: salto en la esponja y esponja tachada
pon(e.saltito(r), pw(5 - 1, /hincha/) - 0.25, 18); pon(e.tin(1500, 0.14, 0.7), pw(4, /esponja/) + 0.5, 20);
pon(e.rasgado(r, 0.3, 0.8), pw(4, /alcanza/) - 0.3, 22);
// N6: dos dedos, nervio cortado, S1 "0 arrugas" y 1936
pon(e.tin(1700, 0.16), pw(5, /medicos/), 20);
pon(e.rasgado(r, 0.45, 0.9), pw(5, /nervio/), 21); pon(e.tin(1300, 0.12, 0.8), pw(5, /nervio/) + 0.5, 22);
pon(e.rasgado(r, 0.4, 0.9), pw(5, /dedo/, 1), 21);
pon(e.sello(r, 1.3), tNo, 11, 0); pon(e.tin(2300, 0.08, 0.6), tNo + 0.35, 24);
// N7: ordena al suelo y el suelo se frunce
pon(mandon, pw(6, /sola/) + 0.45, 17, 0.1);
pon(e.arrastre(r, 0.6), pw(6, /cuerpo/), 21); pon(e.boingCorto(), pw(6, /cuerpo/) + 0.3, 21);
// N8: hilito de agua, sal, avioncito de papel
pon(e.lluvia(r, 1.4), pw(7, /poros/) + 0.2, 26);
pon(e.tin(2000, 0.1, 0.6), pw(7, /sal/), 22);
pon(e.whoosh(r, 0.8, 1800, 4800, 2, 0.5), pw(7, /nervios/) - 0.1, 19, -0.4);
// N9: avioncito regresa, venitas, pliegues, S2 NERVIOS
pon(e.whoosh(r, 0.6, 4800, 1800, 2, 0.5), ini[8] - 0.1, 22, 0.4);
pon(e.absorbe(), pw(8, /aprietan/), 15); pon(e.absorbe(), pw(8, /aprietan/) + 0.22, 18);
pon(e.arrastre(r, 0.5), pw(8, /desinfla/), 20);
pon(e.rasgado(r, 0.5, 0.6), pw(8, /doblar/) - 0.45, 22);
pon(e.sello(r, 2), tDoblar, 8, 0); m.tilo('T3', tDoblar + 0.5, 9);
pon(e.boing(280, 760, 0.45, 0.3), tDoblar + 0.1, 17, 0.2);
// N10: silueta, palmas y plantas, vapor
pon(e.tin(1900, 0.14), pw(9, /palmas/), 21); pon(e.tin(1600, 0.14), pw(9, /plantas/), 21);
pon(e.calorcito(r, 1.6), pw(9, /tibia/) - 0.1, 24); pon(e.tic(false), pw(9, /minutos/), 22);
// N11: agua por los surcos, canicas, S3 12 %
pon(e.arrastre(r, 0.7), pw(10, /llantas/), 23);
[0, 0.16, 0.3, 0.46, 0.58, 0.74, 0.86].forEach((d, k) => pon(e.rebote(1700 + 140 * (k % 3), 0.6), pw(10, /canicas/, 0) + 0.15 + d, 21 + (k % 2) * 2, k % 2 ? 0.3 : -0.3));
pon(e.sello(r, 1.5), tDoce, 11, 0);
// N12: monitos, S4 40 personas, signo =
[0, 0.2, 0.4, 0.55].forEach((d, k) => pon(e.rebote(1600 + 160 * (k % 3), 0.5), pw(11, /equipo/) + d, 24, k % 2 ? 0.3 : -0.3));
pon(e.sello(r, 1.5), tCuarenta, 11, 0);
pon(e.tin(2100, 0.1), pw(11, /diferencia/) + 0.35, 20); pon(e.tin(2100, 0.1), pw(11, /diferencia/) + 0.5, 20);
pon(e.boing(300, 520, 0.3, 0.2), pw(11, /discute/), 26);
// Descongelado y remate
pon(e.descongelado(r), tD, 13); plic(tD + 1.3, 20);
pon(e.resbalon(r), tN13 - 5.6, 20); m.tilo('T4', tN13 - 5.2, 11);
pon(e.whoosh(r, 0.4, 700, 3200, 1.4, 0.5), tN13 - 4.5, 17);                       // jabón disparado
[[-4.15, 2300], [-3.9, 1700], [-3.7, 2000]].forEach(([d, f]) => pon(e.rebote(f, 0.8), tN13 + d, 19, d < -3.9 ? 0.4 : -0.4));
pon(e.plopSeco(), tN13 - 3.35, 15);                                                // plop al agua
pon(e.frasco(false), tN13 - 2.55, 12);                                             // pop del tapón
m.fondo((() => { const n = S(2.6); const z = s.barrido(s.ruido(n, r), 520, 160, 1.3); for (let i = 0; i < n; i++) { const t = i / SR; z[i] *= 0.65 + 0.35 * Math.sin(TAU * (3 + 2.5 * t) * t); } return z; })(), tN13 - 2.1, 14, [[0, 0], [0.3, 1], [1.7, 0.9], [2.5, 0]]);
pon(e.resbalon(r), tN13 - 1.6, 20, -0.4); pon(e.resbalon(r), tN13 - 0.9, 22, 0.4);   // chirrido del pato
pon(e.plopSeco(), tN13 - 0.75, 18);                                                // jabón en la cabeza
pon(brrr, tN13 - 0.4, 14, 0.1);                                                    // brrr
pon(e.tic(true), fin[12] + 0.05, 28);

// ── Música: pizzicato, Fa mayor, 6/8 (compás 2 s, corchea 1/3 s) ────────────────────────────────────────────────
const F2 = 41, ACORDE = [0, 5, 7, 0];   // F, Bb, C, F
const blup = (y, t, amp) => { // "blup" de agua grave en el tiempo fuerte
  const s0 = S(t); let ph = 0;
  for (let i = 0; i < S(0.22) && s0 + i < y.length; i++) { const tt = i / SR; ph += (TAU * (190 * Math.pow(0.45, tt / 0.12))) / SR; y[s0 + i] += amp * Math.min(1, tt / 0.004) * Math.exp(-tt / 0.07) * Math.sin(ph); }
};
const compas = (y, t, d, k, nivel, juguetón) => { // d = duración de la corchea
  const a = ACORDE[k % 4];
  blup(y, t, 0.7 * nivel);
  s.instr.pizz(y, t, F2 + a, 0.8 * nivel, 0.5);
  s.instr.pizz(y, t, 60 + a, 0.55 * nivel, 0.3);             // do (sube)
  s.instr.pizz(y, t + d, 65 + a, 0.55 * nivel, 0.3);         // fa
  s.instr.pizz(y, t + 2 * d, 69 + a, 0.6 * nivel, 0.3);      // la
  s.instr.pizz(y, t + 3 * d, 62 + a - (a === 7 ? 0 : 0), 0.7 * nivel, 0.1); // cae: re, staccato
  s.instr.pizz(y, t + 3 * d, 38 + a, 0.35 * nivel, 0.15);
  if (juguetón) { s.instr.pizz(y, t + 4 * d, 72 + a, 0.35 * nivel, 0.15); s.instr.celesta(y, t + 5 * d, 77 + a, 0.25 * nivel, 0.3); s.instr.pizz(y, t + 4 * d, 53 + a, 0.3 * nivel, 0.2); }
  else { s.instr.pizz(y, t + 4 * d, 65 + a, 0.25 * nivel, 0.2); s.instr.pizz(y, t + 5 * d, 69 + a, 0.22 * nivel, 0.2); }
};
const full = new Float32Array(NV), base = new Float32Array(NV), ret = new Float32Array(NV);
for (let k = 0, t = 0.1; t < tQuieta; k++, t += 2) compas(full, t, 1 / 3, k, 1, false);
for (let k = 0, t = tBloop + 1.8; t < tD; k++, t += 2) { // base muy baja: solo bajo y "plics"
  blup(base, t, 0.5); s.instr.pizz(base, t, F2 + ACORDE[k % 4], 0.6, 0.4);
  s.instr.pizz(base, t + 1.0, 72 + ACORDE[k % 4], 0.25, 0.12); s.instr.pizz(base, t + 1.667, 77 + ACORDE[k % 4], 0.2, 0.12);
}
let tt = tD, kk = 0; const tAccel = tN13 - 2.1; // desagüe
for (; tt + 2 <= tAccel; kk++, tt += 2) compas(ret, tt, 1 / 3, kk, 1, true);
for (let d = 1 / 3; tt < DUR - 1.2; kk++) {            // se acelera y gira con el desagüe
  const dd = Math.max(0.1, d);
  compas(ret, tt, dd, kk, 1, true);
  tt += 6 * dd; d *= 0.82;
}
const tGota = fin[12] + 0.15;
s.instr.pizz(ret, tGota, 69, 0.9, 0.2); s.instr.pizz(ret, tGota + 0.18, 62, 0.9, 0.3); blup(ret, tGota + 0.18, 0.8); // la → re, gota final
const a1 = s.busMusica(full, [[0, tQuieta, 0.03, 20]]);
const a2 = s.busMusica(base, [[tBloop + 1.8, tD, 0.5, 26]]);
const a3 = s.busMusica(ret, [[tD, DUR, 0.8, 20]]);
// tope de pico: los tramos poco densos salen con picos altos al igualar el RMS
const tope = (b, rel) => { let mx = 0; for (const c of ['L', 'R']) for (let i = 0; i < NV; i++) mx = Math.max(mx, Math.abs(b[c][i])); const g = Math.min(1, (m.PREF * s.db(-rel)) / mx); for (const c of ['L', 'R']) for (let i = 0; i < NV; i++) b[c][i] *= g; };
tope(a1, 16); tope(a2, 28); tope(a3, 16);
s.sumar(a1, a2); s.sumar(a1, a3);

console.log(`DUR ${DUR} | quieta ${tQuieta.toFixed(2)} | no se arrugaba ${tNo.toFixed(2)} | doblar ${tDoblar.toFixed(2)} | doce ${tDoce.toFixed(2)} | cuarenta ${tCuarenta.toFixed(2)} | fin N12 ${fin[11].toFixed(2)} | N13 ${tN13.toFixed(2)}`);
console.log('inicios: ' + ini.map((t, k) => `N${k + 1} ${t.toFixed(2)}`).join(' · '));
if (process.env.DBG) { const pk = (x, n) => { let mx = 0, mi = 0; for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > mx) { mx = Math.abs(x[i]); mi = i; } console.log(n, mx.toFixed(3), (mi / SR).toFixed(2)); }; pk(narr.capa.L, "narr"); pk(m.fx.L, "fx"); pk(a1.L, "mus"); }
s.terminar({ narr, fx: m.fx, mus: a1 });
