// Montaje de "¿Qué vive en tu cara?": escenario con telón, toma micro del gancho (a textura), brincos por la nube
// de polvo congelada, terreno de piel de gis con sus ácaros y el remate del baile de comezón.
import * as THREE from 'three';
import { aplicarToma, tomaEn } from '../../_base/motor/camara';
import { nivelCongelado, tiempoMundo } from '../../_base/motor/congelado';
import type { Contexto, Montaje } from '../../_base/motor/Lienzo';
import { crearEstudio, materialContorno, ponerContorno, toon } from '../../_base/motor/toon';
import { evaluarTilo } from '../../_base/tilo/actuacion';
import { crearTilo } from '../../_base/tilo/Tilo';
import { anclas } from '../../_base/anclas';
import { CAMARA, camaraBrinco, CORTE, GRANO_TERRENO, GRANOS, MX, pesoBrinco, raizEn, SITIO, TILO, tr } from './actuacion';
import { crearEscenario, POLVERA } from './escenario';
import { montarGis, rutaAbrazo } from './pizarron';
import { crearAcaro, crearAlfiler, crearCorte, crearNubecita, crearPestanas, crearPiel, type Acaro } from './piel';
import { CONGELADO, ENTRADA, FPS, H, REGRESO, T } from './tiempos';
import { azar, lerp, lerpV, r01, sube, suave, ventana, type V3 } from './util';

const PAPEL = '#D8C4B2';

