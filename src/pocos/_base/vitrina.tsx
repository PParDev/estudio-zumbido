// Vitrina: cada pieza del CATALOGO.md se ve aquí en un fijo. También es el ejemplo mínimo de cómo se arma un video.
// No está en src/Root.tsx; se abre con --entrada:
//   npm run pocos:fijos -- VitrinaInterior 0.5 1.5 2.5 3.5 --entrada src/pocos/_base/vitrina.tsx
//   npm run pocos:fijos -- VitrinaAgua 5.5 8 --entrada src/pocos/_base/vitrina.tsx      VitrinaExterior 0.5 1.5
import { Composition, registerRoot } from 'remotion';
import * as THREE from 'three';
import { ALTO, ANCHO, crearVideo, type ConfigVideo, type Lugar } from './Video';
import { FPS, crearTiempos } from './tiempos';
import { crearCamara, vaivenAgua } from './camara';
import { FUERA_D, FUERA_I, agarrar, crearManos } from './manos';
import { construirBrazos } from './brazos';
import { construirTronco } from './tronco';
import { crearMateriales, type Comunes, type Materiales } from './materiales';
import { PATRONES } from './patrones';
import { ambienteInterior } from './ambientes/interior';
import { ambienteAgua, ponerAgua } from './ambientes/agua';
import { ambienteExterior } from './ambientes/exterior';
import { escalera, lamparaJaula, manguera, manometro, marcoRedondo, mosqueton, valvulita, volante } from './piezas/objetos';
import { burbujas, nieveMarina, nube } from './piezas/agua';
import { almacen, barra, caja, type V3 } from './util';

const N = 8;
const tiempos = (duracion: number) => crearTiempos({ duracion, adelanto: { hasta: 0, historia: 0 }, apagados: [], relojes: [0], pilas: [3], sellos: [{ numero: '123', unidad: 'm', etiqueta: 'SELLO DE DATO', entra: 0.2, palabra: /^x$/ }] });
const comun = { audio: 'audio/pocos/_vitrina', nLuces: N, ganancia: () => 0.3, balance: (): V3 => [1, 1, 1], resplandor: { criterio: 'brillante', fuerza: 0.4 } } as const;

const brazosDe = (mats: Materiales, c: Comunes, m: ReturnType<typeof almacen>['m']) => {
  const manga = m(mats.base(c, '#8c3a12', 'manga'));
  const metal = m(mats.base(c, '#8a8d90'));
  return {
    guante: m(mats.base(c, '#20252b', 'tela')),
    hule: m(mats.base(c, '#0d0f11', 'tela')),
    manga,
    traje: m(mats.base(c, '#8c3a12', 'tela')),
    arnes: m(mats.base(c, '#16181a', 'tela')),
    metal,
    bota: m(mats.base(c, '#1a1815', 'tela')),
  };
};

