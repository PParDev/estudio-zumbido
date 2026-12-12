// Corto "¿Qué pasó?" de "hija-muneca". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoMunecaCaja';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoMunecaCaja = duracionCorto(LINES, narration);

export const CortoMunecaCaja: React.FC = () => (
  <CortoSuspenso idVoz="CortoMunecaCaja" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} />
);
