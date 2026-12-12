// Resumen narrado de "juego-mesa-piscinas". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/JuegoMesaPiscinas';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionJuegoMesaPiscinas = duracionTotal(LINES, narration);

export const JuegoMesaPiscinas: React.FC = () => (
  <ResumenDifuminado idVoz="JuegoMesaPiscinas" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
