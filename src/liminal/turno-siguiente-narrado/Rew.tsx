// Rebobinado de la videocámara (guion-narrado.md, tramo B, 2.5–3.5): la cinta corre hacia atrás a ~81×.
//   - La imagen del piloto (con su paso VHS y su OSD quemado, que corre hacia atrás con ella) va comprimida en lo
//     alto, saltando de cuadro en cuadro y casi sin color, como cuando la cabeza no engancha el control track.
//   - Encima, 2–3 rayas de búsqueda: bandas horizontales de ruido que corren por el cuadro.
//   - Encima de todo, el indicador de la cámara `◀◀` en la fuente de mapa de bits del OSD, blanco con contorno negro
//     (sin rojo, D8). No lo deforma nada: es la cámara reproduciendo, no la cinta.
// Determinista: todo sale del número de cuadro del REW (k = 0…29), a ritmo de cinta (30 fps).
import React from 'react';
import { ALTO_GLIFO, type Celda, trazo } from '../turno-siguiente/cinta/fuente';

/** Azar determinista 0–1. */
const azar = (a: number, b: number) => {
  let x = (Math.imul(a + 7919, 0x9e3779b1) ^ Math.imul(b + 104729, 0x85ebca6b)) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d) >>> 0;
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b) >>> 0;
  x ^= x >>> 16;
  return (x >>> 0) / 4294967295;
};

/** Cómo va la imagen en el cuadro k del REW: comprimida en lo alto y saltando. Para el `style` del contenedor. */
export const estiloRew = (k: number): React.CSSProperties => {
  const sy = 0.86 + 0.05 * azar(k, 1);
  const dy = (azar(k, 2) - 0.5) * 46;
  const dx = (azar(k, 3) - 0.5) * 10;
  return {
    transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1, ${sy.toFixed(3)})`,
    transformOrigin: '50% 50%',
    filter: 'saturate(0.3) contrast(1.12) brightness(0.92)',
  };
};

/** Rayas de búsqueda: 3 bandas de ruido horizontal que corren hacia arriba (la cinta va hacia atrás). */
export const RayasRew: React.FC<{ k: number; ancho: number; alto: number }> = ({ k, ancho, alto }) => {
  const bandas = [0, 1, 2].map((i) => {
    const alta = 30 + 46 * azar(k, 10 + i);
    // tres bandas repartidas en el alto, corriendo ~0.31 de cuadro por cuadro de cinta, con un poco de bamboleo
    const y = ((((i / 3 - k * 0.31 + 0.04 * azar(k, 20 + i)) % 1) + 1) % 1) * (alto + 120) - 60;
    return { y, alta };
  });
  const id = `rew-ruido-${k}`;
  return (
    <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs>
        <filter id={id} filterUnits="userSpaceOnUse" x={0} y={0} width={ancho} height={alto} colorInterpolationFilters="sRGB">
          {/* rayitas largas en x, finas en y */}
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.42" numOctaves={2} seed={k + 1} result="ruido" />
          <feColorMatrix
            in="ruido"
            type="matrix"
            values="0 0 0 0 0.93  0 0 0 0 0.93  0 0 0 0 0.91  4.2 0 0 0 -1.75"
            result="rayas"
          />
          <feComposite in="rayas" in2="SourceAlpha" operator="in" />
        </filter>
      </defs>
      {bandas.map((b, i) => (
        <g key={i}>
          {/* la banda se come la imagen: medio negro y encima el ruido blanco */}
          <rect x={0} y={b.y} width={ancho} height={b.alta} fill="#000" opacity={0.55} />
          <rect x={0} y={b.y} width={ancho} height={b.alta} fill="#fff" filter={`url(#${id})`} />
          <rect x={0} y={b.y + b.alta - 3} width={ancho} height={3} fill="#e8e8e4" opacity={0.5} />
        </g>
      ))}
    </svg>
  );
};

/** `◀◀` en celdas de la fuente del OSD (7 de alto, como las letras): dos triángulos con una celda de aire. */
const TRIANGULO = ['...#', '..##', '.###', '####', '.###', '..##', '...#'];
const celdasRew = (): Celda[] => {
  const out: Celda[] = [];
  for (const dx of [0, 5]) TRIANGULO.forEach((fila, r) => [...fila].forEach((ch, c) => ch === '#' && out.push([dx + c, r])));
  return out;
};
const ANCHO_REW = 9;

/** Indicador de la cámara: celda de 7 px (49 px de alto), centrado en la fila de REC y de la pila. */
const P = 7;
const Y_CENTRO_FILA = 40 + (7 * 4) / 2; // la fila de arriba del OSD (Osd.tsx: 40–68 px)

export const IndicadorRew: React.FC<{ ancho: number; alto: number }> = ({ ancho, alto }) => {
  const celdas = celdasRew();
  const x = Math.round((ancho - ANCHO_REW * P) / 2);
  const y = Math.round(Y_CENTRO_FILA - (ALTO_GLIFO * P) / 2);
  return (
    <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} style={{ position: 'absolute', left: 0, top: 0 }} shapeRendering="crispEdges">
      <path d={trazo(celdas, x, y, P, 3)} fill="#000" />
      <path d={trazo(celdas, x, y, P)} fill="#ecebe6" />
    </svg>
  );
};
