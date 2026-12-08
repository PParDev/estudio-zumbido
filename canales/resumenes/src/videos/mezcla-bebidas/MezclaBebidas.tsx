// Resumen narrado de "Mezclamos todas las bebidas del mundo". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/MezclaBebidas';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionMezclaBebidas = duracionTotal(LINES, narration);

export const MezclaBebidas: React.FC = () => (
  <ResumenNarrado idVoz="MezclaBebidas" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
