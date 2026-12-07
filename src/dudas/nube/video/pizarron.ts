// El pizarrón de "La nube que pesa": gis dentro del parque congelado. El cubo de 1 km alrededor de la nube, el
// cubito de 1 m con sus diez gotitas, la rejilla que llena el cubo grande, los elefantes de gis, la gotita gigante con
// su flecha, el aire tibio que sube, el aire rayado del cubo, la balanza y los sellos S1–S6. Todo en segundos.
import * as THREE from 'three';
import { azar, clamp, facil, mezcla, rampa, type V3 } from '../motor/curvas';
import { esfera, torno, malla } from '../motor/formas';
import { flecha, lineaMedida, punta, textoGis, Trazo } from '../motor/gis';
import { materialContorno, ponerContorno, toon, type Estudio } from '../motor/toon';
import { CUBO, NUBE } from './parque';
import { T } from './tiempos';

const BLANCO = '#F8F5EC';
const AMARILLO = '#FFE98A';
const TIBIO = '#FFC995';
const X: V3 = [1, 0, 0];
const Y: V3 = [0, 1, 0];

/** cubito de 1 m (un poco más alto que Tilo) y la gotita gigante */
export const CUBITO = { c: [-0.9, 0.58, -0.25] as V3, l: 1.12 };
export const GOTA: V3 = [-0.85, 1.5, -0.25];

const H = CUBO / 2;
const [NX, NY, NZ] = NUBE;
const FRENTE = NZ + H;

type Pieza = { tr: Trazo; dibuja: [number, number]; borra: [number, number]; op: number };

/** las 12 aristas de un cubo de lado l centrado en c */
const aristas = (c: V3, l: number): V3[][] => {
  const h = l / 2;
  const v = (sx: number, sy: number, sz: number): V3 => [c[0] + sx * h, c[1] + sy * h, c[2] + sz * h];
  return [
    [v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), v(-1, -1, 1)],
    [v(-1, -1, -1), v(1, -1, -1), v(1, 1, -1), v(-1, 1, -1), v(-1, -1, -1)],
    [v(-1, -1, 1), v(-1, -1, -1)],
    [v(1, -1, 1), v(1, -1, -1)],
    [v(1, 1, 1), v(1, 1, -1)],
    [v(-1, 1, 1), v(-1, 1, -1)],
  ];
};

/** Silueta de elefante de lado (mira a la derecha), base en (0, 0), alto 1. */
const ELEFANTE: Array<Array<[number, number]>> = [
  [
    [0.2, 0],
    [0.2, 0.33],
    [0.06, 0.4],
    [0.0, 0.6],
    [0.12, 0.8],
    [0.42, 0.9],
    [0.7, 0.92],
    [0.86, 1.0],
    [1.02, 0.94],
    [1.1, 0.78],
    [1.14, 0.52],
    [1.18, 0.3],
    [1.26, 0.2],
    [1.2, 0.14],
    [1.1, 0.24],
    [1.04, 0.46],
    [0.94, 0.5],
    [0.92, 0],
    [0.76, 0],
    [0.74, 0.3],
    [0.42, 0.3],
    [0.38, 0],
    [0.2, 0],
  ],
  // oreja
  [
    [0.74, 0.86],
    [0.66, 0.66],
    [0.72, 0.5],
    [0.86, 0.56],
    [0.9, 0.78],
  ],
  // cola
  [
    [0.02, 0.58],
    [-0.08, 0.38],
  ],
];
const elefante = (alto: number, voltea = false): V3[][] =>
  ELEFANTE.map((l) => l.map(([x, y]) => [((voltea ? 1.2 - x : x) - 0.6) * alto, y * alto, 0] as V3));

const onda = (x: number, z: number, y0: number, y1: number, fase: number): V3[] =>
  Array.from({ length: 31 }, (_, i) => [x + 0.06 * Math.sin((i / 30) * Math.PI * 3 + fase), mezcla(y0, y1, i / 30), z] as V3);

