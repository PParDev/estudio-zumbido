// Corto "¿Qué pasó?" de "arte-pastel". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoPastelCerdo';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoPastelCerdo = duracionCorto(LINES, narration);

export const CortoPastelCerdo: React.FC = () => (
  <CortoSuspenso idVoz="CortoPastelCerdo" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} />
);
