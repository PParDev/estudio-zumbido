// Corto "¿Qué pasó?" de "cajas-misteriosas". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoCaca';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoCaca = duracionCorto(LINES, narration);

export const CortoCaca: React.FC = () => (
  <CortoSuspenso idVoz="CortoCaca" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} />
);
