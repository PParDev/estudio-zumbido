// Resumen comentado de "Bob Esponja fotocopiado" (T9). Voz de Enrique Mondragón en estilo animado.
import React from 'react';
import { totalFrames } from '../../shared/narration';
import { FPS, ResumenComentado } from '../../shared/ResumenComentado';
import { narration } from '../../voiceover/Fotocopiado';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionFotocopiado = totalFrames(narration, FPS);

export const Fotocopiado: React.FC = () => (
  <ResumenComentado idVoz="Fotocopiado" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
