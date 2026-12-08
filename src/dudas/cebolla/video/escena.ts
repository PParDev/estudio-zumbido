// Escena de "cebolla": el puesto, Tilo, la marchanta, el molino, las lágrimas, la cortina-pizarrón y todo el gis.
// Todo es función del cuadro (Remotion pinta los cuadros en cualquier orden).
import * as THREE from 'three';
import { aplicarToma, tomaEn } from '../../_base/motor/camara';
import { nivelCongelado, tiempoMundo } from '../../_base/motor/congelado';
import { azar, clamp, facil, mezcla, mezclaV3, rampa, type V3 } from '../../_base/motor/curvas';
import { elipsoide, esfera, cajaRedonda } from '../../_base/motor/formas';
import type { Contexto, Montaje } from '../../_base/motor/Lienzo';
import { crearEstudio, materialContorno, ponerContorno, toon } from '../../_base/motor/toon';
import { evaluarTilo } from '../../_base/tilo/actuacion';
import { formaRemolino } from '../../_base/tilo/remolino';
import { crearTilo, enCabeza } from '../../_base/tilo/Tilo';
import { anclas } from '../../_base/anclas';
import { AMARILLO, BLANCO, chispa, crearPizarron, type OpcionesPieza } from '../../_base/pizarron';
import { CAMARA, PING, salto, TILO } from './actuacion';
import {
  ajoGis,
  cajaGis,
  campana,
  caraPerfil,
  cebollaGis,
  chorro,
  circuloXY,
  conejo,
  copo,
  engrane,
  globo,
  gotaGis,
  linea,
  llaveAgua,
  manecilla,
  manija,
  manivelita,
  maquina2,
  nervios,
  nubeGota,
  ojoLado,
  puf,
  regla,
  reloj,
  tablitasGis,
  tache,
  timbre,
  capaCuadricula,
  vientoGis,
} from './formasGis';
import { mayusculas } from './letras';
import { AJO_HUACAL, CLAVO, crearAjo, crearAventador, crearPuesto, crearTazon, CORTINA, MOLINO, TABLA } from './puesto';
import { CONGELADO, FPS, R, T } from './tiempos';

const VERDE_GAS = '#BDF5A6';
const ROJO = '#FF6B6B';
const AZUL_AGUA = '#9FDCFF';
const ZB = CORTINA.z + 0.03; // plano del gis en la cortina
const BORRA_TODO: [number, number] = [T.descongela - 0.1, T.descongela + 0.5];

/** Lugar del tazón en el piso, bajo la boquilla */
const TAZON_PISO: V3 = [MOLINO.boca[0] - 0.02, 0.0, MOLINO.boca[2]];

type Lagrima = { ts: number; lado: number; v: number; tam: number };