// ── Interior: una estación por segundo (0 objetos, 1 escalera y tubo, 2 superficies, 3 cuerpo y manos) ───────────────
const interior = (): ConfigVideo => {
  const mats = crearMateriales({ nLuces: N, ambiente: ambienteInterior() });
  const camara = crearCamara({
    pistas: [0, 1, 2, 3].map((k) => ({ desde: k, p: [{ t: k, p: [k * 5, 1.62, 0] as V3 }], o: [{ t: k, yaw: 0, pitch: [-12, 8, -30, -38][k] }] })),
    cabeza: () => ({ amp: 0.3 }),
  });
  const barraP: V3 = [15, 1.2, -0.48];
  const manos = crearManos({
    izq: [{ t: 0, p: FUERA_I }, { t: 2.9, p: FUERA_I }, { t: 3, m: true, p: agarrar([14.85, 1.2, -0.48], [0, 0.25, -1], [0, -1, -0.25]), d: [0, 0.25, -1], n: [0, -1, -0.25], g: 0.95 }, { t: 9, m: true, p: agarrar([14.85, 1.2, -0.48], [0, 0.25, -1], [0, -1, -0.25]), d: [0, 0.25, -1], n: [0, -1, -0.25], g: 0.95 }],
    der: [{ t: 0, p: FUERA_D }, { t: 2.9, p: FUERA_D }, { t: 3, p: [0.22, -0.3, -0.36], d: [-0.2, 0.5, -1], n: [0, -1, -0.5], g: 0.05 }, { t: 9, p: [0.22, -0.3, -0.36], d: [-0.2, 0.5, -1], n: [0, -1, -0.5], g: 0.05 }],
    camara,
  });
  const construirLugar = (c: Comunes): Lugar => {
    const { m, soltar } = almacen();
    const g = new THREE.Group();
    const muro = m(mats.base(c, '#9aa09a', 'pinturaSucia'));
    const gris = m(mats.base(c, '#6d7276'));
    const acero = m(mats.base(c, '#a9adb0'));
    const rojo = m(mats.base(c, '#8f1b12'));
    const claro = m(mats.base(c, '#e9e6da'));
    const negro = m(mats.base(c, '#0b0b0b'));
    const foco = m(mats.emisor(c, '#fff0d0', 1.1));
    for (let k = 0; k < 4; k++) {
      caja(g, muro, k * 5 - 2, k * 5 + 2, 0, 3.2, -1.45, -1.4);
      caja(g, muro, k * 5 - 2.05, k * 5 - 2, 0, 3.2, -1.4, 2);
      caja(g, muro, k * 5 + 2, k * 5 + 2.05, 0, 3.2, -1.4, 2);
      caja(g, m(mats.base(c, '#5d6266', 'antiderrapante')), k * 5 - 2, k * 5 + 2, -0.05, 0, -1.4, 2);
    }
    // 0
    const aguja = manometro(g, [-0.35, 1.75, -1.3], [-0.2, 1.65, 0], 0.16, { caja: acero, cara: claro, tinta: negro, aguja: rojo }, 220);
    valvulita(g, acero, rojo, [0.32, 1.72, -1.28], [0.2, 1.65, 0], 0.09);
    const v = volante(rojo, { r: 0.24 });
    v.position.set(-0.32, 1.2, -1.15);
    const ojo = marcoRedondo(gris, acero, 0.2);
    ojo.position.set(0.36, 1.22, -1.36);
    const mo = mosqueton(acero, 0.07);
    mo.position.set(0.02, 1.5, -1.1);
    g.add(v, ojo, mo);
    // 1
    const esc = escalera(gris, acero, { alto: 3.1, cable: 0.14 });
    esc.position.set(4.75, 0, -1.2);
    const tuboLuz = lamparaJaula(foco, gris, 0.5);
    tuboLuz.position.set(5.5, 2.2, -1.2);
    g.add(esc, tuboLuz);
    // 2: una placa por patrón, en el orden de PATRONES, de izquierda a derecha y de arriba abajo
    Object.keys(PATRONES).forEach((p, i) => {
      const x = 10 + ((i % 3) - 1) * 0.5;
      const y = 1.75 - Math.floor(i / 3) * 0.37;
      const mat = m(mats.base(c, p === 'fibra' || p === 'pinturaSucia' ? '#c9c6bb' : p === 'manga' ? '#8c3a12' : '#8a8878', p as keyof typeof PATRONES));
      if (p === 'instancias') {
        const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), mat, 6);
        const M = new THREE.Matrix4();
        for (let k = 0; k < 6; k++) {
          im.setMatrixAt(k, M.makeTranslation(x - 0.14 + (k % 3) * 0.14, y + 0.1 - Math.floor(k / 3) * 0.14, -1.0));
          im.setColorAt(k, new THREE.Color().setHSL(k / 6, 0.7, 0.4));
        }
        g.add(im);
        return;
      }
      const uv = ['tela', 'manga', 'franjas'].includes(p);
      const me = new THREE.Mesh(uv ? new THREE.CylinderGeometry(0.11, 0.11, 0.42, 24) : new THREE.BoxGeometry(0.42, 0.02, 0.42), mat);
      me.position.set(x, y, -1.0);
      if (uv) me.rotation.z = Math.PI / 2;
      else me.rotation.x = 0.9;
      g.add(me);
    });
    // 3
    barra(g, acero, [barraP[0] - 0.6, 1.2, -0.48], [barraP[0] + 0.6, 1.2, -0.48], 0.02);
    const B = brazosDe(mats, c, m);
    const brazos = construirBrazos(B, manos);
    const tronco = construirTronco(B);
    tronco.sentado.visible = false;
    g.add(brazos.grupo, tronco.grupo);
    return {
      grupo: g,
      actualizar: (t) => {
        aguja.rotation.z = ((220 - 120 * t) * Math.PI) / 180;
        brazos.actualizar(t);
        const cu = manos.cuerpo(t);
        tronco.grupo.position.set(...cu.pos);
        tronco.grupo.rotation.y = (cu.yaw * Math.PI) / 180;
      },
      desechar: () => soltar(g),
    };
  };
  return {
    ...comun,
    tiempos: tiempos(4),
    camara,
    crearComunes: mats.crearComunes,
    construirLugar,
    lamparas: () => [0, 1, 2, 3].flatMap((k) => [{ p: [k * 5 + 0.6, 2.7, 0.3] as V3, color: '#ffe6c4', I: 2.2 }, { p: [k * 5 - 0.9, 1.9, 0.5] as V3, color: '#cfe4ff', I: 0.7 }]),
    exposicion: () => 1.1,
  };
};

