// Escena de `hielo`: la mesa de picnic, el vaso con su hielo terco, el mantel que se vuelve pizarrón y baja al pasto,
// el libro desplegable de la explicación y el remate del vaso al borde. Todo es función del cuadro.
import * as THREE from 'three';
import type { Contexto, Montaje } from '../../_base/motor/Lienzo';
import { crearEstudio, toon, materialContorno, ponerContorno } from '../../_base/motor/toon';
import { cajaRedonda, elipsoide, malla } from '../../_base/motor/formas';
import { azar, clamp, facil, mezcla, rampa, resorte, type V3 } from '../../_base/motor/curvas';
import { aplicarToma, tomaEn } from '../../_base/motor/camara';
import { nivelCongelado, tiempoMundo } from '../../_base/motor/congelado';
import { lineaMedida } from '../../_base/motor/gis';
import { crearTilo, enCabeza } from '../../_base/tilo/Tilo';
import { evaluarTilo } from '../../_base/tilo/actuacion';
import { anclas } from '../../_base/anclas';
import { AMARILLO, crearPizarron } from '../../_base/pizarron';
import { FPS } from '../../_base/Video';
import { AGUA0, COLOR, HIELO, HIELO_GRANDE, MANTEL_MESA, MANTEL_PASTO, MESA, VASO, crearHielera, crearJarra, crearParque, crearSandia, crearVaso } from './parque';
import { CAMARA, EMPUJONES, SUELTA_HIELO, DEJA_SERVILLETA, TILO } from './actuacion';
import { CONGELADO, DESCONGELA, MANTEL, REMATE, T } from './tiempos';
import {
  GIS_AZUL,
  MOL,
  Z0,
  aristasCaja,
  circ,
  copo,
  crearCaja,
  crearCartel,
  crearHoja,
  crearMolecula,
  linea,
  p2,
  pez,
  posteBalanza,
  punteada,
  rect,
  rectPunteado,
  vasoGis,
} from './pizarron';

const AGUA_GIS = '#4f9fd6';
const HIELO_GIS = '#e2f4ff';
const LAGO = '#3a7fb8';

/** malla plana de relleno (agua o hielo de gis) que aparece y se va */
const relleno = (padre: THREE.Object3D, x0: number, y0: number, x1: number, y1: number, color: string, z: number, op = 0.9) => {
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z);
  padre.add(m);
  const poner = (k: number) => {
    mat.opacity = op * clamp(k);
    m.visible = k > 0.01;
  };
  return { m, mat, poner };
};
/** 0→1 al aparecer y 1→0 al irse */
const vida = (t: number, a: number, b: number, c: number, d: number) => rampa(t, a, b) * (1 - rampa(t, c, d));

