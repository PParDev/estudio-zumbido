// Sonido de "La Luna que no le atina" (canal dudas, modo prueba), ~93 s. Sobre scripts/dudas/base-sonido.cjs.
// Voz: plancton a velocidad natural en public/audio/dudas/luna/voz-cruda/. Huecos cortos; los silencios de imagen que pide
// el guion (crecer tras el congelado, la respuesta de N9, el descongelado y el remate sin voz) son huecos fijos.
// Música propia: marimba en Sol mayor, vals 3/4, 96 negras por minuto (compás de 1.875 s). Motivo de 5 notas que da la
// vuelta: sol–si–re / si–sol. Silencio de golpe en el congelado, base muy baja en la explicación (bajo en el 1, tic en 2 y
// 3), acorde en la respuesta, vuelve en el descongelado y se acelera con las vueltas de la cuerda, se corta en el toc.
// Uso: npm run sonido:luna   (--sin-ffmpeg para saltar la medición con ffmpeg)
'use strict';
const fs = require('fs');
const path = require('path');
const { crearSonido } = require('./base-sonido.cjs');

const VIDEO = 'luna';
const TEXTOS = [
  'Tilo avienta la pelota para arriba… y siempre regresa.',
  'Pero la Luna lleva toda la tarde ahí, colgada de nada. ¿Quién la sostiene?',
  'Alto ahí, pelota. Y que el patio se haga chiquito.',
  'Primero, un mito: que allá arriba no hay gravedad. Sí hay: más débil, pero la Tierra jala a la Luna igual que a la pelota.',
  'Nomás que está lejísimos: a unos trescientos ochenta y cuatro mil kilómetros. Caben treinta Tierras en fila.',
  'Entonces, ¿por qué no se viene para acá? Hace siglos, un científico se imaginó esto.',
  'Una montaña altísima, y algo que sale disparado de lado. Despacito, cae cerca. Más fuerte, más lejos.',
  'Y a casi ocho kilómetros por segundo, sin aire que lo frene, cae y cae… pero el suelo se curva igual de rápido.',
  'Eso es la Luna: sí se está cayendo, todo el tiempo… pero va tan rápido de lado que nunca le atina a la Tierra.',
  'Va a un kilómetro por segundo. Y en cada segundo cae poquito más de un milímetro: justo lo que se dobla su camino.',
  'Así da la vuelta completa en unas veintisiete noches.',
  'Y cada año se aleja casi cuatro centímetros… más o menos lo que crece una uña.',
  'La Luna: más de cuatro mil millones de años sin atinarle. La pelota: cuatro vueltas.',
];
// huecos antes de cada frase (s): N4 = crecer; N6 = toc-toc a la Luna; N9 = pelotita da la vuelta; N10 = silencio de la
// respuesta (≥ 1.5 s); N13 = descongelado + remate (9.4 s desde el descongelado, que arranca 0.4 s tras N12)
const T_D = 0.4, T_N13 = 9.4;
const HUECOS = [0.3, 1.2, 0.6, 4.4, 0.5, 1.6, 0.4, 0.4, 1.5, 1.6, 0.5, 0.5, T_D + T_N13];
const FIN = 1.0;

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
const pon = m.pon;

// ── Hitos (palabras) ────────────────────────────────────────────────────────────────────────────────────────────
const tAlto = pw(2, /alto/);
const tChiquito = pw(2, /chiquito/);
const tKm = pw(4, /kilometros/);
const tFila = pw(4, /fila/);
const tAtina = pw(8, /atina/);
const tKmS = pw(9, /kilometro/);
const tMili = pw(9, /milimetro/);
const tNoches = pw(10, /noches/);
const tCenti = pw(11, /centimetros/);
const tD = fin[11] + T_D;            // descongelado
const tN13 = ini[12];
const R = (d) => tD + d;              // remate: tiempos del guion relativos al descongelado

