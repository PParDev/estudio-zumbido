// Resumen narrado de "mansion-payaso". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/MansionPayaso';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionMansionPayaso = duracionTotal(LINES, narration);

export const MansionPayaso: React.FC = () => (
  <ResumenDifuminado idVoz="MansionPayaso" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} recorteAbajo={0.17} />
);
