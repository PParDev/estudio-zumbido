// El pan tostado (guion: 10 cm, 1.2 cm de grueso, orilla café, migajón dorado y una cara con mantequilla amarilla
// clara y brillante con su cuadrito derritiéndose) y su caída de la orilla: primero se asoma y se inclina sobre el
// canto, luego cae girando. La caída es una función pura del tiempo desde que se suelta (tau), con la misma vuelta
// por segundo en la mesa real (media vuelta en ~0.75 m) y en la mesa fantasma (vuelta completa en ~3 m).
// El pan no rebota ni gira en el piso.
import * as THREE from 'three';
import type { V3 } from '../motor/curvas';
import { cajaRedonda } from '../motor/formas';
import { materialContorno, ponerContorno, toon, type Estudio } from '../motor/toon';

export const PAN = { lado: 0.1, grueso: 0.012 };
export const COLOR_MANTEQUILLA = '#FFE14D';

export type Pan = { grupo: THREE.Group; mantequilla: THREE.Group };

/** Pan con la mantequilla hacia +y local. */
export const crearPan = (estudio: Estudio, conMantequilla = true): Pan => {
  const g = new THREE.Group();
  const L = PAN.lado;
  const h = PAN.grueso;
  cajaRedonda(toon(estudio, '#A8642E', { brillo: 0.1, mundo: false }), [L, h, L], 0.004, [0, 0, 0], g);
  const miga = toon(estudio, '#E2A452', { mundo: false });
  for (const s of [1, -1]) {
    const m = cajaRedonda(miga, [L - 0.012, 0.002, L - 0.012], 0.001, [0, (s * h) / 2, 0], g);
    m.userData.sinContorno = true;
  }
  const mantequilla = new THREE.Group();
  g.add(mantequilla);
  const capa = cajaRedonda(toon(estudio, COLOR_MANTEQUILLA, { brillo: 0.55, mundo: false }), [L - 0.008, 0.004, L - 0.008], 0.0019, [0, h / 2 + 0.0015, 0], mantequilla);
  capa.userData.sinContorno = true;
  cajaRedonda(toon(estudio, '#FFF3A6', { brillo: 0.7, mundo: false }), [0.026, 0.012, 0.026], 0.005, [0.008, h / 2 + 0.007, -0.006], mantequilla);
  mantequilla.visible = conMantequilla;
  // el pan no pierde color en el congelado: la cara con mantequilla es lo que se sigue en todo el video
  ponerContorno(g, materialContorno(estudio, 3.2, false));
  return { grupo: g, mantequilla };
};

const G = 9.8;
const T_ASOMA = 0.3;
const ANG_ASOMA = 0.6;
const VY = -0.3;
const VZ = 0.45;

export type Caida = {
  /** canto sobre el que gira (x del pan, alto de la superficie, z del canto) */
  canto: V3;
  /** cuánto sale el centro del pan del canto al soltarse */
  sale?: number;
  /** giro inicial (0 = mantequilla arriba, π = abajo) */
  giro0?: number;
  /** vuelta total al llegar al piso desde que se suelta (radianes); por omisión media vuelta */
  vuelta?: number;
};

/** Tiempo que tarda en llegar al piso desde que empieza a caer (después de asomarse). */
export const tiempoCaida = (alto: number) => {
  const a = G / 2;
  const b = -VY;
  const c = -(alto - PAN.grueso / 2);
  return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
};

/** Pose del pan tau segundos después de soltarse: centro y giro alrededor de x (+ mete el frente hacia abajo). */
export const poseCaida = (c: Caida, tau: number): { pos: V3; giro: number; enPiso: boolean } => {
  const [x, y0, z0] = c.canto;
  const sale = c.sale ?? 0.01;
  const g0 = c.giro0 ?? 0;
  const h = PAN.grueso / 2;
  const tc = tiempoCaida(y0);
  const vuelta = c.vuelta ?? Math.PI;
  const w = (vuelta - ANG_ASOMA) / tc;
  const asoma = (u: number) => {
    const k = u * u;
    const th = ANG_ASOMA * k;
    const ez = z0 + 0.03 * k;
    // centro = canto + giro(th) · (0, h, sale)
    const py = y0 + h * Math.cos(th) - sale * Math.sin(th);
    const pz = ez + h * Math.sin(th) + sale * Math.cos(th);
    return { pos: [x, py, pz] as V3, giro: g0 + th };
  };
  if (tau <= 0) return { ...asoma(0), enPiso: false };
  if (tau < T_ASOMA) return { ...asoma(tau / T_ASOMA), enPiso: false };
  const p1 = asoma(1).pos;
  const s = Math.min(tau - T_ASOMA, tc);
  const y = Math.max(h, p1[1] + VY * s - (G / 2) * s * s);
  return { pos: [x, y, p1[2] + VZ * s], giro: g0 + ANG_ASOMA + w * s, enPiso: tau - T_ASOMA >= tc };
};

/** tau en que el pan lleva cierto giro (para dibujar los panes fantasma de la trayectoria). */
export const tauConGiro = (c: Caida, giro: number) => {
  let a = 0;
  let b = T_ASOMA + tiempoCaida(c.canto[1]);
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (poseCaida(c, m).giro - (c.giro0 ?? 0) < giro) a = m;
    else b = m;
  }
  return (a + b) / 2;
};

export const DURA_CAIDA = (alto: number) => T_ASOMA + tiempoCaida(alto);

export const ponerPan = (pan: Pan, p: { pos: V3; giro: number }) => {
  pan.grupo.position.set(...p.pos);
  pan.grupo.rotation.set(p.giro, 0, 0);
};
