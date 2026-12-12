// Sonido de "El mar de la sala" (canal dudas, modo prueba), ~93 s. Sobre scripts/dudas/base-sonido.cjs.
// Voz: plancton (Qwen3-TTS) a velocidad natural en public/audio/dudas/caracol/voz-cruda/. Las frases se renumeraron N1–N16
// (la N6a del guion es la N6; todo lo demás sube uno): N6 polvo, N7 sangre, N8 pista, N9 aros, N10 resonar, N11 olas,
// N12 cabeza, N13 vaso/mano, N14 oreja, N15 respuesta, N16 remate.
// EL SONIDO ES LA EXPLICACIÓN: el "mar" del caracol no es una grabación de mar. Se hace con los ruidos de la sala (zumbido
// del refri + viento/cortina + gorgoteo de tubos) pasados por resonancias (bancos de filtros de banda angosta con cola).
//   - antes del "¡shh!": los tres ruidos claros + el "mar".
//   - cuarto callado (congelado → último aro): silencio de verdad; con el caracol al oído, un soplo finísimo.
//   - aros: cada ruido regresa solo al tocar su aro y el "mar" se arma por capas (refri → + viento → + tubos).
//   - resonar: el "mar" pasa de brillante a grave y redondo. Vaso: otras resonancias (agudo, delgado); mano: apagado.
//   - remate: el arroz en la charola por el mismo filtro del caracol suena más a playa que todo lo anterior.
// Música propia: ocarina sintetizada en Re mayor, 4/4, 92 negras por minuto. Motivo de 6 notas (re–fa♯–la–si, la–fa♯) con
// bajo de ocarina grave en el 1 y el 3. Se corta de golpe en el "¡shh!", vuelve despacito con el último aro, acorde en la
// respuesta, completa en el descongelado, se detiene con la ola de arroz, una nota que baja en el castillo y cierra en re.
// Uso: npm run sonido:caracol   (--sin-ffmpeg para saltar la medición con ffmpeg)
'use strict';
const fs = require('fs');
const path = require('path');
const { crearSonido } = require('./base-sonido.cjs');

const VIDEO = 'caracol';
const DIR = path.join(__dirname, '..', '..', 'public', 'audio', 'dudas', VIDEO);
const leer = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const TEXTOS = leer(path.join(DIR, 'lineas.json')).lineas.map((l) => l.texto);
if (TEXTOS.length !== 16) throw new Error('lineas.json debe tener N1–N16');

// huecos antes de cada frase (s). N2: mar + ¿mm? + pregunta; N4: "¡shh!" + congelado (0.3 + 0.3 + 0.5 s);
// N5: el caracol mudo; N9: aros; N12–N13: nube y soplo; N16: descongelado (1.8 s tras la respuesta) + remate (14.2 s).
const HUECOS = [0.2, 1.3, 0.6, 1.1, 1.6, 0.7, 0.4, 0.5, 1.0, 0.6, 0.5, 1.2, 1.5, 0.8, 0.9, 16.0];
const FIN = 1.8;
const MED = leer(path.join(DIR, 'voz-cruda', 'medidas.json'));
const voz = (k) => MED.medidas.find((x) => x.id === 'n' + (k + 1) && x.rate === 0).voz;
const DUR = Math.ceil((HUECOS.reduce((a, b) => a + b, 0) + TEXTOS.reduce((a, _, k) => a + voz(k), 0) + FIN) * 100) / 100;

const s = crearSonido({ video: VIDEO, dur: DUR, narr: TEXTOS.map((t, k) => ['N' + (k + 1), t]), huecos: HUECOS, finHueco: FIN, semilla: 6161 });
const { SR, NV, TAU, S, db, lp, hp, bp } = s;
const narr = s.narrador();
const m = s.mesa(narr);
const { pw, r, fx } = m;
const ini = narr.frases.map((f) => f.inicioHabla), fin = narr.frases.map((f) => f.finHabla);
const e = s.ef, pon = m.pon, B = s.B;

// ── Hitos (palabras y anclas) ───────────────────────────────────────────────────────────────────────────────────
const tMar0 = fin[0] + 0.3;                  // el caracol llega a la oreja y suena el mar
const tShh = fin[2] + 0.3;                   // "¡shh!"
const tF = tShh + 0.3;                       // congelado: silencio de golpe
const tPolvo = pw(5, /^polvo$/);
const tS1 = pw(7, /^mar$/);
const tRefri = pw(8, /^refri$/), tViento = pw(8, /^viento$/), tTubos = pw(8, /^tubos$/);
const tRes = pw(9, /^resonar$/);
const tOlas = pw(10, /^olas$/);
const tPlaya = pw(11, /^playa$/), tResto = pw(11, /^resto$/);
const tSop = fin[11] + 0.35;                 // soplido que borra la nube
const tVaso = pw(12, /^vaso$/), tMano = pw(12, /^mano$/), tDist = pw(12, /^distinto$/);
const tMedio = pw(13, /^medio$/);
const tH = pw(14, /^hueco$/);
const tD = fin[14] + 1.8;                    // descongelado
const R = (d) => tD + d;                     // remate: tiempos del guion relativos a 74.4 → d = guion − 74.4
const tOla = R(10.0), tCast = R(13.0);

