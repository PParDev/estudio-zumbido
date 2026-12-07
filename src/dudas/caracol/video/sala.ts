// La sala de Tilo, una tarde con viento: paredes verde menta, duela miel, alfombra ladrillo, librero en la pared
// derecha, sofá mostaza y mesa de centro a la izquierda, ventana con cortina al fondo (afuera azoteas con tinacos) y la
// puerta abierta a la cocina con el refri. Todo sin letras ni marcas. Medidas en metros; Tilo mide ~1 m.
import * as THREE from 'three';
import { cajaEntre, cilindro, elipsoide, esfera, malla, torno } from '../../_base/motor/formas';
import { azar, type V3 } from '../../_base/motor/curvas';
import { materialContorno, ponerContorno, toon, type Estudio } from '../../_base/motor/toon';

export const LUGAR = {
  x0: -2.4,
  x1: 2.4,
  fondo: -2.0,
  techo: 2.7,
  puerta: { x0: -1.3, x1: -0.5, alto: 2.0 },
  ventana: { x0: -0.1, x1: 1.1, y0: 0.85, y1: 2.0 },
  tubos: { x: 1.65, y: 0.85 },
  librero: { x0: 2.06, x1: 2.4, z0: -1.6, z1: -0.5, tablas: [0.02, 0.5, 0.95, 1.42] },
  refri: { x: -0.9, z: -3.1 },
  alfombra: { x: 0.3, z: 0.55, r: 1.05 },
  mesa: { x0: -1.6, x1: -1.0, z0: 0.15, z1: 0.95, alto: 0.38 },
};
/** Donde está el caracol en el librero (centro) y el libro que lo tapa. */
export const EN_ESTANTE: V3 = [2.2, 0.6, -1.12];
export const VASO_MESA: V3 = [-1.08, LUGAR.mesa.alto, 0.5];

const MENTA = '#BFE6CF';
const MENTA2 = '#AEDCC1';
const MADERA = '#E3C08C';

