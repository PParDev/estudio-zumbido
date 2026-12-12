// Mundo de gis de mar-salado (fondo azul plano): el recorrido de la gota de la montaña al mar. Todo en coordenadas
// "del gis" (la montaña en x = 0, el río baja hacia +x, el mar empieza en x = 25.8). El grupo `mundo` se corre hacia −x
// mientras Tilo va en la hoja-balsa (Tilo y la balsa se quedan; el gis pasa). Lo que va con la balsa (la hoja y el
// sello S2) está en `fijo`.
import * as THREE from 'three';
import { azar, clamp, facil, mezcla, pistaNum, rampa, type V3 } from '../../_base/motor/curvas';
import { bezier, flecha, flechaCurva, lineaMedida, textoGis } from '../../_base/motor/gis';
import { cajaRedonda } from '../../_base/motor/formas';
import { toon, type Estudio } from '../../_base/motor/toon';
import { AMARILLO, BLANCO, circulo, chispa, crearPizarron, X, Y } from '../../_base/pizarron';
import { CRUCE as CRUCE_GIS, T } from './tiempos';
/** n números al azar (0–1) con la misma semilla. */const azares = (n: number, semilla: number) => Array.from({ length: n }, (_, i) => azar(i, semilla));

export const FONDO_GIS = '#2B5574';
const ROSA = '#FFB3C7';
const CELESTE = '#9FE3FF';
const VERDE = '#B8F28A';

// ── letras mayúsculas propias (la E de textoGis parece Ξ); lo demás cae a textoGis letra por letra ─────────────────
type P2 = [number, number];
const arcoE = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 14): P2[] => {
  const out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return out;
};
const MAYUS: Record<string, { ancho: number; trazos: P2[][] }> = {
  A: { ancho: 0.62, trazos: [[[0, 0], [0.31, 1], [0.62, 0]], [[0.13, 0.4], [0.49, 0.4]]] },
  C: { ancho: 0.6, trazos: [arcoE(0.32, 0.5, 0.3, 0.5, 45, 315)] },
  D: { ancho: 0.6, trazos: [[[0, 0], [0, 1], [0.28, 1], [0.5, 0.86], [0.6, 0.5], [0.5, 0.14], [0.28, 0], [0, 0]]] },
  E: { ancho: 0.52, trazos: [[[0.52, 1], [0, 1], [0, 0], [0.52, 0]], [[0, 0.52], [0.4, 0.52]]] },
  G: { ancho: 0.64, trazos: [[...arcoE(0.33, 0.5, 0.31, 0.5, 45, 335), [0.64, 0.42], [0.38, 0.42]]] },
  I: { ancho: 0.36, trazos: [[[0.18, 0], [0.18, 1]], [[0.02, 1], [0.34, 1]], [[0.02, 0], [0.34, 0]]] },
  L: { ancho: 0.5, trazos: [[[0, 1], [0, 0], [0.5, 0]]] },
  O: { ancho: 0.66, trazos: [arcoE(0.33, 0.5, 0.33, 0.5, 0, 360, 22)] },
  Q: { ancho: 0.66, trazos: [arcoE(0.33, 0.5, 0.33, 0.5, 0, 360, 22), [[0.4, 0.22], [0.7, -0.08]]] },
  R: { ancho: 0.58, trazos: [[[0, 0], [0, 1], [0.38, 1], [0.56, 0.88], [0.56, 0.64], [0.38, 0.52], [0, 0.52]], [[0.3, 0.52], [0.58, 0]]] },
  S: {
    ancho: 0.56,
    trazos: [[[0.54, 0.86], [0.4, 0.98], [0.17, 0.98], [0.03, 0.85], [0.05, 0.65], [0.28, 0.53], [0.52, 0.4], [0.56, 0.17], [0.41, 0.02], [0.16, 0.02], [0.02, 0.15]]],
  },
  U: { ancho: 0.6, trazos: [[[0, 1], [0, 0.28], [0.1, 0.06], [0.3, 0], [0.5, 0.06], [0.6, 0.28], [0.6, 1]]] },
  V: { ancho: 0.62, trazos: [[[0, 1], [0.31, 0], [0.62, 1]]] },
  '+': { ancho: 0.56, trazos: [[[0.03, 0.5], [0.53, 0.5]], [[0.28, 0.25], [0.28, 0.75]]] },
  '=': { ancho: 0.56, trazos: [[[0.03, 0.64], [0.53, 0.64]], [[0.03, 0.36], [0.53, 0.36]]] },
  '<': { ancho: 0.5, trazos: [[[0.48, 0.85], [0.02, 0.5], [0.48, 0.15]]] },
  ' ': { ancho: 0.32, trazos: [] },
};
const anchoOtra = (ch: string) => (/[0-9]/.test(ch) ? 0.56 : /[a-z]/.test(ch) ? 0.52 : 0.6);
const sum = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

