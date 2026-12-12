// OSD de la videocámara a cuadro completo (1080 × 1920), con la fuente de mapa de bits de Beto (cinta/fuente.ts).
// "Túnel de lavado · Parte 1": `CINTA 1/3` junto a la fecha; la hora se queda en 02:21 dentro del túnel.
// Va quemado en la cinta: corre con el tiempo de la historia (también en el adelanto y hacia atrás en el REW).
// Zonas seguras: nada arriba de 180 px; el karaoke ocupa ~246–414; la fila de abajo queda en 1520, arriba de la
// franja de botones de las apps, y la fecha va junto a la hora (lejos de la columna de botones de la derecha).
import React from 'react';
import { ANCHO_PILA, anchoTexto, celdasPila, celdasTexto, type Celda, trazo } from '../turno-siguiente/cinta/fuente';
import { CINTA, FECHA, hora, PARTE, TITULO } from './tiempos';

const BLANCO = '#ecebe6';

/** celdasTexto con Ú (U con acento encima: la fuente del OSD no lo trae). */
const celdas = (txt: string): Celda[] => {
  const out = celdasTexto(txt.replace(/Ú/g, 'U'));
  [...txt].forEach((ch, k) => {
    if (ch === 'Ú') out.push([k * 6 + 2, -2], [k * 6 + 3, -3]);
  });
  return out;
};

const Mapa: React.FC<{ txt?: string; c?: Celda[]; x: number; y: number; p: number }> = ({ txt, c, x, y, p }) => {
  const cs = c ?? celdas(txt ?? '');
  const contorno = Math.max(2, Math.round(p / 2));
  return (
    <>
      <path d={trazo(cs, x, y, p, contorno)} fill="#000" />
      <path d={trazo(cs, x, y, p)} fill={BLANCO} />
    </>
  );
};

const P = 5;
const MX = 70;
export const Y_ARRIBA = 190;
const Y_ABAJO = 1520;

/** Lo que cambia de una parte a otra (la Parte 2 pasa el suyo). */
export type DatosOsd = { cinta: string; hora: (t: number) => string; titulo: { desde: number; hasta: number; texto: string } | null; parte: { desde: number; texto: string } };
const DATOS_PARTE_1: DatosOsd = { cinta: CINTA, hora, titulo: TITULO, parte: PARTE };

export const Osd: React.FC<{ t: number; ancho: number; alto: number; tVideo: number; soloParte?: boolean; datos?: DatosOsd }> = ({ t, ancho, alto, tVideo, soloParte, datos = DATOS_PARTE_1 }) => {
  const { cinta: CINTA_D, titulo: TITULO_D, parte: PARTE_D } = datos;
  const parte = tVideo >= PARTE_D.desde ? <Mapa txt={PARTE_D.texto} x={Math.round((ancho - anchoTexto(PARTE_D.texto) * 4) / 2)} y={1100} p={4} /> : null;
  if (soloParte) {
    return (
      <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} style={{ position: 'absolute', left: 0, top: 0 }} shapeRendering="crispEdges">
        {parte}
      </svg>
    );
  }
  const h = datos.hora(t);
  const tituloVisible = TITULO_D !== null && t >= TITULO_D.desde && t < TITULO_D.hasta;
  const pt = 10;
  return (
    <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} style={{ position: 'absolute', left: 0, top: 0 }} shapeRendering="crispEdges">
      <Mapa txt="* REC" x={MX} y={Y_ARRIBA} p={P} />
      <Mapa c={celdasPila(2)} x={ancho - MX - ANCHO_PILA * P} y={Y_ARRIBA} p={P} />
      <Mapa txt={`${h}  ${FECHA}  ${CINTA_D}`} x={MX} y={Y_ABAJO} p={P} />
      {tituloVisible && TITULO_D ? <Mapa txt={TITULO_D.texto} x={Math.round((ancho - anchoTexto(TITULO_D.texto) * pt) / 2)} y={600} p={pt} /> : null}
    </svg>
  );
};
