// Corto "¿Qué pasó?" de "carcel-carton". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoCarcelVuelta';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoCarcelVuelta = duracionCorto(LINES, narration);

export const CortoCarcelVuelta: React.FC = () => (
  <CortoSuspenso idVoz="CortoCarcelVuelta" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} />
);
