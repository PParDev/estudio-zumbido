// Línea de tiempo de "Turno siguiente", copiada de guion.md (fuente única de tiempos, ficha D-"Fuentes únicas").
// Todo en segundos de guion. Imagen, OSD, subtítulos y sonido leen de aquí y pasan por UNA sola función de tiempo
// (tGuion). Este archivo es puro (sin React, sin three) para que los scripts de Node también lo importen.

export const FPS = 30;

// Deformación de tiempo propuesta por cámara (warpPropuesto). D4: apagada, la cinta dura 55.0 s.
// Si revisión pide encenderla, se cambia `activo` y nada más: todos los cuadros clave siguen en tiempo de guion.
export const WARP = {
  activo: false,
  nudos: [
    [0, 0],
    [34.6, 34.6],
    [36.1, 35.8],
    [37.5, 37.2],
    [38.8, 38.2],
    [55.6, 55],
  ] as ReadonlyArray<readonly [number, number]>,
};

export const DURACION_GUION = 55;
export const DURACION_RENDER = WARP.activo ? WARP.nudos[WARP.nudos.length - 1][0] : DURACION_GUION;
export const CUADROS = Math.round(DURACION_RENDER * FPS); // 1650 con el warp apagado

/** La única función de tiempo: cuadro del render → segundos de guion. */
export const tGuion = (cuadro: number): number => {
  const t = cuadro / FPS;
  if (!WARP.activo) return t;
  const n = WARP.nudos;
  if (t <= n[0][0]) return n[0][1];
  for (let k = 1; k < n.length; k++) {
    if (t <= n[k][0]) {
      const [a0, b0] = n[k - 1];
      const [a1, b1] = n[k];
      return b0 + ((t - a0) / (a1 - a0)) * (b1 - b0);
    }
  }
  return n[n.length - 1][1];
};

/** Segundos de guion → cuadro (solo válido con el warp apagado; para eventos fijos). */
export const cuadroDe = (s: number) => Math.round(s * FPS);

// ---------------------------------------------------------------------------------------------------------------
// Eventos del guion ("Línea de tiempo para código")
// ---------------------------------------------------------------------------------------------------------------

/** Pantalla de turnos: número nuevo encendido exacto en `t`; los 2 cuadros anteriores van con los segmentos apagados. */
export const PANTALLA: ReadonlyArray<{ t: number; turno: string }> = [
  { t: 0, turno: '047' },
  { t: 9.3, turno: '048' },
  { t: 14.2, turno: '051' },
  { t: 18.2, turno: '049' },
  { t: 44.0, turno: '052' },
  { t: 50.2, turno: '053' },
];
export const CUADROS_EN_BLANCO = 2;

/** D2: el cuarto se apaga en el silencio. Todas las lámparas a 0 de golpe en 49.2 y vuelven a la vez en 51.0. */
export const APAGON = { inicio: 49.2, fin: 51.0 };

/** Pila agotada: el cuadro se congela en 54.4 hasta el final. */
export const CONGELADO = 54.4;

/** Desgarro de tracking (lo dibuja `cinta`; la escena sigue quieta en P6). */
export const DESGARRO = { inicio: 36.2, fin: 36.8, mismoEncuadre: [35.8, 37.2] as const };

/** Lecturas de las hojas (cámara paralela, quieta). */
export const LECTURAS: ReadonlyArray<{ hoja: 1 | 2 | 3 | 4; desde: number; hasta: number }> = [
  { hoja: 1, desde: 4.5, hasta: 8.3 },
  { hoja: 2, desde: 21.6, hasta: 25.6 },
  { hoja: 3, desde: 31.0, hasta: 34.6 },
  { hoja: 4, desde: 38.2, hasta: 42.0 },
];

export const TITULO = { desde: 0.3, hasta: 2.9, texto: 'TURNO SIGUIENTE' };

export const OSD: ReadonlyArray<{ t: number; texto: string }> = [
  { t: 0, texto: 'REC · BAT 3/4 · 06:58 · 02.03.98' },
  { t: 30.0, texto: 'REC · BAT 3/4 · 06:59 · 02.03.98' },
  { t: 36.8, texto: 'REC · BAT 1/4 · 11:47 · 02.03.98' },
  { t: 51.0, texto: 'BAT 0/4 parpadeando' },
];

/** Subtítulos (guion.md, columna "Subtítulo"); ` / ` = salto de renglón. Los dibuja `cinta`. */
export const SUBTITULOS: ReadonlyArray<{ desde: number; hasta: number; texto: string }> = [
  { desde: 0.0, hasta: 1.8, texto: '[PA] ...ventanilla 2.' },
  { desde: 9.3, hasta: 12.7, texto: '[PA] Turno A-048. / Ventanilla 3.' },
  { desde: 14.2, hasta: 17.6, texto: '[PA] Turno A-051. / Ventanilla 3.' },
  { desde: 18.2, hasta: 21.6, texto: '[PA] Turno A-049. / Ventanilla 3.' },
  { desde: 25.6, hasta: 27.4, texto: '[CRUJE UNA SILLA]' },
  { desde: 36.2, hasta: 38.0, texto: '[RUIDO DE CINTA]' },
  { desde: 44.0, hasta: 47.4, texto: '[PA] Turno A-052. / Ventanilla 3.' },
  { desde: 47.4, hasta: 49.2, texto: '[PASOS QUE SE ALEJAN]' },
  { desde: 49.2, hasta: 51.0, texto: '[SILENCIO]' },
  { desde: 51.6, hasta: 55.0, texto: '[PA] Turno A-053. / Ventanilla 3.' },
];

/**
 * Arma `turnoEn` para una secuencia de pantalla (compartido con el piloto de 90 s): turno que muestra la pantalla en
 * `t` (null = los 2 cuadros con los segmentos apagados antes de un cambio). Se congela con el cuadro.
 */
export const crearTurnoEn =
  (pantalla: ReadonlyArray<{ t: number; turno: string }>, congelado: number, fps = FPS, enBlanco = CUADROS_EN_BLANCO) =>
  (t: number): string | null => {
    const tc = Math.min(t, congelado);
    let actual = pantalla[0].turno;
    for (let k = 1; k < pantalla.length; k++) {
      const p = pantalla[k];
      // Comparación en cuadros para que los 2 cuadros en blanco sean exactos.
      const c = Math.round(tc * fps);
      const cp = Math.round(p.t * fps);
      if (c >= cp) actual = p.turno;
      else if (c >= cp - enBlanco) return null;
    }
    return actual;
  };

export const turnoEn = crearTurnoEn(PANTALLA, CONGELADO);
