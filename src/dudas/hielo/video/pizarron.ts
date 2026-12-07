// Gis de `hielo`: hojas de libro desplegable que se levantan del mantel, carteles oscuros para los sellos, moléculas
// de gis (globos con O y dos H), cajas de un litro y los dibujos de cada paso. Usa crearPizarron de la base.
import * as THREE from 'three';
import { circulo, X, Y } from '../../_base/pizarron';
import { clamp, facil, rampa, resorte, type V3 } from '../../_base/motor/curvas';

export const GIS_AZUL = '#bfe8ff';
export const COLOR_HOJA = '#25332e';

// ---------------------------------------------------------------- formas de gis (en coordenadas locales x, y; z = frente)

export const Z0 = 0.012;
export const p2 = (x: number, y: number, z = Z0): V3 => [x, y, z];
export const rect = (x0: number, y0: number, x1: number, y1: number, z = Z0): V3[] => [p2(x0, y0, z), p2(x1, y0, z), p2(x1, y1, z), p2(x0, y1, z), p2(x0, y0, z)];
export const linea = (a: [number, number], b: [number, number], z = Z0): V3[] => [p2(a[0], a[1], z), p2(b[0], b[1], z)];
export const circ = (x: number, y: number, r: number, z = Z0): V3[] => circulo([x, y, z], r, X, Y);
/** raya punteada de a a b */
export const punteada = (a: [number, number], b: [number, number], paso = 0.035, z = Z0): V3[][] => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.floor(L / paso));
  const out: V3[][] = [];
  for (let i = 0; i < n; i += 2) {
    const u0 = i / n;
    const u1 = Math.min(1, (i + 1) / n);
    out.push([p2(a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0, z), p2(a[0] + (b[0] - a[0]) * u1, a[1] + (b[1] - a[1]) * u1, z)]);
  }
  return out;
};
export const rectPunteado = (x0: number, y0: number, x1: number, y1: number, z = Z0): V3[][] => [
  ...punteada([x0, y0], [x1, y0], 0.03, z),
  ...punteada([x1, y0], [x1, y1], 0.03, z),
  ...punteada([x1, y1], [x0, y1], 0.03, z),
  ...punteada([x0, y1], [x0, y0], 0.03, z),
];
/** vaso de gis (U con borde), base en (x, y) */
export const vasoGis = (x: number, y: number, ancho: number, alto: number, z = Z0): V3[][] => [
  [p2(x - ancho / 2, y + alto, z), p2(x - ancho / 2 + 0.02, y + 0.02, z), p2(x - ancho / 2 + 0.05, y, z), p2(x + ancho / 2 - 0.05, y, z), p2(x + ancho / 2 - 0.02, y + 0.02, z), p2(x + ancho / 2, y + alto, z)],
];
/** letra H de gis */
export const letraH = (x: number, y: number, a: number, z = Z0): V3[][] => [
  linea([x - a * 0.32, y - a / 2], [x - a * 0.32, y + a / 2], z),
  linea([x + a * 0.32, y - a / 2], [x + a * 0.32, y + a / 2], z),
  linea([x - a * 0.32, y], [x + a * 0.32, y], z),
];
export const letraO = (x: number, y: number, a: number, z = Z0): V3[][] => [circulo([x, y, z], a * 0.42, X, [0, 1.25, 0])];
/** copo de nieve de gis (el "frío") */
export const copo = (r: number, z = Z0): V3[][] => {
  const out: V3[][] = [];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    out.push(linea([0, 0], [c * r, s * r], z));
    for (const f of [0.55, 0.8]) {
      const bx = c * r * f;
      const by = s * r * f;
      const l = r * 0.22 * (f === 0.55 ? 1.2 : 0.9);
      for (const sg of [1, -1]) {
        const a2 = a + sg * 0.75;
        out.push(linea([bx, by], [bx + Math.cos(a2) * l, by + Math.sin(a2) * l], z));
      }
    }
  }
  return out;
};
/** pececito de gis mirando a +x (centro en x, y) */
export const pez = (x: number, y: number, l: number, z = Z0): V3[][] => {
  const cuerpo: V3[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    cuerpo.push(p2(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.26, z));
  }
  return [
    cuerpo,
    [p2(x - l * 0.48, y, z), p2(x - l * 0.8, y + l * 0.22, z), p2(x - l * 0.8, y - l * 0.22, z), p2(x - l * 0.48, y, z)],
    circ(x + l * 0.26, y + l * 0.05, l * 0.04, z),
  ];
};
/** balanza de gis: poste y base (el brazo y los platos se mueven aparte) */
export const posteBalanza = (alto: number, z = Z0): V3[][] => [
  linea([0, 0.02], [0, alto], z),
  [p2(-0.16, 0.02, z), p2(0.16, 0.02, z)],
  [p2(-0.05, alto - 0.04, z), p2(0, alto + 0.02, z), p2(0.05, alto - 0.04, z)],
];