export const crearSala = (estudio: Estudio, scene: THREE.Scene) => {
  const L = LUGAR;
  const raiz = new THREE.Group();
  scene.add(raiz);
  const contorno = materialContorno(estudio, 3.0, true);
  const t = (hex: string, o: Parameters<typeof toon>[2] = {}) => toon(estudio, hex, { mundo: true, ...o });

  // piso de duela (tablas en z) y techo
  cajaEntre(t('#D9A866', { cuadro: 0.2, color2: '#CC9A58' }), L.x0, L.x1, -0.1, 0, L.fondo, 6, 0.01, raiz);
  cajaEntre(t('#F4EEDD', { plano: true }), L.x0, L.x1, L.techo, L.techo + 0.1, -3.6, 6, 0.01, raiz);
  // paredes: fondo con hueco de puerta y ventana; laterales hasta muy adelante
  const pared = t(MENTA);
  const pf = (x0: number, x1: number, y0: number, y1: number) => cajaEntre(pared, x0, x1, y0, y1, L.fondo - 0.1, L.fondo, 0.005, raiz);
  pf(L.x0, L.puerta.x0, 0, L.techo);
  pf(L.puerta.x0, L.puerta.x1, L.puerta.alto, L.techo);
  pf(L.puerta.x1, L.ventana.x0, 0, L.techo);
  pf(L.ventana.x0, L.ventana.x1, 0, L.ventana.y0);
  pf(L.ventana.x0, L.ventana.x1, L.ventana.y1, L.techo);
  pf(L.ventana.x1, L.x1, 0, L.techo);
  cajaEntre(t(MENTA2), L.x0 - 0.1, L.x0, 0, L.techo, L.fondo - 0.1, 6, 0.005, raiz);
  cajaEntre(t(MENTA2), L.x1, L.x1 + 0.1, 0, L.techo, L.fondo - 0.1, 6, 0.005, raiz);
  // zoclo
  const zoclo = t('#F3F0E6');
  cajaEntre(zoclo, L.x0, L.x1, 0, 0.08, L.fondo, L.fondo + 0.02, 0.005, raiz);
  cajaEntre(zoclo, L.x0, L.x0 + 0.02, 0, 0.08, L.fondo, 6, 0.005, raiz);
  cajaEntre(zoclo, L.x1 - 0.02, L.x1, 0, 0.08, L.fondo, 6, 0.005, raiz);
  // marcos de puerta y ventana
  const marco = t('#F7F4EA');
  const { puerta: P, ventana: V } = L;
  cajaEntre(marco, P.x0 - 0.06, P.x0, 0, P.alto + 0.06, L.fondo, L.fondo + 0.03, 0.01, raiz);
  cajaEntre(marco, P.x1, P.x1 + 0.06, 0, P.alto + 0.06, L.fondo, L.fondo + 0.03, 0.01, raiz);
  cajaEntre(marco, P.x0 - 0.06, P.x1 + 0.06, P.alto, P.alto + 0.06, L.fondo, L.fondo + 0.03, 0.01, raiz);
  cajaEntre(marco, V.x0 - 0.05, V.x1 + 0.05, V.y0 - 0.06, V.y0, L.fondo, L.fondo + 0.08, 0.01, raiz);
  cajaEntre(marco, V.x0 - 0.05, V.x0, V.y0, V.y1, L.fondo, L.fondo + 0.03, 0.01, raiz);
  cajaEntre(marco, V.x1, V.x1 + 0.05, V.y0, V.y1, L.fondo, L.fondo + 0.03, 0.01, raiz);
  cajaEntre(marco, V.x0 - 0.05, V.x1 + 0.05, V.y1, V.y1 + 0.05, L.fondo, L.fondo + 0.03, 0.01, raiz);
  cajaEntre(marco, (V.x0 + V.x1) / 2 - 0.02, (V.x0 + V.x1) / 2 + 0.02, V.y0, V.y1, L.fondo - 0.06, L.fondo - 0.04, 0.005, raiz);
  // barra de la cortina
  cilindro(t('#8C6A4A'), 0.015, 1.5, [(V.x0 + V.x1) / 2, V.y1 + 0.1, L.fondo + 0.08], raiz).rotation.z = Math.PI / 2;

  // cocina detrás de la puerta: piso de mosaico, paredes crema, refri liso con lucecita
  const coc = new THREE.Group();
  raiz.add(coc);
  cajaEntre(t('#EDE6D6', { cuadro: 0.25, color2: '#C9D8E0' }), -2.3, -0.15, -0.1, 0, -3.7, L.fondo - 0.1, 0.005, coc);
  cajaEntre(t('#F2E5C4'), -2.3, -0.15, 0, L.techo, -3.8, -3.7, 0.005, coc);
  cajaEntre(t('#EADBB6'), -2.4, -2.3, 0, L.techo, -3.8, L.fondo - 0.1, 0.005, coc);
  cajaEntre(t('#EADBB6'), -0.25, -0.15, 0, L.techo, -3.8, L.fondo - 0.1, 0.005, coc);
  cajaEntre(t('#F4EEDD', { plano: true }), -2.4, -0.15, L.techo, L.techo + 0.1, -3.8, L.fondo, 0.005, coc);
  const refri = new THREE.Group();
  refri.position.set(L.refri.x, 0, L.refri.z);
  coc.add(refri);
  cajaEntre(t('#F6F6F1', { brillo: 0.4 }), -0.36, 0.36, 0.02, 1.72, -0.32, 0.32, 0.06, refri);
  cajaEntre(t('#DCDCD4'), -0.35, 0.35, 1.12, 1.135, 0.3, 0.33, 0.004, refri);
  cajaEntre(t('#B9B9B0'), 0.22, 0.25, 1.25, 1.6, 0.32, 0.36, 0.01, refri);
  cajaEntre(t('#B9B9B0'), 0.22, 0.25, 0.55, 1.0, 0.32, 0.36, 0.01, refri);
  const luz = esfera(toon(estudio, '#7CF29A', { plano: true, mundo: true }), 0.018, [-0.2, 1.6, 0.33], refri);
  // gabinete y mesita de la cocina (sin letras)
  cajaEntre(t('#E9A86B'), -2.3, -1.5, 0, 0.9, -3.7, -3.1, 0.02, coc);
  cajaEntre(t('#F7F4EA'), -2.3, -1.5, 0.9, 0.94, -3.72, -3.05, 0.01, coc);

  // afuera de la ventana: cielo de tarde y azoteas de colonia con tinacos y tendederos
  const fuera = new THREE.Group();
  raiz.add(fuera);
  cajaEntre(t('#FBD7A4', { plano: true }), -8, 8, -4, 10, -14, -13.9, 0.01, fuera);
  cajaEntre(t('#FCE5BF', { plano: true }), -8, 8, -4, 1.7, -13.8, -13.7, 0.01, fuera);
  const colores = ['#E9B8A0', '#F1DDB0', '#C9D7E8', '#E7C6D8', '#D8E4B8', '#F0C9A0'];
  for (let i = 0; i < 9; i++) {
    const x = -3.6 + i * 1.05 + (azar(i, 4) - 0.5) * 0.3;
    const z = -4.2 - azar(i, 5) * 3.5;
    const alto = 0.55 + azar(i, 6) * 0.9;
    const ancho = 0.8 + azar(i, 7) * 0.5;
    cajaEntre(t(colores[i % colores.length]), x - ancho / 2, x + ancho / 2, -3, alto, z - 0.8, z + 0.8, 0.02, fuera);
    cajaEntre(t('#F7F1E4'), x - ancho / 2 - 0.03, x + ancho / 2 + 0.03, alto, alto + 0.06, z - 0.83, z + 0.83, 0.01, fuera);
    if (i % 2 === 0) cilindro(t(i % 4 === 0 ? '#3A3A40' : '#E6D9B8'), 0.16, 0.32, [x + 0.15, alto + 0.22, z], fuera);
    if (i % 3 === 1) {
      const cuerda = t('#FFFFFF');
      cajaEntre(cuerda, x - 0.35, x + 0.35, alto + 0.42, alto + 0.43, z, z + 0.01, 0.002, fuera);
      cajaEntre(t('#8E8E8E'), x - 0.36, x - 0.34, alto, alto + 0.45, z, z + 0.02, 0.003, fuera);
      cajaEntre(t('#8E8E8E'), x + 0.34, x + 0.36, alto, alto + 0.45, z, z + 0.02, 0.003, fuera);
      cajaEntre(t('#F28B7A'), x - 0.2, x - 0.08, alto + 0.28, alto + 0.42, z + 0.01, z + 0.02, 0.003, fuera);
      cajaEntre(t('#8FC6F2'), x + 0.05, x + 0.18, alto + 0.25, alto + 0.42, z + 0.01, z + 0.02, 0.003, fuera);
    }
  }

  // librero en la pared derecha (madera clara), libros de lomo liso y una plantita
  const lib = new THREE.Group();
  raiz.add(lib);
  const { librero: B } = L;
  const mad = t(MADERA);
  cajaEntre(mad, B.x0, B.x1, 0, B.tablas[3] + 0.04, B.z0 - 0.03, B.z0, 0.01, lib);
  cajaEntre(mad, B.x0, B.x1, 0, B.tablas[3] + 0.04, B.z1, B.z1 + 0.03, 0.01, lib);
  cajaEntre(t('#D2AE78'), B.x1 - 0.02, B.x1, 0, B.tablas[3], B.z0, B.z1, 0.005, lib);
  B.tablas.forEach((y) => cajaEntre(mad, B.x0, B.x1, y, y + 0.035, B.z0, B.z1, 0.01, lib));
  const cLibros = ['#E05A4F', '#4F86E0', '#F2C14E', '#7DBF6A', '#A77BD9', '#F28FB0', '#3FB5A6', '#F08A3E'];
  let k = 0;
  for (let s = 0; s < 3; s++) {
    const y = B.tablas[s] + 0.035;
    let z = B.z0 + 0.02;
    while (z < B.z1 - 0.06) {
      // hueco para el caracol en la tabla de en medio
      if (s === 1 && z > EN_ESTANTE[2] - 0.2 && z < EN_ESTANTE[2] + 0.18) {
        z = EN_ESTANTE[2] + 0.18;
        continue;
      }
      const g = 0.035 + azar(k, 11) * 0.035;
      const h = 0.24 + azar(k, 12) * 0.13;
      cajaEntre(t(cLibros[k % cLibros.length]), B.x0 + 0.06, B.x1 - 0.04, y, y + h, z, z + g, 0.006, lib);
      z += g + 0.004;
      k++;
    }
  }
  // libro grande parado que tapa el caracol (se cae con el plumero)
  const libro = new THREE.Group();
  libro.position.set(B.x0 + 0.03, B.tablas[1] + 0.035, EN_ESTANTE[2] + 0.17);
  lib.add(libro);
  cajaEntre(t('#4FA88A'), 0, 0.05, 0, 0.36, -0.32, 0, 0.008, libro);
  // plantita arriba
  cilindro(t('#E07B54'), 0.07, 0.12, [2.22, B.tablas[3] + 0.1, -0.75], lib);
  for (let i = 0; i < 5; i++) elipsoide(t('#5DBB63'), [0.06, 0.1, 0.05], [2.22 + Math.cos(i * 1.3) * 0.05, B.tablas[3] + 0.25 + (i % 2) * 0.04, -0.75 + Math.sin(i * 1.3) * 0.05], lib);
  // un cuadrito sin imagen real (rayas de colores) en la pared, arriba del sofá
  cajaEntre(t('#F7F4EA'), L.x0, L.x0 + 0.03, 1.35, 1.85, 0.0, 0.7, 0.01, raiz);
  cajaEntre(t('#9CCBE8'), L.x0 + 0.03, L.x0 + 0.04, 1.4, 1.8, 0.05, 0.65, 0.005, raiz);
  cajaEntre(t('#F6D28A'), L.x0 + 0.04, L.x0 + 0.05, 1.4, 1.55, 0.05, 0.65, 0.005, raiz);

  // sofá mostaza oscuro de dos plazas contra la pared izquierda, con dos cojines
  const sofa = new THREE.Group();
  raiz.add(sofa);
  const most = t('#C99A2E');
  cajaEntre(most, L.x0, L.x0 + 0.78, 0.08, 0.42, -0.25, 1.3, 0.07, sofa);
  cajaEntre(most, L.x0, L.x0 + 0.24, 0.3, 0.88, -0.25, 1.3, 0.08, sofa);
  cajaEntre(most, L.x0, L.x0 + 0.8, 0.08, 0.6, -0.4, -0.2, 0.07, sofa);
  cajaEntre(most, L.x0, L.x0 + 0.8, 0.08, 0.6, 1.25, 1.45, 0.07, sofa);
  cajaEntre(t('#B5872A'), L.x0 + 0.24, L.x0 + 0.74, 0.42, 0.5, -0.2, 1.25, 0.06, sofa);
  [0.15, 0.85].forEach((z, i) => {
    const c = elipsoide(t(i === 0 ? '#E8DCC2' : '#4F86A8'), [0.07, 0.17, 0.17], [L.x0 + 0.33, 0.66, z], sofa);
    c.rotation.z = -0.25;
  });
  [-0.35, 1.38].forEach((z) => cilindro(t('#6B4A2E'), 0.025, 0.08, [L.x0 + 0.65, 0.04, z], sofa));

  // mesa de centro baja con vaso
  const { mesa: M } = L;
  const madOsc = t('#B98A5A');
  cajaEntre(madOsc, M.x0, M.x1, M.alto - 0.04, M.alto, M.z0, M.z1, 0.015, raiz);
  [
    [M.x0 + 0.05, M.z0 + 0.05],
    [M.x1 - 0.05, M.z0 + 0.05],
    [M.x0 + 0.05, M.z1 - 0.05],
    [M.x1 - 0.05, M.z1 - 0.05],
  ].forEach(([x, z]) => cilindro(madOsc, 0.025, M.alto - 0.04, [x, (M.alto - 0.04) / 2, z], raiz));

  // alfombra redonda color ladrillo con orilla
  cilindro(t('#B5523B'), L.alfombra.r, 0.016, [L.alfombra.x, 0.008, L.alfombra.z], raiz, 0.006);
  malla(new THREE.TorusGeometry(L.alfombra.r - 0.08, 0.012, 6, 64), t('#D98A63'), [L.alfombra.x, 0.017, L.alfombra.z], raiz).rotation.x = Math.PI / 2;

  // lámpara de techo
  cilindro(t('#F7F0DA', { plano: true }), 0.2, 0.12, [0.3, L.techo - 0.12, 0.6], raiz);
  cilindro(t('#8C6A4A'), 0.01, 0.06, [0.3, L.techo - 0.03, 0.6], raiz);

  ponerContorno(raiz, contorno);

  // cortina delgada (se mueve con el viento; geometría que cambia cada cuadro, sin contorno)
  const ancho = 0.66;
  const alto = V.y1 - V.y0 + 0.12;
  const geo = new THREE.PlaneGeometry(ancho, alto, 18, 14);
  const base = (geo.attributes.position.array as Float32Array).slice();
  const cortina = malla(geo, toon(estudio, '#FFFFFF', { mundo: true, lados: THREE.DoubleSide, umbrales: [0.2, -0.4] }), [V.x1 - ancho / 2 + 0.02, (V.y0 + V.y1) / 2 + 0.04, L.fondo + 0.07], raiz);
  /** `tm` = tiempo del mundo (se detiene en el congelado: la cortina queda inflada). */
  const moverCortina = (tm: number) => {
    const pos = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < pos.length; i += 3) {
      const u = (base[i] + ancho / 2) / ancho;
      const v = (alto / 2 - base[i + 1]) / alto;
      const sopla = 0.5 + 0.5 * Math.sin(tm * 1.7 + Math.sin(tm * 0.6) * 1.5);
      const onda = Math.sin(u * 9 - tm * 4.2) * 0.03 + Math.sin(u * 5 + v * 3 - tm * 2.6) * 0.04;
      pos[i] = base[i] - v * v * 0.1 * sopla;
      pos[i + 2] = v ** 1.3 * (0.08 + 0.22 * sopla) + onda * (0.3 + v);
      pos[i + 1] = base[i + 1] + v * v * 0.05 * sopla;
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  };

  return { raiz, libro, cortina, moverCortina, luzRefri: luz };
};

