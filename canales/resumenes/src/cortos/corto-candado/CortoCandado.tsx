// Corto "¿Qué pasó?" de "escondemos-maestra". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoCandado';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoCandado = duracionCorto(LINES, narration);

export const CortoCandado: React.FC = () => (
  <CortoSuspenso idVoz="CortoCandado" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} />
);
