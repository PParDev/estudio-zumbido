// Corto "¿Qué pasó?" de "payaso-deep-web" (prueba del formato, 2026-12-11). Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoPayasoPuerta';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoPayasoPuerta = duracionCorto(LINES, narration);

export const CortoPayasoPuerta: React.FC = () => (
  <CortoSuspenso idVoz="CortoPayasoPuerta" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} recorteAbajo={0.17} />
);
