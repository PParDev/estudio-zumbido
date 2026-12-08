// Resumen narrado de "La hija de la muñeca". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/HijaMuneca';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionHijaMuneca = duracionTotal(LINES, narration);

export const HijaMuneca: React.FC = () => (
  <ResumenNarrado idVoz="HijaMuneca" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
