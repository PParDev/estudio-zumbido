// Resumen comentado de "PERLITA EN EL CENTRO COMERCIAL" (T9). Voz de Enrique Mondragón en estilo animado, plantilla viva y,
// de fondo, el bucle de la música de cierre (decisión del usuario, ver CLAUDE.md).
import React from 'react';
import { totalFrames } from '../../shared/narration';
import { FPS, ResumenComentado } from '../../shared/ResumenComentado';
import { narration } from '../../voiceover/Perlita';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionPerlita = totalFrames(narration, FPS);

export const Perlita: React.FC = () => (
  <ResumenComentado
    idVoz="Perlita"
    narracion={narration}
    guion={LINES}
    titulo={TITULO}
    tomas={tomas}
    musica={{ archivo: 'musica/creditos-bucle.wav', volumen: 0.6 }}
  />
);
