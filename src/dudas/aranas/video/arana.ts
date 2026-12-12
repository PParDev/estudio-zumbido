// La araña de casa (caricatura: cuerpo redondo gris-café con dos manchas, ocho patas con coyunturas marcadas, ocho
// ojitos que brillan) y el mosquito del remate. Medidas en "unidades de araña": abdomen de radio 1; el video escala.
// Orientación: cabeza hacia +z, ojos mirando +z, patas a los lados (x), rodillas hacia arriba (+y).
import * as THREE from 'three';
import { materialContorno, ponerContorno, toon } from '../../_base/motor/toon';
import type { crearEstudio } from '../../_base/motor/toon';

type Estudio = ReturnType<typeof crearEstudio>;

const esferaGeo = new THREE.SphereGeometry(1, 24, 16);
const cilGeo = new THREE.CylinderGeometry(1, 1, 1, 10);
cilGeo.translate(0, 0.5, 0);

const palo = (mat: THREE.Material, r: number, largo: number) => {
  const m = new THREE.Mesh(cilGeo, mat);
  m.scale.set(r, largo, r);
  return m;
};
const bola = (mat: THREE.Material, r: number, p: [number, number, number], s: [number, number, number] = [1, 1, 1]) => {
  const m = new THREE.Mesh(esferaGeo, mat);
  m.scale.set(r * s[0], r * s[1], r * s[2]);
  m.position.set(...p);
  return m;
};

export type Pata = { raiz: THREE.Group; muslo: THREE.Group; canilla: THREE.Group; lado: number; i: number };

export const crearArana = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const cuerpo = new THREE.Group();
  grupo.add(cuerpo);
  const cafe = toon(estudio, '#6E5C50');
  const cafeOsc = toon(estudio, '#4A3C33');
  const mancha = toon(estudio, '#C9B79C');
  const negro = toon(estudio, '#15121A');
  const coyuntura = toon(estudio, '#A08A74');
  const brillo = new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false });
  const brilloLuna = new THREE.MeshBasicMaterial({ color: '#CFE0FF', toneMapped: false });

  // abdomen (atrás) y cefalotórax (adelante)
  cuerpo.add(bola(cafe, 1, [0, 0.15, -0.9], [0.95, 0.85, 1.1]));
  cuerpo.add(bola(mancha, 0.3, [-0.35, 0.78, -0.75], [1, 0.45, 1.3]));
  cuerpo.add(bola(mancha, 0.3, [0.35, 0.78, -0.75], [1, 0.45, 1.3]));
  cuerpo.add(bola(mancha, 0.18, [0, 0.86, -1.3], [1, 0.4, 1]));
  cuerpo.add(bola(cafeOsc, 0.62, [0, 0.05, 0.45], [1, 0.75, 1.05]));

  // ocho ojos: dos grandes al frente, seis alrededor
  const ojos: THREE.Mesh[] = [];
  const posOjos: [number, number, number, number][] = [
    [-0.17, 0.24, 1.04, 0.15],
    [0.17, 0.24, 1.04, 0.15],
    [-0.38, 0.34, 0.92, 0.08],
    [0.38, 0.34, 0.92, 0.08],
    [-0.12, 0.46, 0.94, 0.075],
    [0.12, 0.46, 0.94, 0.075],
    [-0.42, 0.14, 0.88, 0.065],
    [0.42, 0.14, 0.88, 0.065],
  ];
  posOjos.forEach(([x, y, z, r], i) => {
    const o = bola(negro, r, [x, y, z]);
    cuerpo.add(o);
    ojos.push(o);
    const b = bola(i < 2 ? brillo : brilloLuna, r * 0.38, [x + r * 0.3, y + r * 0.35, z + r * 0.75]);
    cuerpo.add(b);
  });

  // patas: 4 por lado, de adelante hacia atrás
  const patas: Pata[] = [];
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const raiz = new THREE.Group();
      raiz.position.set(lado * 0.45, 0.05, 0.62 - i * 0.22);
      const ang = lado > 0 ? -(0.9 - 0.55 * i) : Math.PI + (0.9 - 0.55 * i);
      raiz.rotation.y = ang; // hacia afuera, abiertas en abanico
      const muslo = new THREE.Group();
      muslo.rotation.z = 0.85; // sube
      raiz.add(muslo);
      const m1 = palo(cafeOsc, 0.075, 1.35);
      m1.rotation.z = -Math.PI / 2;
      muslo.add(m1);
      const canilla = new THREE.Group();
      canilla.position.set(1.35, 0, 0);
      canilla.rotation.z = -2.0; // baja
      muslo.add(canilla);
      canilla.add(bola(coyuntura, 0.11, [0, 0, 0]));
      const m2 = palo(cafeOsc, 0.06, 1.7);
      m2.rotation.z = -Math.PI / 2;
      canilla.add(m2);
      canilla.add(bola(coyuntura, 0.08, [0.85, 0, 0]));
      // pelitos
      for (let k = 0; k < 4; k++) {
        const pe = palo(cafeOsc, 0.012, 0.22);
        pe.position.set(0.3 + k * 0.35, 0.04, 0);
        pe.rotation.z = -0.5;
        canilla.add(pe);
      }
      cuerpo.add(raiz);
      patas.push({ raiz, muslo, canilla, lado, i });
    }
  }
  ponerContorno(grupo, materialContorno(estudio, 2.5));

  /** k: 0 quieta, 1 caminando; levanta: pata delantera derecha arriba (0–1); agarra: patas recogidas (0–1) */
  const animar = (tm: number, camina = 0, levanta = 0, agarra = 0) => {
    patas.forEach((p) => {
      const fase = (p.i % 2 === 0 ? 0 : Math.PI) + (p.lado > 0 ? Math.PI : 0);
      const paso = Math.sin(tm * 14 + fase) * 0.25 * camina;
      p.raiz.rotation.x = 0;
      p.muslo.rotation.z = 0.85 + Math.max(0, paso) * 0.8 - agarra * 0.5;
      p.canilla.rotation.z = -2.0 + agarra * 0.9;
      p.muslo.rotation.y = paso * 0.6;
      if (p.lado > 0 && p.i === 0) {
        p.muslo.rotation.z += levanta * 1.0;
        p.canilla.rotation.z += levanta * 1.3;
        p.muslo.rotation.y += levanta * 0.6;
      }
    });
  };
  animar(0);
  return { grupo, cuerpo, patas, ojos, animar };
};