/** Caracol (~28 cm): espiral crema con rayas café y boca rosa nacarada. Eje +y (punta arriba), la boca mira a +x. */
export const crearCaracol = (estudio: Estudio, mundo = false) => {
  const g = new THREE.Group();
  const crema = toon(estudio, '#F4E6C8', { mundo, brillo: 0.35 });
  const cafe = toon(estudio, '#A86A3C', { mundo });
  const rosa = toon(estudio, '#F6B2B4', { mundo, brillo: 0.6 });
  const rosaOsc = toon(estudio, '#D9858C', { mundo });
  // cuerpo: huso ancho abajo-centro y la espira arriba
  const cuerpo = malla(
    torno([
      [0.0, -0.14],
      [0.035, -0.12],
      [0.075, -0.06],
      [0.09, 0.0],
      [0.08, 0.04],
      [0.055, 0.07],
      [0.035, 0.1],
      [0.015, 0.13],
      [0.0, 0.145],
    ]),
    crema,
    [0, 0, 0],
    g,
  );
  cuerpo.rotation.y = 0.3;
  // vueltas de la espira y rayas café
  [
    [0.07, 0.05, 0.016],
    [0.048, 0.085, 0.012],
    [0.03, 0.112, 0.008],
  ].forEach(([r, y, rt]) => {
    const anillo = malla(new THREE.TorusGeometry(r, rt, 8, 28), crema, [0, y, 0], g);
    anillo.rotation.x = Math.PI / 2 + 0.12;
  });
  [-0.08, -0.03, 0.02].forEach((y, i) => {
    const r = [0.07, 0.088, 0.084][i];
    const raya = malla(new THREE.TorusGeometry(r, 0.006, 6, 32, Math.PI * 1.3), cafe, [0, y, 0], g);
    raya.rotation.set(Math.PI / 2, 0, Math.PI * 0.85);
  });
  [0.06, 0.095].forEach((y, i) => {
    const raya = malla(new THREE.TorusGeometry(i ? 0.046 : 0.066, 0.005, 6, 28, Math.PI * 1.5), cafe, [0, y + 0.006, 0], g);
    raya.rotation.set(Math.PI / 2 + 0.12, 0, Math.PI * 0.6);
  });
  // labio (crema, ancho) y boca rosa hacia +x
  const labio = elipsoide(crema, [0.04, 0.125, 0.075], [0.07, -0.025, 0], g);
  labio.rotation.z = -0.12;
  const boca = elipsoide(rosa, [0.02, 0.105, 0.058], [0.098, -0.03, 0], g);
  boca.rotation.z = -0.12;
  elipsoide(rosaOsc, [0.012, 0.075, 0.03], [0.112, -0.03, 0], g).rotation.z = -0.12;
  ponerContorno(g, materialContorno(estudio, 2.6, mundo));
  return g;
};

