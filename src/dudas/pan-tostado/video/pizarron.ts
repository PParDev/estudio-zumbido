// El pizarrón de pan-tostado (guion, "Efectos" 1–5): trazos de gis dentro de la cocina congelada. Cada pieza dice
// cuándo se dibuja (avanza, no aparece de golpe) y cuándo se borra. Los diagramas de la caída se dibujan en el plano
// del pan (x = XP) y se leen desde un lado; la lluvia de panes, en un plano al fondo que se lee de frente.
import * as THREE from 'three';
import { azar, clamp, rampa, type V3 } from '../motor/curvas';
import { arcoGiro, lineaMedida, textoGis, Trazo } from '../motor/gis';
import { MESA } from './cocina';
import { DURA_CAIDA, poseCaida, tauConGiro, type Caida } from './pan';
import { S } from './tiempos';

/** x del plano de los diagramas (el del pan de la duda). */
export const XP = -0.3;
/** El canto sobre el que gira el pan de la duda (borde del plato sobre la orilla de la mesa). */
export const CAIDA1: Caida = { canto: [XP, MESA.alto + 0.015, 0.42] };
const CAIDA3: Caida = { canto: [XP, 3.0, 0.4], vuelta: Math.PI * 2 };
const Z_MEDIDA = -0.55;
/** plano de la lluvia de panes */
const ZL = -0.9;
const DER: V3 = [0, 0, 1];
const ARR: V3 = [0, 1, 0];

const BLANCO = '#F8F5EC';
const AMARILLO = '#FFE98A';

/** Pan de gis en coordenadas locales: largo en e1, grueso en e2 (mantequilla hacia +e2). */
const panGis = (e1: V3, e2: V3, escala = 1): { contorno: V3[][]; mantequilla: V3[][] } => {
  const a = 0.056 * escala;
  const b = 0.015 * escala;
  const p = (l: number, t: number): V3 => [e1[0] * l + e2[0] * t, e1[1] * l + e2[1] * t, e1[2] * l + e2[2] * t];
  return {
    contorno: [[p(-a, -b), p(a, -b), p(a, b), p(-a, b), p(-a, -b)]],
    mantequilla: [[p(-a + 0.01 * escala, b - 0.008 * escala), p(a - 0.01 * escala, b - 0.008 * escala)]],
  };
};

type Pieza = {
  trazos: Trazo[];
  dibuja: [number, number];
  borra: [number, number];
  /** animación del grupo (posición y giro) */
  mueve?: (t: number, g: THREE.Group[]) => void;
  /** dibuja y borra van en segundos del video, no de la historia */
  enVideo?: boolean;
};

