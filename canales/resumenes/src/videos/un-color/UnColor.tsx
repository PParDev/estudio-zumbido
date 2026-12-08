// Resumen narrado de "24 horas viviendo de un color". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/UnColor';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionUnColor = duracionTotal(LINES, narration);

export const UnColor: React.FC = () => (
  <ResumenNarrado idVoz="UnColor" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
