// Resumen narrado de "24 horas en casa sobre el agua". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/CasaAgua';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCasaAgua = duracionTotal(LINES, narration);

export const CasaAgua: React.FC = () => (
  <ResumenNarrado idVoz="CasaAgua" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