// ── Voces extra de Tilo (con vozTilo, sin cambiar TILO) ─────────────────────────────────────────────────────────
const vt = s.vozTilo;
const T_eh = vt(0.5, [[0, 1.0, 'e', 0], [0.05, 1.05, 'e', 0.9], [0.2, 1.1, 'e', 0.85], [0.4, 1.45, 'e', 0.75], [0.5, 1.5, 'e', 0]]);          // "¿eh?"
const T_uaa = vt(1.1, [[0, 0.9, 'u', 0], [0.08, 1.0, 'u', 0.9], [0.35, 1.3, 'a', 1], [0.7, 1.55, 'a', 0.9, 0, 2], [0.9, 1.4, 'a', 0.6, 0, 2], [1.1, 1.2, 'o', 0]]); // "¡uaaa!"
const T_ho = vt(0.55, [[0, 1.0, 'o', 0, 0.3], [0.05, 1.05, 'o', 0.9, 0.3], [0.2, 1.1, 'o', 0.8], [0.4, 1.4, 'o', 0.7], [0.55, 1.45, 'o', 0]]);   // "¿ho?"
const T_ey = vt(0.45, [[0, 1.3, 'e', 0], [0.03, 1.5, 'e', 1], [0.2, 1.75, 'i', 0.95], [0.34, 1.6, 'i', 0.6], [0.45, 1.4, 'i', 0]]);              // "¡ey!"
const T_hup = vt(0.2, [[0, 1.2, 'u', 0, 1], [0.02, 1.3, 'u', 1, 0.8], [0.12, 1.45, 'o', 0.8], [0.2, 1.3, 'o', 0]]);                              // "¡hup!"
const T_ne = vt(1.3, [[0, 0.9, 'e', 0], [0.1, 0.95, 'e', 0.85, 0, 3], [0.5, 0.8, 'e', 0.8, 0, 4], [0.9, 0.7, 'e', 0.6, 0, 4], [1.3, 0.62, 'e', 0]]); // "ñeee" aturdido

// ── Efectos ────────────────────────────────────────────────────────────────────────────────────────────────────
const fup = (t, rel = 20) => pon(e.whoosh(r, 0.25, 500, 1500, 1.4, 0.4), t, rel, 0);
const pof = (t, rel = 18) => { const y = s.mk(0.25); s.B.golpeSeco(y, 0, { f0: 190, f1: 90, tau: 0.035, amp: 0.8 }); s.B.rafaga(y, 0, r, { tau: 0.03, amp: 0.3, lp: 700 }); pon(y, t, rel, 0); };
const toc = (t, rel = 17, f = 330) => { const y = s.mk(0.3); s.B.golpeSeco(y, 0, { f0: f, f1: f * 0.55, tau: 0.03, amp: 1 }); s.ring(y, 0, f * 2.9, 0.04, 0.2); pon(y, t, rel, 0); };
const PENTA = [1568, 1760, 1976, 2349, 2637, 2349, 1976, 1760];

