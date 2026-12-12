// El túnel por dentro, reutilizable en las tres partes. Por fuera la nave mide 30 m (gasolinera.ts); por dentro no se
// acaba: piso, paredes y techo se estiran con el coche y los tramos (jabón, cepillos, rodillo, panel, enjuague, cera,
// secado) se repiten cada TUNEL.modulo metros. Las lámparas de los dos lados siguen hasta perderse en el vapor (con
// un halo cada una, para que de lejos se lean como dos filas de luces).
// Opciones (Parte 2): un tramo donde el túnel se abre a dos carriles (sin pared derecha, columnas y otra banda al lado,
// sin cepillos ni arcos en ese tramo) y la tarjeta enmicada de la Administración en alguna pared.
import * as THREE from 'three';
import { base, emisor, halo, impreso, lampara, ZONA, type Comunes } from './materiales';
import { texturaLed, texturaPlaca, texturaTarjeta } from './impresos';
import { caja, viga } from './coche';
import { CEPILLO, LAMPARAS_TUNEL, PANEL_LED, PLACA_POS, RODILLO, TRAMO, TUNEL } from './medidas';

export type Luz = { pos: THREE.Vector3; color: THREE.Vector3; zona: number };
export type EstadoTunel = {
  zCoche: number;
  /** Ángulo de los cepillos (rad) y qué tanto están pegados al coche (0 retirados, 1 tallando). */
  giro: number;
  pegados: number;
  panel: string;
  /** Distancia que ha corrido la banda (para los rodillos del piso). */
  banda: number;
  /** Multiplicador de las lámparas (parpadeos). */
  luz: number;
  /** (Parte 3) z del mundo donde se acaba el túnel (ahí va una salida); sin esto no se acaba. */
  fin?: number;
};

export type OpcionesTunel = {
  /** La placa de inspección de la Parte 1. */
  placa?: boolean;
  /** Tramo de dos carriles (mundo): de z0 a z1 (z1 < z0) no hay pared derecha; el otro carril va centrado en x. */
  carril2?: { z0: number; z1: number; x: number };
  /** Tarjeta enmicada: centro, giro (rad, en y) y ancho. */
  tarjeta?: { pos: readonly [number, number, number]; giro: number; ancho: number };
};

const N_LAMPARAS = 64;
const N_MODULOS = 8;
const COLOR_LAMPARA = new THREE.Vector3(1.0, 0.98, 0.9);
export const INTENSIDAD_TUNEL = 0.42;

