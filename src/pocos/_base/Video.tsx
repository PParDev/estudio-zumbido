// Cáscara de un video del canal: junta tiempos, cámara, escena y textos en una composición de 1080 × 1920 a 30 fps.
// Capas, de abajo hacia arriba: 3D (720 × 1280) + paso de casco → OSD → negro de cámara apagada → sello → subtítulos.
import React, { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { Audio } from '@remotion/media';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
import { PasoCasco } from './PasoCasco';
import { crearLente, type Resplandor } from './lente';
import { crearTexturaLamparas, subirLamparas, type Lampara } from './luz';
import type { Camara } from './camara';
import type { Tiempos } from './tiempos';
import type { Uniformes } from './casco';
import type { Comunes } from './materiales';
import { entradasSellos, fuente, Osd, Sellos, Subtitulos, type Frase } from './Textos';

export const ANCHO = 1080;
export const ALTO = 1920;
export const ANCHO_3D = 720;
export const ALTO_3D = 1280;

export type Lugar = { grupo: THREE.Object3D; actualizar: (t: number, cam: THREE.Vector3) => void; desechar: () => void };

export type ConfigVideo = {
  /** Carpeta en public/ con mezcla.wav y palabras.json ('audio/pocos/<video>'). */
  audio: string;
  tiempos: Tiempos;
  camara: Camara;
  nLuces: number;
  crearComunes: (lamps: THREE.DataTexture) => Comunes;
  construirLugar: (c: Comunes) => Lugar;
  lamparas: (t: number) => ReadonlyArray<Lampara>;
  /** Uniformes propios por cuadro (uCam ya va puesto). */
  alPintar?: (c: Comunes, t: number, cam: THREE.PerspectiveCamera) => void;
  /** Exposición y ganancia (ruido 0–1) del video; el encendido de la cámara se aplica solo. */
  exposicion: (t: number) => number;
  ganancia: (t: number) => number;
  balance: (t: number) => [number, number, number];
  resplandor: Resplandor;
  lejos?: number | ((t: number) => number);
  cerca?: number | ((t: number) => number);
  /** Visor, espuma y demás del paso de casco. */
  casco?: (t: number) => Partial<Uniformes>;
};

const num = (x: number | ((t: number) => number) | undefined, t: number, d: number) => (typeof x === 'function' ? x(t) : (x ?? d));

export const crearVideo = (v: ConfigVideo): React.FC => {
  const T = v.tiempos;
  const sellos = T.cfg.sellos;

  const Mundo: React.FC<{ cuadro: number }> = ({ cuadro }) => {
    const { gl, scene, camera } = useThree();
    const cam = camera as THREE.PerspectiveCamera;
    const kit = useMemo(() => {
      const lamps = crearTexturaLamparas(v.nLuces);
      const comunes = v.crearComunes(lamps);
      const lugar = v.construirLugar(comunes);
      scene.add(lugar.grupo);
      scene.background = new THREE.Color(0, 0, 0);
      return { lamps, comunes, lugar, lente: crearLente(gl, scene, cam, ANCHO_3D, ALTO_3D, v.resplandor) };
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
      const t = T.tEscena(cuadro);
      const p = v.camara.pose(t);
      cam.near = num(v.cerca, t, 0.03);
      cam.far = num(v.lejos, t, 120);
      cam.fov = p.fov;
      cam.aspect = ANCHO_3D / ALTO_3D;
      cam.position.set(...p.pos);
      cam.rotation.order = 'YXZ';
      cam.rotation.set((p.pitch * Math.PI) / 180, (p.yaw * Math.PI) / 180, (p.roll * Math.PI) / 180);
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      subirLamparas(kit.lamps, v.lamparas(t), cam.position);
      (kit.comunes.uCam.value as THREE.Vector3).copy(cam.position);
      kit.comunes.uT.value = t;
      v.alPintar?.(kit.comunes, t, cam);
      kit.lugar.actualizar(t, cam.position);
      gl.toneMapping = THREE.NoToneMapping;
      const fin = kit.lente.final.uniforms;
      fin.ganancia.value = v.exposicion(t) * T.encendido(T.tVideo(cuadro));
      (fin.balance.value as THREE.Vector3).set(...v.balance(t));
      kit.lente.componer.render();
    }, 1);
    return null;
  };

  const Video: React.FC = () => {
    const cuadro = useCurrentFrame();
    const [handle] = useState(() => delayRender('Fuente (Nunito) y palabras.json'));
    const [lista, setLista] = useState(false);
    const [frases, setFrases] = useState<Frase[]>([]);
    useEffect(() => {
      const palabras = fetch(staticFile(`${v.audio}/palabras.json`))
        .then((r) => (r.ok ? (r.json() as Promise<{ frases?: Frase[] }>) : { frases: [] }))
        .then((j) => setFrases((j.frases ?? []).filter((f) => f.palabras && f.palabras.length > 0)))
        .catch(() => setFrases([]));
      Promise.all([fuente.waitUntilDone(), palabras])
        .then(() => {
          setLista(true);
          continueRender(handle);
        })
        .catch((e: unknown) => {
          throw e;
        });
    }, [handle]);

    const t = T.tEscena(cuadro);
    const enc = T.encendido(T.tVideo(cuadro));
    const negro = T.enNegro(cuadro) || cuadro >= T.cuadros;
    const audio = `${v.audio}/mezcla.wav`;
    const hayAudio = getStaticFiles().some((f) => f.name === audio);
    const entradas = frases.length > 0 ? entradasSellos(sellos, frases) : sellos.map((s) => s.entra);
    const uniformes: Uniformes = {
      semilla: T.cuadroEfectivo(cuadro),
      ganancia: v.ganancia(t) + (enc !== 1 ? Math.abs(1 - enc) * 0.4 : 0),
      movimiento: v.camara.movimiento(t),
      tiempo: t,
      ...v.casco?.(t),
    };
    return (
      <AbsoluteFill style={{ background: '#000' }}>
        {hayAudio ? <Audio src={staticFile(audio)} /> : null}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
          {lista ? (
            <PasoCasco ancho3d={ANCHO_3D} alto3d={ALTO_3D} anchoCuadro={ANCHO} altoCuadro={ALTO} cuadro={cuadro} uniformes={uniformes}>
              <ThreeCanvas width={ANCHO_3D} height={ALTO_3D} dpr={1} flat gl={{ antialias: false, powerPreference: 'high-performance' }} camera={{ fov: 100, near: 0.03, far: 120 }}>
                <Mundo cuadro={cuadro} />
              </ThreeCanvas>
            </PasoCasco>
          ) : null}
          <Osd {...T.osd(cuadro)} ancho={ANCHO} />
        </div>
        {negro ? <AbsoluteFill style={{ background: '#000' }} /> : null}
        {negro ? null : <Sellos cuadro={cuadro} sellos={sellos} entradas={entradas} />}
        <Subtitulos cuadro={cuadro} frases={frases} ancho={ANCHO} fin={T.finTexto} />
      </AbsoluteFill>
    );
  };
  return Video;
};
