// Escena 3D de "La nube que pesa": arma el parque, a Tilo (acostado en la cobija dentro del grupo `cama`, que lo gira
// sin cambiarlo), la nube protagonista, la nubecita del remate con su lluvia, la báscula, el pizarrón de gis y la
// cámara; pinta cada cuadro como función pura del segundo del video.
import * as THREE from 'three';
import { aplicarToma, tomaEn } from '../motor/camara';
import { nivelCongelado, tiempoMundo } from '../motor/congelado';
import { azar, clamp, facil, mezcla, rampa, type V3 } from '../motor/curvas';
import { malla, torno } from '../motor/formas';
import type { Contexto, Montaje } from '../motor/Lienzo';
import { crearEstudio, materialContorno, ponerContorno, type Estudio } from '../motor/toon';
import { evaluarTilo } from '../tilo/actuacion';
import { crearTilo, type Tilo } from '../tilo/Tilo';
import { CAMARA, CARGA, LEVANTA, PIES, SIN_PARPADEO, TILO } from './actuacion';
import { BASCULA, CIELO, crearBascula, crearNube, crearParque, NUBE } from './parque';
import { crearPizarron } from './pizarron';
import { CONGELADO, FPS, R, T } from './tiempos';

/** Anclas de las manos (0 = izquierda, 1 = derecha), buscadas en el esqueleto de Tilo sin cambiarlo. */
const anclas = (tilo: Tilo) => {
  const manos: THREE.Object3D[] = [];
  let sombra: THREE.Object3D | null = null;
  tilo.grupo.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || m.userData.esContorno) return;
    const g = m.geometry as THREE.TorusGeometry;
    if (g.type === 'TorusGeometry' && g.parameters.radius === 0.035) {
      const a = new THREE.Object3D();
      a.position.set(0, -0.085 - 0.05, 0);
      m.parent?.add(a);
      manos.push(a);
    }
    if ((m.material as THREE.ShaderMaterial).uniforms?.uOpac) sombra = m;
  });
  return { manos, sombra: sombra as THREE.Object3D | null };
};

const GOTA_GEO = torno([
  [0, -1],
  [0.55, -0.85],
  [0.95, -0.35],
  [0.8, 0.25],
  [0.38, 0.75],
  [0, 1.25],
]);

/** Lluvia de caricatura: gotas que caen en un cilindro y se repiten. */
const crearLluvia = (estudio: Estudio, padre: THREE.Object3D, n: number) => {
  const mat = new THREE.MeshBasicMaterial({ color: '#4FB2F0' });
  const contorno = materialContorno(estudio, 1.8, false);
  return Array.from({ length: n }, (_, i) => {
    const m = malla(GOTA_GEO, mat, [0, 0, 0], padre);
    m.add(Object.assign(new THREE.Mesh(GOTA_GEO, contorno), { userData: { esContorno: true } }));
    const a = azar(i, 41) * Math.PI * 2;
    const r = Math.sqrt(azar(i, 42)) * 0.26;
    return { m, dx: Math.cos(a) * r, dz: Math.sin(a) * r, fase: azar(i, 43) };
  });
};

