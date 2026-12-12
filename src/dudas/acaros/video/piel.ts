// El mundo chico de este video: ácaros de caricatura, terreno de piel (a color para el gancho, de gis en la
// explicación), la maqueta del poro partido, el alfiler y el bosque de pestañas.
import * as THREE from 'three';
import type { crearEstudio } from '../../_base/motor/toon';
import { toon, type OpcionesToon } from '../../_base/motor/toon';
import { azar, malla, mancha, palo, type V3 } from './util';

type Estudio = ReturnType<typeof crearEstudio>;

const ESFERA = new THREE.SphereGeometry(1, 20, 14);

// ---------------------------------------------------------------- ácaro
// Largo ~1.2 m a escala 1, cabeza hacia +z, panza a y = 0. Cuerpo anillado de gusano, ocho patas cortas adelante.
export type Acaro = {
  grupo: THREE.Group;
  animar: (tm: number, o?: { paso?: number; meneo?: number; inflado?: number; saludo?: number }) => void;
};

const N_ANILLOS = 12;
const radioAnillo = (i: number) => 0.15 - i * 0.0085;
const zAnillo = (i: number) => 0.1 - i * 0.068;

export const crearAcaro = (estudio: Estudio, semilla = 1): Acaro => {
  const vivo: OpcionesToon = { mundo: false };
  const crema = toon(estudio, '#EADBC0', vivo);
  const anillo = toon(estudio, '#C8AE86', vivo);
  const cabeza = toon(estudio, '#A88A62', vivo);
  const pata = toon(estudio, '#B89A70', vivo);
  const grupo = new THREE.Group();
  const cuerpo = new THREE.Group();
  cuerpo.position.y = 0.17;
  grupo.add(cuerpo);
  const podo = malla(ESFERA, crema, cuerpo, [0, 0.01, 0.28], [0.17, 0.15, 0.25]);
  const gnato = malla(ESFERA, cabeza, cuerpo, [0, -0.01, 0.53], [0.075, 0.06, 0.085]);
  malla(ESFERA, cabeza, gnato, [0.45, -0.3, 0.75], [0.35, 0.35, 0.45]);
  malla(ESFERA, cabeza, gnato, [-0.45, -0.3, 0.75], [0.35, 0.35, 0.45]);
  const anillos: THREE.Mesh[] = [];
  for (let i = 0; i < N_ANILLOS; i++) {
    const r = radioAnillo(i);
    anillos.push(malla(ESFERA, i % 2 ? anillo : crema, cuerpo, [0, 0, zAnillo(i)], [r, r * 0.9, 0.05]));
  }
  const punta = malla(ESFERA, crema, cuerpo, [0, 0, zAnillo(N_ANILLOS)], [0.035, 0.032, 0.05]);
  const patas: THREE.Group[] = [];
  [0.4, 0.32, 0.24, 0.16].forEach((z) => {
    [-1, 1].forEach((lado) => {
      const g = new THREE.Group();
      g.position.set(0.13 * lado, -0.07, z);
      malla(new THREE.CapsuleGeometry(0.022, 0.05, 4, 8), pata, g, [0, -0.045, 0]);
      g.userData.lado = lado;
      cuerpo.add(g);
      patas.push(g);
    });
  });
  const fase = azar(semilla)() * 6.28;
  const animar: Acaro['animar'] = (tm, o = {}) => {
    const paso = o.paso ?? 0;
    const meneo = o.meneo ?? 0.4;
    const inflado = o.inflado ?? 0;
    const saludo = o.saludo ?? 0;
    const w = tm * 7 + fase;
    patas.forEach((g, i) => {
      const lado = g.userData.lado as number;
      const par = Math.floor(i / 2);
      g.rotation.z = lado * (1.25 + 0.3 * inflado);
      g.rotation.x = paso * 0.55 * Math.sin(w + par * 0.5 + (lado > 0 ? 0 : Math.PI));
      if (saludo > 0 && i === 1) {
        g.rotation.z = 1.25 + saludo * 1.3;
        g.rotation.x = -saludo * (0.9 + 0.35 * Math.sin(tm * 11));
      }
    });
    anillos.forEach((m, i) => {
      const k = (i + 1) / anillos.length;
      m.position.x = Math.sin(tm * 2.3 + fase - i * 0.65) * 0.045 * k * (meneo + paso * 0.6);
      m.position.y = Math.sin(tm * 2.3 + fase - i * 0.65 + 1.3) * 0.02 * k * meneo;
      const s = 1 + inflado * (1.9 - i * 0.06);
      const r = radioAnillo(i);
      m.scale.set(r * s, r * 0.9 * s, 0.05 * (1 + inflado * 0.6));
      m.position.z = zAnillo(i) * (1 + inflado * 0.45);
    });
    punta.position.z = zAnillo(N_ANILLOS) * (1 + inflado * 0.45);
    punta.position.x = anillos[anillos.length - 1].position.x * 1.2;
    podo.scale.set(0.17 * (1 + inflado * 0.5), 0.15 * (1 + inflado * 0.5), 0.25);
    cuerpo.position.y = 0.17 * (1 + inflado * 1.6) + Math.abs(Math.sin(w)) * 0.012 * paso;
    cuerpo.rotation.x = -saludo * 0.35;
  };
  animar(0);
  return { grupo, animar };
};

