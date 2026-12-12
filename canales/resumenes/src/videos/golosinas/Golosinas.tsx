// Resumen narrado de "golosinas". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/Golosinas';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionGolosinas = duracionTotal(LINES, narration);

export const Golosinas: React.FC = () => (
  <ResumenDifuminado idVoz="Golosinas" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