// N1: pelota al aire (guion: 0.3 avienta, +1.0 cacha, +1.3 avienta, +2.3 cacha)
fup(ini[0] + 0.0); pof(ini[0] + 1.0); fup(ini[0] + 1.3); pof(ini[0] + 2.3);
// N2: ¿mm?, boing del remolino, golpecito de la pregunta (antes de N2)
m.tilo('T2', ini[1] - 1.0, 9);
pon(e.boing(300, 700, 0.4, 0.3), ini[1] - 0.8, 15, 0);
pon(e.tin(1800, 0.1, 0.8), ini[1] - 0.4, 20);
pon(e.saltito(r), pw(1, /colgada/) - 1.2, 20);                               // la pelota cae y rebota
pon(T_eh, fin[1] - 0.9, 11, 0.1);                                            // "¿eh?" buscando el hilo
// N3: sube la pelota, congelado en "Alto", zumbido, crecer, aterrizaje
fup(tAlto - 0.55, 17);
pon(e.congelado(r), tAlto, 13);
m.fondo(e.zumbidoCongelado(Math.max(2, fin[2] - tAlto + 0.4), r), tAlto + 0.3, 27, [[0, 0], [0.4, 1], [fin[2] - tAlto - 0.3, 1], [fin[2] - tAlto + 0.2, 0]]);
pon(e.whoosh(r, 3.4, 220, 3600, 1.3, 0.8), tChiquito + 0.15, 15);            // fiuuu que sube
pon(T_uaa, ini[3] - 2.6, 9, 0.1);                                            // "¡uaaa!"
[-1.5, -1.2, -0.85, -0.5].forEach((d, k) => pon(e.tin(PENTA[k * 2 % 8], 0.15, 0.6), ini[3] + d, 24, k % 2 ? 0.3 : -0.3)); // estrellitas
pon(e.pasoBlando(r, 1.2), ini[3] - 0.9, 20);                                 // aterriza en la línea de gis
// N4: sin gravedad, tache, flecha, jalar la cuerda
pon(e.tin(1700, 0.14), ini[3] + 0.4, 21); pon(e.tin(2100, 0.12, 0.8), ini[3] + 0.8, 22);
pon(e.rasgado(r, 0.4, 0.9), pw(3, /hay/, 1) - 0.05, 20);
pon(e.tin(1500, 0.14), pw(3, /jala/) - 0.1, 22);
pon(e.arrastre(r, 0.5), pw(3, /jala/) + 0.3, 24); pon(e.arrastre(r, 0.5), pw(3, /jala/) + 1.0, 24);
// N5: 30 Tierras con teclitas, S1 y chico; toc-toc a la Luna
for (let k = 0, t = ini[4] + 0.2; t < tKm - 0.35; k++, t += 0.19) pon(e.tin(PENTA[k % 8], 0.1, 0.55), t, 25, ((k % 5) - 2) * 0.15);
pon(e.rasgado(r, 0.5, 0.8), tKm - 0.55, 22);
pon(e.sello(r, 1.3), tKm, 11, 0);
pon(e.tin(2000, 0.1, 0.7), tFila, 21);
toc(fin[4] + 0.3, 17, 300); toc(fin[4] + 0.7, 17, 300);
pon(e.whoosh(r, 0.45, 2500, 900, 1.2, 0.5), fin[4] + 1.0, 24);              // soplido
pon(T_ho, fin[4] + 1.2, 11, 0.1);
// N6: corre de regreso, montaña de gis en "esto"
pon(e.whoosh(r, 0.7, 500, 2600, 1.5, 0.4), ini[5] - 0.05, 18, -0.3);
[0.25, 0.45, 0.65, 0.85, 1.05, 1.25].forEach((d, k) => pon(e.pasoBlando(r, 0.8), ini[5] + d, 23, k % 2 ? 0.3 : -0.3));
pon(e.rasgado(r, 0.7, 0.9), pw(5, /esto/) - 0.6, 21); pon(e.tin(2300, 0.1, 0.7), pw(5, /esto/) + 0.2, 21);
// N7: papirotazos (despacito, más fuerte)
const flick = (t, fuerte) => { pon(e.tic(true), t, 15 - (fuerte ? 2 : 0), 0); pon(e.whoosh(r, fuerte ? 0.5 : 0.35, 3400, 1800, 1.5, 0.4), t + 0.06, 21 - (fuerte ? 3 : 0), 0.2); pon(e.tin(fuerte ? 1500 : 1900, 0.1, 0.8), t + (fuerte ? 0.75 : 0.55), 21, 0.3); };
flick(pw(6, /despacito/) - 0.1, false);
flick(pw(6, /fuerte/) - 0.15, true);
// N8: truena los dedos, tercer papirotazo en "ocho", fiuuu que da la vuelta
const tOcho = pw(7, /ocho/);
pon(e.tic(false), tOcho - 0.9, 20); pon(e.tic(true), tOcho - 0.7, 19);
pon(e.tic(true), tOcho - 0.05, 12, 0);
pon(e.whoosh(r, 2.6, 400, 4200, 2, 0.35), tOcho, 17, -0.6);                  // se aleja
pon(e.whoosh(r, 2.0, 4200, 500, 2, 0.6), tOcho + 2.8, 18, 0.6);             // regresa
// roce en la nariz y círculo
pon(e.whoosh(r, 0.3, 700, 3000, 1.4, 0.5), fin[7] + 0.08, 14, 0);
pon(T_ey, fin[7] + 0.25, 10, 0.1);
pon(e.tin(2400, 0.1, 0.6), fin[7] + 0.9, 22);
// N9: círculo de gis, cayendo, de lado, S2 en "atina"
pon(e.rasgado(r, 0.6, 0.8), ini[8] - 0.2, 22);
pon(e.tin(1800, 0.14), pw(8, /cayendo/), 21); pon(e.boingCorto(), pw(8, /cayendo/) + 0.1, 25);
pon(e.whoosh(r, 0.9, 900, 3000, 1.6, 0.5), pw(8, /lado/) - 0.1, 20);
pon(e.boing(300, 760, 0.45, 0.3), tAtina, 17, 0.2);
pon(e.sello(r, 2), tAtina, 8, 0);
m.tilo('T3', tAtina + 0.4, 9);                                               // "¡oh!"
pon(e.tin(2300, 0.1, 0.6), tAtina + 0.9, 24);
// N10: lupa, S3, S4
pon(e.rasgado(r, 0.35, 0.7), tKmS - 0.5, 23);
pon(e.sello(r, 1.3), tKmS, 11, 0);
pon(e.tin(2600, 0.2, 0.6), tMili - 0.7, 21);                                  // lupa
pon(e.sello(r, 1.3), tMili, 11, 0);
// N11: 27 rayitas (tic-tac) y S5
for (let k = 0, t = ini[10] + 0.1; k < 27 && t < tNoches - 0.15; k++, t += 0.085) pon(e.tic(k % 2 === 0), t, 24, ((k % 5) - 2) * 0.1);
pon(e.sello(r, 1.3), tNoches, 11, 0);
// N12: regla, S6, uña
pon(e.rasgado(r, 0.4, 0.8), pw(11, /aleja/) - 0.1, 22);
pon(e.sello(r, 1.3), tCenti, 11, 0);
pon(e.tin(2100, 0.1, 0.6), pw(11, /una/) , 24);
// Descongelado y remate
pon(e.descongelado(r), tD, 13);
pof(R(1.8), 14);                                                              // la pelota en las manos
pon(e.pasoBlando(r, 1), R(2.2), 22); pon(e.pasoBlando(r, 1), R(2.7), 22, 0.3);
pon(e.boingCorto(), R(3.0), 20, 0.3);                                         // empujón
m.tilo('T4', R(3.4), 10, 0.1);                                                // risita
// la pelota gira, la cuerda se enrolla: vueltas cada vez más cortas; Tilo se agacha en 4.4, 5.2, 5.8
[3.2, 3.8, 4.3, 4.75, 5.15, 5.5, 5.8, 6.05, 6.25].forEach((d, k) => pon(e.whoosh(r, 0.22, 900 + 110 * k, 2200 + 200 * k, 1.5, 0.5), R(d), 22 - Math.min(3, k * 0.4), k % 2 ? 0.3 : -0.3));
[4.4, 5.2, 5.8].forEach((d, k) => { pon(T_hup, R(d) - 0.1, 11, 0.1); pon(e.pasoBlando(r, 0.8), R(d) + 0.15, 25); });
toc(R(6.4), 11, 260);                                                         // toc contra el poste
pon(e.tic(false), R(7.2), 27); pon(e.palomita(1800), R(7.3), 27);            // sacude las manos
[6.7, 7.0, 7.3, 7.55, 7.8, 8.0, 8.2].forEach((d, k) => pon(e.whoosh(r, 0.25, 2400 - 100 * k, 800, 1.4, 0.5), R(d), 23, k % 2 ? 0.3 : -0.3)); // cuerda que se desenrolla
pon(e.boing(180, 300, 0.4, 0.4, 0.5), R(8.4), 12, 0);                        // esponja en la nuca
pon(T_ne, R(8.8), 10, 0.1);                                                   // "ñeee"
pon(e.tin(2200, 0.18, 0.5), fin[12] + 0.15, 28);

