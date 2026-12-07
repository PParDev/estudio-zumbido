// Vitrina de la base de dudas: cada pieza del CATALOGO.md se ve aquí, y también es el ejemplo mínimo completo de cómo
// se arma un video (escena con Tilo, cámara, congelado, gis con sello, pregunta y subtítulos). No está en src/Root.tsx:
//   npm run fijos -- DudasVitrina 0.5 3 5.5 --entrada src/dudas/_base/vitrina.tsx
// 0–2 s: mundo a color, remolino "?" · 2–4.5 s: congelado, gis y sello · 4.5–6 s: descongela, remolino "!".
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import * as THREE from 'three';
import { ALTO, ANCHO, crearVideo, FPS } from './Video';
import { aplicarToma, tomaEn, type ClaveCam } from './motor/camara';
import { nivelCongelado, tiempoMundo, type Congelado } from './motor/congelado';
import { cajaRedonda } from './motor/formas';
import type { Contexto, Montaje } from './motor/Lienzo';
import { crearEstudio, toon } from './motor/toon';
import { evaluarTilo, type Actuacion } from './tilo/actuacion';
import { POSES } from './tilo/poses';
import { crearTilo } from './tilo/Tilo';
import { anclas } from './anclas';
import { aristas, AMARILLO, crearPizarron } from './pizarron';
import { crearBascula, crearFrasco, crearLluvia, crearNube, crearPan, crearPantalla } from './piezas/objetos';
import { elefante } from './piezas/gis';

const DURACION = 6;
const CONGELADO: Congelado[] = [{ desde: 2, hasta: 4.5, entra: 0.3, sale: 0.25 }];

const TILO: Actuacion = {
  semilla: 1,
  camino: [
    { t: 0, x: 0, z: 0, yaw: 0 },
    { t: 2.4, x: 0, z: 0, yaw: 0 },
    { t: 3.6, x: 0.5, z: 0.2, yaw: 20 },
  ],
  poses: [
    { t: 0, pose: POSES.duda },
    { t: 2.2, pose: POSES.senalar },
    { t: 4.6, pose: POSES.entendio },
  ],
  remolino: [
    { t: 0, estado: 'normal' },
    { t: 0.8, estado: 'duda' },
    { t: 4.8, estado: 'entendio' },
  ],
};

const CAMARA: ClaveCam[] = [
  { t: 0, pos: [0, 1.5, 4.6], mira: [0, 0.9, 0], mm: 30 },
  { t: 2.2, pos: [0, 1.5, 4.6], mira: [0, 0.9, 0], mm: 30 },
  { t: 3.2, pos: [0.4, 1.7, 5.2], mira: [0.2, 1.3, -0.5], mm: 28 },
];

const montar = ({ scene, ancho, alto, cam }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  scene.background = new THREE.Color('#BDE3F5');
  cajaRedonda(toon(estudio, '#F4E2B8', { cuadro: 0.5, color2: '#E9CF98' }), [8, 0.1, 8], 0.02, [0, -0.05, 0], scene);

  const tilo = crearTilo(estudio);
  scene.add(tilo.grupo);
  const { manoEn } = anclas(tilo);

  // piezas de otros videos
  const nube = crearNube(estudio, scene, 0.5, 2);
  nube.position.set(-1.1, 2.6, -1.2);
  const lluvia = crearLluvia(estudio, scene, 16);
  const bascula = crearBascula(estudio);
  bascula.grupo.position.set(1.0, 0, -0.4);
  scene.add(bascula.grupo);
  const pan = crearPan(estudio);
  pan.grupo.scale.setScalar(2);
  scene.add(pan.grupo);
  const frasco = crearFrasco(estudio);
  frasco.grupo.position.set(-0.8, 0, 0.3);
  frasco.tapa.position.set(0, 0.175, 0);
  frasco.grupo.add(frasco.tapa);
  scene.add(frasco.grupo);
  const pantalla = crearPantalla(estudio, true);
  pantalla.position.set(1.4, 0, 0.5);
  scene.add(pantalla);

  // gis: un cubo, una manada de elefantes y un sello de dato
  const pizarron = crearPizarron(scene);
  pizarron.pieza(aristas([-1.1, 2.6, -1.2], 1.4), [2.3, 3.2], [4.4, 4.7], { ancho: 0.03 });
  [-0.9, -0.3].forEach((x, i) => {
    const g = new THREE.Group();
    g.position.set(x, 0.05, -1.0);
    scene.add(g);
    pizarron.pieza(elefante(0.45, i === 1), [2.5 + i * 0.2, 3.1 + i * 0.2], [4.4, 4.7], { ancho: 0.02, padre: g });
  });
  pizarron.sello('123 m', [0.2, 2.2, -1.0], 0.32, [3.0, 3.6], [4.4, 4.7], { color: AMARILLO });

  return {
    actualizar: (cuadro: number) => {
      const t = cuadro / FPS;
      const tm = tiempoMundo(t, CONGELADO);
      estudio.u.uCongelado.value = nivelCongelado(t, CONGELADO);
      tilo.aplicar(evaluarTilo(TILO, t));
      tilo.grupo.updateMatrixWorld(true);
      const p = manoEn(1);
      pan.grupo.position.set(p.x, p.y + 0.01, p.z);
      lluvia.forEach(({ m, dx, dz, fase }) => {
        const k = (tm * 1.6 + fase) % 1;
        m.position.set(nube.position.x + dx, 2.3 - k * 2.3, nube.position.z + dz);
        m.scale.set(0.022, 0.034, 0.022);
      });
      bascula.marcar(0.5 + 0.5 * Math.sin(tm * 2));
      frasco.lleno(Math.min(1, tm / DURACION));
      pizarron.actualizar(t);
      aplicarToma(cam, tomaEn(CAMARA, t), ancho / alto);
    },
    desechar: () => {
      scene.clear();
    },
  };
};

const DudasVitrina = crearVideo({
  audio: 'audio/dudas/_vitrina',
  fondo: '#BDE3F5',
  montar,
  textos: {
    pregunta: { renglones: [{ texto: '¿Cómo se arma', tam: 84 }, { texto: 'un video?', tam: 100 }], entra: 0.3, sale: 2, giro: 2.4 },
    alturas: [[0, 0.8]],
  },
});

const Raiz: React.FC = () => <Composition id="DudasVitrina" component={DudasVitrina} durationInFrames={DURACION * FPS} fps={FPS} width={ANCHO} height={ALTO} />;
registerRoot(Raiz);
