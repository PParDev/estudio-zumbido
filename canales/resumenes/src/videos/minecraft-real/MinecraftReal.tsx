// Resumen narrado de "Construí Minecraft en la vida real". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/MinecraftReal';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionMinecraftReal = duracionTotal(LINES, narration);

export const MinecraftReal: React.FC = () => (
  <ResumenNarrado idVoz="MinecraftReal" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