// ---------------------------------------------------------------- hoja de libro desplegable

const formaRedonda = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, 0);
  s.lineTo(w / 2 - r, 0);
  s.quadraticCurveTo(w / 2, 0, w / 2, r);
  s.lineTo(w / 2, h - r);
  s.quadraticCurveTo(w / 2, h, w / 2 - r, h);
  s.lineTo(-w / 2 + r, h);
  s.quadraticCurveTo(-w / 2, h, -w / 2, h - r);
  s.lineTo(-w / 2, r);
  s.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0);
  return s;
};

/**
 * Hoja que se levanta del mantel doblándose por su orilla de abajo (como libro desplegable) y se vuelve a acostar.
 * `cara` es el grupo donde se dibuja: x de −ancho/2 a ancho/2, y de 0 a alto, z hacia el frente.
 */
export const crearHoja = (padre: THREE.Object3D, base: V3, ancho: number, alto: number, levanta: [number, number], acuesta: [number, number], giro = 0) => {
  const bisagra = new THREE.Group();
  bisagra.position.set(...base);
  bisagra.rotation.y = giro;
  padre.add(bisagra);
  const cara = new THREE.Group();
  bisagra.add(cara);
  const matHoja = new THREE.MeshBasicMaterial({ color: COLOR_HOJA, side: THREE.DoubleSide });
  const matOrilla = new THREE.MeshBasicMaterial({ color: '#121816', side: THREE.DoubleSide });
  const fondo = new THREE.Mesh(new THREE.ShapeGeometry(formaRedonda(ancho + 0.03, alto + 0.03, 0.06)), matOrilla);
  fondo.position.set(0, -0.015, -0.004);
  cara.add(fondo);
  const hoja = new THREE.Mesh(new THREE.ShapeGeometry(formaRedonda(ancho, alto, 0.05)), matHoja);
  cara.add(hoja);
  // pestaña doblada en la base (queda acostada sobre el mantel, al frente)
  const pest = new THREE.Mesh(new THREE.PlaneGeometry(ancho * 0.5, 0.09), new THREE.MeshBasicMaterial({ color: '#33443d', side: THREE.DoubleSide }));
  pest.rotation.x = -Math.PI / 2;
  pest.position.set(0, 0.004, 0.045);
  bisagra.add(pest);
  /** 0 acostada (boca abajo, hacia +z), 1 parada */
  const arriba = (t: number) => {
    if (t < levanta[0] || t > acuesta[1]) return 0;
    const u = t < levanta[1] ? facil(rampa(t, levanta[0], levanta[1]), 'sale') : 1;
    const d = t > acuesta[0] ? facil(rampa(t, acuesta[0], acuesta[1]), 'entra') : 0;
    return u * (1 - d);
  };
  const actualizar = (t: number) => {
    const k = arriba(t);
    bisagra.visible = k > 0.001;
    // un rebotito al llegar
    const reb = t > levanta[1] && t < levanta[1] + 0.6 ? Math.sin((t - levanta[1]) * 14) * 0.05 * (1 - (t - levanta[1]) / 0.6) : 0;
    cara.rotation.x = (1 - k) * (Math.PI / 2) + (k > 0.99 ? reb : 0);
    pest.visible = k > 0.05;
  };
  return { bisagra, cara, actualizar, arriba };
};

/** Cartel oscuro para un sello (salta con resorte); el centro va en `centro`, de frente a `giro`. */
export const crearCartel = (padre: THREE.Object3D, centro: V3, ancho: number, alto: number, entra: number, sale: number, giro = 0) => {
  const g = new THREE.Group();
  g.position.set(...centro);
  g.rotation.y = giro;
  padre.add(g);
  const cara = new THREE.Group();
  g.add(cara);
  const orilla = new THREE.Mesh(new THREE.ShapeGeometry(formaRedonda(ancho + 0.03, alto + 0.03, 0.06)), new THREE.MeshBasicMaterial({ color: '#121816', side: THREE.DoubleSide }));
  orilla.position.set(0, -alto / 2 - 0.015, -0.004);
  cara.add(orilla);
  const hoja = new THREE.Mesh(new THREE.ShapeGeometry(formaRedonda(ancho, alto, 0.05)), new THREE.MeshBasicMaterial({ color: COLOR_HOJA, side: THREE.DoubleSide }));
  hoja.position.set(0, -alto / 2, 0);
  cara.add(hoja);
  const actualizar = (t: number) => {
    const k = t < entra ? 0 : t < sale ? resorte(clamp((t - entra) / 0.5)) : 1 - facil(rampa(t, sale, sale + 0.3), 'entra');
    g.visible = k > 0.01;
    g.scale.setScalar(Math.max(0.001, k));
  };
  return { grupo: g, cara, actualizar };
};

