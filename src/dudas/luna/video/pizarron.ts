// El gis de `luna`: línea-piso, `sin gravedad` tachado, flecha Tierra→Luna, fila de 30 Tierras con su medida, montaña,
// trayectorias punteadas de la pelotita, órbita grande con sus flechas, lupa, 27 rayitas, regla y los sellos.
// Los sellos se ponen "en pantalla": en el plano que da a la cámara de su toma, centrados y con margen.
import * as THREE from 'three';
import { fovVertical, tomaEn } from '../../_base/motor/camara';
import { mezcla, rad, type V3 } from '../../_base/motor/curvas';
import { flecha, lineaMedida } from '../../_base/motor/gis';
import { raizEn } from '../../_base/tilo/actuacion';
import { AMARILLO, circulo, crearPizarron, X, Y, Z } from '../../_base/pizarron';
import { ANCHO, ALTO } from '../../_base/Video';
import { alfaLuna, ALTO_MONTE, CAMARA, G, LUNA_FILA, lunaEnAnillo, N_MONTE, PICO, R_ANILLO, R_ANILLO2, R_GLOBO, R_PELOTITA, TAN_MONTE, TILO } from './actuacion';
import { textoMixto } from './letras';
import { ATERRIZA, T } from './tiempos';

const s = T;
const sum = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const norm = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Ejes de la cámara en el tiempo t y un punto "en pantalla" (u, v de −1 a 1) a `d` metros. */
export const pantalla = (t: number) => {
  const k = tomaEn(CAMARA, t);
  const f = norm([k.mira[0] - k.pos[0], k.mira[1] - k.pos[1], k.mira[2] - k.pos[2]]);
  const r = norm(cruz(f, [0, 1, 0]));
  const u = cruz(r, f);
  const medio = Math.tan(rad(fovVertical(k.mm, ANCHO / ALTO)) / 2);
  const punto = (su: number, sv: number, d: number): V3 => sum(sum(sum(k.pos, f, d), r, su * d * medio * (ANCHO / ALTO)), u, sv * d * medio);
  return { derecha: r, arriba: u, punto };
};

// ---------------------------------------------------------------- trayectorias de la pelotita (gravedad hacia el centro del globo)
const R0 = R_GLOBO + ALTO_MONTE + R_PELOTITA;
export const PERIODO = s.vuelve - s.ocho;
const VC = (2 * Math.PI * R0) / PERIODO;
const GM = VC * VC * R0;
const SUELO = R_GLOBO + 0.02 + R_PELOTITA * 0.6;
type Tray = { t: number[]; p: V3[]; fin: number };
const simular = (v: number): Tray => {
  const dt = 1 / 240;
  let a = R0;
  let b = 0;
  let va = 0;
  let vb = v;
  const out: Tray = { t: [0], p: [PICO], fin: 0 };
  for (let i = 1; i < 240 * 12; i++) {
    const r = Math.hypot(a, b);
    const g = GM / (r * r * r);
    va -= g * a * dt;
    vb -= g * b * dt;
    a += va * dt;
    b += vb * dt;
    const p = sum(sum(G, N_MONTE, a), TAN_MONTE, b);
    out.t.push(i * dt);
    out.p.push(p);
    if (Math.hypot(a, b) <= SUELO) break;
  }
  out.fin = out.t[out.t.length - 1];
  return out;
};
export const TRAY = [simular(VC * 0.6), simular(VC * 0.8)];
export const enTray = (tr: Tray, tau: number): V3 => {
  if (tau <= 0) return tr.p[0];
  if (tau >= tr.fin) return tr.p[tr.p.length - 1];
  const k = tau * 240;
  const i = Math.floor(k);
  const u = k - i;
  return [mezcla(tr.p[i][0], tr.p[i + 1][0], u), mezcla(tr.p[i][1], tr.p[i + 1][1], u), mezcla(tr.p[i][2], tr.p[i + 1][2], u)];
};
/** la pelotita en órbita (circular) */
export const enOrbita = (tau: number): V3 => {
  const a = (2 * Math.PI * tau) / PERIODO;
  return sum(sum(G, N_MONTE, R0 * Math.cos(a)), TAN_MONTE, R0 * Math.sin(a));
};
const punteada = (pts: V3[], paso = 0.045): V3[][] => {
  const out: V3[][] = [];
  let acum = 0;
  let cur: V3[] | null = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    acum += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    const dentro = Math.floor(acum / paso) % 2 === 0;
    if (dentro) {
      if (!cur) cur = [];
      cur.push(pts[i]);
    } else if (cur) {
      if (cur.length > 1) out.push(cur);
      cur = null;
    }
  }
  if (cur && cur.length > 1) out.push(cur);
  return out;
};

