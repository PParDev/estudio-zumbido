// Línea de tiempo del piloto de 90 s de "Turno siguiente", copiada de canales/liminal/cintas/turno-siguiente/guion-90.md ("Línea de
// tiempo para código") y de hoja-de-camara-90.md ("Eventos de cinta"). Todo en segundos de guion; es otra línea de
// tiempo escrita para el guion nuevo, no una compresión de la de 55 s, así que no hay warp: tGuion = cuadro / 30.
//
// Mismos nombres exportados que src/liminal/turno-siguiente/tiempos.ts: `cinta` (Beto) puede copiar su carpeta a
// src/liminal/turno-siguiente-90/cinta/ y sus `import ... from '../tiempos'` leen esta línea de tiempo. Archivo puro
// (sin React, sin three) para que los scripts de Node también lo importen.
import { crearTurnoEn } from '../turno-siguiente/tiempos';

export const FPS = 30;
export const DURACION_GUION = 89.5;
export const DURACION_RENDER = DURACION_GUION;
export const CUADROS = Math.round(DURACION_RENDER * FPS); // 2685

/** La única función de tiempo: cuadro del render → segundos de guion (sin warp en el piloto). */
export const tGuion = (cuadro: number): number => cuadro / FPS;

/** Segundos de guion → cuadro. */
export const cuadroDe = (s: number) => Math.round(s * FPS);

/** Pantalla de turnos: número nuevo encendido exacto en `t`; los 2 cuadros anteriores van con los segmentos apagados. */
export const PANTALLA: ReadonlyArray<{ t: number; turno: string }> = [
  { t: 0, turno: '047' },
  { t: 17.0, turno: '048' },
  { t: 22.4, turno: '051' },
  { t: 26.6, turno: '049' }, // se queda con el llamado del 050 (42.8) y a través del desgarro
  { t: 72.0, turno: '052' },
  { t: 80.0, turno: '053' },
];
export const CUADROS_EN_BLANCO = 2;

/** Apagón: todas las lámparas a 0 de golpe en 79.0 (cuadro 2370) y vuelven a la vez en 81.0 (cuadro 2430). */
export const APAGON = { inicio: 79.0, fin: 81.0 };

/** Pila agotada: el cuadro se congela en 85.0 (cuadro 2550, `A-053`) hasta el final. */
export const CONGELADO = 85.0;

/**
 * Desgarro de tracking (lo dibuja `cinta`). La cámara está quieta en P11 de 52.6 a 62.8 (mismo encuadre antes y
 * después). Debajo del ruido, en 57.3, cambian la persiana (bajada) y el foco (2.06).
 */
export const DESGARRO = { inicio: 57.0, fin: 57.6, mismoEncuadre: [52.6, 62.8] as const, cambiaDebajo: 57.3 };

/** Persiana de la ventanilla 3 (plano-del-lugar-90.md, sección 2). Solo se mueve esa. */
export const PERSIANA = {
  /** Índice en VENTANILLAS_Z (la 3 está en z = −9.00). */
  ventanilla: 2,
  sube: [53.0, 54.8] as const,
  /** Cuánto sube el riel (m). */
  alto: 0.07,
  /** Bajada otra vez, oculta por el desgarro. */
  baja: DESGARRO.cambiaDebajo,
};

/** Tramos sin ningún parpadeo (plano-del-lugar-90.md, sección 4). Desde el congelado tampoco. */
export const SIN_PARPADEO: ReadonlyArray<readonly [number, number]> = [
  [41.0, 42.5], // mirada a la zona B
  [52.6, 63.2], // encuadre de P11: solo se mueve la persiana
  [APAGON.inicio - 0.1, APAGON.fin + 0.1], // apagón (con el mismo margen que la de 55 s)
];

/** Lecturas de las hojas (cámara paralela, quieta). */
export const LECTURAS: ReadonlyArray<{ hoja: 1 | 2 | 3 | 4; desde: number; hasta: number }> = [
  { hoja: 1, desde: 11.0, hasta: 15.0 },
  { hoja: 2, desde: 30.6, hasta: 34.8 },
  { hoja: 3, desde: 48.0, hasta: 51.8 },
  { hoja: 4, desde: 65.2, hasta: 69.2 },
];

export const TITULO = { desde: 3.4, hasta: 5.8, texto: 'TURNO SIGUIENTE' };

export const OSD: ReadonlyArray<{ t: number; texto: string }> = [
  { t: 0, texto: 'REC · BAT 3/4 · 06:58 · 02.03.98' },
  { t: 46.0, texto: 'REC · BAT 3/4 · 06:59 · 02.03.98' },
  { t: 57.6, texto: 'REC · BAT 1/4 · 11:47 · 02.03.98' },
  { t: 81.0, texto: 'BAT 0/4 parpadeando' },
];

/** Subtítulos (guion-90.md, renglones SUB); ` / ` = salto de renglón. Los dibuja `cinta`. */
export const SUBTITULOS: ReadonlyArray<{ desde: number; hasta: number; texto: string }> = [
  { desde: 0.2, hasta: 3.8, texto: '[EXPEDIENTE] Grabación para / el turno siguiente.' },
  { desde: 5.9, hasta: 10.9, texto: '[EXPEDIENTE] Folio CR-001. / Turno A-052.' },
  { desde: 17.0, hasta: 20.4, texto: '[PA] Turno A-048. / Ventanilla 3.' },
  { desde: 22.4, hasta: 25.8, texto: '[PA] Turno A-051. / Ventanilla 3.' },
  { desde: 26.6, hasta: 30.0, texto: '[PA] Turno A-049. / Ventanilla 3.' },
  { desde: 35.0, hasta: 36.8, texto: '[CRUJE UNA SILLA]' },
  { desde: 38.4, hasta: 41.2, texto: '[EXPEDIENTE] No había / otros usuarios.' },
  { desde: 42.8, hasta: 46.2, texto: '[PA] Turno A-050. / Ventanilla 3.' },
  { desde: 57.0, hasta: 58.8, texto: '[RUIDO DE CINTA]' },
  { desde: 58.8, hasta: 63.2, texto: '[EXPEDIENTE] Cuatro horas / sin registro. Sin incidentes.' },
  { desde: 72.0, hasta: 75.4, texto: '[PA] Turno A-052. / Ventanilla 3.' },
  { desde: 76.2, hasta: 78.8, texto: '[PASOS QUE SE ALEJAN]' },
  { desde: 79.0, hasta: 81.0, texto: '[SILENCIO]' },
  { desde: 81.6, hasta: 85.0, texto: '[PA · EXPEDIENTE] / Turno A-053.' },
  { desde: 85.4, hasta: 89.5, texto: '[EXPEDIENTE] Primera cinta / recuperada. Espere su turno.' },
];

/** Turno que muestra la pantalla en `t` (null = los 2 cuadros con los segmentos apagados antes de un cambio). */
export const turnoEn = crearTurnoEn(PANTALLA, CONGELADO, FPS, CUADROS_EN_BLANCO);
