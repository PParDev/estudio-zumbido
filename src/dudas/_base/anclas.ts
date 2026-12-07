// Anclas en el esqueleto de Tilo, buscadas sin cambiarlo (Tilo es idéntico en todos los videos): de luz-apagada y nube.
//   manos[0] izquierda, manos[1] derecha: punto en la palma, para poner algo en la mano (getWorldPosition o .add)
//   tobillos: los dos grupos de los pies (para pegarles algo, p. ej. pantuflas o lodo)
//   sombra: la sombra de contacto de Tilo (para apagarla si se acuesta o vuela)
import * as THREE from 'three';
import type { Tilo } from './tilo/Tilo';

export const anclas = (tilo: Tilo) => {
  const manos: THREE.Object3D[] = [];
  const tobillos: THREE.Object3D[] = [];
  let sombra: THREE.Object3D | null = null;
  tilo.grupo.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || m.userData.esContorno) return;
    const g = m.geometry as THREE.TorusGeometry;
    if (g.type === 'TorusGeometry' && g.parameters.radius === 0.035) {
      const a = new THREE.Object3D();
      a.position.set(0, -0.085 - 0.05, 0);
      m.parent?.add(a);
      manos.push(a);
    }
    if (Math.abs(m.scale.x - 0.072) < 1e-6 && Math.abs(m.scale.z - 0.118) < 1e-6 && m.parent) tobillos.push(m.parent);
    if ((m.material as THREE.ShaderMaterial).uniforms?.uOpac) sombra = m;
  });
  /** posición en el mundo de la mano i (llamar después de tilo.grupo.updateMatrixWorld) */
  const manoEn = (i: number) => {
    const v = new THREE.Vector3();
    manos[i].getWorldPosition(v);
    return v;
  };
  return { manos, tobillos, sombra: sombra as THREE.Object3D | null, manoEn };
};
