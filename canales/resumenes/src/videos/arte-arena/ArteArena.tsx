// Resumen narrado de "El mejor arte con arena gana". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/ArteArena';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionArteArena = duracionTotal(LINES, narration);

export const ArteArena: React.FC = () => (
  <ResumenDifuminado idVoz="ArteArena" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
