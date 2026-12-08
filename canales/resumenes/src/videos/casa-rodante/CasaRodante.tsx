// Resumen narrado de "24 horas en casa rodante". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/CasaRodante';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCasaRodante = duracionTotal(LINES, narration);

export const CasaRodante: React.FC = () => (
  <ResumenNarrado idVoz="CasaRodante" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
