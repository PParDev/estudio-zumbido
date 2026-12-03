// Geometría de la sala de espera según plano-del-lugar.md: muros con huecos, ventanillas, columnas, 1596 asientos
// instanciados, dispensador, pantalla de turnos y las 4 hojas. Todo con los materiales de luz plana.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { lin, material, type Comunes } from './materiales';
import { PLANO_HOJA } from './hojas';

const deg = Math.PI / 180;
const u = (v: THREE.Color | number | THREE.Texture | number[]) => ({ value: v });

export const VENTANILLAS_Z = [-4.2, -6.6, -9.0, -11.4, -13.8, -16.2, -18.6, -21.0, -26.4, -28.8, -31.2, -33.6, -36.0];

export type Lugar = {
  grupo: THREE.Group;
  pantalla: THREE.ShaderMaterial;
  /** Lo que se mueve en la escena además de la pantalla (piloto: la persiana de la ventanilla 3). */
  actualizar: (t: number) => void;
  desechar: () => void;
};

/**
 * Opciones por versión. Sin opciones sale el lugar de la de 55 s, tal cual.
 * `hueco` (piloto 90 s, plano-del-lugar-90.md): todas las ventanillas con hueco para papeles de 10 cm al pie del
 * vidrio (sin ranura), cuarto de atrás negro y persiana de lamas instanciada; solo se mueve la de `ventanilla`.
 */
export type OpcionesLugar = {
  hueco?: { ventanilla: number; altoPersiana: (t: number) => number };
};

