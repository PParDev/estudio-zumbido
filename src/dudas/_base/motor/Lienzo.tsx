// Lienzo 3D del motor de caricatura de `dudas`: un ThreeCanvas de Remotion a tamaño completo (sin lente ni paso de
// cámara; base técnica: src/pocos/aerogenerador/escena/Escena3D.tsx). La escena se arma una vez con `montar` y cada
// cuadro se pinta con `actualizar(cuadro)`, que debe depender solo del número de cuadro.
import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';

export type Contexto = { gl: THREE.WebGLRenderer; scene: THREE.Scene; cam: THREE.PerspectiveCamera; ancho: number; alto: number };
export type Montaje = { actualizar: (cuadro: number) => void; desechar: () => void };

const Mundo: React.FC<{ cuadro: number; ancho: number; alto: number; montar: (c: Contexto) => Montaje }> = ({ cuadro, ancho, alto, montar }) => {
  const { gl, scene, camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const m = useMemo(() => montar({ gl, scene, cam, ancho, alto }), [gl, scene, cam, ancho, alto, montar]);
  useEffect(() => () => m.desechar(), [m]);
  useFrame(() => {
    gl.toneMapping = THREE.NoToneMapping;
    cam.aspect = ancho / alto;
    m.actualizar(cuadro);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    gl.render(scene, cam);
  }, 1);
  return null;
};

export const Lienzo: React.FC<{ cuadro: number; ancho: number; alto: number; montar: (c: Contexto) => Montaje }> = ({ cuadro, ancho, alto, montar }) => (
  <ThreeCanvas width={ancho} height={alto} dpr={1} flat gl={{ antialias: true, powerPreference: 'high-performance' }} camera={{ fov: 40, near: 0.05, far: 80 }}>
    <Mundo cuadro={cuadro} ancho={ancho} alto={alto} montar={montar} />
  </ThreeCanvas>
);
