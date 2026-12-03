// Línea de tiempo de "Nivel −4" (canales/liminal/cintas/nivel-menos-4/guion.md). Archivo puro: sin React, sin three.
//   A. Adelanto   video 0.0–3.0  = historia 73.3–76.3 (así N0 y las llaves de 2.3 caen donde N27 y las de 75.6)
//   B. Rebobinado video 3.0–4.0  = historia 76.3 → 4.0
//   C. La cinta   video 4.0–88.5 = historia igual al video
export const FPS = 30;
export const DURACION = 88.5;
export const CUADROS = Math.round(DURACION * FPS); // 2655

export const ADELANTO = { desde: 0, hasta: 3.0, historia: 73.3 } as const;
export const REW = { desde: 3.0, hasta: 4.0, desdeHistoria: 76.3, hastaHistoria: 4.0 } as const;

const C_REW = Math.round(REW.desde * FPS);
const C_CINTA = Math.round(REW.hasta * FPS);
const N_REW = C_CINTA - C_REW;

/** Cuadro del REW (0…29), o −1 fuera del rebobinado. */
export const cuadroRew = (cuadro: number) => (cuadro >= C_REW && cuadro < C_CINTA ? cuadro - C_REW : -1);

/** Segundos de la historia que se ven en el cuadro del video. */
export const tEscena = (cuadro: number): number => {
  if (cuadro < C_REW) return ADELANTO.historia + cuadro / FPS;
  if (cuadro < C_CINTA) return REW.desdeHistoria + ((REW.hastaHistoria - REW.desdeHistoria) * (cuadro - C_REW)) / (N_REW - 1);
  return cuadro / FPS;
};

export const tVideo = (cuadro: number) => cuadro / FPS;

export const suave = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

// ── Niveles: el lugar cambia a la mitad de cada desgarro ─────────────────────────────────────────────────────────
export const DESGARROS = [
  { inicio: 38.6, fin: 39.0 },
  { inicio: 48.0, fin: 48.4 },
  { inicio: 58.2, fin: 58.6 },
] as const;
/** Instantes en que cambia el nivel (mitad de cada desgarro). */
export const CAMBIOS = [38.8, 48.2, 58.4] as const;
export type Nivel = 1 | 2 | 3 | 4;
export const nivel = (t: number): Nivel => (t < CAMBIOS[0] ? 1 : t < CAMBIOS[1] ? 2 : t < CAMBIOS[2] ? 3 : 4);

// ── Cajero ───────────────────────────────────────────────────────────────────────────────────────────────────────
export const BOLETO_ENTRA = 12.0;
/** La pantalla cambia con el bip. */
export const PANTALLA_CAMBIA = 12.2;
/** Cuánto ha entrado el boleto (0 asomado, 1 adentro). */
export const boleto = (t: number) => suave(BOLETO_ENTRA - 0.45, BOLETO_ENTRA + 0.1, t);

// ── Llave en la puerta (−2): se acerca, topa y raspa a 43.6 ──────────────────────────────────────────────────────
export const LLAVE = { desde: 42.2, topa: 43.2, raspa: 43.6, retira: 44.3, fuera: 44.8 } as const;

// ── −4 ───────────────────────────────────────────────────────────────────────────────────────────────────────────
export const LUZ_COCHE = 66.0;
/** Se apagan de la más lejana a la más cercana. */
export const APAGONES = [76.4, 76.8, 77.2, 77.6] as const;
export const ARRANQUE = 78.4;
export const MOTOR = 79.2;
export const FAROS = 84.8;

/** Luz de adentro del coche (0–1): se prende de golpe, como un foco; la marcha le baja el voltaje. */
export const luzCoche = (t: number) => {
  if (t < LUZ_COCHE) return 0;
  const marcha = t >= ARRANQUE && t < MOTOR ? 0.35 + 0.12 * Math.sin(t * 46) : 0;
  return suave(LUZ_COCHE, LUZ_COCHE + 0.12, t) * (1 - marcha);
};

/** Faros (0–1) y cuánto se ha ido la exposición a blanco (0–1, lineal y lento). */
export const faros = (t: number) => suave(FAROS, FAROS + 0.35, t);
export const blanco = (t: number) => Math.min(1, Math.max(0, (t - FAROS) / 2.4));

/** Vibración del coche (m): marcha y luego ralentí. */
export const vibracion = (t: number) => {
  if (t < ARRANQUE) return 0;
  return (t < MOTOR ? 0.006 * Math.sin(t * 58) : 0.0022 * Math.sin(t * 83)) + 0.001 * Math.sin(t * 131);
};

/** Hora del OSD. */
export const hora = (t: number) => (t < 39.0 ? '23:03' : t < 58.6 ? '23:04' : t < 80.0 ? '23:05' : '23:06');

// ── Parpadeos y exposición automática (los puede usar `sonido` para el zumbido) ──────────────────────────────────
export const PARPADEOS: ReadonlyArray<number> = [8.4, 37.1, 50.2, 54.3, 60.6, 64.9, 70.9];
export const PARPADEO_DUR = 0.1;
export const RECUPERA = 0.45;

export const curvaParpadeo = (t: number) => {
  let v = 1;
  for (const p of PARPADEOS) {
    if (t >= p && t < p + PARPADEO_DUR) {
      const k = (t - p) / PARPADEO_DUR;
      v = Math.min(v, 0.12 + 0.88 * Math.abs(Math.cos(k * Math.PI * 1.5)) * (k > 0.5 ? 0.6 : 0.2));
    }
  }
  return v;
};

export const gananciaAuto = (t: number) => {
  let g = 1;
  for (const p of PARPADEOS) {
    const dt = t - p;
    if (dt < 0 || dt > PARPADEO_DUR + RECUPERA * 2) continue;
    if (dt < PARPADEO_DUR) g += 0.25 * (dt / PARPADEO_DUR);
    else g += 0.25 * Math.exp(-((dt - PARPADEO_DUR) / RECUPERA) * 3);
  }
  return g;
};

/** Lo oscuro sube la ganancia de la cámara: más grano en −3 y −4 (solo para el paso VHS). */
export const gananciaCinta = (t: number) => gananciaAuto(t) + [0, 0, 0.1, 0.2][nivel(t) - 1] * (1 - blanco(t));

// ── Texto en cinta ───────────────────────────────────────────────────────────────────────────────────────────────
/** Lecturas de cerca: pantalla y hoja (menos dropouts y mano calmada). */
export const LECTURAS = [
  { desde: 11.3, hasta: 20.7 },
  { desde: 21.2, hasta: 31.9 },
] as const;
export const TITULO = { desde: 4.2, hasta: 6.5, texto: 'NIVEL −4' } as const;
export const PARTE = { desde: 87.6, hasta: 88.5, texto: 'PARTE 1' } as const;
export const FECHA = '09.11.97';
/** REC se apaga: ruido (87.2–87.4) y negro. */
export const REC_OFF = { ruido: 87.2, negro: 87.4 } as const;
/** Karaoke: se borra 0.3 s después de la última palabra; nada desde que se apaga REC. */
export const COLA_KARAOKE = 0.3;
export const FIN_TEXTO = 87.2;
