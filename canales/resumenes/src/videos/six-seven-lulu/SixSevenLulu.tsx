// Resumen narrado de "El payaso Six Seven y Lulú". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/SixSevenLulu';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionSixSevenLulu = duracionTotal(LINES, narration);

export const SixSevenLulu: React.FC = () => (
  <ResumenNarrado idVoz="SixSevenLulu" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
