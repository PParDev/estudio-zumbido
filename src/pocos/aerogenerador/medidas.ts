// Medidas del aerogenerador (guion.md, "Qué hay que construir"), en metros. Archivo puro.
// Ejes: y arriba; la torre en el origen; la escalera pegada a la pared −z; la góndola a lo largo de x con el buje al
// frente (−x). yaw 0 mira a −z (a la escalera), +90 mira a −x (al buje), −90 a +x (atrás de la góndola).

/** Alto de la torre hasta el piso de la góndola. */
export const ALTO_TORRE = 101;
/** Radio interior del tubo a la altura y (4.2 m de diámetro abajo, 3.0 arriba). */
export const radioTorre = (y: number) => 2.1 - (0.6 * Math.min(ALTO_TORRE, Math.max(0, y))) / ALTO_TORRE;
/** Plataformas (fin de cada tramo de ~20 m). */
export const PLATAFORMAS = [20, 40, 60, 80] as const;
/** Escalera: plano de los peldaños a 0.22 m de la pared −z. */
export const zEscalera = (y: number) => -(radioTorre(y) - 0.22);
/** Cable de la línea de vida, un poco delante de los peldaños. */
export const zCable = (y: number) => zEscalera(y) + 0.05;
/** Ojo de quien sube: a 0.42 m de los peldaños. */
export const zSubiendo = (y: number) => zEscalera(y) + 0.42;
/** Trampilla de las plataformas: x ±0.36, desde la pared hacia el centro 0.74 m. */
export const TRAMPILLA = { medioX: 0.36, desdePared: 0.04, hastaPared: 0.78 } as const;
/** Ángulo (rad) en planta de la puerta, del haz de cables y de las dos columnas de lámparas. */
export const ANG = { escalera: -Math.PI / 2, puerta: (-65 * Math.PI) / 180, cables: (-35 * Math.PI) / 180, lamparaA: 0, lamparaB: Math.PI } as const;

// ── Góndola ──────────────────────────────────────────────────────────────────────────────────────────────────────
export const GONDOLA = { x0: -4.6, x1: 7.4, y0: ALTO_TORRE, y1: ALTO_TORRE + 4, medioZ: 2.2, borde: 0.4 } as const;
/** Hueco del piso por donde llega la escalera de la torre. */
export const HUECO_PISO = { x0: -0.4, x1: 0.4, z0: -1.6, z1: -0.75 } as const;
/** Trampilla del techo, cerca de la parte trasera, sobre la escalerita. */
export const TRAMPILLA_TECHO = { x0: 5.35, x1: 6.15, z0: -1.75, z1: -0.95 } as const;
export const Z_PASILLO = -1.45;
/** Eje del rotor y plano de las aspas. */
export const BUJE = { x: -5.6, y: ALTO_TORRE + 2, z: 0 } as const;
export const LARGO_ASPA = 65;
/** Mástil con anemómetro y luz roja (a la derecha, adelante). */
export const MASTIL = { x: -2.6, z: -1.45, alto: 2.4 } as const;
/** Altura del ojo de pie. */
export const OJO = 1.65;

// ── Paisaje ──────────────────────────────────────────────────────────────────────────────────────────────────────
/** Sol de la tarde a ~18° sobre el horizonte, adelante a la izquierda (azimut como yaw 135). */
const SOL_YAW = (135 * Math.PI) / 180;
const SOL_ALT = (18 * Math.PI) / 180;
export const SOL: [number, number, number] = [-Math.sin(SOL_YAW) * Math.cos(SOL_ALT), Math.sin(SOL_ALT), -Math.cos(SOL_YAW) * Math.cos(SOL_ALT)];

/** Turbinas lejanas (x, z): filas a 400–1000 m, la mayoría hacia el sol. */
export const TURBINAS: ReadonlyArray<[number, number]> = [
  [-417, 104],
  [-494, 263],
  [-528, 459],
  [-493, 655],
  [-756, 79],
  [-816, 330],
  [-811, 568],
  [-260, -450],
  [-158, -743],
  [-205, 564],
];
/** Carretera asfaltada recta: pasa por P con dirección D (normalizada en el shader). */
export const CARRETERA = { p: [-330, 0] as [number, number], d: [0.22, 1] as [number, number] };
