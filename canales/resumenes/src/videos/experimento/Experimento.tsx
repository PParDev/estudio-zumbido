// Resumen narrado de "experimento". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/Experimento';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionExperimento = duracionTotal(LINES, narration);

export const Experimento: React.FC = () => (
  <ResumenDifuminado idVoz="Experimento" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