/** Texto de gis con las mayúsculas propias; centrado en `centro`, `alto` = alto de las letras en metros. */
export const gis = (texto: string, centro: V3, alto: number, der: V3 = X, arr: V3 = Y): V3[][] => {
  const esp = 0.16;
  const chars = [...texto];
  const anchos = chars.map((c) => (MAYUS[c] ? MAYUS[c].ancho : anchoOtra(c)));
  const total = anchos.reduce((a, b) => a + b + esp, -esp);
  const out: V3[][] = [];
  let x = -total / 2;
  const az = azares(chars.length * 2 + 2, texto.length);
  chars.forEach((c, i) => {
    const g = MAYUS[c];
    const dy = (az[i] - 0.5) * 0.05;
    if (g) {
      for (const tr of g.trazos) out.push(tr.map(([gx, gy]) => sum(sum(centro, der, (x + gx) * alto), arr, (gy - 0.5 + dy) * alto)));
    } else {
      const cc = sum(centro, der, (x + anchos[i] / 2) * alto);
      for (const l of textoGis(c, cc, alto, der, arr, 3 + i)) out.push(l);
    }
    x += anchos[i] + esp;
  });
  return out;
};

// ── formas de gis de este video ────────────────────────────────────────────────────────────────────────────────
const enPlano = (pts: P2[], o: V3): V3[] => pts.map(([x, y]) => [o[0] + x, o[1] + y, o[2]] as V3);
const gotaForma = (c: V3, alto: number): V3[] => {
  const pts: V3[] = [];
  // lágrima: punta arriba, panza redonda abajo
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    pts.push([c[0] + Math.sin(a) * Math.sin(a / 2) * alto * 0.42, c[1] + Math.cos(a) * alto * 0.5, c[2]]);
  }
  return pts;
};
/** Nube: el borde de arriba es la envolvente de cuatro bultos; abajo, una línea casi recta. */
const nubeForma = (c: V3, ancho: number): V3[][] => {
  const r = ancho / 5;
  const bultos: Array<[number, number, number]> = [
    [-1.6, 0, 0.9],
    [-0.6, 0.45, 1.15],
    [0.6, 0.5, 1.2],
    [1.6, 0.0, 0.9],
  ];
  const borde = (x: number) => {
    let y = -0.35;
    for (const [bx, by, br] of bultos) {
      const dx = x - bx;
      if (Math.abs(dx) < br) y = Math.max(y, by + Math.sqrt(br * br - dx * dx));
    }
    return y;
  };
  const l: V3[] = [];
  for (let i = 0; i <= 48; i++) {
    const x = -2.45 + (4.9 * i) / 48;
    l.push([c[0] + x * r, c[1] + borde(x) * r, c[2]]);
  }
  l.push([c[0] + 2.4 * r, c[1] - 0.35 * r, c[2]], [c[0] - 2.4 * r, c[1] - 0.35 * r, c[2]], l[0]);
  return [l];
};
const ondaLinea = (x0: number, x1: number, y: number, z: number, amp: number, n = 30): V3[] => {
  const pts: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    pts.push([x, y + Math.sin(i * 1.3) * amp, z]);
  }
  return pts;
};

/** Centro del río de gis (en el piso) para cada x del mundo. */
export const zRio = (x: number) => 0.35 + 0.4 * Math.sin(((x - 3.9) * Math.PI) / 7.3);
export const MAR_X = 25.8;
/** Avance de la balsa (metros que se corre el mundo). */
export const avance = (t: number) =>
  pistaNum(
    [
      { t: T.n7 + 0.3, v: 0 },
      { t: T.n8, v: 9, curva: 'entra' },
      { t: T.n9 - 1.4, v: 13.5, curva: 'lineal' },
      { t: T.n9 - 0.4, v: 16.1, curva: 'sale' },
      { t: T.n10 + 0.1, v: 16.1 },
      { t: T.n10 + 1.2, v: MAR_X - 3.9, curva: 'suave' },
    ],
    t,
  );
export const AV_FIN = MAR_X - 3.9;
/** Altura de la capa de sal (y de Tilo arriba de ella). */
export const CAPA_H = 4.0;
export const capaAlto = (t: number) => CAPA_H * facil(rampa(t, T.n14 + 0.5, T.ciento + 1.0), 'suave');