// ── Agua: lámpara del casco, nieve, burbujas, nube, manguera, halo, lodo y óxido ─────────────────────────────────────
const agua = (): ConfigVideo => {
  const FOCO: [number, number, number] = [-6, 8, -14];
  const mats = crearMateriales({ nLuces: N, ambiente: ambienteAgua({ foco: FOCO }) });
  const camara = crearCamara({ pistas: [{ desde: 0, p: [{ t: 0, p: [0, 1.7, 0] }], o: [{ t: 0, yaw: 0, pitch: -14 }] }], cabeza: (t) => ({ pasos: 0, amp: 0.6, vaiven: vaivenAgua(t) }) });
  const eje: V3 = [0.16, 1.3, -0.62];
  const toma: V3 = [0.32, 1.3, -0.6];
  const manos = crearManos({
    izq: [{ t: 0, p: [-0.26, -0.34, -0.42], d: [0.2, 0.5, -1], n: [0, -1, -0.5], g: 0.2 }, { t: 12, p: [-0.26, -0.34, -0.42], d: [0.2, 0.5, -1], n: [0, -1, -0.5], g: 0.2 }],
    der: [{ t: 0, m: true, p: agarrar(toma, [-0.2, 0.3, -1], [-0.9, -0.3, 0]), d: [-0.2, 0.3, -1], n: [-0.9, -0.3, 0], g: 0.9 }, { t: 12, m: true, p: agarrar(toma, [-0.2, 0.3, -1], [-0.9, -0.3, 0]), d: [-0.2, 0.3, -1], n: [-0.9, -0.3, 0], g: 0.9 }],
    camara,
  });
  const construirLugar = (c: Comunes): Lugar => {
    const { m, soltar } = almacen();
    const g = new THREE.Group();
    const mar = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), m(mats.material('FONDO', c, {}, { side: THREE.BackSide, depthWrite: false })));
    mar.renderOrder = -10;
    caja(g, m(mats.base(c, '#8a8878', 'lodo')), -20, 20, -0.1, 0, -30, 5);
    const oxido = m(mats.base(c, '#5a5a50', 'oxidoAlgas'));
    barra(g, oxido, [-3, 0.35, -2.1], [3, 0.35, -2.1], 0.3, 32);
    barra(g, oxido, [0.16, 1.3, -0.62], [0.16, 1.3, -2], 0.04, 16);
    const v = volante(m(mats.base(c, '#a0701c')), { r: 0.16 });
    v.position.set(...eje);
    const mang = manguera(m(mats.base(c, '#ffffff', 'franjas')));
    mang.poner([[-0.5, 1.1, -0.4], [-0.9, 0.7, -1.2], [-0.7, 1.4, -2.4], [-3, 4, -8], [-6, 8, -14]]);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), m(mats.halo(c, '#fff2c0', 1.2, 0.09)));
    halo.position.set(...FOCO);
    const nieve = nieveMarina(c);
    const burb = burbujas(mats, c, { base: 0, desde: 0, origen: (te, lado, d) => [lado * (0.3 + 0.1 * d[1]), 1.45 + 0.02 * te, -0.55 - 0.3 * d[3]] });
    const polvo = nube(mats, c, { n: 60, color: [0.5, 0.45, 0.35], t0: 4, dura: 3, vida: 5, origen: () => [-0.6, 0.1, -1.6], vel: (d) => [0.5 * (d[0] - 0.5), 0.2 + 0.3 * d[1], 0.5 * (d[2] - 0.5)], r0: 0.08, r1: 0.5 });
    const brazos = construirBrazos(brazosDe(mats, c, m), manos);
    g.add(mar, v, mang.malla, halo, nieve.malla, burb.malla, polvo.malla, brazos.grupo);
    m(nieve.mat);
    m(burb.mat);
    m(polvo.mat);
    return {
      grupo: g,
      actualizar: (t, cam) => {
        mar.position.copy(cam);
        halo.lookAt(cam);
        burb.actualizar(t);
        polvo.actualizar(t);
        brazos.actualizar(t);
      },
      desechar: () => soltar(g),
    };
  };
  return {
    ...comun,
    tiempos: tiempos(10),
    camara,
    crearComunes: mats.crearComunes,
    construirLugar,
    lamparas: () => [],
    alPintar: (c, _t, cam) => ponerAgua(c, cam, true, 1),
    exposicion: () => 1.5,
    casco: (t) => ({ visor: 1, tiempo: t, espuma: t > 9 ? 0.6 : 0 }),
  };
};

