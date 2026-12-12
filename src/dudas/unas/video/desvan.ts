// El desván de noche: techo de dos aguas con vigas, tragaluz redondo con lluvia, piso de tablas con un hueco bajo el
// baúl (la trampilla), foco con cadena, reloj de péndulo, mecedora, espejo tapado con sábana y cajas. Nada con forma de
// cuerpo, ni retratos ni cráneos. Todo con el material de linterna (luz.ts).
import * as THREE from 'three';
import type { V3 } from '../../_base/motor/curvas';
import { cajaEntre, cajaRedonda, cilindro, esfera, malla, torno } from '../../_base/motor/formas';
import { materialContorno, ponerContorno, type Estudio } from '../../_base/motor/toon';
import { crearVidrioLluvia, toonD, type Luces } from './luz';

/** caja entre dos puntos (grosor g × g), para vigas y cordones */
export const viga = (mat: THREE.Material, a: V3, b: V3, g: number, padre: THREE.Object3D, g2 = g) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const m = cajaRedonda(mat, [d.length(), g, g2], Math.min(g, g2) * 0.3, [0, 0, 0], padre);
  m.position.copy(va.clone().add(vb).multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize());
  return m;
};

export const BAUL = { x: -0.6, z: -1.0, largo: 0.95, fondo: 0.5, alto: 0.5 };
export const CAJA_LINTERNA: V3 = [1.2, 0.42, -1.05];
export const FOCO: V3 = [1.05, 1.95, -1.55];
export const ANCHO_X = 3;
export const PARED_Z = -2.6;
const CUMBRE = 3.2;
const MURO = 0.8;
/** altura del techo en x */
export const techoEn = (x: number) => CUMBRE - ((CUMBRE - MURO) * Math.abs(x)) / ANCHO_X;

