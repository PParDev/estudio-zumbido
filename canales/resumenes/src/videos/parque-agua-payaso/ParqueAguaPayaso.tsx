// Resumen narrado de "parque-agua-payaso". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/ParqueAguaPayaso';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionParqueAguaPayaso = duracionTotal(LINES, narration);

export const ParqueAguaPayaso: React.FC = () => (
  <ResumenDifuminado idVoz="ParqueAguaPayaso" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} recorteAbajo={0.17} />
);
