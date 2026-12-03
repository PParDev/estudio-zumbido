// Línea de tiempo de "Cliente detrás" (canales/liminal/cintas/cliente-detras/guion.md). Archivo puro: sin React, sin three.
//
// Una sola función de tiempo: tEscena(cuadro) dice qué segundo de la cinta (tiempo de la historia) se ve en cada
// cuadro del video. Los cuadros clave de cámara, puertas, monitor y luces están en tiempo de la historia.
//   A. Adelanto   video 0.0–3.0  = historia 64.8–67.8 (el monitor con CAM 4 y Alguien)
//   B. Rebobinado video 3.0–4.0  = historia 67.8 → 4.0 (REW)
//   C. La cinta   video 4.0–85.0 = historia igual al video
export const FPS = 30;
export const DURACION = 85.0;
export const CUADROS = Math.round(DURACION * FPS); // 2550

export const ADELANTO = { desde: 0, hasta: 3.0, historia: 64.8 } as const;
export const REW = { desde: 3.0, hasta: 4.0, desdeHistoria: 67.8, hastaHistoria: 4.0 } as const;

const C_REW = Math.round(REW.desde * FPS); // 90
const C_CINTA = Math.round(REW.hasta * FPS); // 120
const N_REW = C_CINTA - C_REW; // 30

/** Cuadro del REW (0…29), o −1 fuera del rebobinado. */
export const cuadroRew = (cuadro: number) => (cuadro >= C_REW && cuadro < C_CINTA ? cuadro - C_REW : -1);

/** Segundos de la historia que se ven en el cuadro del video. */
export const tEscena = (cuadro: number): number => {
  if (cuadro < C_REW) return ADELANTO.historia + cuadro / FPS;
  if (cuadro < C_CINTA) {
    const k = (cuadro - C_REW) / (N_REW - 1);
    return REW.desdeHistoria + (REW.hastaHistoria - REW.desdeHistoria) * k;
  }
  return cuadro / FPS;
};

export const tVideo = (cuadro: number) => cuadro / FPS;

// ── Puertas ──────────────────────────────────────────────────────────────────────────────────────────────────────
const suave = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** Apertura de la puerta automática (0 cerrada, 1 abierta). Entra a 5.0, cierra detrás de ti, se abre sola a 73.5. */
export const puertaAbierta = (t: number) => {
  if (t < 30) return suave(5.0, 5.8, t) * (1 - suave(10.6, 11.4, t));
  return suave(73.5, 74.3, t);
};

/** Puerta del refri que abres (37–45). */
export const refriAbierto = (t: number) => suave(41.0, 41.9, t) * (1 - suave(43.4, 44.2, t));

/** Vaho en la puerta del refri: aparece a 55.5 y se va despacio. */
export const vaho = (t: number) => suave(55.5, 56.6, t) * (1 - suave(60.0, 63.5, t));

/** Monedas sobre el mostrador. */
export const monedas = (t: number) => t >= 60.2;

// ── Monitor de seguridad ─────────────────────────────────────────────────────────────────────────────────────────
/** Qué cámara de seguridad enseña el monitor (1–4). */
export const camaraMonitor = (t: number): 1 | 2 | 3 | 4 => {
  if (t >= 69.0) return 1;
  if (t >= 64.0) return 4;
  if (t >= 52.5) return 3;
  if (t >= 45.0) return 2;
  if (t >= 29.5) return ((Math.floor((t - 29.5) / 1.5) % 4) + 1) as 1 | 2 | 3 | 4;
  return ((Math.floor(t / 4) % 4) + 1) as 1 | 2 | 3 | 4;
};

/** Hora del OSD y del monitor: 03:41 → 03:44 al final. */
export const hora = (t: number) => {
  const m = 41 + Math.min(3, Math.floor((Math.max(0, t) / DURACION) * 3.6));
  return `03:${m}`;
};

// ── Parpadeos y exposición automática ────────────────────────────────────────────────────────────────────────────
// La misma curva la usa `sonido` para el zumbido: importa curvaParpadeo / gananciaAuto de aquí.
/** Inicio de cada parpadeo (s de historia). Cada uno dura PARPADEO_DUR. Ninguno en el silencio de 71.5–73.5. */
export const PARPADEOS: ReadonlyArray<number> = [24.6, 33.2, 47.7, 57.9, 66.9, 79.2];
export const PARPADEO_DUR = 0.1;
/** Recuperación de la exposición automática (s hasta ~95 %). */
export const RECUPERA = 0.45;

/** Luz de las lámparas que parpadean (1 normal, ~0.12 en el bajón). */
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

/** Ganancia de la exposición automática: sube en el bajón y al volver la luz queda sobreexpuesta y se recupera. */
export const gananciaAuto = (t: number) => {
  let g = 1;
  for (const p of PARPADEOS) {
    const dt = t - p;
    if (dt < 0 || dt > PARPADEO_DUR + RECUPERA * 2) continue;
    if (dt < PARPADEO_DUR) g += 0.35 * (dt / PARPADEO_DUR);
    else g += 0.35 * Math.exp(-((dt - PARPADEO_DUR) / RECUPERA) * 3);
  }
  return g;
};

// ── Texto en cinta ───────────────────────────────────────────────────────────────────────────────────────────────
export const TITULO = { desde: 4.2, hasta: 6.5, texto: 'CLIENTE DETRÁS' } as const;
export const PARTE = { desde: 84.3, hasta: 85.0, texto: 'PARTE 1' } as const;
export const FECHA = '14.02.98';
/** REC se apaga: ruido (84.0–84.25) y negro. */
export const REC_OFF = { ruido: 84.0, negro: 84.25 } as const;
/** Karaoke: se borra 0.3 s después de la última palabra; nada en los últimos 0.5 s. */
export const COLA_KARAOKE = 0.3;
export const FIN_TEXTO = 84.5;
