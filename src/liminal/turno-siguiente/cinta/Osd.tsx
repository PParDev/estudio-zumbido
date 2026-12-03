// OSD de la videocámara y generador de títulos. Va ENCIMA del paso VHS (no lo deforma el barril ni la viñeta) y todo
// en blanco/gris con contorno negro (D8: el único rojo de la cinta son los dígitos de la pantalla).
// Coordenadas: el cuadro 4:3 de 1080 × 810. En las lecturas la hoja ocupa 27–73 % del ancho y 10–90 % del alto
// (hoja-de-camara.md), así que REC, pila, hora y fecha van en las esquinas, fuera de ese rectángulo.
import React from 'react';
import { type CambioOsd, type ConfigCinta, leerOsd } from './config';
import { ANCHO_PILA, anchoTexto, celdasPila, celdasTexto, type Celda, trazo } from './fuente';

const BLANCO = '#ecebe6';
const NEGRO = '#000';

/** Celda de 4 px: la mayúscula del OSD mide 28 px de alto en el cuadro de 810. */
const P = 4;
const MARGEN_X = 60;
const ARRIBA = 40; // 40–68 px (< 81 = 10 % del alto)
const ABAJO = 746; // 746–774 px (> 729 = 90 % del alto)
/** Renglones del OSD en el 4:3 (px desde arriba, con el contorno): para revisar las zonas libres. */
export const RENGLONES_OSD: ReadonlyArray<readonly [number, number]> = [
  [ARRIBA - 2, ARRIBA + 7 * P + 2],
  [ABAJO - 2, ABAJO + 7 * P + 2],
];

const cache = new WeakMap<ConfigCinta, CambioOsd[]>();
const cambiosDe = (cfg: ConfigCinta) => {
  let c = cache.get(cfg);
  if (!c) {
    c = leerOsd(cfg.osd);
    cache.set(cfg, c);
  }
  return c;
};

/**
 * Estado del OSD en `t` (segundos de guion). Fuente: la columna OSD del guion (cfg.osd) y "Eventos de cinta" de la
 * hoja de cámara. Cada renglón cambia solo lo que nombra.
 */
export const estadoOsd = (tIn: number, cfg: ConfigCinta) => {
  const t = Math.min(tIn, cfg.congelado); // pila agotada: todo el OSD se queda como estaba en el congelado
  let hora = '00:00';
  let fecha = '01.01.98';
  let barras = 4;
  let parpadeaDesde: number | null = null;
  for (const c of cambiosDe(cfg)) {
    if (t < c.t) break;
    if (c.hora) hora = c.hora;
    if (c.fecha) fecha = c.fecha;
    if (c.barras !== undefined) barras = c.barras;
    if (c.parpadea && parpadeaDesde === null) parpadeaDesde = c.t;
  }
  // La pila parpadea a 1 Hz desde su renglón "parpadeando" (encendida la primera mitad de cada segundo). En el
  // congelado se queda encendida.
  const pilaVisible = parpadeaDesde === null ? true : t >= cfg.congelado ? true : (Math.round((t - parpadeaDesde) * 30) % 30) < 16;
  return { hora, fecha, barras, pilaVisible };
};

const Mapa: React.FC<{ celdas: readonly Celda[]; x: number; y: number; p: number; contorno: number }> = ({ celdas, x, y, p, contorno }) => (
  <>
    <path d={trazo(celdas, x, y, p, contorno)} fill={NEGRO} />
    <path d={trazo(celdas, x, y, p)} fill={BLANCO} />
  </>
);

export const Osd: React.FC<{ t: number; ancho: number; alto: number; config: ConfigCinta }> = ({ t, ancho, alto, config }) => {
  const e = estadoOsd(t, config);
  const xFecha = ancho - MARGEN_X - anchoTexto(e.fecha) * P;
  const xPila = ancho - MARGEN_X - ANCHO_PILA * P;
  return (
    <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} style={{ position: 'absolute', left: 0, top: 0 }} shapeRendering="crispEdges">
      <Mapa celdas={celdasTexto('* REC')} x={MARGEN_X} y={ARRIBA} p={P} contorno={2} />
      {e.pilaVisible ? <Mapa celdas={celdasPila(e.barras)} x={xPila} y={ARRIBA} p={P} contorno={2} /> : null}
      <Mapa celdas={celdasTexto(e.hora)} x={MARGEN_X} y={ABAJO} p={P} contorno={2} />
      <Mapa celdas={celdasTexto(e.fecha)} x={xFecha} y={ABAJO} p={P} contorno={2} />
    </svg>
  );
};

/** Generador de títulos de la cámara: la misma fuente a celda de 10 px, en el tercio de arriba del 4:3 (D9). */
const P_TITULO = 10;
const Y_TITULO = 112; // 112–182 px: arriba de la pantalla de turnos (centro del cuadro), abajo de la fila de REC
export const RENGLON_TITULO: readonly [number, number] = [Y_TITULO - 3, Y_TITULO + 7 * P_TITULO + 3];

export const Titulo: React.FC<{ t: number; ancho: number; alto: number; config: ConfigCinta }> = ({ t, ancho, alto, config }) => {
  const TITULO = config.titulo;
  if (t < TITULO.desde || t >= TITULO.hasta) return null;
  const x = Math.round((ancho - anchoTexto(TITULO.texto) * P_TITULO) / 2);
  return (
    <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} style={{ position: 'absolute', left: 0, top: 0 }} shapeRendering="crispEdges">
      <Mapa celdas={celdasTexto(TITULO.texto)} x={x} y={Y_TITULO} p={P_TITULO} contorno={3} />
    </svg>
  );
};
