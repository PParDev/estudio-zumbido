// Resumen narrado de "llego-fin". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/LlegoFin';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionLlegoFin = duracionTotal(LINES, narration);

export const LlegoFin: React.FC = () => (
  <ResumenDifuminado idVoz="LlegoFin" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} recorteAbajo={0.17} />
);
