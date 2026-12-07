// Tilo en la tina, sin cambiar a Tilo: se le pega encima un "abrigo" de espuma que tapa la sudadera y el short (su
// ropa no se ve nunca en este video), se esconden los tenis y se le ponen pies descalzos, y las yemas llevan arrugas
// (líneas onduladas un tono más oscuro). También da el remolino y su punto para hacerlos girar con el desagüe.
import * as THREE from 'three';
import { azar, type V3 } from '../../_base/motor/curvas';
import { elipsoide, esfera, malla } from '../../_base/motor/formas';
import { materialContorno, ponerContorno, toon, type Estudio } from '../../_base/motor/toon';
import { COLOR } from '../../_base/tilo/medidas';
import type { Tilo } from '../../_base/tilo/Tilo';

export const COLOR_ESPUMA = '#FFFFFF';
export const COLOR_ARRUGA = '#C77F62';

export const matEspuma = (estudio: Estudio, mundo: boolean) => toon(estudio, COLOR_ESPUMA, { mundo, umbrales: [0.12, -0.45] });

/** Anillos ondulados alrededor de una punta (eje y, la punta en y = 0 y el dedo hacia +y). */
export const arrugasPunta = (mat: THREE.Material, r: number, padre: THREE.Object3D, n = 3, semilla = 1) => {
  for (let k = 0; k < n; k++) {
    const d = r * (0.35 + k * 0.32);
    const rr = Math.sqrt(Math.max(0, r * r - (r - Math.min(d, r)) ** 2)) + r * 0.04;
    const fase = azar(k, semilla) * 6;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * rr, d + Math.sin(a * 5 + fase) * r * 0.07, Math.sin(a) * rr));
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, r * 0.035, 5, true);
    const m = malla(geo, mat, [0, 0, 0], padre);
    m.userData.sinContorno = true;
  }
};

export type TiloTina = {
  remolino: THREE.Object3D | null;
  punto: THREE.Object3D | null;
  /** gira el remolino (y su punto) alrededor del eje de la cabeza, ladeado `inclina` rad; 0, 0 = como viene */
  girarRemolino: (ang: number, inclina?: number) => void;
};

