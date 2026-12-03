// Medidas (metros) de los tres lugares. Archivo puro. La cámara del barco y la campana comparten coordenadas (la
// campana se engancha al fondo del tubo); el fondo del mar es otro espacio que se ve desde 48.4.
export type V3 = [number, number, number];

// ── Cámara del barco: cilindro a lo largo de z, eje en y = 0 ──
export const R_TUBO = 1.15;
export const Z_FONDO = -3; // pared de la escotilla (hacia −z)
export const Z_ATRAS = 3;
export const PISO = -0.78;
export const LITERA = { x0: 0.38, x1: 1.0, z0: 0.7, z1: 2.75, abajo: -0.34, arriba: 0.36 } as const;
export const MANOMETRO: V3 = [-1.03, 0.36, -0.08];
export const RAYAS = { y: 0.3, z: 0.3 } as const;
export const ESCLUSA = { y: 0.12, z: -1.0, r: 0.2, x: 0.9 } as const;
export const OJO_BUEY = { y: 0.38, z: -2.1, r: 0.2 } as const;
export const R_ESCOTILLA = 0.36;

// ── Campana por dentro ──
export const CAMPANA = { z: -5.0, r: 0.9, piso: -1.1, techo: 1.1 } as const;
export const VENTANA = { y: 0.25, r: 0.19, z: -5.9 } as const;
export const HUECO = { z: -5.1, r: 0.35, agua: -1.17, bisagra: -5.48 } as const;

// ── Fondo del mar ──
export const CAMPANA_MAR: V3 = [0, 9.5, 3.5];
export const TUBERIA = { y: 0.62, z: -3.25, r: 0.3 } as const;
export const VOLANTE = { y: 1.12, z: -2.75, r: 0.25 } as const;

/** Altura del lodo. */
export const lodo = (x: number, z: number) => 0.06 * Math.sin(x * 0.9 + 0.7 * Math.sin(z * 0.6)) + 0.05 * Math.sin(z * 1.3 + x * 0.35) - 0.03;