export const construirLugar = (c: Comunes, mapas: { hojas: THREE.Texture[]; placas: THREE.Texture }, opciones: OpcionesLugar = {}): Lugar => {
  const g = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, f?: (m: THREE.Mesh) => void) => {
    const m = new THREE.Mesh(geo, mat);
    f?.(m);
    m.frustumCulled = false;
    g.add(m);
    geos.push(geo);
    return m;
  };
  const mk = <T extends THREE.Material>(m: T) => {
    mats.push(m);
    return m;
  };

  // --- Materiales ---------------------------------------------------------------------------------------------
  const mPiso = mk(material('PISO', c, { uBase: u(lin('#8f9c85')), uOscura: u(lin('#6c7a66')), uClara: u(lin('#b8c0aa')), uJunta: u(lin('#7e8b76')) }));
  const mPlafon = mk(
    material('PLAFON', c, {
      uPlaca: u(lin('#e7e5d6')),
      uPoro: u(lin('#d8d6c6')),
      uPerfil: u(lin('#d4d2c3')),
      uMarco: u(lin('#dedbcc')),
      uHumedad: u(lin('#cfc08e')),
      uFaltante: u(lin('#0b0c0a')),
      uDifusorOff: u(lin('#cfcbbd')),
      uBicho: u(lin('#3a392d')),
    }),
  );
  const muroU = { uMuro: u(lin('#a3b99a')), uZoclo: u(lin('#34503e')), uFranja: u(lin('#b6c4a8')), uMancha: u(lin('#8da081')) };
  const mMuro = mk(material('MURO', c, muroU, { side: THREE.DoubleSide }));
  const plano = (hex: string, ao = 1, extra: Partial<THREE.ShaderMaterialParameters> = {}) =>
    mk(material('PLANO', c, { uColor: u(lin(hex)), uAO: u(ao) }, extra));
  const mZoclo = plano('#34503e', 0);
  const mVidrio = mk(material('VIDRIO', c, { uVidrio: u(lin('#d2d8cc')), uFranjaP: u(lin('#bcc3b6')) }));
  const mRanura = plano('#262a25', 0);
  const mRepisa = plano('#b5bbac', 0);
  const mSilla = mk(material('SILLA', c, { uColor: u(lin('#c4c6c0')), uRaya: u(lin('#dcded8')) }));
  const mRiel = plano('#7b7f7a', 0);
  const mCaja = plano('#161816', 0);
  const mBoton = plano('#d6d3c4', 0);
  const mHueco = plano('#1d201c', 0);
  const mPantalla = mk(
    material('PANTALLA', c, { uCaratula: u(lin('#0d0f0e')), uApagado: u(lin('#1d1816')), uRojo: u(lin('#ff2a14')), uEmis: u(3.5), uSeg: u([0, 0, 0, 0, 0]) }),
  );

  // --- Piso y plafón ------------------------------------------------------------------------------------------
  add(new THREE.PlaneGeometry(40, 66), mPiso, (m) => {
    m.rotation.x = -Math.PI / 2;
    m.position.set(20, 0, -7);
  });
  add(new THREE.PlaneGeometry(40, 66), mPlafon, (m) => {
    m.rotation.x = Math.PI / 2;
    m.position.set(20, 2.7, -7);
  });

  // --- Pared de ventanillas (X = 0) con huecos ------------------------------------------------------------------
  // Forma en coordenadas (sx = −z, y); rotada +90° en Y queda en el plano X = 0 mirando a +X.
  const forma = new THREE.Shape();
  const contorno: Array<[number, number]> = [
    [-26, 0], [-8.8, 0], [-8.8, 2.1], [-7.6, 2.1], [-7.6, 0], [-0.8, 0], [-0.8, 2.2], [0.8, 2.2], [0.8, 0], [40, 0], [40, 2.7], [-26, 2.7],
  ];
  forma.moveTo(contorno[0][0], contorno[0][1]);
  for (const [x, y] of contorno.slice(1)) forma.lineTo(x, y);
  forma.closePath();
  for (const z of VENTANILLAS_Z) {
    const h = new THREE.Path();
    const s0 = -z - 0.7;
    const s1 = -z + 0.7;
    h.moveTo(s0, 0.95);
    h.lineTo(s0, 1.95);
    h.lineTo(s1, 1.95);
    h.lineTo(s1, 0.95);
    h.closePath();
    forma.holes.push(h);
  }
  const geoPared = new THREE.ShapeGeometry(forma);
  geoPared.rotateY(Math.PI / 2);
  add(geoPared, mMuro);

  // Muros de los límites (nunca se deben ver: la niebla los tapa)
  add(new THREE.PlaneGeometry(40, 2.7), mMuro, (m) => m.position.set(20, 1.35, -40));
  add(new THREE.PlaneGeometry(40, 2.7), mMuro, (m) => {
    m.position.set(20, 1.35, 26);
    m.rotation.y = Math.PI;
  });
  add(new THREE.PlaneGeometry(66, 2.7), mMuro, (m) => {
    m.position.set(40, 1.35, -7);
    m.rotation.y = -Math.PI / 2;
  });

  // Vestíbulo de la entrada y pasillo de servicio: huecos negros (sin lámparas; el shader los deja sin luz)
  const hueco = (z0: number, z1: number, alto: number, largo: number) => {
    const ancho = z1 - z0;
    const xc = -0.15 - largo / 2;
    const zc = (z0 + z1) / 2;
    add(new THREE.PlaneGeometry(largo, ancho), mPiso, (m) => {
      m.rotation.x = -Math.PI / 2;
      m.position.set(xc, 0, zc);
    });
    add(new THREE.PlaneGeometry(largo, ancho), mMuro, (m) => {
      m.rotation.x = Math.PI / 2;
      m.position.set(xc, alto, zc);
    });
    for (const [z, ry] of [
      [z0, 0],
      [z1, Math.PI],
    ]) {
      add(new THREE.PlaneGeometry(largo, alto), mMuro, (m) => {
        m.position.set(xc, alto / 2, z);
        m.rotation.y = ry;
      });
    }
    add(new THREE.PlaneGeometry(ancho, alto), mMuro, (m) => {
      m.position.set(-0.15 - largo, alto / 2, zc);
      m.rotation.y = Math.PI / 2;
    });
    // jambas del hueco (grueso del muro)
    for (const z of [z0, z1]) {
      add(new THREE.PlaneGeometry(0.15, alto), mMuro, (m) => {
        m.position.set(-0.075, alto / 2, z);
        m.rotation.y = z === z0 ? 0 : Math.PI;
      });
    }
    add(new THREE.PlaneGeometry(0.15, ancho), mMuro, (m) => {
      m.position.set(-0.075, alto, (z0 + z1) / 2);
      m.rotation.x = Math.PI / 2;
    });
  };
  hueco(-0.8, 0.8, 2.2, 6);
  hueco(7.6, 8.8, 2.1, 5);

  // --- Ventanillas ----------------------------------------------------------------------------------------------
  const nV = VENTANILLAS_Z.length;
  const cadaUna = (f: (z: number) => THREE.Matrix4[]) => VENTANILLAS_Z.reduce<THREE.Matrix4[]>((a, z) => a.concat(f(z)), []);
  const instanciar = (geo: THREE.BufferGeometry, mat: THREE.Material, matrices: THREE.Matrix4[]) => {
    const im = new THREE.InstancedMesh(geo, mat, matrices.length);
    matrices.forEach((m, k) => im.setMatrixAt(k, m));
    im.instanceMatrix.needsUpdate = true;
    im.frustumCulled = false;
    g.add(im);
    geos.push(geo);
    return im;
  };
  const en = (x: number, y: number, z: number, ry = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1));

  let actualizar: (t: number) => void = () => undefined;
  if (!opciones.hueco) {
    // vidrio (plano metido en el grueso del muro)
    instanciar(new THREE.PlaneGeometry(1.4, 1.0), mVidrio, VENTANILLAS_Z.map((z) => en(-0.06, 1.45, z, Math.PI / 2)));
    // marco: barras dentro del hueco que tapan el grueso del muro y asoman 2 cm sobre la cara
    const barraH = new THREE.BoxGeometry(0.075, 0.07, 1.54);
    const barraV = new THREE.BoxGeometry(0.075, 1.0, 0.07);
    instanciar(barraH, mZoclo, cadaUna((z) => [en(-0.0225, 1.95 - 0.015, z), en(-0.0225, 0.95 + 0.015, z)]));
    instanciar(barraV, mZoclo, cadaUna((z) => [en(-0.0225, 1.45, z - 0.7 + 0.015), en(-0.0225, 1.45, z + 0.7 - 0.015)]));
    // ranura, repisa
    instanciar(new THREE.PlaneGeometry(0.3, 0.04), mRanura, VENTANILLAS_Z.map((z) => en(-0.055, 1.005, z, Math.PI / 2)));
    instanciar(new THREE.BoxGeometry(0.35, 0.03, 1.5), mRepisa, VENTANILLAS_Z.map((z) => en(0.175, 0.885, z)));
  } else {
    actualizar = ventanillasConHueco(opciones.hueco, { c, mk, instanciar, cadaUna, en, mZoclo, mRepisa });
  }
  // placas de número (atlas 4 × 4)
  const mPlaca = mk(material('MAPA', c, { uMap: u(mapas.placas) }));
  for (let k = 0; k < nV; k++) {
    const geo = new THREE.PlaneGeometry(0.28, 0.28);
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const cx = k % 4;
    const cy = Math.floor(k / 4);
    for (let q = 0; q < uv.count; q++) uv.setXY(q, (cx + uv.getX(q)) / 4, 1 - (cy + 1 - uv.getY(q)) / 4);
    add(geo, mPlaca, (m) => {
      m.position.set(0.005, 2.2, VENTANILLAS_Z[k]);
      m.rotation.y = Math.PI / 2;
    });
  }

  // --- Columnas ---------------------------------------------------------------------------------------------------
  const cols: THREE.Matrix4[] = [];
  for (const x of [2, 12, 22, 32]) for (let k = -5; k <= 5; k++) cols.push(en(x, 1.35, -7.25 + 5.5 * k));
  instanciar(new THREE.BoxGeometry(0.4, 2.7, 0.4), mMuro, cols);

  // --- Sillas -----------------------------------------------------------------------------------------------------
  // Concha: asiento y respaldo plano (inclinado 8.5°), redondeados, en una sola pieza.
  const redondo = (w: number, h: number, r: number, y0: number) => {
    const s = new THREE.Shape();
    const x0 = -w / 2;
    s.moveTo(x0 + r, y0);
    s.lineTo(x0 + w - r, y0);
    s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
    s.lineTo(x0 + w, y0 + h - r);
    s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
    s.lineTo(x0 + r, y0 + h);
    s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
    s.lineTo(x0, y0 + r);
    s.quadraticCurveTo(x0, y0, x0 + r, y0);
    return s;
  };
  const ext = { depth: 0.022, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 5 };
  const asiento = new THREE.ExtrudeGeometry(redondo(0.47, 0.44, 0.07, -0.2), ext);
  asiento.rotateX(-Math.PI / 2); // forma y → −z, grueso → +y
  asiento.translate(0, 0.45 - 0.028, 0);
  const respaldo = new THREE.ExtrudeGeometry(redondo(0.47, 0.42, 0.09, 0), { ...ext, depth: 0.018 });
  respaldo.translate(0, 0, 0.009); // cara delantera ~7 mm detrás de la Hoja 4 (sin parpadeo de profundidad)
  respaldo.rotateX(8.5 * deg);
  respaldo.translate(0, 0.48, 0.2);
  // unión entre asiento y respaldo
  const tira = new THREE.BoxGeometry(0.42, 0.06, 0.02);
  tira.rotateX(-40 * deg);
  tira.translate(0, 0.455, 0.215);
  const concha = mergeGeometries([asiento.toNonIndexed(), respaldo.toNonIndexed(), tira.toNonIndexed()]);
  asiento.dispose();
  respaldo.dispose();
  tira.dispose();

  const asientos: THREE.Matrix4[] = [];
  const rayas: number[] = [];
  const bancadas: THREE.Matrix4[] = [];
  for (let n = 1; n <= 28; n++) {
    const z = -7.8 + 1.1 * (n - 1);
    for (let b = 0; b <= 18; b++) {
      const cx = 3.025 + 1.9 * b;
      bancadas.push(en(cx, 0, z));
      for (const dx of [-0.55, 0, 0.55]) {
        asientos.push(en(cx + dx, 0, z));
        // silla con el asiento rayado: fila 2, bancada 0, asiento derecho (3.575, −6.70)
        rayas.push(n === 2 && b === 0 && dx > 0 ? 1 : 0);
      }
    }
  }
  concha.setAttribute('aRaya', new THREE.InstancedBufferAttribute(new Float32Array(rayas), 1));
  instanciar(concha, mSilla, asientos);

  // Riel, patas en T y soportes de cada asiento (una pieza por bancada)
  const piezas: THREE.BufferGeometry[] = [];
  const caja = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const b = new THREE.BoxGeometry(w, h, d);
    b.translate(x, y, z);
    piezas.push(b.toNonIndexed());
    b.dispose();
  };
  caja(1.65, 0.04, 0.06, 0, 0.38, 0.0);
  for (const px of [-0.55, 0.55]) {
    caja(0.045, 0.36, 0.045, px, 0.18, 0);
    caja(0.05, 0.025, 0.46, px, 0.0125, 0);
  }
  for (const sx of [-0.55, 0, 0.55]) {
    caja(0.05, 0.03, 0.3, sx, 0.405, 0);
    caja(0.04, 0.22, 0.025, sx, 0.52, 0.272); // soporte detrás del respaldo (no lo atraviesa)
  }
  const geoRiel = mergeGeometries(piezas);
  piezas.forEach((p) => p.dispose());
  instanciar(geoRiel, mRiel, bancadas);

  // --- Dispensador de turnos (sin texto, sin logo, botón gris; papelito apagado por D5) -------------------------
  add(new THREE.BoxGeometry(0.3, 1.3, 0.4), mZoclo, (m) => m.position.set(0.15, 0.65, -1.5));
  add(new THREE.BoxGeometry(0.3, 0.05, 0.4), mZoclo, (m) => {
    m.position.set(0.16, 1.315, -1.5);
    m.rotation.z = -15 * deg;
  });
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 20), mBoton, (m) => {
    m.position.set(0.305, 1.1, -1.5);
    m.rotation.z = Math.PI / 2;
  });
  add(new THREE.PlaneGeometry(0.1, 0.01), mHueco, (m) => {
    m.position.set(0.301, 1.0, -1.5);
    m.rotation.y = Math.PI / 2;
  });

  // --- Pantalla de turnos -------------------------------------------------------------------------------------
  add(new THREE.BoxGeometry(1.4, 0.46, 0.12), mCaja, (m) => m.position.set(4.8, 2.1, -15.0));
  add(new THREE.PlaneGeometry(1.4, 0.46), mPantalla, (m) => m.position.set(4.8, 2.1, -15.0 + 0.065));
  for (const x of [4.3, 5.3]) add(new THREE.CylinderGeometry(0.015, 0.015, 0.37, 10), mRiel, (m) => m.position.set(x, 2.515, -15.0));

  // --- Las 4 hojas --------------------------------------------------------------------------------------------
  const HOJA_POS: Array<{ p: [number, number, number]; ry: number; rx: number }> = [
    { p: [0.003, 1.5, -2.4], ry: 90, rx: 0 },
    { p: [1.797, 1.5, -7.25], ry: -90, rx: 0 },
    { p: [-0.057, 1.42, -9.0], ry: 90, rx: 0 },
    { p: [3.025, 0.73, -7.567], ry: 180, rx: -8.5 },
  ];
  HOJA_POS.forEach((h, k) => {
    const m = mk(material('MAPA', c, { uMap: u(mapas.hojas[k]) }, { transparent: true }));
    add(new THREE.PlaneGeometry(PLANO_HOJA.w, PLANO_HOJA.h), m, (mesh) => {
      mesh.position.set(...h.p);
      mesh.rotation.order = 'YXZ';
      mesh.rotation.set(h.rx * deg, h.ry * deg, 0);
      mesh.renderOrder = 2;
    });
  });

  return {
    grupo: g,
    pantalla: mPantalla,
    actualizar,
    desechar: () => {
      geos.forEach((x) => x.dispose());
      mats.forEach((x) => x.dispose());
    },
  };
};

