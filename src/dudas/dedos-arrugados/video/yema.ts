// La yema del dedo como terreno. La mano de Tilo (palma arriba, sale de la espuma) lleva el dedo de en medio hecho
// con el terreno: un elipsoide cuya tapa de arriba tiene las crestas de la huella (lazos alrededor de un remolino),
// los poros en fila sobre cada cresta y los pliegues de la arruga (surcos de campo arado). El terreno se arma a escala
// "de Tilo chiquito" (1 = 1 m para él) dentro de un grupo con escala 1/K pegado a la mano: la cámara pasa de la tina
// a la yema sin corte. También: el pliegue que se levanta (N7) y el corte transversal (N9).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { azar, clamp, type V3 } from '../../_base/motor/curvas';
import { capsula, cajaRedonda, cilindro, elipsoide, esfera, malla } from '../../_base/motor/formas';
import { materialContorno, ponerContorno, toon, type Estudio } from '../../_base/motor/toon';
import { COLOR } from '../../_base/tilo/medidas';
import { arrugasPunta, COLOR_ARRUGA, matEspuma } from './tilo-tina';

/** escala del viaje: 1 m de Tilo chiquito = 1/K m del baño */
export const K = 240;
/** semiejes del dedo-terreno (escala chiquita): a lo largo del dedo, alto, de lado */
export const RX = 7.7;
export const RY = 3.0;
export const RZ = 4.08;
/** centro del remolino de la huella */
const HC: [number, number] = [2.2, 0.1];
const PASO_CRESTA = 0.42;