// ── Voces de Tilo (con vozTilo, sin palabras; misma voz fija del canal) ─────────────────────────────────────────
const vt = s.vozTilo;
const T_mm = vt(0.64, [[0, 0.85, 'm', 0], [0.06, 0.9, 'm', 1], [0.28, 0.88, 'm', 0.95], [0.4, 1.0, 'm', 0.85], [0.55, 1.5, 'o', 0.8], [0.64, 1.55, 'o', 0]]);        // "¿mm?"
const T_eh = vt(0.5, [[0, 1.0, 'e', 0], [0.05, 1.05, 'e', 0.9], [0.2, 1.1, 'e', 0.85], [0.4, 1.45, 'e', 0.75], [0.5, 1.5, 'e', 0]]);                                // "¿eh?"
const T_resopla = vt(0.9, [[0, 1.2, 'e', 0, 1], [0.05, 1.15, 'e', 0.55, 1], [0.35, 0.95, 'e', 0.45, 1], [0.42, 1.0, 'e', 0.03, 1], [0.55, 1.1, 'e', 0.5, 1], [0.8, 0.9, 'o', 0.35, 1], [0.9, 0.85, 'o', 0, 1]]); // resoplido cansado
const T_aah = vt(1.1, [[0, 1.0, 'a', 0], [0.08, 1.1, 'a', 0.9], [0.4, 1.35, 'a', 1], [0.8, 1.2, 'a', 0.8, 0, 1.5], [1.1, 1.1, 'o', 0]]);                                // "¡aaah!"
const T_suspiro = vt(1.4, [[0, 1.2, 'o', 0, 1], [0.2, 1.15, 'o', 0.5, 1], [0.6, 1.0, 'u', 0.6, 1], [1.1, 0.8, 'u', 0.35, 1], [1.4, 0.75, 'u', 0, 1]]);                  // suspiro feliz
const T_uh = vt(0.28, [[0, 1.2, 'u', 0], [0.03, 1.5, 'u', 1], [0.14, 1.4, 'o', 0.9], [0.28, 1.2, 'o', 0]]);                                                          // "¡uh!"
const T_ay = vt(0.55, [[0, 1.5, 'a', 0], [0.03, 1.6, 'a', 1], [0.18, 1.5, 'i', 0.9], [0.4, 1.0, 'i', 0.6], [0.55, 0.95, 'i', 0]]);                                  // "ay"
const risita = () => s.TILO_SONIDOS.T4();

// ── Camas de ruido (el mar sale de aquí, no de una grabación) ───────────────────────────────────────────────────
const rnd = s.azar;
const rmsDe = (x) => { let q = 0; for (let i = 0; i < x.length; i++) q += x[i] * x[i]; return Math.sqrt(q / x.length) || 1; };
const norm = (x) => { const g = 1 / rmsDe(x); for (let i = 0; i < x.length; i++) x[i] *= g; return x; };
const suma = (...xs) => { const y = new Float32Array(NV); for (const x of xs) for (let i = 0; i < NV; i++) y[i] += x[i]; return y; };
let rmsV; { let q = 0, c = 0; const x = narr.capa.L; for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > 1e-4) { q += x[i] * x[i]; c++; } rmsV = Math.sqrt(q / c); }

