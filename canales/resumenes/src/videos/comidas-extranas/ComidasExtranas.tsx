// Resumen narrado de "24 horas comiendo comidas extrañas". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/ComidasExtranas';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionComidasExtranas = duracionTotal(LINES, narration);

export const ComidasExtranas: React.FC = () => (
  <ResumenNarrado idVoz="ComidasExtranas" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
