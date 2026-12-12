// Resumen narrado de "bunker-lego". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/BunkerLego';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionBunkerLego = duracionTotal(LINES, narration);

export const BunkerLego: React.FC = () => (
  <ResumenDifuminado idVoz="BunkerLego" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
