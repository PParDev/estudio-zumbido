// El sótano de gis "abajo de la piel": escalera, fábrica-raíz con la torre del pelo (bloques que suben y se vuelven
// grises), regla, túnel, losa de la uña sobre su banda, calendario de seis hojas, tubos con oxígeno y azúcar,
// interruptor que apaga todo y la uva que se hace pasa con dos palillos. Todo es función del segundo del video.
import * as THREE from 'three';
import { clamp, facil, mezcla, rampa, type V3 } from '../../_base/motor/curvas';
import { cilindro, esfera } from '../../_base/motor/formas';
import { flecha, lineaMedida, textoGis, Trazo } from '../../_base/motor/gis';
import { materialContorno, ponerContorno, toon, type Estudio } from '../../_base/motor/toon';
import { AMARILLO, BLANCO, circulo, crearPizarron } from '../../_base/pizarron';
import { T } from './tiempos';

export const FY = -2.4;
/** escalera: de la trampilla (arriba) al piso del sótano */
export const ESC = { x0: -0.6, y0: -0.9, x1: 1.9, z: -1.0 };
export const yEscalera = (x: number) => mezcla(ESC.y0, FY, clamp((x - ESC.x0) / (ESC.x1 - ESC.x0)));

export const F1: V3 = [3.4, FY, -1.5];
export const F2: V3 = [6.0, FY, -1.3];
const R1 = 0.45;
const R2 = 0.42;
const BLOQUE = 0.28;
const BASE_TORRE = FY + 0.5;
export const REGLA_X = 2.95;
export const UVA: V3 = [5.25, FY, -0.35];
const CAL: V3 = [8.75, FY + 1.5, -1.5];
const INTERRUPTOR: V3 = [5.2, FY + 3.25, -1.5];
const J: V3 = [4.7, FY + 2.6, -1.5];

const rect = (cx: number, cy: number, w: number, h: number, z: number): V3[] => [
  [cx - w / 2, cy - h / 2, z],
  [cx + w / 2, cy - h / 2, z],
  [cx + w / 2, cy + h / 2, z],
  [cx - w / 2, cy + h / 2, z],
  [cx - w / 2, cy - h / 2, z],
];
const arco = (cx: number, cy: number, r: number, a0: number, a1: number, z: number, n = 28): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a), z] as V3;
  });

/** tubo de gis: dos líneas paralelas a una polilínea en el plano z */
const tuboGis = (ps: V3[], r: number): V3[][] => {
  const lados: V3[][] = [[], []];
  ps.forEach((p, i) => {
    const a = ps[Math.max(0, i - 1)];
    const b = ps[Math.min(ps.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L;
    const ny = dx / L;
    lados[0].push([p[0] + nx * r, p[1] + ny * r, p[2]]);
    lados[1].push([p[0] - nx * r, p[1] - ny * r, p[2]]);
  });
  return lados;
};
const largoDe = (ps: V3[]) => ps.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1], p[2] - ps[i][2]), 0);
const puntoEn = (ps: V3[], s: number): V3 => {
  let d = s;
  for (let i = 1; i < ps.length; i++) {
    const a = ps[i - 1];
    const b = ps[i];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (d <= L) return [mezcla(a[0], b[0], d / L), mezcla(a[1], b[1], d / L), mezcla(a[2], b[2], d / L)];
    d -= L;
  }
  return ps[ps.length - 1];
};