function capaRefri() { // zumbido grave del refri: 60 Hz y armónicos + ruido grave
  const w = s.ruido(NV, rnd(11)); lp(w, 260, 0.7);
  const y = new Float32Array(NV);
  for (let i = 0; i < NV; i++) {
    const t = i / SR, wob = 1 + 0.04 * Math.sin(TAU * 0.21 * t);
    y[i] = 0.5 * wob * (Math.sin(TAU * 60 * t) + 0.6 * Math.sin(TAU * 120 * t + 0.4) + 0.38 * Math.sin(TAU * 180 * t + 1) + 0.18 * Math.sin(TAU * 240 * t)) + 2.4 * w[i] * (0.7 + 0.3 * Math.sin(TAU * 0.37 * t));
  }
  return norm(y);
}
function capaViento() { // viento y cortina que golpetea
  const w = s.ruido(NV, rnd(12)); lp(w, 1100, 0.7); hp(w, 140, 0.7);
  const f = s.ruido(NV, rnd(13)); bp(f, 2600, 0.6);
  const y = new Float32Array(NV);
  for (let i = 0; i < NV; i++) {
    const t = i / SR, g = 0.5 + 0.5 * Math.sin(TAU * 0.17 * t + 0.5) * Math.sin(TAU * 0.047 * t + 1.3);
    y[i] = w[i] * g + 0.35 * f[i] * Math.pow(Math.max(0, Math.sin(TAU * 3.3 * t)), 2) * g;
  }
  return norm(y);
}
function capaTubos() { // gorgoteo de tubos: burbujas con tono que sube + agua corriendo
  const y = new Float32Array(NV), q = rnd(14);
  let t = 0.1;
  while (t < DUR) {
    const f0 = 220 + q() * 500, d = 0.05 + 0.1 * q(), a = 0.3 + 0.7 * q(), n0 = S(t);
    let ph = 0;
    for (let i = 0; i < S(d) && n0 + i < NV; i++) { const u = i / S(d); ph += (TAU * f0 * (1 + 0.9 * u)) / SR; y[n0 + i] += a * Math.sin(Math.PI * u) * Math.sin(ph); }
    t += -Math.log(1 - q()) / 9;
  }
  const w = s.ruido(NV, rnd(15)); bp(w, 420, 2.5);
  for (let i = 0; i < NV; i++) y[i] += 0.9 * w[i] * (0.5 + 0.5 * Math.sin(TAU * 0.4 * (i / SR)));
  return norm(y);
}
// resonancias: suma de filtros angostos [frecuencia, q, ganancia] + vaivén lento de volumen (Tilo mueve el caracol apenas)
function resonar(x, picos, vaiven = 0.3, techo = 2200) {
  const y = new Float32Array(NV);
  for (const [f, q, g] of picos) { const z = Float32Array.from(x); bp(z, f, q); bp(z, f, q); for (let i = 0; i < NV; i++) y[i] += g * z[i]; }
  lp(y, techo, 0.7);
  for (let i = 0; i < NV; i++) { const t = i / SR; y[i] *= 1 - vaiven + vaiven * (0.5 + 0.5 * Math.sin(TAU * 0.11 * t + 0.6)) * (0.85 + 0.15 * Math.sin(TAU * 0.29 * t)) * 2; }
  return norm(y);
}
const BRILLANTE = [[160, 5, 1], [260, 6, 0.9], [420, 7, 0.8], [650, 7, 0.6], [1000, 6, 0.35]];
const GRAVE = [[130, 8, 1], [210, 9, 1], [330, 8, 0.7], [520, 7, 0.3]];
const VASO = [[420, 9, 0.8], [700, 10, 1], [1100, 9, 0.9], [1700, 8, 0.5]];
const MANO = [[110, 3, 1], [180, 3, 0.8], [300, 2.5, 0.4]];
const PLAYA = [[150, 2.5, 1], [250, 2.5, 1], [420, 2.5, 0.8], [700, 2.2, 0.6], [1200, 2, 0.4]];

console.log('Construyendo camas de ruido…');
const R_ = capaRefri(), V_ = capaViento(), T_ = capaTubos();
const SALA = suma(R_, V_, T_);
const mBR = [resonar(R_, BRILLANTE), resonar(V_, BRILLANTE), resonar(T_, BRILLANTE)];
const mFull = resonar(SALA, BRILLANTE);
const mGr = resonar(SALA, GRAVE, 0.35, 1400);
const mVaso = resonar(SALA, VASO, 0.25, 3200);
const mMano = resonar(SALA, MANO, 0.2, 700);
const olasRaw = s.ruido(NV, rnd(21)); lp(olasRaw, 1600, 0.7);
const mOlas = resonar(olasRaw, [[180, 1.6, 1], [320, 1.6, 0.9], [600, 1.6, 0.6], [1100, 1.5, 0.35]], 0.45, 2200);
const grano = s.ruido(NV, rnd(31)); hp(grano, 900, 0.7); lp(grano, 7000, 0.7);
{ const q = rnd(32); let g = 1; for (let i = 0; i < NV; i++) { if (i % 350 === 0) g = 0.35 + 0.65 * q(); grano[i] *= g; } }
const arrozExt = norm(Float32Array.from(grano));
const arrozPlaya = resonar(grano, PLAYA, 0.35, 2600);
const soplo = Float32Array.from(mGr);

// ── Envolventes y mezcla de camas ───────────────────────────────────────────────────────────────────────────────
const lin = (tab) => {
  const t_ = tab.slice().sort((a, b) => a[0] - b[0]);
  const env = new Float32Array(NV), n = t_.length;
  let k = 0;
  for (let i = 0; i < NV; i++) {
    const t = i / SR;
    while (k + 1 < n && t > t_[k + 1][0]) k++;
    if (t <= t_[0][0]) env[i] = t_[0][1];
    else if (k + 1 >= n) env[i] = t_[n - 1][1];
    else { const [a, va] = t_[k], [b, vb] = t_[k + 1]; env[i] = b > a ? va + ((vb - va) * (t - a)) / (b - a) : vb; }
  }
  return env;
};
// z: cama con RMS 1; rel: dB bajo el nivel (RMS) del narrador
const cama = (z, tab, rel) => {
  const env = lin(tab), g = rmsV * db(-rel);
  for (let i = 0; i < NV; i++) { const v = z[i] * env[i] * g; fx.L[i] += v; fx.R[i] += v; }
};
const corte = (t) => [[t - 0.012, 1], [t, 0]]; // silencio de golpe

