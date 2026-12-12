// Resumen narrado de "fiestas". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/Fiestas';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionFiestas = duracionTotal(LINES, narration);

export const Fiestas: React.FC = () => (
  <ResumenDifuminado idVoz="Fiestas" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
