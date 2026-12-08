// Resumen narrado de "Espiamos al payaso Six Seven". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/EspiamosPayaso';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionEspiamosPayaso = duracionTotal(LINES, narration);

export const EspiamosPayaso: React.FC = () => (
  <ResumenNarrado idVoz="EspiamosPayaso" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