const suave = (a: number, b: number, x: number) => {
  const u = clamp((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

export const rhoYema = (x: number, z: number) => Math.hypot(x / RX, z / RZ);
const baseYema = (x: number, z: number) => RY * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2 - (z / RZ) ** 2)) - RY;
const distHuella = (x: number, z: number) => {
  const dx = x - HC[0];
  const dz = z - HC[1];
  return Math.hypot(dx * 0.85, dz * 1.05) + 0.18 * Math.sin(2 * Math.atan2(dz, dx));
};
const cresta = (x: number, z: number) => 0.5 + 0.5 * Math.cos((2 * Math.PI * distHuella(x, z)) / PASO_CRESTA);
/** fondo de los pliegues (1 en el fondo de un surco) */
export const surco = (x: number, z: number) => {
  const g = Math.cos((2 * Math.PI * (x + 0.35 * Math.sin(z * 0.8 + x * 0.2))) / 1.7);
  return ((1 - g) / 2) ** 5;
};
const detalle = (x: number, z: number) => {
  const w = 1 - suave(0.72, 0.96, rhoYema(x, z));
  const c = cresta(x, z);
  const s = surco(x, z);
  return w * (0.12 * c * c * (1 - s) - 0.3 * s + 0.04 * (1 - s));
};
/** altura del suelo de la yema en (x, z) (escala chiquita; 0 ≈ la cima) */
export const alturaYema = (x: number, z: number) => baseYema(x, z) + detalle(x, z);
/** suelo para pisar: sin las crestas finas (para que Tilo no tiemble al caminar) */
export const pisoYema = (x: number, z: number) => {
  const w = 1 - suave(0.72, 0.96, rhoYema(x, z));
  const s = surco(x, z);
  return baseYema(x, z) + w * (0.05 - 0.3 * s + 0.04 * (1 - s));
};
export const normalYema =(x: number, z: number): V3 => {
  const e = 0.02;
  const nx = -(alturaYema(x + e, z) - alturaYema(x - e, z)) / (2 * e);
  const nz = -(alturaYema(x, z + e) - alturaYema(x, z - e)) / (2 * e);
  const l = Math.hypot(nx, 1, nz);
  return [nx / l, 1 / l, nz / l];
};

const geometriaTerreno = (NR = 210, NT = 440) => {
  const pos = new Float32Array((NR + 1) * NT * 3);
  for (let i = 0; i <= NR; i++) {
    const rho = i / NR;
    for (let j = 0; j < NT; j++) {
      const a = (j / NT) * Math.PI * 2;
      const x = RX * rho * Math.cos(a);
      const z = RZ * rho * Math.sin(a);
      const k = (i * NT + j) * 3;
      pos[k] = x;
      pos[k + 1] = alturaYema(x, z);
      pos[k + 2] = z;
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < NR; i++) {
    for (let j = 0; j < NT; j++) {
      const a = i * NT + j;
      const b = i * NT + ((j + 1) % NT);
      const c = (i + 1) * NT + j;
      const d = (i + 1) * NT + ((j + 1) % NT);
      idx.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
};

/** Poros: discos oscuros en fila sobre las crestas. */
const geometriaPoros = () => {
  const partes: THREE.BufferGeometry[] = [];
  const disco = new THREE.CircleGeometry(0.05, 10);
  disco.rotateX(-Math.PI / 2);
  for (let k = 1; k < 24; k++) {
    const meta = k * PASO_CRESTA;
    const n = Math.floor((2 * Math.PI * meta) / 0.55);
    for (let j = 0; j < n; j++) {
      const f = (j / n) * Math.PI * 2 + azar(k, 9) * 2;
      let s = meta;
      for (let it = 0; it < 4; it++) {
        const x = HC[0] + (s / 0.85) * Math.cos(f);
        const z = HC[1] + (s / 1.05) * Math.sin(f);
        s *= meta / Math.max(0.05, distHuella(x, z));
      }
      const x = HC[0] + (s / 0.85) * Math.cos(f);
      const z = HC[1] + (s / 1.05) * Math.sin(f);
      if (rhoYema(x, z) > 0.74 || surco(x, z) > 0.15 || azar(k * 100 + j, 4) < 0.15) continue;
      const g = disco.clone();
      const nrm = new THREE.Vector3(...normalYema(x, z));
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), nrm));
      g.scale(1, 1, 1);
      g.translate(x + nrm.x * 0.012, alturaYema(x, z) + nrm.y * 0.012, z + nrm.z * 0.012);
      partes.push(g);
    }
  }
  return mergeGeometries(partes);
};

export type Mano = ReturnType<typeof crearMano>;

/**
 * Mano izquierda de Tilo, palma arriba, con los dedos hacia +x (origen en la muñeca). El dedo de en medio es el
 * terreno: `yema` es el grupo a escala chiquita (origen en la cima de la yema).
 */
export const crearMano = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const piel = toon(estudio, COLOR.piel, { brillo: 0.12 });
  const arruga = toon(estudio, COLOR_ARRUGA, { plano: true });
  const contorno = materialContorno(estudio, 3.4, true);
  // palma y puño de espuma
  elipsoide(piel, [0.045, 0.02, 0.044], [0, 0, 0], grupo);
  const espuma = matEspuma(estudio, true);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    esfera(espuma, 0.02 + azar(i, 2) * 0.008, [-0.04, Math.cos(a) * 0.028, Math.sin(a) * 0.04], grupo);
  }
  // dedos de los lados (abiertos) y pulgar, con arrugas en la punta
  const lados: Array<[number, number, number]> = [
    [0.025, 0.028, -0.5],
    [-0.025, 0.028, 0.5],
  ];
  for (const [dz, largo, giro] of lados) {
    const d = new THREE.Group();
    d.position.set(0.03, 0.002, dz);
    d.rotation.set(0, giro, -0.85);
    grupo.add(d);
    const c = capsula(piel, 0.017, largo, [largo / 2 + 0.008, 0, 0], d);
    c.rotation.z = -Math.PI / 2;
    c.scale.set(0.72, 1, 1);
    const a = new THREE.Group();
    a.position.set(largo + 0.025, 0, 0);
    a.rotation.z = Math.PI / 2;
    d.add(a);
    arrugasPunta(arruga, 0.0125, a, 3, 50 + dz * 100);
  }
  const pul = new THREE.Group();
  pul.position.set(0.0, 0.004, -0.045);
  pul.rotation.set(0, 1.1, -0.7);
  grupo.add(pul);
  capsula(piel, 0.016, 0.02, [0.018, 0, 0], pul).rotation.z = -Math.PI / 2;
  ponerContorno(grupo, contorno);

  // el dedo de en medio: el terreno, a escala chiquita
  const yema = new THREE.Group();
  yema.position.set(0.032 + RX / K, RY / K, 0);
  yema.scale.setScalar(1 / K);
  grupo.add(yema);
  const suelo = toon(estudio, COLOR.piel, { brillo: 0.35, umbrales: [0.6, 0.05] });
  const terreno = malla(geometriaTerreno(), suelo, [0, 0, 0], yema);
  const panza = elipsoide(piel, [RX, RY, RZ], [0, -RY, 0], yema);
  panza.scale.set(RX * 0.999, RY * 0.999, RZ * 0.999);
  const poros = malla(geometriaPoros(), toon(estudio, '#8C4F45', { plano: true }), [0, 0, 0], yema);
  poros.userData.sinContorno = true;
  terreno.userData.sinContorno = true;
  const cont = new THREE.Mesh(terreno.geometry, contorno);
  cont.userData.esContorno = true;
  terreno.add(cont);
  ponerContorno(panza, contorno);
  return { grupo, yema, terreno };
};

