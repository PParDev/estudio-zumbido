// Corto "¿Qué pasó?" de "minecraft-real". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoHospital';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoHospital = duracionCorto(LINES, narration);

export const CortoHospital: React.FC = () => (
  <CortoSuspenso idVoz="CortoHospital" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} />
);
