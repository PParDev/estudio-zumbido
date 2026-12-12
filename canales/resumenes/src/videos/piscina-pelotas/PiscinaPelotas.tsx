// Resumen narrado de "piscina-pelotas". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/PiscinaPelotas';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionPiscinaPelotas = duracionTotal(LINES, narration);

export const PiscinaPelotas: React.FC = () => (
  <ResumenDifuminado idVoz="PiscinaPelotas" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