// ── Exterior: cielo, sol, concreto, fibra y escalera ─────────────────────────────────────────────────────────────────
const exterior = (): ConfigVideo => {
  const mats = crearMateriales({ nLuces: N, ambiente: ambienteExterior({ sol: [-0.5, 0.22, -1] }) });
  const camara = crearCamara({
    pistas: [
      { desde: 0, p: [{ t: 0, p: [0, 1.7, 0] }], o: [{ t: 0, yaw: 0, pitch: 4 }] },
      { desde: 1, p: [{ t: 1, p: [0, 1.7, 0] }], o: [{ t: 1, yaw: 160, pitch: -35 }] },
    ],
    cabeza: () => ({ temblor: 0.4 }),
  });
  const manos = crearManos({ izq: [{ t: 0, p: FUERA_I }, { t: 9, p: FUERA_I }], der: [{ t: 0, p: FUERA_D }, { t: 9, p: FUERA_D }], camara });
  const construirLugar = (c: Comunes): Lugar => {
    const { m, soltar } = almacen();
    const g = new THREE.Group();
    const cielo = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 24), m(mats.material('CIELO', c, {}, { side: THREE.BackSide, depthWrite: false, depthTest: false })));
    cielo.renderOrder = -10;
    caja(g, m(mats.base(c, '#a8a49a', 'concreto')), -60, 60, -0.1, 0, -60, 60);
    caja(g, m(mats.base(c, '#dcdad2', 'fibra')), -2.2, -1.2, 0, 2.6, -4, -2);
    const esc = escalera(m(mats.base(c, '#7b7f82')), m(mats.base(c, '#b0b4b6')), { alto: 3.4, cable: 0.14 });
    esc.position.set(0.8, 0, -2.2);
    const B = brazosDe(mats, c, m);
    const brazos = construirBrazos(B, manos);
    const tronco = construirTronco(B);
    tronco.sentado.visible = false;
    g.add(cielo, esc, brazos.grupo, tronco.grupo);
    return {
      grupo: g,
      actualizar: (t, cam) => {
        cielo.position.copy(cam);
        brazos.actualizar(t);
        const cu = manos.cuerpo(t);
        tronco.grupo.position.set(...cu.pos);
        tronco.grupo.rotation.y = (cu.yaw * Math.PI) / 180;
      },
      desechar: () => soltar(g),
    };
  };
  return {
    ...comun,
    tiempos: tiempos(2),
    camara,
    crearComunes: mats.crearComunes,
    construirLugar,
    lamparas: () => [],
    alPintar: (c) => {
      c.uExt.value = 1;
    },
    exposicion: () => 0.62,
  };
};

const VIDEOS = ([['VitrinaInterior', interior()], ['VitrinaAgua', agua()], ['VitrinaExterior', exterior()]] as const).map(([id, v]) => ({ id, v, Comp: crearVideo(v) }));

registerRoot(() => (
  <>
    {VIDEOS.map(({ id, v, Comp }) => (
      <Composition key={id} id={id} component={Comp} durationInFrames={v.tiempos.cuadros} fps={FPS} width={ANCHO} height={ALTO} />
    ))}
  </>
));