export const crearGis = (estudio: Estudio, scene: THREE.Scene) => {
  const raiz = new THREE.Group();
  scene.add(raiz);
  const mundo = new THREE.Group();
  const fijo = new THREE.Group();
  raiz.add(mundo, fijo);
  const pz = crearPizarron(scene);
  mundo.add(pz.raiz);
  const fin: [number, number] = [T.descongela, T.descongela + 0.4];
  const fin2: [number, number] = [T.descongela + 0.05, T.descongela + 0.45];
  const pieza = pz.pieza;
  const grupoEn = (padre: THREE.Object3D, p: V3 = [0, 0, 0]) => {
    const g = new THREE.Group();
    g.position.set(...p);
    padre.add(g);
    return g;
  };
  const movibles: Array<(t: number) => void> = [];

  // ── piso: rayitas del suelo y horizonte ───────────────────────────────────────────────────────────────────────
  const a0 = azares(400, 21);
  const rayas: V3[][] = [];
  for (let i = 0; i < 60; i++) {
    const x = -5 + a0[i] * 30;
    const z = -5 + a0[i + 60] * 6;
    if (Math.abs(z - zRio(x)) < 1.4 && x > 3.5) continue;
    rayas.push([[x, 0.01, z], [x + 0.25, 0.01, z]]);
  }
  pieza(rayas, [CRUCE_GIS, CRUCE_GIS + 1.2], fin, { ancho: 0.02, op: 0.5 });

  // ── A: montaña, nube y lluvia ────────────────────────────────────────────────────────────────────────────────
  const monte: V3[] = enPlano(
    [[-4.5, 0], [-2.8, 2.4], [-2.0, 2.0], [-0.4, 4.0], [1.0, 2.8], [1.8, 3.2], [4.0, 0]],
    [0, 0, -6.5],
  );
  const nieve: V3[] = enPlano([[-1.15, 3.05], [-0.8, 2.85], [-0.45, 3.15], [-0.05, 2.85], [0.35, 3.25]], [0, 0, -6.5]);
  pieza([monte, nieve], [CRUCE_GIS + 0.4, CRUCE_GIS + 1.8], [T.roca - 1.0, T.roca - 0.6], { ancho: 0.05 });
  const borraA: [number, number] = [T.roca - 1.0, T.roca - 0.6];
  pieza(nubeForma([-0.2, 3.3, -2.2], 2.2), [T.n5 + 0.1, T.n5 + 0.8], borraA, { ancho: 0.04 });
  // gotas de lluvia: caen en ciclo desde la nube (sobre la montaña y la roca)
  const lluvia = (n: number, x0: number, x1: number, yTop: number, z: number, desde: number, hasta: number, padre: THREE.Object3D, sem: number) => {
    const a = azares(n * 3, sem);
    for (let i = 0; i < n; i++) {
      const g = grupoEn(padre);
      pieza([gotaForma([0, 0, 0], 0.17)], [desde + a[i] * 0.4, desde + a[i] * 0.4 + 0.1], [hasta, hasta + 0.3], { ancho: 0.018, padre: g, color: CELESTE });
      const x = x0 + a[i + n] * (x1 - x0);
      const fase = a[i + 2 * n];
      movibles.push((t) => {
        const k = (t * 0.95 + fase) % 1;
        g.position.set(x, yTop - k * yTop, z + fase * 0.3);
      });
    }
  };
  lluvia(14, -1.2, 0.9, 3.1, -2.0, T.n5 + 0.6, borraA[0], mundo, 3);
  pieza(nubeForma([2.5, 3.15, -1.2], 1.5), [T.n6 - 0.6, T.n6 - 0.1], borraA, { ancho: 0.035 });
  lluvia(10, 1.95, 3.1, 3.0, -1.0, T.n6 - 0.4, borraA[0], mundo, 4);
  // la gota que se acerca a la cámara, con su puntito de gas
  const gotaG = grupoEn(mundo);
  pieza([gotaForma([0, 0, 0], 0.7)], [T.n5 + 1.6, T.n5 + 2.2], [T.n6 - 0.6, T.n6 - 0.2], { ancho: 0.035, padre: gotaG, color: CELESTE });
  pieza([circulo([0.0, -0.12, 0.0], 0.06, X, Y)], [T.gas + 0.2, T.gas + 0.5], [T.n6 - 0.6, T.n6 - 0.2], { ancho: 0.03, padre: gotaG, color: AMARILLO });
  pieza([...chispa([0.12, 0.08, 0], X, Y, 0.06)], [T.gas + 1.6, T.gas + 1.9], [T.n6 - 0.6, T.n6 - 0.2], { ancho: 0.02, padre: gotaG, color: AMARILLO });
  movibles.push((t) => {
    const k = facil(rampa(t, T.n5 + 1.4, T.n5 + 3.0), 'sale');
    gotaG.position.set(mezcla(0.0, 0.75, k), mezcla(3.0, 1.85, k), mezcla(-2.0, 1.6, k));
  });

  // ── B: la roca gigante, migajas y el hilito ─────────────────────────────────────────────────────────────────
  const ROCA_Z = -0.2;
  const roca: V3[] = enPlano(
    [[1.75, 0], [1.68, 0.8], [1.9, 1.6], [2.35, 2.05], [2.9, 2.05], [3.3, 1.5], [3.38, 0.6], [3.3, 0], [1.75, 0]],
    [0, 0, ROCA_Z],
  );
  const vetas: V3[][] = [enPlano([[2.85, 0.35], [3.1, 0.52]], [0, 0, ROCA_Z]), enPlano([[2.7, 0.18], [2.98, 0.27]], [0, 0, ROCA_Z])];
  pieza([roca, ...vetas], [T.n6 - 0.8, T.n6 + 0.3], fin, { ancho: 0.05 });
  // migajas: cada gota que pega arranca una que baja por la cara izquierda y sigue por el piso al río
  const nMig = 7;
  for (let i = 0; i < nMig; i++) {
    const g = grupoEn(mundo);
    const t0 = T.n6 + 0.8 + i * 0.55;
    const col = [BLANCO, AMARILLO, ROSA, CELESTE, VERDE][i % 5];
    pieza(chispa([0, 0, 0], X, Y, 0.07), [t0, t0 + 0.15], fin, { ancho: 0.022, padre: g, color: col });
    pieza([circulo([0, 0, 0], 0.03, X, Y)], [t0, t0 + 0.1], fin, { ancho: 0.025, padre: g, color: col });
    const xTop = 1.95 + (i % 3) * 0.12;
    const yTop = 1.75 + (i % 3) * 0.12;
    movibles.push((t) => {
      const u = clamp((t - t0) / 3.2);
      // baja por la cara izquierda de la roca y luego corre por el piso hasta el río
      if (u < 0.45) {
        const k = facil(u / 0.45, 'entra');
        g.position.set(mezcla(xTop, 1.78, k), mezcla(yTop, 0.06, k), ROCA_Z + 0.05);
      } else {
        const k = (u - 0.45) / 0.55;
        g.position.set(mezcla(1.78, 4.0, k), 0.06, mezcla(ROCA_Z + 0.05, zRio(4.0), k));
      }
      g.scale.setScalar(t < t0 ? 0.01 : 1);
      g.rotation.z = t * 3 + i;
    });
  }
  pieza([bezier([1.8, 0.02, -0.1], [2.9, 0.02, 0.5], [4.0, 0.02, zRio(4.0)])], [T.n6 + 3.6, T.n6 + 4.6], fin, { ancho: 0.025, color: AMARILLO });
  // S1
  pieza(gis('LLUVIA + ROCA', [2.5, 3.0, ROCA_Z], 0.22), [T.roca - 0.6, T.roca + 0.6], [T.n7 + 0.6, T.n7 + 1.0], { ancho: 0.036 });
  pieza(gis('= SALES', [2.5, 2.58, ROCA_Z], 0.27), [T.roca + 0.4, T.roca + 1.1], [T.n7 + 0.6, T.n7 + 1.0], { ancho: 0.04, color: AMARILLO });

  // ── C: el río de gis, la hoja-balsa, granitos y el letrero S2 ───────────────────────────────────────────────
  const orilla = (lado: number): V3[] => {
    const pts: V3[] = [];
    for (let x = 4.0; x <= MAR_X + 0.4; x += 0.25) {
      const ancho = 0.75 + rampa(x, 18, MAR_X) * 0.8;
      pts.push([x, 0.01, zRio(x) + lado * ancho]);
    }
    return pts;
  };
  pieza([orilla(1), orilla(-1)], [T.n6 + 4.4, T.n7 + 3.5], fin, { ancho: 0.04, color: CELESTE });
  const corriente: V3[][] = [];
  for (let x = 5; x < MAR_X - 0.5; x += 1.3) {
    const z = zRio(x) + (a0[Math.round(x * 3) % 400] - 0.5) * 0.6;
    corriente.push([[x - 0.2, 0.01, z - 0.12], [x, 0.01, z], [x - 0.2, 0.01, z + 0.12]]);
  }
  pieza(corriente, [T.n7 + 0.5, T.n7 + 3.5], fin, { ancho: 0.02, color: CELESTE, op: 0.7 });
  // granitos del río (de varios colores), muy separados, se mecen
  const cols = [BLANCO, AMARILLO, ROSA, CELESTE, VERDE];
  for (let i = 0; i < 14; i++) {
    const x = 5.2 + i * 1.45 + a0[i + 200] * 0.5;
    const g = grupoEn(mundo, [x, 0.05, zRio(x) + (a0[i + 220] - 0.5) * 0.9]);
    pieza([circulo([0, 0, 0], 0.045, X, [0, 0, 1])], [T.n7 + 0.6, T.n7 + 1.2], fin, { ancho: 0.03, padre: g, color: cols[i % 5] });
    pieza(chispa([0, 0.08, 0], X, Y, 0.05), [T.n7 + 0.8, T.n7 + 1.3], fin, { ancho: 0.016, padre: g, color: cols[i % 5] });
    movibles.push((t) => {
      g.position.y = 0.05 + Math.sin(t * 2.4 + i) * 0.02;
    });
  }
  // hoja-balsa (va con Tilo)
  const hoja = grupoEn(fijo, [3.9, 0.02, 0.35]);
  const contornoHoja: V3[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    contornoHoja.push([Math.cos(a) * 0.72, 0, Math.sin(a) * 0.42 * (0.75 + 0.25 * Math.cos(a))]);
  }
  pieza([contornoHoja, [[-0.85, 0, 0], [0.7, 0, 0]], [[-0.2, 0, 0], [0.1, 0, 0.25]], [[0.2, 0, 0], [0.45, 0, -0.22]]], [T.n7 - 0.3, T.n7 + 0.3], [T.n10 + 2.5, T.n10 + 3.0], {
    ancho: 0.035,
    padre: hoja,
    color: VERDE,
  });
  // S2: letrero que flota sobre el río (va con la balsa)
  pieza(gis('4 000 000 000 t', [3.9, 2.35, -0.9], 0.27), [T.cuatro - 0.2, T.cuatro + 1.0], [T.n8 + 0.4, T.n8 + 0.8], { ancho: 0.037, padre: fijo, color: AMARILLO });
  // más lluvia sobre el río (N8: "la lluvia lo rellena")
  lluvia(16, 2.4, 5.4, 3.3, -0.8, T.n8 + 1.0, T.n9 - 0.6, fijo, 9);
  pieza(nubeForma([3.9, 3.5, -1.0], 2.4), [T.n8 + 0.6, T.n8 + 1.2], [T.n9 - 0.6, T.n9 - 0.2], { ancho: 0.035, padre: fijo });

  // ── D: los dos frascos de litro ─────────────────────────────────────────────────────────────────────────────
  const XF = 3.9 + 16.1;
  const ZF = zRio(XF) - 1.1;
  const frasco = (cx: number): V3[][] => [
    enPlano([[-0.28, 0.85], [-0.3, 0.75], [-0.34, 0.62], [-0.34, 0.04], [-0.3, 0], [0.3, 0], [0.34, 0.04], [0.34, 0.62], [0.3, 0.75], [0.28, 0.85]], [cx, 0, ZF]),
    enPlano([[-0.3, 0.85], [0.3, 0.85], [0.3, 0.95], [-0.3, 0.95], [-0.3, 0.85]], [cx, 0, ZF]),
  ];
  pieza([...frasco(XF - 1.1), ...frasco(XF + 1.1)], [T.n9 - 0.2, T.n9 + 0.8], fin, { ancho: 0.035 });
  pieza([circulo([XF - 1.1, 0.07, ZF], 0.035, X, Y)], [T.n9 + 1.4, T.n9 + 1.5], fin, { ancho: 0.03, color: AMARILLO });
  const monton: V3[][] = [enPlano(arcoE(0, 0.0, 0.24, 0.17, 0, 180, 12), [XF + 1.1, 0.03, ZF])];
  for (let i = 0; i < 9; i++) monton.push(circulo([XF + 1.1 - 0.16 + (i % 5) * 0.08, 0.05 + Math.floor(i / 5) * 0.06, ZF], 0.022, X, Y));
  pieza(monton, [T.treinta - 0.2, T.treinta + 0.6], fin, { ancho: 0.025, color: AMARILLO });
  pieza(gis('< 1 g', [XF - 1.1, 1.3, ZF], 0.24), [T.n9 + 1.0, T.n9 + 1.8], fin, { ancho: 0.034 });
  pieza(gis('35 g', [XF + 1.1, 1.3, ZF], 0.24), [T.treinta, T.treinta + 0.8], fin, { ancho: 0.034, color: AMARILLO });
  pieza(gis('por litro', [XF, 1.72, ZF], 0.14), [T.n9 + 1.8, T.n9 + 2.6], fin, { ancho: 0.022 });

  // ── E: el mar congelado, sol, gotas-globo, granitos que se quedan y S4 ──────────────────────────────────────
  const XM = MAR_X + 3.8; // donde se para Tilo
  const ZM = zRio(MAR_X);
  const vidrio: V3[][] = [];
  for (let i = 0; i < 34; i++) {
    const x = MAR_X + 0.5 + a0[i + 300] * 14;
    const z = ZM - 4.5 + a0[i + 340] * 6.5;
    vidrio.push([[x, 0.01, z], [x + 0.4 + a0[i + 260] * 0.4, 0.01, z]]);
  }
  vidrio.push(ondaLinea(MAR_X - 0.3, MAR_X + 16, 0.01, ZM - 5, 0.0, 4));
  pieza(vidrio, [T.n10 + 0.2, T.n10 + 1.6], fin, { ancho: 0.025, color: CELESTE });
  const sol: V3[][] = [circulo([XM - 1.9, 4.9, ZM - 2.6], 0.42, X, Y)];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    sol.push([
      [XM - 1.9 + Math.cos(a) * 0.55, 4.9 + Math.sin(a) * 0.55, ZM - 2.6],
      [XM - 1.9 + Math.cos(a) * 0.78, 4.9 + Math.sin(a) * 0.78, ZM - 2.6],
    ]);
  }
  pieza(sol, [T.n10 + 1.4, T.n10 + 2.3], [T.n11 - 0.2, T.n11 + 0.2], { ancho: 0.035, color: AMARILLO });
  pieza(nubeForma([XM + 2.6, 4.7, ZM - 2.8], 2.0), [T.n10 + 2.2, T.n10 + 2.9], [T.n11 - 0.2, T.n11 + 0.2], { ancho: 0.035 });
  // gotas-globo: suben del mar hacia la nube (por la derecha, lejos de las letras)
  for (let i = 0; i < 9; i++) {
    const g = grupoEn(mundo);
    const t0 = T.n10 + 2.6 + i * 0.75;
    pieza([gotaForma([0, 0, 0], 0.32), bezier([0, -0.12, 0], [0.05, -0.25, 0], [-0.02, -0.4, 0], 8)], [t0, t0 + 0.25], [T.n11 - 0.2, T.n11 + 0.2], {
      ancho: 0.022,
      padre: g,
      color: CELESTE,
    });
    const x0 = XM + 2.0 + (i % 3) * 0.35;
    movibles.push((t) => {
      const k = clamp((t - t0) / 3.6);
      g.position.set(x0 + Math.sin(t * 2 + i) * 0.08, 0.2 + facil(k, 'entra') * 4.2, ZM - 1.6 - (i % 2) * 0.5);
      g.scale.setScalar(t < t0 || k >= 1 ? 0.001 : 1);
    });
  }
  // granitos sentados que se despiden con la mano
  for (let i = 0; i < 5; i++) {
    const g = grupoEn(mundo, [XM + 0.95 + i * 0.3, 0, ZM + 0.55 + (i % 2) * 0.2]);
    const col = cols[i % 5];
    const d0 = T.n10 + 4.0 + i * 0.1;
    pieza([enPlano([[-0.07, 0], [0.07, 0], [0.07, 0.14], [-0.07, 0.14], [-0.07, 0]], [0, 0, 0])], [d0, d0 + 0.3], fin, { ancho: 0.02, padre: g, color: col });
    pieza([[[-0.03, 0.08, 0], [-0.03, 0.085, 0]], [[0.03, 0.08, 0], [0.03, 0.085, 0]]], [d0 + 0.3, d0 + 0.4], fin, { ancho: 0.018, padre: g, color: col });
    const brazo = grupoEn(g, [0.07, 0.08, 0]);
    pieza([[[0, 0, 0], [0.09, 0.08, 0]]], [d0 + 0.3, d0 + 0.45], fin, { ancho: 0.018, padre: brazo, color: col });
    movibles.push((t) => {
      brazo.rotation.z = t > T.evapora - 1 && t < T.n11 + 1 ? Math.sin(t * 9 + i) * 0.5 : 0;
    });
  }
  // S4: la respuesta (arriba de Tilo, nunca detrás)
  const S4X = XM + 0.75;
  pieza(gis('SE VA EL AGUA', [S4X, 3.3, ZM - 0.6], 0.24), [T.evapora - 0.3, T.evapora + 0.8], [T.n11 - 0.3, T.n11 + 0.1], { ancho: 0.038 });
  pieza(flecha([S4X, 3.65, ZM - 0.6], [S4X, 4.3, ZM - 0.6], 0.12), [T.evapora + 0.6, T.evapora + 1.0], [T.n11 - 0.3, T.n11 + 0.1], { ancho: 0.04, color: CELESTE });
  pieza(gis('SE QUEDA LA SAL', [S4X, 2.3, ZM - 0.6], 0.26), [T.queda - 1.6, T.queda - 0.2], [T.n11 - 0.3, T.n11 + 0.1], { ancho: 0.042, color: AMARILLO });

  // ── el ciclo: flecha circular mar → nube → montaña → río → mar, y el montón que crece ───────────────────────
  const CC: V3 = [XM + 0.75, 2.75, ZM - 0.8];
  const RC = 1.3;
  const enC = (ang: number, r = RC): V3 => [CC[0] + Math.cos(ang) * r, CC[1] + Math.sin(ang) * r, CC[2]];
  const arcoC: V3[] = [];
  for (let i = 0; i <= 40; i++) arcoC.push(enC(-Math.PI / 2 + 0.25 + (i / 40) * (Math.PI * 2 - 0.5)));
  const puntaC = flechaCurva(enC(-Math.PI / 2 - 0.6), enC(-Math.PI / 2 - 0.4), enC(-Math.PI / 2 - 0.25), 0.14);
  pieza([arcoC, ...puntaC.slice(1)], [T.n11 + 0.6, T.juntando - 0.3], [T.n12 - 0.3, T.n12 + 0.1], { ancho: 0.045, color: AMARILLO });
  const iconos: V3[][] = [
    ...nubeForma(enC(0, RC + 0.55), 0.8),
    enPlano([[-0.4, -0.25], [0, 0.3], [0.4, -0.25]], enC(Math.PI / 2, RC + 0.45)),
    ondaLinea(enC(Math.PI, RC + 0.5)[0] - 0.3, enC(Math.PI, RC + 0.5)[0] + 0.3, enC(Math.PI, RC + 0.5)[1], CC[2], 0.05, 8),
    ondaLinea(CC[0] - 0.35, CC[0] + 0.35, CC[1] - RC - 0.05, CC[2], 0.05, 10),
  ];
  pieza(iconos, [T.n11 + 0.2, T.n11 + 1.4], [T.n12 - 0.3, T.n12 + 0.1], { ancho: 0.03 });
  const XMon = XM + 1.9;
  const ZMon = ZM + 0.5;
  for (let i = 0; i < 3; i++) {
    const tt = T.n11 + 2.6 + i * 1.2;
    pieza([enPlano(arcoE(0, 0, 0.18 + i * 0.1, 0.1 + i * 0.07, 0, 180, 12), [XMon, 0.02, ZMon])], [tt, tt + 0.25], [T.n12 - 0.3, T.n12 + 0.1], { ancho: 0.03, color: AMARILLO });
  }

  // ── F: bajo el agua, la grieta del fondo con su chimenea ────────────────────────────────────────────────────
  const XG = XM + 0.3;
  const ZG = ZM - 1.3;
  pieza([ondaLinea(XG - 3, XG + 3, -3.1, ZG, 0.08, 40)], [T.n12 - 0.2, T.n12 + 0.4], [T.n13 - 0.2, T.n13 + 0.2], { ancho: 0.04 });
  pieza(
    [
      enPlano([[-0.75, -3.1], [-0.35, -2.95], [-0.15, -2.45], [-0.12, -2.0]], [XG, 0, ZG]),
      enPlano([[0.75, -3.1], [0.38, -2.95], [0.17, -2.45], [0.14, -2.0]], [XG, 0, ZG]),
      enPlano([[-0.4, -3.1], [-0.25, -3.3], [-0.05, -3.2], [0.15, -3.45], [0.3, -3.3]], [XG, 0, ZG]),
    ],
    [T.n12 + 0.1, T.n12 + 1.0],
    [T.n13 - 0.2, T.n13 + 0.2],
    { ancho: 0.04, color: AMARILLO },
  );
  for (let i = 0; i < 6; i++) {
    const g = grupoEn(mundo);
    const t0 = T.n12 + 0.9 + i * 0.5;
    pieza([circulo([0, 0, 0], 0.18 + (i % 2) * 0.05, X, Y), circulo([0.06, 0.04, 0], 0.02, X, Y), circulo([-0.07, -0.03, 0], 0.02, X, Y)], [t0, t0 + 0.2], [T.n13 - 0.2, T.n13 + 0.2], {
      ancho: 0.022,
      padre: g,
    });
    movibles.push((t) => {
      const k = ((t - t0) / 2.4) % 1;
      g.position.set(XG + Math.sin(k * 5 + i) * 0.15, -1.9 + k * 1.5, ZG);
      g.scale.setScalar(t < t0 ? 0.001 : 0.6 + k * 0.7);
    });
  }

  // ── G: 85 de cada 100, el salero ────────────────────────────────────────────────────────────────────────────
  const XC = XM + 1.75;
  const ZC = ZM - 0.4;
  const puntos: V3[][] = [];
  const pintados: V3[][] = [];
  for (let j = 0; j < 10; j++) {
    for (let i = 0; i < 10; i++) {
      const p: V3 = [XC - 0.33 + i * 0.073, 1.3 - j * 0.073, ZC];
      puntos.push(circulo(p, 0.022, X, Y));
      if (j * 10 + i < 85) pintados.push([[p[0] - 0.018, p[1] - 0.018, p[2]], [p[0] + 0.018, p[1] + 0.018, p[2]]], [[p[0] - 0.018, p[1] + 0.018, p[2]], [p[0] + 0.018, p[1] - 0.018, p[2]]]);
    }
  }
  pieza(puntos, [T.n13 + 0.2, T.n13 + 1.1], [T.n14 - 0.2, T.n14 + 0.3], { ancho: 0.014 });
  pieza(pintados, [T.ochenta, T.ochenta + 1.4], [T.n14 - 0.2, T.n14 + 0.3], { ancho: 0.02, color: AMARILLO });
  pieza(gis('85 %', [XC, 1.92, ZC], 0.36), [T.ochenta, T.ochenta + 0.8], [T.n14 - 0.2, T.n14 + 0.3], { ancho: 0.05, color: AMARILLO });
  pieza(gis('sodio + cloruro', [XC, 1.52, ZC], 0.13), [T.sodio - 0.1, T.sodio + 0.8], [T.n14 - 0.2, T.n14 + 0.3], { ancho: 0.02 });
  const XS = XM - 0.85;
  const salero: V3[][] = [
    enPlano([[-0.11, 0], [0.11, 0], [0.13, 0.28], [0.08, 0.36], [-0.08, 0.36], [-0.13, 0.28], [-0.11, 0]], [XS, 0, ZM + 0.6]),
    enPlano([[-0.08, 0.36], [-0.06, 0.45], [0.06, 0.45], [0.08, 0.36]], [XS, 0, ZM + 0.6]),
    circulo([XS - 0.03, 0.42, ZM + 0.6], 0.008, X, Y),
    circulo([XS + 0.03, 0.42, ZM + 0.6], 0.008, X, Y),
  ];
  pieza(salero, [T.sodio + 1.4, T.sodio + 2.0], [T.n14 - 0.2, T.n14 + 0.3], { ancho: 0.025 });

  // ── H: la capa de sal de 150 m junto al edificio de 40 pisos ────────────────────────────────────────────────
  const CX0 = XM - 1.6;
  const CX1 = XM + 2.4;
  const CZ0 = ZM - 2.2;
  const CZ1 = ZM + 1.2;
  const capa = new THREE.Group();
  capa.position.set(0, 0, 0);
  mundo.add(capa);
  const matCapa = toon(estudio, '#E9EEF2', { mundo: false, umbrales: [0.3, -0.3] });
  const bloque = cajaRedonda(matCapa, [CX1 - CX0, 1, CZ1 - CZ0], 0.02, [(CX0 + CX1) / 2, 0.5, (CZ0 + CZ1) / 2], capa);
  bloque.userData.sinContorno = true;
  // puntitos de sal en la cara del frente (escalan con la capa)
  const caraCapa = grupoEn(capa);
  const pts: V3[][] = [];
  for (let i = 0; i < 70; i++) pts.push(circulo([CX0 + 0.1 + a0[i] * (CX1 - CX0 - 0.2), 0.05 + a0[i + 70] * 0.9, CZ1 + 0.01], 0.02, X, Y));
  pieza(pts, [T.n14 + 0.4, T.n14 + 1.0], fin2, { ancho: 0.012, color: '#9FB3C2', padre: caraCapa, sombra: false });
  const XE = CX1 + 0.65;
  const edificio: V3[][] = [enPlano([[-0.42, 0], [-0.42, CAPA_H], [0.42, CAPA_H], [0.42, 0]], [XE, 0, CZ0 + 0.4])];
  for (let p = 1; p < 40; p++) edificio.push(enPlano([[-0.42, (p * CAPA_H) / 40], [0.42, (p * CAPA_H) / 40]], [XE, 0, CZ0 + 0.4]));
  pieza(edificio, [T.n14 + 0.6, T.ciento + 1.0], fin, { ancho: 0.025 });
  pieza(gis('40 pisos', [XE, CAPA_H + 0.3, CZ0 + 0.4], 0.17), [T.ciento + 0.6, T.ciento + 1.3], fin, { ancho: 0.024 });
  pieza(lineaMedida([CX0 - 0.25, 0, CZ1], [CX0 - 0.25, CAPA_H, CZ1], [-1, 0, 0], 0.12), [T.ciento - 0.2, T.ciento + 0.6], fin, { ancho: 0.035, color: AMARILLO });
  pieza(gis('150 m', [CX0 + 0.75, CAPA_H + 0.95, CZ1 - 0.3], 0.42), [T.ciento, T.ciento + 0.9], fin, { ancho: 0.055, color: AMARILLO });

  const actualizar = (t: number) => {
    const av = avance(t);
    mundo.position.set(-av, 0, -(zRio(3.9 + av) - zRio(3.9)));
    hoja.rotation.y = Math.sin(t * 1.7) * 0.06;
    movibles.forEach((f) => f(t));
    const h = capaAlto(t);
    capa.visible = h > 0.01 && t < T.descongela + 0.45;
    capa.scale.set(1, Math.max(0.001, h), 1);
    pz.actualizar(t);
  };
  return { raiz, mundo, fijo, actualizar, XM, ZM };
};
