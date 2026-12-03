// Junta los lugares (barco, campana, fondo) y a ti; cada cuadro les pasa su estado desde tiempos.ts.
import * as THREE from 'three';
import type { Comunes } from './materiales';
import { construirBarco } from './barco';
import { construirCampana } from './campana';
import { construirFondo } from './fondo';
import { construirCuerpo } from './cuerpo';
import { enAgua } from '../tiempos';

export const construirLugar = (c: Comunes) => {
  const grupo = new THREE.Group();
  const barco = construirBarco(c);
  const campana = construirCampana(c);
  const fondo = construirFondo(c);
  const cuerpo = construirCuerpo(c);
  grupo.add(barco.grupo, campana.grupo, fondo.grupo, cuerpo.grupo);

  return {
    grupo,
    actualizar: (t: number, cam: THREE.Vector3) => {
      const mar = enAgua(t);
      barco.grupo.visible = t < 35;
      campana.grupo.visible = !mar;
      fondo.grupo.visible = mar;
      if (!mar) {
        if (barco.grupo.visible) barco.actualizar(t);
        campana.actualizar(t);
      } else fondo.actualizar(t, cam);
      cuerpo.actualizar(t);
    },
    desechar: () => {
      barco.desechar();
      campana.desechar();
      fondo.desechar();
      cuerpo.desechar();
    },
  };
};
