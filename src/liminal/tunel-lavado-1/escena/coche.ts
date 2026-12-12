// El coche por dentro (sedán de los 90, volante a la izquierda), visto desde el asiento del conductor. Pieza
// reutilizable para las tres partes: todo lo que cambia entra por `actualizar(estado)`.
//   - Tablero casi negro con capucha sobre el cuadro, consola impresa (rejillas, radio de casete, clima), guantera;
//     velocímetro, total y PARCIAL de tambores que giran (desenfocados si van rápido) y reloj verde.
//   - Volante con su centro, palancas de luces, palanca (P R N D), freno de mano.
//   - Asientos de terciopelo café claro con pliegues, costados y cabeceras; cinturones colgando del poste.
//   - Puertas en tres tonos (alfombra, terciopelo, vinil) con descansabrazos, manivela, manija interior, bocina y
//     seguros de botón. El copiloto no tiene botón: solo el agujero en su moldura. Su puerta es una pieza aparte que
//     se entreabre (rendija de luz) y su manija se levanta.
//   - Forro del techo que se hunde donde pisan; luz de techo que se prende; viseras, espejo, agarraderas.
//   - Vidrios con marco negro, tierra, agua, espuma, tiras de la cortina, sombras de los cepillos, palmas y nudillos.
import * as THREE from 'three';
import { base, cristal, emisor, forro, impreso, lampara, rendija, tambor, type Comunes, type UniformesCristal } from './materiales';
import { texturaCaratula, texturaConsola, texturaDigitos, texturaReloj } from './impresos';
import { COCHE, CONSOLA, CUADRO, DOMO, MANIJA, MEDALLON, PALANCA, PARABRISAS, PARCIAL_POS, PUERTAS, RELOJ, SEGURO_POS, SEGURO_SUBE, TAMBOR, TOTAL_POS, VOLANTE } from './medidas';
import { MAX_ABOLLADURAS } from '../tiempos';

type V = readonly [number, number, number];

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

/** Cuadrilátero con uv: a abajo-izq., b abajo-der., c arriba-der., d arriba-izq. */
export const cuadri = (g: THREE.Object3D, m: THREE.Material, a: V, b: V, c: V, d: V) => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
  geo.computeVertexNormals();
  const me = new THREE.Mesh(geo, m);
  g.add(me);
  return me;
};

/** Viga de sección cuadrada entre dos puntos. */
export const viga = (g: THREE.Object3D, m: THREE.Material, a: V, b: V, ancho: number, hondo = ancho) => {
  const va = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(va);
  const me = new THREE.Mesh(new THREE.BoxGeometry(ancho, d.length(), hondo), m);
  me.position.copy(va).addScaledVector(d, 0.5);
  me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  g.add(me);
  return me;
};

/** Cabecera acolchonada (cápsula aplastada) a lo ancho, en x. */
export const cabecera = (g: THREE.Object3D, m: THREE.Material, x: number, y: number, z: number, ancho = 0.26) => {
  const me = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, ancho - 0.15, 6, 14), m);
  me.rotation.z = Math.PI / 2;
  me.scale.set(1, 1, 0.6);
  me.position.set(x, y, z);
  g.add(me);
  return me;
};

/** Fuerza (0…1) de la palma en cada vidrio. */
export type Palmas = { atrasIzq: number; medallon: number; atrasDer: number; copiloto: number };

export type EstadoCoche = {
  parcial: number;
  total: number;
  velParcial: number;
  reloj: string;
  palanca: 'P' | 'R' | 'N' | 'D';
  seguros: { conductor: number; atrasIzq: number; atrasDer: number };
  abolladuras: Array<[number, number, number, number]>;
  botonParcial: number;
  vidrios: { espuma: number; espumaLados: number; agua: number; tierra: number; tiras: number; hueco: number; ventanaAbajo: boolean };
  /** Sombras de los cepillos: k intensidad, pos −1 (adelante del coche) … 1 (atrás). */
  sombra: { k: number; pos: number };
  palmas?: Palmas;
  /** Nudillos en el vidrio del copiloto, junto a la manija (0…1). */
  nudillos?: number;
  /** Puerta del copiloto: manija interior (0 abajo, 1 levantada) y apertura (0 cerrada, 1 un dedo). */
  copiloto?: { manija: number; abre: number };
  /** Luz del techo (0 apagada, 1 prendida). */
  domo?: number;
};

