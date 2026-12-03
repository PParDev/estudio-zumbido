// El pizarrón de luz-apagada: trazos de gis dentro del cuarto congelado. Todo en segundos del video.
// Vista de frente: derecha = +x. Vista de la pared derecha (19–26.5 s): derecha = +z.
import * as THREE from 'three';
import { clamp, facil, rampa, type V3 } from '../motor/curvas';
import { textoGis, Trazo } from '../motor/gis';
import { cajaRedonda } from '../motor/formas';
import { materialContorno, ponerContorno, toon, type Estudio } from '../motor/toon';
import { CUARTO } from './cuarto';
import { ESPEJOS, GOLPES, REJILLA, RUTA, ZIGZAG } from './luz';
import { S } from './tiempos';

const BLANCO = '#F8F5EC';
const AMARILLO = '#FFE98A';
const X: V3 = [1, 0, 0];
const Y: V3 = [0, 1, 0];
const Z: V3 = [0, 0, 1];

type Pieza = { tr: Trazo; dibuja: [number, number]; borra: [number, number]; op: number };

/** Rayitas alrededor de un golpe. */
const chispa = (p: V3, e1: V3, e2: V3, r = 0.1): V3[][] =>
  Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    const q = (k: number): V3 => [0, 1, 2].map((e) => p[e] + k * (Math.cos(a) * e1[e] + Math.sin(a) * e2[e])) as V3;
    return [q(r), q(r * 1.65)];
  });

const circulo = (p: V3, r: number, e1: V3, e2: V3): V3[] =>
  Array.from({ length: 49 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2 + 1.2;
    return [0, 1, 2].map((e) => p[e] + r * (Math.cos(a) * e1[e] + Math.sin(a) * e2[e])) as V3;
  });

export const CRONO: V3 = [0, 1.74, 0.35];

