// La tienda 24 h (guion.md): cuarto de 12 × 8 m (x −6…6, z −8…0, plafón a 3 m). Puerta automática de vidrio al
// frente (x −3…−1), 3 góndolas bajas, refris al fondo, mostrador con caja y monitor a la derecha de la entrada.
//
// Capas de three:
//   0 = el lugar (lo ven todas las cámaras)
//   1 = solo cámaras de seguridad: el muñeco con chamarra mostaza ("tú") y Alguien
//   2 = solo la videocámara: la pantalla del monitor (las de seguridad no se ven a sí mismas: sin bucle de textura)
import * as THREE from 'three';
import { base, material, type Comunes, lin } from './materiales';
import { LAMPARAS, LAMP_Y } from './luz';
import { HOJA_M } from './hojas';
import { camaraMonitor, monedas, puertaAbierta, refriAbierto, vaho } from '../tiempos';
import type { Pose } from '../camara';

export const CAPA_SEGURIDAD = 1;
export const CAPA_VIDEO = 2;

/** Azar determinista. */
const mulberry = (s: number) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const caja = (g: THREE.Group, m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
  const me = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m);
  me.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  g.add(me);
  return me;
};

const plano = (g: THREE.Group, m: THREE.Material, w: number, h: number, pos: [number, number, number], rot: [number, number, number]) => {
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  me.position.set(...pos);
  me.rotation.set(...rot);
  g.add(me);
  return me;
};

/** Silueta por torno a partir de un perfil (radio, altura) suavizado: curvas, nunca primitivas. */
const torno = (perfil: Array<[number, number]>, aplanar = 0.62) => {
  const curva = new THREE.SplineCurve(perfil.map(([r, y]) => new THREE.Vector2(r, y)));
  const geo = new THREE.LatheGeometry(curva.getPoints(48), 28);
  geo.scale(1, 1, aplanar);
  geo.computeVertexNormals();
  return geo;
};

const brazo = (puntos: Array<[number, number, number]>, r: number) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p))), 24, r, 10, false);

const enCapa = (o: THREE.Object3D, capa: number) => o.traverse((h) => h.layers.set(capa));

/** "Tú" para las cámaras de seguridad: de espaldas, chamarra mostaza, sosteniendo la videocámara. Mira a −z local. */
const crearMuneco = (c: Comunes) => {
  const g = new THREE.Group();
  const chamarra = base(c, '#c39433', 0, false);
  const mezclilla = base(c, '#2b3038', 0, false);
  const pelo = base(c, '#1e1a17', 0, false);
  g.add(new THREE.Mesh(torno([[0.001, 0.86], [0.18, 0.88], [0.17, 1.05], [0.205, 1.3], [0.215, 1.43], [0.12, 1.5], [0.06, 1.53], [0.001, 1.535]]), chamarra));
  const cabeza = new THREE.Mesh(torno([[0.001, 1.52], [0.05, 1.53], [0.09, 1.6], [0.095, 1.68], [0.075, 1.76], [0.001, 1.79]], 0.9), pelo);
  g.add(cabeza);
  for (const s of [-1, 1]) {
    const pierna = new THREE.Mesh(torno([[0.001, 0.0], [0.06, 0.02], [0.055, 0.45], [0.075, 0.75], [0.085, 0.92], [0.001, 0.93]], 0.9), mezclilla);
    pierna.position.x = s * 0.095;
    g.add(pierna);
    g.add(new THREE.Mesh(brazo([[s * 0.2, 1.42, 0], [s * 0.24, 1.2, -0.08], [s * 0.16, 1.3, -0.26], [s * 0.06, 1.4, -0.32]], 0.048), chamarra));
  }
  enCapa(g, CAPA_SEGURIDAD);
  return g;
};

