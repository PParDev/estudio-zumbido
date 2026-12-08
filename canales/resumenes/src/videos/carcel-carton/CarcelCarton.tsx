// Resumen narrado de "24 horas en cárcel de cartón". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/CarcelCarton';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCarcelCarton = duracionTotal(LINES, narration);

export const CarcelCarton: React.FC = () => (
  <ResumenNarrado idVoz="CarcelCarton" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
