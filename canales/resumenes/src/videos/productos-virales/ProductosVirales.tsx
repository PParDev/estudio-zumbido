// Resumen narrado de "100 productos virales de internet". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/ProductosVirales';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionProductosVirales = duracionTotal(LINES, narration);

export const ProductosVirales: React.FC = () => (
  <ResumenNarrado idVoz="ProductosVirales" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
