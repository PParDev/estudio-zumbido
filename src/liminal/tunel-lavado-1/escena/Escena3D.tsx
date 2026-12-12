// La escena 3D de "Túnel de lavado" a 540 × 960 (la escala el paso VHS): gasolinera, túnel y coche (y en la Parte 2
// el otro coche y tu mano), vistos por la lente de "Turno siguiente". Es la misma para las tres partes: cada parte le
// pasa `guion(cuadro)` con todo lo que pasa en ese cuadro (tipos.ts) y, si hace falta, opciones del túnel.
// Cada cuadro: se coloca el coche, se eligen las 16 lámparas más cercanas a la cámara, se calcula la luz que entra al
// coche y se pinta.
import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
import { crearLente } from '../../turno-siguiente/escena/lente';
import { suave } from '../tiempos';
import { crearComunes, N_LUCES } from './materiales';
import { construirCoche } from './coche';
import { construirTunel, type Luz, type OpcionesTunel } from './tunel';
import { construirGasolinera } from './gasolinera';
import { construirOtroCoche } from './otroCoche';
import { construirMano } from './mano';
import { desecharCaches } from './impresos';
import type { CuadroEscena } from './tipos';

export const ANCHO_3D = 540;
export const ALTO_3D = 960;
const DESENFOQUE = 1.0;

export type GuionEscena = (cuadro: number) => CuadroEscena;
type Props = { cuadro: number; familia: string; guion: GuionEscena; opciones?: OpcionesTunel; otroCoche?: boolean; mano?: boolean };

const SIN_OPCIONES: OpcionesTunel = {};