// 1) antes del "¡shh!": el mar (todo el cuarto por resonancias) y los tres ruidos que se aclaran con la voz de N3
cama(mFull, [[tMar0, 0], [tMar0 + 0.9, 1], ...corte(tF)], 17);
const claro = [[0, 0.15], [ini[2] - 0.5, 0.2], [ini[2] + 0.1, 1], ...corte(tF)];
cama(R_, claro, 22); cama(V_, claro, 23); cama(T_, claro, 24);
// 2) cuarto callado: casi nada con el caracol al oído (apenas, no cero)
cama(soplo, [[fin[3] + 0.2, 0], [fin[3] + 0.6, 1], [fin[4] + 0.3, 1], [fin[4] + 0.7, 0]], 38);
cama(soplo, [[ini[6] + 5.6, 0], [ini[6] + 6.0, 1], [fin[7], 1], [fin[7] + 0.4, 0]], 38);
// 3) aros: cada ruido regresa solo (y se vuelve a congelar), el mar se arma por capas
cama(R_, [[tRefri - 0.05, 0], [tRefri + 0.15, 1], [tRefri + 1.7, 1], [tRefri + 2.3, 0]], 19);
cama(V_, [[tViento - 0.05, 0], [tViento + 0.15, 1], [tViento + 1.5, 1], [tViento + 2.1, 0]], 20);
cama(T_, [[tTubos - 0.05, 0], [tTubos + 0.15, 1], [tTubos + 1.5, 1], [tTubos + 2.1, 0]], 21);
const cruce = [ini[9] + 0.8, tRes + 0.5];
cama(mBR[0], [[tRefri + 0.1, 0], [tRefri + 0.7, 1], [cruce[0], 1], [cruce[1], 0]], 25);
cama(mBR[1], [[tViento + 0.1, 0], [tViento + 0.7, 1], [cruce[0], 1], [cruce[1], 0]], 25);
cama(mBR[2], [[tTubos + 0.1, 0], [tTubos + 0.7, 1], [cruce[0], 1], [cruce[1], 0]], 25);
// 4) resonar → grave y redondo; olas; cabeza; vaso y mano
cama(mGr, [[cruce[0], 0], [cruce[1], 1], [tOlas - 0.2, 1], [tOlas + 0.1, 0], [tOlas + 1.5, 0], [tOlas + 1.9, 1], [ini[12] - 0.05, 1], [ini[12] + 0.15, 0]], 19);
cama(mOlas, [[tOlas - 0.25, 0], [tOlas, 1], [tOlas + 1.4, 1], [tOlas + 1.7, 0]], 19);
cama(mVaso, [[tVaso - 0.1, 0], [tVaso + 0.2, 1], [tMano - 0.1, 1], [tMano + 0.15, 0]], 21);
cama(mMano, [[tMano - 0.1, 0], [tMano + 0.2, 1], [fin[12] + 0.4, 1], [fin[12] + 0.9, 0]], 23);
// 5) respuesta: el caracol, quieto y bajito, hasta el descongelado
cama(mGr, [[tH + 0.5, 0], [tH + 1.0, 1], [tD - 0.01, 1], [tD, 0]], 27);
// 6) remate: la sala regresa de golpe; el caracol oye su mar de sala; el arroz suena a playa
const salaViva = [[tD - 0.01, 0], [tD, 1], [DUR - 1.2, 1], [DUR - 0.05, 0]];
cama(R_, salaViva, 27); cama(V_, salaViva, 28); cama(T_, salaViva, 29);
cama(mGr, [[R(1.0), 0], [R(1.5), 1], [R(5.0), 1], [R(5.6), 0]], 20);
// el arroz en la charola: vaivén de ~2.4 s que crece (guion 79.6 → 84.4)
{
  const mece = [[R(5.0), 0]];
  for (let k = 0, t = R(5.2); t < tOla - 0.2; k++, t += 2.4) mece.push([t, 0.15], [t + 1.2, Math.min(1, 0.5 + 0.17 * k)]);
  mece.push([tOla - 0.1, 0.3], [tOla + 0.12, 0], [R(11.5), 0]);
  cama(arrozExt, mece, 21);
  const playa = mece.map(([t, v]) => [t, v > 0 ? 0.35 + 0.65 * v : 0]);
  cama(arrozPlaya, playa, 15);   // por el caracol: más fuerte y ancho que el mar de antes
  cama(arrozPlaya, [[R(13.6), 0], [R(14.6), 0.7], [DUR - 1.0, 0.7], [DUR - 0.01, 0]], 21);
}

