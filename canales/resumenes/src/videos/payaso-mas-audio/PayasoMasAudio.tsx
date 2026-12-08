// Versión con más audio original del resumen del payaso. Reutiliza la voz de PayasoDeepWeb (mismas frases).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/PayasoDeepWeb';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionPayasoMasAudio = duracionTotal(LINES, narration);

export const PayasoMasAudio: React.FC = () => (
  <ResumenNarrado idVoz="PayasoDeepWeb" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