export const crearDesvan = (estudio: Estudio, luces: Luces, scene: THREE.Scene) => {
  const g = new THREE.Group();
  scene.add(g);
  const M = (hex: string, o: Parameters<typeof toonD>[3] = {}) => toonD(estudio, luces, hex, o);
  const madera = M('#8A6446', { color2: '#7C5940', tablas: 0.22 });
  const piso = M('#7A5A42', { color2: '#6C4F3A', tablas: 0.24 });
  const viejo = M('#5B4334');
  const muro = M('#8C7A66', { color2: '#827260', tablas: 0.3, lados: THREE.DoubleSide });
  const techo = M('#6A5546', { color2: '#62503F', tablas: 0.35, tablasZ: true, lados: THREE.DoubleSide });
  const hierro = M('#4A4652');
  const metal = M('#A29A8C');

  // piso con hueco bajo el baúl
  const [hx0, hx1, hz0, hz1] = [BAUL.x - 0.42, BAUL.x + 0.42, BAUL.z - 0.2, BAUL.z + 0.2];
  const Z0 = PARED_Z;
  const Z1 = 4;
  cajaEntre(piso, -ANCHO_X, hx0, -0.12, 0, Z0, Z1, 0.005, g);
  cajaEntre(piso, hx1, ANCHO_X, -0.12, 0, Z0, Z1, 0.005, g);
  cajaEntre(piso, hx0, hx1, -0.12, 0, Z0, hz0, 0.005, g);
  cajaEntre(piso, hx0, hx1, -0.12, 0, hz1, Z1, 0.005, g);

  // pared del fondo (hastial) con el hueco redondo del tragaluz
  const RT = 0.42;
  const CT: [number, number] = [0, 2.3];
  const forma = new THREE.Shape();
  forma.moveTo(-ANCHO_X, 0);
  forma.lineTo(ANCHO_X, 0);
  forma.lineTo(ANCHO_X, MURO);
  forma.lineTo(0, CUMBRE);
  forma.lineTo(-ANCHO_X, MURO);
  forma.closePath();
  const hueco = new THREE.Path();
  hueco.absarc(CT[0], CT[1], RT, 0, Math.PI * 2, true);
  forma.holes.push(hueco);
  const pared = malla(new THREE.ShapeGeometry(forma, 40), muro, [0, 0, Z0], g);
  pared.userData.sinContorno = true;
  // muros bajos y techo inclinado
  [-1, 1].forEach((s) => {
    const mb = malla(new THREE.PlaneGeometry(Z1 - Z0, MURO), muro, [s * ANCHO_X, MURO / 2, (Z0 + Z1) / 2], g);
    mb.rotation.y = -s * Math.PI / 2;
    mb.userData.sinContorno = true;
    const largo = Math.hypot(ANCHO_X, CUMBRE - MURO);
    const t = malla(new THREE.PlaneGeometry(largo, Z1 - Z0), techo, [(s * ANCHO_X) / 2, (CUMBRE + MURO) / 2, (Z0 + Z1) / 2], g);
    t.rotation.order = 'YXZ';
    t.rotation.x = -Math.PI / 2;
    t.rotation.y = 0;
    t.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -s * Math.atan2(CUMBRE - MURO, ANCHO_X));
    t.userData.sinContorno = true;
    // cabios (vigas del techo)
    for (let z = Z0 + 0.15; z < Z1; z += 0.85) viga(viejo, [s * ANCHO_X, MURO - 0.05, z], [0, CUMBRE - 0.06, z], 0.1, g, 0.12);
  });
  viga(viejo, [0, CUMBRE - 0.08, Z0], [0, CUMBRE - 0.08, Z1], 0.14, g);
  viga(viejo, [-1.2, techoEn(1.2) - 0.1, 0.9], [1.2, techoEn(1.2) - 0.1, 0.9], 0.1, g, 0.12);

  // tragaluz: vidrio con lluvia, marco y cruz
  const vidrio = crearVidrioLluvia(luces, RT);
  vidrio.malla.position.set(CT[0], CT[1], Z0 - 0.04);
  g.add(vidrio.malla);
  const marco = malla(new THREE.TorusGeometry(RT, 0.05, 12, 48), madera, [CT[0], CT[1], Z0 + 0.01], g);
  marco.userData.sinContorno = false;
  cajaRedonda(madera, [0.04, RT * 2, 0.04], 0.01, [CT[0], CT[1], Z0 - 0.02], g);
  cajaRedonda(madera, [RT * 2, 0.04, 0.04], 0.01, [CT[0], CT[1], Z0 - 0.02], g);

  // baúl: tablas (fondo = trampilla), tapa con bisagra atrás, herrajes
  const baul = new THREE.Group();
  baul.position.set(BAUL.x, 0, BAUL.z);
  g.add(baul);
  const mBaul = M('#8B5636', { color2: '#7E4D30', tablas: 0.12 });
  const mFondo = M('#5E3A25');
  const [L, F, A, e] = [BAUL.largo / 2, BAUL.fondo / 2, BAUL.alto, 0.035];
  cajaEntre(mBaul, -L, L, 0, A, -F, -F + e, 0.008, baul);
  cajaEntre(mBaul, -L, L, 0, A, F - e, F, 0.008, baul);
  cajaEntre(mBaul, -L, -L + e, 0, A, -F, F, 0.008, baul);
  cajaEntre(mBaul, L - e, L, 0, A, -F, F, 0.008, baul);
  [-L + 0.06, L - 0.06].forEach((x) => {
    cajaEntre(hierro, x - 0.03, x + 0.03, 0.0, A + 0.005, F - 0.005, F + 0.012, 0.006, baul);
    cajaEntre(hierro, x - 0.03, x + 0.03, 0.0, A + 0.005, -F - 0.012, -F + 0.005, 0.006, baul);
  });
  cajaEntre(metal, -0.04, 0.04, A - 0.09, A - 0.02, F, F + 0.02, 0.008, baul);
  // trampilla: bisagra en el lado −x del fondo
  const trampilla = new THREE.Group();
  trampilla.position.set(-L + e, 0.02, 0);
  baul.add(trampilla);
  cajaEntre(mFondo, 0, 2 * (L - e), -0.015, 0.015, -F + e, F - e, 0.006, trampilla);
  // tapa: bisagra en el canto de atrás de arriba
  const tapa = new THREE.Group();
  tapa.position.set(0, A, -F);
  baul.add(tapa);
  const tapaCaja = cajaEntre(mBaul, -L - 0.01, L + 0.01, 0, 0.07, 0, 2 * F + 0.01, 0.02, tapa);
  tapaCaja.userData.tapa = true;
  [-L + 0.06, L - 0.06].forEach((x) => cajaEntre(hierro, x - 0.03, x + 0.03, 0.065, 0.08, 0, 2 * F + 0.01, 0.006, tapa));

  // cartas atadas y lentes junto al baúl (las sacó Tilo)
  const papel = M('#D8CDB4');
  const cartas = new THREE.Group();
  cartas.position.set(BAUL.x - 0.66, 0, BAUL.z + 0.32);
  cartas.rotation.y = 0.4;
  g.add(cartas);
  cajaRedonda(papel, [0.2, 0.06, 0.13], 0.01, [0, 0.03, 0], cartas);
  cajaRedonda(M('#9A4B3A'), [0.012, 0.065, 0.14], 0.004, [0, 0.03, 0], cartas);
  const lentes = new THREE.Group();
  lentes.position.set(BAUL.x - 0.52, 0.012, BAUL.z + 0.5);
  lentes.rotation.set(-Math.PI / 2, 0, 0.3);
  g.add(lentes);
  [-0.045, 0.045].forEach((x) => malla(new THREE.TorusGeometry(0.035, 0.006, 8, 24), hierro, [x, 0, 0], lentes));

  // caja donde se apoya la linterna en el remate, y otras cajas con cordón
  const carton = M('#93744F', { color2: '#8A6C49', tablas: 0.5 });
  const cordon = M('#CDBE96');
  const cajaCon = (x: number, z: number, tam: V3, giro: number) => {
    const c = new THREE.Group();
    c.position.set(x, 0, z);
    c.rotation.y = giro;
    g.add(c);
    cajaRedonda(carton, tam, 0.015, [0, tam[1] / 2, 0], c);
    cajaRedonda(cordon, [0.015, tam[1] + 0.01, tam[2] + 0.01], 0.005, [0, tam[1] / 2, 0], c);
    cajaRedonda(cordon, [tam[0] + 0.01, tam[1] + 0.01, 0.015], 0.005, [0, tam[1] / 2, 0], c);
    return c;
  };
  cajaCon(CAJA_LINTERNA[0], CAJA_LINTERNA[2], [0.4, CAJA_LINTERNA[1], 0.4], 0.08);
  cajaCon(2.35, -1.95, [0.6, 0.45, 0.5], -0.2);
  const caja3 = cajaCon(2.3, -1.9, [0.42, 0.32, 0.38], 0.25);
  caja3.position.y = 0.45;
  cajaCon(-2.45, 0.6, [0.5, 0.4, 0.5], 0.5);
  // sombrero sobre las cajas
  const sombrero = malla(
    torno([
      [0, 0],
      [0.2, 0],
      [0.2, 0.015],
      [0.11, 0.02],
      [0.1, 0.13],
      [0.0, 0.14],
    ]),
    M('#3E3644'),
    [2.28, 0.77, -1.86],
    g,
  );
  sombrero.rotation.z = 0.08;

  // espejo grande tapado con sábana (nunca se descubre)
  const sabana = M('#B9B4AC');
  const espejo = new THREE.Group();
  espejo.position.set(-1.75, 0, -2.25);
  espejo.rotation.y = 0.25;
  g.add(espejo);
  cajaRedonda(sabana, [0.78, 1.62, 0.16], 0.09, [0, 0.86, 0], espejo);
  malla(
    torno([
      [0.0, 0.0],
      [0.52, 0.0],
      [0.5, 0.05],
      [0.42, 0.22],
      [0.38, 0.4],
      [0.0, 0.4],
    ]),
    sabana,
    [0, 0, 0],
    espejo,
  ).scale.set(1, 1, 0.42);

  // mecedora (quieta; cruje una vez)
  const mecedora = new THREE.Group();
  mecedora.position.set(-2.2, 0, -0.75);
  mecedora.rotation.y = 0.9;
  g.add(mecedora);
  const mecedoraCuerpo = new THREE.Group();
  mecedora.add(mecedoraCuerpo);
  const mMec = M('#6E4A33');
  [-0.22, 0.22].forEach((x) => {
    const balancin = malla(new THREE.TorusGeometry(0.62, 0.022, 8, 40, 0.9), mMec, [x, 0.62, 0], mecedoraCuerpo);
    balancin.rotation.set(0, Math.PI / 2, Math.PI * 1.5 - 0.45);
    viga(mMec, [x, 0.04, 0.2], [x, 0.42, 0.2], 0.035, mecedoraCuerpo);
    viga(mMec, [x, 0.04, -0.2], [x, 0.95, -0.28], 0.035, mecedoraCuerpo);
  });
  cajaRedonda(mMec, [0.5, 0.04, 0.44], 0.015, [0, 0.42, 0], mecedoraCuerpo);
  [-0.12, 0, 0.12].forEach((x) => viga(mMec, [x, 0.44, -0.23], [x, 0.9, -0.28], 0.03, mecedoraCuerpo));
  cajaRedonda(mMec, [0.5, 0.05, 0.05], 0.015, [0, 0.92, -0.28], mecedoraCuerpo);

  // reloj de pared con péndulo
  const reloj = new THREE.Group();
  reloj.position.set(-0.45, 1.15, Z0 + 0.06);
  g.add(reloj);
  const mReloj = M('#5A3A28');
  cajaRedonda(mReloj, [0.34, 0.78, 0.1], 0.03, [0, 0.0, 0], reloj);
  cilindro(M('#E6DCC2'), 0.13, 0.02, [0, 0.22, 0.055], reloj).rotation.x = Math.PI / 2;
  const agujaH = cajaRedonda(hierro, [0.012, 0.08, 0.01], 0.004, [0, 0.25, 0.07], reloj);
  agujaH.rotation.z = 0.9;
  const agujaM = cajaRedonda(hierro, [0.01, 0.11, 0.01], 0.004, [0.0, 0.27, 0.072], reloj);
  agujaM.rotation.z = -0.3;
  cajaRedonda(M('#2C2430'), [0.24, 0.44, 0.02], 0.02, [0, -0.15, 0.05], reloj);
  const pendulo = new THREE.Group();
  pendulo.position.set(0, 0.08, 0.065);
  reloj.add(pendulo);
  const laton = M('#C9A04E');
  cajaRedonda(laton, [0.012, 0.3, 0.008], 0.003, [0, -0.15, 0], pendulo);
  cilindro(laton, 0.045, 0.014, [0, -0.31, 0], pendulo).rotation.x = Math.PI / 2;

  // foco desnudo con cadena
  const yTecho = techoEn(FOCO[0]);
  const mCable = M('#2A2430');
  viga(mCable, [FOCO[0], yTecho, FOCO[2]], [FOCO[0], FOCO[1] + 0.1, FOCO[2]], 0.012, g);
  cilindro(M('#3A3540'), 0.03, 0.06, [FOCO[0], FOCO[1] + 0.08, FOCO[2]], g);
  const matBulbo = new THREE.MeshBasicMaterial({ color: new THREE.Color('#3A3830') });
  const bulbo = esfera(matBulbo, 0.055, [FOCO[0], FOCO[1], FOCO[2]], g);
  bulbo.scale.set(0.05, 0.065, 0.05);
  const cadena = viga(M('#B0A890'), [FOCO[0] + 0.03, FOCO[1] + 0.07, FOCO[2]], [FOCO[0] + 0.05, 1.02, FOCO[2]], 0.008, g);
  const cuenta = esfera(M('#B0A890'), 0.018, [FOCO[0] + 0.05, 1.01, FOCO[2]], g);

  ponerContorno(g, materialContorno(estudio, 2.2, true));
  // los planos grandes sin casco (el casco de un plano se ve como raya)
  g.traverse((o) => {
    if (o.userData.esContorno && o.parent?.userData.sinContorno) o.visible = false;
  });

  return { grupo: g, baul, tapa, trampilla, reloj, pendulo, mecedora: mecedoraCuerpo, vidrio, matBulbo, cadena, cuenta, bulbo };
};