// ── Efectos ─────────────────────────────────────────────────────────────────────────────────────────────────────
const toc = (t, rel = 17, f = 330) => { const y = s.mk(0.3); B.golpeSeco(y, 0, { f0: f, f1: f * 0.55, tau: 0.03, amp: 1 }); s.ring(y, 0, f * 2.9, 0.04, 0.2); pon(y, t, rel, 0); };
const pof = (t, rel = 18) => { const y = s.mk(0.25); B.golpeSeco(y, 0, { f0: 190, f1: 90, tau: 0.035, amp: 0.8 }); B.rafaga(y, 0, r, { tau: 0.03, amp: 0.3, lp: 700 }); pon(y, t, rel, 0); };
const nudillo = (t, rel = 17) => { const y = s.mk(0.35); B.golpeSeco(y, 0, { f0: 520, f1: 300, tau: 0.02, amp: 0.8 }); s.ring(y, 0, 1850, 0.07, 0.4); s.ring(y, 0, 2900, 0.05, 0.22); s.ring(y, 0.002, 760, 0.1, 0.3); pon(y, t, rel, 0); };
const granos = (dur, dens, lamina) => { // lluvia de arroz
  const y = s.mk(dur + 0.1), q = rnd(Math.round(dur * 1000) + 7);
  for (let k = 0; k < dur * dens; k++) { const t = q() * dur, f = 2400 + q() * 3600; s.ring(y, t, f, 0.004 + q() * 0.004, 0.3 + q() * 0.6); if (lamina) s.ring(y, t, 1200 + q() * 500, 0.03, 0.12 * q()); }
  const z = s.ruido(S(dur + 0.1), rnd(41)); bp(z, 3200, 0.6);
  for (let i = 0; i < z.length; i++) { const t = i / SR; y[i] += 0.12 * z[i] * Math.min(1, t / 0.05, Math.max(0, (dur - t) / 0.12)); }
  return y;
};
const gaviota = () => {
  const y = s.mk(1.2);
  for (const [t0, d, f0, f1] of [[0, 0.5, 1900, 2700], [0.55, 0.55, 2500, 1700]]) {
    let ph = 0; const n = S(d), o = S(t0);
    for (let i = 0; i < n; i++) { const u = i / n; ph += (TAU * (f0 + (f1 - f0) * Math.sin(Math.PI * u) * 0.8 + 70 * Math.sin(TAU * 38 * (i / SR)))) / SR; y[o + i] += Math.sin(Math.PI * u) * (Math.sin(ph) + 0.35 * Math.sin(2 * ph)); }
  }
  return y;
};
const uuuh = (dur) => { // zumbidito agudo que crece al entrar al "tubito"
  const n = S(dur), y = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, u = t / dur; ph += (TAU * (900 + 500 * smoothU(u)) * (1 + 0.012 * Math.sin(TAU * 5.2 * t))) / SR; y[i] = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 2) * (Math.sin(ph) + 0.25 * Math.sin(2 * ph)); }
  return y;
};
function smoothU(u) { return u * u * (3 - 2 * u); }
const wuum = (dur) => { // grave y redondo al resonar
  const n = S(dur), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR, u = t / dur; y[i] = Math.pow(Math.sin(Math.PI * u), 1.4) * (Math.sin(TAU * 148 * t) + 0.5 * Math.sin(TAU * 223 * t) + 0.2 * Math.sin(TAU * 296 * t)) * (0.85 + 0.15 * Math.sin(TAU * 3 * t)); }
  return y;
};
const shh = () => { // "¡shh!" de Tilo: siseo con el dedo en la boca, sin palabra
  const n = S(0.34), y = s.ruido(n, rnd(51)); bp(y, 4300, 0.7); bp(y, 4300, 0.7);
  for (let i = 0; i < n; i++) { const u = i / n; y[i] *= Math.pow(Math.sin(Math.PI * Math.pow(u, 0.6)), 1.2); }
  return y;
};
const acorde = (y, t0, dur) => { for (const n of [62, 66, 69, 74]) ocarina(y, t0, n, 0.55, dur); };