export const crearGis = (scene: THREE.Scene) => {
  const pz = crearPizarron(scene, { ancho: 0.03 });
  const sello = (texto: string, centro: V3, alto: number, dibuja: [number, number], borra: [number, number], derecha: V3, arriba: V3, o: { color?: string; padre?: THREE.Object3D } = {}) =>
    pz.pieza(textoMixto(texto, centro, alto, derecha, arriba, 3), dibuja, borra, { ancho: Math.max(0.01, alto * 0.13), color: o.color, padre: o.padre });
  const polvo: [number, number] = [s.descongela, s.descongela + 0.45];

  // línea de gis que hace de piso (junto al globo y a lo largo de la fila)
  pz.pieza([[[-0.45, 0.003, 0.06], [0.45, 0.003, 0.06]]], [ATERRIZA - 0.55, ATERRIZA - 0.1], polvo, { ancho: 0.035 });
  pz.pieza([[[-0.06, 0.003, -0.3], [-0.09, 0.003, LUNA_FILA[2] - 0.5]]], [s.n5 + 0.2, s.fila - 0.9], polvo, { ancho: 0.035 });

  // N4: `sin gravedad` junto a la Luna lejana, y se tacha
  {
    const pa = pantalla(s.gravedad);
    const centro = pa.punto(0, 0.55, 3.0);
    pz.pieza(textoMixto('sin gravedad', centro, 0.17, pa.derecha, pa.arriba, 5), [s.gravedad, s.gravedad + 0.9], [s.n5 - 0.5, s.n5 - 0.1], { ancho: 0.026 });
    const a = sum(sum(centro, pa.derecha, -0.66), pa.arriba, -0.02);
    const b = sum(sum(centro, pa.derecha, 0.66), pa.arriba, 0.06);
    pz.pieza([[a, b]], [s.siHay, s.siHay + 0.3], [s.n5 - 0.5, s.n5 - 0.1], { ancho: 0.04, color: AMARILLO });
    // flecha de jalón: de la Tierra a la Luna
    pz.pieza(flecha(sum(G, [0, 0.45, -0.45]), sum(LUNA_FILA, [0, 0.3, 0.6]), 0.2, X), [s.jala - 0.8, s.jala + 0.4], [s.n5 - 0.5, s.n5 - 0.1], { ancho: 0.04, color: AMARILLO });
  }

  // N5: la fila de 30 Tierras, delante de Tilo, y la línea de medida
  const D = 2 * R_GLOBO;
  const zTilo = (t: number) => raizEn(TILO, t).z;
  const cuandoLlega = (z: number) => {
    for (let t = s.n5; t < s.fila + 1; t += 1 / 30) if (zTilo(t) <= z) return t;
    return s.fila;
  };
  for (let k = 1; k <= 29; k++) {
    const z = G[2] - k * D;
    const y = mezcla(G[1], LUNA_FILA[1], k / 30.1);
    const t0 = Math.max(s.n5 + 0.1 + k * 0.03, cuandoLlega(z + 2.2));
    pz.pieza([circulo([G[0], y, z], R_GLOBO * 0.97, Z, Y)], [t0, t0 + 0.22], [s.esto - 0.6, s.esto - 0.1], { ancho: 0.028 });
  }
  pz.pieza(lineaMedida([G[0], 1.42, G[2]], [G[0], 1.42, LUNA_FILA[2]], Y, 0.09), [s.n5 + 0.3, s.kilometros - 0.2], [s.esto - 0.6, s.esto - 0.1], { ancho: 0.03 });
  // los sellos van con la cámara: puestos en pantalla en T_SIGUE y movidos con ella (siempre a cuadro)
  const T_SIGUE = s.kilometros;
  const sigue = new THREE.Group();
  scene.add(sigue);
  {
    const pa = pantalla(T_SIGUE);
    sello('384 000 km', pa.punto(0, 0.62, 2.6), 0.16, [s.kilometros, s.kilometros + 0.8], [s.n6 + 0.6, s.n6 + 1.0], pa.derecha, pa.arriba, { color: AMARILLO, padre: sigue });
    sello('30 Tierras en fila', pa.punto(0, 0.47, 2.6), 0.085, [s.fila, s.fila + 0.6], [s.n6 + 0.6, s.n6 + 1.0], pa.derecha, pa.arriba, { padre: sigue });
  }
  const camSigue = tomaEn(CAMARA, T_SIGUE).pos;

  // N6–N8: la montaña y las trayectorias
  {
    const base = (k: number) => sum(G, norm(sum(N_MONTE, TAN_MONTE, k)), R_GLOBO + 0.01);
    const pico = sum(G, N_MONTE, R_GLOBO + ALTO_MONTE);
    pz.pieza([[base(0.25), sum(pico, TAN_MONTE, 0.012), sum(pico, TAN_MONTE, -0.012), base(-0.25), base(0.25)]], [s.esto - 0.6, s.esto + 0.1], [s.n10 - 0.4, s.n10], { ancho: 0.032 });
    const t = [s.despacito, s.fuerte];
    TRAY.forEach((tr, i) => {
      pz.pieza(punteada(tr.p), [t[i], t[i] + tr.fin], [s.n9 + 0.4, s.n9 + 0.9], { ancho: 0.016 });
    });
    const orbita = Array.from({ length: 200 }, (_, i) => enOrbita((i / 199) * PERIODO));
    pz.pieza(punteada(orbita, 0.05), [s.ocho, s.vuelve], [s.n10 - 0.4, s.n10], { ancho: 0.018 });
    void PICO;
  }

  // N9: la órbita grande, con sus flechas pegadas a la Luna
  pz.pieza([circulo(G, R_ANILLO, X, Z)], [s.n9 + 0.05, s.n9 + 1.0], polvo, { ancho: 0.032 });
  const flechas = new THREE.Group();
  scene.add(flechas);
  pz.pieza(flecha([-0.13, 0, 0], [-0.42, 0, 0], 0.08, Y), [s.cayendo, s.cayendo + 0.35], [s.atina - 0.4, s.atina], { ancho: 0.03, color: AMARILLO, padre: flechas });
  pz.pieza(flecha([0, 0, 0.13], [0, 0, 0.8], 0.09, Y), [s.deLado, s.deLado + 0.45], [s.atina + 1.4, s.atina + 1.8], { ancho: 0.03, color: AMARILLO, padre: flechas });
  {
    const pa = pantalla(s.atina + 0.6);
    sello('SIEMPRE CAE', pa.punto(0, 0.84, 2.6), 0.17, [s.atina, s.atina + 0.5], [s.n10 - 0.05, s.n10 + 0.25], pa.derecha, pa.arriba, { color: AMARILLO });
    sello('y nunca le atina', pa.punto(0, 0.72, 2.6), 0.09, [s.atina + 0.3, s.atina + 0.8], [s.n10 - 0.05, s.n10 + 0.25], pa.derecha, pa.arriba);
  }

  // N10: la flecha recta y la curva se separan; la lupa
  {
    const tq = s.kmSeg;
    const m = lunaEnAnillo(tq);
    const a = rad(alfaLuna(tq));
    const tg: V3 = [-Math.sin(a), 0, Math.cos(a)];
    pz.pieza(flecha(sum(m, tg, 0.12), sum(m, tg, 0.85), 0.09, Y), [s.n10 + 0.6, s.n10 + 1.2], [s.n11 - 0.35, s.n11 - 0.05], { ancho: 0.03, color: AMARILLO });
    const pa = pantalla(tq + 1);
    sello('1 km por segundo', pa.punto(0, 0.78, 2.0), 0.1, [s.kmSeg + 0.1, s.kmSeg + 0.8], [s.n11 - 0.35, s.n11 - 0.05], pa.derecha, pa.arriba, { color: AMARILLO });
    // lupa: círculo con mango; adentro, la recta y la curva separadas un poquito
    const c = pa.punto(0.6, 0.52, 2.0);
    const r = 0.16;
    const e1 = pa.derecha;
    const e2 = pa.arriba;
    const dentro: V3[] = [sum(sum(c, e1, -0.12), e2, 0.03), sum(sum(c, e1, 0.12), e2, 0.03)];
    const curva: V3[] = Array.from({ length: 12 }, (_, i) => {
      const u = i / 11;
      return sum(sum(c, e1, -0.12 + 0.24 * u), e2, 0.03 - 0.07 * u * u);
    });
    const tLupa = s.milimetro - 0.9;
    pz.pieza([circulo(c, r, e1, e2), [sum(sum(c, e1, r * 0.7), e2, -r * 0.7), sum(sum(c, e1, r * 1.35), e2, -r * 1.35)]], [tLupa, tLupa + 0.5], [s.n11 - 0.35, s.n11 - 0.05], { ancho: 0.022 });
    pz.pieza([dentro], [tLupa + 0.4, tLupa + 0.7], [s.n11 - 0.35, s.n11 - 0.05], { ancho: 0.016, color: AMARILLO });
    pz.pieza([curva, [sum(sum(c, e1, 0.13), e2, 0.03), sum(sum(c, e1, 0.13), e2, -0.04)]], [tLupa + 0.6, tLupa + 0.9], [s.n11 - 0.35, s.n11 - 0.05], { ancho: 0.016 });
    sello('1.4 mm', pa.punto(-0.25, 0.6, 2.0), 0.1, [s.milimetro, s.milimetro + 0.6], [s.n11 - 0.35, s.n11 - 0.05], pa.derecha, pa.arriba, { color: AMARILLO });
    sello('cae cada segundo', pa.punto(-0.25, 0.48, 2.0), 0.06, [s.milimetro + 0.3, s.milimetro + 0.9], [s.n11 - 0.35, s.n11 - 0.05], pa.derecha, pa.arriba);
  }

  // N11: 27 rayitas (una por noche) al pasar la Luna
  {
    const a0 = alfaLuna(s.n11);
    const cuando = (a: number) => {
      for (let t = s.n11; t < s.noches + 1; t += 1 / 60) if (alfaLuna(t) >= a) return t;
      return s.noches;
    };
    for (let i = 0; i < 27; i++) {
      const a = a0 + (i * 360) / 27;
      const ar = rad(a);
      const d: V3 = [Math.cos(ar), 0, Math.sin(ar)];
      const t0 = cuando(a);
      pz.pieza([[sum(G, d, R_ANILLO - 0.06), sum(G, d, R_ANILLO + 0.06)]], [t0, t0 + 0.08], polvo, { ancho: 0.022 });
    }
    const pa = pantalla(s.noches);
    sello('27 noches', pa.punto(0, 0.84, 2.8), 0.17, [s.noches, s.noches + 0.8], [s.centimetros - 0.35, s.centimetros - 0.05], pa.derecha, pa.arriba, { color: AMARILLO });
    sello('una vuelta', pa.punto(0, 0.72, 2.8), 0.09, [s.noches + 0.3, s.noches + 0.9], [s.centimetros - 0.35, s.centimetros - 0.05], pa.derecha, pa.arriba);
  }

  // N12: la órbita crece un pelito; regla
  {
    pz.pieza([circulo(G, R_ANILLO2, X, Z)], [s.centimetros - 1.0, s.centimetros + 0.2], polvo, { ancho: 0.024, color: AMARILLO });
    const ar = rad(100);
    const d: V3 = [Math.cos(ar), 0, Math.sin(ar)];
    const tq: V3 = [-Math.sin(ar), 0, Math.cos(ar)];
    const p0 = sum(sum(G, d, R_ANILLO - 0.02), tq, 0.05);
    const p1 = sum(sum(G, d, R_ANILLO2 + 0.02), tq, 0.05);
    const regla: V3[][] = [[p0, p1, sum(p1, tq, 0.06), sum(p0, tq, 0.06), p0]];
    for (let i = 1; i < 6; i++) {
      const q = sum(p0, d, ((R_ANILLO2 - R_ANILLO + 0.04) * i) / 6);
      regla.push([q, sum(q, tq, i % 2 ? 0.025 : 0.04)]);
    }
    pz.pieza(regla, [s.centimetros - 0.6, s.centimetros], polvo, { ancho: 0.012 });
    const pa = pantalla(s.centimetros);
    sello('3.8 cm', pa.punto(0, 0.84, 2.8), 0.17, [s.centimetros + 0.05, s.centimetros + 0.75], polvo, pa.derecha, pa.arriba, { color: AMARILLO });
    sello('cada 12 meses', pa.punto(0, 0.72, 2.8), 0.09, [s.centimetros + 0.35, s.centimetros + 0.95], polvo, pa.derecha, pa.arriba);
  }

  /** lo que se mueve con la cámara o con la Luna */
  const actualizar = (t: number) => {
    pz.actualizar(t);
    const k = tomaEn(CAMARA, t);
    sigue.position.set(k.pos[0] - camSigue[0], k.pos[1] - camSigue[1], k.pos[2] - camSigue[2]);
    const m = lunaEnAnillo(t);
    flechas.position.set(...m);
    flechas.rotation.y = -rad(alfaLuna(t));
  };
  return { actualizar };
};
