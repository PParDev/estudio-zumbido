// Resumen narrado de "casamiento-muneca". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/CasamientoMuneca';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCasamientoMuneca = duracionTotal(LINES, narration);

export const CasamientoMuneca: React.FC = () => (
  <ResumenDifuminado idVoz="CasamientoMuneca" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} recorteAbajo={0.17} />
);
