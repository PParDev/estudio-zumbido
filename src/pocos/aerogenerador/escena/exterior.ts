// Afuera (guion.md, Lugar 3): cielo de la tarde, llanura con parcelas, caminos y carretera (shader CAMPO), y las
// turbinas lejanas girando a 1 vuelta cada ~5.5 s. El cielo sigue a la cámara y se pinta primero, sin profundidad.
import * as THREE from 'three';
import { base, campo, material, type Comunes } from './materiales';
import { crearTurbinaLejana, geometriaAspa, geometriaNariz } from './rotor';
import { TURBINAS } from '../medidas';
import { VUELTA } from '../tiempos';

export const construirExterior = (c: Comunes) => {
  const g = new THREE.Group();
  const mats: THREE.Material[] = [];
  const cielo = material('CIELO', c, {}, { side: THREE.BackSide, depthWrite: false, depthTest: false });
  const suelo = campo(c);
  const blanco = base(c, '#e9ebea', 0, { side: THREE.DoubleSide });
  mats.push(cielo, suelo, blanco);

  const domo = new THREE.Mesh(new THREE.SphereGeometry(3000, 48, 24), cielo);
  domo.renderOrder = -10;
  domo.frustumCulled = false;
  g.add(domo);

  const piso = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000, 1, 1), suelo);
  piso.rotation.x = -Math.PI / 2;
  g.add(piso);

  const aspa = geometriaAspa(4, 20, 10);
  const nariz = geometriaNariz();
  const rotores: Array<{ rotor: THREE.Group; fase: number }> = [];
  TURBINAS.forEach(([x, z], k) => {
    const { grupo, rotor } = crearTurbinaLejana(blanco, aspa, nariz);
    grupo.position.set(x, 0, z);
    // todas miran al mismo viento (el rotor hacia −x), con una pizca de diferencia
    grupo.rotation.y = (((k * 37) % 11) - 5) * 0.01;
    g.add(grupo);
    rotores.push({ rotor, fase: (k * 0.37) % 1 });
  });

  return {
    grupo: g,
    actualizar: (t: number, cam: THREE.Vector3, visible: boolean) => {
      g.visible = visible;
      domo.position.copy(cam);
      for (const r of rotores) r.rotor.rotation.x = -((t / VUELTA + r.fase) * Math.PI * 2);
    },
    desechar: () => {
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      aspa.dispose();
      nariz.dispose();
      mats.forEach((x) => x.dispose());
    },
  };
};