export const crearPizarron = (estudio: Estudio, scene: THREE.Scene) => {
  const raiz = new THREE.Group();
  scene.add(raiz);
  const piezas: Pieza[] = [];
  const pieza = (lineas: V3[][], dibuja: [number, number], borra: [number, number], o: { ancho?: number; color?: string; sombra?: boolean; op?: number; padre?: THREE.Object3D } = {}) => {
    const tr = new Trazo(lineas, { ancho: o.ancho ?? 0.018, color: o.color ?? BLANCO, semilla: piezas.length + 1, sombra: o.sombra });
    (o.padre ?? raiz).add(tr.grupo);
    const p: Pieza = { tr, dibuja, borra, op: o.op ?? 1 };
    piezas.push(p);
    return p;
  };

  // 1. ruta de la bolita por el cuarto
  for (let i = 0; i < RUTA.length - 1; i++) {
    pieza([[RUTA[i].p, RUTA[i + 1].p]], [RUTA[i].t, RUTA[i + 1].t], [18.4, 18.8], { ancho: 0.024, color: AMARILLO });
    if (RUTA[i].pega) pieza(chispa(RUTA[i].p, X, Y, 0.11), [RUTA[i].t, RUTA[i].t + 0.12], [RUTA[i].t + 0.7, RUTA[i].t + 1.0], { ancho: 0.018 });
  }

  // 2. golpes en la pared y círculo del puntito tibio
  GOLPES.forEach(({ t, p }) => {
    pieza(chispa([p[0], p[1], p[2]], Z, Y, 0.12), [t, t + 0.12], [t + 0.5, t + 0.75], { ancho: 0.014 });
  });
  const g3 = GOLPES[2].p;
  pieza([circulo([CUARTO.x - 0.02, g3[1], g3[2]], 0.17, Z, Y)], [21.45, 21.9], [22.9, 23.2], { ancho: 0.016 });

  // 3. S1: 85 % rebota una pared blanca
  const xp = CUARTO.x - 0.04;
  pieza(textoGis('85 %', [xp, 2.35, REJILLA.z], 0.22, Z, Y, 4), [S.s1, S.s1 + 0.4], [26.4, 26.8], { ancho: 0.028 });
  pieza(textoGis('rebota una pared blanca', [xp, 2.155, REJILLA.z], 0.068, Z, Y, 5), [S.s1 + 0.1, S.s1 + 0.5], [26.4, 26.8], { ancho: 0.013 });

  // 4. espejos: dos hojas paradas frente a frente, con marco de gis y destellos
  const espejos = [-1, 1].map((s) => {
    const g = new THREE.Group();
    g.position.set(s * (ESPEJOS.x + 0.03), 0, ESPEJOS.z);
    g.rotation.y = s * ESPEJOS.gira;
    raiz.add(g);
    const h = ESPEJOS.alto;
    const f = ESPEJOS.fondo;
    cajaRedonda(toon(estudio, '#D9F1FA', { mundo: false, plano: true }), [0.03, h, f], 0.01, [0, h / 2, 0], g);
    ponerContorno(g, materialContorno(estudio, 3.4, false));
    const xi = -s * 0.026;
    const m = 0.035;
    pieza([[[xi, m, -f / 2 + m], [xi, h - m, -f / 2 + m], [xi, h - m, f / 2 - m], [xi, m, f / 2 - m], [xi, m, -f / 2 + m]]], [27.75, 28.3], [33.1, 33.3], { ancho: 0.02, padre: g });
    pieza(
      [
        [[xi, 1.5, -0.1], [xi, 1.72, 0.08]],
        [[xi, 1.38, -0.1], [xi, 1.6, 0.08]],
        [[xi, 0.7, -0.08], [xi, 0.92, 0.1]],
      ],
      [28.1, 28.5],
      [33.1, 33.3],
      { ancho: 0.016, padre: g },
    );
    pieza(chispa([s * (ESPEJOS.x + 0.02), 2.1, ESPEJOS.z + 0.18], X, Y, 0.05), [27.95, 28.15], [28.5, 28.8], { ancho: 0.014 });
    return g;
  });
  for (let i = 0; i < ZIGZAG.length - 1; i++) {
    const op = Math.max(0.1, 1 - i / 13);
    pieza([[ZIGZAG[i].p, ZIGZAG[i + 1].p]], [ZIGZAG[i].t, ZIGZAG[i + 1].t], [33.0, 33.3], { ancho: 0.026 - i * 0.001, color: '#FFE45C', op, sombra: i < 7 });
  }
  pieza(textoGis('200 rebotes', [0, 2.56, ESPEJOS.z], 0.16, X, Y, 7), [S.s2, S.s2 + 0.8], [33.0, 33.3], { ancho: 0.023 });
  pieza(textoGis('2 de cada 1000', [0, 2.3, ESPEJOS.z], 0.115, X, Y, 8), [S.s2b, S.s2b + 0.8], [33.0, 33.3], { ancho: 0.018, color: AMARILLO });

  // 5. cronómetro que apenas se mueve y S3
  const [cx, cy, cz] = CRONO;
  const R = 0.25;
  const en = (a: number, r: number): V3 => [cx + r * Math.sin(a), cy + r * Math.cos(a), cz];
  pieza(
    [
      circulo(CRONO, R, X, Y),
      [[cx - 0.045, cy + R + 0.07, cz], [cx + 0.045, cy + R + 0.07, cz]],
      [[cx, cy + R, cz], [cx, cy + R + 0.07, cz]],
      [en(0.7, R), en(0.7, R + 0.06)],
      ...Array.from({ length: 12 }, (_, i) => [en((i / 12) * Math.PI * 2, R * (i % 3 === 0 ? 0.76 : 0.84)), en((i / 12) * Math.PI * 2, R * 0.92)] as V3[]),
    ],
    [33.85, 34.8],
    [36.9, 37.2],
    { ancho: 0.018 },
  );
  const mano = pieza([[[0, -0.04, 0], [0, R * 0.7, 0]]], [34.7, 34.95], [36.9, 37.2], { ancho: 0.024, color: AMARILLO });
  mano.tr.grupo.position.set(cx, cy, cz + 0.01);
  pieza(textoGis('0.000004 s', [0, 2.28, cz], 0.17, X, Y, 9), [S.s3, S.s3 + 0.9], [36.9, 37.2], { ancho: 0.023 });

  // 6. S4: +20 000 veces en un parpadeo
  pieza(textoGis('+20 000', [0, 1.73, 0.3], 0.17, X, Y, 10), [S.s4, S.s4 + 0.6], [41.0, 41.3], { ancho: 0.022 });
  pieza(textoGis('veces en un parpadeo', [0, 1.52, 0.3], 0.06, X, Y, 11), [S.s4 + 0.2, S.s4 + 0.65], [41.0, 41.3], { ancho: 0.014 });

  // 7. la pared tibia: ondas de calor y S5
  const zo = CUARTO.z0 + 0.06;
  [0.25, 0.37, 0.49].forEach((x, k) => {
    const onda: V3[] = Array.from({ length: 41 }, (_, i) => [x + 0.024 * Math.sin((i / 40) * Math.PI * 4), 1.36 + (i / 40) * 0.42, zo] as V3);
    pieza([onda, [[onda[40][0] - 0.035, 1.75, zo], [onda[40][0], 1.82, zo], [onda[40][0] + 0.035, 1.75, zo]]], [44.2 + k * 0.15, 44.8 + k * 0.15], [47.2, 47.5], { ancho: 0.02, color: '#FFE3C2' });
  });
  pieza(textoGis('CALOR', [-0.23, 2.0, -0.5], 0.29, X, Y, 12), [S.s5, S.s5 + 0.6], [47.2, 47.5], { ancho: 0.034 });

  const tibia: THREE.Mesh[] = [
    [1, '#FFC79A', 0.55],
    [0.68, '#FFAA6E', 0.6],
    [0.36, '#FF9350', 0.65],
  ].map(([r, c, o], i) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r as number, 64), new THREE.MeshBasicMaterial({ color: c as string, transparent: true, opacity: o as number, depthWrite: false }));
    m.position.set(-0.22, 0.85, CUARTO.z0 + 0.004 + i * 0.003);
    m.renderOrder = 1;
    raiz.add(m);
    return m;
  });

  const actualizar = (t: number) => {
    for (const p of piezas) {
      const prog = clamp((t - p.dibuja[0]) / Math.max(1e-3, p.dibuja[1] - p.dibuja[0]));
      const op = 1 - rampa(t, p.borra[0], p.borra[1]);
      p.tr.progreso(op > 0 ? prog : 0);
      p.tr.opacidad(op * p.op);
    }
    mano.tr.grupo.rotation.z = -0.03 - 0.05 * rampa(t, 34.9, 36.8);
    const sube = facil(clamp((t - 27.55) / 0.45), 'rebote') * (1 - rampa(t, 33.1, 33.45));
    espejos.forEach((g) => {
      g.visible = sube > 0.01;
      g.scale.set(1, Math.max(0.01, sube), 1);
    });
    const calor = facil(clamp((t - 43.6) / 2.2), 'sale') * (1 - rampa(t, 47.1, 47.5));
    tibia.forEach((m, i) => {
      const late = 1 + 0.025 * Math.sin(t * 3 + i);
      m.visible = calor > 0.01;
      m.scale.setScalar(Math.max(0.01, calor * 0.8 * late));
    });
  };
  return { actualizar };
};
