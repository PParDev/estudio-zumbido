// Tu mano izquierda (Parte 2): mano simple de tono apagado y manga oscura, con el pulgar hacia abajo para detener el
// botón del seguro. Va en coordenadas del coche; el origen del grupo es la punta del pulgar.
import * as THREE from 'three';
import { base, type Comunes } from './materiales';
import { viga } from './coche';

export type EstadoMano = {
  visible: boolean;
  /** Punta del pulgar (coordenadas del coche). */
  punta: [number, number, number];
};

const capsula = (g: THREE.Object3D, m: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, r: number) => {
  const d = b.clone().sub(a);
  const me = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, d.length()), 6, 12), m);
  me.position.copy(a).addScaledVector(d, 0.5);
  me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  g.add(me);
  return me;
};

export const construirMano = (c: Comunes) => {
  const g = new THREE.Group();
  const piel = base(c, '#6f584d', 5, 'coche');
  const una = base(c, '#a68c80', 0, 'coche');
  const manga = base(c, '#1d1f25', 5, 'coche');
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  // pulgar: dos falanges, la punta en el origen; la mano queda adelante del botón (−z) y el brazo baja hacia adentro,
  // así no tapa el botón visto desde la cámara (que está atrás y arriba)
  const yema = capsula(g, piel, v(0, 0.012, 0), v(0.006, 0.04, -0.01), 0.0115);
  yema.scale.set(1.15, 1, 0.9);
  capsula(g, piel, v(0.006, 0.04, -0.01), v(0.02, 0.068, -0.04), 0.0135);
  // uña al ras (una mancha más clara, sin bulto)
  const u = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), una);
  u.scale.set(0.0068, 0.0085, 0.0022);
  u.position.set(-0.001, 0.014, 0.0089);
  u.rotation.x = -0.25;
  g.add(u);
  const dorso = new THREE.Mesh(new THREE.SphereGeometry(0.046, 16, 12), piel);
  dorso.scale.set(1.0, 0.62, 1.25);
  dorso.position.set(0.045, 0.068, -0.08);
  dorso.rotation.set(-0.3, 0.3, -0.35);
  g.add(dorso);
  const puno = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), piel);
  puno.scale.set(1.0, 0.85, 1.15);
  puno.position.set(0.035, 0.04, -0.105);
  g.add(puno);
  // muñeca y manga hacia abajo, adelante y adentro
  capsula(g, piel, v(0.075, 0.06, -0.12), v(0.11, 0.04, -0.14), 0.03);
  viga(g, manga, [0.11, 0.04, -0.14], [0.36, -0.2, -0.14], 0.085, 0.075);
  viga(g, base(c, '#2a2d34', 5, 'coche'), [0.1, 0.045, -0.135], [0.13, 0.025, -0.14], 0.09, 0.08);

  const actualizar = (e: EstadoMano) => {
    g.visible = e.visible;
    g.position.set(...e.punta);
  };
  return {
    grupo: g,
    actualizar,
    desechar: () => {
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
    },
  };
};
