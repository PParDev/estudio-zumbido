// Corto "¿Qué pasó?" de "mezcla-bebidas". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoMoana';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoMoana = duracionCorto(LINES, narration);

export const CortoMoana: React.FC = () => (
  <CortoSuspenso idVoz="CortoMoana" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} />
);