export const montarAcaros = ({ scene, cam, ancho, alto, gl }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  const contorno = materialContorno(estudio, 2.2, false);
  const fondo = new THREE.Color('#151824');
  scene.background = fondo;

  // ------------------------------------------------------------ escenario
  const esc = crearEscenario(estudio);
  scene.add(esc.grupo);

  // nube de polvo de la borla: granos que salen de la polvera, se congelan en el aire y luego caen
  const nube = new THREE.Group();
  esc.grupo.add(nube);
  const polvo = toon(estudio, '#EBCDB2', { mundo: true });
  const esfera = new THREE.SphereGeometry(1, 14, 10);
  type GranoVivo = { m: THREE.Mesh; p: V3; r: number; retraso: number };
  const granos: GranoVivo[] = [];
  const rnd = azar(31);
  GRANOS.forEach((g) => granos.push({ m: new THREE.Mesh(esfera, polvo), p: g.p, r: g.r, retraso: 0 }));
  const cabeza = new THREE.Vector3(0, 0.75, 0);
  while (granos.length < 70) {
    const p: V3 = [0.05 + (rnd() - 0.5) * 0.7, 0.62 + (rnd() - 0.5) * 0.45, 0.47 + (rnd() - 0.5) * 0.36];
    const r = 0.004 + Math.pow(rnd(), 2.2) * 0.04;
    if (new THREE.Vector3(...p).distanceTo(cabeza) < 0.36 + r) continue;
    if (GRANOS.some((g) => Math.hypot(g.p[0] - p[0], g.p[1] - p[1], g.p[2] - p[2]) < g.r + r + 0.02)) continue;
    granos.push({ m: new THREE.Mesh(esfera, polvo), p, r, retraso: rnd() * 0.12 });
  }
  granos.forEach((g) => nube.add(g.m));
  ponerContorno(nube, materialContorno(estudio, 1.6, true));
  const origenPolvo: V3 = [POLVERA[0], POLVERA[1] + 0.02, POLVERA[2]];

  // ------------------------------------------------------------ Tilo en su raíz
  const raiz = new THREE.Group();
  scene.add(raiz);
  const tilo = crearTilo(estudio);
  raiz.add(tilo.grupo);
  const { manoEn } = anclas(tilo);
  // dónde queda la mano derecha al soltar la borla (se calcula una vez)
  tilo.aplicar(evaluarTilo(TILO, 10.65));
  raiz.updateMatrixWorld(true);
  const manoSuelta = manoEn(1).clone();

  // ------------------------------------------------------------ terreno de piel (gis)
  const terreno = new THREE.Group();
  terreno.position.set(...tr(0, 0, 0));
  scene.add(terreno);
  const libres = [
    { x: 0, z: -0.4, r: 1.2 },
    { x: 3.0, z: 0.1, r: 0.9 },
    { x: 6, z: -3, r: 2.6 },
    ...Array.from({ length: 12 }, (_, i) => ({ x: 6, z: -5 - i * 2, r: 0.9 })),
    { x: -3.6, z: 0.8, r: 1.6 },
    { x: -6.5, z: -8.3, r: 3.0 },
    { x: 2.0, z: 4.6, r: 0.9 },
    { x: 1.5, z: 4.1, r: 0.6 },
    { x: 5.5, z: 0.5, r: 2.0 },
    { x: -1.0, z: 12, r: 3.2 },
    { x: -2.9, z: 11, r: 2.0 },
    { x: -14, z: 4, r: 7.5 },
    { x: 0.75, z: 0.5, r: 0.9 },
    { x: 5.0, z: 0.7, r: 0.9 },
    { x: -3.7, z: -1.0, r: 0.9 },
    { x: -0.7, z: 13.5, r: 1.0 },
    { x: 0.35, z: 0.35, r: 0.6 },
    { x: -0.45, z: -0.55, r: 0.5 },
    { x: -1.0, z: 7.2, r: 4.0 },
  ];
  const porosFijos = [
    { x: SITIO.poroA[0], z: SITIO.poroA[2], r: 0.5, pelo: false },
    { x: 0.5, z: 1.1, r: 0.4, pelo: false },
    { x: 2.2, z: 1.5, r: 0.4, pelo: false },
    { x: 0.3, z: 2.9, r: 0.4, pelo: false },
    { x: 1.7, z: 3.0, r: 0.36, pelo: false },
    { x: -0.2, z: 2.0, r: 0.38, pelo: true },
  ];
  const piel = crearPiel(estudio, {
    colores: { suelo: '#8A6E68', surco: '#7A5F5A', borde: '#A07F75', hueco: '#3A2628', pelo: '#3B2A20', grasa: '#E2C47C', sombra: '#26161C' },
    ancho: 70,
    prof: 70,
    semilla: 4,
    poros: porosFijos,
    extra: 70,
    libres,
    noche: true,
  });
  terreno.add(piel.grupo);
  // pelo-poste recto donde se esconde Tilo de noche
  const pelo = toon(estudio, '#3B2A20', { noche: 1, mundo: false });
  const peloE = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.8, 12), pelo);
  peloE.position.set(SITIO.peloE[0], 2.3, SITIO.peloE[2]);
  terreno.add(peloE);
  const alfiler = crearAlfiler(estudio);
  alfiler.position.set(...SITIO.alfiler);
  terreno.add(alfiler);
  const corte = crearCorte(estudio);
  corte.grupo.position.set(...SITIO.corte);
  terreno.add(corte.grupo);
  const pest = crearPestanas(estudio);
  pest.grupo.position.set(...SITIO.pestanas);
  terreno.add(pest.grupo);
  const nubecita = crearNubecita(estudio);
  nubecita.position.set(1.3, 0, 1.95);
  terreno.add(nubecita);
  const granoT = new THREE.Mesh(esfera, toon(estudio, '#E3D2C2', { mundo: false }));
  granoT.position.set(...GRANO_TERRENO);
  granoT.scale.setScalar(0.45);
  terreno.add(granoT);
  const granosT: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Mesh(esfera, toon(estudio, '#E3D2C2', { mundo: false }));
    g.position.set(-2.5 + rnd() * 5, 2.4 + rnd() * 2.2, -1 + rnd() * 3);
    g.scale.setScalar(0.15 + rnd() * 0.3);
    terreno.add(g);
    granosT.push(g);
  }

  // ácaros del terreno
  const nuevo = (padre: THREE.Object3D, s = 1, sem = 1) => {
    const a = crearAcaro(estudio, sem);
    a.grupo.scale.setScalar(s);
    padre.add(a.grupo);
    return a;
  };
  const colaA = nuevo(terreno, 1, 2);
  colaA.grupo.rotation.x = Math.PI / 2;
  const enAlfiler = [0, 1, 2, 3].map((i) => nuevo(terreno, 0.8, 20 + i));
  const perfilC = nuevo(terreno, 1.15, 5);
  perfilC.grupo.position.set(...SITIO.acaroC);
  perfilC.grupo.rotation.y = Math.PI / 2;
  const noche = [0, 1, 2, 3, 4].map((i) => nuevo(terreno, 0.9, 40 + i));
  const globo = nuevo(terreno, 1.0, 7);
  globo.grupo.position.set(...SITIO.acaroF);
  globo.grupo.rotation.y = Math.PI / 2;
  const chiquito = nuevo(terreno, 0.17, 8);
  const enPestanas = [1, 3, 6].map((i, k) => {
    const a = nuevo(pest.grupo, 0.75, 60 + k);
    const cur = pest.curvas[i];
    const u = 0.22 + k * 0.12;
    const p = cur.getPointAt(u);
    const tg = cur.getTangentAt(u);
    a.grupo.position.copy(p).add(new THREE.Vector3(0, 0, 0.17));
    a.grupo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg);
    a.grupo.rotateZ(Math.PI);
    return a;
  });
  const saludador = nuevo(terreno, 1.0, 9);
  saludador.grupo.position.set(-0.45, 0, -0.55);
  saludador.grupo.rotation.y = Math.atan2(0.8, 0.9);
  const vuelven = [0, 1].map((i) => nuevo(terreno, 0.9, 70 + i));
  const arena: THREE.Mesh[] = [];
  const blanco = new THREE.MeshBasicMaterial({ color: '#F4EFE6' });
  const gis = montarGis(scene);
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4), blanco);
    gis.reloj.add(m);
    arena.push(m);
  }
  ponerContorno(terreno, contorno);

  // ------------------------------------------------------------ set micro del gancho (piel a color) y su textura
  const micro = new THREE.Group();
  micro.position.set(...MX);
  scene.add(micro);
  const pielMicro = crearPiel(estudio, {
    colores: { suelo: '#E7A584', surco: '#D59273', borde: '#D9906F', hueco: '#5E2E29', pelo: '#3B2A20', grasa: '#F7DC8C', sombra: '#6E2E2A' },
    ancho: 34,
    prof: 34,
    semilla: 9,
    poros: [
      { x: 0, z: 0, r: 0.5, pelo: false },
      { x: -1.5, z: 0.2, r: 0.42, pelo: true },
      { x: 1.5, z: -0.7, r: 0.45, pelo: true },
      { x: -0.5, z: -1.8, r: 0.4, pelo: true },
      { x: 0.9, z: -2.6, r: 0.38, pelo: false },
      { x: -2.3, z: -1.7, r: 0.44, pelo: true },
      { x: 2.6, z: 0.9, r: 0.4, pelo: true },
    ],
    extra: 90,
    libres: [{ x: 0.6, z: 1.1, r: 1.5 }],
  });
  micro.add(pielMicro.grupo);
  const colaMicro = nuevo(micro, 1, 3);
  colaMicro.grupo.rotation.x = Math.PI / 2;
  ponerContorno(micro, contorno);
  const rt = new THREE.WebGLRenderTarget(ancho, alto, { samples: 4 });
  const camMicro = new THREE.PerspectiveCamera(46, ancho / alto, 0.02, 120);
  const velo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: rt.texture, transparent: true, depthTest: false, depthWrite: false }));
  velo.renderOrder = 9998;
  velo.frustumCulled = false;
  scene.add(velo);
  const destello = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: PAPEL, transparent: true, depthTest: false, depthWrite: false }));
  destello.renderOrder = 9999;
  destello.frustumCulled = false;
  scene.add(destello);
  const enFrente = (m: THREE.Mesh, dist: number, op: number) => {
    m.visible = op > 0.001;
    if (!m.visible) return;
    const h = 2 * dist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    m.position.copy(cam.position).add(new THREE.Vector3(0, 0, -dist).applyQuaternion(cam.quaternion));
    m.quaternion.copy(cam.quaternion);
    m.scale.set(h * cam.aspect * 1.02, h * 1.02, 1);
    (m.material as THREE.MeshBasicMaterial).opacity = op;
  };

  const colorDia = new THREE.Color('#4A3A42');
  const colorNoche = new THREE.Color('#161523');
  const tmp = new THREE.Color();

  // ------------------------------------------------------------ ácaros: qué hace cada uno en cada segundo
  const vivo = (a: Acaro, t: number, desde: number, hasta: number) => {
    a.grupo.visible = t >= desde && t < hasta;
    return a.grupo.visible;
  };
  const caminar = (a: Acaro, t: number, ruta: V3[], t0: number, t1: number, paso = 1) => {
    const u = r01(t, t0, t1);
    const f = u * (ruta.length - 1);
    const i = Math.min(ruta.length - 2, Math.floor(f));
    const p = lerpV(ruta[i], ruta[i + 1], f - i);
    a.grupo.position.set(...p);
    a.grupo.rotation.set(0, Math.atan2(ruta[i + 1][0] - ruta[i][0], ruta[i + 1][2] - ruta[i][2]), 0);
    a.animar(t, { paso: u > 0 && u < 1 ? paso : 0 });
  };

  const actualizarAcaros = (t: number) => {
    // A: la cola sale del poro y se hunde
    if (vivo(colaA, t, CORTE.A2 - 0.2, CORTE.B)) {
      const sale = ventana(t, 18.4, 19.2, 20.0, 20.45);
      colaA.grupo.position.set(SITIO.poroA[0], -1.05 + 0.93 * sale, SITIO.poroA[2]);
      colaA.animar(t, { meneo: 1.6 });
    }
    // B: fila sobre la cabeza del alfiler
    enEnAlfiler(t);
    // C: de perfil
    if (vivo(perfilC, t, CORTE.C, CORTE.D)) perfilC.animar(t, { paso: 1, meneo: 0.5 });
    // D: los del poro partido comen
    corte.acaros.forEach((a, i) => a.animar(t + i * 0.4, { paso: 0.5, meneo: 0.7 }));
    const baja = r01(t, 33.4, 35.4);
    const come = r01(t, 35.4, 36.6);
    corte.gota.position.set(lerp(-0.7, -0.28, suave(baja)), lerp(2.0, 1.3, suave(baja)), 0.1);
    corte.gota.scale.set(0.12 * (1 - come * 0.9), 0.14 * (1 - come * 0.9) * (1 + 0.3 * Math.sin(baja * 3)), 0.1);
    corte.gota.visible = come < 0.98;
    // E: salen de noche y caminan
    const rutas: V3[][] = [
      [[0.5, -1.2, 1.1], [0.5, 0, 1.1], [0.9, 0, 1.6], [1.15, 0, 1.95]],
      [[2.2, -1.2, 1.5], [2.2, 0, 1.5], [1.8, 0, 1.8], [1.45, 0, 1.95]],
      [[0.3, -1.2, 2.9], [0.3, 0, 2.9], [0.6, 0, 3.5], [0.95, 0, 3.85]],
      [[1.7, -1.2, 3.0], [1.7, 0, 3.0], [2.4, 0, 2.6], [2.9, 0, 1.8]],
      [[-0.2, -1.2, 2.0], [-0.2, 0, 2.0], [0.15, 0, 1.0], [0.6, 0, 0.1]],
    ];
    noche.forEach((a, i) => {
      if (!vivo(a, t, CORTE.E, CORTE.F)) return;
      const t0 = T.noche - 0.6 + i * 0.35;
      const lento = t < T.n10 + 1.4 ? 1 : 2.2;
      const ruta = rutas[i];
      const sale = r01(t, t0, t0 + 1.1);
      if (sale < 1) {
        a.grupo.position.set(ruta[0][0], lerp(-1.2, 0, suave(sale)), ruta[0][2]);
        a.grupo.rotation.set(sale < 1 ? -Math.PI / 2 * (1 - suave(sale)) : 0, 0, 0);
        a.animar(t, { paso: 0.4 });
        return;
      }
      const resto = ruta.slice(1);
      const tEnd = i < 2 ? T.pareja : CORTE.F;
      const tl = t0 + 1.1 + (t - t0 - 1.1) * (t > T.n10 + 1.4 ? lento : 1);
      caminar(a, Math.min(tl, tEnd + 5), resto, t0 + 1.1, i < 2 ? T.pareja : t0 + 1.1 + 14, 1);
      if (i < 2) a.grupo.visible = t < T.pareja + 0.25;
    });
    nubecita.visible = t >= T.pareja && t < CORTE.F;
    const s = sube(t, T.pareja, T.pareja + 0.25) * (1 + 0.15 * Math.sin(Math.max(0, t - T.pareja) * 9) * Math.exp(-Math.max(0, t - T.pareja) * 3));
    nubecita.scale.setScalar(Math.max(0.001, 0.55 * s));
    // F: reloj de arena y globo
    const gira = sube(t, T.n11 + 0.3, T.n11 + 0.8);
    gis.reloj.rotation.z = Math.PI * gira;
    arena.forEach((m, i) => {
      const k = r01(t, T.n11 + 0.8 + i * 0.09, T.n11 + 1.4 + i * 0.09);
      m.visible = t > T.n11 + 0.8 && t < T.n12 - 0.2;
      // en coordenadas del reloj volteado: cae de arriba (y<0 antes de voltear) hacia abajo
      m.position.set(Math.sin(i * 2.1) * 0.04 * (1 - k), -(0.4 - k * 0.85 + (k >= 1 ? -(i % 4) * 0.035 : 0)), 0.02);
    });
    if (vivo(globo, t, CORTE.F, CORTE.G)) {
      const infla = sube(t, T.n12 + 0.4, T.n12 + 2.2) * (1 - sube(t, T.n13 - 0.1, T.n13 + 0.8));
      const tiembla = t > T.n13 - 0.1 && t < T.n13 + 0.8 ? Math.sin(t * 60) * 0.08 : 0;
      globo.animar(t, { inflado: infla, meneo: 0.3, paso: t < T.n12 ? 1 : 0 });
      globo.grupo.position.set(SITIO.acaroF[0] + (t < T.n12 ? (t - CORTE.F) * 0.04 : 0.1), 0, SITIO.acaroF[2]);
      globo.grupo.rotation.set(0, Math.PI / 2 + tiembla, tiembla * 0.5);
    }
    // H: el chiquito pasa del brazo a la cobija
    if (vivo(chiquito, t, T.n15 + 1.4, CORTE.I)) {
      const u = r01(t, T.abraza - 0.6, T.abraza + 0.9);
      const p = rutaAbrazo(u);
      const q = rutaAbrazo(Math.min(1, u + 0.02));
      chiquito.grupo.position.set(p[0] - tr(0, 0, 0)[0], p[1], p[2]);
      chiquito.grupo.rotation.set(0, 0, 0);
      chiquito.grupo.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.PI / 2;
      chiquito.grupo.rotation.x = -Math.PI / 2;
      chiquito.animar(t, { paso: u > 0 && u < 1 ? 1 : 0 });
    }
    // I: abrazados a las pestañas
    enPestanas.forEach((a, i) => a.animar(t + i, { paso: 0.3, meneo: 0.6 }));
    // J: vuelven a sus poros; uno saluda
    if (vivo(saludador, t, CORTE.J, REGRESO.flash)) {
      const sal = ventana(t, 80.2, 80.6, 81.9, 82.3);
      saludador.animar(t, { saludo: sal, meneo: 0.4 });
    }
    vuelven.forEach((a, i) => {
      if (!vivo(a, t, CORTE.J, REGRESO.flash)) return;
      const ruta: V3[] = i
        ? [[-1.6, 0, -1.2], [-1.0, 0, -1.6], [-0.45, 0, -1.9]]
        : [[2.6, 0, -1.0], [2.5, 0, 0.3], [2.2, 0, 1.5]];
      const t1 = 81.9 + i * 0.4;
      if (t < t1) caminar(a, t, ruta, CORTE.J, t1, 1);
      else {
        const p = ruta[ruta.length - 1];
        const h = r01(t, t1, t1 + 0.9);
        a.grupo.position.set(p[0], -1.25 * suave(h), p[2]);
        a.grupo.rotation.x = (Math.PI / 2) * suave(Math.min(1, h * 1.5));
        a.animar(t, { meneo: 1 });
      }
    });
  };
  const enEnAlfiler = (t: number) => {
    const c = new THREE.Vector3(SITIO.alfiler[0], 1.45, SITIO.alfiler[2]);
    enAlfiler.forEach((a, i) => {
      if (!vivo(a, t, CORTE.B, CORTE.C)) return;
      // caminan en fila por un arco sobre la cabeza del alfiler (plano x constante) y se quedan
      const llega = r01(t, CORTE.B + 0.2 + i * 0.25, T.decimas + 0.6 + i * 0.25);
      const ang = lerp(-1.6, -1.05 + i * 0.7, suave(llega));
      const n = new THREE.Vector3(Math.sin(ang), Math.cos(ang), 0);
      const pos = c.clone().add(n.clone().multiplyScalar(1.6));
      a.grupo.position.copy(pos);
      const tan = new THREE.Vector3(Math.cos(ang), -Math.sin(ang), 0);
      const m = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(n, tan), n, tan);
      a.grupo.quaternion.setFromRotationMatrix(m);
      a.animar(t, { paso: llega < 1 ? 1 : 0.15, meneo: 0.5 });
    });
  };

  const tiloP = new THREE.Vector3();

  return {
    actualizar: (cuadro: number) => {
      const t = cuadro / FPS;
      const tm = tiempoMundo(t, CONGELADO);
      estudio.u.uCongelado.value = nivelCongelado(t, CONGELADO);
      const r = raizEn(t);
      const enTerreno = r.mundo === 'terreno';
      esc.grupo.visible = !enTerreno;
      terreno.visible = enTerreno;
      gis.piz.raiz.visible = enTerreno;
      micro.visible = t < 2.4;

      // Tilo
      raiz.position.set(...r.p);
      raiz.scale.setScalar(r.s);
      raiz.rotation.x = r.inclina;
      raiz.rotation.z = r.meneo ?? 0;
      tilo.aplicar(evaluarTilo(TILO, t));
      raiz.updateMatrixWorld(true);

      // escenario: telón, cenital, borla, estrella, nube de polvo
      const abre = sube(t, H.telon, H.telon + 1.0);
      const luz = t >= H.reflector ? Math.min(1, (t - H.reflector) / 0.12) : 0;
      esc.actualizar(tm, abre, luz);
      if (t < 10.05) esc.borla.position.set(POLVERA[0], POLVERA[1] + 0.012, POLVERA[2]);
      else if (t < 10.65) {
        const m = manoEn(1);
        const u = r01(t, 10.05, 10.25);
        esc.borla.position.set(lerp(POLVERA[0], m.x, u), lerp(POLVERA[1] + 0.012, m.y, u), lerp(POLVERA[2], m.z, u));
      } else {
        const u = r01(tm, 10.65, 10.8);
        esc.borla.position.set(lerp(manoSuelta.x, POLVERA[0], u), lerp(manoSuelta.y, POLVERA[1] + 0.03, u), lerp(manoSuelta.z, POLVERA[2], u));
      }
      // estrella: en la mesa; en la mano izquierda un rato (8.5–9.3) y en el remate
      const enMano = t > 87.4;
      if (enMano) {
        const m = manoEn(0);
        tilo.grupo.getWorldPosition(tiloP);
        const lado = new THREE.Vector3(m.x - tiloP.x, 0, m.z - tiloP.z).normalize();
        const dir = new THREE.Vector3(0, 1, 0).addScaledVector(lado, 0.9).normalize();
        esc.estrella.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        esc.estrella.position.copy(m).addScaledVector(dir, -0.12);
        esc.estrella.scale.setScalar(1);
      } else {
        esc.estrella.position.set(0.8, 0.55, 0.47);
        esc.estrella.quaternion.setFromEuler(new THREE.Euler(0.1, -0.3, 0.32));
      }
      granos.forEach((g) => {
        const u = suave(r01(tm, H.puf + g.retraso, H.congela));
        g.m.visible = tm >= H.puf;
        const p = lerpV(origenPolvo, g.p, u);
        const cae = Math.max(0, tm - H.congela - 0.05);
        p[1] = Math.max(g.r, p[1] - 0.9 * cae * cae);
        g.m.position.set(...p);
        g.m.scale.setScalar(g.r * (0.35 + 0.65 * u));
      });

      // terreno: noche, ácaros, granos del regreso
      const n = ventana(t, T.noche - 1.6, T.noche - 0.4, CORTE.F - 0.2, CORTE.F);
      estudio.u.uNoche.value = enTerreno ? 0.45 * n : 0;
      if (enTerreno) {
        tmp.copy(colorDia).lerp(colorNoche, n);
        scene.background = tmp;
      } else scene.background = fondo;
      if (enTerreno) actualizarAcaros(t);
      const aparecen = sube(t, 82.5, 83.1);
      granoT.visible = aparecen > 0;
      granoT.scale.setScalar(Math.max(0.001, 0.45 * aparecen));
      granosT.forEach((g, i) => (g.visible = aparecen > 0 || (t > ENTRADA.flash && t < ENTRADA.aterriza + 0.6 + i * 0.05)));
      corte.grupo.visible = t > CORTE.D - 1 && t < CORTE.E + 0.5;

      // micro: la cola sale del poro y se hunde
      colaMicro.grupo.position.set(0, -1.05 + 1.0 * ventana(t, 0.0, 0.5, 1.1, 1.7), 0);
      colaMicro.animar(t, { meneo: 1.8 });

      gis.piz.actualizar(t);

      // cámara: claves, mezcladas con la que sigue a Tilo en los brincos
      const toma = tomaEn(CAMARA, t);
      const w = pesoBrinco(t);
      if (w > 0) {
        const b = camaraBrinco(r.p, r.s);
        aplicarToma(cam, { ...toma, pos: lerpV(toma.pos as V3, b.pos, w), mira: lerpV(toma.mira as V3, b.mira, w) }, ancho / alto);
      } else aplicarToma(cam, toma, ancho / alto);
      cam.near = w > 0 ? Math.max(0.0015, 0.04 * r.s) : t < 3.0 ? 0.01 : 0.05;
      cam.far = 140;
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld(true);

      // toma micro a textura y su fundido sobre la cara de Tilo
      const opMicro = t < 1.55 ? 1 : 0;
      if (opMicro > 0.001) {
        const u = suave(r01(t, 0, 1.9));
        camMicro.position.set(MX[0] + lerp(0.5, 1.2, u), lerp(0.42, 7.5, u * u), lerp(0.95, 2.6, u));
        camMicro.lookAt(MX[0] + lerp(0.0, 0.3, u), lerp(0.38, 0.0, u), lerp(0, 0.4, u));
        camMicro.updateMatrixWorld(true);
        velo.visible = false;
        destello.visible = false;
        const antes = gl.getRenderTarget();
        gl.setRenderTarget(rt);
        gl.clear();
        gl.render(scene, camMicro);
        gl.setRenderTarget(antes);
      }
      enFrente(velo, cam.near * 1.6, opMicro);
      // destello de papel al cruzar un grano
      const d =
        ventana(t, 1.38, 1.53, 1.57, 1.8) +
        ventana(t, ENTRADA.flash - 0.18, ENTRADA.flash - 0.01, ENTRADA.flash + 0.02, ENTRADA.flash + 0.3) +
        ventana(t, REGRESO.flash - 0.18, REGRESO.flash - 0.01, REGRESO.flash + 0.02, REGRESO.flash + 0.3);
      (destello.material as THREE.MeshBasicMaterial).color.set(t < 3 ? '#E2A182' : PAPEL);
      enFrente(destello, cam.near * 1.4, Math.min(1, d));
    },
    desechar: () => {
      rt.dispose();
      scene.clear();
    },
  };
};