export const montarNube = ({ scene, ancho, alto, cam }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  estudio.u.uPapel.value.set('#8EA6CC');
  const fondo = new THREE.Color(CIELO);
  const fondoPapel = new THREE.Color('#6F86AD');
  scene.background = fondo.clone();

  const parque = crearParque(estudio, scene);
  const pizarron = crearPizarron(estudio, scene);

  // la nube protagonista
  const nube = crearNube(estudio, scene, 1.05, 3);
  // la nubecita del remate (no es parte del mundo congelado)
  const nubecita = crearNube(estudio, scene, 0.4, 9);
  const lluvia = crearLluvia(estudio, scene, 26);
  const charco = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#7CC6F2', transparent: true, opacity: 0.75, depthWrite: false }));
  charco.rotation.x = -Math.PI / 2;
  charco.renderOrder = 2;
  scene.add(charco);

  // Tilo dentro de `cama` (lo acuesta girándolo alrededor de los pies)
  const cama = new THREE.Group();
  scene.add(cama);
  const tilo = crearTilo(estudio);
  cama.add(tilo.grupo);
  const { manos, sombra } = anclas(tilo);
  const sombraCama = parque.sombra(0, -0.05, 0.75, 1.25, 0.28);

  // gotas pegadas a Tilo cuando ya está mojado (accesorio en el cráneo)
  const matGota = new THREE.MeshBasicMaterial({ color: '#7CCBF5' });
  const escurre = (
    [
      [0.12, 0.17, 0.17],
      [-0.16, 0.12, 0.16],
      [0.2, -0.02, 0.13],
      [-0.06, 0.2, 0.12],
      [-0.21, -0.06, 0.12],
    ] as V3[]
  ).map((p, i) => {
    const m = malla(GOTA_GEO, matGota, p, tilo.craneo);
    m.scale.setScalar(0.022);
    ponerContorno(m, materialContorno(estudio, 1.6, false));
    return { m, p, fase: i * 0.37 };
  });

  const bascula = crearBascula(estudio, false);
  scene.add(bascula.grupo);

  const aspecto = ancho / alto;
  const manoEn = (i: number) => {
    const v = new THREE.Vector3();
    manos[i].getWorldPosition(v);
    return v;
  };

  return {
    actualizar: (cuadro: number) => {
      const t = cuadro / FPS;
      const cong = nivelCongelado(t, [CONGELADO]);
      const tm = tiempoMundo(t, [CONGELADO]);
      estudio.u.uCongelado.value = cong;
      (scene.background as THREE.Color).copy(fondo).lerp(fondoPapel, cong);

      // nube: deriva despacio (se detiene en el congelado) y tiembla cuando Tilo la sopla
      const sopla = t > T.n2 + 0.15 ? Math.exp(-(t - T.n2 - 0.15) * 2.2) * Math.sin((t - T.n2 - 0.15) * 9) * rampa(t, T.n2 + 0.1, T.n2 + 0.25) : 0;
      nube.position.set(NUBE[0] + (tm - T.congelemos) * 0.05 + sopla * 0.12, NUBE[1] + 0.04 * Math.sin(tm * 0.9) + sopla * 0.06, NUBE[2]);
      const flota = t >= T.n9 && t < T.descongela ? 0.05 * Math.sin((t - T.n9) * 1.6) : 0;
      nube.position.y += flota;
      nube.scale.set(1 + sopla * 0.05, 1 - sopla * 0.04, 1);

      // Tilo: acostado hasta que se levanta
      const e = evaluarTilo(TILO, t);
      if (SIN_PARPADEO.some(([a, b]) => t >= a && t < b)) e.parpadeo = 0;
      tilo.aplicar(e);
      const u = facil(clamp((t - LEVANTA.desde) / LEVANTA.dura), 'rebote');
      cama.position.set(0, 0.08 * (1 - clamp(u)), PIES);
      cama.rotation.x = -(Math.PI / 2 - 0.2) * (1 - u);
      if (sombra) sombra.visible = u > 0.9;
      sombraCama.visible = u < 0.5;
      tilo.grupo.updateMatrixWorld(true);

      // gotas en la cabeza: aparecen ya mojado y escurren
      const mojado = rampa(t, R.llueve + 0.5, R.llueve + 1.0);
      escurre.forEach(({ m, p, fase }) => {
        const k = ((t * 0.35 + fase) % 1) * mojado;
        m.visible = mojado > 0.01;
        m.position.set(p[0], p[1] - k * 0.12, p[2]);
        m.scale.setScalar(0.022 * Math.max(0.01, mojado));
      });

      // báscula: escondida a la derecha, en las manos de Tilo y luego en el pasto
      if (t < CARGA.toma) {
        bascula.grupo.position.set(9, 0, PIES + 0.3);
        bascula.grupo.rotation.set(0, 0, 0);
      } else {
        const a = manoEn(0);
        const b = manoEn(1);
        const y = tilo.grupo.rotation.y;
        const enManos: V3 = [(a.x + b.x) / 2 + Math.sin(y) * 0.1, (a.y + b.y) / 2 - 0.1, (a.z + b.z) / 2 + Math.cos(y) * 0.1];
        const k = facil(clamp((t - CARGA.pone + 0.25) / 0.25));
        bascula.grupo.position.set(mezcla(enManos[0], BASCULA[0], k), mezcla(enManos[1], 0, k), mezcla(enManos[2], BASCULA[2], k));
        bascula.grupo.rotation.set(mezcla(-0.25, 0, k), mezcla(y, Math.round(y / (Math.PI * 2)) * Math.PI * 2, k), 0);
      }
      const aguja = t < R.agujaSube ? 0.04 * Math.exp(-(t - R.sube) * 3) * Math.sin((t - R.sube) * 14) * (t > R.sube ? 1 : 0) : 1.1 * facil(clamp((t - R.agujaSube) / (R.escampa - R.agujaSube)), 'lineal') + 0.03 * Math.sin(t * 7) * rampa(t, R.agujaSube, R.agujaSube + 0.3);
      bascula.marcar(Math.max(0, aguja));

      // nubecita: baja sobre Tilo y le llueve solo a él
      const baja = facil(clamp((t - R.bajaNube) / 1.0), 'sale');
      nubecita.visible = t > R.bajaNube - 0.1;
      nubecita.position.set(mezcla(BASCULA[0] + 1.6, BASCULA[0], baja), mezcla(3.4, 1.95, baja) + 0.03 * Math.sin(t * 2), BASCULA[2] + mezcla(-1.2, 0, baja));
      const llueve = t > R.llueve && t < R.escampa + 0.6;
      const fuerza = rampa(t, R.llueve, R.llueve + 0.4) * (1 - rampa(t, R.escampa, R.escampa + 0.5));
      lluvia.forEach(({ m, dx, dz, fase }) => {
        const k = (t * 1.6 + fase) % 1;
        m.visible = llueve;
        m.position.set(nubecita.position.x + dx, 1.8 - k * 1.8, nubecita.position.z + dz);
        m.scale.set(0.022, 0.034, 0.022).multiplyScalar(fuerza);
      });
      charco.visible = t > R.llueve;
      charco.position.set(BASCULA[0], 0.03, BASCULA[2]);
      charco.scale.setScalar(Math.max(0.01, 0.42 * rampa(t, R.llueve + 0.3, R.llueve + 2.5)));

      pizarron.actualizar(t);
      aplicarToma(cam, tomaEn(CAMARA, t), aspecto);
      cam.near = 0.05;
      cam.far = 120;
    },
    desechar: () => {
      scene.clear();
    },
  };
};
