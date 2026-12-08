// Resumen narrado de "El payaso Six Seven". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/PayasoSixSeven';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionPayasoSixSeven = duracionTotal(LINES, narration);

export const PayasoSixSeven: React.FC = () => (
  <ResumenNarrado idVoz="PayasoSixSeven" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
