// Resumen narrado de "en-un-barco". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/EnUnBarco';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionEnUnBarco = duracionTotal(LINES, narration);

export const EnUnBarco: React.FC = () => (
  <ResumenDifuminado idVoz="EnUnBarco" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
