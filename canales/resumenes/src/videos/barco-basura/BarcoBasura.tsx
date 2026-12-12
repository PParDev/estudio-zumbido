// Resumen narrado de "barco-basura". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/BarcoBasura';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionBarcoBasura = duracionTotal(LINES, narration);

export const BarcoBasura: React.FC = () => (
  <ResumenDifuminado idVoz="BarcoBasura" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
