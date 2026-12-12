// Resumen narrado de "Abriendo productos virales de internet". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/AbriendoVirales';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionAbriendoVirales = duracionTotal(LINES, narration);

export const AbriendoVirales: React.FC = () => (
  <ResumenDifuminado idVoz="AbriendoVirales" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
