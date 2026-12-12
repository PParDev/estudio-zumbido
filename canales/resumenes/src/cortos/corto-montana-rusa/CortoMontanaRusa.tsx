// Corto "¿Qué pasó?" de "minecraft-real". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoMontanaRusa';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoMontanaRusa = duracionCorto(LINES, narration);

export const CortoMontanaRusa: React.FC = () => (
  <CortoSuspenso idVoz="CortoMontanaRusa" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} />
);
