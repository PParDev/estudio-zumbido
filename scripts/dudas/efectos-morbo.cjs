// Efectos e instrumentos propios de las tres pruebas de morbo del canal dudas (aranas, acaros, unas), 2026-12-08.
// Arma sobre base-sonido.cjs (que no se toca): `armar(s, m)` devuelve funciones que dan una señal mono lista para
// m.pon(...) o m.fondo(...), y los instrumentos de la música (que escribe cada video con su propio motivo).
'use strict';

module.exports.armar = (s, m) => {
  const { SR, TAU, ruido, ef, B } = s;
  const r = m.r;
  const S = s.S, mk = s.mk, ring = s.ring, barrido = s.barrido, mix2 = s.mix2;
  const nota = s.instr.nota;
  const clampN = (n) => Math.max(1, n);

  const E = {};
  // ── ambiente ───────────────────────────────────────────────────────────────────────────────────────────────────
  E.grillos = (dur, f = 4300) => { // trenes de pulsos de seno
    const y = mk(dur);
    for (let c = 0; c < 3; c++) {
      const fc = f * (0.92 + 0.08 * c), per = 0.22 + 0.05 * c, off = r() * per;
      for (let t = off; t < dur - 0.1; t += per * (1.2 + 0.2 * r())) {
        for (let k = 0; k < 3; k++) {
          const t0 = t + k * 0.035;
          for (let i = 0; i < S(0.022) && S(t0) + i < y.length; i++) { const u = i / SR; y[S(t0) + i] += 0.3 * Math.sin(Math.PI * u / 0.022) * Math.sin(TAU * fc * u); }
        }
      }
    }
    return y;
  };
  E.viento = (dur, f = 500) => { const n = S(dur), z = ruido(n, r); s.lp(z, f, 0.7); s.hp(z, 80, 0.7); for (let i = 0; i < n; i++) { const t = i / SR; z[i] *= 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(TAU * 0.11 * t + 1)) ** 1.3; } return z; };
  E.lluviaTecho = (dur) => { const n = S(dur), z = ruido(n, r); s.bp(z, 3200, 0.5); for (let i = 0; i < n; i++) z[i] *= 0.7 + 0.3 * Math.sin(TAU * 0.3 * i / SR); const y = Float32Array.from(z);
    for (let k = 0; k < dur * 40; k++) { const t0 = r() * (dur - 0.05); B.golpeSeco(y, t0, { f0: 1800 + 1500 * r(), f1: 900, tau: 0.003, amp: 0.15 + 0.2 * r() }); } return y; };
  E.trueno = (dur) => { const n = S(dur), z = ruido(n, r); s.lp(z, 130, 0.7); for (let i = 0; i < n; i++) { const u = i / n; z[i] *= Math.min(1, u / 0.3) * Math.exp(-3 * u) * (0.6 + 0.4 * Math.sin(TAU * 7 * u)); } return z; };
  E.zumbido = (dur, f = 90, brillo = 0.3) => { // zumbido grave de motor / microscopio
    const n = S(dur), y = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; y[i] = Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * 2 * f * t + 1) + brillo * Math.sin(TAU * 7 * f * t); } return y; };
  E.murmullo = (dur) => { const n = S(dur), z = ruido(n, r); s.bp(z, 600, 0.6); for (let i = 0; i < n; i++) { const t = i / SR; z[i] *= (0.5 + 0.5 * Math.sin(TAU * 1.7 * t + 2)) * (0.6 + 0.4 * Math.sin(TAU * 0.4 * t)); } return z; };

  // ── golpes y sonidos secos ───────────────────────────────────────────────────────────────────────────────────────
  E.tink = (f = 3000, tau = 0.05) => { const y = mk(0.3); ring(y, 0, f, tau, 0.6); ring(y, 0, f * 2.4, tau * 0.5, 0.2); return y; };
  E.tic = (f = 2000) => { const y = mk(0.08); B.golpeSeco(y, 0, { f0: f, f1: f * 0.6, tau: 0.004, amp: 0.9 }); return y; };
  E.toc = (f = 220) => { const y = mk(0.3); B.golpeSeco(y, 0, { f0: f, f1: f * 0.5, tau: 0.03, amp: 1 }); ring(y, 0.002, f * 2.1, 0.05, 0.3); return y; };
  E.tum = (f = 55) => { const y = mk(0.5); B.golpeSeco(y, 0, { f0: f * 1.8, f1: f, tau: 0.09, amp: 1 }); return y; };
  E.clac = (grave = true) => { const y = mk(0.4); B.golpeSeco(y, 0, { f0: grave ? 260 : 700, f1: grave ? 80 : 300, tau: 0.02, amp: 1 }); B.rafaga(y, 0, r, { tau: 0.01, amp: 0.5, bp: grave ? 900 : 2500, q: 0.7 }); return y; };
  E.tictac = (alto) => { const y = mk(0.12); B.golpeSeco(y, 0, { f0: alto ? 1900 : 1500, f1: alto ? 1300 : 1000, tau: 0.005, amp: 0.9 }); ring(y, 0, alto ? 3000 : 2400, 0.01, 0.25); return y; };
  E.puf = () => { const n = S(0.35), z = ruido(n, r); s.lp(z, 900, 0.7); for (let i = 0; i < n; i++) z[i] *= Math.exp(-i / SR / 0.07); return z; };
  E.plop = () => ef.plopSeco();
  E.pffff = (dur = 0.5) => { const n = S(dur), z = barrido(ruido(n, r), 3500, 1200, 0.8, (u) => u); for (let i = 0; i < n; i++) z[i] *= Math.exp(-3 * i / n) * Math.min(1, i / S(0.01)); return z; };
  E.baston = () => { const y = mk(0.5); B.golpeSeco(y, 0, { f0: 180, f1: 90, tau: 0.04, amp: 1 }); B.rafaga(y, 0, r, { tau: 0.05, amp: 0.2, lp: 800 }); return y; };

  // ── ruidos de cosas chiquitas ───────────────────────────────────────────────────────────────────────────────────
  E.pasitos = (dur, dens = 14, f = 3600) => { const y = mk(dur); for (let t = 0.02; t < dur - 0.02; t += (1 / dens) * (0.7 + 0.6 * r())) B.rafaga(y, t, r, { tau: 0.004, amp: 0.4 + 0.6 * r(), bp: f * (0.7 + 0.6 * r()), q: 1.2 }); return y; };
  E.rasposo = (dur, dens = 18) => E.pasitos(dur, dens, 2600);
  E.squish = () => { const y = mk(0.35); B.rafaga(y, 0, r, { tau: 0.05, amp: 0.4, bp: 700, q: 1 }); B.golpeSeco(y, 0, { f0: 250, f1: 110, tau: 0.04, amp: 0.4 }); return y; };
  E.goteo = (dur) => { const y = mk(dur); for (let t = 0.1; t < dur - 0.3; t += 0.7 + 0.4 * r()) { B.golpeSeco(y, t, { f0: 500, f1: 150, tau: 0.05, amp: 0.8 }); B.rafaga(y, t, r, { tau: 0.08, amp: 0.2, bp: 500, q: 1 }); } return y; };
  E.masticar = (dur) => { const y = mk(dur); for (let t = 0.05; t < dur - 0.1; t += 0.13 + 0.07 * r()) B.rafaga(y, t, r, { tau: 0.015, amp: 0.5 + 0.5 * r(), bp: 900 + 800 * r(), q: 1 }); return y; };
  E.rocesito = (dur = 0.5) => { const n = S(dur), z = ruido(n, r); s.bp(z, 1800, 0.6); for (let i = 0; i < n; i++) z[i] *= Math.sin(Math.PI * i / n) ** 2; return z; };
  E.siseo = (dur) => { const n = S(dur), z = barrido(ruido(n, r), 2000, 5000, 0.8, (u) => u); for (let i = 0; i < n; i++) z[i] *= Math.sin(Math.PI * i / n) ** 1.2; return z; };
  E.arena = (dur) => { const n = S(dur), z = ruido(n, r); s.hp(z, 4000, 0.7); for (let i = 0; i < n; i++) z[i] *= Math.min(1, i / S(0.1), (n - i) / S(0.1)) * (0.7 + 0.3 * r()); return z; };
  E.rechinidoGlobo = (dur) => { const n = S(dur), y = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, u = t / dur; ph += (TAU * (300 + 700 * u + 60 * Math.sin(TAU * 31 * t))) / SR; y[i] = ((ph / Math.PI) % 2 - 1) * 0.5 * Math.min(1, t / 0.03, (dur - t) / 0.05); } s.bp(y, 1400, 0.7); return y; };
  E.crujidoLargo = (dur) => { const y = mk(dur); for (let t = 0.02; t < dur - 0.05; t += 0.05 + 0.1 * r()) B.rafaga(y, t, r, { tau: 0.012, amp: 0.4 + 0.6 * r(), bp: 400 + 900 * r(), q: 1 }); return y; };
  E.hojas = (dur) => { const y = mk(dur); for (let t = 0.02; t < dur - 0.04; t += 0.025 + 0.03 * r()) B.rafaga(y, t, r, { tau: 0.008, amp: 0.4 + 0.6 * r(), bp: 3000 + 2500 * r(), q: 0.7 }); return y; };
  E.burbujeo = (dur) => { const y = mk(dur); for (let t = 0.02; t < dur - 0.1; t += 0.06 + 0.1 * r()) { let ph = 0; const f = 400 + 800 * r(); for (let i = 0; i < S(0.05); i++) { const u = i / SR; ph += (TAU * f * (1 + 6 * u)) / SR; y[S(t) + i] += 0.5 * Math.exp(-u / 0.015) * Math.sin(ph); } } return y; };
  E.arrugado = (dur) => { const y = mk(dur); for (let t = 0.02; t < dur - 0.05; t += 0.07 + 0.12 * r()) B.rafaga(y, t, r, { tau: 0.01, amp: 0.4 + 0.6 * r(), bp: 1600 + 2200 * r(), q: 0.9 }); return y; };
  E.borrador = (dur = 0.6) => { const n = S(dur), z = ruido(n, r); s.bp(z, 1200, 0.5); for (let i = 0; i < n; i++) z[i] *= (0.5 + 0.5 * Math.sin(TAU * 9 * i / SR)) * Math.sin(Math.PI * i / n); return z; };
  E.frufru = (dur = 0.5) => { const y = mk(dur); for (let t = 0.02; t < dur - 0.03; t += 0.03 + 0.04 * r()) B.rafaga(y, t, r, { tau: 0.012, amp: 0.4 + 0.5 * r(), bp: 5000 + 2000 * r(), q: 0.6 }); return y; };
  E.cascabeleo = (dur = 0.6) => { const y = mk(dur + 0.2); for (let t = 0; t < dur; t += 0.04 + 0.05 * r()) ring(y, t, 3000 + 3000 * r(), 0.03, 0.4 + 0.5 * r()); return y; };
  E.zip = (dur = 0.35) => { const n = S(dur), z = barrido(ruido(n, r), 800, 5500, 1.2, (u) => u); for (let i = 0; i < n; i++) z[i] *= Math.min(1, i / S(0.02), (n - i) / S(0.04)) * 0.7; return z; };
  E.hilo = () => { const y = mk(0.2); ring(y, 0, 4200, 0.03, 0.5); B.golpeSeco(y, 0, { f0: 3500, f1: 2600, tau: 0.003, amp: 0.4 }); return y; };
  E.crujidoHamaca = (dur = 0.7) => { const n = S(dur), y = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, u = t / dur; ph += (TAU * (260 + 90 * Math.sin(TAU * 4 * u) + 40 * u)) / SR; y[i] = ((ph / Math.PI) % 2 - 1) * (0.4 + 0.6 * Math.abs(Math.sin(TAU * 5 * t))) * Math.sin(Math.PI * u) ** 1.5; } s.bp(y, 700, 0.8); return y; };
  E.rechinidoTablas = (dur = 0.8) => { const n = S(dur), y = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, u = t / dur; ph += (TAU * (180 + 60 * u + 25 * Math.sin(TAU * 7 * t))) / SR; y[i] = ((ph / Math.PI) % 2 - 1) * Math.sin(Math.PI * u) ** 2; } s.bp(y, 500, 0.9); return y; };
  E.bisagra = (dur = 0.9) => { const n = S(dur), y = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, u = t / dur; ph += (TAU * (500 + 700 * u * u + 30 * Math.sin(TAU * 17 * t))) / SR; y[i] = ((ph / Math.PI) % 2 - 1) * Math.sin(Math.PI * u) ** 1.2 * (0.6 + 0.4 * Math.sin(TAU * 11 * t)); } s.bp(y, 1300, 0.9); return y; };
  E.tapaBaul = () => { const y = mk(0.6); B.golpeSeco(y, 0, { f0: 140, f1: 55, tau: 0.06, amp: 1 }); B.rafaga(y, 0, r, { tau: 0.04, amp: 0.3, lp: 700 }); return y; };
  E.tarros = E.toc;
  E.pasosEco = (n, dt) => { const y = mk(n * dt + 0.8); for (let k = 0; k < n; k++) { const t = k * dt; B.golpeSeco(y, t, { f0: 200, f1: 90, tau: 0.02, amp: 0.8 }); B.golpeSeco(y, t + 0.18, { f0: 200, f1: 90, tau: 0.03, amp: 0.25 }); B.golpeSeco(y, t + 0.34, { f0: 200, f1: 90, tau: 0.03, amp: 0.1 }); } return y; };
  E.maquinaria = (dur, bpm = 96) => { const y = mk(dur), per = 60 / bpm; for (let t = 0.05, k = 0; t < dur - 0.1; t += per / 2, k++) { B.golpeSeco(y, t, { f0: k % 2 ? 150 : 110, f1: 60, tau: 0.03, amp: k % 2 ? 0.5 : 0.9 }); if (k % 2) B.rafaga(y, t, r, { tau: 0.03, amp: 0.3, bp: 1800, q: 0.7 }); } return y; };
  E.frenado = (dur) => { // maquinaria que se frena: golpes cada vez más espaciados y graves
    const y = mk(dur); let t = 0.02, d = 0.25, k = 0; while (t < dur - 0.1) { B.golpeSeco(y, t, { f0: 150 - k * 6, f1: 50, tau: 0.03 + 0.005 * k, amp: 0.9 - 0.04 * k }); t += d; d *= 1.18; k++; } return y; };
  E.zumbidoFoco = (dur) => { const n = S(dur), y = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR, u = t / dur; y[i] = (Math.sin(TAU * 100 * t) + 0.4 * Math.sin(TAU * 300 * t)) * Math.min(1, u * 3, (1 - u) * 4); } return y; };
  E.risa = (dur = 0.7, f = 0.9) => s.vozTilo(dur, [[0, 0.9 * f, 'm', 0], ...[0.08, 0.23, 0.38, 0.53].map((t, k) => [t, (1.0 - 0.04 * k) * f, 'e', 0.9 - 0.1 * k]), [dur, 0.9 * f, 'e', 0]]);
  E.tremolo = (dur, f = 110) => { const n = S(dur), y = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR, u = t / dur; y[i] = (Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * f * 2 * t)) * (0.5 + 0.5 * Math.sin(TAU * 9 * t)) * Math.min(1, u * 4, (1 - u) * 3); } return y; };
  E.ronquido = (dur = 1.6, fuerte = 1) => { // inhala con raspa y exhala con vibración
    const n = S(dur), y = new Float32Array(n), z = ruido(n, r); s.bp(z, 300 + 100 * fuerte, 0.7);
    for (let i = 0; i < n; i++) { const t = i / SR, u = t / dur, env = u < 0.45 ? Math.sin(Math.PI * u / 0.45) : (u < 0.55 ? 0 : Math.sin(Math.PI * (u - 0.55) / 0.45)); const vib = 0.5 + 0.5 * Math.sin(TAU * (28 + 6 * fuerte) * t); y[i] = (z[i] * 1.5 + 0.5 * Math.sin(TAU * 90 * t) * vib) * env * (0.5 + 0.5 * vib); }
    return y; };
  E.mosquito = (dur) => { const n = S(dur), y = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += (TAU * (560 + 90 * Math.sin(TAU * 1.3 * t) + 25 * Math.sin(TAU * 40 * t))) / SR; y[i] = (Math.sin(ph) + 0.5 * Math.sin(2 * ph)) * Math.min(1, t / 0.1, (dur - t) / 0.1); } return y; };
  E.aplauso = (dur) => { const y = mk(dur); const total = Math.floor(dur * 160); for (let k = 0; k < total; k++) { const u = k / total, t = (Math.pow(r(), 1.4)) * (dur - 0.05); B.rafaga(y, t, r, { tau: 0.006, amp: (0.2 + 0.8 * r()) * Math.min(1, t / (dur * 0.5) + 0.1), bp: 1600 + 2800 * r(), q: 0.5 }); } return y; };
  E.telon = (dur) => { const n = S(dur), z = ruido(n, r); s.lp(z, 600, 0.7); for (let i = 0; i < n; i++) { const u = i / n; z[i] *= Math.sin(Math.PI * u) ** 0.8 * (0.6 + 0.4 * Math.sin(TAU * 5 * u * dur)); } return z; };
  E.clank = () => { const y = mk(0.8); B.golpeSeco(y, 0, { f0: 600, f1: 200, tau: 0.02, amp: 1 }); ring(y, 0, 380, 0.25, 0.5); ring(y, 0, 910, 0.15, 0.3); ring(y, 0, 1700, 0.08, 0.2); return y; };
  E.rascadas = { // güiro, lija, escobilla
    guiro: () => { const y = mk(0.3); for (let k = 0; k < 7; k++) B.rafaga(y, k * 0.022, r, { tau: 0.006, amp: 0.6, bp: 2800, q: 1.2 }); return y; },
    lija: () => { const n = S(0.28), z = ruido(n, r); s.bp(z, 3800, 0.6); for (let i = 0; i < n; i++) z[i] *= Math.sin(Math.PI * i / n) ** 0.7; return z; },
    escobilla: () => { const n = S(0.35), z = ruido(n, r); s.hp(z, 5000, 0.7); for (let i = 0; i < n; i++) z[i] *= Math.min(1, i / S(0.02)) * Math.exp(-2.5 * i / n); return z; },
  };
  E.moneda = () => { const y = mk(1.4); let t = 0, d = 0.3; for (let k = 0; k < 9; k++) { ring(y, t, 4200 + 100 * k, 0.03, 0.5); t += d; d *= 0.72; } ring(y, t, 3600, 0.15, 0.6); return y; };

  // ── instrumentos para la música de cada video ────────────────────────────────────────────────────────────────────
  E.caja = (y, t0, midi, amp, dur = 1.1) => { // caja de música: celesta apenas desafinada
    const f = nota(midi) * (1 + 0.004 * (r() - 0.5) * 2), s0 = S(t0), w = (TAU * f) / SR;
    for (let i = 0; s0 + i < y.length && i < S(dur); i++) { const t = i / SR; y[s0 + i] += amp * Math.min(1, t / 0.001, (dur - t) / 0.03) * (Math.exp(-t / 0.4) * Math.sin(w * i) + 0.35 * Math.exp(-t / 0.15) * Math.sin(2.76 * w * i) + 0.2 * Math.exp(-t / 0.07) * Math.sin(5.4 * w * i)); }
  };
  E.contrabajo = (y, t0, midi, amp, dur = 0.9) => {
    const f = nota(midi), s0 = S(t0), w = (TAU * f) / SR;
    for (let i = 0; s0 + i < y.length && i < S(dur); i++) { const t = i / SR; y[s0 + i] += amp * Math.min(1, t / 0.004, (dur - t) / 0.05) * (Math.exp(-t / 0.35) * Math.sin(w * i) + 0.45 * Math.exp(-t / 0.2) * Math.sin(2 * w * i + 0.3) + 0.2 * Math.exp(-t / 0.08) * Math.sin(3 * w * i)); }
  };
  E.cana = (y, t0, midi, amp, dur = 0.25) => { // caña grave en staccato: suma de armónicos impares, grave y nasal
    const f = nota(midi), s0 = S(t0), w = (TAU * f) / SR;
    for (let i = 0; s0 + i < y.length && i < S(dur); i++) { const t = i / SR; let v = 0; for (let k = 1; k <= 9; k += 2) v += Math.sin(k * w * i) / k ** 0.8; y[s0 + i] += amp * Math.min(1, t / 0.012, (dur - t) / 0.04) * v * (1 - 0.3 * Math.min(1, t / dur)); }
  };
  E.organo = (y, t0, midi, amp, dur = 2) => { // armonio suave
    const f = nota(midi), s0 = S(t0), w = (TAU * f) / SR;
    for (let i = 0; s0 + i < y.length && i < S(dur); i++) { const t = i / SR; y[s0 + i] += amp * Math.min(1, t / 0.12, (dur - t) / 0.25) * (Math.sin(w * i) + 0.5 * Math.sin(2 * w * i) + 0.35 * Math.sin(3 * w * i) + 0.15 * Math.sin(4 * w * i)) * (0.92 + 0.08 * Math.sin(TAU * 5 * t)); }
  };
  return E;
};
