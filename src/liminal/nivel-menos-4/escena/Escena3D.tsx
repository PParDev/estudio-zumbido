// La escena 3D de "Nivel −4" a 540 × 960 (la escala el paso VHS): la videocámara por la lente de "Turno siguiente".
import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
import { crearLente } from '../../turno-siguiente/escena/lente';
import { pose } from '../camara';
import { blanco, gananciaAuto, nivel, tEscena } from '../tiempos';
import { actualizarLamparas, crearTexturaLamparas } from './luz';
import { crearComunes } from './materiales';
import { construirLugar } from './lugar';

export const ANCHO_3D = 540;
export const ALTO_3D = 960;
/** Exposición por nivel (−1 … −4): la cámara abre en lo oscuro. */
const EXPOSICION = [1.2, 1.1, 1.15, 1.5];
const DESENFOQUE = 1.0;

const Interior: React.FC<{ cuadro: number; familia: string }> = ({ cuadro, familia }) => {
  const { gl, scene, camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const kit = useMemo(() => {
    const lamps = crearTexturaLamparas();
    const comunes = crearComunes(lamps);
    const lugar = construirLugar(comunes, familia, gl.capabilities.getMaxAnisotropy());
    scene.add(lugar.grupo);
    scene.background = new THREE.Color(0, 0, 0);
    const lente = crearLente(gl, scene, cam, ANCHO_3D, ALTO_3D);
    return { lamps, comunes, lugar, lente };
  }, [gl, scene, cam, familia]);

  useEffect(
    () => () => {
      scene.remove(kit.lugar.grupo);
      kit.lugar.desechar();
      kit.lente.desechar();
      kit.lamps.dispose();
    },
    [kit, scene],
  );

  useFrame(() => {
    const t = tEscena(cuadro);
    const p = pose(t);
    gl.toneMapping = THREE.NoToneMapping;
    cam.near = 0.03;
    cam.far = 60;
    cam.fov = p.fov;
    cam.aspect = ANCHO_3D / ALTO_3D;
    cam.position.set(...p.pos);
    cam.rotation.order = 'YXZ';
    cam.rotation.set((p.pitch * Math.PI) / 180, (p.yaw * Math.PI) / 180, (p.roll * Math.PI) / 180);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    actualizarLamparas(kit.lamps, t);
    kit.lugar.actualizar(t, cam);
    (kit.comunes.uCam.value as THREE.Vector3).copy(cam.position);
    const dof = kit.lente.dof.cocM.uniforms;
    dof.foco.value = p.foco;
    const f = 1 / Math.tan(((p.fov / 2) * Math.PI) / 180);
    dof.aperPx.value = DESENFOQUE * Math.min(f * f, 30);
    const fin = kit.lente.final.uniforms;
    fin.ganancia.value = gananciaAuto(t) * EXPOSICION[nivel(t) - 1] * (1 + 0.6 * blanco(t));
    (fin.balance.value as THREE.Vector3).set(1 + 0.02 * Math.sin(t * 0.13), 1, 0.97 + 0.02 * Math.sin(t * 0.09 + 1));
    kit.lente.componer.render();
  }, 1);

  return null;
};

export const Escena3D: React.FC<{ cuadro: number; familia: string }> = ({ cuadro, familia }) => (
  <ThreeCanvas width={ANCHO_3D} height={ALTO_3D} dpr={1} flat gl={{ antialias: false, powerPreference: 'high-performance' }} camera={{ fov: 55, near: 0.03, far: 60 }}>
    <Interior cuadro={cuadro} familia={familia} />
  </ThreeCanvas>
);
