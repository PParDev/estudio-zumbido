// Resumen comentado de "El librito amarillo" (T9). Voz de Enrique Mondragón en estilo animado.
import React from 'react';
import { totalFrames } from '../../shared/narration';
import { FPS, ResumenComentado } from '../../shared/ResumenComentado';
import { narration } from '../../voiceover/LibritoAmarillo';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionLibritoAmarillo = totalFrames(narration, FPS);

export const LibritoAmarillo: React.FC = () => (
  <ResumenComentado idVoz="LibritoAmarillo" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