/** Un poro grande (para asomarse), con agua que brilla adentro. Origen en el suelo; se orienta con la normal. */
export const crearPoro = (estudio: Estudio, r: number) => {
  const g = new THREE.Group();
  const borde = malla(new THREE.TorusGeometry(r, r * 0.22, 10, 32), toon(estudio, COLOR.piel, { brillo: 0.3 }), [0, 0, 0], g);
  borde.rotation.x = Math.PI / 2;
  const fondo = malla(new THREE.CircleGeometry(r, 32), toon(estudio, '#3C2230', { plano: true }), [0, 0.004, 0], g);
  fondo.rotation.x = -Math.PI / 2;
  const agua = malla(new THREE.CircleGeometry(r * 0.55, 24), toon(estudio, '#7FE0FF', { plano: true, mundo: false }), [r * 0.12, 0.01, r * 0.1], g);
  agua.rotation.x = -Math.PI / 2;
  ponerContorno(g, materialContorno(estudio, 3, true));
  borde.userData.sinContorno = false;
  fondo.userData.sinContorno = true;
  return { grupo: g, agua };
};

/** Pliegue que se levanta del suelo (lomo alargado); escala y de 0 a 1. Origen en el suelo. */
export const crearLomo = (estudio: Estudio) => {
  const g = new THREE.Group();
  elipsoide(toon(estudio, COLOR.piel, { brillo: 0.35 }), [1.4, 0.45, 0.45], [0, 0, 0], g);
  ponerContorno(g, materialContorno(estudio, 3.4, true));
  return g;
};

// ---------------------------------------------------------------- corte transversal

export const REB = { ancho: 3.4, fondo: 1.1, piel: 0.3, carne: 1.0, venitas: [-1.2, -0.4, 0.4, 1.2], lambda: 3.4 / 3 };

