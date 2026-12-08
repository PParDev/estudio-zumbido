// Resumen narrado de "24 horas en el auto". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/EnElAuto';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionEnElAuto = duracionTotal(LINES, narration);

export const EnElAuto: React.FC = () => (
  <ResumenNarrado idVoz="EnElAuto" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
