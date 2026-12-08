// Resumen narrado de "Si lo encuentras, es tuyo". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/SiLoEncuentras';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionSiLoEncuentras = duracionTotal(LINES, narration);

export const SiLoEncuentras: React.FC = () => (
  <ResumenNarrado idVoz="SiLoEncuentras" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
