// El escenario de un teatro escolar con el telón cerrado: mesita de maquillaje con espejo de focos, espejo de aumento,
// polvera con borla, estrella de cartón, perchero, varas, reflector colgado y butacas oscuras del otro lado.
// Tilo está en el origen mirando a +z (a la mesita); el telón queda detrás de él (z = -1.4) y el público más allá.
import * as THREE from 'three';
import type { crearEstudio } from '../../_base/motor/toon';
import { materialContorno, ponerContorno, toon } from '../../_base/motor/toon';
import { brillo, haz, malla, mancha, palo, type V3 } from './util';

type Estudio = ReturnType<typeof crearEstudio>;
const ESFERA = new THREE.SphereGeometry(1, 18, 12);

export const MESA = { x: 0.4, z: 0.63, alto: 0.55 };
export const POLVERA: V3 = [0.2, 0.572, 0.52];
export const TELON_Z = -1.4;
export const REFLECTOR: V3 = [0, 4.15, -0.3];

export const crearEscenario = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const solido = new THREE.Group();
  const luces = new THREE.Group();
  grupo.add(solido, luces);

  // piso de duela
  malla(new THREE.BoxGeometry(12, 0.2, 5), toon(estudio, '#4D352A'), solido, [0, -0.1, 0.6]);
  const duela = toon(estudio, '#3C2920');
  for (let i = -19; i <= 19; i++) malla(new THREE.BoxGeometry(0.018, 0.004, 5), duela, solido, [i * 0.3, 0.002, 0.6]);
  // fondo del escenario (detrás de la mesita) y piernas negras a los lados
  malla(new THREE.BoxGeometry(12, 7, 0.2), toon(estudio, '#1E2230'), solido, [0, 3.5, 3.2]);
  const pierna = toon(estudio, '#17171F');
  malla(new THREE.BoxGeometry(0.15, 5, 1.6), pierna, solido, [-3.4, 2.5, 1.2]);
  malla(new THREE.BoxGeometry(0.15, 5, 1.6), pierna, solido, [3.4, 2.5, 1.2]);

  // telón en dos mitades; el pivote de cada mitad está en su orilla de afuera para que se junte al abrirse
  const rojo = toon(estudio, '#6E1828');
  const rojoOsc = toon(estudio, '#561120');
  const mitad = (lado: number) => {
    const g = new THREE.Group();
    g.position.set(lado * 4.7, 0, TELON_Z);
    for (let i = 0; i < 17; i++) {
      const x = -lado * (0.15 + i * 0.28);
      malla(new THREE.CylinderGeometry(0.17, 0.19, 4.7, 14), i % 2 ? rojoOsc : rojo, g, [x, 2.35, (i % 2) * 0.06]);
    }
    solido.add(g);
    return g;
  };
  const telonIzq = mitad(-1);
  const telonDer = mitad(1);
  malla(new THREE.BoxGeometry(10, 0.7, 0.3), rojoOsc, solido, [0, 4.75, TELON_Z + 0.1]);

  // butacas del público (oscuras, solo se intuyen)
  const butaca = toon(estudio, '#1A1520');
  for (let f = 0; f < 6; f++) {
    for (let i = -7; i <= 7; i++) {
      malla(new THREE.BoxGeometry(0.46, 0.5, 0.1), butaca, solido, [i * 0.56 + (f % 2) * 0.28, 0.25 + f * 0.22, -4.6 - f * 1.0]);
    }
  }

  // varas, cuerdas y reflector
  const vara = toon(estudio, '#2B2B33');
  palo(vara, [-5, 4.3, 0.4], [5, 4.3, 0.4], 0.035, 0.035, solido, 8);
  palo(vara, [-5, 4.5, 1.6], [5, 4.5, 1.6], 0.035, 0.035, solido, 8);
  [-2.6, -0.9, 1.3, 2.8].forEach((x) => palo(toon(estudio, '#5B5146'), [x, 4.3, 0.4], [x, 8, 0.4], 0.012, 0.012, solido, 6));
  const reflector = new THREE.Group();
  reflector.position.set(...REFLECTOR);
  solido.add(reflector);
  const lata = malla(new THREE.CylinderGeometry(0.13, 0.16, 0.34, 16), toon(estudio, '#26262E'), reflector, [0, 0, 0]);
  lata.rotation.x = 0.2;
  palo(vara, [0, 0.15, 0], [0, 0.45, 0.4], 0.02, 0.02, reflector, 6);
  const lenteMat = new THREE.MeshBasicMaterial({ color: '#3A3A40' });
  const lente = malla(new THREE.CircleGeometry(0.13, 20), lenteMat, reflector, [0, -0.172, 0.035]);
  lente.rotation.x = Math.PI / 2 + 0.2;
  const cenital = new THREE.Group();
  cenital.position.set(...REFLECTOR);
  const rayo = haz('#FFF0C8', 4.15, 0.95, 0.22);
  rayo.rotation.x = 0.07;
  cenital.add(rayo);
  luces.add(cenital);
  const charco = mancha('#FFE7B0', 2.0, 2.0, 0.55, true);
  charco.position.set(0, 0.012, 0);
  luces.add(charco);

  // luz de trabajo azulada desde arriba
  const trabajo = haz('#7C9CFF', 4.3, 2.1, 0.07);
  trabajo.position.set(-1.3, 4.3, 0.9);
  luces.add(trabajo);
  const charcoAzul = mancha('#5B78D8', 3.4, 3.4, 0.16, true);
  charcoAzul.position.set(-1.1, 0.011, 0.7);
  luces.add(charcoAzul);
  malla(new THREE.ConeGeometry(0.16, 0.14, 14, 1, true), toon(estudio, '#2E3340'), solido, [-1.3, 4.25, 0.9]);

  // luz cálida que se cuela por abajo del telón
  const rendija = new THREE.Mesh(
    new THREE.PlaneGeometry(9.4, 0.05),
    new THREE.MeshBasicMaterial({ color: '#FFB860', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  rendija.position.set(0, 0.025, TELON_Z + 0.21);
  luces.add(rendija);
  const charcoRendija = mancha('#FF9A3C', 0.9, 9.4, 0.3, true);
  charcoRendija.position.set(0, 0.01, TELON_Z + 0.55);
  luces.add(charcoRendija);

  // mesita de maquillaje
  const madera = toon(estudio, '#6B4630');
  const maderaOsc = toon(estudio, '#3A2A24');
  const mesa = new THREE.Group();
  mesa.position.set(MESA.x, 0, MESA.z);
  solido.add(mesa);
  malla(new THREE.BoxGeometry(0.92, 0.045, 0.44), madera, mesa, [0, MESA.alto - 0.022, 0]);
  [
    [-0.42, -0.18],
    [0.42, -0.18],
    [-0.42, 0.18],
    [0.42, 0.18],
  ].forEach(([x, z]) => malla(new THREE.BoxGeometry(0.04, MESA.alto - 0.045, 0.04), madera, mesa, [x, (MESA.alto - 0.045) / 2, z]));
  // espejo de focos
  malla(new THREE.BoxGeometry(0.82, 0.74, 0.04), maderaOsc, mesa, [0, 0.98, 0.2]);
  malla(new THREE.PlaneGeometry(0.62, 0.54), toon(estudio, '#56667C'), mesa, [0, 0.98, 0.178]).rotation.y = Math.PI;
  const focoVivo = new THREE.MeshBasicMaterial({ color: '#FFE7A6' });
  const focoMuerto = new THREE.MeshBasicMaterial({ color: '#6C665E' });
  const focoParpadeo = new THREE.MeshBasicMaterial({ color: '#FFE7A6' });
  const posFocos: [number, number][] = [];
  for (let i = 0; i < 5; i++) posFocos.push([-0.34 + i * 0.17, 1.32]);
  for (let i = 0; i < 3; i++) posFocos.push([-0.38, 0.72 + i * 0.2], [0.38, 0.72 + i * 0.2]);
  let brilloParpadeo: THREE.Sprite | null = null;
  posFocos.forEach(([x, y], i) => {
    const muerto = i === 2 || i === 9;
    const parp = i === 6;
    malla(ESFERA, muerto ? focoMuerto : parp ? focoParpadeo : focoVivo, mesa, [x, y, 0.165], [0.033, 0.033, 0.033]);
    if (!muerto) {
      const b = brillo('#FFC46E', 0.3, parp ? 0.5 : 0.42);
      b.position.set(MESA.x + x, y, MESA.z + 0.13);
      luces.add(b);
      if (parp) brilloParpadeo = b;
    }
  });
  // resplandor cálido del espejo sobre la mesa
  const charcoMesa = mancha('#FFC77A', 0.6, 1.0, 0.35, true);
  charcoMesa.position.set(MESA.x, MESA.alto + 0.003, MESA.z - 0.05);
  luces.add(charcoMesa);

  // espejo de aumento con brazo (mira a Tilo)
  const metal = toon(estudio, '#3D3F48');
  palo(metal, [0.34, MESA.alto, 0.56], [0.37, 0.8, 0.5], 0.012, 0.012, solido, 8);
  const lupa = new THREE.Group();
  lupa.position.set(0.38, 0.86, 0.48);
  lupa.rotation.y = Math.PI - 0.5;
  lupa.rotation.x = -0.1;
  solido.add(lupa);
  malla(new THREE.TorusGeometry(0.1, 0.016, 8, 28), metal, lupa);
  malla(new THREE.CircleGeometry(0.1, 28), toon(estudio, '#9FB4C4'), lupa, [0, 0, 0.004]);
  malla(new THREE.CircleGeometry(0.1, 28), metal, lupa, [0, 0, -0.004]).rotation.y = Math.PI;

  // polvera abierta (sin marca) y borla
  const polvera = new THREE.Group();
  polvera.position.set(...POLVERA);
  solido.add(polvera);
  malla(new THREE.CylinderGeometry(0.066, 0.066, 0.022, 24), toon(estudio, '#C98F99'), polvera, [0, -0.011, 0]);
  malla(new THREE.CylinderGeometry(0.056, 0.056, 0.004, 24), toon(estudio, '#E7C29E'), polvera, [0, 0.001, 0]);
  const tapa = new THREE.Group();
  tapa.position.set(0, 0.0, 0.066);
  tapa.rotation.x = 1.95;
  polvera.add(tapa);
  malla(new THREE.CylinderGeometry(0.066, 0.066, 0.012, 24), toon(estudio, '#C98F99'), tapa, [0, 0, -0.066]);
  const borla = malla(ESFERA, toon(estudio, '#F1CDBE'), solido, [0, 0, 0], [0.048, 0.02, 0.048]);

  // vaso con brochas
  malla(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 16), toon(estudio, '#4E6878'), mesa, [0.26, MESA.alto + 0.05, -0.02]);
  [
    [-0.012, 0.25],
    [0.014, -0.2],
    [0.0, 0.05],
  ].forEach(([dx, inc], i) => {
    const b = palo(toon(estudio, '#2D2A33'), [0.26 + dx, MESA.alto + 0.04, -0.02], [0.26 + dx + inc * 0.1, MESA.alto + 0.2 + i * 0.02, -0.02], 0.007, 0.007, mesa, 6);
    malla(ESFERA, toon(estudio, '#8A6048'), b, [0, 0.08, 0], [0.018, 0.03, 0.018]);
  });

  // estrella de cartón con palito (es el papel de Tilo); origen en la punta de abajo del palito
  const estrella = new THREE.Group();
  palo(toon(estudio, '#B48A55'), [0, 0, 0], [0, 0.3, 0], 0.008, 0.008, estrella, 6);
  const forma = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.045 : 0.1;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    if (i) forma.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else forma.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const geoEstrella = new THREE.ExtrudeGeometry(forma, { depth: 0.014, bevelEnabled: false });
  geoEstrella.translate(0, 0, -0.007);
  malla(geoEstrella, toon(estudio, '#F2C230'), estrella, [0, 0.37, 0]);
  solido.add(estrella);

  // perchero con capa y corona de cartón
  const perchero = new THREE.Group();
  perchero.position.set(-2.2, 0, -0.5);
  solido.add(perchero);
  palo(maderaOsc, [-0.55, 0, 0], [-0.55, 1.55, 0], 0.025, 0.025, perchero, 8);
  palo(maderaOsc, [0.55, 0, 0], [0.55, 1.55, 0], 0.025, 0.025, perchero, 8);
  palo(maderaOsc, [-0.6, 1.55, 0], [0.6, 1.55, 0], 0.022, 0.022, perchero, 8);
  malla(new THREE.CylinderGeometry(0.16, 0.34, 1.0, 14, 1, true), toon(estudio, '#3D2457'), perchero, [-0.2, 1.05, 0]);
  malla(new THREE.CylinderGeometry(0.12, 0.26, 0.8, 14, 1, true), toon(estudio, '#2F5547'), perchero, [0.25, 1.15, 0]);
  const corona = new THREE.Group();
  corona.position.set(0.0, 1.62, 0);
  perchero.add(corona);
  const oro = toon(estudio, '#E2B23A');
  malla(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16, 1, true), oro, corona);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    malla(new THREE.ConeGeometry(0.025, 0.07, 6), oro, corona, [Math.cos(a) * 0.11, 0.06, Math.sin(a) * 0.11]);
  }

  ponerContorno(solido, materialContorno(estudio, 2.2, true));

  return {
    grupo,
    estrella,
    borla,
    lupa,
    // tm: reloj del mundo (se congela); abre 0–1; luz 0–1 del cenital
    actualizar: (tm: number, abre: number, luz: number) => {
      // foco que parpadea lento: una bajada suave cada ~2.6 s
      const p = (((tm + 1.0) % 2.6) + 2.6) % 2.6 / 2.6;
      const v = p > 0.55 ? 1 - 0.72 * Math.sin((Math.PI * (p - 0.55)) / 0.45) : 1;
      focoParpadeo.color.set('#FFE7A6').multiplyScalar(v);
      if (brilloParpadeo) (brilloParpadeo as THREE.Sprite).material.opacity = 0.5 * v;
      const a = abre;
      telonIzq.scale.x = 1 - 0.62 * a;
      telonDer.scale.x = 1 - 0.62 * a;
      telonIzq.position.x = -4.7 - 0.4 * a;
      telonDer.position.x = 4.7 + 0.4 * a;
      rendija.visible = a < 0.05;
      charcoRendija.visible = a < 0.05;
      cenital.visible = luz > 0.01;
      charco.visible = luz > 0.01;
      (rayo.material as THREE.MeshBasicMaterial).opacity = 0.22 * luz;
      (charco.material as THREE.MeshBasicMaterial).opacity = 0.55 * luz;
      lenteMat.color.set('#3A3A40').lerp(new THREE.Color('#FFF6DA'), luz);
    },
  };
};
