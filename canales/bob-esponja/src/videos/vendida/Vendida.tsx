// Resumen comentado de "¡Vendida!" (T9). Voz de Enrique Mondragón en estilo animado.
import React from 'react';
import { totalFrames } from '../../shared/narration';
import { FPS, ResumenComentado } from '../../shared/ResumenComentado';
import { narration } from '../../voiceover/Vendida';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionVendida = totalFrames(narration, FPS);

export const Vendida: React.FC = () => (
  <ResumenComentado idVoz="Vendida" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
