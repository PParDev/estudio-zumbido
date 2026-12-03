// Tu coche: sedán cuadrado de los 90, gris, sin marca ni logo, con golpe en la puerta del conductor y placa ZMB-2306.
// Local: origen al centro en el piso, la trompa ve a +z, el volante en +x. Adentro va Alguien (solo en −4).
import * as THREE from 'three';
import { base, material, type Comunes, lin } from './materiales';
import { texturaGolpe, texturaPlaca } from './impresos';

type V = [number, number, number];

export const caja = (g: THREE.Object3D, m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
  const me = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m);
  me.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  g.add(me);
  return me;
};

export const plano = (g: THREE.Object3D, m: THREE.Material, w: number, h: number, pos: V, rot: V) => {
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  me.position.set(...pos);
  me.rotation.set(...rot);
  g.add(me);
  return me;
};

const cuadrilatero = (g: THREE.Object3D, m: THREE.Material, a: V, b: V, c: V, d: V) => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...d], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, m));
};

const barra = (g: THREE.Object3D, m: THREE.Material, a: V, b: V, w: number, d: number) => {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, A.distanceTo(B) + 0.02, d), m);
  me.position.copy(A).add(B).multiplyScalar(0.5);
  me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
  g.add(me);
};

export const crearCoche = (c: Comunes, familia: string, aniso: number) => {
  const g = new THREE.Group();
  const uPolvo = { value: 0 };
  const uCabina = { value: 0 };
  const uFaro = { value: 0 };
  const uVidrio = { value: 0.75 };
  const lamina = base(c, '#85898c', 5, 0, uPolvo);
  const negro = base(c, '#1b1c1e', 5, 0, uPolvo);
  const goma = base(c, '#121213', 5, 0, uPolvo);
  const raya = base(c, '#0c0c0d');
  const tela = base(c, '#8b8474', 0, 1);
  const oscuro = base(c, '#17171a', 0, 1);
  const cromo = base(c, '#9a9d9e', 5, 0, uPolvo);
  const vidrio = material('VIDRIO', c, { uAlpha: uVidrio, uPolvo }, { transparent: true, depthWrite: false, side: THREE.DoubleSide });

  // ── cuerpo: perfil lateral extruido, con los arcos de las llantas recortados
  const perfil: Array<[number, number]> = [[2.12, 0.26], [2.2, 0.5], [2.17, 0.75], [2.06, 0.8], [0.95, 0.89], [-1.4, 0.92], [-2.12, 0.89], [-2.2, 0.8], [-2.2, 0.4], [-2.12, 0.26]];
  const ARCOS = [-1.32, 1.36];
  for (const cz of ARCOS) for (let i = 0; i <= 12; i++) perfil.push([cz - 0.37 * Math.cos((i / 12) * Math.PI), 0.28 + 0.37 * Math.sin((i / 12) * Math.PI)]);
  const forma = new THREE.Shape(perfil.map(([x, y]) => new THREE.Vector2(x, y)));
  const W = 1.62;
  const cuerpo = new THREE.ExtrudeGeometry(forma, { depth: W, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.035, bevelSegments: 2, curveSegments: 4 });
  cuerpo.translate(0, 0, -W / 2);
  cuerpo.rotateY(-Math.PI / 2);
  g.add(new THREE.Mesh(cuerpo, lamina));
  const X = W / 2 + 0.036; // costado
  caja(g, raya, -0.74, 0.74, 0.2, 0.6, -2.0, 2.0); // bajos oscuros

  // ── llantas
  const llantas: THREE.Mesh[] = [];
  for (const cz of ARCOS)
    for (const s of [-1, 1]) {
      const ll = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 28), goma);
      ll.rotation.z = Math.PI / 2;
      ll.position.set(s * 0.74, 0.3, cz);
      const tapa = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.02, 20), cromo);
      tapa.position.y = -s * 0.102;
      ll.add(tapa);
      g.add(ll);
      llantas.push(ll);
    }

  // ── toldo, postes y vidrios
  const P = (s: number): Record<'wb' | 'wt' | 'bb' | 'bt' | 'rt' | 'rb', V> => ({
    wb: [s * 0.78, 0.89, 0.95],
    wt: [s * 0.63, 1.36, 0.28],
    bb: [s * 0.8, 0.91, -0.34],
    bt: [s * 0.63, 1.36, -0.34],
    rt: [s * 0.61, 1.36, -0.88],
    rb: [s * 0.76, 0.91, -1.42],
  });
  caja(g, lamina, -0.64, 0.64, 1.352, 1.39, -0.9, 0.3);
  /** Pieza pegada al costado: de `adentro` a `afuera` metros de la lámina. */
  const alCostado = (m: THREE.Material, s: number, afuera: number, y0: number, y1: number, z0: number, z1: number) =>
    caja(g, m, s > 0 ? X - 0.01 : -X - afuera, s > 0 ? X + afuera : -X + 0.01, y0, y1, z0, z1);
  for (const s of [-1, 1]) {
    const p = P(s);
    barra(g, lamina, p.wb, p.wt, 0.05, 0.06);
    barra(g, negro, p.bb, p.bt, 0.035, 0.07);
    barra(g, lamina, p.rb, p.rt, 0.06, 0.2);
    cuadrilatero(g, vidrio, p.wb, p.bb, p.bt, p.wt);
    cuadrilatero(g, vidrio, p.bb, p.rb, p.rt, p.bt);
    alCostado(negro, s, 0.012, 0.47, 0.52, -0.9, 0.95); // moldura
    for (const z of [0.92, -0.34, -1.2]) alCostado(raya, s, 0.002, 0.34, 0.89, z - 0.004, z + 0.004); // puertas
    for (const z of [-0.18, -1.02]) alCostado(negro, s, 0.022, 0.765, 0.8, z - 0.09, z + 0.09); // jaladeras
    caja(g, negro, s > 0 ? 0.82 : -1.0, s > 0 ? 1.0 : -0.82, 0.92, 1.03, 0.6, 0.7); // espejo
  }
  const izq = P(-1);
  const der = P(1);
  cuadrilatero(g, vidrio, izq.wb, der.wb, der.wt, izq.wt);
  cuadrilatero(g, vidrio, der.rb, izq.rb, izq.rt, der.rt);

  // ── chapa de la puerta del conductor
  const chapa = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.012, 24), cromo);
  chapa.rotation.z = Math.PI / 2;
  chapa.position.set(X + 0.006, 0.72, -0.27);
  g.add(chapa);
  caja(g, raya, X + 0.011, X + 0.0135, 0.7185, 0.7215, -0.278, -0.262);

  // ── golpe en la puerta del conductor
  const uGolpe = { value: 0 };
  const golpe = material('IMPRESO', c, { map: { value: texturaGolpe() }, uPolvo: uGolpe }, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  plano(g, golpe, 0.72, 0.42, [X + 0.014, 0.6, 0.3], [0, Math.PI / 2, 0]);

  // ── frente: parrilla, faros, defensa, placa
  const faro = material('BRILLO', c, { uColor: { value: lin('#fff3d8') }, uEmis: uFaro, uForma: { value: 0 } });
  for (const s of [-1, 1]) {
    caja(g, negro, s * 0.6 - 0.21, s * 0.6 + 0.21, 0.54, 0.72, 2.16, 2.222);
    caja(g, faro, s * 0.6 - 0.18, s * 0.6 + 0.18, 0.56, 0.7, 2.2, 2.228);
  }
  caja(g, raya, -0.38, 0.38, 0.56, 0.7, 2.17, 2.222);
  for (let i = 0; i < 4; i++) caja(g, negro, -0.37, 0.37, 0.575 + i * 0.034, 0.585 + i * 0.034, 2.2, 2.23);
  caja(g, negro, -0.86, 0.86, 0.3, 0.49, 2.08, 2.28);
  const uPlaca = { value: 0 };
  plano(g, material('IMPRESO', c, { map: { value: texturaPlaca(familia, aniso) }, uPolvo: uPlaca }), 0.36, 0.18, [0, 0.41, 2.287], [0, 0, 0]);

  // ── interior
  caja(g, oscuro, -0.74, 0.74, 0.9, 0.925, -1.3, 0.85);
  caja(g, oscuro, -0.72, 0.72, 0.9, 0.965, 0.5, 0.84);
  plano(g, tela, 1.24, 1.16, [0, 1.35, -0.3], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) {
    caja(g, tela, s * 0.36 - 0.22, s * 0.36 + 0.22, 0.9, 1.1, -0.52, -0.4);
    caja(g, tela, s * 0.36 - 0.12, s * 0.36 + 0.12, 1.13, 1.22, -0.5, -0.42);
  }
  caja(g, tela, -0.62, 0.62, 0.9, 1.08, -1.2, -1.02);
  const resplandor = material('BRILLO', c, { uColor: { value: new THREE.Color(1.0, 0.6, 0.16) }, uEmis: uCabina, uForma: { value: 1 } }, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  plano(g, resplandor, 1.3, 0.44, [0, 1.13, -0.95], [0, 0, 0]);
  const uFoco = { value: 0 };
  caja(g, material('BRILLO', c, { uColor: { value: new THREE.Color(1.0, 0.82, 0.42) }, uEmis: uFoco, uForma: { value: 0 } }), -0.07, 0.07, 1.325, 1.35, -0.2, -0.1);
  const volante = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.014, 8, 32), oscuro);
  volante.position.set(0.36, 1.0, 0.36);
  volante.rotation.x = -0.45;
  g.add(volante);

  // ── Alguien: silueta, sin cara
  const alguien = new THREE.Group();
  const silueta = new THREE.MeshBasicMaterial({ color: 0x020202 });
  const torno = (pts: Array<[number, number]>, aplanar: number) => {
    const geo = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(40), 28);
    geo.scale(1, 1, aplanar);
    return new THREE.Mesh(geo, silueta);
  };
  alguien.add(torno([[0.15, 0.85], [0.18, 0.98], [0.215, 1.06], [0.19, 1.115], [0.07, 1.145], [0.05, 1.16], [0.001, 1.17]], 0.5));
  alguien.add(torno([[0.001, 1.14], [0.045, 1.15], [0.07, 1.19], [0.078, 1.245], [0.07, 1.295], [0.04, 1.325], [0.001, 1.332]], 1.1));
  for (const s of [-1, 1]) {
    const cv = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.2, 1.07, 0), new THREE.Vector3(s * 0.23, 0.93, 0.2), new THREE.Vector3(s * 0.13, 1.03, 0.46)]);
    alguien.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 20, 0.035, 8), silueta));
  }
  alguien.position.set(0.36, 0, -0.14);
  g.add(alguien);

  const sombra = plano(g, material('SOMBRA', c, {}, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 2.3, 5.0, [0, 0.004, 0], [-Math.PI / 2, 0, 0]);

  return {
    grupo: g,
    X,
    /** polvo 0–1, llantas bajas, luz de cabina, faros, quién va adentro. */
    poner: (e: { polvo: number; bajas: boolean; cabina: number; faros: number; alguien: boolean; vibra: number }) => {
      uPolvo.value = e.polvo;
      uPlaca.value = e.polvo * 0.7;
      uGolpe.value = e.polvo * 0.5;
      uCabina.value = e.cabina * 0.75;
      uFoco.value = e.cabina * 1.3;
      uFaro.value = e.faros * 4;
      uVidrio.value = 0.72 - 0.66 * e.cabina;
      alguien.visible = e.alguien;
      g.position.y = (e.bajas ? -0.05 : 0) + e.vibra;
      sombra.position.y = 0.004 - g.position.y;
      for (const l of llantas) l.scale.set(e.bajas ? 1.12 : 1, 1, e.bajas ? 1.06 : 1);
    },
  };
};