/** Capa de piel que se dobla: cinta gruesa cuyo eje sigue `ycentro(x)`. Caras planas, sin contorno. */
class CapaPiel {
  readonly geo = new THREE.BufferGeometry();
  private readonly n: number;
  constructor(n = 120) {
    this.n = n;
    // 4 caras (arriba, abajo, frente, atrás) × n+1 columnas × 2 vértices
    const pos = new Float32Array(4 * (n + 1) * 2 * 3);
    this.geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const idx: number[] = [];
    for (let c = 0; c < 4; c++) {
      for (let i = 0; i < n; i++) {
        const a = (c * (n + 1) + i) * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    this.geo.setIndex(idx);
  }
  actualizar(ycentro: (x: number) => number) {
    const { ancho, fondo, piel } = REB;
    const pos = this.geo.getAttribute('position') as THREE.BufferAttribute;
    const h = piel / 2;
    const zf = fondo / 2;
    for (let i = 0; i <= this.n; i++) {
      const x = -ancho / 2 + (ancho * i) / this.n;
      const y = ycentro(x);
      const v: Array<[V3, V3]> = [
        [[x, y + h, zf], [x, y + h, -zf]], // arriba
        [[x, y - h, -zf], [x, y - h, zf]], // abajo
        [[x, y - h, zf], [x, y + h, zf]], // frente
        [[x, y + h, -zf], [x, y - h, -zf]], // atrás
      ];
      v.forEach(([p, q], c) => {
        const k = (c * (this.n + 1) + i) * 2;
        pos.setXYZ(k, ...p);
        pos.setXYZ(k + 1, ...q);
      });
    }
    pos.needsUpdate = true;
    this.geo.computeVertexNormals();
    this.geo.computeBoundingSphere();
  }
}

/** Rebanada vista de lado: piel arriba (se frunce), venitas rojas (se aprietan) y carne (se desinfla). Origen en la
 *  cima de la piel en reposo; el frente mira a +z del grupo. */
export const crearRebanada = (estudio: Estudio) => {
  const g = new THREE.Group();
  const contorno = materialContorno(estudio, 3.4, false);
  const carneMat = toon(estudio, '#EE9A93', { mundo: false, umbrales: [0.2, -0.4] });
  const carne = cajaRedonda(carneMat, [REB.ancho - 0.06, 1, REB.fondo - 0.06], 0.04, [0, 0, 0], g);
  ponerContorno(carne, contorno);
  const capa = new CapaPiel();
  const pielMat = toon(estudio, '#FBD9C2', { mundo: false, umbrales: [0.25, -0.35], lados: THREE.DoubleSide });
  const piel = malla(capa.geo, pielMat, [0, 0, 0], g);
  piel.userData.sinContorno = true;
  const rojo = toon(estudio, '#E2333F', { mundo: false, brillo: 0.4 });
  const oscuro = toon(estudio, '#7A1020', { mundo: false, plano: true });
  const venas = REB.venitas.map((x) => {
    const v = new THREE.Group();
    v.position.set(x, -REB.piel - 0.12, 0);
    g.add(v);
    const tubo = cilindro(rojo, 0.15, REB.fondo + 0.04, [0, 0, 0], v, 0.03);
    tubo.rotation.x = Math.PI / 2;
    const hueco = malla(new THREE.CircleGeometry(0.08, 20), oscuro, [0, 0, REB.fondo / 2 + 0.025], v);
    hueco.userData.sinContorno = true;
    ponerContorno(tubo, contorno);
    return v;
  });
  /** a = aprieta (0–1), d = desinfla (0–1), p = pliegue (0–1) → altura de la piel en x */
  const ycentro = (p: number) => (x: number) => -REB.piel / 2 - p * 0.42 * ((1 - Math.cos((2 * Math.PI * (x + REB.lambda / 2)) / REB.lambda)) / 2) ** 1.3;
  const poner = (a: number, d: number, p: number) => {
    const top = -REB.piel - 0.02 - d * 0.32;
    const alto = REB.carne - d * 0.32;
    carne.scale.y = alto;
    carne.position.y = top - alto / 2;
    venas.forEach((v) => {
      v.scale.set(1 + a * 0.15, 1 - a * 0.55, 1);
      v.position.y = -REB.piel - 0.17 - d * 0.22 + a * 0.05;
    });
    capa.actualizar(ycentro(p));
  };
  /** altura de la cara de arriba de la piel en x (para pisar) */
  const cima = (p: number, x: number) => ycentro(p)(x) + REB.piel / 2;
  poner(0, 0, 0);
  return { grupo: g, poner, cima };
};
