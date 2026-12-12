// Corredor techado de una casa de campo, de noche (lugar propio de "aranas"): piso de barro, pared encalada, viga sobre
// la hamaca, morillos (los que se ven del lado abierto dejan ver el cielo), hamaca de rayas, ventana con mosquitero,
// macetas, barandal, campo con cerros, árboles, estrellas y una luna grande. Un foco desnudo con polillas.
import * as THREE from 'three';
import { cajaRedonda } from '../../_base/motor/formas';
import { materialContorno, ponerContorno, toon, type crearEstudio } from '../../_base/motor/toon';
import { azar, halo, texturaRadial, type P3 } from './util';

type Estudio = ReturnType<typeof crearEstudio>;

// medidas que usan los demás archivos
export const VIGA = { y: 2.5, z: -0.3, alto: 0.16, ancho: 0.14 }; // viga a lo largo de x, sobre la hamaca
export const VIGA_ARRIBA = VIGA.y + VIGA.alto / 2; // 2.58
export const HILO_X = 0.3; // de aquí cuelga la araña (sobre la boca de Tilo)
export const ANCLA_A: P3 = [-1.5, 1.55, -0.3]; // pilar
export const ANCLA_B: P3 = [1.85, 1.55, -0.3]; // pared
export const FOCO: P3 = [-0.95, 2.12, -1.45];
export const LUNA: P3 = [-7, 24, 30];
const HUNDE = 0.93;

/** altura de la tela de la hamaca en x (centro de la tela) */
export const alturaHamaca = (x: number) => {
  const u = (x - ANCLA_A[0]) / (ANCLA_B[0] - ANCLA_A[0]);
  return ANCLA_A[1] - HUNDE * Math.sin(Math.PI * Math.min(1, Math.max(0, u)));
};

const basico = (color: string, op = 1) =>
  new THREE.MeshBasicMaterial({ color, transparent: op < 1, opacity: op, toneMapped: false, depthWrite: op >= 1 });

