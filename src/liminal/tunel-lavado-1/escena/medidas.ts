// Medidas del autolavado (m). Piezas reutilizables para las tres partes de "Túnel de lavado".
//
// Mundo: el carril corre por x = 0 y el coche avanza hacia −z. La entrada del túnel (cortina) está en z = 0; afuera
// (z > 0) la gasolinera con la caseta de pago y el letrero; adentro (z < 0) el túnel, que desde afuera mide 30 m y por
// dentro no se acaba (los tramos se repiten cada MODULO metros).
//
// Coche: coordenadas propias con el origen en el piso, al centro; x a la derecha, y arriba, −z al frente. El grupo
// del coche se pone en (0, 0, zCoche) del mundo. Sedán de los 90 con el volante a la izquierda.

type V3 = readonly [number, number, number];

export const COCHE = {
  mitad: 0.86, // media anchura del habitáculo (cara de las puertas por dentro)
  techo: 1.36, // forro del techo
  cinturon: 0.98, // línea de las ventanas
  piso: 0.3,
  frente: -2.3, // punta del cofre
  cola: 2.3,
} as const;

/** Ojo del conductor (donde va la videocámara en reposo). */
export const OJO: V3 = [-0.38, 1.18, 0.35];

/** Parabrisas: orilla de abajo y de arriba (y, z) y su media anchura. */
export const PARABRISAS = { y0: 0.97, z0: -0.88, y1: 1.37, z1: -0.06, mitad0: 0.74, mitad1: 0.66 } as const;
/** Medallón (vidrio de atrás). */
export const MEDALLON = { y0: 0.99, z0: 1.98, y1: 1.35, z1: 1.42, mitad0: 0.7, mitad1: 0.62 } as const;
/** Puertas: delanteras de z0 a zB, traseras de zB a z1 (ventanas entre cinturon y techo). */
export const PUERTAS = { z0: -0.78, zB: 0.47, z1: 1.45 } as const;

/** Tablero de instrumentos: centro de la carátula, tamaño y cuánto se inclina hacia arriba (rad). */
export const CUADRO = { x: -0.38, y: 0.865, z: -0.6, w: 0.34, h: 0.13, inclina: -0.28 } as const;
/** Tambores (en coordenadas de la carátula, m). Parcial abajo al centro, total arriba. */
export const TAMBOR = { r: 0.012, ancho: 0.0092 } as const;
export const PARCIAL_POS = { x: 0.0, y: -0.031 } as const;
export const TOTAL_POS = { x: 0.0, y: -0.012 } as const;
/** Reloj digital verde, al centro del tablero. */
export const RELOJ = { x: 0.0, y: 0.89, z: -0.518, w: 0.075, h: 0.028 } as const;
/** Volante. */
export const VOLANTE = { x: -0.38, y: 0.78, z: -0.36, r: 0.185, inclina: 0.42 } as const;
/** Consola impresa al centro del tablero (rejillas, radio, clima). */
export const CONSOLA = { x: 0.0, y: 0.735, w: 0.22, h: 0.26 } as const;
/** Luz de techo (al frente del forro, entre las viseras). */
export const DOMO: V3 = [0, 1.33, 0.06];
/** Manija interior de las puertas: alto y distancia desde la orilla de adelante de cada puerta. */
export const MANIJA = { y: 0.85, zDelantera: 0.3, zTrasera: 0.2 } as const;
/** Palanca (consola entre los asientos). */
export const PALANCA = { x: 0.02, y: 0.5, z: -0.02 } as const;

/** Botones de los seguros, sobre el marco de cada ventana. El copiloto (delantera derecha) no tiene botón. */
export const SEGURO_POS = {
  conductor: [-0.83, COCHE.cinturon, 0.3] as V3,
  atrasIzq: [-0.83, COCHE.cinturon, 1.28] as V3,
  atrasDer: [0.83, COCHE.cinturon, 1.28] as V3,
  copiloto: [0.83, COCHE.cinturon, 0.3] as V3,
} as const;
/** Recorrido del botón (m): arriba sobresale esto. */
export const SEGURO_SUBE = 0.019;

// ── Túnel ────────────────────────────────────────────────────────────────────────────────────────────────────────
export const TUNEL = { x: 2.2, alto: 3.6, modulo: 12, largoAfuera: 30 } as const;
/** Lo que hay en cada tramo (z medida desde el inicio del tramo, hacia −z). */
export const TRAMO = { jabon: -1.5, cepillos: -5.6, rodillo: -7.5, panel: -7.0, enjuague: -8.6, cera: -9.3, secado: -11.0 } as const;
/** Lámparas del túnel: cada tanto a lo largo, en los dos lados del techo. */
export const LAMPARAS_TUNEL = { paso: 2.4, x: 1.75, y: 3.42, largo: 1.2 } as const;
/** Cepillos laterales y rodillo de arriba. */
export const CEPILLO = { r: 0.42, alto: 2.0, x: 1.33, y: 1.1 } as const;
export const RODILLO = { r: 0.45, largo: 2.6, y: 1.95 } as const;
/** Panel LED sobre el carril. */
export const PANEL_LED = { y: 2.95, w: 2.0, h: 0.56 } as const;
/** Placa de inspección (detalle escondido), en la pared izquierda, chica y adelante (se ve al fondo, de sesgo). */
export const PLACA_POS = { x: -TUNEL.x + 0.006, y: 1.5, z: -13.1, w: 0.42, h: 0.27 } as const;

// ── Gasolinera ───────────────────────────────────────────────────────────────────────────────────────────────────
/** Caseta de pago a la izquierda del carril: la cara con la pantalla y la ranura mira a +x. */
export const KIOSCO = { x: -1.42, z: 8.65, cara: -1.24, ranuraY: 1.04, pantallaY: 1.32 } as const;
/** Letrero de entrada (lámina amarilla) junto a la entrada, mirando al coche. */
export const LETRERO = { x: -2.05, y: 1.72, z: 0.85, w: 0.9, h: 1.25 } as const;
/** Nave del túnel por fuera. */
export const NAVE = { x: 2.6, alto: 4.3, entradaX: 1.6, entradaAlto: 2.9 } as const;
/** Techo de las bombas, a la derecha. */
export const MARQUESINA = { x0: 3.5, x1: 11.5, z0: 13, z1: 29, y: 4.8 } as const;
