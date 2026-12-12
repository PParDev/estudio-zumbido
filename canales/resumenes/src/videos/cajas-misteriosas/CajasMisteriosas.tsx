// Resumen narrado de "cajas-misteriosas". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/CajasMisteriosas';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionCajasMisteriosas = duracionTotal(LINES, narration);

export const CajasMisteriosas: React.FC = () => (
  <ResumenDifuminado idVoz="CajasMisteriosas" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