export const crearCorredor = (estudio: Estudio, scene: THREE.Scene) => {
  const raiz = new THREE.Group();
  scene.add(raiz);
  const contorno = materialContorno(estudio, 3);
  const conContorno = new THREE.Group();
  raiz.add(conContorno);

  // ---- cielo y campo (sin luz propia: colores de noche) ----
  const cielo = new THREE.Mesh(
    new THREE.SphereGeometry(80, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { uFrio: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader:
        'varying vec3 vP; uniform float uFrio; void main(){ float h = clamp(vP.y*1.6, 0.0, 1.0); vec3 a = vec3(0.16,0.17,0.33); vec3 b = vec3(0.05,0.06,0.15); vec3 c = mix(a,b,h); c = mix(c, vec3(0.10,0.14,0.26), uFrio*0.6); gl_FragColor = vec4(c,1.0); }',
    }),
  );
  raiz.add(cielo);
  const estrellasGeo = new THREE.BufferGeometry();
  const pts: number[] = [];
  for (let i = 0; i < 420; i++) {
    const a = azar(i) * Math.PI * 2;
    const e = 0.08 + azar(i + 900) * 1.3;
    pts.push(Math.cos(a) * Math.cos(e) * 70, Math.sin(e) * 70, Math.sin(a) * Math.cos(e) * 70);
  }
  estrellasGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const estrellas = new THREE.Points(estrellasGeo, new THREE.PointsMaterial({ color: '#E6ECFF', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.85 }));
  raiz.add(estrellas);

  // luna con halo
  const txLuna = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#F4EFD9';
    g.beginPath();
    g.arc(128, 128, 126, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(176,170,160,0.55)';
    [[90, 95, 26], [160, 80, 16], [150, 160, 34], [80, 170, 14], [118, 128, 10]].forEach(([x, y, r]) => {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    });
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  })();
  const luna = new THREE.Sprite(new THREE.SpriteMaterial({ map: txLuna, toneMapped: false, depthWrite: false }));
  luna.scale.set(7, 7, 1);
  luna.position.set(...LUNA);
  raiz.add(luna);
  const txHalo = texturaRadial([
    [0, 'rgba(255,255,255,1)'],
    [0.25, 'rgba(255,255,255,0.45)'],
    [1, 'rgba(255,255,255,0)'],
  ]);
  const haloLuna = new THREE.Sprite(new THREE.SpriteMaterial({ map: txHalo, color: '#9FB4FF', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  haloLuna.scale.set(26, 26, 1);
  haloLuna.position.set(LUNA[0], LUNA[1], LUNA[2] + 0.5);
  raiz.add(haloLuna);

  // cerros y árboles en silueta (morado oscuro, nunca negro)
  const cerroMat = basico('#2B2550');
  const cerroMat2 = basico('#211D40');
  [[-30, 34, 22, 9], [-5, 40, 28, 12], [24, 36, 22, 10], [40, 30, 14, 6]].forEach(([x, z, r, h], i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), i % 2 ? cerroMat : cerroMat2);
    m.scale.set(r, h, 6);
    m.position.set(x, -2.5, z);
    raiz.add(m);
  });
  const campo = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), basico('#1D2236'));
  campo.rotation.x = -Math.PI / 2;
  campo.position.set(0, -0.6, 0);
  raiz.add(campo);
  const arbolMat = basico('#17152E');
  for (let i = 0; i < 9; i++) {
    const x = -14 + i * 3.6 + azar(i + 40) * 2;
    const z = 9 + azar(i + 50) * 9;
    const h = 2.2 + azar(i + 60) * 2.4;
    const copa = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), arbolMat);
    copa.scale.set(h * 0.45, h * 0.5, h * 0.45);
    copa.position.set(x, h * 0.75, z);
    raiz.add(copa);
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, h * 0.6, 6), arbolMat);
    tronco.position.set(x, h * 0.25 - 0.5, z);
    raiz.add(tronco);
  }

  // ---- el corredor ----
  const barro = toon(estudio, '#8C4A35', { cuadro: 0.42, color2: '#7A3F2D' });
  cajaRedonda(barro, [7.5, 0.12, 3.3], 0.02, [0, -0.06, -0.45], conContorno);
  const cal = toon(estudio, '#6B6690');
  cajaRedonda(cal, [7.5, 3.3, 0.2], 0.03, [0, 1.6, -2.2], conContorno);
  cajaRedonda(cal, [0.2, 3.3, 2.2], 0.03, [1.98, 1.6, -1.1], conContorno); // pared donde se amarra la hamaca
  const madera = toon(estudio, '#5E3C2A');
  const maderaOsc = toon(estudio, '#45291C');
  // viga sobre la hamaca y morillos encima
  cajaRedonda(madera, [4.2, VIGA.alto, VIGA.ancho], 0.02, [0.1, VIGA.y, VIGA.z], conContorno);
  [-2.55, -1.75, -0.95, -0.15, 0.65, 1.45].forEach((x) => {
    cajaRedonda(maderaOsc, [0.12, 0.15, 3.4], 0.02, [x, VIGA_ARRIBA + 0.075, -0.55], conContorno);
  });
  // tejado solo sobre la parte de atrás (de adelante se ve el cielo entre morillos)
  cajaRedonda(toon(estudio, '#5A2E22'), [7.5, 0.06, 1.0], 0.01, [0, VIGA_ARRIBA + 0.19, -1.72], conContorno);
  // pilar de la hamaca y postes del frente
  cajaRedonda(madera, [0.2, VIGA.y, 0.2], 0.03, [ANCLA_A[0], VIGA.y / 2, ANCLA_A[2]], conContorno);
  [-2.6, 1.85].forEach((x) => cajaRedonda(madera, [0.18, 2.6, 0.18], 0.03, [x, 1.3, 1.05], conContorno));
  cajaRedonda(madera, [5, 0.14, 0.14], 0.02, [-0.4, 2.52, 1.05], conContorno);
  // barandal
  cajaRedonda(madera, [4.6, 0.08, 0.1], 0.02, [-0.4, 0.9, 1.05], conContorno);
  cajaRedonda(madera, [4.6, 0.06, 0.08], 0.02, [-0.4, 0.12, 1.05], conContorno);
  for (let x = -2.4; x <= 1.7; x += 0.28) cajaRedonda(maderaOsc, [0.05, 0.8, 0.05], 0.01, [x, 0.5, 1.05], conContorno);

  // ventana con mosquitero
  cajaRedonda(maderaOsc, [1.1, 0.9, 0.06], 0.02, [0.3, 1.55, -2.09], conContorno);
  const txMalla = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#121833';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(150,160,200,0.35)';
    g.lineWidth = 1;
    for (let i = 0; i < 256; i += 6) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 256);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i);
      g.lineTo(256, i);
      g.stroke();
    }
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  })();
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.74), new THREE.MeshBasicMaterial({ map: txMalla, toneMapped: false }));
  malla.position.set(0.3, 1.55, -2.055);
  raiz.add(malla);
  cajaRedonda(maderaOsc, [0.04, 0.74, 0.04], 0.01, [0.3, 1.55, -2.04], conContorno);

  // macetas con plantas oscuras
  const barroMaceta = toon(estudio, '#9A4B30');
  const hoja = toon(estudio, '#2D4A3A');
  const hoja2 = toon(estudio, '#24402F');
  ([[-2.5, -1.75], [1.45, -1.8], [-2.3, 0.75]] as [number, number][]).forEach(([x, z], i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.36, 16), barroMaceta);
    m.position.set(x, 0.18, z);
    conContorno.add(m);
    for (let k = 0; k < 6; k++) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), k % 2 ? hoja : hoja2);
      const a = (k / 6) * Math.PI * 2 + i;
      h.scale.set(0.07, 0.32 + azar(k + i * 7) * 0.15, 0.04);
      h.position.set(x + Math.cos(a) * 0.1, 0.55 + azar(k + 3) * 0.1, z + Math.sin(a) * 0.1);
      h.rotation.set(Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5);
      conContorno.add(h);
    }
  });

  // ---- hamaca de rayas (naranja quemado y morado) ----
  const hamaca = new THREE.Group();
  raiz.add(hamaca);
  const rayas = ['#C0612C', '#4E3470', '#C0612C', '#E08A3C', '#4E3470', '#C0612C', '#4E3470', '#C0612C'];
  const U0 = 0.16;
  const U1 = 0.84;
  const ancho = (u: number) => 0.4 * Math.pow(Math.max(0, Math.sin((Math.PI * (u - U0)) / (U1 - U0))), 0.55);
  const puntoTela = (u: number, v: number): P3 => {
    const x = ANCLA_A[0] + (ANCLA_B[0] - ANCLA_A[0]) * u;
    const w = ancho(u);
    return [x, alturaHamaca(x) + 0.28 * v * v * (w / 0.4), ANCLA_A[2] + v * w];
  };
  rayas.forEach((col, k) => {
    const v0 = -1 + (2 * k) / rayas.length;
    const v1 = -1 + (2 * (k + 1)) / rayas.length;
    const nu = 40;
    const nv = 3;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= nu; i++) {
      for (let j = 0; j <= nv; j++) {
        pos.push(...puntoTela(U0 + ((U1 - U0) * i) / nu, v0 + ((v1 - v0) * j) / nv));
      }
    }
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        const a = i * (nv + 1) + j;
        const b = a + nv + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mat = toon(estudio, col) as THREE.Material;
    mat.side = THREE.DoubleSide;
    hamaca.add(new THREE.Mesh(g, mat));
  });
  // cuerdas de las puntas a los amarres
  const cuerdaMat = toon(estudio, '#D9C9A8');
  const cuerda = (a: P3, b: P3, r = 0.008) => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, va.distanceTo(vb), 6), cuerdaMat);
    m.position.copy(va).add(vb).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
    return m;
  };
  for (const [u, ancla] of [[U0, ANCLA_A], [U1, ANCLA_B]] as [number, P3][]) {
    for (let k = -2; k <= 2; k++) {
      hamaca.add(cuerda(puntoTela(u + (u < 0.5 ? 0.02 : -0.02), k / 2.2), ancla));
    }
  }
  // almohada y cobija de cuadros
  const almohada = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), toon(estudio, '#B7B3D6'));
  almohada.scale.set(0.13, 0.06, 0.2);
  almohada.position.set(0.62, alturaHamaca(0.62) + 0.06, ANCLA_A[2]);
  almohada.rotation.z = 0.25;
  hamaca.add(almohada);
  const cobija = toon(estudio, '#3F6C8E', { cuadro: 0.07, color2: '#7FA6C4' });
  cajaRedonda(cobija, [0.6, 0.12, 0.52], 0.05, [-0.42, alturaHamaca(-0.42) + 0.17, ANCLA_A[2]], hamaca);
  ponerContorno(hamaca, contorno);

  // ---- foco desnudo y polillas ----
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, VIGA_ARRIBA + 0.1 - FOCO[1], 6), toon(estudio, '#1E1A22'));
  cable.position.set(FOCO[0], (VIGA_ARRIBA + 0.1 + FOCO[1]) / 2 + 0.04, FOCO[2]);
  raiz.add(cable);
  const foco = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), basico('#FFE7A0'));
  foco.position.set(...FOCO);
  raiz.add(foco);
  const casquillo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10), toon(estudio, '#3A3530'));
  casquillo.position.set(FOCO[0], FOCO[1] + 0.07, FOCO[2]);
  raiz.add(casquillo);
  const txSuave = texturaRadial([
    [0, 'rgba(255,255,255,1)'],
    [0.35, 'rgba(255,255,255,0.35)'],
    [1, 'rgba(255,255,255,0)'],
  ]);
  const haloFoco = new THREE.Sprite(new THREE.SpriteMaterial({ map: txSuave, color: '#FFB347', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  haloFoco.scale.set(0.9, 0.9, 1);
  haloFoco.position.set(...FOCO);
  raiz.add(haloFoco);
  // charcos de luz ámbar en piso y pared
  const charcoPiso = halo(txSuave, '#C9772E', 3.2, 0.55);
  charcoPiso.rotation.x = -Math.PI / 2;
  charcoPiso.position.set(FOCO[0], 0.006, FOCO[2] + 0.4);
  raiz.add(charcoPiso);
  const charcoPared = halo(txSuave, '#C9772E', 2.6, 0.5);
  charcoPared.position.set(FOCO[0], 1.8, -2.09);
  raiz.add(charcoPared);
  // luz de luna fría que entra por el frente
  const charcoLuna = halo(txSuave, '#5B6FC0', 4.5, 0.35);
  charcoLuna.rotation.x = -Math.PI / 2;
  charcoLuna.position.set(0.4, 0.005, 0.7);
  raiz.add(charcoLuna);

  const polillaMat = toon(estudio, '#B8AE98');
  const polillas = [0, 1, 2].map(() => {
    const g = new THREE.Group();
    const alas: THREE.Mesh[] = [];
    for (const lado of [-1, 1]) {
      const a = new THREE.Mesh(new THREE.CircleGeometry(0.035, 3), polillaMat);
      a.position.x = lado * 0.025;
      a.rotation.x = -Math.PI / 2;
      const piv = new THREE.Group();
      piv.add(a);
      g.add(piv);
      alas.push(a);
    }
    const c = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), toon(estudio, '#8A7F6A'));
    c.scale.set(0.012, 0.012, 0.03);
    g.add(c);
    raiz.add(g);
    return { g, alas };
  });

  // ---- telarañas (hilos que tiemblan) ----
  type Tela = { lineas: THREE.LineSegments; base: Float32Array };
  const telaMat = new THREE.LineBasicMaterial({ color: '#C8D2F0', transparent: true, opacity: 0.75 });
  const crearTela = (centro: P3, ejes: [THREE.Vector3, THREE.Vector3], r: number, semilla: number): Tela => {
    const seg: number[] = [];
    const radios = 9;
    const vueltas = 6;
    const p = (a: number, d: number) => {
      const v = new THREE.Vector3(...centro).addScaledVector(ejes[0], Math.cos(a) * d).addScaledVector(ejes[1], Math.sin(a) * d);
      return [v.x, v.y, v.z];
    };
    for (let i = 0; i < radios; i++) {
      const a = (i / radios) * Math.PI * 0.5 + azar(semilla + i) * 0.1;
      seg.push(...p(a, 0), ...p(a, r * (0.8 + azar(i + semilla * 3) * 0.3)));
    }
    for (let k = 1; k <= vueltas; k++) {
      for (let i = 0; i < radios - 1; i++) {
        const a0 = (i / radios) * Math.PI * 0.5;
        const a1 = ((i + 1) / radios) * Math.PI * 0.5;
        const d = (r * k) / (vueltas + 1);
        seg.push(...p(a0, d * (0.9 + azar(i * k + semilla) * 0.2)), ...p(a1, d * (0.9 + azar(i * k + semilla + 1) * 0.2)));
      }
    }
    // hilos sueltos, enredados
    for (let i = 0; i < 8; i++) {
      seg.push(...p(azar(i + 70 + semilla) * 1.6, azar(i + 80) * r), ...p(azar(i + 90 + semilla) * 1.6, azar(i + 99) * r * 1.1));
    }
    const g = new THREE.BufferGeometry();
    const arr = new Float32Array(seg);
    g.setAttribute('position', new THREE.BufferAttribute(arr.slice(), 3));
    const lineas = new THREE.LineSegments(g, telaMat);
    raiz.add(lineas);
    return { lineas, base: arr };
  };
  const X = new THREE.Vector3(1, 0, 0);
  const Y = new THREE.Vector3(0, 1, 0);
  const Z = new THREE.Vector3(0, 0, 1);
  // rincón entre la viga y el morillo, donde Tilo se agarra; y la grande del rincón de la pared, junto al foco
  const telas = [
    crearTela([-0.09, VIGA_ARRIBA + 0.15, VIGA.z + 0.07], [X, Y.clone().multiplyScalar(-1)], 0.15, 3),
    crearTela([-0.09, VIGA_ARRIBA + 0.15, VIGA.z + 0.07], [Z, Y.clone().multiplyScalar(-1)], 0.13, 7),
    crearTela([-0.2, VIGA_ARRIBA + 0.14, -2.1], [X, Y.clone().multiplyScalar(-1)], 0.45, 11),
  ];

  // hilo de la araña
  const hilo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6), basico('#E9EEFF'));
  raiz.add(hilo);
  const ponerHilo = (arriba: P3, abajo: P3, grueso = 0.0022) => {
    const va = new THREE.Vector3(...arriba);
    const vb = new THREE.Vector3(...abajo);
    const l = Math.max(0.0001, va.distanceTo(vb));
    hilo.visible = l > 0.003;
    hilo.scale.set(grueso, l, grueso);
    hilo.position.copy(va).add(vb).multiplyScalar(0.5);
    hilo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  };

  ponerContorno(conContorno, contorno);

  /** tm: reloj del mundo; temblor: 0–1 de la telaraña; frio: 0–1 del congelado */
  const actualizar = (tm: number, t: number, temblor: number, frio: number, vaiven: number) => {
    hamaca.position.set(0, 0, 0);
    hamaca.rotation.set(0, 0, 0);
    const eje = new THREE.Vector3(1, 0, 0);
    const piv = new THREE.Vector3(0, ANCLA_A[1], ANCLA_A[2]);
    hamaca.position.copy(piv).sub(piv.clone().applyAxisAngle(eje, vaiven));
    hamaca.rotation.x = vaiven;
    (cielo.material as THREE.ShaderMaterial).uniforms.uFrio.value = frio;
    const parpadeo = 0.92 + 0.08 * Math.sin(tm * 23) * Math.sin(tm * 7.3);
    (haloFoco.material as THREE.SpriteMaterial).opacity = 0.9 * parpadeo * (1 - frio * 0.6);
    (charcoPiso.material as THREE.MeshBasicMaterial).opacity = 0.55 * parpadeo * (1 - frio * 0.7);
    (charcoPared.material as THREE.MeshBasicMaterial).opacity = 0.5 * parpadeo * (1 - frio * 0.7);
    (foco.material as THREE.MeshBasicMaterial).color.set(frio > 0.5 ? '#C9D2F0' : '#FFE7A0');
    polillas.forEach(({ g, alas }, i) => {
      const a = tm * (2.2 + i * 0.7) + i * 2.1;
      g.position.set(FOCO[0] + Math.cos(a) * (0.16 + i * 0.05), FOCO[1] + Math.sin(a * 1.7) * 0.08, FOCO[2] + Math.sin(a) * (0.16 + i * 0.05));
      g.rotation.y = -a;
      alas.forEach((al, k) => ((al.parent as THREE.Group).rotation.z = (k ? 1 : -1) * Math.sin(tm * 40 + i) * 0.7));
    });
    telas.forEach(({ lineas, base }, k) => {
      const pos = lineas.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < base.length; i += 3) {
        const f = Math.sin(t * 31 + i * 0.37 + k) * temblor * 0.006;
        pos.setXYZ(i / 3, base[i] + f, base[i + 1] + f * 0.7, base[i + 2] - f * 0.5);
      }
      pos.needsUpdate = true;
    });
  };

  return { raiz, hamaca, luna, haloLuna, ponerHilo, actualizar };
};
