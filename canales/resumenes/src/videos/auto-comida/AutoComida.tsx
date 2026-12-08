// Resumen narrado de "24 horas comiendo sin bajarse del auto". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/AutoComida';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionAutoComida = duracionTotal(LINES, narration);

export const AutoComida: React.FC = () => (
  <ResumenNarrado idVoz="AutoComida" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