// ---------------------------------------------------------------- moléculas de gis

export const MOL = { r: 0.1, rH: 0.056, angH: 0.92 };
/** posiciones de las H respecto a la O (como orejas, arriba) */
export const orejas = (): Array<[number, number]> => [
  [Math.cos(Math.PI / 2 + MOL.angH) * (MOL.r + MOL.rH * 0.55), Math.sin(Math.PI / 2 + MOL.angH) * (MOL.r + MOL.rH * 0.55)],
  [Math.cos(Math.PI / 2 - MOL.angH) * (MOL.r + MOL.rH * 0.55), Math.sin(Math.PI / 2 - MOL.angH) * (MOL.r + MOL.rH * 0.55)],
];

const geoDisco = new THREE.CircleGeometry(1, 32);
/** Globo de agua: disco azul con contorno de gis, O y dos H. Devuelve grupo (de frente a la cámara) y las líneas de gis. */
export const crearMolecula = (padre: THREE.Object3D) => {
  const g = new THREE.Group();
  padre.add(g);
  const giro = new THREE.Group();
  g.add(giro);
  const matO = new THREE.MeshBasicMaterial({ color: '#3a79b0', transparent: true });
  const matH = new THREE.MeshBasicMaterial({ color: '#6aa7d6', transparent: true });
  const o = new THREE.Mesh(geoDisco, matO);
  o.scale.setScalar(MOL.r);
  giro.add(o);
  const hs = orejas().map(([x, y]) => {
    const h = new THREE.Mesh(geoDisco, matH);
    h.scale.setScalar(MOL.rH);
    h.position.set(x, y, -0.002);
    giro.add(h);
    return h;
  });
  const lineas: V3[][] = [circ(0, 0, MOL.r, 0.004), ...letraO(0, -0.005, 0.1, 0.006)];
  for (const [x, y] of orejas()) lineas.push(circ(x, y, MOL.rH, 0.002), ...letraH(x, y, 0.05, 0.006));
  return { grupo: g, giro, lineas, mats: [matO, matH], discos: [o, ...hs] };
};

// ---------------------------------------------------------------- caja de un litro (cubo de gis con relleno y tapa)

export const aristasCaja = (w: number, h: number, d: number): V3[][] => {
  const x = w / 2;
  const z = d / 2;
  return [
    [[-x, 0, z], [x, 0, z], [x, h, z], [-x, h, z], [-x, 0, z]],
    [[-x, 0, -z], [x, 0, -z], [x, h, -z], [-x, h, -z], [-x, 0, -z]],
    [[-x, 0, z], [-x, 0, -z]],
    [[x, 0, z], [x, 0, -z]],
    [[x, h, z], [x, h, -z]],
    [[-x, h, z], [-x, h, -z]],
  ];
};

/** Caja con relleno plano (agua o hielo) y tapa aparte. Origen en el centro de la base. */
export const crearCaja = (padre: THREE.Object3D, lado: number, color: string) => {
  const g = new THREE.Group();
  padre.add(g);
  const cuerpo = new THREE.Group();
  g.add(cuerpo);
  const geo = new THREE.BoxGeometry(lado * 0.985, 1, lado * 0.985);
  geo.translate(0, 0.5, 0);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false });
  const relleno = new THREE.Mesh(geo, mat);
  relleno.scale.y = lado * 0.985;
  relleno.renderOrder = 4;
  cuerpo.add(relleno);
  const tapa = new THREE.Group();
  tapa.position.set(0, lado, 0);
  g.add(tapa);
  const matTapa = new THREE.MeshBasicMaterial({ color: '#dfeef6', transparent: true, opacity: 0.9 });
  const tapaM = new THREE.Mesh(new THREE.BoxGeometry(lado * 1.06, 0.025, lado * 1.06), matTapa);
  tapaM.position.y = 0.0125;
  tapa.add(tapaM);
  return { grupo: g, cuerpo, relleno, tapa, mat, matTapa, lado };
};
