// Aspas, buje y turbina completa (la tuya y las lejanas). Medidas del guion: aspas de ~65 m con raíz redonda de
// ~2.8 m que se aplana a perfil (cuerda máxima ~4 m) y punta delgada; nariz de ~4 m de diámetro.
import * as THREE from 'three';
import { LARGO_ASPA } from '../medidas';
import { torno } from './util';

/**
 * Un aspa a lo largo de +y (desde r0 del eje), en el plano del rotor yz; el viento va en x.
 * `paso` en grados: 0 = la cara al viento (girando), 90 = de canto al viento (en bandera).
 */
export const geometriaAspa = (paso: number, secciones = 44, lados = 18) => {
  const r0 = 1.5;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= secciones; i++) {
    const u = i / secciones;
    const s = r0 + u * LARGO_ASPA;
    let cuerda: number;
    let grueso: number;
    if (u < 0.05) {
      cuerda = 2.8;
      grueso = 2.8;
    } else if (u < 0.2) {
      const k = (u - 0.05) / 0.15;
      const e = k * k * (3 - 2 * k);
      cuerda = 2.8 + (4.0 - 2.8) * e;
      grueso = 2.8 + (1.25 - 2.8) * e;
    } else {
      const k = (u - 0.2) / 0.8;
      cuerda = 4.0 - 3.3 * Math.pow(k, 0.85);
      grueso = cuerda * (0.31 - 0.18 * k);
    }
    // giro del perfil a lo largo del aspa (más torcido en la raíz)
    const phi = ((paso + 14 * (1 - u)) * Math.PI) / 180;
    const cx = Math.sin(phi);
    const cz = Math.cos(phi);
    for (let j = 0; j < lados; j++) {
      const a = (j / lados) * Math.PI * 2;
      // perfil: elipse con el borde de ataque más redondo (adelante) y el de salida más fino
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const cc = (ca * cuerda) / 2 + (ca > 0 ? 0 : ca * cuerda * 0.08);
      const tt = ((sa * grueso) / 2) * (ca < 0 ? 1 - 0.5 * -ca : 1);
      pos.push(cc * cx + tt * cz, s, cc * cz - tt * cx);
    }
  }
  for (let i = 0; i < secciones; i++) {
    for (let j = 0; j < lados; j++) {
      const a = i * lados + j;
      const b = i * lados + ((j + 1) % lados);
      const c = (i + 1) * lados + j;
      const d = (i + 1) * lados + ((j + 1) % lados);
      idx.push(a, c, b, b, c, d);
    }
  }
  // tapa de la punta
  const centro = pos.length / 3;
  pos.push(0, r0 + LARGO_ASPA + 0.15, 0);
  const ult = secciones * lados;
  for (let j = 0; j < lados; j++) idx.push(ult + j, centro, ult + ((j + 1) % lados));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
};

/** Nariz (spinner) apuntando a −x, con su base en x = 0. */
export const geometriaNariz = () => {
  const g = torno(
    [
      [2.05, 0],
      [2.02, 0.7],
      [1.8, 1.7],
      [1.3, 2.6],
      [0.6, 3.25],
      [0.01, 3.45],
    ],
    32,
  );
  g.rotateZ(Math.PI / 2);
  return g;
};

/** Rotor: buje + 3 aspas. `angulo` (grados) gira todo alrededor de x; 0 = Y invertida (una abajo, dos arriba). */
export const crearRotor = (mBlanco: THREE.Material, paso: number, lados = 18, secciones = 44) => {
  const rotor = new THREE.Group();
  const aspa = geometriaAspa(paso, secciones, lados);
  for (let k = 0; k < 3; k++) {
    const me = new THREE.Mesh(aspa, mBlanco);
    me.rotation.x = ((60 + 120 * k) * Math.PI) / 180;
    rotor.add(me);
  }
  const buje = new THREE.Mesh(new THREE.SphereGeometry(1.9, 24, 16), mBlanco);
  buje.scale.set(0.9, 1, 1);
  rotor.add(buje);
  return { rotor, aspa };
};

/** Turbina lejana completa (torre, góndola, rotor girando). Origen en la base de la torre. */
export const crearTurbinaLejana = (mBlanco: THREE.Material, aspa: THREE.BufferGeometry, nariz: THREE.BufferGeometry) => {
  const g = new THREE.Group();
  const torre = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 2.2, 101, 14, 1, true), mBlanco);
  torre.position.y = 50.5;
  g.add(torre);
  const gond = new THREE.Mesh(new THREE.BoxGeometry(12, 4, 4.4), mBlanco);
  gond.position.set(1.4, 103, 0);
  g.add(gond);
  const rotor = new THREE.Group();
  rotor.position.set(-5.6, 103, 0);
  for (let k = 0; k < 3; k++) {
    const me = new THREE.Mesh(aspa, mBlanco);
    me.rotation.x = ((60 + 120 * k) * Math.PI) / 180;
    rotor.add(me);
  }
  const n = new THREE.Mesh(nariz, mBlanco);
  n.position.x = 1.0;
  rotor.add(n);
  g.add(rotor);
  return { grupo: g, rotor };
};
