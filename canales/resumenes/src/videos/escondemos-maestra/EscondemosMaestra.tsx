// Resumen narrado de "Nos escondemos de la maestra". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/EscondemosMaestra';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionEscondemosMaestra = duracionTotal(LINES, narration);

export const EscondemosMaestra: React.FC = () => (
  <ResumenNarrado idVoz="EscondemosMaestra" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
