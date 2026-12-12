// Resumen narrado de "cajas-navidad". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/CajasNavidad';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCajasNavidad = duracionTotal(LINES, narration);

export const CajasNavidad: React.FC = () => (
  <ResumenDifuminado idVoz="CajasNavidad" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
