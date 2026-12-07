// Gis de "Los dedos de pasita", todo dentro de la yema (coordenadas chiquitas; el ancho del trazo va en metros del
// mundo, por eso se divide entre K). Formas propias: esponja tachada, dedo con nervio (arrugado / cortado), avioncito
// de papel, puntitos de sal, silueta de Tilo con palmas y plantas rayadas, ondas de vapor, relojito, cajas con
// canicas y monitos. Sellos S1–S4.
import * as THREE from 'three';
import { bezier, punta } from '../../_base/motor/gis';
import { clamp, facil, mezcla, rampa, type V3 } from '../../_base/motor/curvas';
import { AMARILLO, circulo, type crearPizarron } from '../../_base/pizarron';
import { alturaYema, K } from './yema';
import { ENC, SITIO, tablero, type Encuadre } from './actuacion';
import { T } from './tiempos';

type Pizarron = ReturnType<typeof crearPizarron>;
type P2 = [number, number];

const AGUA_GIS = '#9FE6FF';
const w = (l: number) => l / K;

const norm = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Plano de gis centrado en c que mira hacia `hacia` (la cámara). */
const plano = (c: V3, hacia: V3) => {
  const n = norm([hacia[0] - c[0], hacia[1] - c[1], hacia[2] - c[2]]);
  const e1 = norm(cruz([0, 1, 0], n));
  const e2 = cruz(n, e1);
  const p = ([a, b]: P2, esc = 1, d: P2 = [0, 0]): V3 => [
    c[0] + e1[0] * (a * esc + d[0]) + e2[0] * (b * esc + d[1]),
    c[1] + e1[1] * (a * esc + d[0]) + e2[1] * (b * esc + d[1]),
    c[2] + e1[2] * (a * esc + d[0]) + e2[2] * (b * esc + d[1]),
  ];
  const lineas = (ls: P2[][], esc = 1, d: P2 = [0, 0]): V3[][] => ls.map((l) => l.map((q) => p(q, esc, d)));
  return { c, n, e1, e2, p, lineas };
};