const Interior: React.FC<Props> = ({ cuadro, familia, guion, opciones = SIN_OPCIONES, otroCoche = false, mano = false }) => {
  const { gl, scene, camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const kit = useMemo(() => {
    const comunes = crearComunes();
    const aniso = gl.capabilities.getMaxAnisotropy();
    const coche = construirCoche(comunes, familia, aniso);
    const tunel = construirTunel(comunes, familia, aniso, opciones);
    const gasolinera = construirGasolinera(comunes, familia, aniso);
    const otro = otroCoche ? construirOtroCoche(comunes, familia, aniso) : null;
    const brazo = mano ? construirMano(comunes) : null;
    scene.add(coche.grupo, tunel.grupo, gasolinera.grupo);
    if (otro) scene.add(otro.grupo);
    if (brazo) coche.grupo.add(brazo.grupo);
    scene.background = new THREE.Color(0, 0, 0);
    const lente = crearLente(gl, scene, cam, ANCHO_3D, ALTO_3D);
    return { comunes, coche, tunel, gasolinera, otro, brazo, lente };
  }, [gl, scene, cam, familia, opciones, otroCoche, mano]);

  useEffect(
    () => () => {
      scene.remove(kit.coche.grupo, kit.tunel.grupo, kit.gasolinera.grupo);
      if (kit.otro) scene.remove(kit.otro.grupo);
      kit.coche.desechar();
      kit.tunel.desechar();
      kit.gasolinera.desechar();
      kit.otro?.desechar();
      kit.lente.desechar();
      desecharCaches();
    },
    [kit, scene],
  );

  useFrame(() => {
    const e = guion(cuadro);
    const t = e.t;
    const z = e.zCoche;
    const cabeceo = (e.cabeceo * Math.PI) / 180;
    kit.coche.grupo.position.set(0, 0, z);
    kit.coche.grupo.rotation.x = cabeceo;
    kit.coche.grupo.updateMatrixWorld();

    // videocámara: pose en el coche → mundo
    const p = e.pose;
    const local = new THREE.Vector3(...p.pos);
    const mundo = local.applyMatrix4(kit.coche.grupo.matrixWorld);
    gl.toneMapping = THREE.NoToneMapping;
    cam.near = 0.02;
    cam.far = 90;
    cam.fov = p.fov;
    cam.aspect = ANCHO_3D / ALTO_3D;
    cam.position.copy(mundo);
    cam.rotation.order = 'YXZ';
    cam.rotation.set((p.pitch * Math.PI) / 180 + cabeceo, (p.yaw * Math.PI) / 180, (p.roll * Math.PI) / 180);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();

    // el otro coche y su luz (va primero en el arreglo: siempre alumbra)
    let luzOtro: Luz | null = null;
    if (kit.otro) {
      kit.otro.grupo.visible = !!e.otro;
      if (e.otro) {
        kit.otro.actualizar(e.otro);
        luzOtro = kit.otro.luz(e.otro.luz);
      }
    }
    if (kit.brazo) kit.brazo.actualizar(e.mano ?? { visible: false, punta: [0, 0, 0] });

    // luces: las 16 más cercanas a la cámara (afuera solo mientras se ve afuera)
    const parpadeo = e.parpadeo;
    const candidatas: Luz[] = kit.tunel.lucesCerca(mundo.z, parpadeo);
    if (z > -6 && e.gasolinera) candidatas.push(...kit.gasolinera.luces());
    candidatas.sort((a, b) => a.pos.distanceToSquared(mundo) - b.pos.distanceToSquared(mundo));
    if (luzOtro) candidatas.unshift(luzOtro);
    const LP = kit.comunes.uLP.value as THREE.Vector4[];
    const LC = kit.comunes.uLC.value as THREE.Vector3[];
    for (let i = 0; i < N_LUCES; i++) {
      const l = candidatas[i];
      if (l) {
        LP[i].set(l.pos.x, l.pos.y, l.pos.z, l.zona === 1 ? 2 : 1);
        LC[i].copy(l.color);
      } else LC[i].set(0, 0, 0);
    }

    // luz que entra al coche: afuera poca (marquesina y caseta); adentro, el túnel y la espuma blanca
    const adentro = suave(1.0, -1.5, z);
    const cerca = Math.exp(-Math.abs(z - 8.3) / 3) * 0.25;
    const sc = e.coche.sombra;
    const oscuro = 1 - 0.35 * sc.k * Math.max(0, 1 - Math.abs(sc.pos) * 1.2);
    const int = ((0.32 + cerca) * (1 - adentro) + (0.95 + 0.25 * e.espuma) * adentro) * oscuro * (0.85 + 0.15 * parpadeo);
    (kit.comunes.uInt.value as THREE.Vector3).set(int * 0.97, int, int * 1.02);
    // vapor del túnel
    const niebla = kit.comunes.uNiebla.value as THREE.Vector4;
    niebla.set(0.012 + 0.07 * adentro, 0.013 + 0.075 * adentro, 0.015 + 0.08 * adentro, 0.006 + 0.03 * adentro);
    // el fondo del túnel (donde se acaba la geometría) se pierde en el vapor, no en negro
    (scene.background as THREE.Color).setRGB(niebla.x * adentro, niebla.y * adentro, niebla.z * adentro);
    kit.comunes.uT.value = t;
    (kit.comunes.uCam.value as THREE.Vector3).copy(cam.position);

    kit.coche.actualizar(e.coche);
    kit.tunel.actualizar(e.tunel);
    kit.gasolinera.grupo.visible = !!e.gasolinera && z > -8;
    if (e.gasolinera) kit.gasolinera.actualizar(z, e.gasolinera.ticket);

    const dof = kit.lente.dof.cocM.uniforms;
    dof.foco.value = p.foco;
    const f = 1 / Math.tan(((p.fov / 2) * Math.PI) / 180);
    dof.aperPx.value = DESENFOQUE * (e.desenfoque ?? 1) * Math.min(f * f, 30);
    const fin = kit.lente.final.uniforms;
    const exposicion = 1.15 + 0.45 * (1 - adentro);
    fin.ganancia.value = e.ganancia * exposicion;
    (fin.balance.value as THREE.Vector3).set(1 + 0.02 * Math.sin(t * 0.13), 1, 0.97 + 0.02 * Math.sin(t * 0.09 + 1));
    kit.lente.componer.render();
  }, 1);

  return null;
};

export const Escena3D: React.FC<Props> = (props) => (
  <ThreeCanvas width={ANCHO_3D} height={ALTO_3D} dpr={1} flat gl={{ antialias: false, powerPreference: 'high-performance' }} camera={{ fov: 50, near: 0.02, far: 90 }}>
    <Interior {...props} />
  </ThreeCanvas>
);
