// Corto "¿Qué pasó?" de "si-lo-encuentras". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoPlaystation';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoPlaystation = duracionCorto(LINES, narration);

export const CortoPlaystation: React.FC = () => (
  <CortoSuspenso idVoz="CortoPlaystation" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} />
);