export const montarHielo = ({ scene, cam, ancho, alto }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  const parque = crearParque(estudio, scene);
  const tilo = crearTilo(estudio);
  scene.add(tilo.grupo);
  const an = anclas(tilo);
  const piz = crearPizarron(scene, { ancho: 0.016 });
  const upd: Array<(t: number, tm: number) => void> = [];

  const ponerTilo = (t: number) => {
    tilo.aplicar(evaluarTilo(TILO, t));
    tilo.grupo.updateMatrixWorld(true);
  };
  const manoA = (i: number, t: number) => {
    ponerTilo(t);
    return an.manoEn(i).clone();
  };

  // ---------------------------------------------------------------- objetos de la mesa
  const BY = MANTEL_MESA.y; // fondo del vaso (sobre el mantel)
  const hAbajo = manoA(1, EMPUJONES[0][0] + 0.45);
  const VX = clamp(hAbajo.x, -0.74, -0.6);
  const VZ = clamp(hAbajo.z, 0.02, 0.18);
  const vaso = crearVaso(estudio);
  vaso.grupo.position.set(VX, BY, VZ);
  scene.add(vaso.grupo);
  const superficie = (nivel: number) => BY + VASO.fondo + nivel;

  const cont = materialContorno(estudio, 2.5);
  const matHielo = toon(estudio, COLOR.hielo, { brillo: 0.7, umbrales: [0.1, -0.5] });
  const hielo = cajaRedonda(matHielo, [HIELO, HIELO, HIELO], 0.009, [0, 0, 0]);
  ponerContorno(hielo, cont);
  hielo.renderOrder = 1;
  scene.add(hielo);
  const hielo2 = cajaRedonda(matHielo, [HIELO, HIELO, HIELO], 0.009, [0, 0, 0]);
  ponerContorno(hielo2, cont);
  scene.add(hielo2);
  const grande = cajaRedonda(matHielo, HIELO_GRANDE, 0.012, [0, 0, 0]);
  ponerContorno(grande, cont);
  scene.add(grande);
  // gota que salpica
  const matGota = toon(estudio, '#8fd6ff', { brillo: 0.6 });
  const gota = elipsoide(matGota, [0.008, 0.011, 0.008], [0, 0, 0]);
  scene.add(gota);

  const hielera = crearHielera(estudio);
  // en el pasto, a la izquierda de Tilo y con la bisagra lejos de él (la tapa no le tapa la cara)
  hielera.grupo.position.set(-1.5, 0.005, 0.45);
  hielera.grupo.rotation.y = Math.PI;
  scene.add(hielera.grupo);
  const JARRA: V3 = [-0.6, BY, -0.25];
  const jarra = crearJarra(estudio);
  jarra.grupo.scale.setScalar(0.85);
  scene.add(jarra.grupo);
  const sandia = crearSandia(estudio);
  sandia.grupo.position.set(-0.33, BY, -0.15);
  scene.add(sandia.grupo);
  const servilleta = malla(new THREE.PlaneGeometry(0.1, 0.1), toon(estudio, '#ffffff', { lados: THREE.DoubleSide }), [0, 0, 0]);
  scene.add(servilleta);

  // gotas de sudor (en la cabeza de Tilo, sin cambiarlo)
  const sudor = [enCabeza(0.2, 0.09, 0.006), enCabeza(-0.2, 0.03, 0.006)].map(({ p }) => {
    const g = elipsoide(toon(estudio, '#86d4ff', { mundo: false, brillo: 0.7 }), [0.013, 0.019, 0.011], [p.x, p.y, p.z], tilo.craneo);
    ponerContorno(g, materialContorno(estudio, 2, false));
    return { g, y0: p.y };
  });

  // posiciones que salen de las manos de Tilo
  const hSuelta = manoA(1, SUELTA_HIELO);
  const yF0 = superficie(AGUA0) - HIELO * 0.4;
  const yMin = BY + VASO.fondo + HIELO / 2 + 0.002;
  const enVasoY = (h: THREE.Vector3) => clamp(h.y - 0.035 - HIELO / 2, yMin, yF0);
  const ySuelta = EMPUJONES.map(([, r]) => enVasoY(manoA(1, r - 0.02)));
  const sv1 = manoA(0, DEJA_SERVILLETA);
  const sv2 = manoA(0, REMATE.normal);
  const descanso = (h: THREE.Vector3): V3 => [clamp(h.x, -0.76, -0.66), BY + 0.003, clamp(h.z, -0.1, -0.08)];
  const reposo1 = descanso(sv1);
  const reposo2 = descanso(sv2);
  const hToca = manoA(1, MANTEL.voltea);
  const hGrande = manoA(1, REMATE.suelta);
  const manoJarra = () => an.manoEn(0);
  const h2 = manoA(1, REMATE.plop);

  // ---------------------------------------------------------------- el hielo terco del vaso
  const hieloY = (t: number, tm: number, manoY: number) => {
    const yF = yF0;
    // empujones (antes del congelado; ahí tm = t)
    for (let k = 0; k < EMPUJONES.length; k++) {
      const [a, r] = EMPUJONES[k];
      if (tm >= a - 0.15 && tm < r) return Math.min(yF + 0.004 * Math.sin(tm * 9), clamp(manoY - 0.035 - HIELO / 2, yMin, yF));
      const sig = k + 1 < EMPUJONES.length ? EMPUJONES[k + 1][0] - 0.15 : Infinity;
      if (tm >= r && tm < sig) {
        const u = tm - r;
        return yF + (ySuelta[k] - yF) * Math.exp(-3 * u) * Math.cos(4.2 * u);
      }
    }
    // caída al vaso y vaivén
    const u = tm - SUELTA_HIELO;
    const caida = hSuelta.y - 0.04 - 4.9 * u * u;
    const tImp = Math.sqrt(Math.max(0, (hSuelta.y - 0.04 - (superficie(AGUA0) - 0.01)) / 4.9));
    if (u < tImp) return caida;
    const w = u - tImp;
    return yF - 0.03 * Math.exp(-2.6 * w) * Math.cos(5.5 * w);
  };
  /** gota que salpica al salir el hielo (k = empujón) */
  const gotaEn = (tm: number): { p: V3; vis: boolean } => {
    for (let k = 0; k < EMPUJONES.length; k++) {
      const u = tm - (EMPUJONES[k][1] + 0.06);
      if (u >= 0 && u < 0.5) {
        const y = superficie(AGUA0) + 0.9 * u - 4.9 * u * u;
        if (y < superficie(AGUA0)) return { p: [0, 0, 0], vis: false };
        return { p: [VX - 0.18 * u, y, VZ + 0.05 * u], vis: true };
      }
    }
    return { p: [0, 0, 0], vis: false };
  };

  // ---------------------------------------------------------------- el mantel: fichas, rollo y tapete en el pasto
  const mantel = parque.mantel;
  const origen = mantel.cuadros.reduce((m, c) => (Math.hypot(c.x - hToca.x, c.z - hToca.z) < Math.hypot(m.x - hToca.x, m.z - hToca.z) ? c : m));
  const distMax = Math.max(...mantel.cuadros.map((c) => Math.hypot(c.x - origen.x, c.z - origen.z)));
  const llegaOla = (x: number, z: number) => MANTEL.voltea + (Math.hypot(x - origen.x, z - origen.z) / distMax) * MANTEL.ola;
  const matPiz = mantel.matPiz;
  const geoPlano = new THREE.PlaneGeometry(1, 1);
  geoPlano.rotateX(-Math.PI / 2);
  const sabana = new THREE.Mesh(geoPlano, matPiz);
  scene.add(sabana);
  const geoRollo = new THREE.CylinderGeometry(1, 1, 1, 24);
  geoRollo.rotateZ(Math.PI / 2);
  const rollo = new THREE.Mesh(geoRollo, toon(estudio, '#34453f', { mundo: false }));
  ponerContorno(rollo, materialContorno(estudio, 2.5, false));
  scene.add(rollo);
  const geoTapete = new THREE.PlaneGeometry(1, 1);
  geoTapete.rotateX(-Math.PI / 2);
  geoTapete.translate(0, 0, 0.5);
  const tapete = new THREE.Mesh(geoTapete, matPiz);
  scene.add(tapete);
  const PX = (MANTEL_PASTO.x0 + MANTEL_PASTO.x1) / 2;
  const PW = MANTEL_PASTO.x1 - MANTEL_PASTO.x0;
  const PL = MANTEL_PASTO.z1 - MANTEL_PASTO.z0;
  const MW = MANTEL_MESA.x1 - MANTEL_MESA.x0;
  piz.pieza([rect(MANTEL_PASTO.x0 + 0.07, MANTEL_PASTO.z0 + 0.07, MANTEL_PASTO.x1 - 0.07, MANTEL_PASTO.z1 - 0.07, 0).map(([x, y]) => [x, 0.012, y] as V3)], [MANTEL.listo, MANTEL.listo + 0.6], [MANTEL.regresa - 0.4, MANTEL.regresa], { ancho: 0.02 });

  /** u de cada tramo del viaje del mantel (ida y regreso) */
  const viaje = (t: number) => {
    const R = MANTEL.regresa;
    if (t >= R) {
      // regreso: tapete se enrolla (0.6), rollo sube (0.4), se desenrolla en la mesa (0.4), fichas (0.4)
      const c = 1 - facil(rampa(t, R, R + 0.6));
      const b = 1 - facil(rampa(t, R + 0.6, R + 1.0));
      const a = 1 - facil(rampa(t, R + 1.0, R + 1.4));
      return { a, b, c, fichas: t >= R + 1.4, vuelta: rampa(t, R + 1.4, R + 1.8) };
    }
    return {
      a: facil(rampa(t, MANTEL.enrolla, MANTEL.cae), 'entra'),
      b: facil(rampa(t, MANTEL.cae, MANTEL.desenrolla)),
      c: facil(rampa(t, MANTEL.desenrolla, MANTEL.listo), 'sale'),
      fichas: t < MANTEL.enrolla,
      vuelta: 0,
    };
  };
  const mantelEn = (t: number) => {
    const v = viaje(t);
    const enMesa = t < MANTEL.enrolla || v.fichas;
    for (const c of mantel.cuadros) {
      let ang = 0;
      if (t >= MANTEL.regresa) ang = Math.PI * (1 - facil(rampa(t, MANTEL.regresa + 1.4 + (Math.abs(c.x) / 0.82) * 0.25, MANTEL.regresa + 1.55 + (Math.abs(c.x) / 0.82) * 0.25)));
      else {
        const t0 = llegaOla(c.x, c.z);
        ang = Math.PI * facil(rampa(t, t0, t0 + 0.22), 'sale');
      }
      c.g.rotation.x = ang;
      c.g.visible = enMesa;
    }
    for (const f of mantel.faldas) {
      const oscura = t >= MANTEL.regresa ? v.vuelta < 0.5 : t > llegaOla(f.x, f.z) + 0.1;
      f.m.material = oscura ? (f.m.userData.piz as THREE.Material) : (f.m.userData.normal as THREE.Material);
      f.m.visible = enMesa;
    }
    // sábana sobre la mesa que se enrolla hacia +z
    const z0 = mezcla(MANTEL_MESA.z0, MANTEL_MESA.z1, v.a);
    const enRolloMesa = !enMesa && v.a < 1 && v.b <= 0;
    sabana.visible = !enMesa && v.a < 0.999 && v.b <= 0.001;
    sabana.position.set(0, MANTEL_MESA.y + 0.001, (z0 + MANTEL_MESA.z1) / 2);
    sabana.scale.set(MW, 1, Math.max(0.001, MANTEL_MESA.z1 - z0));
    // rollo
    const rMesa = 0.012 + 0.05 * v.a;
    const rPasto = 0.012 + 0.05 * (1 - v.c);
    let rollPos: V3 = [0, 0, 0];
    let rollR = rMesa;
    let rollL = MW;
    if (enRolloMesa) rollPos = [0, MANTEL_MESA.y + rMesa, z0];
    else if (v.b > 0 && v.c <= 0) {
      const u = v.b;
      rollPos = [mezcla(0, PX, u), mezcla(MANTEL_MESA.y + rMesa, rPasto, u) + Math.sin(u * Math.PI) * 0.18, mezcla(MANTEL_MESA.z1, MANTEL_PASTO.z0, u)];
      rollL = mezcla(MW, PW, u);
      rollR = mezcla(rMesa, 0.062, u);
    } else if (v.c > 0) {
      rollPos = [PX, rPasto, MANTEL_PASTO.z0 + PL * v.c];
      rollL = PW;
      rollR = rPasto;
    }
    rollo.visible = !enMesa && !(v.c >= 0.999) && (enRolloMesa || v.b > 0);
    rollo.position.set(...rollPos);
    rollo.scale.set(rollL, rollR, rollR);
    tapete.visible = v.c > 0.001;
    tapete.position.set(PX, MANTEL_PASTO.y, MANTEL_PASTO.z0);
    tapete.scale.set(PW, 1, Math.max(0.001, PL * v.c));
    return enMesa;
  };

  // ---------------------------------------------------------------- hojas del libro desplegable
  const raizGis = new THREE.Group();
  scene.add(raizGis);
  const YP = MANTEL_PASTO.y + 0.003;
  const dib = (a: number) => [a, a + 0.7] as [number, number];

  // N4: hielo turbio y transparente flotan igual
  const L4 = Math.max(T.n4, MANTEL.listo) + 0.05;
  const P4 = crearHoja(raizGis, [-1.75, YP, 0.95], 1.0, 0.95, [L4, L4 + 0.5], [T.n5 - 0.1, T.n5 + 0.4], 0.3);
  {
    const c = P4.cara;
    const fin: [number, number] = [T.n5 - 0.45, T.n5 - 0.15];
    piz.pieza(vasoGis(0, 0.1, 0.72, 0.62), dib(L4 + 0.5), fin, { padre: c, ancho: 0.018 });
    piz.pieza([linea([-0.35, 0.56], [0.35, 0.56])], dib(L4 + 0.8), fin, { padre: c, ancho: 0.012, color: GIS_AZUL });
    const agua = relleno(c, -0.34, 0.12, 0.34, 0.56, AGUA_GIS, 0.004, 0.85);
    const hielos = [-0.17, 0.17].map((x, i) => {
      const g = new THREE.Group();
      g.position.set(x, 0.5, 0);
      c.add(g);
      const f = relleno(g, -0.075, -0.075, 0.075, 0.075, HIELO_GIS, 0.008, i === 0 ? 0.95 : 0.45);
      const nube = i === 0 ? new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })) : null;
      if (nube) {
        nube.position.z = 0.009;
        g.add(nube);
      }
      piz.pieza([rect(-0.075, -0.075, 0.075, 0.075)], dib(L4 + 0.9 + i * 0.3), fin, { padre: g, ancho: 0.014 });
      if (i === 0) {
        const burb: V3[][] = [
          [-0.03, 0.02],
          [0.02, 0.035],
          [0.0, -0.02],
          [-0.035, -0.03],
          [0.035, -0.015],
        ].map(([bx, by]) => circ(bx, by, 0.012));
        piz.pieza(burb, [T.burbujitas - 0.2, T.burbujitas + 0.3], fin, { padre: g, ancho: 0.008 });
        piz.pieza([linea([-0.1, -0.1], [0.1, 0.1], 0.02), linea([-0.1, 0.1], [0.1, -0.1], 0.02)], [17.5, 17.9], fin, { padre: g, ancho: 0.02, color: AMARILLO });
      } else {
        piz.pieza([linea([-0.04, 0.05], [0.02, 0.05]), linea([-0.05, 0.03], [-0.05, -0.02])], [T.transparente, T.transparente + 0.4], fin, { padre: g, ancho: 0.01 });
      }
      return { g, f, nube };
    });
    upd.push((t) => {
      P4.actualizar(t);
      const k = vida(t, L4 + 0.6, L4 + 1.1, T.n5 - 0.4, T.n5 - 0.1);
      agua.poner(k);
      hielos.forEach((h, i) => {
        h.f.poner(vida(t, L4 + 0.9 + i * 0.3, L4 + 1.3 + i * 0.3, T.n5 - 0.4, T.n5 - 0.1));
        if (h.nube) (h.nube.material as THREE.MeshBasicMaterial).opacity = 0.8 * vida(t, T.burbujitas - 0.2, T.burbujitas + 0.2, T.n5 - 0.4, T.n5 - 0.1);
        h.g.position.y = 0.5 + 0.008 * Math.sin(t * 2.2);
      });
    });
  }

  // N5: balanza con un litro de agua y uno de hielo
  const P5base: V3 = [0.1, YP, 0.95];
  const P5 = crearHoja(raizGis, P5base, 1.32, 1.2, [T.n5 + 0.2, T.n5 + 0.7], [T.n6 + 2.3, T.n6 + 2.8], 0);
  const ALTO_POSTE = 0.62;
  const BRAZO = 0.4;
  const angBalanza = (t: number) => {
    let a = -0.14 * facil(rampa(t, T.kilo - 0.3, T.kilo + 0.4));
    const em = rampa(t, T.kilo + 1.6, T.kilo + 2.1);
    const suelta = t > T.gramos - 0.5 ? resorte(clamp((t - (T.gramos - 0.5)) / 0.9)) : 0;
    if (t < T.gramos - 0.5) a = mezcla(a, 0.1, facil(em));
    else a = mezcla(0.1, -0.14, suelta);
    return a;
  };
  const platoCaja = (lado: number) => {
    // origen en el gancho del brazo; caja de 0.2 sobre el plato
    const out: V3[][] = [
      linea([0, 0], [-0.13, -0.24]),
      linea([0, 0], [0.13, -0.24]),
      [p2(-0.16, -0.24), p2(-0.12, -0.27), p2(0.12, -0.27), p2(0.16, -0.24)],
      rect(-lado / 2, -0.24, lado / 2, -0.24 + lado),
    ];
    return out;
  };
  const brazo = new THREE.Group();
  brazo.position.set(0, ALTO_POSTE, 0);
  P5.cara.add(brazo);
  const platos = [-1, 1].map((s) => {
    const g = new THREE.Group();
    P5.cara.add(g);
    return { g, s };
  });
  {
    const c = P5.cara;
    const t0 = T.n5 + 0.75;
    const fin: [number, number] = [T.n6 + 1.8, T.n6 + 2.2];
    piz.pieza(posteBalanza(ALTO_POSTE), dib(t0), fin, { padre: c, ancho: 0.02 });
    piz.pieza([linea([-BRAZO, 0], [BRAZO, 0])], dib(t0 + 0.3), fin, { padre: brazo, ancho: 0.02 });
    platos.forEach(({ g }, i) => piz.pieza(platoCaja(0.18), dib(t0 + 0.5 + i * 0.2), fin, { padre: g, ancho: 0.014 }));
    piz.sello('1 kg', [0.33, 1.06, Z0], 0.17, [T.kilo, T.kilo + 0.6], fin, { padre: c });
    piz.sello('1 litro de agua', [0.33, 0.88, Z0], 0.068, [T.kilo + 0.3, T.kilo + 0.9], fin, { padre: c });
    piz.sello('920 g', [-0.33, 1.06, Z0], 0.17, [T.gramos, T.gramos + 0.6], fin, { padre: c });
    piz.sello('1 litro de hielo', [-0.33, 0.88, Z0], 0.068, [T.gramos + 0.3, T.gramos + 0.9], fin, { padre: c });
  }
  const rellenoAgua5 = relleno(platos[1].g, -0.09, -0.24, 0.09, -0.06, AGUA_GIS, 0.004);
  const rellenoHielo5 = relleno(platos[0].g, -0.09, -0.24, 0.09, -0.06, HIELO_GIS, 0.004);
  upd.push((t) => {
    P5.actualizar(t);
    const a = angBalanza(t);
    brazo.rotation.z = a;
    for (const { g, s } of platos) g.position.set(s * BRAZO * Math.cos(a), ALTO_POSTE + s * BRAZO * Math.sin(a), 0);
    const k = vida(t, T.n5 + 1.3, T.n5 + 1.8, T.n6 + 1.8, T.n6 + 2.2);
    rellenoAgua5.poner(k);
    rellenoHielo5.poner(k);
  });
  /** la caja de agua de la balanza en el mundo (de ahí salen las moléculas) */
  const cajaAguaMundo: V3 = (() => {
    const a = -0.14;
    return [P5base[0] + BRAZO * Math.cos(a), P5base[1] + ALTO_POSTE + BRAZO * Math.sin(a) - 0.15, P5base[2] + 0.04];
  })();

  // ---------------------------------------------------------------- moléculas: sueltas, con manitas y en anillos
  const S = 0.38;
  const CX = -0.3;
  const CY = 0.745;
  const ZL = 1.0;
  const nodos: Array<[number, number]> = [];
  const indice = new Map<string, number>();
  const enlaces: Array<[number, number]> = [];
  const clave = (x: number, y: number) => `${Math.round(x * 1000)},${Math.round(y * 1000)}`;
  const dentro = (x: number, y: number) => x > -1.3 && x < 0.72 && y > 0.12 && y < 1.42;
  const vertice = (x: number, y: number) => {
    if (!dentro(x, y)) return -1;
    const k = clave(x, y);
    const i = indice.get(k);
    if (i !== undefined) return i;
    nodos.push([x, y]);
    indice.set(k, nodos.length - 1);
    return nodos.length - 1;
  };
  const anillo: number[] = [];
  for (let b = -2; b <= 2; b++)
    for (let a = -3; a <= 3; a++) {
      const cx = CX + (a + b / 2) * S * Math.sqrt(3);
      const cy = CY + b * 1.5 * S;
      const vs: number[] = [];
      for (let k = 0; k < 6; k++) {
        const ang = Math.PI / 6 + (k * Math.PI) / 3;
        vs.push(vertice(cx + S * Math.cos(ang), cy + S * Math.sin(ang)));
      }
      for (let k = 0; k < 6; k++) {
        const i = vs[k];
        const j = vs[(k + 1) % 6];
        if (i >= 0 && j >= 0 && !enlaces.some(([p, q]) => (p === i && q === j) || (p === j && q === i))) enlaces.push([i, j]);
      }
      if (a === 0 && b === 0) anillo.push(...vs);
    }
  const rnd = (i: number) => azar(i, 31);
  const destacada = nodos.reduce((m, n, i) => (Math.hypot(n[0] - 0.3, n[1] - 1.12) < Math.hypot(nodos[m][0] - 0.3, nodos[m][1] - 1.12) ? i : m), 0);
  const cargada = nodos.reduce((m, n, i) => (Math.hypot(n[0] - (CX + 0.4), n[1] - 0.4) < Math.hypot(nodos[m][0] - (CX + 0.4), nodos[m][1] - 0.4) ? i : m), 0);
  const orden = nodos.map((_, i) => i).sort((p, q) => (p === cargada ? -1 : q === cargada ? 1 : rnd(p) - rnd(q)));
  const rango = new Map(orden.map((i, k) => [i, k]));
  const moles = nodos.map((_, i) => {
    const m = crearMolecula(scene);
    const em = T.n6 + 0.3 + (rango.get(i) ?? 0) * 0.09;
    piz.pieza(m.lineas, [em, em + 0.35], [T.n9 + 0.15, T.n9 + 0.45], { padre: m.giro, ancho: 0.011 });
    return { ...m, em };
  });
  // manitas (puentes) entre vecinas: con su punta hacia la capa de enfrente
  const tClic = T.vecinos - 0.7;
  enlaces.forEach(([i, j], k) => {
    const [ax, ay] = nodos[i];
    const [bx, by] = nodos[j];
    const L = Math.hypot(bx - ax, by - ay);
    const dx = (bx - ax) / L;
    const dy = (by - ay) / L;
    const a: V3 = [ax + dx * (MOL.r + 0.01), ay + dy * (MOL.r + 0.01), ZL + 0.01];
    const b: V3 = [bx - dx * (MOL.r + 0.01), by - dy * (MOL.r + 0.01), ZL + 0.01];
    const esDest = i === destacada || j === destacada;
    piz.pieza([[a, b]], [tClic + (k % 9) * 0.06, tClic + (k % 9) * 0.06 + 0.25], [T.caben - 0.45, T.caben - 0.15], { ancho: esDest ? 0.02 : 0.013, color: esDest ? AMARILLO : undefined });
  });
  nodos.forEach(([x, y], i) => {
    const esDest = i === destacada;
    const a: V3 = [x + 0.6 * (MOL.r + 0.005), y - 0.8 * (MOL.r + 0.005), ZL + 0.02];
    const b: V3 = [x + 0.6 * (MOL.r + 0.085), y - 0.8 * (MOL.r + 0.085), ZL + 0.06];
    piz.pieza([[a, b], circulito(b, 0.022)], [tClic + 0.5 + (i % 7) * 0.05, tClic + 0.8 + (i % 7) * 0.05], [T.caben - 0.45, T.caben - 0.15], { ancho: esDest ? 0.02 : 0.011, color: esDest ? AMARILLO : undefined });
  });
  // anillo de seis alrededor de la cabeza de Tilo
  if (anillo.every((i) => i >= 0)) {
    const pts: V3[] = [...anillo, anillo[0]].map((i) => [nodos[i][0], nodos[i][1], ZL + 0.025] as V3);
    piz.pieza([pts], [T.anillos, T.anillos + 0.8], [T.caben - 0.45, T.caben - 0.15], { ancho: 0.024, color: AMARILLO });
  }
  // copo de frío
  const copoG = new THREE.Group();
  scene.add(copoG);
  const disco = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), new THREE.MeshBasicMaterial({ color: '#1d3b57' }));
  copoG.add(disco);
  piz.pieza(copo(0.15), [T.n7, T.n7 + 0.3], [T.n7 + 2.0, T.n7 + 2.2], { padre: copoG, ancho: 0.014, color: '#dff4ff' });
  upd.push((t) => {
    const u = rampa(t, T.n7, T.n7 + 2.0);
    copoG.visible = u > 0 && u < 1;
    copoG.position.set(mezcla(-1.45, 0.9, u), 1.42 + 0.06 * Math.sin(u * 9), 1.35);
    copoG.rotation.z = -u * 4;
  });
  // caja de un litro (la de hielo) y la de agua para N9
  const LADO = 0.42;
  const cajaH = crearCaja(scene, LADO, HIELO_GIS);
  const cajaA = crearCaja(scene, LADO, AGUA_GIS);
  const posH: V3 = [0.62, YP, 1.3];
  const posA: V3 = [0.0, YP, 1.3];
  cajaH.grupo.position.set(...posH);
  cajaA.grupo.position.set(...posA);
  const lineasCaja = (g: THREE.Object3D, a: number, b: [number, number]) => {
    piz.pieza(aristasCaja(LADO, LADO, LADO), [a, a + 0.5], b, { padre: g, ancho: 0.016 });
  };
  lineasCaja(cajaH.cuerpo, T.caben - 0.3, [T.n10 - 0.3, T.n10]);
  lineasCaja(cajaA.cuerpo, T.n9 + 0.5, [T.flota - 1.4, T.flota - 1.15]);
  piz.pieza([rect(-LADO * 0.53, -LADO * 0.53, LADO * 0.53, LADO * 0.53, 0).map(([x, z]) => [x, 0.026, z] as V3)], [T.caben - 0.1, T.caben + 0.3], [T.n10 - 0.3, T.n10], { padre: cajaH.tapa, ancho: 0.014 });
  piz.pieza([rect(-LADO * 0.53, -LADO * 0.53, LADO * 0.53, LADO * 0.53, 0).map(([x, z]) => [x, 0.026, z] as V3)], [T.n9 + 0.8, T.n9 + 1.1], [T.flota - 1.4, T.flota - 1.15], { padre: cajaA.tapa, ancho: 0.014 });
  // regla: lo que creció
  {
    const yA = YP + LADO;
    const yH = YP + LADO * 1.09;
    const zf = posH[2] + LADO / 2 + 0.02;
    piz.pieza(
      punteada([posA[0] - LADO / 2 - 0.05, yA], [posH[0] + LADO / 2 + 0.08, yA], 0.035, zf),
      [T.nueve - 0.5, T.nueve],
      [T.flota - 1.4, T.flota - 1.15],
      { ancho: 0.012, color: AMARILLO },
    );
    piz.pieza(lineaMedida([posH[0] + LADO / 2 + 0.07, yA, zf], [posH[0] + LADO / 2 + 0.07, yH, zf], [1, 0, 0], 0.04), [T.nueve - 0.2, T.nueve + 0.2], [T.flota - 1.4, T.flota - 1.15], {
      ancho: 0.016,
      color: AMARILLO,
    });
  }
  // N9: vaso de gis con agua donde flota la caja de hielo
  const P9base: V3 = [0.45, YP, 0.9];
  const P9 = crearHoja(raizGis, P9base, 1.2, 1.0, [T.flota - 0.85, T.flota - 0.3], [T.n10, T.n10 + 0.5], 0);
  const NIVEL9 = 0.62;
  {
    const c = P9.cara;
    piz.pieza(vasoGis(0, 0.08, 0.72, 0.74), dib(T.flota - 0.3), [T.n10 - 0.3, T.n10], { padre: c, ancho: 0.02 });
    piz.pieza([linea([-0.35, NIVEL9], [0.35, NIVEL9])], dib(T.flota - 0.2), [T.n10 - 0.3, T.n10], { padre: c, ancho: 0.012, color: GIS_AZUL });
  }
  const agua9 = relleno(P9.cara, -0.33, 0.1, 0.33, NIVEL9, AGUA_GIS, 0.004, 0.85);
  const aguaFrente9 = relleno(P9.cara, -0.33, 0.1, 0.33, NIVEL9, AGUA_GIS, 0.36, 0.42);
  upd.push((t) => {
    P9.actualizar(t);
    agua9.poner(vida(t, T.flota - 0.4, T.flota, T.n10 - 0.3, T.n10));
    aguaFrente9.poner(vida(t, T.flota - 0.2, T.flota + 0.1, T.n10 - 0.3, T.n10));
  });
  const flotaY = P9base[1] + NIVEL9 - LADO * 1.09 * 0.5 * 0.91;
  const destino9: V3 = [P9base[0], flotaY, P9base[2] + 0.25];
  upd.push((t) => {
    // caja de hielo: aparece en "caben", crece en "crece", salta la tapa, vuela al vaso de gis y flota
    const aparece = resorte(clamp((t - (T.caben - 0.35)) / 0.5));
    const vaH = t > T.caben - 0.35 && t < T.n10 + 0.25;
    cajaH.grupo.visible = vaH;
    const crece = 1 + 0.09 * facil(rampa(t, T.crece - 0.2, T.crece + 0.5));
    cajaH.cuerpo.scale.y = crece;
    const pop = rampa(t, T.crece + 0.5, T.crece + 1.4);
    const tapaY = LADO * crece + Math.sin(pop * Math.PI) * 0.55;
    cajaH.tapa.position.y = tapaY;
    cajaH.tapa.rotation.z = pop > 0 && pop < 1 ? pop * Math.PI * 2 : 0;
    // en "caben" la tapa rebota: no cierra
    const rebota = t > T.caben + 0.3 && t < T.n9 + 0.2 ? Math.abs(Math.sin((t - T.caben) * 9)) * 0.06 : 0;
    cajaH.tapa.position.y += rebota;
    cajaH.tapa.rotation.x = rebota * 2;
    const vuela = facil(rampa(t, T.flota - 1.0, T.flota - 0.2));
    const esc = mezcla(1, 0.5, vuela) * (t < T.n10 ? aparece : 1 - rampa(t, T.n10, T.n10 + 0.25));
    cajaH.grupo.scale.setScalar(Math.max(0.001, esc));
    const p: V3 = [mezcla(posH[0], destino9[0], vuela), mezcla(posH[1], destino9[1], vuela) + Math.sin(vuela * Math.PI) * 0.5, mezcla(posH[2], destino9[2], vuela)];
    if (vuela >= 1) p[1] += 0.008 * Math.sin(t * 2.4);
    cajaH.grupo.position.set(...p);
    cajaH.mat.opacity = 0.9;
    // caja de agua
    const vaA = t > T.n9 + 0.35 && t < T.flota - 1.05;
    cajaA.grupo.visible = vaA;
    const escA = resorte(clamp((t - (T.n9 + 0.35)) / 0.5)) * (1 - rampa(t, T.flota - 1.3, T.flota - 1.05));
    cajaA.grupo.scale.setScalar(Math.max(0.001, escA));
  });

  // S3 y S4 en carteles oscuros
  const C3 = crearCartel(raizGis, [0.18, 1.64, 1.02], 0.8, 0.32, T.vecinos - 0.15, T.n8 + 0.9);
  piz.sello('4 vecinos', [0, -0.01, Z0], 0.15, [T.vecinos, T.vecinos + 0.6], [T.n8 + 0.5, T.n8 + 0.85], { padre: C3.cara });
  const C4 = crearCartel(raizGis, [0.3, 1.42, 1.3], 0.98, 0.64, T.nueve - 0.15, T.n10 + 0.4);
  piz.sello('+9 %', [0, 0.07, Z0], 0.3, [T.nueve, T.nueve + 0.8], [T.n10, T.n10 + 0.35], { padre: C4.cara, ancho: 0.04 });
  piz.sello('al congelarse', [0, -0.2, Z0], 0.075, [T.nueve + 0.4, T.nueve + 1.0], [T.n10, T.n10 + 0.35], { padre: C4.cara });
  upd.push((t) => {
    C3.actualizar(t);
    C4.actualizar(t);
  });

  // movimiento de las moléculas
  const enTilo = new THREE.Vector3();
  const molEn = (i: number, t: number) => {
    const m = moles[i];
    const [nx, ny] = nodos[i];
    const lado = nx < CX ? -1 : 1;
    const r1 = rnd(i * 6);
    const r2 = rnd(i * 6 + 1);
    const r3 = rnd(i * 6 + 2);
    const r4 = rnd(i * 6 + 3);
    const ap = facil(rampa(t, T.apretados - 0.3, T.apretados + 0.6));
    const agit = 1 + rampa(t, T.revueltos - 0.2, T.revueltos + 0.4) * 0.8;
    const dx = lado * mezcla(0.5 + 0.42 * r1, 0.47 + 0.14 * r1, ap);
    const libre: V3 = [
      CX + dx + 0.045 * agit * Math.sin(2.1 * t + 6.28 * r4),
      mezcla(0.22 + 1.05 * r2, 0.3 + 0.85 * r2, ap) + 0.045 * agit * Math.sin(1.7 * t + 3 * r1),
      1.45 + (r3 - 0.5) * mezcla(0.5, 0.3, ap) + 0.035 * Math.sin(1.3 * t + r2 * 5),
    ];
    let p: V3 = libre;
    let esc = 1;
    let rot = 0.35 * Math.sin(1.1 * t + r4 * 6);
    // la que Tilo atrapa
    if (i === cargada && t < T.revueltos + 0.4) {
      const ml = an.manoEn(0);
      const mr = an.manoEn(1);
      enTilo.copy(ml).add(mr).multiplyScalar(0.5);
      const enMano: V3 = [enTilo.x, enTilo.y - 0.02, enTilo.z + 0.07];
      const k = facil(rampa(t, T.n6 + 0.9, T.n6 + 1.4));
      const suelta = facil(rampa(t, T.revueltos - 0.1, T.revueltos + 0.4));
      p = [mezcla(mezcla(cajaAguaMundo[0], enMano[0], k), libre[0], suelta), mezcla(mezcla(cajaAguaMundo[1], enMano[1], k), libre[1], suelta), mezcla(mezcla(cajaAguaMundo[2], enMano[2], k), libre[2], suelta)];
      esc = mezcla(0.8, 1, suelta);
      rot = mezcla(0, rot, suelta);
    } else {
      const k = facil(rampa(t, m.em, m.em + 0.8));
      p = [mezcla(cajaAguaMundo[0], libre[0], k), mezcla(cajaAguaMundo[1], libre[1], k), mezcla(cajaAguaMundo[2], libre[2], k)];
    }
    // con frío: a su lugar en la red
    const tl = T.n7 + 0.8 + (rango.get(i) ?? 0) * 0.03;
    const red = facil(rampa(t, tl, tl + 1.0));
    const rotRed = Math.atan2(ny - CY, nx - CX) - Math.PI / 2;
    if (red > 0) {
      p = [mezcla(p[0], nx, red), mezcla(p[1], ny, red), mezcla(p[2], ZL, red)];
      rot = mezcla(rot, rotRed, red);
    }
    // no caben: la red se aprieta contra la caja y rebota
    if (t > T.caben) {
      const c = facil(rampa(t, T.caben, T.caben + 0.5));
      const reb = t > T.caben + 0.5 ? 0.06 * Math.sin((t - T.caben - 0.5) * 16) * Math.exp(-(t - T.caben - 0.5) * 2.5) : 0;
      const k = mezcla(1, 0.5, c) + reb;
      const B: V3 = [posH[0], 0.75, posH[2]];
      p = [B[0] + (p[0] - B[0]) * k, B[1] + (p[1] - B[1]) * k, mezcla(p[2], posH[2] - 0.1, c)];
      esc *= mezcla(1, 0.6, c);
      // al final se meten a la caja
      const mete = facil(rampa(t, T.n9 - 0.1, T.n9 + 0.4));
      p = [mezcla(p[0], posH[0], mete), mezcla(p[1], posH[1] + LADO / 2, mete), mezcla(p[2], posH[2], mete)];
      esc *= 1 - mete;
    }
    if (t < m.em) esc = 0;
    return { p, esc, rot };
  };
  upd.push((t) => {
    moles.forEach((m, i) => {
      const { p, esc, rot } = molEn(i, t);
      m.grupo.visible = esc > 0.01;
      m.grupo.position.set(...p);
      m.grupo.scale.setScalar(Math.max(0.001, esc));
      m.giro.rotation.z = rot;
    });
  });

  // N10: lo demás se hunde en su propio líquido; el hielo flota
  const P10 = crearHoja(raizGis, [-1.75, YP, 0.95], 1.1, 0.95, [T.n10 + 0.6, T.n10 + 1.1], [T.n11, T.n11 + 0.5], 0.3);
  {
    const c = P10.cara;
    const fin: [number, number] = [T.n11 - 0.35, T.n11 - 0.05];
    const a = T.n10 + 1.15;
    piz.pieza(vasoGis(-0.25, 0.08, 0.42, 0.66), dib(a), fin, { padre: c, ancho: 0.018 });
    piz.pieza(vasoGis(0.25, 0.08, 0.42, 0.66), dib(a + 0.2), fin, { padre: c, ancho: 0.018 });
    piz.pieza([linea([-0.45, 0.6], [-0.05, 0.6]), linea([0.05, 0.6], [0.45, 0.6])], dib(a + 0.4), fin, { padre: c, ancho: 0.01, color: GIS_AZUL });
    const liq = relleno(c, -0.43, 0.1, -0.07, 0.6, '#e9a64a', 0.004, 0.85);
    const agua = relleno(c, 0.07, 0.1, 0.43, 0.6, AGUA_GIS, 0.004, 0.85);
    // cubito rayado de "otra cosa" que se hunde
    const cubo = new THREE.Group();
    c.add(cubo);
    const fCubo = relleno(cubo, -0.065, -0.065, 0.065, 0.065, '#b8652a', 0.01, 0.95);
    piz.pieza([rect(-0.065, -0.065, 0.065, 0.065, 0.014), linea([-0.065, -0.02], [-0.02, -0.065], 0.014), linea([-0.065, 0.03], [0.03, -0.065], 0.014), linea([-0.04, 0.065], [0.065, -0.04], 0.014), linea([0.01, 0.065], [0.065, 0.01], 0.014)], [a + 0.6, a + 1.0], fin, { padre: cubo, ancho: 0.01 });
    // hielo que flota
    const hie = new THREE.Group();
    c.add(hie);
    const fHie = relleno(hie, -0.065, -0.065, 0.065, 0.065, HIELO_GIS, 0.01, 0.95);
    piz.pieza([rect(-0.065, -0.065, 0.065, 0.065, 0.014)], [a + 0.8, a + 1.1], fin, { padre: hie, ancho: 0.012 });
    upd.push((t) => {
      P10.actualizar(t);
      const k = vida(t, a + 0.3, a + 0.8, T.n11 - 0.35, T.n11 - 0.05);
      liq.poner(k);
      agua.poner(k);
      fCubo.poner(vida(t, a + 0.6, a + 1.0, T.n11 - 0.35, T.n11 - 0.05));
      fHie.poner(vida(t, a + 0.8, a + 1.1, T.n11 - 0.35, T.n11 - 0.05));
      const baja = facil(rampa(t, T.encoge, T.hunde10), 'entra');
      cubo.position.set(-0.25, mezcla(0.58, 0.17, baja), 0);
      hie.position.set(0.25, 0.56 + 0.007 * Math.sin(t * 2.3), 0);
    });
  }

  // N11: lago en corte con su tapa de hielo y tres pececitos
  const P11 = crearHoja(raizGis, [0.08, YP, 0.95], 1.6, 1.1, [T.n11 + 0.4, T.n11 + 0.9], [T.n12, T.n12 + 0.5], -0.15);
  {
    const c = P11.cara;
    const fin: [number, number] = [T.n12 - 0.35, T.n12 - 0.05];
    const a = T.n11 + 0.95;
    const fondo: V3[] = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const x = -0.72 + 1.44 * u;
      fondo.push(p2(x, 0.8 - 0.66 * Math.pow(Math.sin(Math.PI * u), 0.7)));
    }
    piz.pieza([fondo], dib(a), fin, { padre: c, ancho: 0.02 });
    // agua (forma de tazón)
    const forma = new THREE.Shape();
    forma.moveTo(fondo[0][0], fondo[0][1]);
    for (const q of fondo) forma.lineTo(q[0], q[1]);
    forma.lineTo(-0.72, 0.8);
    const matLago = new THREE.MeshBasicMaterial({ color: LAGO, transparent: true, opacity: 0, side: THREE.DoubleSide });
    const lago = new THREE.Mesh(new THREE.ShapeGeometry(forma), matLago);
    lago.position.z = 0.004;
    c.add(lago);
    const capa = relleno(c, -0.76, 0.8, 0.76, 0.92, HIELO_GIS, 0.006, 0.95);
    piz.pieza([rect(-0.76, 0.8, 0.76, 0.92)], dib(a + 0.3), fin, { padre: c, ancho: 0.014 });
    // piedras de la orilla
    piz.pieza([circ(-0.79, 0.95, 0.03), circ(-0.74, 0.97, 0.025), circ(0.79, 0.95, 0.03), circ(0.74, 0.97, 0.025)], dib(a + 0.4), fin, { padre: c, ancho: 0.01 });
    piz.sello('4 grados', [0, 0.38, Z0], 0.14, [T.cuatroGrados, T.cuatroGrados + 0.7], fin, { padre: c });
    piz.sello('abajo del hielo', [0, 0.2, Z0], 0.1, [T.cuatroGrados + 0.3, T.cuatroGrados + 0.9], fin, { padre: c });
    const peces = [
      [0.66, 0.0, 0.17],
      [0.55, 2.1, 0.15],
      [0.6, 4.0, 0.14],
    ].map(([y, fase, l], i) => {
      const g = new THREE.Group();
      c.add(g);
      piz.pieza(pez(0, 0, l), dib(a + 0.6 + i * 0.15), fin, { padre: g, ancho: 0.012 });
      return { g, y, fase };
    });
    upd.push((t) => {
      P11.actualizar(t);
      matLago.opacity = 0.92 * vida(t, a + 0.2, a + 0.7, T.n12 - 0.35, T.n12 - 0.05);
      lago.visible = matLago.opacity > 0.01;
      capa.poner(vida(t, a + 0.3, a + 0.7, T.n12 - 0.35, T.n12 - 0.05));
      peces.forEach(({ g, y, fase }, i) => {
        let x = 0.42 * Math.sin(t * 0.55 + fase);
        let yy = y + 0.02 * Math.sin(t * 1.7 + fase);
        // el de la orilla saluda a Tilo
        if (i === 2) {
          const s = facil(rampa(t, T.peces - 1.0, T.peces - 0.3));
          x = mezcla(x, -0.46, s);
          yy = mezcla(yy, 0.62, s);
        }
        const vx = Math.cos(t * 0.55 + fase);
        g.position.set(x, yy, 0);
        g.scale.x = i === 2 && t > T.peces - 0.3 ? -1 : vx >= 0 ? 1 : -1;
        g.rotation.z = i === 2 && t > T.peces - 0.3 ? 0.15 * Math.sin(t * 14) : 0;
      });
    });
  }

  // N12: el vaso de verdad, con su dibujo al lado
  const camN12: V3 = [0.45, 0.9, 1.5];
  const centroD: V3 = [VX + 0.56, 0.63, VZ - 0.02];
  const CD = crearCartel(raizGis, centroD, 0.44, 0.54, T.n12 + 2.0, DESCONGELA + 0.1, Math.atan2(camN12[0] - centroD[0], camN12[2] - centroD[2]));
  {
    const c = CD.cara;
    const a = T.n12 + 2.2;
    const fin: [number, number] = [DESCONGELA - 0.2, DESCONGELA + 0.1];
    const NV = -0.06;
    piz.pieza(vasoGis(0, -0.25, 0.22, 0.27), dib(a), fin, { padre: c, ancho: 0.012 });
    piz.pieza([linea([-0.1, NV], [0.1, NV])], dib(a + 0.3), fin, { padre: c, ancho: 0.01, color: GIS_AZUL });
    const agua = relleno(c, -0.098, -0.24, 0.098, NV, AGUA_GIS, 0.004, 0.85);
    const L = 0.12;
    const arriba = NV + L * 0.11;
    const abajo = arriba - L;
    const hie = relleno(c, -L / 2, abajo, L / 2, arriba, HIELO_GIS, 0.008, 0.95);
    piz.pieza([rect(-L / 2, abajo, L / 2, arriba, 0.014)], [a + 0.5, a + 0.8], [T.derrite + 0.6, T.derrite + 1.2], { padre: c, ancho: 0.01 });
    piz.pieza(rectPunteado(-L / 2, abajo, L / 2, NV, 0.016), [T.derrite, T.derrite + 0.5], fin, { padre: c, ancho: 0.008, color: AMARILLO });
    const llena = relleno(c, -L / 2, abajo, L / 2, NV, AGUA_GIS, 0.01, 0.95);
    piz.sello('0 gotas', [0, 0.17, Z0], 0.085, [T.gota, T.gota + 0.6], fin, { padre: c });
    upd.push((t) => {
      CD.actualizar(t);
      agua.poner(vida(t, a + 0.2, a + 0.6, DESCONGELA - 0.2, DESCONGELA + 0.1));
      hie.poner(vida(t, a + 0.5, a + 0.8, T.derrite + 0.6, T.derrite + 1.2));
      llena.poner(vida(t, T.derrite + 0.7, T.derrite + 1.4, DESCONGELA - 0.2, DESCONGELA + 0.1));
    });
  }

  // ---------------------------------------------------------------- remate: vaso al borde, cámara rápida y derrame
  const BORDE = VASO.alto - VASO.fondo - 0.002;
  const DESPLAZA = (HIELO_GRANDE[0] * HIELO_GRANDE[2] * HIELO_GRANDE[1] * 0.91) / (Math.PI * VASO.rIn * VASO.rIn);
  const nivelEn = (t: number) => {
    let n = AGUA0;
    n += DESPLAZA * facil(rampa(t, REMATE.suelta + 0.1, REMATE.suelta + 0.45));
    n = mezcla(n, BORDE, facil(rampa(t, REMATE.sirve + 0.1, REMATE.lleno)));
    n += 0.003 * rampa(t, REMATE.plop + 0.05, REMATE.plop + 0.2);
    return n;
  };
  const matDerrame = toon(estudio, '#5db6ee', { brillo: 0.6 });
  const chorroJarra = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.004, 1, 8), matDerrame);
  scene.add(chorroJarra);
  const resbala = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1, 0.034), matDerrame);
  scene.add(resbala);
  const xBorde = MESA.x0 - 0.008;
  const rio = new THREE.Mesh(new THREE.BoxGeometry(1, 0.006, 0.05), matDerrame);
  scene.add(rio);
  const gotas = [0, 1, 2].map(() => {
    const g = elipsoide(matDerrame, [0.013, 0.019, 0.013], [0, 0, 0]);
    scene.add(g);
    return g;
  });
  const charco = malla(new THREE.CircleGeometry(1, 32), toon(estudio, '#6cc0f0', { brillo: 0.5, plano: true }), [xBorde - 0.06, 0.006, VZ]);
  charco.rotation.x = -Math.PI / 2;
  scene.add(charco);
  const salpicas = Array.from({ length: 8 }, () => {
    const g = elipsoide(matDerrame, [0.016, 0.02, 0.016], [0, 0, 0]);
    scene.add(g);
    return g;
  });
  const colorMesa = new THREE.Color(COLOR.madera);
  const colorMesaSombra = new THREE.Color('#b48a58');
  const matMesa = parque.mesa.mad;

  const ejeY = new THREE.Vector3(0, 1, 0);
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const entre = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
    tmpA.subVectors(b, a);
    const L = tmpA.length();
    m.position.copy(a).addScaledVector(tmpA, 0.5);
    m.scale.set(1, Math.max(0.001, L), 1);
    m.quaternion.setFromUnitVectors(ejeY, tmpA.normalize());
  };

  upd.push((t, tm) => {
    const rapida = rampa(t, REMATE.rapida, REMATE.normal);
    // nivel del vaso
    const nivel = nivelEn(t);
    vaso.nivel(nivel);
    const sup = superficie(nivel);
    // hielera: tapa
    const abre = Math.max(vida(t, REMATE.saca + 0.1, REMATE.saca + 0.35, REMATE.saca + 0.85, REMATE.saca + 1.1), vida(t, REMATE.saca2 + 0.05, REMATE.saca2 + 0.3, REMATE.saca2 + 0.7, REMATE.saca2 + 0.9));
    hielera.bisagra.rotation.z = -1.25 * abre;
    // hielo grande: de la hielera a la mano, al vaso; se derrite en la cámara rápida
    const mano = an.manoEn(1);
    const tSaca = REMATE.saca + 0.5;
    grande.visible = t > tSaca && rapida < 0.995;
    if (t > tSaca && t < REMATE.suelta) grande.position.set(mano.x, mano.y - 0.06, mano.z);
    else if (t >= REMATE.suelta) {
      const u = t - REMATE.suelta;
      const s = 1 - rapida;
      const yFl = sup - (HIELO_GRANDE[1] * 0.91 - HIELO_GRANDE[1] / 2) * s;
      const yc = Math.max(yFl - 0.02 * Math.exp(-3 * Math.max(0, u - 0.15)) * Math.cos(6 * Math.max(0, u - 0.15)), hGrande.y - 0.06 - 4.9 * u * u);
      const k = facil(rampa(u, 0, 0.15));
      grande.position.set(mezcla(hGrande.x, VX, k), yc, mezcla(hGrande.z, VZ, k));
      grande.scale.set(Math.max(0.001, s), Math.max(0.001, s * 0.9 + 0.1 * s * s), Math.max(0.001, s));
    }
    // hielo nuevo
    const tSaca2 = REMATE.saca2 + 0.5;
    hielo2.visible = t > tSaca2;
    if (t > tSaca2 && t < REMATE.plop) hielo2.position.set(mano.x, mano.y - 0.045, mano.z);
    else if (t >= REMATE.plop) {
      const u = t - REMATE.plop;
      const yFl = sup - HIELO * 0.4;
      const y = Math.max(yFl - 0.025 * Math.exp(-3 * Math.max(0, u - 0.12)) * Math.cos(6 * Math.max(0, u - 0.12)), h2.y - 0.045 - 4.9 * u * u);
      const k = facil(rampa(u, 0, 0.12));
      hielo2.position.set(mezcla(h2.x, VX + 0.01, k), y, mezcla(h2.z, VZ - 0.005, k));
    }
    // jarra: en la mesa, en la mano al servir
    const enMano = t > REMATE.jarra + 0.2 && t < REMATE.lleno + 0.1;
    if (enMano) {
      const inclina = facil(rampa(t, REMATE.sirve - 0.15, REMATE.sirve + 0.2)) * (1 - facil(rampa(t, REMATE.lleno - 0.1, REMATE.lleno + 0.05)));
      const mj = manoJarra();
      jarra.grupo.position.set(mj.x, mj.y - 0.11, mj.z);
      const yaw = Math.atan2(-(VZ - mj.z), VX - mj.x);
      jarra.grupo.rotation.set(0, yaw, -1.05 * inclina, 'YZX');
      jarra.agua.scale.y = mezcla(0.12, 0.09, rampa(t, REMATE.sirve, REMATE.lleno));
      chorroJarra.visible = inclina > 0.6;
      if (chorroJarra.visible) {
        jarra.grupo.updateMatrixWorld(true);
        tmpB.set(0.07, 0.17, 0);
        jarra.grupo.localToWorld(tmpB);
        const a = tmpB.clone();
        const b = new THREE.Vector3(VX, sup, VZ);
        entre(chorroJarra, b, a);
      }
    } else {
      jarra.grupo.position.set(...JARRA);
      jarra.grupo.rotation.set(0, 0, 0);
      chorroJarra.visible = false;
      jarra.agua.scale.y = t > REMATE.lleno ? 0.09 : 0.12;
    }
    // el derrame
    const P = REMATE.plop;
    const baja = rampa(t, P + 0.08, P + 0.35);
    resbala.visible = baja > 0;
    const yTop = BY + VASO.alto;
    const yBajo = mezcla(yTop, BY + 0.002, baja);
    resbala.position.set(VX - VASO.r - 0.004, (yTop + yBajo) / 2, VZ);
    resbala.scale.y = Math.max(0.001, yTop - yBajo);
    const corre = rampa(t, P + 0.3, P + 0.85);
    rio.visible = corre > 0;
    const x0 = VX - VASO.r;
    const x1 = mezcla(x0, xBorde, corre);
    rio.position.set((x0 + x1) / 2, BY + 0.003, VZ);
    rio.scale.x = Math.max(0.001, x0 - x1);
    gotas.forEach((g, i) => {
      const u = (t - (P + 1.0) - i * 0.07) % 0.21;
      const vivo = t > P + 1.0 + i * 0.07 && t < P + 3.4;
      g.visible = vivo && u >= 0;
      g.position.set(xBorde, MESA.y - 0.01 - 4.9 * u * u * 1.2, VZ);
    });
    const cr = 0.2 * facil(rampa(t, P + 1.0, P + 2.4));
    charco.visible = cr > 0.002;
    charco.scale.set(cr * 1.25, cr, 1);
    // chapoteo
    salpicas.forEach((g, i) => {
      const paso = 0.22;
      const t0 = REMATE.chapotea + Math.floor(i / 4) * paso;
      const u = ((t - t0) % (paso * 2)) / 0.3;
      const vivo = t > t0 && u < 1;
      g.visible = vivo;
      const ang = (i % 4) * 1.6 + Math.floor(i / 4) * 0.8;
      g.position.set(xBorde - 0.1 + Math.cos(ang) * 0.14 * u, 0.02 + 0.16 * Math.sin(Math.PI * u), VZ + 0.08 + Math.sin(ang) * 0.14 * u);
    });
    // sombra del árbol (avanza en la cámara rápida y alcanza la mesa)
    parque.sombraArbol.position.set(mezcla(2.2, 0.4, rapida), 0.008, mezcla(-1.9, -0.7, rapida));
    parque.sombraArbol.scale.set(mezcla(1.45, 1.9, rapida), mezcla(1.05, 1.4, rapida), 1);
    (matMesa.uniforms.uColor.value as THREE.Color).copy(colorMesa).lerp(colorMesaSombra, rampa(t, REMATE.rapida + 0.8, REMATE.normal));
    // sandía: se acaba en la cámara rápida
    sandia.rebanadas.forEach((r, i) => {
      r.visible = !(rapida > 0.3 + i * 0.18);
    });
    // patos
    parque.patos.forEach((p, i) => {
      p.position.y = 0.02 + 0.008 * Math.sin(tm * 2 + i);
      p.rotation.y += 0;
    });
  });

  return {
    actualizar: (cuadro: number) => {
      const t = cuadro / FPS;
      const tm = tiempoMundo(t, CONGELADO);
      estudio.u.uCongelado.value = nivelCongelado(t, CONGELADO);
      ponerTilo(t);
      const hayMantel = mantelEn(t);
      // hielo chico del vaso
      const mano = an.manoEn(1);
      if (t < SUELTA_HIELO) hielo.position.set(mano.x, mano.y - 0.045, mano.z);
      else {
        const y = hieloY(t, tm, mano.y);
        const k = facil(rampa(tm - SUELTA_HIELO, 0, 0.18));
        hielo.position.set(mezcla(hSuelta.x, VX + 0.004, k), y, mezcla(hSuelta.z, VZ, k));
      }
      hielo.rotation.set(0.1, 0.4 + 0.15 * Math.sin(tm * 1.3), 0.05);
      hielo.visible = t < REMATE.suelta + 0.12;
      const g = gotaEn(tm);
      gota.visible = g.vis;
      gota.position.set(...g.p);
      // servilleta
      const ml = an.manoEn(0);
      const yaw = evaluarTilo(TILO, t).yaw;
      const enMano = t < DEJA_SERVILLETA || (t > REMATE.rapida && t < REMATE.normal);
      if (enMano) {
        servilleta.position.set(ml.x, ml.y + 0.04, ml.z);
        servilleta.rotation.set(0.35 * Math.sin(t * 22), yaw + Math.PI / 2, 0, 'YXZ');
      } else {
        const r = t < REMATE.rapida ? reposo1 : reposo2;
        servilleta.position.set(r[0], r[1] + (hayMantel ? 0.001 : -0.003), r[2]);
        servilleta.rotation.set(-Math.PI / 2, 0, 0.4);
      }
      // sudor
      const calor = t < T.pausa + 0.4 || t > DESCONGELA;
      sudor.forEach(({ g: s, y0 }, i) => {
        s.visible = calor;
        const u = ((t * 0.6 + i * 0.5) % 1) * 1;
        s.position.y = y0 - 0.05 * u;
        s.scale.set(0.013, 0.019, 0.011).multiplyScalar(Math.max(0.001, 1 - rampa(u, 0.75, 1)));
      });
      for (const f of upd) f(t, tm);
      piz.actualizar(t);
      aplicarToma(cam, tomaEn(CAMARA, t), ancho / alto);
    },
    desechar: () => {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) m.geometry.dispose();
      });
    },
  };
};

/** circulito de gis en el plano xy alrededor de c */
const circulito = (c: V3, r: number): V3[] => {
  const out: V3[] = [];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    out.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]]);
  }
  return out;
};
