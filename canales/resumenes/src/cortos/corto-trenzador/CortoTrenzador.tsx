// Corto "¿Qué pasó?" de "cajas-misteriosas". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoTrenzador';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoTrenzador = duracionCorto(LINES, narration);

export const CortoTrenzador: React.FC = () => (
  <CortoSuspenso idVoz="CortoTrenzador" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} />
);
