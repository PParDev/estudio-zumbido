// Resumen narrado de "saltar". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/Saltar';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionSaltar = duracionTotal(LINES, narration);

export const Saltar: React.FC = () => (
  <ResumenDifuminado idVoz="Saltar" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
