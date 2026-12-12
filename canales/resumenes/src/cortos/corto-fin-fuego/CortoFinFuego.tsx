// Corto "¿Qué pasó?" de "llego-fin". Voz de prueba: plancton (Qwen3-TTS).
import React from 'react';
import { CortoSuspenso, duracionCorto } from '../../shared/CortoSuspenso';
import { narration } from '../../voiceover/CortoFinFuego';
import { LINES, PREGUNTA, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCortoFinFuego = duracionCorto(LINES, narration);

export const CortoFinFuego: React.FC = () => (
  <CortoSuspenso idVoz="CortoFinFuego" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} pregunta={PREGUNTA} recorteAbajo={0.17} />
);
