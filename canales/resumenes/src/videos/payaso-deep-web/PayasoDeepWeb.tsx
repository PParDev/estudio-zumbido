// Resumen narrado de "Compré un payaso en la deep web". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal, FPS } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/PayasoDeepWeb';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionPayasoDeepWeb = duracionTotal(LINES, narration);
export { FPS };

export const PayasoDeepWeb: React.FC = () => (
  <ResumenNarrado idVoz="PayasoDeepWeb" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
