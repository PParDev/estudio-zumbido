// Primer video: resumen comentado de "Espátula malvada" (T9). Voz de Enrique Mondragón en estilo natural.
import React from 'react';
import { totalFrames } from '../../shared/narration';
import { FPS, ResumenComentado } from '../../shared/ResumenComentado';
import { narration } from '../../voiceover/EspatulaMalvada';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionEspatulaMalvada = totalFrames(narration, FPS);

export const EspatulaMalvada: React.FC = () => (
  <ResumenComentado idVoz="EspatulaMalvada" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