// ── Música: marimba, Sol mayor, 3/4, 96 negras por minuto ──────────────────────────────────────────────────────
const NEG = 0.625;
const G2 = 43;
const RAIZ = [0, 5, 0, 7];                     // sol, do, sol, re (par de compases = motivo completo)
const compas = (y, t, d, k, nv, jug) => {
  const par = Math.floor(k / 2) % 4, a = RAIZ[par], impar = k % 2 === 1;
  s.instr.marimba(y, t, G2 + a - (a === 7 ? 12 : 0), 0.85 * nv, 0.6);     // bajo en el 1
  if (!impar) {
    s.instr.marimba(y, t, 67 + a, 0.6 * nv, 0.5);                          // sol
    s.instr.marimba(y, t + d, 71 + a - (a === 5 ? 1 : a === 7 ? 1 : 0), 0.6 * nv, 0.5);   // si (mi en do, fa# en re)
    s.instr.marimba(y, t + 2 * d, 74 + a, 0.65 * nv, 0.6);                 // re
    if (jug) s.instr.marimba(y, t + 1.5 * d, 79 + a, 0.2 * nv, 0.3);
  } else {
    s.instr.marimba(y, t, 71 + a - (a === 5 ? 1 : a === 7 ? 1 : 0), 0.6 * nv, 0.5); // si
    s.instr.marimba(y, t + d, 67 + a, 0.7 * nv, 0.9);                      // sol: vuelve donde empezó
    s.instr.marimba(y, t + 2 * d, 62 + a, 0.3 * nv, 0.3);
    s.instr.marimba(y, t + 2 * d, 66 + a, 0.25 * nv, 0.3);
    if (jug) s.instr.marimba(y, t + 2.5 * d, 74 + a, 0.2 * nv, 0.25);
  }
};
const full = new Float32Array(NV), base = new Float32Array(NV), ret = new Float32Array(NV), acorde = new Float32Array(NV), fin_ = new Float32Array(NV);
for (let k = 0, t = 0.3; t + 3 * NEG < tAlto + 0.5; k++, t += 3 * NEG) compas(full, t, NEG, k, 1, false);
const tBase = ini[3];
for (let k = 0, t = tBase; t < tD; k++, t += 3 * NEG) {                    // base muy baja: bajo en el 1, tic de madera en el 2 y el 3
  s.instr.marimba(base, t, G2 + RAIZ[Math.floor(k / 2) % 4] - (RAIZ[Math.floor(k / 2) % 4] === 7 ? 12 : 0), 0.7, 0.6);
  s.instr.pizz(base, t + NEG, 91, 0.12, 0.06); s.instr.pizz(base, t + 2 * NEG, 91, 0.12, 0.06);
}
// regresa completo, juguetón; con las vueltas de la cuerda (desde el empujón R(3)) el vals se acelera; se corta en el toc
{
  let t = tD + 1.6, k = 0, d = NEG;
  const tToc = R(6.4);
  while (t < tToc - 0.05) {
    if (t >= R(3.0)) d = Math.max(0.2, d * 0.84);
    compas(ret, t, d, k, 1, true);
    t += 3 * d; k++;
  }
  // el cuarto de segundo antes del toc se corta con el segmento
}
// acorde de la respuesta (sol–si–re–sol, marimba)
[43, 55, 59, 62, 67].forEach((mi, i) => s.instr.marimba(acorde, tAtina + 0.01 * i, mi, 0.8, 1.6));
// cierre: el motivo una vez, lento, y acaba en sol
{
  const t0 = tD + 8.95, d = 1.0;
  s.instr.marimba(fin_, t0, G2, 0.7, 1.4);
  [[0, 67], [1, 71], [2, 74], [3, 71]].forEach(([i, mi]) => s.instr.marimba(fin_, t0 + 0.2 + i * d, mi, 0.55, 0.9));
  s.instr.marimba(fin_, t0 + 0.2 + 4 * d, 67, 0.65, 1.6); s.instr.marimba(fin_, t0 + 0.2 + 4 * d, G2, 0.6, 1.8);
}
// nota chueca en el golpe de la nuca
s.instr.marimba(ret, R(8.4), 63, 0.7, 0.5); s.instr.marimba(ret, R(8.4), 69, 0.5, 0.5);