export const crearPizarron = (scene: THREE.Scene) => {
  const raiz = new THREE.Group();
  scene.add(raiz);
  const piezas: Pieza[] = [];
  const pieza = (lineas: V3[][], dibuja: [number, number], borra: [number, number], o: { ancho?: number; color?: string; semilla?: number; sombra?: boolean } = {}) => {
    const tr = new Trazo(lineas, { ancho: o.ancho ?? 0.014, color: o.color ?? BLANCO, semilla: o.semilla ?? piezas.length + 1, sombra: o.sombra });
    raiz.add(tr.grupo);
    const p: Pieza = { trazos: [tr], dibuja, borra };
    piezas.push(p);
    return p;
  };
  /** Pan de gis (contorno blanco y su cara de mantequilla amarilla) que se puede mover. */
  const panPieza = (e1: V3, e2: V3, escala: number, dibuja: [number, number], borra: [number, number], semilla: number) => {
    const g = panGis(e1, e2, escala);
    const a = new Trazo(g.contorno, { ancho: 0.009 * escala + 0.002, color: BLANCO, semilla });
    const b = new Trazo(g.mantequilla, { ancho: 0.013 * escala + 0.002, color: AMARILLO, semilla: semilla + 50, sombra: false });
    raiz.add(a.grupo, b.grupo);
    const p: Pieza = { trazos: [a, b], dibuja, borra };
    piezas.push(p);
    return p;
  };
  const enPose = (p: Pieza, pos: V3, giroX: number) => {
    for (const tr of p.trazos) {
      tr.grupo.position.set(...pos);
      tr.grupo.rotation.set(giroX, 0, 0);
    }
  };

  // 1. flecha curva de giro con eje en el canto, y el pan fantasma que gira unos grados
  const [cx, cy, cz] = CAIDA1.canto;
  pieza(arcoGiro([cx, cy + 0.01, cz], 0.12, 1.75, -0.45, DER, ARR, 0.035), [11.0, 12.8], [17.2, 17.6], { ancho: 0.011 });
  const fantasma = panPieza(DER, ARR, 1, [14.4, 14.7], [17.2, 17.6], 31);
  fantasma.mueve = (t) => {
    const tau = 0.25 + 0.05 * rampa(t, 14.7, 16.0);
    const pc = poseCaida(CAIDA1, tau);
    enPose(fantasma, pc.pos, pc.giro);
  };

  // 1b. el mito: la mantequilla "jala" hacia abajo (flecha amarilla) y se tacha (segundos del video, N11)
  const flechaPeso = pieza([[[XP, 1.03, cz - 0.02], [XP, 0.86, cz - 0.02]], [[XP, 0.9, cz - 0.055], [XP, 0.86, cz - 0.02], [XP, 0.9, cz + 0.015]]], [16.3, 16.8], [19.2, 19.6], { ancho: 0.014, color: AMARILLO });
  flechaPeso.enVideo = true;
  const tache = pieza([[[XP - 0.02, 1.02, cz - 0.1], [XP - 0.02, 0.87, cz + 0.06]], [[XP - 0.02, 1.02, cz + 0.06], [XP - 0.02, 0.87, cz - 0.1]]], [17.38, 17.75], [19.2, 19.6], { ancho: 0.018 });
  tache.enVideo = true;

  // 2. línea de medida del piso a la cubierta (con su línea de extensión) y S1
  pieza([[[XP, MESA.alto, MESA.z0 - 0.02], [XP, MESA.alto, Z_MEDIDA - 0.08]], ...lineaMedida([XP, 0.005, Z_MEDIDA], [XP, MESA.alto, Z_MEDIDA], DER, 0.05)], [17.8, 18.7], [24.2, 24.6]);
  pieza(textoGis('75 cm', [XP, 0.4, 0.0], 0.12, DER, ARR, 4), [S.s1, S.s1 + 0.7], [24.2, 24.6], { ancho: 0.013 });

  // 3. un pan fantasma cae rapidísimo de la orilla al piso y se borra
  const rapido = panPieza(DER, ARR, 1, [21.7, 21.75], [22.5, 22.8], 41);
  rapido.mueve = (t) => {
    const pc = poseCaida(CAIDA1, clamp(t - 21.75, 0, DURA_CAIDA(CAIDA1.canto[1])));
    enPose(rapido, pc.pos, pc.giro);
  };

  // 4. cinco panes fantasma (0° a 180°) y el arco de media vuelta: S2
  [0, 45, 90, 135, 180].forEach((g, i) => {
    const p = panPieza(DER, ARR, 1, [24.7 + i * 0.3, 24.95 + i * 0.3], [32.9, 33.4], 60 + i);
    const pc = poseCaida(CAIDA1, tauConGiro(CAIDA1, (g * Math.PI) / 180 - 1e-4));
    if (g === 0) pc.pos = poseCaida(CAIDA1, 0).pos;
    enPose(p, pc.pos, (g * Math.PI) / 180);
  });
  pieza(arcoGiro([XP, 0.44, 0.7], 0.15, 1.4, -1.4, DER, ARR, 0.045), [S.s2, S.s2 + 0.6], [32.9, 33.4], { ancho: 0.013 });
  pieza(textoGis('½ vuelta', [XP, 1.0, 0.6], 0.13, DER, ARR, 7), [S.s2, S.s2 + 0.8], [32.9, 33.4], { ancho: 0.016 });
  pieza(textoGis('180°', [XP, 0.87, 0.6], 0.065, DER, ARR, 8), [S.s2 + 0.8, S.s2 + 1.2], [32.9, 33.4], { ancho: 0.01 });

  // 5. la medida se estira a 3 m, mesa fantasma altísima, vuelta completa: S3
  pieza([[[XP, 3.0, MESA.z0 - 0.02], [XP, 3.0, Z_MEDIDA - 0.08]], ...lineaMedida([XP, 0.005, Z_MEDIDA], [XP, 3.0, Z_MEDIDA], DER, 0.07)], [33.4, 34.4], [38.4, 38.9], { ancho: 0.018 });
  const top = MESA.z0;
  const bot = MESA.z1;
  pieza(
    [
      [[XP, 2.96, top], [XP, 3.0, top], [XP, 3.0, bot], [XP, 2.96, bot], [XP, 2.96, top]],
      [[XP, 2.96, top + 0.06], [XP, 0.0, top + 0.06]],
      [[XP, 2.96, bot - 0.06], [XP, 0.0, bot - 0.06]],
    ],
    [34.0, 35.0],
    [38.4, 38.9],
    { ancho: 0.018 },
  );
  [0, 90, 180, 270, 360].forEach((g, i) => {
    const p = panPieza(DER, ARR, 1.6, [34.9 + i * 0.22, 35.1 + i * 0.22], [38.4, 38.9], 80 + i);
    const pc = g === 0 ? poseCaida(CAIDA3, 0) : g === 360 ? poseCaida(CAIDA3, 9) : poseCaida(CAIDA3, tauConGiro(CAIDA3, (g * Math.PI) / 180));
    enPose(p, pc.pos, (g * Math.PI) / 180);
  });
  pieza(arcoGiro([XP, 2.2, 1.08], 0.17, 1.4, 1.4 - Math.PI * 1.85, DER, ARR, 0.06), [35.2, 36.0], [38.4, 38.9], { ancho: 0.02 });
  pieza(textoGis('3 m', [XP, 3.3, 0.05], 0.32, DER, ARR, 11), [S.s3, S.s3 + 0.6], [38.4, 38.9], { ancho: 0.03 });

  // 6. lluvia de panes de gis en cuadrícula (10 × 5): 31 de 50 quedan con la mantequilla abajo y llevan palomita: S4
  const orden = Array.from({ length: 50 }, (_, i) => i).sort((a, b) => azar(a, 5) - azar(b, 5));
  const abajo = new Set(orden.slice(0, 31));
  const X0 = 0.16;
  const DX = 0.19;
  const Y0 = 1.06;
  const DY = 0.18;
  let marca = 0;
  for (let i = 0; i < 50; i++) {
    const col = i % 10;
    const fila = Math.floor(i / 10);
    const pos: V3 = [X0 + col * DX, Y0 + (4 - fila) * DY, ZL];
    const t0 = 38.7 + (fila * 10 + ((col * 7) % 10)) * 0.088;
    const p = panPieza([1, 0, 0], [0, 1, 0], 1.25, [t0, t0 + 0.06], [49.3, 49.8], 200 + i);
    const final = abajo.has(i) ? Math.PI : 0;
    p.mueve = (t) => {
      const u = clamp((t - t0) / 0.35);
      for (const tr of p.trazos) {
        tr.grupo.position.set(pos[0], pos[1] + 0.55 * (1 - u * u), pos[2]);
        tr.grupo.rotation.set(0, 0, final + (1 - u) * Math.PI * 2 * (i % 2 === 0 ? 1 : -1));
      }
    };
    if (abajo.has(i)) {
      const tm = 43.3 + marca * 0.038;
      pieza(textoGis('✓', [pos[0] + 0.074, pos[1] - 0.005, ZL], 0.06, [1, 0, 0], ARR, i), [tm, tm + 0.08], [49.3, 49.8], { ancho: 0.01 });
      marca++;
    }
  }
  pieza(textoGis('62 %', [1.0, 2.3, ZL], 0.24, [1, 0, 0], ARR, 13), [S.s4, S.s4 + 0.6], [49.3, 49.8], { ancho: 0.026 });
  pieza(textoGis('cayeron con la mantequilla abajo', [1.0, 2.07, ZL], 0.06, [1, 0, 0], ARR, 14), [S.s4 + 0.6, S.s4 + 1.6], [49.3, 49.8], { ancho: 0.009 });

  const actualizar = (historia: number, video: number) => {
    for (const p of piezas) {
      const t = p.enVideo ? video : historia;
      const prog = clamp((t - p.dibuja[0]) / Math.max(1e-3, p.dibuja[1] - p.dibuja[0]));
      const op = 1 - rampa(t, p.borra[0], p.borra[1]);
      if (p.mueve) p.mueve(t, p.trazos.map((x) => x.grupo));
      for (const tr of p.trazos) {
        tr.progreso(op > 0 ? prog : 0);
        tr.opacidad(op);
      }
    }
  };
  return { raiz, actualizar };
};
