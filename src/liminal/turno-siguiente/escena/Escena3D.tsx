// La escena 3D de "Turno siguiente" a 720 × 540: lugar + lámparas en DataTexture + cámara en mano + lente.
// Recibe el cuadro del render; todo pasa por tGuion (una sola función de tiempo) y se congela en CONGELADO.
// Módulo compartido: la prop `cinta` trae lo que cambia por versión (tiempos, cámara, lámparas, opciones del lugar).
// Sin ella sale la de 55 s (CINTA_55), tal cual.
import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
import { CONGELADO, FPS, tGuion, turnoEn } from '../tiempos';
import { focal, numeroF, pose, SENSOR_ALTO_M, type Pose } from '../camara';
import { LUZ_55, type Luz } from './luz';
import { actualizarLamparas, crearComunes, crearTexturaFija, crearTexturaLamparas, mascaras } from './materiales';
import { construirLugar, type OpcionesLugar } from './lugar';
import { crearLente } from './lente';
import { texturaHoja, texturaPlacas } from './hojas';

export const ANCHO_3D = 720;
export const ALTO_3D = 540;

/** Exageración del desenfoque respecto a la óptica real de 1/4" (la biblia pide que la cacería del AF se note). */
const DESENFOQUE = 9;
/** Exposición base de la cámara (antes de la ganancia automática). Más bajo = menos "pasillo de hospital". */
const EXPOSICION = 0.88;

/** Lo que cambia de una versión de la cinta a otra. */
export type CintaEscena = {
  fps: number;
  tGuion: (cuadro: number) => number;
  congelado: number;
  turnoEn: (t: number) => string | null;
  pose: (t: number) => Pose;
  luz: Luz;
  lugar?: OpcionesLugar;
};

export const CINTA_55: CintaEscena = { fps: FPS, tGuion, congelado: CONGELADO, turnoEn, pose, luz: LUZ_55 };

const Interior: React.FC<{ cuadro: number; familia: string; cinta: CintaEscena }> = ({ cuadro, familia, cinta }) => {
  const { gl, scene, camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const kit = useMemo(() => {
    const aniso = gl.capabilities.getMaxAnisotropy();
    const lamps = crearTexturaLamparas();
    const fija = crearTexturaFija(cinta.luz);
    const comunes = crearComunes(lamps, fija);
    const hojas = ([1, 2, 3, 4] as const).map((n) => texturaHoja(n, familia, aniso));
    const placas = texturaPlacas(familia, aniso);
    const lugar = construirLugar(comunes, { hojas, placas }, cinta.lugar);
    scene.add(lugar.grupo);
    const fondo = (comunes.uFogFar.value as THREE.Color).clone();
    const fondoApagon = (comunes.uFogDark.value as THREE.Color).clone();
    scene.background = fondo.clone();
    const lente = crearLente(gl, scene, cam, ANCHO_3D, ALTO_3D);
    return { lamps, fija, comunes, hojas, placas, lugar, lente, fondo, fondoApagon };
  }, [gl, scene, cam, familia, cinta]);

  useEffect(
    () => () => {
      scene.remove(kit.lugar.grupo);
      kit.lugar.desechar();
      kit.lente.desechar();
      kit.lamps.dispose();
      kit.fija.dispose();
      kit.hojas.forEach((t) => t.dispose());
      kit.placas.dispose();
    },
    [kit, scene],
  );

  useFrame(() => {
    const congelado = cinta.tGuion(cuadro) >= cinta.congelado;
    const t = Math.min(cinta.tGuion(cuadro), cinta.congelado);
    // cámara
    const p = cinta.pose(t);
    cam.near = 0.05;
    cam.far = 90;
    cam.fov = p.fov;
    cam.aspect = ANCHO_3D / ALTO_3D;
    cam.position.set(p.pos[0], p.pos[1], p.pos[2]);
    cam.rotation.order = 'YXZ';
    cam.rotation.set((p.pitch * Math.PI) / 180, (p.yaw * Math.PI) / 180, (p.roll * Math.PI) / 180);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    // lámparas, pantalla
    actualizarLamparas(kit.lamps, t, cinta.luz);
    kit.lugar.actualizar(t);
    (kit.comunes.uCam.value as THREE.Vector3).copy(cam.position);
    // D2: en el apagón también la niebla lejana pasa a la de zona apagada (si no, el fondo quedaría más claro que lo cerca)
    const fondo = cinta.luz.enApagon(t) ? kit.fondoApagon : kit.fondo;
    (kit.comunes.uFogFar.value as THREE.Color).copy(fondo);
    kit.comunes.uApagon.value = cinta.luz.enApagon(t) ? 1 : 0;
    (scene.background as THREE.Color).copy(fondo);
    kit.lugar.pantalla.uniforms.uSeg.value = mascaras(cinta.turnoEn(t));
    // lente: foco de la hoja de cámara; el zoom abre el diafragma
    const f = focal(p.fov);
    const dof = kit.lente.dof.cocM.uniforms;
    dof.foco.value = p.foco;
    dof.aperPx.value = (DESENFOQUE * f * f) / numeroF(p.fov) / SENSOR_ALTO_M * ALTO_3D;
    // exposición automática (curva de luz con retardo) y balance de blancos que se va moviendo, sin corregir
    const fin = kit.lente.final.uniforms;
    const cg = congelado ? Math.round(cinta.congelado * cinta.fps) : cuadro;
    fin.ganancia.value = cinta.luz.ganancia(cg) * EXPOSICION;
    const tb = t * 0.11;
    (fin.balance.value as THREE.Vector3).set(1 + 0.025 * Math.sin(tb + 1.3), 1, 1 - 0.03 * Math.sin(tb * 0.77 + 0.4));
    gl.toneMapping = THREE.NoToneMapping;
    kit.lente.componer.render();
  }, 1);

  return null;
};

export const Escena3D: React.FC<{ cuadro: number; familia: string; cinta?: CintaEscena }> = ({ cuadro, familia, cinta = CINTA_55 }) => (
  <ThreeCanvas width={ANCHO_3D} height={ALTO_3D} dpr={1} flat gl={{ antialias: false, powerPreference: 'high-performance' }} camera={{ fov: 36.4, near: 0.05, far: 90 }}>
    <Interior cuadro={cuadro} familia={familia} cinta={cinta} />
  </ThreeCanvas>
);