/** Vaso de vidrio grueso, vacío (origen en su base). `relleno(k)`: arroz adentro (0–1). */
export const crearVaso = (estudio: Estudio) => {
  const g = new THREE.Group();
  const vidrio = toon(estudio, '#CBEFF5', { mundo: false, brillo: 0.9, umbrales: [0.5, -0.1] });
  malla(
    torno([
      [0.0, 0.0],
      [0.05, 0.0],
      [0.056, 0.02],
      [0.06, 0.13],
      [0.052, 0.135],
      [0.046, 0.03],
      [0.0, 0.026],
    ]),
    vidrio,
    [0, 0, 0],
    g,
  );
  const arroz = cilindro(toon(estudio, '#F6F1E2', { mundo: false }), 0.045, 0.1, [0, 0.077, 0], g, 0.005);
  arroz.visible = false;
  ponerContorno(g, materialContorno(estudio, 2.4, false));
  const relleno = (k: number) => {
    arroz.visible = k > 0.01;
    arroz.scale.set(1, Math.max(0.01, k), 1);
    arroz.position.y = 0.027 + 0.05 * k;
  };
  return { grupo: g, relleno };
};

/** Plumero de plumas grises (origen en el mango; plumas hacia +y). */
export const crearPlumero = (estudio: Estudio) => {
  const g = new THREE.Group();
  cilindro(toon(estudio, '#8C5A3C', { mundo: false }), 0.012, 0.24, [0, 0.08, 0], g);
  const pl = toon(estudio, '#9A9AA6', { mundo: false });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    elipsoide(pl, [0.04, 0.09, 0.04], [Math.cos(a) * 0.035, 0.27 + (i % 2) * 0.02, Math.sin(a) * 0.035], g).rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
  }
  esfera(pl, 0.055, [0, 0.29, 0], g);
  ponerContorno(g, materialContorno(estudio, 2.4, false));
  return g;
};