export const montarCebolla = ({ scene, cam, ancho, alto }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  scene.background = new THREE.Color('#F3E9D6');
  const puesto = crearPuesto(estudio, scene);

  // ---------------------------------------------------------------- Tilo (dentro de un grupo para el brinco)
  const tilo = crearTilo(estudio);
  const cuerpo = new THREE.Group();
  cuerpo.add(tilo.grupo);
  scene.add(cuerpo);
  const { manos, manoEn } = anclas(tilo);
  const cabeza = tilo.craneo.parent as THREE.Object3D;

  // ojos de Tilo en un momento ts (para que las lágrimas salgan de donde estaba): se evalúa Tilo en ts y se guarda
  const OJO_LOCAL = [-1, 1].map((s) => enCabeza(s * 0.15, -0.02, 0.006).p.clone());
  const cacheOjos = new Map<number, Array<{ p: THREE.Vector3; lado: THREE.Vector3; frente: THREE.Vector3 }>>();
  const ponerTilo = (t: number) => {
    const e = evaluarTilo(TILO, t);
    tilo.aplicar(e);
    cuerpo.position.y = salto(t);
    cuerpo.updateMatrixWorld(true);
    return e;
  };
  const ojosEn = (ts: number) => {
    const k = Math.round(ts * 1000);
    const ya = cacheOjos.get(k);
    if (ya) return ya;
    const e = ponerTilo(ts);
    const centro = new THREE.Vector3();
    tilo.craneo.getWorldPosition(centro);
    const frente = new THREE.Vector3(Math.sin(e.yaw), 0, Math.cos(e.yaw));
    const r = OJO_LOCAL.map((pl) => {
      const p = tilo.craneo.localToWorld(pl.clone());
      const lado = p.clone().sub(centro).setY(0);
      lado.addScaledVector(frente, -lado.dot(frente)).normalize();
      return { p, lado, frente };
    });
    cacheOjos.set(k, r);
    return r;
  };

  // ---------------------------------------------------------------- objetos que se mueven
  const tazon = crearTazon(estudio);
  scene.add(tazon.grupo);
  const aventador = crearAventador(estudio);
  aventador.matrixAutoUpdate = false;
  scene.add(aventador);
  const ajoMano = crearAjo(estudio, 0.05, false);
  ponerContorno(ajoMano, materialContorno(estudio, 2.5, false));
  scene.add(ajoMano);
  const pedacito = cajaRedonda(toon(estudio, '#F6EEDC', { mundo: false, brillo: 0.4 }), [0.06, 0.014, 0.045], 0.005);
  ponerContorno(pedacito, materialContorno(estudio, 2.5, false));
  scene.add(pedacito);

  // lágrimas (gotas aparte; no tocan la cara de Tilo)
  const matLagrima = toon(estudio, AZUL_AGUA, { mundo: false, brillo: 0.8 });
  const grupoGotas = new THREE.Group();
  scene.add(grupoGotas);
  const N_LAG = 70;
  const lagMallas = Array.from({ length: N_LAG }, () => elipsoide(matLagrima, [1, 1, 1], [0, 0, 0], grupoGotas));
  // gotas grandes de la marchanta y gotita del remolino
  const N_GOTAS = 12;
  const gotaMallas = Array.from({ length: N_GOTAS }, () => elipsoide(matLagrima, [1, 1, 1], [0, 0, 0], grupoGotas));
  const gotaRemolino = elipsoide(matLagrima, [0.016, 0.022, 0.016], [0, 0, 0], grupoGotas);
  const asoma = elipsoide(matLagrima, [0.014, 0.018, 0.01], [0, 0, 0], grupoGotas);
  ponerContorno(grupoGotas, materialContorno(estudio, 2.2, false));

  // pedacitos de cebolla que salen de la boquilla
  const matPicada = toon(estudio, '#F6EEDC', { brillo: 0.3 });
  const N_PIC = 40;
  const picadas = Array.from({ length: N_PIC }, (_, i) => {
    const m = cajaRedonda(matPicada, [0.024, 0.018, 0.022], 0.005, [0, 0, 0], scene);
    m.rotation.set(azar(i, 61) * 3, azar(i, 62) * 3, 0);
    return m;
  });
  const grupoPic = new THREE.Group();
  picadas.forEach((m) => grupoPic.add(m));
  scene.add(grupoPic);
  ponerContorno(grupoPic, materialContorno(estudio, 2, true));

  // bolitas amarillas (moléculas con azufre) y las chuecas que escupe la maquinita 1
  const matBolita = toon(estudio, '#FFD94A', { mundo: false, brillo: 0.6 });
  const matChueca = toon(estudio, '#FF9F3A', { mundo: false, brillo: 0.5 });
  const grupoBolitas = new THREE.Group();
  scene.add(grupoBolitas);
  const N_BOL = 6;
  const bolitas = Array.from({ length: N_BOL }, () => esfera(matBolita, 0.034, [0, 0, 0], grupoBolitas));
  const chuecas = Array.from({ length: N_BOL }, () => elipsoide(matChueca, [0.05, 0.022, 0.026], [0, 0, 0], grupoBolitas));
  // gotitas de jugo que escupe la capa
  const matJugo = toon(estudio, '#E9F6C8', { mundo: false, brillo: 0.6 });
  const N_JUGO = 26;
  const jugo = Array.from({ length: N_JUGO }, () => esfera(matJugo, 0.014, [0, 0, 0], grupoBolitas));
  ponerContorno(grupoBolitas, materialContorno(estudio, 2, false));

  // ---------------------------------------------------------------- gis
  const piz = crearPizarron(scene, { ancho: 0.016 });
  const grupo = (p: V3, padre: THREE.Object3D = scene) => {
    const g = new THREE.Group();
    g.position.set(...p);
    padre.add(g);
    return g;
  };
  const pz = (l: V3[][], d: [number, number], b: [number, number], o: OpcionesPieza = {}) => piz.pieza(l, d, b, o);
  const sello = (texto: string, c: V3, h: number, d: [number, number], b: [number, number], o: OpcionesPieza = {}) => piz.sello(texto, c, h, d, b, { color: AMARILLO, ...o });

  // A. capa con su cuadrícula de cajitas, en la cortina
  const capa = capaCuadricula(1.5, 0.5, 7, 3);
  const gCapa = grupo([-0.28, 1.78, ZB]);
  pz(capa.lineas, [T.capas, T.capas + 1.1], [T.n6 + 0.2, T.n6 + 0.7], { padre: gCapa, ancho: 0.018 });
  const celdaC = capa.celda(3, 1);
  const marco = (w: number, h: number): V3[][] => [
    [
      [-w / 2, -h / 2, 0],
      [w / 2, -h / 2, 0],
      [w / 2, h / 2, 0],
      [-w / 2, h / 2, 0],
      [-w / 2, -h / 2, 0],
    ],
  ];
  const gCelda = grupo([0, 0, 0]);
  pz(marco(capa.w * 0.92, capa.h * 0.9), [T.cajitas, T.cajitas + 0.3], [T.cajitas + 1.35, T.cajitas + 1.45], { padre: gCelda, color: AMARILLO, ancho: 0.02 });
  const CELDA0: V3 = [gCapa.position.x + celdaC[0], gCapa.position.y + celdaC[1], ZB + 0.01];
  const HUACAL: V3 = [-0.1, 0, -0.8];
  const aterriza = T.cajitas + 1.4;

  // B. el huacal-célula
  const gHuacal = grupo(HUACAL);
  const HW = 0.8;
  const HH = 0.48;
  const HD = 0.36;
  const borraHuacal: [number, number] = [T.rompen, T.rompen + 0.3];
  pz([...cajaGis(HW, HH, HD), ...tablitasGis(HW, HH, HD)], [aterriza, aterriza + 0.35], borraHuacal, { padre: gHuacal, ancho: 0.016 });
  pz(chispa([0, 0.02, HD / 2], [1, 0, 0], [0, 1, 0], 0.18), [aterriza, aterriza + 0.12], [aterriza + 0.4, aterriza + 0.6], { padre: gHuacal, color: AMARILLO });
  // cajón con cerrojito (a la derecha, adentro)
  const gCajon = grupo([0.22, 0.04, 0], gHuacal);
  pz(cajaGis(0.3, 0.3, 0.3), [aterriza + 0.4, aterriza + 0.8], borraHuacal, { padre: gCajon, ancho: 0.014 });
  const gCerrojo = grupo([-0.1, 0.22, 0.155], gCajon);
  pz(
    [
      [
        [-0.03, -0.02, 0],
        [0.03, -0.02, 0],
        [0.03, 0.02, 0],
        [-0.03, 0.02, 0],
        [-0.03, -0.02, 0],
      ],
      circuloXY(0, -0.045, 0.018, 10),
    ],
    [aterriza + 0.8, aterriza + 1.0],
    borraHuacal,
    { padre: gCerrojo, color: AMARILLO, ancho: 0.012 },
  );
  // maquinita 1 (engrane con manivelita) dentro del cajón
  const M1_0: V3 = [HUACAL[0] + 0.22, 0.2, HUACAL[2] + 0.16];
  const M1_1: V3 = [-0.14, 0.7, -0.84];
  const gM1 = grupo(M1_0);
  const gEngrane = grupo([0, 0, 0], gM1);
  pz(engrane(0.1, 8), [aterriza + 1.0, aterriza + 1.5], [T.n10, T.n10 + 0.4], { padre: gEngrane, ancho: 0.013 });
  const gManivela = grupo([0, 0, 0.005], gM1);
  pz(manivelita(0.1), [aterriza + 1.3, aterriza + 1.6], [T.n10, T.n10 + 0.4], { padre: gManivela, ancho: 0.013 });
  // pedazos de gis del huacal roto
  pz(chispa([0, HH / 2, HD / 2], [1, 0, 0], [0, 1, 0], 0.3), [T.rompen, T.rompen + 0.12], [T.rompen + 0.5, T.rompen + 0.8], { padre: gHuacal, color: AMARILLO });

  // C. maquinita 2 (resorte y fuelle) y las nubecitas de gas
  const M2: V3 = [0.22, 0.86, -0.88];
  const gM2 = grupo(M2);
  pz(maquina2(0.68), [T.segunda - 0.35, T.segunda + 0.15], [T.n10, T.n10 + 0.4], { padre: gM2, ancho: 0.014 });
  pz(chispa([0, 0.2, 0], [1, 0, 0], [0, 1, 0], 0.22), [T.segunda - 0.35, T.segunda - 0.25], [T.segunda + 0.3, T.segunda + 0.5], { padre: gM2, color: AMARILLO });
  // la base no trae z minúscula: ENZIMAS va con las mayúsculas propias
  sello('2', [-0.42, 1.64, -0.88], 0.16, [T.segunda, T.segunda + 0.2], [T.n10 - 0.3, T.n10]);
  pz(mayusculas('ENZIMAS', [0.08, 1.64, -0.88], 0.15), [T.segunda + 0.1, T.segunda + 0.6], [T.n10 - 0.3, T.n10], { color: AMARILLO, ancho: 0.021 });
  const BOCA_M2: V3 = [M2[0] + 0.24, M2[1] + 0.11, M2[2]];
  const N_NUBES = 5;
  const nubes = Array.from({ length: N_NUBES }, (_, i) => {
    const g = grupo([0, 0, 0]);
    const t0 = T.segunda + 0.45 + i * 0.32;
    pz(nubeGota(i === 2 ? 0.085 : 0.065), [t0, t0 + 0.25], [T.n10 - 0.4, T.n10], { padre: g, color: VERDE_GAS, ancho: 0.013 });
    return { g, t0 };
  });

  // D. el ajo y su célula (sin maquinita 2)
  const gAjo = grupo([0.22, 1.56, ZB]);
  const bAjo: [number, number] = [T.n11, T.n11 + 0.4];
  pz(mayusculas('AJO', [0, 0.47, 0], 0.17), [T.ajo, T.ajo + 0.6], bAjo, { padre: gAjo, color: AMARILLO, ancho: 0.022 });
  pz(
    [
      [
        [-0.36, -0.22, 0],
        [0.36, -0.22, 0],
        [0.36, 0.25, 0],
        [-0.36, 0.25, 0],
        [-0.36, -0.22, 0],
      ],
    ],
    [T.ajo + 0.4, T.ajo + 0.9],
    bAjo,
    { padre: gAjo },
  );
  const gAjoM1 = grupo([-0.18, 0.02, 0], gAjo);
  pz(engrane(0.08, 8), [T.ajo + 0.8, T.ajo + 1.2], bAjo, { padre: gAjoM1 });
  const gAjoM2 = grupo([0.17, -0.17, 0], gAjo);
  pz(maquina2(0.42), [T.ajo + 1.0, T.ajo + 1.5], bAjo, { padre: gAjoM2, op: 0.55 });
  pz(tache(0.34), [T.segunda2 - 0.2, T.segunda2 + 0.15], bAjo, { padre: grupo([0.17, 0.02, 0.005], gAjo), color: ROJO, ancho: 0.024 });
  pz(ajoGis(0.32), [T.ajo + 0.2, T.ajo + 0.7], bAjo, { padre: grupo([-0.55, 0.0, 0], gAjo) });

  // E. el conejito que muerde la cebolla
  const gConejo = grupo([-1.05, 1.08, ZB]);
  const bConejo: [number, number] = [T.n12 - 0.35, T.n12];
  pz(conejo(0.62), [T.n11 + 0.4, T.n11 + 1.2], bConejo, { padre: gConejo, ancho: 0.016 });
  const gLagConejo = grupo([0, 0, 0], gConejo);
  pz([gotaGis(0.04, 0.24, 0.18), gotaGis(0.035, 0.3, 0.04)], [T.morder + 0.3, T.morder + 0.5], bConejo, { padre: gLagConejo, color: AZUL_AGUA, ancho: 0.012 });
  const gCebC = grupo([-0.25, 1.24, ZB]);
  pz(cebollaGis(0.58), [T.n11 + 0.8, T.n11 + 1.5], [T.n12 - 0.3, T.n12 + 0.1], { padre: gCebC });
  pz(puf(0.07), [T.morder, T.morder + 0.2], [T.morder + 0.8, T.morder + 1.1], { padre: grupo([-0.48, 1.38, ZB + 0.01]), color: BLANCO });
  const gNubeC = grupo([-0.2, 1.35, ZB + 0.01]);
  pz(nubeGota(0.07), [T.morder + 0.1, T.morder + 0.35], [T.n12 - 0.3, T.n12], { padre: gNubeC, color: VERDE_GAS });

  // F. el reloj y la nube que crece
  const gNubeR = grupo([-0.92, 1.6, ZB]);
  const bReloj: [number, number] = [T.n13 + 0.6, T.n13 + 1.0];
  pz(nubeGota(0.09), [T.n12 + 0.3, T.n12 + 0.8], bReloj, { padre: gNubeR, color: VERDE_GAS, ancho: 0.014 });
  const gReloj = grupo([-0.38, 1.68, ZB]);
  pz(reloj(0.24), [T.n12 + 0.4, T.n12 + 1.2], bReloj, { padre: gReloj, ancho: 0.016 });
  const gManecilla = grupo([0, 0, 0.005], gReloj);
  pz(manecilla(0.2), [T.n12 + 1.0, T.n12 + 1.3], bReloj, { padre: gManecilla, color: AMARILLO, ancho: 0.018 });
  sello('30 s', [0.08, 1.8, ZB + 0.01], 0.19, [T.treinta, T.treinta + 0.5], bReloj);
  piz.sello('desde el corte', [-0.38, 2.06, ZB + 0.01], 0.085, [T.treinta + 0.4, T.treinta + 1.3], bReloj, { color: BLANCO });

  // G. la regla y las gotitas
  const REGLA: V3 = [-0.2, 0, -0.7];
  const gRegla = grupo(REGLA);
  const bRegla: [number, number] = [T.n14 + 0.6, T.n14 + 1.0];
  pz(regla(0.72, 0.09), [T.n13 + 0.6, T.n13 + 1.4], bRegla, { padre: gRegla, ancho: 0.013 });
  [0, 20, 40, 60].forEach((n, i) => piz.sello(String(n), [-0.07, n / 100 + 0.005, 0], 0.06, [T.n13 + 1.0 + i * 0.15, T.n13 + 1.3 + i * 0.15], bRegla, { padre: gRegla, color: BLANCO }));
  pz([linea([[0.09, 0.6], [0.45, 0.6]])], [T.sesenta - 0.4, T.sesenta - 0.1], bRegla, { padre: gRegla, color: AMARILLO, ancho: 0.012 });
  sello('60 cm', [0.3, 0.78, 0], 0.1, [T.sesenta, T.sesenta + 0.4], bRegla, { padre: gRegla });
  const GLOBO: V3 = [0.12, 0, -0.74];
  const gGlobo = grupo(GLOBO);
  pz(globo(0.12), [T.n13 + 0.8, T.n13 + 1.3], [T.escupe, T.escupe + 0.08], { padre: gGlobo, ancho: 0.014 });
  pz(chispa([0, 0.12, 0], [1, 0, 0], [0, 1, 0], 0.13), [T.escupe, T.escupe + 0.1], [T.escupe + 0.4, T.escupe + 0.6], { padre: gGlobo, color: AMARILLO });

  // H. el ojo enorme, sus nervios, el cable, la campana y la llave
  const OJO: V3 = [0.02, 1.62, ZB];
  const RO = 0.6;
  const gOjo = grupo(OJO);
  const bOjo: [number, number] = [T.n17 - 0.1, T.n17 + 0.4];
  const ojo = ojoLado(RO);
  const piezasOjo = [pz(ojo.lineas, [T.n14 + 0.4, T.n14 + 1.6], bOjo, { padre: gOjo, ancho: 0.02 })];
  piezasOjo.push(pz(nervios(RO), [T.nervios, T.nervios + 0.4], bOjo, { padre: grupo([0, 0, 0.005], gOjo), color: ROJO, ancho: 0.016 }));
  const CORNEA: V3 = [OJO[0] - RO * 1.12, OJO[1], ZB + 0.01];
  const nubesOjo = [0, 1, 2].map((i) => {
    const g = grupo([0, 0, 0]);
    const t0 = T.n14 + 0.9 + i * 0.35;
    pz(nubeGota(i === 0 ? 0.075 : 0.055), [t0, t0 + 0.25], [T.lavar + 0.6, T.lavar + 1.2], { padre: g, color: VERDE_GAS, ancho: 0.013 });
    return { g, t0, llega: T.cornea + i * 0.35 };
  });
  const CAMPANA: V3 = [-0.66, 0, -0.52];
  const cable: V3[] = [
    [CORNEA[0] + 0.12, OJO[1] - 0.42, ZB],
    [CORNEA[0] - 0.02, 0.6, ZB],
    [CORNEA[0] - 0.08, 0.02, ZB],
    [CORNEA[0] - 0.1, 0.02, -0.9],
    [CAMPANA[0] + 0.02, 0.02, CAMPANA[2] - 0.05],
  ];
  piezasOjo.push(pz([cable], [T.nervios + 0.3, T.n15 - 0.2], bOjo, { color: ROJO, ancho: 0.014 }));
  const gCampana = grupo(CAMPANA);
  const gCampanaCuerpo = grupo([0, 0.08, 0], gCampana);
  pz(campana(0.55), [T.n15 - 0.6, T.n15], bOjo, { padre: gCampanaCuerpo, color: AMARILLO, ancho: 0.016 });
  pz(timbre(0.55), [T.alarma, T.alarma + 0.12], [T.alarma + 1.1, T.alarma + 1.4], { padre: gCampanaCuerpo, color: AMARILLO, ancho: 0.013 });
  const LLAVE: V3 = [0.35, 0.58, -0.66];
  const gLlave = grupo(LLAVE);
  const SUBIR = 1.68;
  const IR = CORNEA[0] + 0.06 - LLAVE[0];
  pz(llaveAgua(SUBIR, IR), [T.llave - 1.1, T.llave - 0.2], bOjo, { padre: gLlave, ancho: 0.016 });
  const gManija = grupo([0, 0.12, 0.01], gLlave);
  pz(manija(0.07), [T.llave - 0.4, T.llave - 0.1], bOjo, { padre: gManija, color: AMARILLO, ancho: 0.016 });
  const gChorro = grupo([LLAVE[0] + IR + 0.04, LLAVE[1] + SUBIR - 0.13, LLAVE[2]]);
  pz(chorro(0.62), [T.lavar - 0.15, T.lavar + 0.3], [T.n16 + 1.5, T.n16 + 2.0], { padre: gChorro, color: AZUL_AGUA, ancho: 0.016 });

  // I. la respuesta
  const bResp: [number, number] = [T.n17 - 0.1, T.n17 + 0.3];
  pz(mayusculas('GAS QUE', [-0.1, 2.02, -1.0], 0.2), [T.pica - 0.05, T.pica + 0.5], bResp, { color: AMARILLO, ancho: 0.028 });
  pz(mayusculas('PICA', [-0.1, 1.72, -1.0], 0.25), [T.pica + 0.1, T.pica + 0.6], bResp, { color: AMARILLO, ancho: 0.034 });
  piz.sello('el ojo se lava', [-0.1, 1.48, -1.0], 0.09, [T.lava, T.lava + 0.9], bResp, { color: BLANCO });

  // J. trucos: viento que se lleva la nubecita; el copo junto a la cebolla
  const gCara = grupo([-0.72, 1.52, ZB]);
  pz(caraPerfil(0.7), [T.n17 + 0.3, T.n17 + 0.9], BORRA_TODO, { padre: gCara });
  const gNubeV = grupo([-0.45, 1.52, ZB + 0.01]);
  pz(nubeGota(0.07), [T.n17 + 0.5, T.n17 + 0.9], [T.aire + 1.4, T.aire + 1.9], { padre: gNubeV, color: VERDE_GAS });
  [0, 1, 2].forEach((i) => pz(vientoGis(0.55, 0.035), [T.aire + i * 0.12, T.aire + 0.5 + i * 0.12], BORRA_TODO, { padre: grupo([-0.6, 1.38 + i * 0.14, ZB]), color: '#CDE9FF' }));
  pz(cebollaGis(0.42), [T.enfriarla - 0.2, T.enfriarla + 0.4], BORRA_TODO, { padre: grupo([0.2, 1.3, ZB]) });
  pz(copo(0.13), [T.enfriarla + 0.2, T.enfriarla + 0.8], BORRA_TODO, { padre: grupo([0.52, 1.56, ZB]), color: '#CDE9FF' });

  // K. el gas que se queda visible en el remate
  const gNubeRemate = grupo([0, 0, 0]);
  const tNubeRemate = T.descongela - 0.05;
  pz([...nubeGota(0.09), ...nubeGota(0.06)], [tNubeRemate, tNubeRemate + 0.3], [R.quita + 0.4, R.quita + 1.0], { padre: gNubeRemate, color: VERDE_GAS, ancho: 0.015 });

  // todo el gis del congelado se vuelve polvo al descongelar
  for (const p of piz.piezas) if (p.borra[0] > T.descongela && p.dibuja[0] < T.descongela) p.borra = BORRA_TODO;

  // ---------------------------------------------------------------- listas de lágrimas
  const lagrimas: Lagrima[] = [];
  const chorrito = (t0: number, t1: number, lados: number[], ritmo: number, v = 1, tam = 1) => {
    for (const lado of lados) for (let t = t0 + (lado > 0 ? 0.03 : 0); t < t1; t += 1 / ritmo) lagrimas.push({ ts: t, lado, v, tam });
  };
  chorrito(2.0, 3.2, [0, 1], 13);
  chorrito(6.62, 6.8, [1], 12, 0.8);
  // la que se queda suspendida en el aire (sale justo antes del congelado)
  const TS_SUSP = T.clang - 0.26;
  lagrimas.push({ ts: TS_SUSP, lado: 1, v: 0.3, tam: 1.4 });
  lagrimas.push({ ts: T.ay - 0.35, lado: 1, v: 0.6, tam: 0.7 });
  PING.forEach((tr) => {
    if (!tr.haciaElla) chorrito(tr.t1 - 0.05, tr.t1 + 0.3, [0, 1], 14);
  });
  const SUSPENDIDA = lagrimas.findIndex((l) => l.ts === TS_SUSP);
  const edad = (ts: number, t: number) => {
    const c = CONGELADO[0];
    if (ts >= c.desde && ts < c.hasta) return t - ts;
    return tiempoMundo(t, CONGELADO) - tiempoMundo(ts, CONGELADO);
  };
  // gotas grandes de la marchanta: al llegar la nube con ella
  const gotasElla: number[] = [R.gota1, R.gota2];
  PING.slice(2).forEach((tr) => {
    if (tr.haciaElla) gotasElla.push(tr.t1 + 0.12);
  });

  // ---------------------------------------------------------------- relojes del molino
  const GIRO = 7.5; // rad/s
  const mundoA1 = tiempoMundo(R.avienta + 0.6, CONGELADO);
  const mundoB0 = tiempoMundo(R.huacal + 0.9, CONGELADO);
  const anguloManivela = (tm: number) => GIRO * (Math.min(tm, mundoA1) + Math.max(0, tm - mundoB0));
  const RITMO_PIC = 9;

  // ---------------------------------------------------------------- matrices de ayuda
  const OFF_AVENTADOR = new THREE.Matrix4().compose(new THREE.Vector3(0, -0.03, 0.01), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, 0)), new THREE.Vector3(1, 1, 1));
  const qColgado = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, 0));
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();

  // huacal de cebollas del final
  const huacalFinal = new THREE.Group();
  scene.add(huacalFinal);
  {
    const tablitas = toon(estudio, '#D7A665');
    for (const s of [-1, 1]) {
      cajaRedonda(tablitas, [0.44, 0.13, 0.024], 0.005, [0, 0.065, s * 0.16], huacalFinal);
      cajaRedonda(tablitas, [0.024, 0.13, 0.32], 0.005, [s * 0.22, 0.065, 0], huacalFinal);
    }
    const matC = toon(estudio, '#F6EEDC', { brillo: 0.5 });
    for (let i = 0; i < 14; i++) {
      const c = esfera(matC, 0.055, [(azar(i, 91) - 0.5) * 0.34, 0.12 + azar(i, 92) * 0.14 + (i > 8 ? 0.08 : 0), (azar(i, 93) - 0.5) * 0.24], huacalFinal);
      c.scale.y *= 0.9;
    }
    ponerContorno(huacalFinal, materialContorno(estudio, 3, true));
  }

  const actualizar = (cuadro: number) => {
    const t = cuadro / FPS;
    const tm = tiempoMundo(t, CONGELADO);
    estudio.u.uCongelado.value = nivelCongelado(t, CONGELADO);

    // lágrimas (evalúan a Tilo en el pasado: van antes de poner a Tilo en t)
    let k = 0;
    lagrimas.forEach((l, i) => {
      if (l.ts > t || k >= N_LAG) return;
      const a = edad(l.ts, t);
      // aparece ya fuera de la cara (no cruza la mejilla)
      if (a < 0.09 && i !== SUSPENDIDA) return;
      const o = ojosEn(l.ts)[l.lado];
      const vx = (o.lado.x * 1.05 - o.frente.x * 0.2) * l.v;
      const vz = (o.lado.z * 1.05 - o.frente.z * 0.2) * l.v;
      const vy = 1.15 * l.v;
      const y = o.p.y + vy * a - 2.9 * a * a;
      if (y < 0.02) return;
      const m = lagMallas[k++];
      m.visible = true;
      m.position.set(o.p.x + vx * a, y, o.p.z + vz * a);
      const s = 0.017 * l.tam * Math.min(1, 0.4 + a * 6);
      m.scale.set(s, s * 1.35, s);
      // la suspendida: Tilo le da un toquecito (tiembla)
      if (i === SUSPENDIDA && t > 11.89 && t < 12.3) m.position.x += 0.006 * Math.sin((t - 11.89) * 70) * (1 - rampa(t, 11.89, 12.3));
    });
    for (; k < N_LAG; k++) lagMallas[k].visible = false;

    // Tilo
    const e = ponerTilo(t);

    // tazón: en las manos, en el piso, y otra vez en las manos al final
    const m0 = manoEn(0);
    const m1 = manoEn(1);
    const enManos = m0.clone().add(m1).multiplyScalar(0.5);
    enManos.y -= 0.065;
    const piso = new THREE.Vector3(...TAZON_PISO);
    let pT: THREE.Vector3;
    if (t < 8.15) pT = enManos;
    else if (t < 8.5) pT = enManos.clone().lerp(piso, facil(rampa(t, 8.15, 8.5)));
    else if (t < R.huacal + 0.45) pT = piso;
    else pT = piso.clone().lerp(enManos, facil(rampa(t, R.huacal + 0.45, R.huacal + 0.75)));
    tazon.grupo.position.copy(pT);
    tazon.grupo.rotation.set(0, e.yaw, 0);
    if (t > 4.8 && t < 6.6) tazon.grupo.rotation.x = 0.35 * Math.sin(Math.PI * rampa(t, 4.8, 6.6));
    tazon.llenar(t > R.huacal + 0.4 ? 0.25 + 0.1 * rampa(t, R.huacal + 1.2, R.huacal + 3) : clamp(0.35 + tm / 8));

    // molino y marchanta
    const ang = anguloManivela(tm);
    puesto.manivela.rotation.x = ang;
    const perilla: V3 = [MOLINO.eje[0] + 0.1, MOLINO.eje[1] + MOLINO.radio * Math.cos(ang), MOLINO.eje[2] + MOLINO.radio * Math.sin(ang)];
    const apoyo: V3 = [0.7, 0.9 + 0.03 * Math.sin(tm * 2.1), -0.12];
    let manoDer: V3 = perilla;
    let manoIzq: V3 = apoyo;
    // el aventador: en el clavo, en la mano de Tilo, en la de ella, otra vez en el clavo
    const tomaTilo = R.avienta - 0.45;
    const leQuita = R.quita + 0.35;
    const cuelga = R.quita + 1.0;
    const manoTilo = new THREE.Vector3();
    manos[1].getWorldPosition(manoTilo);
    if (t > R.quita - 0.1 && t < R.quita + 1.6) {
      const ida = facil(rampa(t, R.quita - 0.1, leQuita));
      const alClavo = facil(rampa(t, leQuita + 0.05, cuelga));
      const vuelta = facil(rampa(t, cuelga + 0.1, R.quita + 1.6));
      // toma el aventador por la derecha de Tilo (su brazo nunca le cruza la cara)
      const q: V3 = [Math.max(0.62, manoTilo.x + 0.03), manoTilo.y + 0.02, Math.min(0.8, manoTilo.z)];
      const clavo: V3 = [CLAVO[0] + 0.02, CLAVO[1] - 0.03, CLAVO[2] + 0.06];
      manoDer = mezclaV3(mezclaV3(mezclaV3(perilla, q, ida), clavo, alClavo), perilla, vuelta);
    }
    // el huacal de cebollas: lo traen las dos manos desde la derecha
    const traeHuacal = facil(rampa(t, R.huacal - 0.6, R.huacal));
    const sueltaHuacal = facil(rampa(t, R.huacal + 0.2, R.huacal + 0.7));
    if (t > R.huacal - 0.7 && t < R.huacal + 0.8) {
      const hx = mezcla(1.25, 0.7, traeHuacal);
      const izq: V3 = [hx, 0.92, TABLA[2] - 0.22];
      const der: V3 = [hx, 0.92, TABLA[2] + 0.22];
      manoIzq = mezclaV3(mezclaV3(apoyo, izq, facil(rampa(t, R.huacal - 0.7, R.huacal - 0.5))), apoyo, sueltaHuacal);
      manoDer = mezclaV3(mezclaV3(perilla, der, facil(rampa(t, R.huacal - 0.7, R.huacal - 0.5))), perilla, sueltaHuacal);
    }
    huacalFinal.visible = t > R.huacal - 0.6;
    huacalFinal.position.set(mezcla(1.25, 0.7, traeHuacal), 0.81, TABLA[2]);
    puesto.ponerManos(manoIzq, manoDer);

    // aventador (matriz a mano)
    if (t < tomaTilo || t > cuelga) {
      aventador.matrix.compose(new THREE.Vector3(CLAVO[0], CLAVO[1] - 0.02, CLAVO[2] + 0.015), qColgado, new THREE.Vector3(1, 1, 1));
    } else if (t < leQuita) {
      aventador.matrix.multiplyMatrices(manos[1].matrixWorld, OFF_AVENTADOR);
    } else {
      aventador.matrix.compose(new THREE.Vector3(...manoDer).add(v1.set(0, 0.02, 0)), qColgado, new THREE.Vector3(1, 1, 1));
    }
    aventador.matrixWorldNeedsUpdate = true;

    // pedacitos de cebolla que salen de la boquilla (se congelan en el aire)
    let kp = 0;
    const tmFin = tm;
    const desde = Math.max(0, Math.floor((tmFin - 0.6) * RITMO_PIC));
    for (let n = desde; n <= tmFin * RITMO_PIC && kp < N_PIC; n++) {
      const te = n / RITMO_PIC;
      const girando = te < mundoA1 || te > mundoB0;
      if (!girando) continue;
      const a = tmFin - te;
      if (a < 0) continue;
      const x = MOLINO.boca[0] - 0.02 - (0.18 + azar(n, 71) * 0.15) * a;
      const z = MOLINO.boca[2] + (azar(n, 72) - 0.5) * 0.14 * a;
      const y = MOLINO.boca[1] - 0.03 - 4.9 * a * a;
      const cerca = Math.hypot(x - pT.x, z - pT.z) < 0.14;
      const fondo = cerca ? pT.y + 0.06 : 0.01;
      if (y < fondo) continue;
      const m = picadas[kp++];
      m.visible = true;
      m.position.set(x, y, z);
      m.rotation.set(azar(n, 73) * 6 + a * 8, azar(n, 74) * 6, 0);
    }
    for (; kp < N_PIC; kp++) picadas[kp].visible = false;

    // pedacito en la mano (lo despega del aire y lo ve contra el foco)
    pedacito.visible = t > 13.05 && t < 15.6;
    pedacito.position.copy(m1).add(v1.set(0, 0.035, 0));
    pedacito.rotation.set(0.3, t * 0.4, 0.2);

    // ajo: del huacal a la mano, y de vuelta al huacal (en arco)
    const tAvienta = T.n11 + 0.25;
    ajoMano.visible = t > T.ajo + 0.15 && t < tAvienta + 0.6;
    if (t < tAvienta) ajoMano.position.copy(m1).add(v1.set(0, 0.04, 0));
    else {
      const u = rampa(t, tAvienta, tAvienta + 0.6);
      v2.set(...AJO_HUACAL);
      ajoMano.position.copy(m1).lerp(v2, u);
      ajoMano.position.y += Math.sin(Math.PI * u) * 0.4;
    }

    // cortina: se baja de un jalón y sube al descongelar
    let yc: number = CORTINA.arriba;
    let punta: THREE.Vector3 | undefined;
    if (t >= 9.55 && t < 10.02) {
      yc = mezcla(CORTINA.arriba, 1.45, facil(rampa(t, 9.75, 10.02), 'entra'));
      punta = manoEn(0);
    } else if (t >= 10.02 && t < T.descongela) yc = mezcla(1.45, 0, facil(rampa(t, 10.02, T.clang), 'entra'));
    else if (t >= T.descongela) yc = mezcla(0, CORTINA.arriba, facil(rampa(t, T.descongela, T.descongela + 1.0)));
    puesto.ponerCortina(yc, punta);

    // ---------------------------------------------------------------- gis que se mueve
    // la cajita se despega del pizarrón y cae al piso (de ahí sale el huacal)
    const uC = facil(rampa(t, T.cajitas + 0.5, aterriza), 'entra');
    gCelda.position.set(mezcla(CELDA0[0], HUACAL[0], uC), mezcla(CELDA0[1], 0.1, uC) + Math.sin(Math.PI * uC) * 0.25, mezcla(CELDA0[2], HUACAL[2] + HD / 2, uC));
    // bolitas, maquinita 1, chuecas
    const ap = rampa(t, aterriza + 0.5, aterriza + 0.9);
    const ida = (t0: number) => {
      const u = rampa(t, t0, t0 + 0.4);
      const v = rampa(t, t0 + 0.4, t0 + 0.8);
      return mezcla(-0.42, -0.07, facil(u, 'entra')) - mezcla(0, 0.25, facil(v, 'sale'));
    };
    const rompe = facil(rampa(t, T.rompen, T.rompen + 0.6));
    gM1.position.set(...mezclaV3(M1_0, M1_1, rompe));
    gEngrane.rotation.z = -(t > aterriza ? (t - aterriza) * 1.6 : 0);
    gManivela.rotation.z = gEngrane.rotation.z;
    bolitas.forEach((b, i) => {
      const base: V3 = [HUACAL[0] - 0.32 + (i % 3) * 0.1, 0.06 + Math.floor(i / 3) * 0.08 + 0.015 * Math.sin(t * 3 + i), HUACAL[2] - 0.06 + (i % 2) * 0.08];
      if (i === 0 && t > 18.45 && t < 19.25) base[0] = ida(18.45);
      else if (i === 0 && t > 21.05 && t < 21.85) base[0] = ida(21.05);
      else if (i === 0) base[0] = -0.42;
      // al romperse, cada bolita va a la maquinita 1 y desaparece
      const tCome = T.cambia - 0.3 + i * 0.3;
      const hacia = facil(rampa(t, T.rompen + 0.3, tCome));
      const p = mezclaV3(base, M1_1, hacia);
      b.position.set(...p);
      b.scale.setScalar(0.034 * ap * (t < tCome ? 1 : 0) + 1e-4);
      b.visible = ap > 0 && t < tCome;
      // la chueca sale por la derecha, espera y se va a la maquinita 2
      const c = chuecas[i];
      const tSale = tCome + 0.15;
      const tVa = Math.max(T.segunda + i * 0.22, tSale + 0.3);
      const espera: V3 = [M1_1[0] + 0.17 + (i % 3) * 0.04, M1_1[1] - 0.04 + Math.floor(i / 3) * 0.07, M1_1[2] + 0.02];
      const sale = mezclaV3(M1_1, espera, facil(rampa(t, tSale, tSale + 0.3)));
      const va = mezclaV3(sale, [M2[0] - 0.02, M2[1] + 0.28, M2[2]], facil(rampa(t, tVa, tVa + 0.3), 'entra'));
      c.visible = t > tSale && t < tVa + 0.3;
      c.position.set(...va);
      c.rotation.set(0, 0, 0.6 + Math.sin(t * 5 + i) * 0.3);
    });
    // nubecitas que salen de la maquinita 2 y suben (una pasa junto a la cara de Tilo)
    const caraTilo = new THREE.Vector3();
    tilo.craneo.getWorldPosition(caraTilo);
    nubes.forEach(({ g, t0 }, i) => {
      const a = Math.max(0, t - t0);
      if (i === 2) {
        const pasa = rampa(t, t0, T.ay - 0.6);
        const sube = rampa(t, T.ay - 0.6, T.n10);
        const junto: V3 = [caraTilo.x + 0.3, caraTilo.y + 0.08, caraTilo.z + 0.05];
        const p = mezclaV3(mezclaV3(BOCA_M2, junto, facil(pasa)), [junto[0] - 0.25, 1.35, junto[2]], facil(sube));
        g.position.set(...p);
      } else g.position.set(BOCA_M2[0] + 0.05 * Math.sin(a * 2 + i) - a * 0.06 * (i % 2 ? 1 : -0.5), BOCA_M2[1] + a * 0.12, BOCA_M2[2] + 0.02 * i);
      g.scale.setScalar(Math.min(1, 0.3 + a * 2));
    });
    // conejito: brinca hacia la cebolla, muerde, y se va brincando (volteado)
    const hacia = rampa(t, T.defensa, T.morder - 0.1);
    const huye = rampa(t, T.morder + 0.7, T.n12 - 0.1);
    const brinco = (u: number, n: number) => Math.abs(Math.sin(u * Math.PI * n)) * 0.08;
    gConejo.position.set(-1.05 + 0.37 * hacia - 0.8 * huye, 1.08 + (hacia > 0 && hacia < 1 ? brinco(hacia, 3) : 0) + (huye > 0 && huye < 1 ? brinco(huye, 4) : 0), ZB);
    gConejo.scale.x = t > T.morder + 0.6 ? -1 : 1;
    gNubeC.position.set(-0.42 + 0.05 * Math.sin(t * 2), 1.45 + 0.1 * rampa(t, T.morder, T.n12), ZB + 0.01);
    // el reloj: la manecilla da media vuelta y la nube crece
    const uR = facil(rampa(t, T.n12 + 1.3, T.treinta + 0.4), 'lineal');
    gManecilla.rotation.z = -Math.PI * uR;
    gNubeR.scale.setScalar(0.6 + 0.9 * uR);
    // la capa-globo se infla; luego la fuente de gotitas
    const infla = rampa(t, T.n13 + 1.3, T.escupe);
    gGlobo.scale.set(0.7 + 0.45 * infla + 0.04 * Math.sin(t * 20) * infla, 0.7 + 0.5 * infla, 1);
    jugo.forEach((j, i) => {
      const te = T.escupe + (i / N_JUGO) * 1.9;
      const a = t - te;
      const pico = i % 4 === 0 ? 0.6 : 0.42 + azar(i, 81) * 0.16;
      const v = Math.sqrt(2 * 3.2 * (pico - 0.14));
      const y = 0.14 + v * a - 1.6 * a * a;
      j.visible = a > 0 && y > 0.04 && t < T.n14 + 0.6;
      j.position.set(GLOBO[0] + (azar(i, 82) - 0.5) * 0.18 * a, y, GLOBO[2] + 0.02);
    });
    // nubecitas que llegan a la córnea; el agua las lava
    nubesOjo.forEach(({ g, t0, llega }, i) => {
      const u = facil(rampa(t, t0, llega));
      const desdeP: V3 = [-0.9, 0.8 + i * 0.1, -0.95];
      const en: V3 = [CORNEA[0] + 0.04 + i * 0.05, CORNEA[1] + 0.12 - i * 0.14, ZB + 0.02];
      const p = mezclaV3(desdeP, en, u);
      const lava = facil(rampa(t, T.lavar - 0.2, T.lavar + 1.0), 'entra');
      g.position.set(p[0] - 0.05 * lava, p[1] - 0.6 * lava, p[2]);
    });
    // la campana suena; la manija gira; la nube del viento se va
    gCampanaCuerpo.rotation.z = t > T.alarma && t < T.alarma + 1.2 ? 0.18 * Math.sin((t - T.alarma) * 40) * (1 - rampa(t, T.alarma + 0.6, T.alarma + 1.2)) : 0;
    gManija.rotation.z = -2.6 * facil(rampa(t, T.llave, T.llave + 1.1));
    const vU = facil(rampa(t, T.aire + 0.3, T.aire + 1.5));
    gNubeV.position.set(mezcla(-0.45, 0.45, vU), 1.52 + 0.12 * vU + 0.03 * Math.sin(t * 6), ZB + 0.01);
    // el ojo se aclara cuando entra la respuesta
    // (se hace después de piz.actualizar)

    // nube de gas del remate: sube del tazón, va y viene entre los dos
    const cercaTilo = (): V3 => [caraTilo.x + 0.36, caraTilo.y + 0.06, caraTilo.z + 0.05];
    const conElla: V3 = [0.78, 1.3, 0.22];
    let pn: V3;
    if (t < R.avienta) {
      // el gas aparece junto a Tilo al descongelarse (sube un poquito del tazón)
      pn = cercaTilo();
      pn[1] -= 0.18 * (1 - facil(rampa(t, tNubeRemate, R.avienta)));
    }
    else {
      pn = cercaTilo();
      for (const tr of PING) {
        if (t < tr.t0) break;
        const u = facil(rampa(t, tr.t0, tr.t1));
        const a = tr.haciaElla ? cercaTilo() : conElla;
        const b = tr.haciaElla ? conElla : cercaTilo();
        pn = mezclaV3(a, b, u);
        pn[1] += Math.sin(Math.PI * u) * 0.15;
      }
    }
    gNubeRemate.position.set(...pn);
    gNubeRemate.scale.setScalar(1 + 0.8 * rampa(t, R.quita + 0.3, R.quita + 1.0));

    // gotas grandes de la marchanta (caen detrás del faldón sobre la tabla)
    let kg = 0;
    gotasElla.forEach((tg, i) => {
      const a = t - tg;
      if (a < 0 || a > 0.75 || kg >= N_GOTAS) return;
      const m = gotaMallas[kg++];
      m.visible = true;
      const y0 = 1.22;
      const y = y0 - 4.5 * a * a;
      const x = TABLA[0] + (i % 2 ? 0.05 : -0.04);
      const z = TABLA[2] - 0.05;
      if (y > TABLA[1] + 0.03) {
        m.position.set(x, y, z);
        m.scale.set(0.026, 0.034, 0.026);
      } else {
        // plic: se aplasta en la tabla
        const s = rampa(a, Math.sqrt((y0 - TABLA[1] - 0.03) / 4.5), 0.75);
        m.position.set(x, TABLA[1] + 0.02, z);
        m.scale.set(0.045 * (1 - s * 0.3), 0.008, 0.045 * (1 - s * 0.3));
      }
    });
    for (; kg < N_GOTAS; kg++) gotaMallas[kg].visible = false;

    // remolino escurrido: queda caído y le cuelga una gotita en la punta
    gotaRemolino.visible = t > R.escurre + 0.25;
    if (gotaRemolino.visible) {
      const f = formaRemolino(TILO.remolino, t, [0, 0, 0]);
      const pu = f.puntos[f.puntos.length - 1];
      v1.set(pu[0], pu[1], pu[2]);
      cabeza.localToWorld(v1);
      const crece = rampa(t, R.escurre + 0.25, R.escurre + 0.9);
      gotaRemolino.position.set(v1.x, v1.y - 0.025 - 0.01 * crece, v1.z);
      gotaRemolino.scale.set(0.006 + 0.012 * crece, 0.009 + 0.017 * crece, 0.006 + 0.012 * crece);
    }
    // ya le asoma una lágrima
    asoma.visible = t > R.huacal + 1.2;
    if (asoma.visible) {
      const pOjo = tilo.craneo.localToWorld(OJO_LOCAL[1].clone());
      const s = rampa(t, R.huacal + 1.2, R.huacal + 1.8);
      asoma.position.copy(pOjo);
      asoma.scale.set(0.004 + 0.01 * s, 0.006 + 0.013 * s, 0.004 + 0.008 * s);
    }

    piz.actualizar(t);
    // el ojo de gis baja de tono cuando entra la respuesta (para que se lea el sello)
    const tenue = 1 - 0.6 * rampa(t, T.pica - 0.4, T.pica);
    for (const p of piezasOjo) {
      const op = 1 - rampa(t, p.borra[0], p.borra[1]);
      p.tr.opacidad(op * tenue);
    }

    aplicarToma(cam, tomaEn(CAMARA, t), ancho / alto);
  };

  return {
    actualizar,
    desechar: () => {
      scene.clear();
    },
  };
};
