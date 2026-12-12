// Ayudantes de este video: azar fijo, curvas cortas, brillos aditivos y ejes de frente a la cámara.
import * as THREE from 'three';

export type V3 = [number, number, number];

export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const r01 = (t: number, a: number, b: number) => (b === a ? (t >= b ? 1 : 0) : Math.min(1, Math.max(0, (t - a) / (b - a))));
export const suave = (u: number) => u * u * (3 - 2 * u);
export const sube = (t: number, a: number, b: number) => suave(r01(t, a, b));
// 0 → 1 → 0: entra de a1 a a2 y sale de b1 a b2
export const ventana = (t: number, a1: number, a2: number, b1: number, b2: number) => sube(t, a1, a2) * (1 - sube(t, b1, b2));
export const lerpV = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
export const suma = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const azar = (semilla: number) => {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = s;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};

// Ejes de un plano que mira a la cámara desde p: derecha y arriba (para gis de frente).
export const frente = (p: V3, cam: V3): { d: V3; a: V3 } => {
  const f = new THREE.Vector3(cam[0] - p[0], 0.25 * (cam[1] - p[1]), cam[2] - p[2]).normalize();
  const d = new THREE.Vector3(f.z, 0, -f.x).normalize();
  const a = new THREE.Vector3().crossVectors(f, d).normalize();
  return { d: [d.x, d.y, d.z], a: [a.x, a.y, a.z] };
};

// En el plano (centro, d, a): punto en coordenadas 2D.
export const enPlano = (c: V3, d: V3, a: V3, x: number, y: number): V3 => [
  c[0] + d[0] * x + a[0] * y,
  c[1] + d[1] * x + a[1] * y,
  c[2] + d[2] * x + a[2] * y,
];

const texturas = new Map<string, THREE.Texture>();
// Degradado radial (para brillos) o vertical (para conos de luz)
export const texturaBrillo = (tipo: 'radial' | 'vertical' | 'sombra') => {
  const ya = texturas.get(tipo);
  if (ya) return ya;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  if (tipo === 'vertical') {
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, 'rgba(255,255,255,0.0)');
    gr.addColorStop(0.15, 'rgba(255,255,255,0.9)');
    gr.addColorStop(1, 'rgba(255,255,255,0.05)');
    g.fillStyle = gr;
  } else {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    if (tipo === 'radial') {
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.25, 'rgba(255,255,255,0.55)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
    } else {
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.6, 'rgba(255,255,255,0.7)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
    }
    g.fillStyle = gr;
  }
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  texturas.set(tipo, t);
  return t;
};

export const brillo = (color: string, tam: number, op: number) => {
  const m = new THREE.SpriteMaterial({ map: texturaBrillo('radial'), color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
  const s = new THREE.Sprite(m);
  s.scale.set(tam, tam, 1);
  return s;
};

// Mancha plana en el piso (sombra larga de luz rasante o charco de luz)
export const mancha = (color: string, largo: number, ancho: number, op: number, aditiva = false) => {
  const m = new THREE.MeshBasicMaterial({
    map: texturaBrillo('sombra'),
    color,
    transparent: true,
    opacity: op,
    depthWrite: false,
    blending: aditiva ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const me = new THREE.Mesh(new THREE.PlaneGeometry(ancho, largo), m);
  me.rotation.x = -Math.PI / 2;
  return me;
};

// Cono de luz (haz de reflector o luz de trabajo): punta arriba en el origen, abre hacia abajo
export const haz = (color: string, alto: number, radio: number, op: number) => {
  const geo = new THREE.CylinderGeometry(0.02, radio, alto, 32, 1, true);
  geo.translate(0, -alto / 2, 0);
  const m = new THREE.MeshBasicMaterial({
    map: texturaBrillo('vertical'),
    color,
    transparent: true,
    opacity: op,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geo, m);
};

export const malla = (geo: THREE.BufferGeometry, mat: THREE.Material, padre: THREE.Object3D, pos: V3 = [0, 0, 0], esc?: V3) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  if (esc) m.scale.set(esc[0], esc[1], esc[2]);
  padre.add(m);
  return m;
};

// Cilindro entre dos puntos (pelos, palos, varas)
export const palo = (mat: THREE.Material, a: V3, b: V3, r0: number, r1: number, padre: THREE.Object3D, lados = 12) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const largo = va.distanceTo(vb);
  const geo = new THREE.CylinderGeometry(r1, r0, largo, lados);
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  padre.add(m);
  return m;
};
