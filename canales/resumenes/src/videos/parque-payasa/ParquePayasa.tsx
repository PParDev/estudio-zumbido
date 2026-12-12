// Resumen narrado de "parque-payasa". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/ParquePayasa';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionParquePayasa = duracionTotal(LINES, narration);

export const ParquePayasa: React.FC = () => (
  <ResumenDifuminado idVoz="ParquePayasa" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} recorteAbajo={0.17} />
);
