// Resumen narrado de "escolares-prohibidos". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/EscolaresProhibidos';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionEscolaresProhibidos = duracionTotal(LINES, narration);

export const EscolaresProhibidos: React.FC = () => (
  <ResumenDifuminado idVoz="EscolaresProhibidos" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