export const construirTunel = (c: Comunes, familia: string, aniso: number, op: OpcionesTunel = {}) => {
  const g = new THREE.Group();
  const T = TUNEL;
  const uBanda = { value: 0 };

  // ── piso, paredes y techo (se estiran cada cuadro; los patrones van en coordenadas del mundo)
  const unidad = new THREE.PlaneGeometry(1, 1);
  const piso = new THREE.Mesh(unidad, base(c, '#5e5d59', 2, 'mundo', ZONA.tunel, uBanda));
  piso.rotation.x = -Math.PI / 2;
  const techo = new THREE.Mesh(unidad, base(c, '#4d5156', 1, 'mundo', ZONA.tunel));
  techo.rotation.x = Math.PI / 2;
  const lamina = base(c, '#c9cbc7', 1, 'mundo', ZONA.tunel);
  const paredI = new THREE.Mesh(unidad, lamina);
  paredI.rotation.y = Math.PI / 2;
  const paredD = new THREE.Mesh(unidad, lamina);
  paredD.rotation.y = -Math.PI / 2;
  // lo que sigue de la pared derecha después del tramo de dos carriles
  const paredD2 = new THREE.Mesh(unidad, lamina);
  paredD2.rotation.y = -Math.PI / 2;
  // zoclo de concreto y riel guía de la llanta
  const zoclo = base(c, '#77746c', 8, 'mundo', ZONA.tunel);
  const zocloI = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 1), zoclo);
  const zocloD = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 1), zoclo);
  const zocloD2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 1), zoclo);
  const acero = base(c, '#8f9497', 8, 'mundo', ZONA.tunel);
  const riel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 1), acero);
  const riel2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 1), acero);
  g.add(piso, techo, paredI, paredD, paredD2, zocloI, zocloD, zocloD2, riel, riel2);

  // ── lámparas: carcasa y tubo, en los dos lados
  const brilloLamp = new THREE.Vector3().copy(COLOR_LAMPARA).multiplyScalar(1.1);
  const matLamp = lampara(c, brilloLamp);
  const carcasa = base(c, '#9a9c9a', 8, 'mundo', ZONA.tunel);
  const geoTubo = new THREE.PlaneGeometry(0.14, LAMPARAS_TUNEL.largo);
  const geoCarc = new THREE.BoxGeometry(0.22, 0.08, LAMPARAS_TUNEL.largo + 0.1);
  const lamparas: THREE.Group[] = [];
  const matHalo = halo(c, brilloLamp);
  const geoHalo = new THREE.PlaneGeometry(1.3, 0.55);
  for (let i = 0; i < N_LAMPARAS * 2; i++) {
    const l = new THREE.Group();
    const s = i % 2 === 0 ? -1 : 1;
    const ca = new THREE.Mesh(geoCarc, carcasa);
    ca.position.set(s * LAMPARAS_TUNEL.x, LAMPARAS_TUNEL.y + 0.05, 0);
    const tu = new THREE.Mesh(geoTubo, matLamp);
    tu.rotation.x = Math.PI / 2;
    tu.position.set(s * LAMPARAS_TUNEL.x, LAMPARAS_TUNEL.y, 0);
    const ha = new THREE.Mesh(geoHalo, matHalo);
    ha.position.set(s * LAMPARAS_TUNEL.x, LAMPARAS_TUNEL.y - 0.04, 0);
    l.add(ca, tu, ha);
    g.add(l);
    lamparas.push(l);
  }

  // ── tramos
  const uLed = { value: texturaLed('') };
  const matLed = emisor(c, uLed, 3.2, 'mundo', ZONA.tunel);
  const marco = base(c, '#5f6d78', 8, 'mundo', ZONA.tunel);
  const tubo = base(c, '#b7b9b4', 8, 'mundo', ZONA.tunel);
  const cerdas = base(c, '#5a7290', 7, 'mundo', ZONA.tunel);
  const cerdas2 = base(c, '#6c7a5a', 7, 'mundo', ZONA.tunel);
  const negro = base(c, '#1a1b1c', 4, 'mundo', ZONA.tunel);
  type Modulo = { g: THREE.Group; cepI: THREE.Mesh; cepD: THREE.Mesh; rod: THREE.Mesh };
  const arco = (m: THREE.Group, z: number, boquillas: boolean) => {
    const a = 0.12;
    caja(m, marco, -T.x + 0.1, -T.x + 0.1 + a, 0, 3.0, z - a / 2, z + a / 2);
    caja(m, marco, T.x - 0.1 - a, T.x - 0.1, 0, 3.0, z - a / 2, z + a / 2);
    caja(m, marco, -T.x + 0.1, T.x - 0.1, 2.9, 3.0, z - a / 2, z + a / 2);
    if (boquillas) {
      viga(m, tubo, [-T.x + 0.3, 0.3, z + 0.1], [-T.x + 0.3, 2.8, z + 0.1], 0.05);
      viga(m, tubo, [T.x - 0.3, 0.3, z + 0.1], [T.x - 0.3, 2.8, z + 0.1], 0.05);
      viga(m, tubo, [-T.x + 0.3, 2.8, z + 0.1], [T.x - 0.3, 2.8, z + 0.1], 0.05);
      for (let k = 0; k < 9; k++) caja(m, negro, -1.6 + k * 0.4 - 0.02, -1.6 + k * 0.4 + 0.02, 2.72, 2.78, z + 0.08, z + 0.14);
    }
  };
  const modulos: Modulo[] = [];
  for (let k = 0; k < N_MODULOS; k++) {
    const m = new THREE.Group();
    arco(m, TRAMO.jabon, true);
    arco(m, TRAMO.enjuague, true);
    arco(m, TRAMO.cera, true);
    // cepillos laterales en sus brazos
    const geoCep = new THREE.CylinderGeometry(CEPILLO.r, CEPILLO.r, CEPILLO.alto, 28, 1);
    const cepI = new THREE.Mesh(geoCep, cerdas);
    const cepD = new THREE.Mesh(geoCep, cerdas);
    cepI.position.set(-CEPILLO.x, CEPILLO.y, TRAMO.cepillos);
    cepD.position.set(CEPILLO.x, CEPILLO.y, TRAMO.cepillos);
    m.add(cepI, cepD);
    for (const s of [-1, 1]) {
      caja(m, marco, s * (T.x - 0.25) - 0.06, s * (T.x - 0.25) + 0.06, 0, 2.6, TRAMO.cepillos - 0.06, TRAMO.cepillos + 0.06);
      viga(m, marco, [s * (T.x - 0.25), 2.4, TRAMO.cepillos], [s * CEPILLO.x, 2.4, TRAMO.cepillos], 0.08);
    }
    // rodillo de arriba
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(RODILLO.r, RODILLO.r, RODILLO.largo, 28, 1), cerdas2);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, RODILLO.y, TRAMO.rodillo);
    m.add(rod);
    arco(m, TRAMO.rodillo, false);
    // panel LED sobre el carril, colgado del techo
    caja(m, negro, -PANEL_LED.w / 2 - 0.06, PANEL_LED.w / 2 + 0.06, PANEL_LED.y - PANEL_LED.h / 2 - 0.05, PANEL_LED.y + PANEL_LED.h / 2 + 0.05, TRAMO.panel - 0.1, TRAMO.panel);
    const led = new THREE.Mesh(new THREE.PlaneGeometry(PANEL_LED.w, PANEL_LED.h), matLed);
    led.position.set(0, PANEL_LED.y, TRAMO.panel + 0.003);
    m.add(led);
    viga(m, marco, [-0.8, PANEL_LED.y + PANEL_LED.h / 2, TRAMO.panel - 0.05], [-0.8, T.alto, TRAMO.panel - 0.05], 0.05);
    viga(m, marco, [0.8, PANEL_LED.y + PANEL_LED.h / 2, TRAMO.panel - 0.05], [0.8, T.alto, TRAMO.panel - 0.05], 0.05);
    // secadores: dos cajas grandes arriba y a los lados
    caja(m, marco, -1.2, 1.2, 2.55, 2.95, TRAMO.secado - 0.4, TRAMO.secado + 0.4);
    caja(m, negro, -1.1, 1.1, 2.5, 2.56, TRAMO.secado - 0.3, TRAMO.secado + 0.3);
    for (const s of [-1, 1]) caja(m, marco, s * (T.x - 0.45) - 0.2, s * (T.x - 0.45) + 0.2, 0.3, 2.2, TRAMO.secado - 0.35, TRAMO.secado + 0.35);
    g.add(m);
    modulos.push({ g: m, cepI, cepD, rod });
  }

  // ── la placa de inspección (detalle escondido de la Parte 1)
  if (op.placa !== false) {
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(PLACA_POS.w, PLACA_POS.h), impreso(c, texturaPlaca(familia, aniso), 'mundo', ZONA.tunel));
    placa.position.set(PLACA_POS.x, PLACA_POS.y, PLACA_POS.z);
    placa.rotation.y = Math.PI / 2;
    g.add(placa);
  }
  // ── la tarjeta enmicada (detalle escondido de la Parte 2)
  if (op.tarjeta) {
    const tj = op.tarjeta;
    const tarjeta = new THREE.Mesh(new THREE.PlaneGeometry(tj.ancho, tj.ancho / 1.406), impreso(c, texturaTarjeta(familia, aniso), 'mundo', ZONA.tunel));
    tarjeta.position.set(...tj.pos);
    tarjeta.rotation.y = tj.giro;
    g.add(tarjeta);
  }

  // ── el tramo de dos carriles: piso, techo y pared del otro lado, columnas entre carriles, rieles y lámparas
  const c2 = op.carril2;
  const lucesC2: THREE.Vector3[] = [];
  if (c2) {
    const largo = c2.z0 - c2.z1 + 60;
    const zc = (c2.z0 + c2.z1) / 2;
    const x0 = T.x;
    const x1 = c2.x + T.x;
    const ancho = x1 - x0;
    const p2 = new THREE.Mesh(unidad, base(c, '#5e5d59', 2, 'mundo', ZONA.tunel, uBanda));
    p2.rotation.x = -Math.PI / 2;
    p2.scale.set(ancho, largo, 1);
    p2.position.set((x0 + x1) / 2, 0.001, zc);
    const t2 = new THREE.Mesh(unidad, base(c, '#4d5156', 1, 'mundo', ZONA.tunel));
    t2.rotation.x = Math.PI / 2;
    t2.scale.set(ancho, largo, 1);
    t2.position.set((x0 + x1) / 2, T.alto, zc);
    const w2 = new THREE.Mesh(unidad, lamina);
    w2.rotation.y = -Math.PI / 2;
    w2.scale.set(largo, T.alto, 1);
    w2.position.set(x1, T.alto / 2, zc);
    g.add(p2, t2, w2);
    caja(g, zoclo, x1 - 0.12, x1, 0, 0.4, zc - largo / 2, zc + largo / 2);
    for (const dx of [-0.94, -0.56]) caja(g, acero, c2.x + dx - 0.025, c2.x + dx + 0.025, 0, 0.1, zc - largo / 2, zc + largo / 2);
    // columnas y la viga de arriba entre los dos carriles
    for (let z = c2.z0 - 1.5; z > c2.z1; z -= 3.6) caja(g, marco, x0 - 0.12, x0 + 0.12, 0, T.alto, z - 0.12, z + 0.12);
    caja(g, marco, x0 - 0.1, x0 + 0.1, T.alto - 0.3, T.alto, c2.z1, c2.z0);
    // lámparas del otro carril
    for (let z = c2.z0 + 28; z > c2.z1 - 28; z -= LAMPARAS_TUNEL.paso) {
      for (const s of [-1, 1]) {
        const x = c2.x + s * LAMPARAS_TUNEL.x;
        const ca = new THREE.Mesh(geoCarc, carcasa);
        ca.position.set(x, LAMPARAS_TUNEL.y + 0.05, z);
        const tu = new THREE.Mesh(geoTubo, matLamp);
        tu.rotation.x = Math.PI / 2;
        tu.position.set(x, LAMPARAS_TUNEL.y, z);
        const ha = new THREE.Mesh(geoHalo, matHalo);
        ha.position.set(x, LAMPARAS_TUNEL.y - 0.04, z);
        g.add(ca, tu, ha);
        lucesC2.push(new THREE.Vector3(x, LAMPARAS_TUNEL.y - 0.05, z));
      }
    }
  }
  /** Un tramo de cepillos y arcos que cae en el tramo de dos carriles no se pone. */
  const tapadoPorCarril2 = (zm: number) => !!c2 && zm - T.modulo < c2.z0 && zm > c2.z1;

  const largoVisible = 170;
  /** Lámparas del túnel cerca de un punto (para el arreglo de luces). */
  const lucesCerca = (z: number, luz: number): Luz[] => {
    const out: Luz[] = [];
    const j0 = Math.max(0, Math.floor(-z / LAMPARAS_TUNEL.paso) - 4);
    for (let j = j0; j < j0 + 9; j++) {
      const zl = -LAMPARAS_TUNEL.paso * (j + 0.5);
      for (const s of [-1, 1]) out.push({ pos: new THREE.Vector3(s * LAMPARAS_TUNEL.x, LAMPARAS_TUNEL.y - 0.05, zl), color: COLOR_LAMPARA.clone().multiplyScalar(INTENSIDAD_TUNEL * luz), zona: ZONA.tunel });
    }
    for (const p of lucesC2) if (Math.abs(p.z - z) < 9) out.push({ pos: p.clone(), color: COLOR_LAMPARA.clone().multiplyScalar(INTENSIDAD_TUNEL * luz), zona: ZONA.tunel });
    return out;
  };

  const actualizar = (e: EstadoTunel) => {
    const fin = e.fin ?? -Infinity;
    const zFin = Math.max(fin, Math.min(-2, e.zCoche - largoVisible));
    const L = -zFin;
    const zc = zFin / 2;
    piso.scale.set(2 * T.x, L, 1);
    piso.position.set(0, 0, zc);
    techo.scale.set(2 * T.x, L, 1);
    techo.position.set(0, T.alto, zc);
    paredI.scale.set(L, T.alto, 1);
    paredI.position.set(-T.x, T.alto / 2, zc);
    // pared derecha: entera, o cortada por el tramo de dos carriles
    const tramoD = (pared: THREE.Mesh, zocloP: THREE.Mesh, za: number, zb: number) => {
      const largo = za - zb;
      pared.visible = largo > 0.01;
      zocloP.visible = largo > 0.01;
      if (!pared.visible) return;
      pared.scale.set(largo, T.alto, 1);
      pared.position.set(T.x, T.alto / 2, (za + zb) / 2);
      zocloP.scale.set(1, 1, largo);
      zocloP.position.set(T.x - 0.06, 0.2, (za + zb) / 2);
    };
    if (c2) {
      tramoD(paredD, zocloD, 0, Math.max(c2.z0, zFin));
      tramoD(paredD2, zocloD2, Math.min(c2.z1, 0), Math.min(c2.z1, zFin));
    } else {
      tramoD(paredD, zocloD, 0, zFin);
      tramoD(paredD2, zocloD2, 0, 0);
    }
    zocloI.scale.set(1, 1, L);
    zocloI.position.set(-T.x + 0.06, 0.2, zc);
    riel.scale.set(1, 1, L);
    riel.position.set(-0.94, 0.05, zc);
    riel2.scale.set(1, 1, L);
    riel2.position.set(-0.56, 0.05, zc);
    uBanda.value = e.banda;
    // lámparas: desde un poco atrás del coche hasta el fondo
    const j0 = Math.max(0, Math.floor(-e.zCoche / LAMPARAS_TUNEL.paso) - 6);
    lamparas.forEach((l, i) => {
      const j = j0 + Math.floor(i / 2);
      l.position.z = -LAMPARAS_TUNEL.paso * (j + 0.5);
      l.visible = l.position.z > fin + 0.6;
    });
    brilloLamp.copy(COLOR_LAMPARA).multiplyScalar(1.1 * e.luz);
    // tramos
    const k0 = Math.max(0, Math.floor((-e.zCoche - 14) / T.modulo));
    // el tramo que talla es el de los cepillos más cercanos al coche
    const kTalla = Math.max(0, Math.round((-e.zCoche + TRAMO.cepillos) / T.modulo));
    modulos.forEach((m, i) => {
      const k = k0 + i;
      m.g.position.z = -k * T.modulo;
      m.g.visible = !tapadoPorCarril2(-k * T.modulo) && -k * T.modulo + TRAMO.secado - 0.5 > fin;
      // solo el tramo de junto al coche talla: los demás tienen los cepillos retirados y quietos
      const talla = k === kTalla ? e.pegados : 0;
      const x = CEPILLO.x + 0.35 * (1 - talla);
      m.cepI.position.x = -x;
      m.cepD.position.x = x;
      const giro = k === kTalla ? e.giro : 0;
      m.cepI.rotation.y = giro;
      m.cepD.rotation.y = -giro;
      m.rod.rotation.x = giro * 0.8;
      // retirado, el rodillo sube casi al techo (no tapa las filas de lámparas del fondo)
      m.rod.position.y = RODILLO.y + 0.85 * (1 - talla);
    });
    uLed.value = texturaLed(e.panel);
  };

  return {
    grupo: g,
    actualizar,
    lucesCerca,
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