const arco = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = Math.PI * 2, k = 32): P2[] =>
  Array.from({ length: k + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / k;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
const onda = (x0: number, x1: number, y: number, amp: number, n = 3, k = 24): P2[] =>
  Array.from({ length: k + 1 }, (_, i) => {
    const u = i / k;
    return [mezcla(x0, x1, u), y + Math.sin(u * Math.PI * 2 * n) * amp];
  });
const rayado = (cx: number, cy: number, r: number, n = 4): P2[][] =>
  Array.from({ length: n }, (_, i) => {
    const y = cy - r + ((i + 0.5) * 2 * r) / n;
    const h = Math.sqrt(Math.max(0, r * r - (y - cy) ** 2)) * 0.9;
    return [
      [cx - h, y - h * 0.4],
      [cx + h, y + h * 0.4],
    ];
  });

// formas (unidades del dibujo; ~1 de alto)
const ESPONJA: P2[][] = [
  [[-1, -0.55], [1, -0.6], [1.05, 0.55], [-0.98, 0.6], [-1, -0.55]],
  arco(-0.5, 0.15, 0.14, 0.12),
  arco(0.2, 0.3, 0.1, 0.09),
  arco(0.55, -0.2, 0.15, 0.12),
  arco(-0.1, -0.25, 0.09, 0.08),
];
const TACHE: P2[][] = [
  [[-1.2, -0.85], [1.2, 0.85]],
  [[-1.2, 0.85], [1.2, -0.85]],
];
/** dedo de gis (U invertida) con su nervio por dentro */
const DEDO: P2[][] = [[[-0.42, -1.3], ...arco(0, 0.75, 0.42, 0.42, Math.PI, 0, 20).slice(0), [0.42, -1.3]]];
const NERVIO_ENTERO: P2[][] = [Array.from({ length: 21 }, (_, i) => [Math.sin(i * 0.9) * 0.05, -1.25 + i * 0.095] as P2)];
const NERVIO_CORTADO: P2[][] = [
  Array.from({ length: 8 }, (_, i) => [Math.sin(i * 0.9) * 0.05, -1.25 + i * 0.095] as P2),
  Array.from({ length: 9 }, (_, i) => [Math.sin((i + 12) * 0.9) * 0.05, -0.11 + i * 0.095] as P2),
];
const CORTE: P2[][] = [
  [[-0.14, -0.62], [0.14, -0.5]],
  [[-0.14, -0.42], [0.14, -0.3]],
];
const ARRUGAS_DEDO: P2[][] = [0.95, 0.72, 0.5, 0.28].map((y, i) => onda(-0.3 + i * 0.02, 0.3 - i * 0.02, y, 0.04, 3));
const AVION: P2[][] = [
  [[-0.55, 0.0], [0.6, 0.05], [-0.35, 0.32], [-0.55, 0.0]],
  [[-0.35, 0.32], [-0.15, 0.04]],
  [[-0.55, 0.0], [-0.3, -0.12], [0.6, 0.05]],
];
const SILUETA: P2[][] = [
  arco(0, 1.25, 0.55, 0.5),
  [[0.08, 1.74], [0.12, 1.9], [0.26, 1.92], [0.28, 1.8], [0.18, 1.77]],
  arco(0, 0.25, 0.4, 0.48),
  [[-0.34, 0.5], [-0.75, 0.05]],
  [[0.34, 0.5], [0.75, 0.05]],
  [[-0.17, -0.2], [-0.2, -0.72]],
  [[0.17, -0.2], [0.2, -0.72]],
  arco(-0.8, -0.05, 0.14, 0.14),
  arco(0.8, -0.05, 0.14, 0.14),
  arco(-0.26, -0.8, 0.18, 0.08),
  arco(0.26, -0.8, 0.18, 0.08),
  arco(-0.3, 1.08, 0.1, 0.07),
  arco(0.3, 1.08, 0.1, 0.07),
];
const RAYAS_MANOS: P2[][] = [...rayado(-0.8, -0.05, 0.14, 3), ...rayado(0.8, -0.05, 0.14, 3)];
const RAYAS_PIES: P2[][] = [...rayado(-0.26, -0.8, 0.09, 2), ...rayado(0.26, -0.8, 0.09, 2)];
const VAPOR: P2[][] = [-0.3, 0, 0.3].map((x) => Array.from({ length: 21 }, (_, i) => [x + Math.sin(i * 0.6) * 0.08, -0.5 + i * 0.05] as P2));
const RELOJ: P2[][] = [arco(0, 0, 0.5, 0.5, 0, Math.PI * 2, 36), ...Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  return [
    [Math.cos(a) * 0.4, Math.sin(a) * 0.4],
    [Math.cos(a) * 0.48, Math.sin(a) * 0.48],
  ] as P2[];
})];
const CAJA: P2[][] = [
  [[-0.6, 0.35], [-0.55, -0.4], [0.55, -0.4], [0.6, 0.35]],
  [[-0.6, 0.35], [-0.35, 0.5], [0.8, 0.5], [0.6, 0.35]],
  [[0.8, 0.5], [0.75, -0.25], [0.55, -0.4]],
];
const MONITO = (arrugado: boolean): P2[][] => [
  arco(0, 0.78, 0.17, 0.17),
  [[0, 0.6], [0, 0.08]],
  [[-0.3, 0.3], [0, 0.45], [0.32, 0.38]],
  [[0, 0.08], [-0.17, -0.4]],
  [[0, 0.08], [0.17, -0.4]],
  arco(0.4, 0.4, 0.07, 0.07),
  ...(arrugado ? [onda(0.26, 0.36, 0.32, 0.015, 2, 10), onda(0.26, 0.36, 0.27, 0.015, 2, 10)] : []),
];

/** Monta todo el gis de la yema; devuelve lo que se mueve por cuadro. Cada tramo dibuja en el pizarrón de su encuadre
 *  (ver ENC en actuacion.ts): a = derecha del cuadro, b = arriba, 0 = lo que mira la cámara; Tilo ocupa a ≈ −lado,
 *  b ≈ −0.8…0.5 (en "reb", −0.3…1.0) y el cuadro llega a |a| ≈ 1, |b| ≈ 1.8. */
