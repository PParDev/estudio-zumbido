// Resumen narrado de "payasa-futuro". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/PayasaFuturo';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionPayasaFuturo = duracionTotal(LINES, narration);

export const PayasaFuturo: React.FC = () => (
  <ResumenDifuminado idVoz="PayasaFuturo" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} recorteAbajo={0.17} />
);