/** Viste a Tilo para la tina (espuma, pies descalzos, arrugas). `mundo` = false: sigue a color en el congelado. */
export const vestirParaTina = (tilo: Tilo, estudio: Estudio, semilla = 1): TiloTina => {
  const igual = (m: THREE.Mesh, hex: string) => {
    const u = (m.material as THREE.ShaderMaterial).uniforms?.uColor?.value as THREE.Color | undefined;
    return !!u && u.equals(new THREE.Color(hex));
  };
  const ropa: THREE.Mesh[] = [];
  const tenis: THREE.Mesh[] = [];
  // la suela es blanca como los ojos y los cordones: solo cuenta la que cuelga del mismo tobillo que un tenis
  // (antes se escondían los ojos y se pegaban "pies" en la cara: eso eran las "manos en la cara")
  const blancos: THREE.Mesh[] = [];
  const dedos: THREE.Mesh[] = [];
  let craneo: THREE.Object3D | null = null;
  tilo.grupo.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || m.userData.esContorno) return;
    if (igual(m, COLOR.sudadera) || igual(m, COLOR.pantalon)) ropa.push(m);
    if (igual(m, COLOR.tenis)) tenis.push(m);
    else if (igual(m, COLOR.suela)) blancos.push(m);
    const g = m.geometry as THREE.CapsuleGeometry;
    if (igual(m, COLOR.piel) && g.type === 'CapsuleGeometry' && Math.abs(g.parameters.radius - 0.017) < 1e-6) dedos.push(m);
    const s = m.geometry as THREE.SphereGeometry;
    if (s.type === 'SphereGeometry' && Math.abs(s.parameters.radius - 0.235) < 1e-6) craneo = m.parent;
  });

  const espuma = matEspuma(estudio, false);
  const contorno = materialContorno(estudio, 3.2, false);
  const piel = toon(estudio, COLOR.piel, { mundo: false, brillo: 0.12 });
  const arruga = toon(estudio, COLOR_ARRUGA, { mundo: false, plano: true });

  // espuma: bolitas sobre un elipsoide un poco más grande que cada prenda (sin la tapa de arriba, que es la cara)
  let n = 0;
  for (const m of ropa) {
    m.geometry.computeBoundingBox();
    const bb = m.geometry.boundingBox as THREE.Box3;
    const c = bb.getCenter(new THREE.Vector3());
    const h = bb.getSize(new THREE.Vector3()).multiplyScalar(0.5);
    const hm = (h.x + h.y + h.z) / 3;
    const r = Math.min(0.06, Math.max(0.02, hm * 0.4));
    const cuantas = Math.ceil((4.2 * hm * hm) / (r * r));
    const g = new THREE.Group();
    m.add(g);
    for (let i = 0; i < cuantas; i++) {
      const y = 1 - (2 * (i + 0.5)) / cuantas;
      if (y > 0.82) continue;
      const rad = Math.sqrt(1 - y * y);
      const a = i * 2.39996 + azar(n, semilla) * 0.5;
      const p: V3 = [c.x + Math.cos(a) * rad * (h.x + r * 0.35), c.y + y * (h.y + r * 0.35), c.z + Math.sin(a) * rad * (h.z + r * 0.35)];
      esfera(espuma, r * (0.75 + 0.5 * azar(n, semilla + 7)), p, g);
      n++;
    }
    ponerContorno(g, contorno);
  }

  // pies descalzos en lugar de los tenis
  const tobillos = new Set<THREE.Object3D>();
  for (const m of tenis) {
    m.visible = false;
    if (m.parent) tobillos.add(m.parent);
  }
  for (const m of blancos) if (m.parent && tobillos.has(m.parent)) m.visible = false;
  for (const tg of tobillos) {
    const g = new THREE.Group();
    tg.add(g);
    elipsoide(piel, [0.05, 0.034, 0.085], [0, -0.03, 0.03], g);
    for (const dx of [-0.026, 0, 0.026]) {
      const d = new THREE.Group();
      d.position.set(dx, -0.03, 0.105);
      d.rotation.x = Math.PI / 2;
      g.add(d);
      esfera(piel, 0.017, [0, 0, 0], d);
      const a = new THREE.Group();
      a.position.set(0, 0.017, 0);
      a.rotation.x = Math.PI;
      d.add(a);
      arrugasPunta(arruga, 0.017, a, 2, n++);
    }
    ponerContorno(g, contorno);
  }

  // arrugas en las yemas de las manos: la cápsula cuelga de su grupo; la punta está abajo
  for (const m of dedos) {
    m.geometry.computeBoundingBox();
    const bb = m.geometry.boundingBox as THREE.Box3;
    const a = new THREE.Group();
    a.position.set(0, bb.min.y, 0);
    m.add(a);
    arrugasPunta(arruga, 0.017, a, 3, n++);
  }

  // remolino y punto: las mallas hijas directas de la cabeza (el cráneo es un grupo)
  const cab = (craneo as THREE.Object3D | null)?.parent ?? null;
  const mallas = cab ? cab.children.filter((o) => (o as THREE.Mesh).isMesh) : [];
  const remolino = mallas.find((o) => !((o as THREE.Mesh).geometry as THREE.SphereGeometry).parameters) ?? mallas[0] ?? null;
  const punto = mallas.find((o) => o !== remolino) ?? null;
  // gira alrededor del eje de la cabeza; con `inclina` el mechón se ladea y su punta dibuja un círculo (un "!" recto
  // que solo girara sobre sí mismo no se notaría)
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const girarRemolino = (ang: number, inclina = 0) => {
    euler.set(inclina, ang, 0, 'YXZ');
    if (remolino) remolino.rotation.copy(euler);
    if (punto && (ang !== 0 || inclina !== 0)) punto.position.applyEuler(euler);
  };
  return { remolino, punto, girarRemolino };
};