// ---------------------------------------------------------------------------------------------------------------
// Piloto 90 s: ventanillas con hueco para papeles y persiana (plano-del-lugar-90.md, secciones 1, 2 y 6)
// ---------------------------------------------------------------------------------------------------------------

type Ayudas = {
  c: Comunes;
  mk: <T extends THREE.Material>(m: T) => T;
  instanciar: (geo: THREE.BufferGeometry, mat: THREE.Material, matrices: THREE.Matrix4[]) => THREE.InstancedMesh;
  cadaUna: (f: (z: number) => THREE.Matrix4[]) => THREE.Matrix4[];
  en: (x: number, y: number, z: number, ry?: number) => THREE.Matrix4;
  mZoclo: THREE.Material;
  mRepisa: THREE.Material;
};

/** Lamas por persiana: i = 0 (abajo) … 46. Centro en Y = 0.985 + 0.021·i, X −0.105, inclinadas 70°. */
export const LAMAS = 47;
const X_PERSIANA = -0.105;
const lamaY = (i: number) => 0.985 + 0.021 * i;

const ventanillasConHueco = (op: NonNullable<OpcionesLugar['hueco']>, a: Ayudas) => {
  const { c, mk, instanciar, cadaUna, en, mZoclo, mRepisa } = a;
  const Z = VENTANILLAS_Z;

  // Vidrio esmerilado Y 1.06–1.95, opaco y sin reflejo, sin ranura; franjas al paso de las lamas (0.021).
  const mVidrio = mk(material('VIDRIO_021', c, { uVidrio: u(lin('#d2d8cc')), uFranjaP: u(lin('#bcc3b6')) }));
  instanciar(new THREE.PlaneGeometry(1.4, 0.89), mVidrio, Z.map((z) => en(-0.06, 1.505, z, Math.PI / 2)));
  // Marco: barra de arriba y laterales como en la base. Abajo ya no hay barra: el hueco (Y 0.95–1.05) queda abierto
  // en todo el ancho, con el alféizar de adelante (de X +0.015 a −0.06, cara de arriba en Y 0.95) y el perfil al pie
  // del vidrio (Y 1.05–1.06), todo en el color del marco.
  instanciar(new THREE.BoxGeometry(0.075, 0.07, 1.54), mZoclo, Z.map((z) => en(-0.0225, 1.95 - 0.015, z)));
  instanciar(new THREE.BoxGeometry(0.075, 1.0, 0.07), mZoclo, cadaUna((z) => [en(-0.0225, 1.45, z - 0.7 + 0.015), en(-0.0225, 1.45, z + 0.7 - 0.015)]));
  instanciar(new THREE.BoxGeometry(0.075, 0.02, 1.54), mZoclo, Z.map((z) => en(-0.0225, 0.94, z)));
  instanciar(new THREE.BoxGeometry(0.02, 0.01, 1.4), mZoclo, Z.map((z) => en(-0.06, 1.055, z)));
  // Repisa, igual que en la base.
  instanciar(new THREE.BoxGeometry(0.35, 0.03, 1.5), mRepisa, Z.map((z) => en(0.175, 0.885, z)));

  // El cuarto de atrás: nunca se modela. Una caja abierta hacia el hueco (piso de X −0.06 a −0.15, lados) y un fondo
  // plano en X −0.15, todo #050605 sin luz, sin niebla y fuera del resplandor. Nada adentro.
  const piso = new THREE.PlaneGeometry(0.09, 1.4);
  piso.rotateX(-Math.PI / 2);
  piso.translate(-0.105, 0.95, 0);
  const fondo = new THREE.PlaneGeometry(1.5, 1.1);
  fondo.rotateY(Math.PI / 2);
  fondo.translate(-0.15, 1.45, 0);
  const lado0 = new THREE.PlaneGeometry(0.09, 1.0);
  lado0.translate(-0.105, 1.45, -0.7);
  const lado1 = new THREE.PlaneGeometry(0.09, 1.0);
  lado1.translate(-0.105, 1.45, 0.7);
  const caja = mergeGeometries([piso, fondo, lado0, lado1]);
  [piso, fondo, lado0, lado1].forEach((x) => x.dispose());
  const mAtras = mk(new THREE.MeshBasicMaterial({ color: '#050605', side: THREE.DoubleSide, fog: false, toneMapped: false }));
  instanciar(caja, mAtras, Z.map((z) => en(0, 0, z)));

  // Persiana detrás del vidrio en todas las ventanillas (13 × 47 = 611 lamas en un InstancedMesh). Cordones de
  // escalera: no se modelan (a 720 × 540 no se ven).
  const mLama = mk(material('LAMA', c, { uColor: u(lin('#c6cbbf')), uSombra: u(0.65) }));
  const mRiel = mk(material('LAMA', c, { uColor: u(lin('#aeb3a8')), uSombra: u(0.65) }));
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const uno = new THREE.Vector3(1, 1, 1);
  /** Lama en (y, z); `recogida` 0 = a 70° (canto del cuarto hacia abajo), 1 = plana. */
  const mLamaEn = (y: number, z: number, recogida: number) =>
    new THREE.Matrix4().compose(new THREE.Vector3(X_PERSIANA, y, z), q.setFromEuler(e.set(0, 0, -70 * deg * (1 - recogida))), uno);
  const lamas = instanciar(
    new THREE.BoxGeometry(0.025, 0.001, 1.36),
    mLama,
    cadaUna((z) => Array.from({ length: LAMAS }, (_, i) => mLamaEn(lamaY(i), z, 0))),
  );
  const rieles = instanciar(new THREE.BoxGeometry(0.03, 0.022, 1.36), mRiel, Z.map((z) => en(X_PERSIANA, 0.961, z)));
  instanciar(new THREE.BoxGeometry(0.04, 0.04, 1.36), mRiel, Z.map((z) => en(X_PERSIANA, 1.975, z))); // cabezal (tapado)

  // Solo se mueve la de `op.ventanilla`: el riel sube h; las lamas de abajo se recogen encima del riel y se aplanan
  // mientras suben sus primeros 6 mm. Las de arriba no se mueven.
  const v = op.ventanilla;
  const zv = Z[v];
  let ultimo = 0;
  return (t: number) => {
    const h = op.altoPersiana(t);
    if (h === ultimo) return;
    ultimo = h;
    rieles.setMatrixAt(v, en(X_PERSIANA, 0.961 + h, zv));
    rieles.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < LAMAS; i++) {
      const y0 = lamaY(i);
      const y = Math.max(y0, 0.972 + h + 0.0015 + 0.003 * i);
      const recogida = Math.min(1, Math.max(0, (y - y0) / 0.006));
      lamas.setMatrixAt(v * LAMAS + i, mLamaEn(y, zv, recogida));
    }
    lamas.instanceMatrix.needsUpdate = true;
  };
};