// ── Música: ocarina en Re mayor, 4/4, 92 negras por minuto ──────────────────────────────────────────────────────
const BEAT = 60 / 92;
const aliento = s.ruido(NV, rnd(61)); bp(aliento, 2600, 0.8);
function ocarina(y, t0, midi, amp, dur, { grave = false, glide = 0 } = {}) {
  const f0 = s.instr.nota(midi), s0 = S(t0), n = S(dur + 0.3);
  let ph = 0;
  for (let i = 0; i < n && s0 + i < y.length; i++) {
    const t = i / SR;
    const f = f0 * Math.pow(2, (-glide * Math.min(1, t / dur)) / 12) * (1 + 0.006 * Math.sin(TAU * 5.1 * t) * s.smooth((t - 0.2) / 0.3));
    ph += (TAU * f) / SR;
    const env = Math.min(1, t / (grave ? 0.06 : 0.04)) * (t < dur ? 1 : Math.exp(-(t - dur) / 0.08));
    const tono = Math.sin(ph) + (grave ? 0.05 : 0.12) * Math.sin(2 * ph) + 0.03 * Math.sin(3 * ph);
    y[s0 + i] += amp * (env * tono + aliento[(s0 + i) % NV] * env * (0.03 + 0.1 * Math.exp(-t / 0.05)));
  }
}
const MOTIVO = [[74, 1], [78, 1], [81, 1], [83, 1], [81, 2], [78, 2]];     // re–fa♯–la–si, la–fa♯
const BAJO = [[0, 50, 1.6], [2, 45, 1.6], [4, 43, 1.6], [6, 50, 1.6]];     // en el 1 y el 3 de cada compás
function frase(y, t0, beat, amp, ampBajo, melodia = true) {
  if (melodia) { let b = 0; for (const [nt, d] of MOTIVO) { ocarina(y, t0 + b * beat, nt, amp, d * beat * 0.92); b += d; } }
  for (const [b, nt, d] of BAJO) ocarina(y, t0 + b * beat, nt, ampBajo, d * beat, { grave: true });
}
const mus = new Float32Array(NV);
const rampa = (a, b) => { for (let i = S(a); i < S(b) && i < NV; i++) mus[i] *= (i - S(a)) / (S(b) - S(a)); };
// antes del "¡shh!" (se corta de golpe)
for (let t = 0; t < tF; t += 8 * BEAT) frase(mus, t, BEAT, 0.8, 0.5);
// de vuelta con el último aro: solo el bajo y, desde N11, la melodía muy bajita
const tM2 = tTubos + 0.6;
{
  const t0 = Math.ceil(tM2 / (2 * BEAT)) * 2 * BEAT; // los compases caen en rejilla desde 0
  for (let t = t0; t < tH; t += 8 * BEAT) frase(mus, t, BEAT, t >= ini[10] ? 0.28 : 0, 0.5, t >= ini[10]);
  rampa(tM2, tM2 + 2.0);
}
// respuesta: acorde en "hueco" y su cola
acorde(mus, tH, tD - tH - 0.3);
// descongelado: motivo completo hasta la ola de arroz
for (let t = tD; t < tOla; t += 8 * BEAT) frase(mus, t, BEAT, 0.8, 0.5);
// castillo: una nota que baja
ocarina(mus, tCast, 74, 0.7, 0.5, { glide: 7 });
// cierre: el motivo una vez, lento, y re final
const tN16 = ini[15], BL = 0.62;
{ let b = 0; for (const [nt, d] of MOTIVO.slice(0, 5)) { ocarina(mus, tN16 + b * BL, nt, 0.8, Math.min(d, 1.4) * BL * 0.95); b += d; }
  ocarina(mus, tN16 + b * BL, 74, 0.8, DUR - 0.2 - (tN16 + b * BL)); ocarina(mus, tN16, 50, 0.5, DUR - 0.2 - tN16, { grave: true }); }
const musBus = s.busMusica(mus, [
  [0, tF, 0.02, -20],
  [tM2, tH - 0.05, 0.15, -26],
  [tH - 0.02, tD - 0.05, 0.5, -18],
  [tD, tOla, 0.08, -20],
  [tCast - 0.05, tCast + 1.4, 0.4, -21],
  [tN16 - 0.02, DUR - 0.02, 1.2, -20],
]);

// ── Colocación de efectos y voces de Tilo ───────────────────────────────────────────────────────────────────────
const sellos = [];
const ponSello = (nombre, t, tam, rel) => { pon(e.sello(r, tam), t, rel, 0); sellos.push([nombre, t]); };

