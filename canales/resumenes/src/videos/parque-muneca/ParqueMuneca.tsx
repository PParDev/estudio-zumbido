// Resumen narrado de "parque-muneca". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/ParqueMuneca';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionParqueMuneca = duracionTotal(LINES, narration);

export const ParqueMuneca: React.FC = () => (
  <ResumenDifuminado idVoz="ParqueMuneca" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} recorteAbajo={0.17} />
);