// ---------------------------------------------------------------- terreno de piel
export type Poro = { x: number; z: number; r: number; pelo: boolean };
export type Colores = { suelo: string; surco: string; borde: string; hueco: string; pelo: string; grasa: string; sombra: string };

export const crearPiel = (
  estudio: Estudio,
  o: { colores: Colores; ancho: number; prof: number; semilla: number; poros: Poro[]; extra: number; libres: { x: number; z: number; r: number }[]; noche?: boolean },
) => {
  const grupo = new THREE.Group();
  const sombras = new THREE.Group();
  const c = o.colores;
  const op: OpcionesToon = o.noche ? { noche: 1, mundo: false } : { mundo: false };
  const mSuelo = toon(estudio, c.suelo, op);
  const mBorde = toon(estudio, c.borde, op);
  const mHueco = toon(estudio, c.hueco, op);
  const mPelo = toon(estudio, c.pelo, op);
  const mGrasa = toon(estudio, c.grasa, op);
  malla(new THREE.BoxGeometry(o.ancho, 1, o.prof), mSuelo, grupo, [0, -0.5, 0]);
  const rnd = azar(o.semilla);
  const poros: Poro[] = [...o.poros];
  let intentos = 0;
  while (poros.length < o.poros.length + o.extra && intentos < 4000) {
    intentos++;
    const x = (rnd() - 0.5) * o.ancho * 0.95;
    const z = (rnd() - 0.5) * o.prof * 0.95;
    const r = 0.28 + rnd() * 0.3;
    if (poros.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + r + 0.9)) continue;
    if (o.libres.some((l) => Math.hypot(l.x - x, l.z - z) < l.r + r)) continue;
    poros.push({ x, z, r, pelo: rnd() < 0.55 });
  }
  const dirSombra = new THREE.Vector3(1, 0, -0.55).normalize();
  poros.forEach((p) => {
    const borde = malla(new THREE.TorusGeometry(p.r, p.r * 0.2, 8, 28), mBorde, grupo, [p.x, 0.02, p.z]);
    borde.rotation.x = -Math.PI / 2;
    borde.scale.z = 0.5;
    const hueco = malla(new THREE.CircleGeometry(p.r * 1.02, 28), mHueco, grupo, [p.x, 0.035, p.z]);
    hueco.rotation.x = -Math.PI / 2;
    if (rnd() < 0.5) malla(ESFERA, mGrasa, grupo, [p.x + p.r * 1.1, 0.02, p.z + p.r * 0.5], [0.13, 0.07, 0.11]);
    if (p.pelo) {
      const alto = 3 + rnd() * 2.6;
      const inc: V3 = [(rnd() - 0.5) * 0.9, alto, (rnd() - 0.5) * 0.9];
      palo(mPelo, [p.x, -0.2, p.z], [p.x + inc[0], inc[1], p.z + inc[2]], 0.13, 0.07, grupo, 10);
      const largo = alto * 0.9;
      const s = mancha(c.sombra, largo, 0.32, 0.35);
      const g = new THREE.Group();
      g.position.set(p.x + dirSombra.x * largo * 0.5, 0.05, p.z + dirSombra.z * largo * 0.5);
      g.rotation.y = Math.atan2(dirSombra.x, dirSombra.z);
      g.add(s);
      sombras.add(g);
    }
  });
  grupo.add(sombras);
  return { grupo, poros, sombras, mPelo, mHueco, mBorde };
};

