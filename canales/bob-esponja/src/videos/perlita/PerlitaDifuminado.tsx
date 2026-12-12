// Prueba del formato difuminado (2026-12-09) con el guion y las tomas de Perlita.tsx y la voz plancton (Qwen3-TTS).
import React from 'react';
import { totalFrames } from '../../shared/narration';
import { FPS } from '../../shared/ResumenComentado';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/PerlitaPlancton';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionPerlitaDifuminado = totalFrames(narration, FPS);

export const PerlitaDifuminado: React.FC = () => (
  <ResumenDifuminado
    idVoz="PerlitaPlancton"
    narracion={narration}
    guion={LINES}
    titulo={TITULO}
    tomas={tomas}
    musica={{ archivo: 'musica/creditos-bucle.wav', volumen: 0.6 }}
  />
);
