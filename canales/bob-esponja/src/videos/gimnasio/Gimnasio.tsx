// Resumen comentado de "EL GIMNASIO DE LARRY" (T9). Voz de Enrique Mondragón en estilo animado, plantilla viva y,
// de fondo, el bucle de la música de cierre (decisión del usuario, ver CLAUDE.md).
import React from 'react';
import { totalFrames } from '../../shared/narration';
import { FPS, ResumenComentado } from '../../shared/ResumenComentado';
import { narration } from '../../voiceover/Gimnasio';
import { LINES, TITULO } from './script';
import tomas from './tomas.json';

export const duracionGimnasio = totalFrames(narration, FPS);

export const Gimnasio: React.FC = () => (
  <ResumenComentado
    idVoz="Gimnasio"
    narracion={narration}
    guion={LINES}
    titulo={TITULO}
    tomas={tomas}
    musica={{ archivo: 'musica/creditos-bucle.wav', volumen: 0.6 }}
  />
);
