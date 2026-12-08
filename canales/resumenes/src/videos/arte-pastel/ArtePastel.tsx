// Resumen narrado de "El mejor arte de pastel gana". Voz de prueba: plancton (Qwen3-TTS local).
import React from 'react';
import { duracionTotal } from '../../shared/guion';
import { ResumenNarrado } from '../../shared/ResumenNarrado';
import { narration } from '../../voiceover/ArtePastel';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionArtePastel = duracionTotal(LINES, narration);

export const ArtePastel: React.FC = () => (
  <ResumenNarrado idVoz="ArtePastel" narracion={narration} guion={LINES} titulo={TITULO} tomas={tomas} />
);
