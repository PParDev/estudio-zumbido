// Resumen narrado de "dormirse". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/Dormirse';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionDormirse = duracionTotal(LINES, narration);

export const Dormirse: React.FC = () => (
  <ResumenDifuminado idVoz="Dormirse" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