/** Alguien: alto, delgado, oscuro, sin cara. */
const crearAlguien = (c: Comunes) => {
  const g = new THREE.Group();
  const oscuro = base(c, '#0d0d0e', 0, false);
  g.add(new THREE.Mesh(torno([[0.001, 0.0], [0.1, 0.02], [0.095, 0.6], [0.12, 1.1], [0.15, 1.55], [0.175, 1.76], [0.06, 1.86], [0.001, 1.87]], 0.55), oscuro));
  g.add(new THREE.Mesh(torno([[0.001, 1.85], [0.05, 1.87], [0.085, 1.95], [0.08, 2.07], [0.05, 2.14], [0.001, 2.16]], 0.85), oscuro));
  for (const s of [-1, 1]) g.add(new THREE.Mesh(brazo([[s * 0.17, 1.74, 0], [s * 0.21, 1.3, 0.01], [s * 0.2, 0.95, 0.0], [s * 0.18, 0.72, -0.02]], 0.03), oscuro));
  enCapa(g, CAPA_SEGURIDAD);
  return g;
};

export type CamSeguridad = { cam: THREE.PerspectiveCamera };

export const construirLugar = (c: Comunes, hoja: THREE.Texture) => {
  const g = new THREE.Group();
  const az = mulberry(24);

  // ── cuarto
  plano(g, base(c, '#d9d6cb', 1), 12, 8, [0, 0, -4], [-Math.PI / 2, 0, 0]);
  plano(g, base(c, '#c9c8bd', 2), 12, 8, [0, 3, -4], [Math.PI / 2, 0, 0]);
  const muro = base(c, '#c7c4b0', 3);
  plano(g, muro, 12, 3, [0, 1.5, -8], [0, 0, 0]);
  plano(g, muro, 8, 3, [-6, 1.5, -4], [0, Math.PI / 2, 0]);
  plano(g, muro, 8, 3, [6, 1.5, -4], [0, -Math.PI / 2, 0]);
  // frente: zoclo, ventanales, muro detrás del mostrador, dintel
  const frente = base(c, '#7d7a70');
  caja(g, frente, -6, 6, 0, 0.5, -0.08, 0);
  caja(g, frente, 2.5, 6, 0.5, 2.4, -0.08, 0);
  caja(g, frente, -6, 6, 2.4, 3, -0.08, 0);
  const vidrio = (alfa: number) =>
    material('VIDRIO', c, { uColor: { value: lin('#a9b8b4') }, uAlpha: { value: alfa }, uVaho: { value: 0 } }, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const ventanal = vidrio(0.1);
  plano(g, ventanal, 3, 1.9, [-4.5, 1.45, -0.04], [0, 0, 0]);
  plano(g, ventanal, 3.5, 1.9, [0.75, 1.45, -0.04], [0, 0, 0]);
  const aluminio = base(c, '#3a3c3d');
  for (const x of [-6, -3, -1, 2.5]) caja(g, aluminio, x - 0.04, x + 0.04, 0.5, 2.4, -0.1, 0.02);
  // afuera: banqueta oscura (la noche)
  plano(g, base(c, '#1a1a19', 1), 14, 6, [0, 0, 3], [-Math.PI / 2, 0, 0]);

  // ── puerta automática (dos hojas que se corren)
  const hojaPuerta = vidrio(0.14);
  const puertas = [-1, 1].map((s) => {
    const pg = new THREE.Group();
    plano(pg, hojaPuerta, 0.96, 2.3, [0, 1.15, 0], [0, 0, 0]);
    caja(pg, aluminio, -0.5, 0.5, 0, 0.08, -0.03, 0.03);
    caja(pg, aluminio, -0.5, 0.5, 2.24, 2.32, -0.03, 0.03);
    caja(pg, aluminio, -0.5, -0.45, 0, 2.32, -0.03, 0.03);
    caja(pg, aluminio, 0.45, 0.5, 0, 2.32, -0.03, 0.03);
    pg.position.set(-2 + s * 0.5, 0, -0.04);
    g.add(pg);
    return { pg, s };
  });

  // ── góndolas bajas con productos genéricos (colores apagados, sin marcas)
  const gondola = base(c, '#8e8f88');
  const paleta = ['#8a6d52', '#6f7a63', '#9a8f6b', '#7b6a78', '#5f6e7c', '#a28a5c', '#86705f', '#6c7d72', '#9b9488', '#7d5f55'].map(lin);
  const productos: Array<{ p: THREE.Vector3; s: THREE.Vector3; col: THREE.Color }> = [];
  for (const gx of [-4.6, -2.2, 0.2]) {
    caja(g, gondola, gx - 0.4, gx + 0.4, 0, 0.12, -6.6, -2.6);
    caja(g, gondola, gx - 0.03, gx + 0.03, 0.12, 1.42, -6.6, -2.6);
    for (const y of [0.12, 0.52, 0.92]) {
      for (const s of [-1, 1]) {
        caja(g, gondola, s < 0 ? gx - 0.4 : gx + 0.03, s < 0 ? gx - 0.03 : gx + 0.4, y, y + 0.02, -6.6, -2.6);
        let z = -6.55;
        while (z < -2.7) {
          const w = 0.07 + az() * 0.13;
          const h = 0.12 + az() * 0.2;
          const d = 0.2 + az() * 0.12;
          if (az() > 0.08) productos.push({ p: new THREE.Vector3(gx + s * (0.05 + d / 2), y + 0.02 + h / 2, z + w / 2), s: new THREE.Vector3(d, h, w), col: paleta[Math.floor(az() * paleta.length)] });
          z += w + 0.01;
        }
      }
    }
    caja(g, gondola, gx - 0.42, gx + 0.42, 0, 1.0, -6.75, -6.6);
    caja(g, gondola, gx - 0.42, gx + 0.42, 0, 1.0, -2.6, -2.45);
  }

  // ── refris al fondo: 8 puertas de 0.9 m (x −5.6…1.6), iluminados por dentro
  const marco = base(c, '#d4d4cf');
  caja(g, marco, -5.6, 1.6, 0, 0.12, -8, -7.3);
  caja(g, marco, -5.6, 1.6, 2.0, 2.3, -8, -7.3);
  caja(g, marco, -5.68, -5.6, 0, 2.3, -8, -7.3);
  caja(g, marco, 1.6, 1.68, 0, 2.3, -8, -7.3);
  plano(g, material('EMISOR', c, { uColor: { value: lin('#e9f1f4') }, uEmis: { value: 1.25 } }), 7.2, 1.88, [-2.0, 1.06, -7.95], [0, 0, 0]);
  const estante = base(c, '#9ea3a3', 0, false);
  const paletaB = ['#b8cdd4', '#c9d6c8', '#8a6a4e', '#a5a77a', '#c7a07a', '#8fa3ad'].map(lin);
  for (const y of [0.45, 0.85, 1.25, 1.65]) {
    caja(g, estante, -5.6, 1.6, y - 0.015, y, -7.95, -7.35);
    for (let k = 0; k < 8; k++) {
      const cx = -5.15 + 0.9 * k;
      const col = paletaB[Math.floor(az() * paletaB.length)];
      for (let b = 0; b < 6; b++) {
        if (k === 7 && y === 1.25 && b === 2) continue; // la botella que tomas va aparte
        productos.push({ p: new THREE.Vector3(cx - 0.33 + b * 0.132, y + 0.13, -7.55 - az() * 0.15), s: new THREE.Vector3(0.075, 0.26, 0.075), col });
      }
    }
  }
  const instancias = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), base(c, '#ffffff', 4), productos.length);
  const m4 = new THREE.Matrix4();
  productos.forEach((pr, i) => {
    m4.compose(pr.p, new THREE.Quaternion(), pr.s);
    instancias.setMatrixAt(i, m4);
    instancias.setColorAt(i, pr.col);
  });
  g.add(instancias);
  // puertas de los refris (bisagra a la derecha); la 7 se abre (37–45) y se empaña (55.5)
  const puertasRefri = Array.from({ length: 8 }, (_, k) => {
    const cx = -5.15 + 0.9 * k;
    const pg = new THREE.Group();
    pg.position.set(cx + 0.44, 0, -7.28);
    const mat = vidrio(0.12);
    plano(pg, mat, 0.84, 1.86, [-0.44, 1.06, 0], [0, 0, 0]);
    caja(pg, marco, -0.88, -0.84, 0.12, 2.0, -0.02, 0.02);
    caja(pg, marco, -0.04, 0.0, 0.12, 2.0, -0.02, 0.02);
    caja(pg, base(c, '#5c5f60'), -0.1, -0.06, 0.7, 1.4, 0.02, 0.06); // jaladera
    g.add(pg);
    return { pg, mat };
  });
  const botella = new THREE.Mesh(torno([[0.001, 0], [0.035, 0.005], [0.037, 0.18], [0.02, 0.24], [0.013, 0.27], [0.001, 0.275]], 1), base(c, '#bcd2da', 0, false));
  g.add(botella);
  const botellaRepisa = new THREE.Vector3(1.15 - 0.33 + 2 * 0.132, 1.25, -7.6);

  // ── mostrador, caja registradora, monitor, hoja de reglas
  caja(g, base(c, '#857d6b'), 3.0, 3.7, 0, 0.95, -4.0, -1.0);
  caja(g, base(c, '#b5ae9c'), 2.96, 3.74, 0.95, 1.0, -4.04, -0.96);
  caja(g, base(c, '#3b3d3e'), 3.18, 3.55, 1.0, 1.16, -1.8, -1.4);
  caja(g, base(c, '#2f3132'), 3.3, 3.5, 1.16, 1.32, -1.72, -1.48);
  caja(g, base(c, '#6c6a63'), 5.2, 6.0, 0, 2.0, -4.5, -0.5);
  // monitor CRT
  caja(g, base(c, '#2a2b2c'), 3.125, 3.55, 1.0, 1.42, -3.43, -2.97);
  const pantalla = material('PANTALLA', c, {
    tSeg: { value: null },
    tEtiqueta: { value: null },
    uSemilla: { value: 0 },
    uEmis: { value: 1.35 },
    uCambio: { value: 0 },
  });
  const malla = plano(g, pantalla, 0.36, 0.27, [3.122, 1.215, -3.2], [0, -Math.PI / 2, 0]);
  malla.layers.set(CAPA_VIDEO);
  plano(g, base(c, '#111213', 0, false), 0.36, 0.27, [3.123, 1.215, -3.2], [0, -Math.PI / 2, 0]).layers.set(CAPA_SEGURIDAD);
  caja(g, material('LED', c, { uColor: { value: new THREE.Color(1, 0.03, 0.02) }, uEmis: { value: 9 } }), 3.118, 3.124, 1.04, 1.05, -3.0, -2.99);
  // hoja de reglas en su atril sobre el mostrador
  caja(g, base(c, '#4a4b4c'), 3.1, 3.115, 1.0, 1.4, -2.55, -2.25);
  plano(g, material('HOJA', c, { map: { value: hoja } }), HOJA_M.w, HOJA_M.h, [3.097, 1.22, -2.4], [0, -Math.PI / 2, 0]);
  // monedas
  const monedasG = new THREE.Group();
  const metal = base(c, '#a59a7c', 0, false);
  [[3.2, -2.0], [3.24, -1.95], [3.18, -1.93], [3.23, -2.04]].forEach(([x, z], i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.002, 20), metal);
    m.position.set(x, 1.001 + i * 0.002, z);
    monedasG.add(m);
  });
  g.add(monedasG);
  // puerta del baño (lado derecho, al fondo)
  caja(g, base(c, '#5e5a52'), 5.96, 6.0, 0, 2.1, -7.2, -6.3);

  // ── lámparas
  const carcasa = base(c, '#a7a69c', 0, false);
  LAMPARAS.forEach((l, k) => {
    caja(g, carcasa, l.x - 0.66, l.x + 0.66, LAMP_Y + 0.02, 3.0, l.z - 0.2, l.z + 0.2);
    plano(g, material('LAMPARA', c, { uIdx: { value: k }, uGlow: { value: 1.0 } }), 1.2, 0.3, [l.x, LAMP_Y + 0.015, l.z], [Math.PI / 2, 0, 0]);
  });

  // ── cámaras de seguridad (domos en el techo + la cámara que renderiza a textura)
  const domo = base(c, '#26282a', 0, false);
  const ponerCam = (pos: [number, number, number], mira: [number, number, number]) => {
    const cam = new THREE.PerspectiveCamera(72, 4 / 3, 0.05, 40);
    cam.position.set(...pos);
    cam.lookAt(...mira);
    cam.layers.enable(CAPA_SEGURIDAD);
    cam.updateMatrixWorld();
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), domo);
    d.position.set(pos[0], 3.0, pos[2]);
    g.add(d);
    return cam;
  };
  const seguridad: Record<1 | 2 | 3 | 4, THREE.PerspectiveCamera> = {
    1: ponerCam([0.2, 2.88, -2.6], [-2.0, 0.9, 0.2]),
    2: ponerCam([-3.4, 2.88, -7.1], [-3.4, 0.7, -1.6]),
    3: ponerCam([1.8, 2.88, -0.6], [-1.0, 0.6, -5.5]),
    4: ponerCam([0.4, 2.88, -5.6], [2.75, 1.0, -2.95]),
  };

  // ── "tú" y Alguien (solo capa de seguridad)
  const muneco = crearMuneco(c);
  const alguien = crearAlguien(c);
  g.add(muneco, alguien);

  const actualizar = (t: number, p: Pose) => {
    const a = puertaAbierta(t);
    for (const { pg, s } of puertas) pg.position.x = -2 + s * (0.5 + 0.95 * a);
    puertasRefri[7].pg.rotation.y = 1.7 * refriAbierto(t);
    puertasRefri[7].mat.uniforms.uVaho.value = vaho(t);
    monedasG.visible = monedas(t);
    // la botella: en su repisa; a 42.0 pasa a la mano (abajo a la derecha del cuadro) y a 45.0 ya no se ve
    const yaw = (p.yaw * Math.PI) / 180;
    const f = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const r = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const mano = new THREE.Vector3(...p.pos).addScaledVector(f, 0.42).addScaledVector(r, 0.14).add(new THREE.Vector3(0, -0.3, 0));
    const kb = Math.min(1, Math.max(0, (t - 42.0) / 0.6));
    botella.visible = t < 44.8;
    botella.position.copy(botellaRepisa).lerp(mano, kb * kb * (3 - 2 * kb));
    // tú: donde está la videocámara (el cuerpo 0.3 m detrás de ella); desde 77.0 sale por la puerta con tu chamarra
    let pos: THREE.Vector3;
    let giro = yaw;
    if (t < 77.0) {
      pos = new THREE.Vector3(p.pos[0], 0, p.pos[2]).addScaledVector(f, -0.3);
    } else {
      const k = Math.min(1, Math.max(0, t - 78.0) / 7.0);
      pos = new THREE.Vector3(-2.0 + 0.15 * Math.sin(k * 3), 0, -1.0 + 4.2 * k);
      giro = Math.PI; // de espaldas a la tienda
    }
    muneco.position.copy(pos);
    muneco.rotation.y = giro;
    // Alguien: CAM 2 al fondo del pasillo 1, CAM 3 en el de en medio, CAM 4 pegado a tu hombro
    alguien.visible = true;
    if (t >= 45.0 && t < 52.5) {
      alguien.position.set(-3.4, 0, -1.7);
      alguien.rotation.y = Math.PI * 0.95;
    } else if (t >= 52.5 && t < 64.0) {
      alguien.position.set(-1.0, 0, -3.7);
      alguien.rotation.y = -Math.PI * 0.6;
    } else if (t >= 64.0 && t < 69.0) {
      alguien.position.copy(pos).addScaledVector(f, -0.12).addScaledVector(r, 0.32);
      alguien.rotation.y = yaw;
    } else alguien.visible = false;
  };

  return {
    grupo: g,
    pantalla,
    seguridad,
    camaraMonitor,
    actualizar,
    desechar: () =>
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      }),
  };
};