// N1: plumero, polvo, caracol, soplido
[0.4, 0.9, 1.4].forEach((t) => pon(e.whoosh(r, 0.22, 2500, 5000, 1.0, 0.5), t, 20, -0.2));
pon(e.whoosh(r, 0.35, 3500, 6500, 1.0, 0.5), 1.5, 26, 0.2);
pon(e.tin(2400, 0.05, 0.5), 1.0, 25);                                    // el caracol aparece detrás de un libro
pon(e.whoosh(r, 0.35, 500, 1400, 1.2, 0.4), tMar0 - 0.75, 22);           // soplido al polvo
// N2: ¿mm?, boing del remolino, golpecito de la pregunta
pon(T_mm, tMar0 + 0.6, 9, 0.1);
pon(e.boing(300, 700, 0.4, 0.3), tMar0 + 0.6, 15, 0);
pon(e.tin(1800, 0.1, 0.8), ini[1], 20);
// N3: cada ruido molesta; Tilo voltea (tic de pasitos de giro)
pof(ini[2] + 0.6, 24);
// "¡shh!" y congelado: silencio de golpe (sin zumbido, sin efecto de congelado)
pon(shh(), tShh, 11, 0.1);
// cuarto callado: el caracol mudo
pon(T_eh, ini[4] - 0.55, 10, 0.1);
[0.7, 1.05, 1.4].forEach((d) => nudillo(ini[4] + d, 18));
pof(fin[3] + 0.3, 26);
// N6: sacudir el caracol sobre la mano → puf de polvo
[1.45, 1.05, 0.65].forEach((d, k) => { const y = s.mk(0.25); B.golpeSeco(y, 0, { f0: 400 - 30 * k, f1: 220, tau: 0.03, amp: 0.8 }); s.ring(y, 0, 700, 0.1, 0.35); s.ring(y, 0, 1400, 0.05, 0.2); pon(y, tPolvo - d, 20, 0); });
{ const y = s.mk(0.5); B.rafaga(y, 0, r, { tau: 0.12, amp: 0.9, lp: 1800 }); B.rafaga(y, 0, r, { tau: 0.08, amp: 0.4, bp: 700, q: 0.8 }); pon(y, tPolvo, 16, 0); }
pon(e.sacudida(r), tPolvo + 0.6, 24, 0.2);
// N7: corazón de gis, latidos que se aceleran, brincos de tijera, resoplido
pon(e.tin(1500, 0.1, 0.7), ini[6] + 0.1, 21);
{
  let t = ini[6] + 0.3;
  const tabla = [[0, 0.9], [0.8, 0.8], [3.2, 0.28], [3.7, 0.3], [5.0, 0.7]];
  while (t < ini[6] + 5.4) {
    const y = s.mk(0.4);
    B.golpeSeco(y, 0, { f0: 130, f1: 60, tau: 0.09, amp: 1 }); B.golpeSeco(y, 0.15, { f0: 105, f1: 55, tau: 0.08, amp: 0.7 });
    pon(y, t, 17, 0);
    t += s.B ? (function () { const a = tabla; const u = t - (ini[6] + 0.3); for (let i = 1; i < a.length; i++) if (u <= a[i][0]) return a[i - 1][1] + ((a[i][1] - a[i - 1][1]) * (u - a[i - 1][0])) / (a[i][0] - a[i - 1][0]); return a[a.length - 1][1]; })() : 0.5;
  }
}
for (let k = 0; k < 6; k++) pon(e.pasoBlando(r, 1.1), ini[6] + 0.9 + k * 0.46, 22, 0);
pon(T_resopla, Math.min(ini[6] + 5.6, fin[6] - 0.1), 10, 0.1);
// N8: sello 1
ponSello('S1 poco ruido = poco mar', tS1, 1.0, 9);
// N9: aros de gis; Tilo los toca (ding + el ruido regresa)
pon(e.rasgado(r, 0.8, 1), ini[8] - 0.1, 24, -0.2);
pon(e.tin(330, 0.25, 0.9), tRefri - 0.02, 14, -0.4);
pon(e.tin(520, 0.2, 0.9), tViento - 0.02, 14, 0);
pon(e.tin(440, 0.2, 0.9), tTubos - 0.02, 14, 0.4);
[tRefri, tViento, tTubos].forEach((t) => pof(t - 0.2, 24));
// N10: corte del caracol, rebotes del agudo al grave, wuuum
pon(e.rasgado(r, 1.0, 1), ini[9] - 0.1, 24, 0);
{
  const fs_ = [3520, 2960, 2489, 2093, 1568, 1175, 880, 659];
  let t = ini[9] + 1.1;
  fs_.forEach((f, k) => { pon(e.tin(f, 0.08 + 0.015 * k, 1), t, 18 + 0.9 * k, -0.5 + 0.14 * k); t += 0.15 * Math.pow(1.1, k); });
}
pon(wuum(1.8), tRes - 0.3, 17, 0);
pon(e.tin(500, 0.1, 0.6), tRes, 23);                                         // etiqueta "resonar"
// N11: aro de olas junto al del caracol; Tilo compara
pon(e.rasgado(r, 0.5, 1), tOlas - 0.6, 25, 0.3);
// N12: nube, gaviota solo dentro de la nube, risita, soplido
pon(e.rasgado(r, 0.8, 1), ini[11] - 0.1, 25, 0);
pon(gaviota(), tPlaya + 0.35, 28, 0.3);
pon(risita(), fin[11] - 0.25, 12, 0.1);
pon(e.whoosh(r, 0.5, 700, 2000, 1.2, 0.4), tSop, 16);
// N13: caracol en la alfombra, vaso, mano, sello 2
pof(ini[12] + 0.1, 22);
pon(e.tin(2850, 0.12, 0.9), tVaso - 0.25, 20);                              // se toma el vaso (vidrio grueso)
pon(e.roceCeramica(), tVaso, 26);
pon(e.tin(1700, 0.05, 0.4), tMano - 0.15, 27);                              // la mano toca la cabeza
ponSello('S2 cualquier hueco', tDist, 1.0, 9);
[0.35, 0.55, 0.75].forEach((d, k) => pon(e.tin(1500 + 300 * k, 0.07, 0.6), tDist + d, 25)); // dibujitos de gis
// N14: oreja de gis en corte, tubito, sello 3
pon(e.rasgado(r, 0.8, 1), ini[13] - 0.1, 25, 0);
pon(uuuh(2.0), ini[13] + 0.6, 21, 0.2);
pof(pw(13, /^oreja$/), 26);
ponSello('S3 2.5 cm', tMedio, 0.8, 11);
pon(e.tin(3200, 0.12, 0.5), tMedio + 0.5, 24);                              // el tubito resuena
// N15: sello 4 (la respuesta), boing del remolino a "!", ¡aaah!
ponSello('S4 RUIDO + HUECO', tH, 1.6, 5);
pon(e.boing(350, 900, 0.45, 0.25), tH + 0.05, 14, 0);
pon(T_aah, tH + 0.6, 8, 0.1);
// descongelado (gis → polvo) y regreso de la sala
pon(e.descongelado(r), tD, 12);
// remate
pon(e.pasoBlando(r, 1), R(2.2), 21, -0.3); pon(e.pasoBlando(r, 1), R(2.55), 21, -0.5); pon(e.pasoBlando(r, 1), R(2.9), 22, -0.7);   // sale
pon(e.pasoBlando(r, 1), R(3.2), 21, -0.6); pon(e.pasoBlando(r, 1), R(3.55), 21, -0.4); pon(e.pasoBlando(r, 1), R(3.9), 21, -0.2);   // vuelve
{ const y = s.mk(0.3); s.ring(y, 0, 1400, 0.05, 0.4); s.ring(y, 0, 2300, 0.03, 0.2); pon(y, R(3.8), 24, 0.2); }                       // charola
{ const y = s.mk(0.4); B.rafaga(y, 0, r, { tau: 0.08, amp: 0.7, bp: 3500, q: 0.5 }); pon(y, R(3.9), 24, 0.3); }                          // bolsa de papel
pon(granos(1.0, 260, true), R(4.2), 17, 0);                                  // lluvia de arroz sobre lámina
pof(R(4.9), 23);                                                            // se sienta
pon(T_suspiro, R(7.0), 10, 0.1);
// la ola de arroz sobre la alfombra
{ const y = s.mk(1.9); const z = s.ruido(S(1.9), rnd(71)); lp(z, 3500, 0.7); hp(z, 600, 0.7);
  for (let i = 0; i < z.length; i++) { const t = i / SR; y[i] += z[i] * Math.min(1, t / 0.25) * Math.exp(-Math.max(0, t - 0.25) / 0.55); }
  const g = granos(1.6, 400, false); for (let i = 0; i < g.length; i++) y[i] += 0.6 * g[i];
  pon(y, tOla, 11, 0); }