/** Mayúsculas de gis que la base no trae (N, E con trazo de más para que no se lea Ξ); O, C, R como las de la base. */
type P2 = [number, number];
const arc2 = (cx: number, cy: number, rx: number, ry: number, g0: number, g1: number, n = 20): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((g0 + ((g1 - g0) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as P2;
  });
const MAYUS: Record<string, { ancho: number; trazos: P2[][] }> = {
  N: { ancho: 0.72, trazos: [[[0.06, 0], [0.06, 1], [0.66, 0], [0.66, 1]]] },
  E: { ancho: 0.6, trazos: [[[0.56, 1], [0.07, 1], [0.07, 0], [0.56, 0]], [[0.07, 0.52], [0.46, 0.52]], [[0.05, 1.02], [0.09, -0.02]]] },
  O: { ancho: 0.78, trazos: [arc2(0.39, 0.5, 0.36, 0.5, 95, 455, 30)] },
  C: { ancho: 0.72, trazos: [arc2(0.38, 0.5, 0.34, 0.5, 42, 318, 26)] },
  R: { ancho: 0.66, trazos: [[[0.07, 0], [0.07, 1], [0.32, 1], ...arc2(0.33, 0.75, 0.25, 0.25, 90, -90, 14), [0.07, 0.5]], [[0.3, 0.5], [0.62, 0]]] },
  ' ': { ancho: 0.4, trazos: [] },
};
const mayusculas = (texto: string, centro: V3, alto: number): V3[][] => {
  const esp = 0.16;
  const gl = [...texto].map((c) => MAYUS[c] ?? MAYUS[' ']);
  const ancho = gl.reduce((a, g) => a + g.ancho + esp, -esp);
  let x = -ancho / 2;
  const out: V3[][] = [];
  gl.forEach((g, i) => {
    g.trazos.forEach((tr) =>
      out.push(tr.map(([u, v], k) => [centro[0] + (x + u) * alto + Math.sin(i * 3.1 + k) * 0.004, centro[1] + (v - 0.5) * alto, centro[2]] as V3)),
    );
    x += g.ancho + esp;
  });
  return out;
};

/** reloj de las fábricas: corre igual hasta el interruptor y se frena en `frena` segundos */
const relojFab = (t: number) => {
  const a = T.interruptor + 0.15;
  const d = 1.8;
  if (t <= a) return t;
  const x = Math.min(t - a, d);
  return a + x - (x * x) / (2 * d);
};
const marcha = (t: number) => 1 - clamp((t - T.interruptor - 0.15) / 1.8);

/** empujes de la raíz (cada uno sube la torre un bloque) */
const EMPUJES = [22.4, T.empuja, 28.1, 30.0, T.cm - 0.4, 40.6, 44.2, 48.0, 51.4, 54.6];
const empujado = (t: number) => EMPUJES.reduce((a, p) => a + facil(rampa(t, p, p + 0.75), 'suave'), 0);
const nivelBloque = (b: number, t: number) => empujado(t) - b;

export const crearSotano = (estudio: Estudio, scene: THREE.Scene) => {
  const g = new THREE.Group();
  scene.add(g);
  const piz = crearPizarron(scene);
  const fin: [number, number] = [T.descongela, T.descongela + 0.7];
  const P = (l: V3[][], d: [number, number], b: [number, number] = fin, o: { ancho?: number; color?: string; op?: number } = {}) =>
    piz.pieza(l, d, b, { ancho: o.ancho ?? 0.022, color: o.color, op: o.op, padre: g });
  const contorno = materialContorno(estudio, 2.2, false);
  const dinamicos: Array<{ tr: Trazo; op: (t: number) => number }> = [];
  const trazo = (l: V3[][], padre: THREE.Object3D, op: (t: number) => number, ancho = 0.02, color = BLANCO) => {
    const tr = new Trazo(l, { ancho, color });
    tr.progreso(1);
    padre.add(tr.grupo);
    dinamicos.push({ tr, op });
    return tr;
  };
  const ventana = (t: number, a: number, b: number) => rampa(t, a, a + 0.5) * (1 - rampa(t, b, b + 0.5));

  // ---- escalera y borde de la trampilla
  const esc: V3[][] = [];
  const N = 9;
  [ESC.z + 0.22, ESC.z - 0.22].forEach((z) => {
    const l: V3[] = [];
    for (let i = 0; i <= N; i++) {
      const x = ESC.x0 + ((ESC.x1 - ESC.x0) * i) / N;
      const y = yEscalera(x);
      if (i > 0) l.push([x, yEscalera(ESC.x0 + ((ESC.x1 - ESC.x0) * (i - 1)) / N), z]);
      l.push([x, y, z]);
    }
    esc.push(l);
  });
  for (let i = 1; i <= N; i++) {
    const x = ESC.x0 + ((ESC.x1 - ESC.x0) * i) / N;
    esc.push([
      [x, yEscalera(x), ESC.z + 0.22],
      [x, yEscalera(x), ESC.z - 0.22],
    ]);
  }
  P(esc, [T.trampilla + 0.1, T.salta + 0.6]);
  P(
    [
      [
        [ESC.x0 - 0.4, -0.06, ESC.z - 0.2],
        [ESC.x0 + 0.4, -0.06, ESC.z - 0.2],
        [ESC.x0 + 0.4, -0.06, ESC.z + 0.2],
        [ESC.x0 - 0.4, -0.06, ESC.z + 0.2],
        [ESC.x0 - 0.4, -0.06, ESC.z - 0.2],
      ],
    ],
    [T.trampilla, T.trampilla + 0.4],
  );

  // ---- piso de gis (cuadrícula rala)
  const piso: V3[][] = [];
  [-1.6, -0.6, 0.4].forEach((z) => piso.push([[1.0, FY, z], [10.5, FY, z]]));
  for (let x = 1.5; x <= 10.5; x += 1.2) piso.push([[x, FY, -1.9], [x, FY, 0.6]]);
  P(piso, [T.corte1, T.abajo], fin, { ancho: 0.014, op: 0.45 });

  // ---- fábrica-raíz (1) con chimenea y ventanitas
  P(
    [
      arco(F1[0], FY, R1, 0, Math.PI, F1[2], 30),
      [[F1[0] - R1 - 0.1, FY, F1[2]], [F1[0] + R1 + 0.1, FY, F1[2]]],
      arco(F1[0], FY, 0.1, 0, Math.PI, F1[2] + 0.01, 10),
      rect(F1[0] - 0.33, FY + 0.48, 0.12, 0.36, F1[2]).slice(0, 4),
    ],
    [T.abajo - 0.4, T.n5 + 0.6],
  );
  // banda: dos rodillos que giran en la base de la torre
  const rodillos1: THREE.Group[] = [-0.26, 0.26].map((dx) => {
    const r = new THREE.Group();
    r.position.set(F1[0] + dx, BASE_TORRE - 0.04, F1[2] + 0.2);
    g.add(r);
    trazo([circulo([0, 0, 0], 0.06, [1, 0, 0], [0, 1, 0]), [[-0.06, 0, 0], [0.06, 0, 0]]], r, (t) => ventana(t, T.n5, T.descongela), 0.016);
    return r;
  });
  const banda1 = trazo(
    [
      [
        [F1[0] - 0.26, BASE_TORRE + 0.02, F1[2] + 0.2],
        [F1[0] + 0.26, BASE_TORRE + 0.02, F1[2] + 0.2],
      ],
      [
        [F1[0] - 0.26, BASE_TORRE - 0.1, F1[2] + 0.2],
        [F1[0] + 0.26, BASE_TORRE - 0.1, F1[2] + 0.2],
      ],
    ],
    g,
    (t) => ventana(t, T.n5, T.descongela),
    0.016,
  );
  void banda1;
  const humo: THREE.Group[] = [0, 1, 2].map(() => {
    const h = new THREE.Group();
    g.add(h);
    trazo([circulo([0, 0, 0], 0.07, [1, 0, 0], [0, 1, 0])], h, () => 1, 0.016);
    return h;
  });
  const humo2: THREE.Group[] = [0, 1].map(() => {
    const h = new THREE.Group();
    g.add(h);
    trazo([circulo([0, 0, 0], 0.06, [1, 0, 0], [0, 1, 0])], h, () => 1, 0.016);
    return h;
  });

  const matVentana = (i: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFD873'), transparent: true, opacity: 0, depthWrite: false, name: `v${i}` });
  const ventanas: Array<{ m: THREE.Mesh; apaga: number; desde: number }> = [];
  const ponVentana = (c: V3, apaga: number, desde: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), matVentana(ventanas.length));
    m.position.set(...c);
    g.add(m);
    ventanas.push({ m, apaga, desde });
  };
  const a0 = T.interruptor + 0.9;
  ponVentana([F1[0] - 0.22, FY + 0.17, F1[2] + 0.01], a0, T.raiz - 0.6);
  ponVentana([F1[0] - 0.09, FY + 0.31, F1[2] + 0.01], a0 + 0.9, T.raiz - 0.4);
  ponVentana([F1[0] + 0.09, FY + 0.31, F1[2] + 0.01], T.ultima, T.raiz - 0.2);
  ponVentana([F1[0] + 0.22, FY + 0.17, F1[2] + 0.01], a0 + 0.45, T.raiz);
  ponVentana([F2[0] - 0.15, FY + 0.2, F2[2] + 0.01], a0 + 0.2, T.n8 + 0.6);
  ponVentana([F2[0], FY + 0.29, F2[2] + 0.01], a0 + 1.2, T.n8 + 0.8);
  ponVentana([F2[0] + 0.15, FY + 0.2, F2[2] + 0.01], a0 + 0.7, T.n8 + 1.0);
  const marcosVentana: V3[][] = ventanas.map(({ m }) => rect(m.position.x, m.position.y, 0.11, 0.11, m.position.z + 0.005));
  P(marcosVentana.slice(0, 4), [T.raiz - 0.8, T.raiz]);
  P(marcosVentana.slice(4), [T.n8 + 0.3, T.n8 + 1.0], [T.descongela, T.descongela + 0.7], { ancho: 0.016 });

  // ---- torre del pelo: contorno, capas de piel arriba, bloques que suben
  P(
    [
      [[F1[0] - 0.19, BASE_TORRE, F1[2]], [F1[0] - 0.19, FY + 5.8, F1[2]]],
      [[F1[0] + 0.19, BASE_TORRE, F1[2]], [F1[0] + 0.19, FY + 5.8, F1[2]]],
    ],
    [T.n5 + 0.4, T.n5 + 1.6],
  );
  const piel: V3[][] = [0, 1, 2].map((k) =>
    Array.from({ length: 60 }, (_, i) => {
      const x = 0.6 + i * 0.17;
      return [x, FY + 3.3 + k * 0.16 + Math.sin(x * 2.3 + k) * 0.04, -1.8] as V3;
    }),
  );
  P(piel, [T.n5 + 0.8, T.n5 + 2.2], fin, { ancho: 0.02, op: 0.8 });
  P(textoGis('piel', [1.5, FY + 3.82, -1.8], 0.16), [T.n5 + 1.6, T.n5 + 2.4], fin, { ancho: 0.018 });

  const NB = 26;
  const matBloque: THREE.ShaderMaterial[] = [];
  const bloques: Array<{ m: THREE.Mesh; b: number }> = [];
  const geoB = new THREE.BoxGeometry(BLOQUE * 0.92, BLOQUE * 0.9, BLOQUE * 0.92);
  for (let i = 0; i < NB; i++) {
    const b = i - 15; // b ≤ 0: ya estaban (nivel −b); b > 0: nacen con cada empuje
    const mat = toon(estudio, '#F2E6C9', { mundo: false, umbrales: [0.25, -0.3] });
    matBloque.push(mat);
    const m = new THREE.Mesh(geoB, mat);
    m.position.set(F1[0], 0, F1[2]);
    g.add(m);
    bloques.push({ m, b });
  }
  ponerContorno(g, contorno);
  const CREMA = new THREE.Color('#F2E6C9');
  const GRIS = new THREE.Color('#9C99A3');
  const GRIS_OSC = new THREE.Color('#7D7A86');
  const yNivel = (n: number) => BASE_TORRE + BLOQUE / 2 + n * BLOQUE;

  // ---- regla de gis y la marca que sube
  const regla: V3[][] = [[[REGLA_X, BASE_TORRE, F1[2]], [REGLA_X, FY + 3.1, F1[2]]]];
  for (let k = 0; k <= 9; k++) {
    const y = BASE_TORRE + k * BLOQUE;
    regla.push([[REGLA_X, y, F1[2]], [REGLA_X - (k % 2 === 0 ? 0.12 : 0.07), y, F1[2]]]);
  }
  P(regla, [T.n7 - 0.2, T.n7 + 0.8], [T.n8 + 1.2, T.n8 + 1.8]);
  const marca = new THREE.Group();
  g.add(marca);
  trazo(flecha([REGLA_X + 0.02, 0, F1[2] + 0.05], [F1[0] - 0.21, 0, F1[2] + 0.05], 0.06), marca, (t) => ventana(t, T.n7 + 0.8, T.n8 + 1.2), 0.02, AMARILLO);
  const bMarca = 1; // el bloque que señala la marca (nivel 4 + empujes)
  P(textoGis('1 cm al mes', [4.35, FY + 1.75, F1[2] + 0.1], 0.2), [T.cm, T.cm + 0.8], [T.n8 + 1.2, T.n8 + 1.7], { ancho: 0.028, color: AMARILLO });

  // ---- túnel, fábrica 2, banda y losa de la uña
  const tunel: V3[][] = [];
  [4.55, 5.05].forEach((x) => {
    const l: V3[] = [[x, FY, -0.35]];
    for (let i = 0; i <= 20; i++) {
      const a = (Math.PI * i) / 20;
      l.push([x, FY + 0.75 + 0.5 * Math.sin(a), -0.85 + 0.5 * Math.cos(a)]);
    }
    l.push([x, FY, -1.35]);
    tunel.push(l);
  });
  tunel.push([[4.55, FY + 1.25, -0.85], [5.05, FY + 1.25, -0.85]]);
  P(tunel, [T.n8 - 0.6, T.n8 + 0.4], [T.n9, T.n9 + 0.6]);
  P(
    [arco(F2[0], FY, R2, 0, Math.PI, F2[2], 28), [[F2[0] - R2 - 0.08, FY, F2[2]], [F2[0] + R2 + 0.08, FY, F2[2]]], rect(F2[0] + 0.22, FY + 0.5, 0.1, 0.3, F2[2]).slice(0, 4)],
    [T.n8 - 0.3, T.n8 + 0.8],
  );
  const BX0 = F2[0] + 0.25;
  const BX1 = 9.6;
  const YB = FY + 0.36;
  const ZB = -0.72;
  P(
    [
      [[BX0, YB + 0.03, ZB], [BX1, YB + 0.03, ZB]],
      [[BX0, YB - 0.1, ZB], [BX1, YB - 0.1, ZB]],
      [[BX0 + 0.3, YB - 0.1, ZB], [BX0 + 0.3, FY, ZB]],
      [[BX1 - 0.3, YB - 0.1, ZB], [BX1 - 0.3, FY, ZB]],
    ],
    [T.n8 + 0.2, T.n8 + 1.2],
  );
  const rodillos2: THREE.Group[] = [];
  for (let x = BX0 + 0.2; x < BX1; x += 0.42) {
    const r = new THREE.Group();
    r.position.set(x, YB - 0.035, ZB + 0.01);
    g.add(r);
    trazo([circulo([0, 0, 0], 0.045, [1, 0, 0], [0, 1, 0]), [[-0.045, 0, 0], [0.045, 0, 0]]], r, (t) => ventana(t, T.n8 + 0.8, T.descongela), 0.014);
    rodillos2.push(r);
  }
  const LOSA = 1.3;
  const matLosa = toon(estudio, '#F3CDBE', { mundo: false, brillo: 0.35 });
  const matPunta = toon(estudio, '#FBF2E7', { mundo: false, brillo: 0.35 });
  const losas = [0, 1].map(() => {
    const grupo = new THREE.Group();
    g.add(grupo);
    const cuerpo = new THREE.Group();
    grupo.add(cuerpo);
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.075, 0.6), matLosa);
    m.position.set(0.5, 0, 0);
    cuerpo.add(m);
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.076, 0.6), matPunta);
    p.position.set(0.92, 0, 0);
    cuerpo.add(p);
    ponerContorno(cuerpo, contorno);
    return { grupo, cuerpo };
  });
  // cuánto ha avanzado la losa (lento, rápido con el calendario, se para con el interruptor)
  const avance = (t: number) => {
    const v = (x: number) => (x < T.n9 + 0.3 ? 0.1 : x < T.n9 + 4.9 ? 0.29 : 0.06);
    let s = 0;
    const a = T.n8 - 0.4;
    const b = Math.min(t, relojFab(t) + 0 * t);
    for (let x = a; x < b; x += 1 / 30) s += v(x) / 30;
    return s;
  };
  P(textoGis('3 mm al mes', [7.2, FY + 1.3, -1.0], 0.2), [T.mm, T.mm + 0.8], [T.n9 + 0.6, T.n9 + 1.2], { ancho: 0.028, color: AMARILLO });

  // ---- calendario de seis hojas
  P([rect(CAL[0], CAL[1], 0.84, 1.0, CAL[2] - 0.02), [[CAL[0] - 0.27, CAL[1] + 0.5, CAL[2]], [CAL[0] - 0.27, CAL[1] + 0.6, CAL[2]]], [[CAL[0] + 0.27, CAL[1] + 0.5, CAL[2]], [CAL[0] + 0.27, CAL[1] + 0.6, CAL[2]]]], [T.n9 - 0.3, T.n9 + 0.4], [T.n10, T.n10 + 0.6]);
  const hojas = Array.from({ length: 6 }, (_, i) => {
    const h = new THREE.Group();
    h.position.set(CAL[0], CAL[1], CAL[2] + 0.06 - i * 0.008);
    h.scale.setScalar(1.35);
    g.add(h);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#24324A'), transparent: true, opacity: 0 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.66), mat);
    h.add(m);
    const lineas: V3[][] = [rect(0, 0, 0.56, 0.66, 0.003), [[-0.24, 0.2, 0.003], [0.24, 0.2, 0.003]]];
    for (let f = 0; f < 3; f++) for (let c = 0; c < 4; c++) lineas.push(circulo([-0.18 + c * 0.12, 0.06 - f * 0.12, 0.003], 0.015, [1, 0, 0], [0, 1, 0]));
    const cae = T.n9 + 0.5 + i * 0.72;
    const tr = trazo(lineas, h, (t) => ventana(t, T.n9 - 0.1, cae + 0.6) * (i === 0 ? 1 : 1), 0.012);
    void tr;
    return { h, mat, cae };
  });
  P(textoGis('6 meses', [CAL[0], CAL[1] + 0.85, CAL[2]], 0.22), [T.seis, T.seis + 0.7], [T.n10 + 0.3, T.n10 + 0.9], { ancho: 0.03, color: AMARILLO });

  // ---- tubos con oxígeno y azúcar, e interruptor
  const tuboA: V3[] = [[4.7, FY + 4.6, -1.5], J, [4.1, FY + 2.6, -1.5], [4.1, FY + 0.55, -1.5], [F1[0] + 0.36, FY + 0.28, -1.5]];
  const tuboB: V3[] = [[4.7, FY + 4.6, -1.5], J, [F2[0], FY + 2.6, -1.5], [F2[0], FY + 0.43, -1.5]];
  P([...tuboGis(tuboA, 0.055), ...tuboGis(tuboB.slice(1), 0.055)], [T.n10 - 0.2, T.n10 + 1.0], [T.n12, T.n12 + 0.6]);
  P([rect(INTERRUPTOR[0], INTERRUPTOR[1], 0.34, 0.52, INTERRUPTOR[2])], [T.n10 + 2.6, T.n10 + 3.2], [T.n12, T.n12 + 0.6]);
  const palanca = new THREE.Group();
  palanca.position.set(INTERRUPTOR[0], INTERRUPTOR[1], INTERRUPTOR[2] + 0.02);
  g.add(palanca);
  trazo([[[0, 0, 0], [0, 0.32, 0]], circulo([0, 0.36, 0], 0.045, [1, 0, 0], [0, 1, 0])], palanca, (t) => ventana(t, T.n10 + 3.0, T.n12), 0.03, AMARILLO);
  const LA = largoDe(tuboA);
  const LB = largoDe(tuboB);
  const NP = 44;
  const matOx = new THREE.MeshBasicMaterial({ color: new THREE.Color('#A8DCFF') });
  const matAz = new THREE.MeshBasicMaterial({ color: new THREE.Color('#F4EEE0') });
  const geoAz = new THREE.BoxGeometry(0.06, 0.06, 0.06);
  const particulas = Array.from({ length: NP }, (_, i) => {
    const ox = i % 2 === 0;
    const m = ox ? esfera(matOx, 0.034, [0, 0, 0], g) : new THREE.Mesh(geoAz, matAz);
    if (!ox) g.add(m);
    return { m, ruta: Math.floor(i / 2) % 2 === 0 ? tuboA : tuboB, L: Math.floor(i / 2) % 2 === 0 ? LA : LB, i };
  });
  const VEL = 0.95;
  const PASO = 0.2;
  const ARRANCA = T.n10 + 0.4;

  // ---- uva gigante con dos palillos
  const uvaG = new THREE.Group();
  uvaG.position.set(UVA[0], FY, UVA[2]);
  g.add(uvaG);
  const geoUva = new THREE.SphereGeometry(1, 64, 40);
  geoUva.userData.dinamica = true;
  const base = (geoUva.getAttribute('position').array as Float32Array).slice();
  const matUva = toon(estudio, '#8E4FA6', { mundo: false, brillo: 0.5 });
  const uva = new THREE.Mesh(geoUva, matUva);
  uvaG.add(uva);
  const matPalillo = toon(estudio, '#DDB680', { mundo: false });
  const palillos = [-0.22, 0.24].map((giro) => {
    const p = new THREE.Group();
    p.rotation.z = giro;
    uvaG.add(p);
    cilindro(matPalillo, 0.017, 0.9, [0, 0.45, 0], p);
    return p;
  });
  ponerContorno(uvaG, contorno);
  // medida del palillo (se mueve con él: mide siempre lo mismo) y lo que quedó a la vista
  trazo(lineaMedida([0.09, 0.45, 0.05], [0.09, 0.9, 0.05], [1, 0, 0], 0.05), palillos[1], (t) => ventana(t, T.encoge - 0.7, T.descongela), 0.016);
  trazo(lineaMedida([0.09, 0.27, 0.05], [0.09, 0.43, 0.05], [1, 0, 0], 0.05), palillos[1], (t) => ventana(t, T.entiende - 0.6, T.descongela), 0.02, AMARILLO);
  const R_UVA = 0.45;
  const R_PASA = 0.27;
  const COL_UVA = new THREE.Color('#8E4FA6');
  const COL_PASA = new THREE.Color('#5B3237');
  P(mayusculas('NO CRECEN', [4.75, FY + 2.05, -0.9], 0.36), [T.no, T.no + 0.9], fin, { ancho: 0.045, color: AMARILLO });
  P(textoGis('la piel se encoge', [4.65, FY + 1.5, -0.9], 0.13), [T.encoge, T.encoge + 1.1], fin, { ancho: 0.024 });

  const actualizar = (t: number) => {
    piz.actualizar(t);
    const visible = t >= T.trampilla && t < T.descongela + 1.5;
    g.visible = visible;
    if (!visible) return;
    const tf = relojFab(t);
    const mar = marcha(t);

    // ventanitas: se encienden y se apagan una por una (la última parpadea antes)
    ventanas.forEach(({ m, apaga, desde }) => {
      const mat = m.material as THREE.MeshBasicMaterial;
      let on = rampa(t, desde, desde + 0.4) * (1 - rampa(t, apaga, apaga + 0.15));
      if (apaga === T.ultima && t > T.ultima - 1.2 && t < T.ultima) on *= Math.sin(t * 37) > -0.2 ? 1 : 0.15;
      const flujo = t > ARRANCA + 1.5 && t < T.interruptor ? 0.15 * (0.5 + 0.5 * Math.sin(t * 9)) : 0;
      mat.opacity = Math.min(1, rampa(t, desde - 0.2, desde) * 0.25 + on * (0.85 + flujo));
      mat.color.set(on > 0.5 ? '#FFD873' : '#45506A');
      m.visible = t < T.descongela + 0.6;
    });

    // humo
    humo.forEach((h, i) => {
      const k = (tf * 0.45 + i / 3) % 1;
      h.position.set(F1[0] - 0.33 + Math.sin(k * 5 + i) * 0.05, FY + 0.7 + k * 0.7, F1[2]);
      h.scale.setScalar(0.6 + k * 1.1);
    });
    humo2.forEach((h, i) => {
      const k = (tf * 0.4 + i / 2) % 1;
      h.position.set(F2[0] + 0.22 + Math.sin(k * 4 + i) * 0.04, FY + 0.68 + k * 0.6, F2[2]);
      h.scale.setScalar(0.6 + k);
    });
    rodillos1.forEach((r) => (r.rotation.z = -tf * 3));
    rodillos2.forEach((r) => (r.rotation.z = -tf * 2));

    // bloques de la torre
    bloques.forEach(({ m, b }, i) => {
      const n = nivelBloque(b, t);
      const ok = n > -1 && n < 19;
      m.visible = ok;
      if (!ok) return;
      const sale = clamp(n + 1);
      m.position.y = yNivel(n);
      m.scale.setScalar(0.25 + 0.75 * facil(sale, 'sale'));
      const c = CREMA.clone().lerp(GRIS, clamp((n - 0.2) / 1.3)).lerp(GRIS_OSC, clamp((n - 3) / 4));
      matBloque[i].uniforms.uColor.value.copy(c);
    });
    marca.position.y = yNivel(nivelBloque(bMarca, t)) + BLOQUE / 2;
    for (const d of dinamicos) d.tr.opacidad(d.op(t) * (t < T.descongela + 0.7 ? 1 - rampa(t, T.descongela, T.descongela + 0.7) : 0));

    // losas
    const s = avance(t);
    const xs = [BX0 - 0.15 + 0.2 + s, BX0 - 0.15 + 0.2 + s - LOSA - 0.15];
    losas.forEach(({ grupo, cuerpo }, k) => {
      const atras = xs[k];
      const visibleDesde = F2[0] + R2;
      const frente = atras + LOSA;
      const largo = clamp(frente - Math.max(atras, visibleDesde), 0, LOSA);
      grupo.visible = largo > 0.01 && t > T.n8 - 0.4;
      grupo.position.set(frente - largo, YB + 0.075, -1.06);
      cuerpo.scale.set(largo, 1, 1);
      cuerpo.position.x = 0;
    });

    // hojas del calendario
    hojas.forEach(({ h, mat, cae }, i) => {
      const u = clamp((t - cae) / 0.7);
      mat.opacity = ventana(t, T.n9 - 0.1, 99) * (1 - u);
      h.position.y = CAL[1] - 0.9 * u * u;
      h.position.x = CAL[0] + 0.12 * u * (i % 2 ? 1 : -1);
      h.rotation.z = (i % 2 ? -1 : 1) * 0.6 * u;
      h.visible = u < 1 && t > T.n9 - 0.2;
    });

    // interruptor y partículas
    palanca.rotation.z = mezcla(0.85, -0.85, facil(rampa(t, T.interruptor, T.interruptor + 0.3), 'sale'));
    particulas.forEach(({ m, ruta, L, i }) => {
      // cada partícula sale cada NP*PASO segundos; deja de salir con el interruptor
      const ciclo = NP * PASO;
      const fase = i * PASO;
      const k = Math.floor((t - ARRANCA - fase) / ciclo);
      const salida = ARRANCA + fase + k * ciclo;
      const sR = (t - salida) * VEL;
      const ok = t >= ARRANCA + fase && salida < T.interruptor && sR <= L && t < T.descongela;
      m.visible = ok;
      if (!ok) return;
      m.position.set(...puntoEn(ruta, sR));
      m.position.z += 0.02;
      m.rotation.set(sR * 3, sR * 2, 0);
    });

    // uva que se hace pasa
    const nace = facil(rampa(t, T.n13 - 0.3, T.n13 + 0.3), 'rebote');
    const u = facil(rampa(t, T.encoge - 0.4, T.encoge + 2.4), 'suave');
    uvaG.visible = nace > 0.001 && t < T.descongela + 0.6;
    uvaG.scale.setScalar(Math.max(0.001, nace) * (1 - rampa(t, T.descongela, T.descongela + 0.6)));
    const R = mezcla(R_UVA, R_PASA, u);
    const pa = geoUva.getAttribute('position') as THREE.BufferAttribute;
    for (let v = 0; v < pa.count; v++) {
      const x = base[v * 3];
      const y = base[v * 3 + 1];
      const z = base[v * 3 + 2];
      const arr = Math.abs(Math.sin(x * 7.1 + y * 3.3) * Math.sin(y * 6.2 - z * 4.1) + 0.6 * Math.sin(z * 8.3 + x * 2.2) * Math.sin(x * 5 + y * 9));
      const r = R * (1 - u * 0.16 * arr) * (1 - 0.05 * u * Math.max(0, -y));
      pa.setXYZ(v, x * r, y * r * (1 - 0.12 * u), z * r);
    }
    pa.needsUpdate = true;
    geoUva.computeVertexNormals();
    uva.position.y = R * (1 - 0.12 * u);
    matUva.uniforms.uColor.value.copy(COL_UVA.clone().lerp(COL_PASA, u));
    palillos.forEach((p) => (p.position.y = uva.position.y));
    void mar;
  };

  return { grupo: g, actualizar, F1, F2, marcosVentana };
};
