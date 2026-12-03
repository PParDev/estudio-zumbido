// Medidas compartidas (m). El nivel: x −8…8, z 0…−34, techo a 2.4. El fondo está en −z.
export const TECHO = 2.4;
export const LAMP_Y = 2.33;
export const FONDO = -34;
/** Frente de la pantalla del cajero y de la hoja (−1), viendo a +z. */
export const CAJERO_Z = -19.5;
export const PANTALLA = { x: -1.9, y: 1.44, z: CAJERO_Z + 0.006, w: 0.34, h: 0.255 } as const;
export const RANURA_Y = 1.19;
export const HOJA_POS = { x: -1.9, y: 0.92, z: CAJERO_Z + 0.006 } as const;
/** Centro del coche en el piso; la trompa ve a +z (hacia ti) y el volante queda del lado +x (derecha del cuadro). */
export const CARRO = { x: -1.6, z: -31.1 } as const;
/** Rampa de salida en el muro del fondo y letrero colgado enfrente. */
export const RAMPA = { x0: 1.2, x1: 4.4, alto: 2.15 } as const;
export const LETRERO = { x: 2.8, y: 2.06, z: -32.0, w: 1.3, h: 0.44 } as const;
/** Columnas a los lados del carril. */
export const COL_X = 3.2;
export const COL_Z = [-4, -9, -14, -19, -24, -29] as const;