// ---------------------------------------------------------------- maqueta del poro partido
// Origen al pie de la cara del corte (z = 0 es la cara que mira a la cámara); arriba en y = 3.2.
export const ALTO_CORTE = 3.2;
export const crearCorte = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const dermis = toon(estudio, '#8C6B66', { mundo: false });
  const epi = toon(estudio, '#B08F80', { mundo: false });
  const hueco = toon(estudio, '#2E1F21', { mundo: false });
  const pelo = toon(estudio, '#3B2A20', { mundo: false });
  const raiz = toon(estudio, '#6A4A3A', { mundo: false });
  const glan = toon(estudio, '#E3C46E', { mundo: false });
  const H = ALTO_CORTE;
  malla(new THREE.BoxGeometry(4.4, H - 0.35, 1.6), dermis, grupo, [0, (H - 0.35) / 2, -0.8]);
  malla(new THREE.BoxGeometry(4.4, 0.36, 1.6), epi, grupo, [0, H - 0.17, -0.8]);
  // el hueco del folículo pintado en la cara del corte (embudo arriba)
  const f = new THREE.Shape();
  f.moveTo(-0.72, H);
  f.quadraticCurveTo(-0.5, H - 0.4, -0.5, H - 0.9);
  f.lineTo(-0.48, 1.0);
  f.quadraticCurveTo(0, 0.55, 0.48, 1.0);
  f.lineTo(0.5, H - 0.9);
  f.quadraticCurveTo(0.5, H - 0.4, 0.72, H);
  f.lineTo(-0.72, H);
  malla(new THREE.ShapeGeometry(f, 16), hueco, grupo, [0, 0, 0.012]);
  // medio poro en la tapa
  const medio = malla(new THREE.CircleGeometry(0.72, 24, 0, Math.PI), hueco, grupo, [0, H + 0.012, 0]);
  medio.rotation.x = Math.PI / 2;
  // pelo con su raíz
  malla(ESFERA, raiz, grupo, [0, 0.98, 0.06], [0.2, 0.24, 0.12]);
  palo(pelo, [0, 1.0, 0.06], [0.22, H + 3.0, -0.25], 0.1, 0.07, grupo, 10);
  // glándula de grasa a un lado
  const glandula = new THREE.Group();
  glandula.position.set(-0.98, 2.15, 0.04);
  grupo.add(glandula);
  [
    [0, 0, 0.26],
    [-0.22, 0.2, 0.2],
    [0.05, -0.27, 0.19],
    [-0.25, -0.15, 0.17],
  ].forEach(([x, y, r]) => malla(ESFERA, glan, glandula, [x, y, 0], [r, r, r * 0.45]));
  const gota = malla(ESFERA, glan, grupo, [-0.7, 2.0, 0.1], [0.12, 0.14, 0.1]);
  const acaros = [crearAcaro(estudio, 11), crearAcaro(estudio, 12)];
  acaros.forEach((a, i) => {
    a.grupo.scale.setScalar(0.82);
    a.grupo.rotation.x = Math.PI / 2;
    a.grupo.rotation.z = i ? 0.1 : -0.1;
    a.grupo.position.set(i ? 0.21 : -0.21, 1.75, 0.03);
    grupo.add(a.grupo);
  });
  return { grupo, gota, acaros };
};

// ---------------------------------------------------------------- alfiler acostado
export const crearAlfiler = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const metal = toon(estudio, '#B9C0CA', { mundo: false });
  const cuerpo = toon(estudio, '#9AA2AE', { mundo: false });
  malla(ESFERA, metal, grupo, [0, 1.45, 0], [1.6, 1.6, 1.6]);
  palo(cuerpo, [0, 0.34, -1.0], [0, 0.34, -26], 0.34, 0.3, grupo, 16);
  return grupo;
};

// ---------------------------------------------------------------- bosque de pestañas
export const crearPestanas = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const parpado = toon(estudio, '#9A786E', { mundo: false });
  const pest = toon(estudio, '#2B1E19', { mundo: false });
  const borde = malla(new THREE.CylinderGeometry(1.6, 1.6, 14, 32, 1, false, -Math.PI / 2, Math.PI), parpado, grupo, [0, 0, 0]);
  borde.rotation.z = Math.PI / 2;
  const rnd = azar(77);
  const curvas: THREE.CatmullRomCurve3[] = [];
  for (let i = 0; i < 8; i++) {
    const x = -4.9 + i * 1.4 + (rnd() - 0.5) * 0.3;
    const b = 0.35 + rnd() * 0.35;
    const cur = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, 1.3, 0.4),
      new THREE.Vector3(x + b * 0.2, 2.8, 1.3),
      new THREE.Vector3(x + b * 0.4, 4.4, 1.6),
      new THREE.Vector3(x + b * 0.6, 5.8, 1.0),
      new THREE.Vector3(x + b * 0.7, 6.6, 0.1),
    ]);
    curvas.push(cur);
    malla(new THREE.TubeGeometry(cur, 30, 0.17 - i * 0.004, 10, false), pest, grupo);
  }
  return { grupo, curvas };
};

// ---------------------------------------------------------------- nubecita que tapa (pareja)
export const crearNubecita = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const m = toon(estudio, '#EDE6DE', { mundo: false });
  [
    [0, 0.45, 0, 0.5],
    [0.5, 0.35, 0.05, 0.38],
    [-0.5, 0.35, 0.05, 0.4],
    [0.25, 0.72, 0, 0.36],
    [-0.25, 0.7, 0, 0.34],
  ].forEach(([x, y, z, r]) => malla(ESFERA, m, grupo, [x, y, z], [r, r, r * 0.9]));
  return grupo;
};
