// La escena 3D de "Arriba de un aerogenerador" a 720 × 1280 (vertical; el paso de casco la curva y la escala a
// 1080 × 1920). Base: src/liminal/cliente-detras/escena/Escena3D.tsx, sin cámara de seguridad ni profundidad de campo.
import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
import { crearLente } from './lente';
import { pose } from '../camara';
import { exposicion, exterior, tEscena, tVideo } from '../tiempos';
import { actualizarLamparas, crearTexturaLamparas } from './luz';
import { crearComunes } from './materiales';
import { construirLugar } from './lugar';

export const ANCHO_3D = 720;
export const ALTO_3D = 1280;

const Mundo: React.FC<{ cuadro: number }> = ({ cuadro }) => {
  const { gl, scene, camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const kit = useMemo(() => {
    const lamps = crearTexturaLamparas();
    const comunes = crearComunes(lamps);
    const lugar = construirLugar(comunes);
    scene.add(lugar.grupo);
    scene.background = new THREE.Color(0, 0, 0);
    const lente = crearLente(gl, scene, cam, ANCHO_3D, ALTO_3D);
    return { lamps, comunes, lugar, lente };
  }, [gl, scene, cam]);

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
    const ext = exterior(t);
    actualizarLamparas(kit.lamps, p.pos, t);
    kit.comunes.uExt.value = ext;
    cam.near = ext > 0 ? 0.05 : 0.03;
    cam.far = ext > 0 ? 9000 : 400;
    cam.fov = p.fov;
    cam.aspect = ANCHO_3D / ALTO_3D;
    cam.position.set(...p.pos);
    cam.rotation.order = 'YXZ';
    cam.rotation.set((p.pitch * Math.PI) / 180, (p.yaw * Math.PI) / 180, (p.roll * Math.PI) / 180);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    (kit.comunes.uCam.value as THREE.Vector3).copy(cam.position);
    kit.lugar.actualizar(t, cam.position);
    gl.toneMapping = THREE.NoToneMapping;
    const fin = kit.lente.final.uniforms;
    fin.ganancia.value = exposicion(t, tVideo(cuadro));
    // balance de blancos automático: casi neutro, un poco frío en la torre y cálido afuera
    (fin.balance.value as THREE.Vector3).set(1 + 0.03 * ext, 1, 1.02 - 0.05 * ext);
    kit.lente.componer.render();
  }, 1);

  return null;
};

export const Escena3D: React.FC<{ cuadro: number }> = ({ cuadro }) => (
  <ThreeCanvas width={ANCHO_3D} height={ALTO_3D} dpr={1} flat gl={{ antialias: false, powerPreference: 'high-performance' }} camera={{ fov: 100, near: 0.03, far: 400 }}>
    <Mundo cuadro={cuadro} />
  </ThreeCanvas>
);