/** Textura de arroz: puntitos crema sobre blanco hueso (lienzo 2D). */
const texturaArroz = () => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const x = c.getContext('2d') as CanvasRenderingContext2D;
  x.fillStyle = '#F3ECD8';
  x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const px = azar(i, 31) * 256;
    const py = azar(i, 32) * 256;
    x.fillStyle = i % 3 === 0 ? '#D9CDAE' : '#FFFFFF';
    x.beginPath();
    x.ellipse(px, py, 3.2, 1.6, azar(i, 33) * Math.PI, 0, Math.PI * 2);
    x.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

/**
 * Remate: charola de lámina (origen al centro del fondo), arroz adentro (`nivel` y `ladeo` de la superficie), bolsa de
 * papel lisa, la "ola" de arroz sobre la alfombra y el castillo (cilindro que se desmorona en montoncito).
 */
export const crearRemate = (estudio: Estudio, scene: THREE.Scene) => {
  const contorno = materialContorno(estudio, 2.6, false);
  const tex = texturaArroz();
  const matArroz = new THREE.MeshBasicMaterial({ map: tex, color: '#FFFFFF' });
  const lamina = toon(estudio, '#C9D1D8', { mundo: false, brillo: 0.8 });

  const charola = new THREE.Group();
  scene.add(charola);
  cilindro(lamina, 0.22, 0.01, [0, 0.005, 0], charola, 0.004);
  const borde = malla(new THREE.TorusGeometry(0.22, 0.012, 8, 48), lamina, [0, 0.022, 0], charola);
  borde.rotation.x = Math.PI / 2;
  ponerContorno(charola, contorno);
  const arroz = new THREE.Group();
  charola.add(arroz);
  const capa = malla(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 40), matArroz, [0, 0, 0], arroz);
  /** nivel 0–1 (vacía → llena), ladeo en radianes (la superficie se queda más plana que la charola), corre (−1..1). */
  const arrozEn = (nivel: number, ladeo: number, corre: number) => {
    arroz.visible = nivel > 0.02;
    capa.scale.set(1, Math.max(0.05, nivel), 1);
    arroz.position.set(corre * 0.04, 0.012 + 0.015 * nivel, 0);
    arroz.rotation.z = -ladeo * 0.75;
  };

  const bolsa = new THREE.Group();
  scene.add(bolsa);
  cajaEntre(toon(estudio, '#D8B98A', { mundo: false }), -0.07, 0.07, 0, 0.22, -0.045, 0.045, 0.012, bolsa);
  cajaEntre(toon(estudio, '#C9A877', { mundo: false }), -0.07, 0.07, 0.2, 0.25, -0.02, 0.02, 0.008, bolsa);
  ponerContorno(bolsa, contorno);
  // chorro de arroz que sale de la bolsa
  const chorro = malla(new THREE.CylinderGeometry(0.012, 0.02, 1, 10), matArroz, [0, 0, 0], scene);

  // ola: lengua de arroz granulado (media esfera aplastada) que corre sobre la alfombra
  const ola = malla(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), matArroz, [0, 0, 0], scene);
  // castillo y montoncito
  const castillo = malla(new THREE.CylinderGeometry(0.046, 0.05, 0.11, 24), matArroz, [0, 0, 0], scene);
  const monton = malla(new THREE.ConeGeometry(0.085, 0.07, 24), matArroz, [0, 0, 0], scene);
  return { charola, arrozEn, bolsa, chorro, ola, castillo, monton };
};

/** Pelusa del plumero / polvo: bolitas grises (las mueve el video). */
export const crearPolvo = (estudio: Estudio, padre: THREE.Object3D, n: number, color = '#CFC6B8') => {
  const mat = toon(estudio, color, { mundo: false, plano: true });
  return Array.from({ length: n }, (_, i) => {
    const m = esfera(mat, 1, [0, -5, 0], padre);
    return { m, dx: azar(i, 41) - 0.5, dy: azar(i, 42), dz: azar(i, 43) - 0.5, r: 0.006 + azar(i, 44) * 0.01 };
  });
};