pon(T_uh, tOla + 0.2, 8, 0.1);
// castillo: llenar el vaso, voltearlo, levantarlo, se desmorona
pon(e.tin(2850, 0.1, 0.8), R(11.2), 21);
pon(granos(0.8, 220, false), R(11.5), 21, 0);
pof(R(12.1), 22);
pon(e.whoosh(r, 0.3, 500, 1500, 1.2, 0.5), R(12.4), 24);
{ const y = s.mk(0.7); B.rafaga(y, 0, r, { tau: 0.09, amp: 0.9, lp: 2500 }); const g = granos(0.5, 300, false); for (let i = 0; i < g.length; i++) y[i] += 0.5 * g[i]; pon(y, tCast, 15, 0); }
pon(T_ay, tCast + 0.2, 9, 0.1);
// final: encoge de hombros, pies en el arroz, risita
pon(granos(0.35, 160, false), R(15.3), 24, 0);
pon(risita(), R(17.0), 11, 0.1);

// ── Mezcla ──────────────────────────────────────────────────────────────────────────────────────────────────────
s.terminar({ narr, fx: m.fx, mus: musBus });

// ── Hitos para el equipo ────────────────────────────────────────────────────────────────────────────────────────
const f2 = (x) => +x.toFixed(2);
const hitos = {
  duracion: DUR,
  frases: narr.frases.map((f, k) => ({ id: 'N' + (k + 1), inicio: f2(ini[k]), fin: f2(fin[k]) })),
  sonido: {
    marEntra: f2(tMar0), mm: f2(tMar0 + 0.6), pregunta: f2(ini[1]), shh: f2(tShh), congelado: f2(tF), cuartoCalladoHasta: f2(tRefri),
    capaRefri: f2(tRefri), capaViento: f2(tViento), capaTubos: f2(tTubos), resonar: f2(tRes), olas: f2(tOlas), nubeSopla: f2(tSop),
    vaso: f2(tVaso), mano: f2(tMano), respuestaHueco: f2(tH), descongelado: f2(tD), arrozCae: f2(R(4.2)), mecer: f2(R(5.2)),
    olaArroz: f2(tOla), castillo: f2(tCast),
  },
  sellos: sellos.map(([n, t]) => [n, f2(t)]),
};
fs.writeFileSync(path.join(DIR, 'hitos.json'), JSON.stringify(hitos, null, 2));
console.log(JSON.stringify(hitos, null, 1));
