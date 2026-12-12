// Prueba (2026-12-09): perlita con el guion "narrado con personalidad", formato difuminado y voz plancton.
// Usa las mismas tomas que ../perlita (mismos ids de frase).
import React from 'react';
import { totalFrames } from '../../shared/narration';
import { FPS } from '../../shared/ResumenComentado';
import { ResumenDifuminado } from '../../shared/ResumenDifuminado';
import { narration } from '../../voiceover/PerlitaNarrada';
import { LINES, TITULO } from './script';
import tomas from '../perlita/tomas.json';

export const duracionPerlitaNarrada = totalFrames(narration, FPS);

export const PerlitaNarrada: React.FC = () => (
  <ResumenDifuminado
    idVoz="PerlitaNarrada"
    narracion={narration}
    guion={LINES}
    titulo={TITULO}
    tomas={tomas}
    musica={{ archivo: 'musica/creditos-bucle.wav', volumen: 0.6 }}
  />
);