/** Posiciones (continuas) de los tambores de un odómetro, del de la derecha al de la izquierda. */
export const tambores = (x: number, n: number) => {
  const out: number[] = [];
  let menor = 0;
  for (let k = 0; k < n; k++) {
    const p10 = Math.pow(10, k);
    let p: number;
    if (k === 0) p = ((x % 10) + 10) % 10;
    else {
      const baseD = Math.floor(x / p10) % 10;
      p = baseD + (menor > 9 ? menor - 9 : 0);
    }
    out.push(p);
    menor = p;
  }
  return out;
};

/** Dónde cae cada palma sobre su vidrio (m desde la esquina a del vidrio: x a lo largo, y hacia arriba). */
const PALMA_EN = { atrasIzq: [0.5, 0.17], medallon: [0.72, 0.34], atrasDer: [0.42, 0.17], copiloto: [0.22, 0.14] } as const;
const NUDILLOS_EN = [0.11, 0.07] as const;
/** Cuánto gira la puerta del copiloto con "un dedo" abierta (rad): exagerado para que la rendija se lea en el celular. */
export const UN_DEDO = 0.075;

export const construirCoche = (c: Comunes, familia: string, aniso: number) => {
  const g = new THREE.Group();
  const M = COCHE.mitad;

  // ── materiales: plásticos casi negros con grano, terciopelo café claro, alfombra oscura, forro beige
  const plastico = base(c, '#2c2d30', 12, 'coche');
  const plasticoMedio = base(c, '#46474b', 12, 'coche');
  const plasticoClaro = base(c, '#8d8a82', 4, 'coche');
  const tela = base(c, '#8c7a61', 9, 'coche');
  const telaLisa = base(c, '#7e6d57', 5, 'coche');
  const alfombra = base(c, '#2b2b2d', 11, 'coche');
  const forroPilar = base(c, '#9b958a', 5, 'coche');
  const negro = base(c, '#141415', 4, 'coche');
  const cromo = base(c, '#b8b6b0', 8, 'coche');
  const cinta = base(c, '#2a2b2e', 5, 'coche');
  const matAnillo = base(c, '#9a9387', 4, 'coche');

  // ── piso, túnel central, consola y freno de mano
  caja(g, alfombra, -M, M, COCHE.piso - 0.02, COCHE.piso, -0.95, 1.9);
  caja(g, alfombra, -0.15, 0.19, COCHE.piso, 0.4, -0.7, 0.85);
  caja(g, plastico, -0.12, 0.16, COCHE.piso, 0.48, -0.55, 0.45);
  caja(g, negro, -0.07, 0.11, 0.479, 0.485, 0.16, 0.32);
  viga(g, plasticoMedio, [0.02, 0.48, 0.2], [0.02, 0.55, 0.43], 0.035, 0.03);

  // ── asientos: cojín con pliegues y costados, respaldo con costados, cabecera con dos postes
  const asiento = (xc: number, zr: number, conCojin: boolean) => {
    if (conCojin) {
      caja(g, plasticoMedio, xc - 0.27, xc + 0.27, COCHE.piso, 0.42, -0.12, 0.4);
      caja(g, tela, xc - 0.24, xc + 0.24, 0.42, 0.55, -0.15, 0.42);
      for (const s of [-1, 1]) caja(g, telaLisa, xc + s * 0.27 - 0.035, xc + s * 0.27 + 0.035, 0.42, 0.6, -0.15, 0.42);
    }
    viga(g, tela, [xc, 0.56, zr], [xc, 1.13, zr + 0.15], 0.48, 0.14);
    for (const s of [-1, 1]) viga(g, telaLisa, [xc + s * 0.265, 0.58, zr - 0.02], [xc + s * 0.265, 1.08, zr + 0.11], 0.06, 0.17);
    for (const s of [-1, 1]) viga(g, cromo, [xc + s * 0.06, 1.12, zr + 0.16], [xc + s * 0.06, 1.19, zr + 0.18], 0.011);
    cabecera(g, telaLisa, xc, 1.245, zr + 0.2);
  };
  asiento(0.41, 0.45, true);
  asiento(-0.41, 0.62, false);
  // banca de atrás, cabeceras, repisa con bocinas
  caja(g, tela, -0.8, 0.8, 0.4, 0.55, 0.85, 1.45);
  viga(g, tela, [0, 0.55, 1.5], [0, 1.02, 1.68], 1.6, 0.16);
  for (const x of [-0.46, 0.46]) cabecera(g, telaLisa, x, 1.09, 1.7, 0.24);
  caja(g, plastico, -0.8, 0.8, 0.98, 1.02, 1.6, 1.98);
  for (const x of [-0.5, 0.5]) caja(g, negro, x - 0.11, x + 0.11, 1.02, 1.03, 1.74, 1.9);
  // cinturones colgando de los postes B
  for (const s of [-1, 1]) {
    viga(g, cinta, [s * (M - 0.035), 1.22, PUERTAS.zB + 0.02], [s * (M - 0.05), 0.56, PUERTAS.zB + 0.06], 0.048, 0.005);
    caja(g, plasticoMedio, s * (M - 0.06) - 0.02, s * (M - 0.06) + 0.02, 1.2, 1.26, PUERTAS.zB - 0.01, PUERTAS.zB + 0.04);
  }

  // ── tablero
  caja(g, plastico, -M, M, 0.94, 0.97, -0.95, -0.62);
  caja(g, negro, -0.62, 0.62, 0.97, 0.973, -0.87, -0.8); // ranura del desempañador
  // capucha curva sobre el cuadro de instrumentos
  const capucha = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.41, 20, 1, true, 0, Math.PI), plastico);
  capucha.rotation.z = Math.PI / 2;
  capucha.position.set(CUADRO.x, 0.948, -0.565);
  g.add(capucha);
  caja(g, negro, -0.59, -0.575, 0.78, 0.95, -0.66, -0.5);
  caja(g, negro, -0.185, -0.17, 0.78, 0.95, -0.66, -0.5);
  caja(g, plastico, -M, M, 0.48, 0.79, -0.7, -0.52);
  caja(g, plastico, -M, -0.59, 0.79, 0.94, -0.7, -0.52);
  caja(g, plastico, -0.17, M, 0.79, 0.94, -0.7, -0.52);
  // consola impresa (rejillas, radio de casete y clima), rejillas de las orillas, guantera con su jaladera
  plano(g, impreso(c, texturaConsola(familia, aniso), 'coche'), CONSOLA.w, CONSOLA.h, [CONSOLA.x, CONSOLA.y, -0.5175], [0, 0, 0]);
  for (const x of [-0.75, 0.68]) {
    caja(g, negro, x - 0.06, x + 0.06, 0.82, 0.87, -0.523, -0.515);
    for (let k = 0; k < 4; k++) caja(g, plasticoMedio, x - 0.058, x + 0.058, 0.826 + k * 0.012, 0.829 + k * 0.012, -0.526, -0.52);
  }
  caja(g, plasticoMedio, 0.3, 0.76, 0.58, 0.75, -0.524, -0.515);
  caja(g, negro, 0.49, 0.57, 0.71, 0.724, -0.528, -0.52);
  // reloj verde
  const uReloj = { value: texturaReloj('2:17') };
  plano(g, emisor(c, uReloj, 1.4, 'coche'), RELOJ.w, RELOJ.h, [RELOJ.x, RELOJ.y, RELOJ.z], [0, 0, 0]);

  // ── carátula y tambores
  const cuadro = new THREE.Group();
  cuadro.position.set(CUADRO.x, CUADRO.y, CUADRO.z);
  cuadro.rotation.x = CUADRO.inclina;
  g.add(cuadro);
  plano(cuadro, impreso(c, texturaCaratula(familia, aniso), 'coche', 2, 0.32), CUADRO.w, CUADRO.h, [0, 0, 0], [0, 0, 0]);
  caja(cuadro, negro, -CUADRO.w / 2, CUADRO.w / 2, -CUADRO.h / 2, CUADRO.h / 2, -0.04, -0.035);
  const geoTambor = new THREE.CylinderGeometry(TAMBOR.r, TAMBOR.r, TAMBOR.ancho * 0.96, 40, 1);
  geoTambor.rotateZ(Math.PI / 2);
  const digBlanco = texturaDigitos(familia, false);
  const digNegro = texturaDigitos(familia, true);
  const hacerTambores = (pos: { x: number; y: number }, n: number, ultimoInvertido: boolean) => {
    const lista: Array<{ me: THREE.Mesh; u: { uBlur: THREE.IUniform<number>; uLuzT: THREE.IUniform<number> } }> = [];
    for (let k = 0; k < n; k++) {
      // k = 0 es el de la derecha
      const inv = ultimoInvertido && k === 0;
      const { m, u } = tambor(c, inv ? digNegro : digBlanco, TAMBOR.ancho);
      const me = new THREE.Mesh(geoTambor, m);
      me.position.set(pos.x + ((n - 1) / 2 - k) * TAMBOR.ancho, pos.y, -TAMBOR.r - 0.0012);
      cuadro.add(me);
      lista.push({ me, u });
    }
    return lista;
  };
  const tParcial = hacerTambores(PARCIAL_POS, 4, true);
  const tTotal = hacerTambores(TOTAL_POS, 6, false);
  // botón del parcial (vástago que sale del vidrio)
  const boton = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.03, 12), plasticoClaro);
  boton.rotation.x = Math.PI / 2;
  cuadro.add(boton);
  const BOTON_XY = [0.045, -0.05] as const;
  boton.position.set(BOTON_XY[0], BOTON_XY[1], 0.012);

  // ── volante con su centro, columna y palancas de luces
  const volante = new THREE.Group();
  volante.position.set(VOLANTE.x, VOLANTE.y, VOLANTE.z);
  volante.rotation.x = -VOLANTE.inclina;
  g.add(volante);
  volante.add(new THREE.Mesh(new THREE.TorusGeometry(VOLANTE.r, 0.021, 10, 48), negro));
  const centro = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.08, 0.05, 24), plastico);
  centro.rotation.x = Math.PI / 2;
  centro.position.z = 0.01;
  volante.add(centro);
  viga(volante, negro, [-0.06, -0.01, 0], [-VOLANTE.r, -0.03, 0], 0.034, 0.016);
  viga(volante, negro, [0.06, -0.01, 0], [VOLANTE.r, -0.03, 0], 0.034, 0.016);
  viga(volante, negro, [0, -0.06, 0], [0, -VOLANTE.r, 0], 0.04, 0.016);
  viga(g, plastico, [VOLANTE.x, VOLANTE.y - 0.03, VOLANTE.z - 0.02], [VOLANTE.x, 0.72, -0.6], 0.08);
  for (const s of [-1, 1]) viga(g, negro, [VOLANTE.x + s * 0.035, VOLANTE.y - 0.06, VOLANTE.z - 0.1], [VOLANTE.x + s * 0.17, VOLANTE.y - 0.045, VOLANTE.z - 0.07], 0.013);

  // ── palanca
  caja(g, negro, PALANCA.x - 0.04, PALANCA.x + 0.04, 0.48, 0.485, PALANCA.z - 0.09, PALANCA.z + 0.09);
  const palanca = new THREE.Group();
  palanca.position.set(PALANCA.x, 0.485, PALANCA.z);
  g.add(palanca);
  viga(palanca, plasticoClaro, [0, 0, 0], [0, 0.13, 0.01], 0.014);
  const pomo = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 10), negro);
  pomo.position.set(0, 0.15, 0.012);
  pomo.scale.set(1, 1.25, 1);
  palanca.add(pomo);
  const POS_PALANCA = { P: -0.06, R: -0.035, N: -0.01, D: 0.015 } as const;

  // ── puertas: alfombra abajo, terciopelo al centro, vinil arriba; descansabrazos, manivela, manija, bocina
  const geoDisco = new THREE.CylinderGeometry(0.028, 0.028, 0.012, 18);
  geoDisco.rotateZ(Math.PI / 2);
  const panelPuerta = (gp: THREE.Object3D, s: number, z0: number, z1: number, delantera: boolean) => {
    const x = s * M;
    caja(gp, alfombra, x - 0.012, x + 0.012, COCHE.piso, 0.58, z0 + 0.01, z1 - 0.01);
    caja(gp, plasticoMedio, x - 0.012, x + 0.012, 0.58, COCHE.cinturon - 0.02, z0 + 0.01, z1 - 0.01);
    caja(gp, tela, x - 0.015, x + 0.015, 0.6, 0.79, z0 + 0.06, z1 - 0.06);
    caja(gp, plastico, x - s * 0.085, x, 0.64, 0.7, z0 + 0.14, z1 - 0.2);
    caja(gp, plastico, x - s * 0.06, x, COCHE.cinturon - 0.025, COCHE.cinturon, z0, z1);
    // manivela de la ventana
    const zm = z1 - (delantera ? 0.34 : 0.3);
    const disco = new THREE.Mesh(geoDisco, cromo);
    disco.position.set(x - s * 0.022, 0.745, zm);
    gp.add(disco);
    viga(gp, cromo, [x - s * 0.03, 0.745, zm], [x - s * 0.03, 0.705, zm + 0.065], 0.012, 0.008);
    viga(gp, negro, [x - s * 0.03, 0.705, zm + 0.065], [x - s * 0.07, 0.705, zm + 0.065], 0.016);
    if (delantera) {
      // bocina y bolsa de mapas
      const bocina = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.01, 24), negro);
      bocina.rotation.z = Math.PI / 2;
      bocina.position.set(x - s * 0.016, 0.46, z0 + 0.2);
      gp.add(bocina);
      caja(gp, plastico, x - s * 0.05, x, 0.36, 0.5, z0 + 0.34, z1 - 0.12);
    }
    // manija interior: hueco oscuro y palanca que gira desde su punta de adelante
    const zh = z0 + (delantera ? MANIJA.zDelantera : MANIJA.zTrasera);
    caja(gp, negro, x - s * 0.017, x - s * 0.004, MANIJA.y - 0.028, MANIJA.y + 0.028, zh - 0.02, zh + 0.13);
    const lev = new THREE.Group();
    lev.position.set(x - s * 0.022, MANIJA.y, zh);
    gp.add(lev);
    caja(lev, cromo, -0.006, 0.006, -0.01, 0.01, 0, 0.11);
    return lev;
  };
  // la puerta del copiloto se arma en su propia bisagra (adelante), para poder entreabrirla
  const bisagra = new THREE.Group();
  bisagra.position.set(M, 0, PUERTAS.z0);
  g.add(bisagra);
  const hoja = new THREE.Group();
  hoja.position.set(-M, 0, -PUERTAS.z0);
  bisagra.add(hoja);
  let manijaCopiloto: THREE.Group | null = null;
  for (const s of [-1, 1] as const) {
    for (const [z0, z1, del] of [[PUERTAS.z0, PUERTAS.zB, true], [PUERTAS.zB, PUERTAS.z1, false]] as const) {
      const lev = panelPuerta(s > 0 && del ? hoja : g, s, z0, z1, del);
      if (s > 0 && del) manijaCopiloto = lev;
    }
    const x = s * M;
    // pilares B y C y la orilla del techo
    caja(g, forroPilar, x - s * 0.05, x, COCHE.cinturon, COCHE.techo, PUERTAS.zB - 0.05, PUERTAS.zB + 0.05);
    viga(g, forroPilar, [x - s * 0.03, COCHE.cinturon, MEDALLON.z0 - 0.48], [x * 0.94, COCHE.techo, MEDALLON.z1 - 0.04], 0.1, 0.06);
    // pilar A, por la orilla del parabrisas
    viga(g, forroPilar, [s * (PARABRISAS.mitad0 + 0.04), PARABRISAS.y0, PARABRISAS.z0], [s * (PARABRISAS.mitad1 + 0.04), PARABRISAS.y1, PARABRISAS.z1], 0.09, 0.06);
    // agarraderas sobre las puertas
    for (const zc of [0.0, 1.0]) {
      caja(g, plasticoMedio, x - s * 0.05, x - s * 0.03, 1.27, 1.29, zc - 0.11, zc + 0.11);
      for (const dz of [-0.1, 0.1]) caja(g, plasticoMedio, x - s * 0.05, x, 1.27, COCHE.techo, zc + dz - 0.012, zc + dz + 0.012);
    }
  }
  const matBoton = base(c, '#cdc5b2', 4, 'coche');
  const geoBoton = new THREE.CylinderGeometry(0.0062, 0.0068, 0.04, 14);
  const geoAnillo = new THREE.CylinderGeometry(0.0115, 0.0115, 0.002, 18);
  const seguro = (p: V) => {
    const me = new THREE.Mesh(geoBoton, matBoton);
    me.position.set(p[0], p[1] - 0.017, p[2]);
    g.add(me);
    const anillo = new THREE.Mesh(geoAnillo, matAnillo);
    anillo.position.set(p[0], p[1] + 0.0005, p[2]);
    g.add(anillo);
    return me;
  };
  const sConductor = seguro(SEGURO_POS.conductor);
  const sAtrasIzq = seguro(SEGURO_POS.atrasIzq);
  const sAtrasDer = seguro(SEGURO_POS.atrasDer);
  // copiloto: el mismo anillo claro, pero adentro solo un agujero negro (sin botón)
  const P0 = SEGURO_POS.copiloto;
  const anilloC = new THREE.Mesh(geoAnillo, matAnillo);
  anilloC.position.set(P0[0], P0[1] + 0.0005, P0[2]);
  hoja.add(anilloC);
  const hueco = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0072, 0.003, 16), base(c, '#020202', 0, 'coche'));
  hueco.position.set(P0[0], P0[1] + 0.001, P0[2]);
  hoja.add(hueco);
  // rendija de la puerta del copiloto: luz del túnel en el marco (detrás de la orilla de la puerta, solo se ve cuando
  // la puerta se separa), empaque negro en la orilla de la puerta y en el marco, y el canto pintado de la puerta
  const uRendija = { value: 0 };
  plano(g, rendija(c, uRendija), 0.16, 0.7, [M + 0.06, 0.64, PUERTAS.zB + 0.012], [0, 0, 0]);
  plano(g, rendija(c, uRendija), 0.16, 0.36, [M + 0.03, 1.15, PUERTAS.zB + 0.012], [0, 0, 0]);
  const empaque = base(c, '#0b0b0c', 4, 'coche');
  caja(g, empaque, M + 0.002, M + 0.03, COCHE.piso + 0.02, COCHE.cinturon, PUERTAS.zB + 0.008, PUERTAS.zB + 0.03);
  caja(hoja, empaque, M - 0.008, M + 0.02, COCHE.piso + 0.02, COCHE.cinturon - 0.04, PUERTAS.zB - 0.035, PUERTAS.zB - 0.01);
  caja(hoja, base(c, '#56645c', 8, 'coche'), M + 0.012, M + 0.09, COCHE.piso + 0.02, COCHE.cinturon - 0.04, PUERTAS.zB - 0.03, PUERTAS.zB - 0.012);

  // ── techo: forro que se hunde, luz de techo, viseras y espejo
  const geoForro = new THREE.PlaneGeometry(1.72, 1.52, 86, 76);
  geoForro.rotateX(Math.PI / 2);
  geoForro.translate(0, COCHE.techo, 0.68);
  const fo = forro(c, '#a29a8b');
  g.add(new THREE.Mesh(geoForro, fo.m));
  caja(g, plasticoClaro, DOMO[0] - 0.09, DOMO[0] + 0.09, COCHE.techo - 0.014, COCHE.techo + 0.01, DOMO[2] - 0.04, DOMO[2] + 0.04);
  const brilloDomo = new THREE.Vector3(0, 0, 0);
  const lente = plano(g, lampara(c, brilloDomo), 0.15, 0.06, [DOMO[0], COCHE.techo - 0.0145, DOMO[2]], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) viga(g, forroPilar, [s * 0.39, COCHE.techo - 0.02, -0.07], [s * 0.39, COCHE.techo - 0.035, 0.12], 0.48, 0.022);
  caja(g, negro, -0.115, 0.115, 1.235, 1.305, -0.1, -0.08);
  caja(g, base(c, '#4a4e52', 8, 'coche'), -0.105, 0.105, 1.243, 1.297, -0.0805, -0.079);
  viga(g, negro, [0, 1.3, -0.09], [0, COCHE.techo, -0.07], 0.015);

  // ── vidrios (con marco negro el parabrisas y el medallón)
  const P = PARABRISAS;
  const vParabrisas = cristal(c, 1.5, 0.9, 0.0, 1, 0.045);
  cuadri(g, vParabrisas.m, [-P.mitad0, P.y0, P.z0], [P.mitad0, P.y0, P.z0], [P.mitad1, P.y1, P.z1], [-P.mitad1, P.y1, P.z1]);
  const Md = MEDALLON;
  const vMedallon = cristal(c, 1.4, 0.7, 3.1, 0, 0.05);
  cuadri(g, vMedallon.m, [Md.mitad0, Md.y0, Md.z0], [-Md.mitad0, Md.y0, Md.z0], [-Md.mitad1, Md.y1, Md.z1], [Md.mitad1, Md.y1, Md.z1]);
  // lados: 0 conductor, 1 atrás izq., 2 copiloto, 3 atrás der.
  const lados: UniformesCristal[] = [];
  let ventanaConductor: THREE.Mesh | null = null;
  const ladosPos: Array<{ s: number; z0: number; z1: number }> = [];
  for (const s of [-1, 1] as const) {
    const x = s * (M - 0.02);
    const yb = COCHE.cinturon;
    const yt = COCHE.techo - 0.03;
    // delantera: la orilla de adelante sigue al pilar A
    const vd = cristal(c, 1.25, 0.36, 5.3 + s);
    const fz = (y: number) => P.z0 + ((y - P.y0) / (P.y1 - P.y0)) * (P.z1 - P.z0) + 0.06;
    if (s < 0) ventanaConductor = cuadri(g, vd.m, [x, yb, fz(yb)], [x, yb, PUERTAS.zB - 0.05], [x, yt, PUERTAS.zB - 0.05], [x, yt, fz(yt)]);
    else cuadri(hoja, vd.m, [x, yb, PUERTAS.zB - 0.05], [x, yb, fz(yb)], [x, yt, fz(yt)], [x, yt, PUERTAS.zB - 0.05]);
    lados.push(vd.u);
    ladosPos.push({ s, z0: fz(yb), z1: PUERTAS.zB });
    const vt = cristal(c, 0.95, 0.36, 7.7 + s);
    if (s < 0) cuadri(g, vt.m, [x, yb, PUERTAS.zB + 0.05], [x, yb, MEDALLON.z0 - 0.5], [x, yt, MEDALLON.z1 - 0.1], [x, yt, PUERTAS.zB + 0.05]);
    else cuadri(g, vt.m, [x, yb, MEDALLON.z0 - 0.5], [x, yb, PUERTAS.zB + 0.05], [x, yt, PUERTAS.zB + 0.05], [x, yt, MEDALLON.z1 - 0.1]);
    lados.push(vt.u);
    ladosPos.push({ s, z0: PUERTAS.zB, z1: MEDALLON.z0 - 0.5 });
  }

  // ── por fuera: cofre, base del parabrisas con los limpiadores, espejos
  const uEspCofre = { value: 0 };
  const cofre = base(c, '#56645c', 6, 'mundo', 2, uEspCofre);
  cuadri(g, cofre, [-0.84, 0.86, COCHE.frente + 0.1], [0.84, 0.86, COCHE.frente + 0.1], [0.86, 0.93, -0.95], [-0.86, 0.93, -0.95]);
  caja(g, base(c, '#1e1f20', 4, 'mundo'), -0.86, 0.86, 0.92, 0.965, -0.97, -0.88);
  viga(g, base(c, '#111111', 4, 'mundo'), [-0.62, 0.975, -0.9], [0.0, 0.985, -0.84], 0.012, 0.008);
  viga(g, base(c, '#111111', 4, 'mundo'), [0.1, 0.975, -0.9], [0.68, 0.985, -0.84], 0.012, 0.008);
  for (const s of [-1, 1]) caja(g, base(c, '#2a2c2d', 4, 'mundo'), s * 0.975 - 0.075, s * 0.975 + 0.075, 0.98, 1.1, -0.72, -0.62);

  // ── actualizar
  const palmaEn = (u: UniformesCristal, xy: readonly [number, number], k: number) => u.uPalma.value.set(xy[0], xy[1], 1, k);
  const actualizar = (e: EstadoCoche) => {
    // tambores: posición continua; desenfoque según lo que gira en un cuadro
    const pp = tambores(e.parcial * 10, 4);
    // el total no tiene décimos: sus unidades solo giran al pasar de .9 a .0
    const pt = tambores(e.total * 10, 7).slice(1);
    tParcial.forEach((d, k) => {
      d.me.rotation.x = (-pp[k] * Math.PI * 2) / 10;
      d.u.uBlur.value = Math.min(3, ((e.velParcial * 10) / Math.pow(10, k)) / 50);
    });
    tTotal.forEach((d, k) => {
      d.me.rotation.x = (-pt[k] * Math.PI * 2) / 10;
      d.u.uBlur.value = Math.min(3, e.velParcial / Math.pow(10, k) / 50);
    });
    boton.position.z = 0.012 - 0.006 * e.botonParcial;
    uReloj.value = texturaReloj(e.reloj);
    palanca.rotation.x = POS_PALANCA[e.palanca] * 4;
    sConductor.position.y = SEGURO_POS.conductor[1] - 0.017 + SEGURO_SUBE * e.seguros.conductor;
    sAtrasIzq.position.y = SEGURO_POS.atrasIzq[1] - 0.017 + SEGURO_SUBE * e.seguros.atrasIzq;
    sAtrasDer.position.y = SEGURO_POS.atrasDer[1] - 0.017 + SEGURO_SUBE * e.seguros.atrasDer;
    const abol = fo.uAbol.value;
    for (let i = 0; i < MAX_ABOLLADURAS; i++) {
      const a = e.abolladuras[i];
      if (a) abol[i].set(a[0], a[1], a[2], a[3]);
      else abol[i].set(0, 0, 1, 0);
    }
    const v = e.vidrios;
    const uP = vParabrisas.u;
    uP.uEspuma.value = v.espuma;
    uP.uAgua.value = v.agua;
    uP.uTierra.value = v.tierra;
    uP.uTiras.value = v.tiras;
    uP.uHueco.value = v.hueco;
    // los cepillos: dos bandas que se abren del centro a las orillas del parabrisas; luego el rodillo baja
    const sk = e.sombra.k;
    // (las bandas cruzan despacio el lado del conductor, que es lo que se ve; el rodillo baja de arriba abajo)
    const cl = (x: number) => Math.min(1, Math.max(0, x));
    const ab = cl((e.sombra.pos + 1) / 1.25);
    const kLados = sk * cl((0.25 - e.sombra.pos) * 4);
    const kRodillo = sk * cl((e.sombra.pos + 0.15) * 4) * cl((1.05 - e.sombra.pos) * 4);
    uP.uSombra.value.set(0.5 - 0.42 * ab, 1.05 - (e.sombra.pos + 0.15) * 0.95, -kLados, kRodillo);
    for (const u of [...lados, vMedallon.u]) {
      u.uEspuma.value = v.espumaLados;
      u.uAgua.value = v.agua * 0.8;
      u.uTierra.value = v.tierra * 0.7;
    }
    // las sombras corren por las ventanas de los lados de adelante hacia atrás
    lados.forEach((u, i) => {
      const lp = ladosPos[i];
      const zc = -0.9 + (e.sombra.pos + 1) * 1.4; // z del cepillo respecto al coche
      const f = (zc - lp.z0) / (lp.z1 - lp.z0);
      u.uSombra.value.set(lp.s < 0 ? f : 1 - f, 0, sk * (f > -0.3 && f < 1.3 ? 1 : 0), 0);
    });
    vMedallon.u.uSombra.value.set(0, 0, 0, 0);
    const pal = e.palmas;
    palmaEn(lados[1], PALMA_EN.atrasIzq, pal?.atrasIzq ?? 0);
    palmaEn(vMedallon.u, PALMA_EN.medallon, pal?.medallon ?? 0);
    palmaEn(lados[3], PALMA_EN.atrasDer, pal?.atrasDer ?? 0);
    palmaEn(lados[2], PALMA_EN.copiloto, pal?.copiloto ?? 0);
    lados[2].uNudo.value.set(NUDILLOS_EN[0], NUDILLOS_EN[1], 1, e.nudillos ?? 0);
    uEspCofre.value = v.espumaLados;
    if (ventanaConductor) ventanaConductor.visible = !v.ventanaAbajo;
    // puerta del copiloto, su manija y la rendija
    const cp = e.copiloto ?? { manija: 0, abre: 0 };
    bisagra.rotation.y = UN_DEDO * cp.abre;
    if (manijaCopiloto) manijaCopiloto.rotation.set(-0.5 * cp.manija, -0.35 * cp.manija, 0);
    uRendija.value = cp.abre;
    // luz del techo: lente que brilla y luz cálida sobre todo el interior
    const domo = e.domo ?? 0;
    brilloDomo.set(1.0, 0.86, 0.62).multiplyScalar(1.6 * domo);
    lente.visible = domo > 0.01;
    (c.uDomoP.value as THREE.Vector3).set(DOMO[0], DOMO[1], DOMO[2]).applyMatrix4(g.matrixWorld);
    (c.uDomo.value as THREE.Vector3).set(1.0, 0.84, 0.58).multiplyScalar(0.42 * domo);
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
