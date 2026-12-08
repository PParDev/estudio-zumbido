// Resumen narrado de "24 horas en colegio de cartón". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/ColegioCarton';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionColegioCarton = duracionTotal(LINES, narration);

export const ColegioCarton: React.FC = () => (
  <ResumenNarrado idVoz="ColegioCarton" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
