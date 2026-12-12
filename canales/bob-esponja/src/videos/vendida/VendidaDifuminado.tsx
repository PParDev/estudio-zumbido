// "vendida" en formato difuminado con la voz plancton (Qwen3-TTS en el laptop) y el bucle de la música de cierre.
import React from 'react';
import { totalFrames } from '../../shared/narration';
import { FPS } from '../../shared/ResumenComentado';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/VendidaPlancton';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionVendidaDifuminado = totalFrames(narration, FPS);

export const VendidaDifuminado: React.FC = () => (
  <ResumenDifuminado
    idVoz="VendidaPlancton"
    narracion={narration}
    guion={LINES}
    titulo={TITULO}
    tomas={tomas}
    musica={{ archivo: 'musica/creditos-bucle.wav', volumen: 0.6 }}
  />
);