/** mosquito flaco de patas largas; unidades: cuerpo de ~1 de largo, cabeza hacia +z */
export const crearMosquito = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const gris = toon(estudio, '#5A5560');
  const oscuro = toon(estudio, '#2C2830');
  grupo.add(bola(gris, 0.16, [0, 0, -0.35], [1, 1, 3.2]));
  grupo.add(bola(oscuro, 0.17, [0, 0.03, 0.2], [1, 1, 1.2]));
  grupo.add(bola(oscuro, 0.12, [0, 0.03, 0.45]));
  const pico = palo(oscuro, 0.02, 0.4);
  pico.rotation.x = Math.PI / 2 + 0.4;
  pico.position.set(0, 0, 0.52);
  grupo.add(pico);
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const p = palo(oscuro, 0.015, 0.9);
      p.position.set(lado * 0.08, -0.05, 0.25 - i * 0.18);
      p.rotation.z = lado * (2.4 + i * 0.12);
      p.rotation.x = (i - 1) * 0.5;
      grupo.add(p);
    }
  }
  const alaMat = new THREE.MeshBasicMaterial({ color: '#DDE6FF', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });
  const alas: THREE.Mesh[] = [];
  for (const lado of [-1, 1]) {
    const a = new THREE.Mesh(esferaGeo, alaMat);
    a.scale.set(0.38, 0.02, 0.12);
    const piv = new THREE.Group();
    piv.position.set(lado * 0.1, 0.12, 0.12);
    a.position.set(lado * 0.36, 0, 0);
    piv.add(a);
    grupo.add(piv);
    alas.push(a);
  }
  // rayitas de zumbido
  const rayaMat = new THREE.LineBasicMaterial({ color: '#E8EEFF', transparent: true, opacity: 0.8 });
  const rayas = new THREE.Group();
  for (const lado of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const pts: THREE.Vector3[] = [];
      for (let j = 0; j <= 8; j++) {
        const a = -0.9 + (j / 8) * 1.8;
        const r = 0.75 + k * 0.2;
        pts.push(new THREE.Vector3(lado * Math.cos(a) * r * 0.6, 0.15 + Math.sin(a) * r * 0.5, -0.05));
      }
      rayas.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), rayaMat));
    }
  }
  grupo.add(rayas);
  ponerContorno(grupo, materialContorno(estudio, 2));
  const animar = (t: number) => {
    alas.forEach((a, i) => {
      const piv = a.parent!;
      piv.rotation.z = (i === 0 ? 1 : -1) * Math.sin(t * 90) * 0.5;
    });
    rayas.children.forEach((r, k) => ((r as THREE.Line).visible = Math.floor(t * 20 + k) % 2 === 0));
  };
  return { grupo, animar };
};
