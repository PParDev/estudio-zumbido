// La escena 3D de "Cliente detrás" a 540 × 960 (vertical, la escala el paso VHS a 1080 × 1920).
// Cada cuadro: render a textura de la cámara de seguridad que enseña el monitor (capas 0 + 1: con "tú" y Alguien),
// luego la videocámara (capas 0 + 2: sin ellos, con la pantalla) por la lente de "Turno siguiente" (DOF del foco de
// la hoja de cámara + resplandor solo de lo rojo + exposición automática).
import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
import { crearLente } from '../../turno-siguiente/escena/lente';
import { pose } from '../camara';
import { gananciaAuto, hora, tEscena } from '../tiempos';
import { actualizarLamparas, crearTexturaLamparas } from './luz';
import { crearComunes } from './materiales';
import { construirLugar, CAPA_VIDEO } from './lugar';
import { crearEtiqueta, texturaHoja } from './hojas';

export const ANCHO_3D = 540;
export const ALTO_3D = 960;
const EXPOSICION = 0.82;
const DESENFOQUE = 1.2;

const Interior: React.FC<{ cuadro: number; familia: string }> = ({ cuadro, familia }) => {
  const { gl, scene, camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const kit = useMemo(() => {
    const lamps = crearTexturaLamparas();
    const comunes = crearComunes(lamps);
    const hoja = texturaHoja(familia, gl.capabilities.getMaxAnisotropy());
    const lugar = construirLugar(comunes, hoja);
    scene.add(lugar.grupo);
    scene.background = new THREE.Color(0, 0, 0);
    const seg = new THREE.WebGLRenderTarget(320, 240, { type: THREE.HalfFloatType });
    const etiqueta = crearEtiqueta();
    lugar.pantalla.uniforms.tSeg.value = seg.texture;
    lugar.pantalla.uniforms.tEtiqueta.value = etiqueta.tex;
    cam.layers.enable(CAPA_VIDEO);
    const lente = crearLente(gl, scene, cam, ANCHO_3D, ALTO_3D);
    return { lamps, comunes, hoja, lugar, seg, etiqueta, lente };
  }, [gl, scene, cam, familia]);

  useEffect(
    () => () => {
      scene.remove(kit.lugar.grupo);
      kit.lugar.desechar();
      kit.lente.desechar();
      kit.lamps.dispose();
      kit.hoja.dispose();
      kit.seg.dispose();
      kit.etiqueta.tex.dispose();
    },
    [kit, scene],
  );

  useFrame(() => {
    const t = tEscena(cuadro);
    const p = pose(t);
    actualizarLamparas(kit.lamps, t);
    kit.lugar.actualizar(t, p);
    gl.toneMapping = THREE.NoToneMapping;

    // 1. cámara de seguridad → textura del monitor
    const n = kit.lugar.camaraMonitor(t);
    const sc = kit.lugar.seguridad[n];
    (kit.comunes.uCam.value as THREE.Vector3).copy(sc.position);
    gl.setRenderTarget(kit.seg);
    gl.clear();
    gl.render(scene, sc);
    gl.setRenderTarget(null);
    kit.etiqueta.poner(n, hora(t));
    const u = kit.lugar.pantalla.uniforms;
    u.uSemilla.value = Math.round(t * 30) % 997;
    // clic del cambio de cámara: 2 cuadros de nieve
    const antes = kit.lugar.camaraMonitor(t - 2 / 30);
    u.uCambio.value = antes !== n ? 0.8 : 0;

    // 2. videocámara
    cam.near = 0.03;
    cam.far = 60;
    cam.fov = p.fov;
    cam.aspect = ANCHO_3D / ALTO_3D;
    cam.position.set(...p.pos);
    cam.rotation.order = 'YXZ';
    cam.rotation.set((p.pitch * Math.PI) / 180, (p.yaw * Math.PI) / 180, (p.roll * Math.PI) / 180);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    (kit.comunes.uCam.value as THREE.Vector3).copy(cam.position);
    const dof = kit.lente.dof.cocM.uniforms;
    dof.foco.value = p.foco;
    // f ∝ 1/tan(fov/2): con zoom el desenfoque crece con f²
    const f = 1 / Math.tan(((p.fov / 2) * Math.PI) / 180);
    dof.aperPx.value = DESENFOQUE * f * f;
    const fin = kit.lente.final.uniforms;
    fin.ganancia.value = gananciaAuto(t) * EXPOSICION;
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
