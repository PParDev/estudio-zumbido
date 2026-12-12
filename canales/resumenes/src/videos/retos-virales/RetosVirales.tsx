// Resumen narrado de "retos-virales". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/RetosVirales';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionRetosVirales = duracionTotal(LINES, narration);

export const RetosVirales: React.FC = () => (
  <ResumenDifuminado idVoz="RetosVirales" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
