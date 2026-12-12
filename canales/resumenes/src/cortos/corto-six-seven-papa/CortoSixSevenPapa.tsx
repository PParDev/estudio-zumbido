// Corto "¿Qué pasó?" de "payaso-six-seven". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoSixSevenPapa';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoSixSevenPapa = duracionCorto(LINES, narration);

export const CortoSixSevenPapa: React.FC = () => (
  <CortoSuspenso idVoz="CortoSixSevenPapa" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} />
);
