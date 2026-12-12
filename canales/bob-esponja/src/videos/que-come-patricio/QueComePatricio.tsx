// Resumen comentado de "¿Qué está comiendo Patricio?" (T9). Voz de Enrique Mondragón en estilo animado.
import React from 'react';
import { totalFrames } from '../../shared/narration';
import { FPS, ResumenComentado } from '../../shared/ResumenComentado';
import { narration } from '../../voiceover/QueComePatricio';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionQueComePatricio = totalFrames(narration, FPS);

export const QueComePatricio: React.FC = () => (
  <ResumenComentado idVoz="QueComePatricio" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
