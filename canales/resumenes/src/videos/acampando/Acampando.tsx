// Resumen narrado de "24 horas acampando azul vs. rosa". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/Acampando';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionAcampando = duracionTotal(LINES, narration);

export const Acampando: React.FC = () => (
  <ResumenNarrado idVoz="Acampando" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