const tope = (b, rel) => { let mx = 0; for (const c of ['L', 'R']) for (let i = 0; i < NV; i++) mx = Math.max(mx, Math.abs(b[c][i])); const g = Math.min(1, (m.PREF * s.db(-rel)) / Math.max(mx, 1e-9)); for (const c of ['L', 'R']) for (let i = 0; i < NV; i++) b[c][i] *= g; };
const a1 = s.busMusica(full, [[0.3, tAlto, 0.02, 20]]);
const a2 = s.busMusica(base, [[tBase, tD, 0.4, 27]]);
const a3 = s.busMusica(ret, [[tD + 1.6, R(8.9), 0.02, 20]]);
const a4 = s.busMusica(acorde, [[tAtina, tAtina + 2.4, 0.9, 18]]);
const a5 = s.busMusica(fin_, [[R(8.9), DUR, 1.0, 22]]);
// la nota chueca sale del mismo bus que el regreso; el segmento llega hasta R(8.9)
tope(a1, 16); tope(a2, 29); tope(a3, 16); tope(a4, 14); tope(a5, 16);
for (const b of [a2, a3, a4, a5]) s.sumar(a1, b);

console.log(`DUR ${DUR} | alto ${tAlto.toFixed(2)} | chiquito ${tChiquito.toFixed(2)} | km ${tKm.toFixed(2)} | fila ${tFila.toFixed(2)} | atina ${tAtina.toFixed(2)} | S3 ${tKmS.toFixed(2)} | S4 ${tMili.toFixed(2)} | noches ${tNoches.toFixed(2)} | centimetros ${tCenti.toFixed(2)} | descongelado ${tD.toFixed(2)} | N13 ${tN13.toFixed(2)}`);
console.log('inicios: ' + ini.map((t, k) => `N${k + 1} ${t.toFixed(2)}`).join(' · '));
s.terminar({ narr, fx: m.fx, mus: a1 });