export const montarGis = (piz: Pizarron, yema: THREE.Object3D) => {
  const pieza = (l: V3[][], dibuja: [number, number], borra: [number, number], ancho = 0.045, color?: string, padre: THREE.Object3D = yema) =>
    piz.pieza(l, dibuja, borra, { ancho: w(ancho), color, padre });
  const sello = (texto: string, b: ReturnType<typeof plano>, d: P2, alto: number, dibuja: [number, number], borra: [number, number], color?: string) =>
    piz.sello(texto, b.p([0, 0], 1, d), alto, dibuja, borra, { derecha: b.e1, arriba: b.e2, ancho: w(alto * 0.13), color, padre: yema });
  const suelo = (x: number, z: number, h = 0.07): V3 => [x, alturaYema(x, z) + h, z];
  const tab = (e: Encuadre) => {
    const { c, hacia } = tablero(e);
    return plano(c, hacia);
  };

  // N5: esponja tachada, a la derecha de Tilo
  const b5 = tab(ENC.salto);
  pieza(b5.lineas(ESPONJA, 0.4, [0.45, 0.15]), [T.esponja - 0.3, T.esponja + 0.6], [T.n6 - 0.4, T.n6]);
  pieza(b5.lineas(TACHE, 0.4, [0.45, 0.15]), [T.alcanza - 0.3, T.alcanza + 0.15], [T.n6 - 0.4, T.n6], 0.05, '#FF8C7A');

  // N6: 1936 sobre Tilo; luego dos dedos con su nervio a su derecha: el de la derecha con el nervio cortado y liso
  const b6 = tab(ENC.orilla);
  const borra6: [number, number] = [T.n7 - 0.6, T.n7 - 0.1];
  const D1: P2 = [0.15, -0.1];
  const D2: P2 = [0.7, -0.1];
  sello('1936', b6, [-0.45, 1.2], 0.32, [T.n6 + 0.6, T.n6 + 1.4], [T.nervio - 1.9, T.nervio - 1.6]);
  pieza(b6.lineas(DEDO, 0.5, D1), [T.nervio - 1.4, T.nervio - 0.6], borra6, 0.05);
  pieza(b6.lineas(NERVIO_ENTERO, 0.5, D1), [T.nervio - 0.6, T.nervio + 0.2], borra6, 0.045, AMARILLO);
  pieza(b6.lineas(ARRUGAS_DEDO, 0.5, D1), [T.nervio + 0.3, T.nervio + 1.4], borra6, 0.04);
  pieza(b6.lineas(DEDO, 0.5, D2), [T.dedo2 - 1.0, T.dedo2 - 0.2], borra6, 0.05);
  pieza(b6.lineas(NERVIO_CORTADO, 0.5, D2), [T.dedo2 - 0.2, T.dedo2 + 0.4], borra6, 0.045, AMARILLO);
  pieza(b6.lineas(CORTE, 0.5, D2), [T.dedo2 + 0.4, T.dedo2 + 0.7], borra6, 0.045, '#FF8C7A');
  sello('0 arrugas', b6, [0.2, 1.2], 0.26, [T.arrugaba, T.arrugaba + 0.9], borra6, AMARILLO);
  sello('nervio cortado', b6, [0.2, 0.85], 0.17, [T.arrugaba + 0.7, T.arrugaba + 1.6], borra6);

  // N7–N9: el nervio bajo el suelo, de ida y de vuelta (y por ahí viaja el avioncito)
  const ruta: V3[] = Array.from({ length: 40 }, (_, i) => {
    const u = i / 39;
    const x = mezcla(SITIO.manda[0], -5.4, u);
    const z = mezcla(SITIO.manda[1], -0.5, u) + Math.sin(u * 5) * 0.15;
    return suelo(x, z, 0.06);
  });
  const borraNervio: [number, number] = [T.n9 + 1.0, T.n9 + 1.4];
  pieza([ruta, punta(ruta, 0.3, [0, 1, 0]), punta([...ruta].reverse(), 0.3, [0, 1, 0])], [T.n7 + 0.5, T.n7 + 1.8], borraNervio, 0.06, AMARILLO);

  // N8: hilito de agua que entra al poro, puntitos de sal que se van, avioncito
  const p2 = suelo(SITIO.poro2[0], SITIO.poro2[1], 0.02);
  pieza([bezier([p2[0] + 0.7, p2[1] + 1.4, p2[2] + 0.4], [p2[0] + 0.1, p2[1] + 1.1, p2[2] + 0.1], [p2[0], p2[1] + 0.05, p2[2]], 24)], [T.poros8 - 0.3, T.poros8 + 0.5], [T.sal - 0.2, T.sal + 0.3], 0.07, AGUA_GIS);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.3;
    const r = 0.32 + (i % 3) * 0.13;
    const x = SITIO.poro2[0] + Math.cos(a) * r;
    const z = SITIO.poro2[1] + Math.sin(a) * r * 0.8;
    const c = suelo(x, z, 0.04);
    pieza([circulo(c, 0.05, [1, 0, 0], [0, 0, 1])], [T.sal - 0.3 + i * 0.03, T.sal + 0.1 + i * 0.03], [T.sal + 0.7 + i * 0.13, T.sal + 0.9 + i * 0.13], 0.035);
  }
  const avion = new THREE.Group();
  yema.add(avion);
  const bA = plano([0, 0, 0], [0, 0, 5]);
  pieza(bA.lineas(AVION, 0.42), [T.aviso - 0.2, T.aviso + 0.2], [T.n9 + 1.3, T.n9 + 1.6], 0.045, '#FFFFFF', avion);

  // N9: sellos sobre la rebanada (Tilo arriba de ella)
  const bR = tab(ENC.reb);
  const borraR: [number, number] = [T.finReb - 0.2, T.finReb + 0.3];
  sello('nervios', bR, [0, 1.42], 0.38, [T.doblar, T.doblar + 0.6], borraR, AMARILLO);
  sello('no el agua', bR, [0, 1.08], 0.2, [T.doblar + 0.5, T.doblar + 1.0], borraR);

  // N10: silueta con palmas y plantas rayadas (cachetes sin rayar) a la izquierda; vapor y relojito a la derecha
  const b10 = tab(ENC.frente);
  const borra10: [number, number] = [T.n11 - 0.4, T.n11 + 0.1];
  const SIL: P2 = [-0.62, -0.2];
  pieza(b10.lineas(SILUETA, 0.36, SIL), [T.finReb + 0.4, T.finReb + 1.1], borra10, 0.04);
  pieza(b10.lineas(RAYAS_MANOS, 0.36, SIL), [T.finReb + 1.0, T.finReb + 1.4], borra10, 0.04, AMARILLO);
  pieza(b10.lineas(RAYAS_PIES, 0.36, SIL), [T.finReb + 1.3, T.finReb + 1.7], borra10, 0.04, AMARILLO);
  pieza(b10.lineas(VAPOR, 0.45, [0.62, 0.68]), [T.tibia - 0.3, T.tibia + 0.6], borra10, 0.045, AGUA_GIS);
  const RLJ: P2 = [0.62, 0.0];
  pieza(b10.lineas(RELOJ, 0.5, RLJ), [T.tibia + 0.5, T.minutos - 0.2], borra10, 0.04);
  const manecilla = new THREE.Group();
  manecilla.position.set(...b10.p([0, 0], 1, RLJ));
  yema.add(manecilla);
  const t10 = tablero(ENC.frente);
  const bM = plano([0, 0, 0], [t10.hacia[0] - t10.c[0], t10.hacia[1] - t10.c[1], t10.hacia[2] - t10.c[2]]);
  pieza(bM.lineas([[[0, 0], [0, 0.2]]], 1), [T.minutos - 0.3, T.minutos], borra10, 0.05, AMARILLO, manecilla);
  const ejeReloj = new THREE.Vector3(...bM.n);

  // N11: el agua corre por los valles a los lados de Tilo (banda azul ondulada y flecha blanca), cajas y canicas, S3
  const borraLl: [number, number] = [T.dosMil13 + 0.6, T.dosMil13 + 1.1];
  [-0.5, 0.5].forEach((dx, i) => {
    const x0 = SITIO.reb[0] + dx;
    const agua = Array.from({ length: 30 }, (_, k) => {
      const u = k / 29;
      const z = mezcla(SITIO.reb[1] + 0.9, SITIO.reb[1] - 1.1, u);
      return suelo(x0 + Math.sin(u * Math.PI * 4 + i) * 0.06, z, 0.05);
    });
    const flecha = agua.map((p) => [p[0], p[1] + 0.04, p[2]] as V3).slice(3, 27);
    pieza([agua], [T.n11 + 0.5 + i * 0.2, T.llantas - 0.2 + i * 0.2], borraLl, 0.16, AGUA_GIS);
    pieza([flecha, punta(flecha, 0.3, [0, 1, 0])], [T.llantas - 0.3 + i * 0.2, T.llantas + 0.4 + i * 0.2], borraLl, 0.06, '#FFFFFF');
  });
  const b11 = tab(ENC.frente);
  const borra11: [number, number] = [T.n12 - 0.2, T.n12 + 0.3];
  const CJ1: P2 = [-0.68, -0.4];
  const CJ2: P2 = [0.68, -0.4];
  pieza(b11.lineas(CAJA, 0.4, CJ1), [T.canicas - 1.4, T.canicas - 0.8], borra11, 0.045);
  pieza(b11.lineas(CAJA, 0.4, CJ2), [T.canicas - 1.0, T.canicas - 0.4], borra11, 0.045);
  const canicas = Array.from({ length: 6 }, (_, i) => {
    const g = new THREE.Group();
    yema.add(g);
    const bc = plano([0, 0, 0], b11.n.map((v) => v * 10) as V3);
    pieza([circulo([0, 0, 0], 0.08, bc.e1, bc.e2), bc.lineas([arco(0.025, 0.025, 0.04, 0.04, 0.3, 1.6, 8)], 1)[0]], [T.canicas - 0.6 + i * 0.05, T.canicas - 0.3 + i * 0.05], borra11, 0.035, i % 2 ? AGUA_GIS : '#FFFFFF', g);
    return g;
  });
  // (el gis no tiene á: "más rápido" lo dice la voz)
  sello('12 %', b11, [0, 1.12], 0.45, [T.doce - 0.1, T.doce + 0.35], borra11, AMARILLO);

  // N12: monitos lisos y monitos arrugados, S4
  const borra12: [number, number] = [T.descongela, T.descongela + 0.6];
  [-0.85, -0.55].forEach((a, i) => pieza(b11.lineas(MONITO(false), 0.42, [a, -0.35]), [T.n12 + 0.4 + i * 0.3, T.n12 + 1.0 + i * 0.3], borra12, 0.04));
  [0.55, 0.85].forEach((a, i) => pieza(b11.lineas(MONITO(true), 0.42, [a, -0.35]), [T.n12 + 1.0 + i * 0.3, T.n12 + 1.6 + i * 0.3], borra12, 0.04));
  sello('40 personas', b11, [0, 1.25], 0.26, [T.cuarenta, T.cuarenta + 0.9], borra12, AMARILLO);
  sello('sin diferencia', b11, [0, 0.95], 0.16, [T.diferencia, T.diferencia + 0.7], borra12);

  /** lo que se mueve: avioncito, canicas y manecilla */
  const actualizar = (t: number) => {
    // avión: sale del poro por la ruta del nervio y regresa
    const ida = rampa(t, T.aviso + 0.2, T.aviso + 1.3);
    const vuelta = rampa(t, T.n9 - 0.1, T.n9 + 0.9);
    const u = t < T.n9 - 0.15 ? ida : 1 - vuelta;
    const k = clamp(u) * (ruta.length - 1);
    const i0 = Math.min(ruta.length - 2, Math.floor(k));
    const p = ruta[i0].map((v, j) => mezcla(v, ruta[i0 + 1][j], k - i0)) as V3;
    const salto = t < T.aviso + 0.2 ? rampa(t, T.aviso - 0.2, T.aviso + 0.2) * 0.4 : 0.4 + Math.sin(u * Math.PI) * 0.8;
    avion.position.set(t < T.aviso + 0.2 ? p2[0] : p[0], (t < T.aviso + 0.2 ? p2[1] : p[1]) + salto, t < T.aviso + 0.2 ? p2[2] : p[2]);
    avion.scale.set(t < T.n9 - 0.15 ? 1 : -1, 1, 1);
    // canicas: de la caja izquierda a la derecha, una tras otra, en arco por encima de Tilo
    const a = b11.p([0, 0], 1, [CJ1[0], CJ1[1] + 0.05]);
    const b = b11.p([0, 0], 1, [CJ2[0], CJ2[1] + 0.05]);
    canicas.forEach((g, i) => {
      const t0 = T.canicas + 0.15 + i * 0.14;
      const v = facil(rampa(t, t0, t0 + 0.3), 'lineal');
      const ladoA: V3 = [a[0] + (i - 2.5) * 0.05, a[1], a[2]];
      const ladoB: V3 = [b[0] + (i - 2.5) * 0.05, b[1], b[2]];
      g.position.set(mezcla(ladoA[0], ladoB[0], v), mezcla(ladoA[1], ladoB[1], v) + Math.sin(v * Math.PI) * 1.3, mezcla(ladoA[2], ladoB[2], v));
    });
    manecilla.setRotationFromAxisAngle(ejeReloj, -rampa(t, T.minutos, T.minutos + 1.4) * Math.PI * 0.5);
  };
  return { actualizar };
};
