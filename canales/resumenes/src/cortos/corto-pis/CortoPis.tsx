// Corto "¿Qué pasó?" de "piscina-caliente". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoPis';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoPis = duracionCorto(LINES, narration);

export const CortoPis: React.FC = () => (
  <CortoSuspenso idVoz="CortoPis" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} recorteAbajo={0.17} />
);