export const crearPizarron = (estudio: Estudio, scene: THREE.Scene) => {
  const raiz = new THREE.Group();
  scene.add(raiz);
  const piezas: Pieza[] = [];
  const pieza = (lineas: V3[][], dibuja: [number, number], borra: [number, number], o: { ancho?: number; color?: string; sombra?: boolean; op?: number; padre?: THREE.Object3D } = {}) => {
    const tr = new Trazo(lineas, { ancho: o.ancho ?? 0.03, color: o.color ?? BLANCO, semilla: piezas.length + 1, sombra: o.sombra });
    (o.padre ?? raiz).add(tr.grupo);
    const p: Pieza = { tr, dibuja, borra, op: o.op ?? 1 };
    piezas.push(p);
    return p;
  };
  const FIN: [number, number] = [T.descongela - 0.1, T.descongela + 0.2];

  // 1. el cubo de 1 km alrededor de la nube y S1
  const tc = T.congelemos + 1.3;
  pieza(aristas(NUBE, CUBO), [tc, tc + 2.2], FIN, { ancho: 0.05 });
  const yS1 = NY - H - 0.22;
  pieza(lineaMedida([NX - H, yS1, FRENTE], [NX + H, yS1, FRENTE], Y, 0.12), [T.kilometro - 0.5, T.kilometro], [T.n4 - 0.4, T.n4], { ancho: 0.04, color: AMARILLO });
  pieza(textoGis('1 km', [NX, yS1 - 0.42, FRENTE], 0.5, X, Y, 3), [T.kilometro, T.kilometro + 0.6], [T.n4 - 0.4, T.n4], { ancho: 0.065 });

  // 2. el cubito de 1 m (en su propio grupo: después vuela a la esquina del cubo grande)
  const cubito = new THREE.Group();
  cubito.position.set(...CUBITO.c);
  raiz.add(cubito);
  pieza(aristas([0, 0, 0], CUBITO.l), [T.n4 + 0.2, T.n4 + 1.4], [T.milMillones + 0.6, T.milMillones + 1.0], { ancho: 0.028, padre: cubito });
  const [cx, cy, cz] = CUBITO.c;
  const yS2 = cy + CUBITO.l / 2 + 0.36;
  pieza(textoGis('½ gramo', [cx + 0.35, yS2, cz + 0.3], 0.24, X, Y, 4), [T.medioGramo, T.medioGramo + 0.7], [T.n5 - 0.1, T.n5 + 0.2], { ancho: 0.03 });
  pieza(textoGis('por metro cúbico', [cx + 0.35, yS2 - 0.2, cz + 0.3], 0.085, X, Y, 5), [T.medioGramo + 0.4, T.medioGramo + 1.0], [T.n5 - 0.1, T.n5 + 0.2], { ancho: 0.016, color: AMARILLO });

  // diez gotitas brillantes dentro del cubito (malla, no gis)
  const gotaGeo = torno([
    [0, -1],
    [0.55, -0.85],
    [0.95, -0.35],
    [0.8, 0.25],
    [0.38, 0.75],
    [0, 1.25],
  ]);
  const gotaMat = toon(estudio, '#7FD3FF', { mundo: false, brillo: 0.8, umbrales: [0.2, -0.3] });
  const gotitas = Array.from({ length: 10 }, (_, i) => {
    const m = malla(gotaGeo, gotaMat, [0, 0, 0], raiz);
    m.scale.setScalar(0.045);
    ponerContorno(m, materialContorno(estudio, 2.2, false));
    const p: V3 = [cx + (azar(i, 31) - 0.5) * 0.8, cy + 0.42 - azar(i, 32) * 0.15, cz + (azar(i, 33) - 0.5) * 0.6];
    return { m, p, t0: T.gotitas + i * 0.22 };
  });

  // 3. rejilla que llena el cubo grande (mil millones de cubitos)
  const n = 6;
  const paso = CUBO / n;
  const x0 = NX - H;
  const y0 = NY - H;
  const z0 = NZ - H;
  const rejilla: V3[][] = [];
  for (let i = 1; i < n; i++) {
    rejilla.push([[x0 + i * paso, y0, FRENTE], [x0 + i * paso, y0 + CUBO, FRENTE], [x0 + i * paso, y0 + CUBO, z0]]);
    rejilla.push([[x0, y0 + i * paso, FRENTE], [x0 + CUBO, y0 + i * paso, FRENTE], [x0 + CUBO, y0 + i * paso, z0]]);
    rejilla.push([[x0, y0 + CUBO, z0 + i * paso], [x0 + CUBO, y0 + CUBO, z0 + i * paso], [x0 + CUBO, y0, z0 + i * paso]]);
  }
  pieza(rejilla, [T.milMillones + 0.4, T.sumalos + 0.6], [T.n6 - 0.3, T.n6], { ancho: 0.022, op: 0.85 });

  // S3 arriba del cubo
  const yArriba = NY + H + 0.55;
  pieza(textoGis('500 toneladas', [NX, yArriba, FRENTE], 0.42, X, Y, 6), [T.toneladas, T.toneladas + 0.9], [T.n6 - 0.3, T.n6], { ancho: 0.06 });

  // 4. elefantes de gis: una pila bajo la nube; en N9 suben y quedan dentro de la nube
  const elefantes = Array.from({ length: 9 }, (_, i) => {
    const fila = i < 5 ? 0 : 1;
    const k = fila === 0 ? i : i - 5;
    const g = new THREE.Group();
    raiz.add(g);
    const alto = 0.66;
    const abajo: V3 = [NX + (k - (fila === 0 ? 2 : 1.5)) * 0.78, fila * 0.66 + 0.04, FRENTE + 0.25];
    const fila2 = Math.floor(i / 3);
    const dentro: V3 = [NX + ((i % 3) - 1) * 0.78, NY + 0.55 - fila2 * 0.62, FRENTE + 0.05];
    const p = pieza(elefante(alto, i % 2 === 1), [T.elefantes - 0.35 + i * 0.1, T.elefantes + 0.25 + i * 0.1], FIN, { ancho: 0.045, padre: g });
    return { g, p, abajo, dentro, i };
  });
  pieza(textoGis('100 elefantes', [NX, 1.72, FRENTE + 0.25], 0.3, X, Y, 7), [T.elefantes, T.elefantes + 0.8], [T.n6 - 0.3, T.n6], { ancho: 0.05, color: AMARILLO });

  // 5. la gotita gigante, su flecha hacia abajo y S5
  const gota = malla(gotaGeo, gotaMat, [0, 0, 0], raiz);
  ponerContorno(gota, materialContorno(estudio, 3.4, false));
  const brillo = esfera(new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), 0.12, [-0.4, 0.3, 0.75], gota);
  brillo.userData.sinContorno = true;
  const [gx, gy, gz] = GOTA;
  pieza(flecha([gx + 0.55, gy + 0.3, gz + 0.3], [gx + 0.55, gy - 0.55, gz + 0.3], 0.12), [T.despacito, T.despacito + 0.8], [T.n8 - 0.3, T.n8], { ancho: 0.035, color: AMARILLO });
  pieza(textoGis('30 m por hora', [gx + 0.6, gy + 0.85, gz + 0.3], 0.22, X, Y, 8), [T.treinta, T.treinta + 0.9], [T.n8 - 0.3, T.n8], { ancho: 0.03 });
  pieza(textoGis('lo que baja una gotita', [gx + 0.6, gy + 0.66, gz + 0.3], 0.075, X, Y, 9), [T.unaHora, T.unaHora + 0.8], [T.n8 - 0.3, T.n8], { ancho: 0.014, color: AMARILLO });

  // 6. aire tibio que sube desde el pasto (N7)
  [-0.42, 0, 0.42].forEach((dx, k) => {
    const l = onda(gx + dx, gz + 0.1, 0.05, gy - 0.55, k * 1.3);
    pieza([l, punta(l, 0.1)], [T.n7 + 0.5 + k * 0.25, T.n7 + 1.5 + k * 0.25], [T.n8 - 0.3, T.n8], { ancho: 0.035, color: TIBIO });
  });

  // 7. N8: el aire del cubo rayado de gis grueso y la balanza (aire contra nube)
  const rayas: V3[][] = [];
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.42;
    const p0: V3 = [x0 + Math.max(0, a), y0 + Math.max(0, -a), FRENTE + 0.02];
    const p1: V3 = [x0 + Math.min(CUBO, CUBO + a), y0 + Math.min(CUBO, CUBO - a), FRENTE + 0.02];
    rayas.push([p0, p1]);
  }
  pieza(rayas, [T.n8 + 0.5, T.n8 + 2.0], [T.n9 - 0.2, T.n9 + 0.2], { ancho: 0.07, color: '#DCEBFF', op: 0.75, sombra: false });

  const BAL: V3 = [NX, 1.2, FRENTE + 0.35];
  pieza(
    [
      [[BAL[0], 0.03, BAL[2]], [BAL[0], BAL[1], BAL[2]]],
      [[BAL[0] - 0.22, 0.03, BAL[2]], [BAL[0] + 0.22, 0.03, BAL[2]]],
    ],
    [T.n8 + 1.0, T.n8 + 1.5],
    [T.n9 - 0.2, T.n9 + 0.2],
    { ancho: 0.04 },
  );
  const brazo = new THREE.Group();
  brazo.position.set(...BAL);
  raiz.add(brazo);
  const L = 0.95;
  pieza([[[-L, 0, 0], [L, 0, 0]]], [T.n8 + 1.3, T.n8 + 1.7], [T.n9 - 0.2, T.n9 + 0.2], { ancho: 0.04, padre: brazo });
  const platos = [-1, 1].map((s, k) => {
    const g = new THREE.Group();
    raiz.add(g);
    pieza(
      [
        [[-0.3, -0.45, 0], [0, 0, 0], [0.3, -0.45, 0]],
        [[-0.36, -0.45, 0], [0.36, -0.45, 0], [0.26, -0.56, 0], [-0.26, -0.56, 0], [-0.36, -0.45, 0]],
      ],
      [T.n8 + 1.6, T.n8 + 2.1],
      [T.n9 - 0.2, T.n9 + 0.2],
      { ancho: 0.035, padre: g },
    );
    pieza(textoGis(k === 0 ? 'aire' : 'nube', [0, -0.82, 0], 0.2, X, Y, 10 + k), [T.n8 + 1.9, T.n8 + 2.4], [T.n9 - 0.2, T.n9 + 0.2], { ancho: 0.028, color: k === 0 ? '#DCEBFF' : BLANCO, padre: g });
    return { g, s };
  });
  pieza(textoGis('×2000', [NX, yArriba + 0.05, FRENTE], 0.55, X, Y, 12), [T.dosMil, T.dosMil + 0.8], [T.n9 - 0.2, T.n9 + 0.2], { ancho: 0.07, color: AMARILLO });
  pieza(textoGis('pesa el aire del mismo cubo', [NX, NY - H - 0.3, FRENTE + 0.3], 0.15, X, Y, 13), [T.dosMil + 0.4, T.dosMil + 1.2], [T.n9 - 0.2, T.n9 + 0.2], { ancho: 0.026 });

  // N9: S4 otra vez, arriba del cubo, con los elefantes ya dentro
  pieza(textoGis('100 elefantes', [NX, yArriba, FRENTE], 0.42, X, Y, 14), [T.cienElefantes - 0.1, T.cienElefantes + 0.7], FIN, { ancho: 0.06, color: AMARILLO });

  const actualizar = (t: number) => {
    for (const p of piezas) {
      const prog = clamp((t - p.dibuja[0]) / Math.max(1e-3, p.dibuja[1] - p.dibuja[0]));
      const op = 1 - rampa(t, p.borra[0], p.borra[1]);
      p.tr.progreso(op > 0 ? prog : 0);
      p.tr.opacidad(op * p.op);
    }
    // el cubito se encoge y vuela a la esquina de enfrente del cubo grande
    const u = facil(clamp((t - T.n5 - 0.1) / (T.milMillones + 0.4 - T.n5 - 0.1)), 'suave');
    const esq: V3 = [x0 + paso / 2, y0 + paso / 2, FRENTE - paso / 2];
    cubito.position.set(mezcla(cx, esq[0], u), mezcla(cy, esq[1], u), mezcla(cz, esq[2], u));
    cubito.scale.setScalar(mezcla(1, paso / CUBITO.l, u));

    // gotitas: aparecen una por una y bajan despacio dentro del cubito
    gotitas.forEach(({ m, p, t0 }) => {
      const a = facil(clamp((t - t0) / 0.3), 'rebote') * (1 - rampa(t, T.n5 - 0.2, T.n5 + 0.1));
      m.visible = a > 0.01;
      m.scale.setScalar(0.045 * Math.max(0.01, a));
      m.position.set(p[0], p[1] - 0.04 * Math.max(0, t - t0), p[2]);
    });

    // la gotita gigante: entra en N6, baja despacito y en N7 el aire la sube un poco
    const entra = facil(clamp((t - T.n6 - 0.2) / 0.6), 'rebote') * (1 - rampa(t, T.n8 - 0.4, T.n8));
    gota.visible = entra > 0.01;
    gota.scale.setScalar(0.3 * Math.max(0.01, entra));
    const baja = -0.12 * rampa(t, T.n6, T.n7 + 0.4);
    const sube = 0.3 * facil(clamp((t - T.n7 - 1.0) / 2.2), 'sale');
    gota.position.set(gx, gy + baja + sube + 0.012 * Math.sin(t * 2.2), gz);

    // balanza: se va hasta abajo del lado del aire
    const inc = 0.32 * facil(clamp((t - T.n8 - 2.3) / 0.9), 'rebote');
    brazo.rotation.z = inc;
    platos.forEach(({ g, s }) => g.position.set(BAL[0] + s * L * Math.cos(inc), BAL[1] + s * L * Math.sin(inc), BAL[2]));

    // elefantes: en N9 suben de la pila a dentro de la nube
    const ve = 1 - rampa(t, T.n6 - 0.3, T.n6) * (1 - rampa(t, T.n9, T.n9 + 0.3));
    elefantes.forEach(({ g, p, abajo, dentro, i }) => {
      p.tr.opacidad(ve * (1 - rampa(t, FIN[0], FIN[1])));
      const k = facil(clamp((t - T.n9 - 0.3 - i * 0.12) / 0.9), 'suave');
      g.position.set(mezcla(abajo[0], dentro[0], k), mezcla(abajo[1], dentro[1], k), mezcla(abajo[2], dentro[2], k));
      g.scale.setScalar(mezcla(1, 0.72, k));
    });
  };
  return { actualizar };
};
