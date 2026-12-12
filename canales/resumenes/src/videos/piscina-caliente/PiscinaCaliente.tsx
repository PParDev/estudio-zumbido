// Resumen narrado de "piscina-caliente". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/PiscinaCaliente';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionPiscinaCaliente = duracionTotal(LINES, narration);

export const PiscinaCaliente: React.FC = () => (
  <ResumenDifuminado idVoz="PiscinaCaliente" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
