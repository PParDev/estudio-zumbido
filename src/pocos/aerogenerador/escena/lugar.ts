// Junta los lugares (torre, góndola, afuera) y a ti; cada cuadro les pasa su estado desde tiempos.ts.
import * as THREE from 'three';
import type { Comunes } from './materiales';
import { construirTorre } from './torre';
import { construirGondola } from './gondola';
import { construirExterior } from './exterior';
import { construirCuerpo } from './cuerpo';
import { luzObstaculo, tapaPlataforma, tapaTecho } from '../tiempos';

export const construirLugar = (c: Comunes) => {
  const grupo = new THREE.Group();
  const torre = construirTorre(c);
  const gondola = construirGondola(c);
  const exterior = construirExterior(c);
  const cuerpo = construirCuerpo(c);
  grupo.add(torre.grupo, gondola.grupo, exterior.grupo, cuerpo.grupo);

  return {
    grupo,
    actualizar: (t: number, cam: THREE.Vector3) => {
      torre.ponerTapa(tapaPlataforma(t));
      const rafaga = Math.max(0, Math.sin(t * 0.9 + 1.3)) + 1.5 * Math.exp(-Math.abs(t - 71.0) * 2.0);
      gondola.actualizar(t, tapaTecho(t), rafaga * Math.sin(t * 9.0), luzObstaculo(t));
      exterior.actualizar(t, cam, t >= 50.5);
      cuerpo.actualizar(t);
    },
    desechar: () => {
      torre.desechar();
      gondola.desechar();
      exterior.desechar();
      cuerpo.desechar();
    },
  };
};
