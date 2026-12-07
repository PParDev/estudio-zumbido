// Medidas compartidas (m). Cabina: x −0.8…0.8, z −1.4…0 (fondo con el espejo en z = −1.4), 2.3 de alto. El frente
// (puertas y panel) está en z = 0 y el pasillo sigue hacia +z.
export const CABINA = { x0: -0.8, x1: 0.8, z0: -1.4, z1: 0, alto: 2.3 } as const;
/** Grosor del muro del frente (de z = 0 a z = MURO). */
export const MURO = 0.1;
/** Vano de las puertas (dos hojas que abren al centro). */
export const VANO = { x0: -0.15, x1: 0.65, alto: 2.1 } as const;
/** Panel de botones (placa) a la derecha de las puertas vista desde adentro (−x), sobre la cara interior del frente. */
export const PANEL = { x: -0.31, y: 1.2, w: 0.2, h: 0.72, z: -0.012 } as const;
/** Pantalla LCD ámbar arriba del panel. */
export const LCD = { x: -0.31, y: 1.47, w: 0.15, h: 0.09, z: -0.016 } as const;
/** Hoja de reglas, junto al panel. */
export const HOJA_POS = { x: -0.615, y: 1.24, z: -0.004 } as const;
/** Plafón de la cabina. */
export const PLAFON = { x: 0, y: 2.28, z: -0.7, w: 0.9, d: 0.6 } as const;
/** Pasillo: x −1.4…1.6, de z = MURO a z = 15.6, techo a 2.6. */
export const PASILLO = { x0: -1.4, x1: 1.6, z0: MURO, z1: 15.6, alto: 2.6 } as const;
/** Placa del número del piso en la pared del fondo del pasillo (enfrente de las puertas). */
export const PLACA = { x: 0.25, y: 1.72, z: 15.6 - 0.012, w: 0.46, h: 0.3 } as const;
/** Plafones del pasillo, al centro, a lo largo de z. */
export const PLAFONES_Z = [2.2, 5.4, 8.6, 11.8, 14.6] as const;
