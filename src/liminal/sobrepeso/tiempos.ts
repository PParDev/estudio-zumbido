// Línea de tiempo de "Sobrepeso" (canales/liminal/cintas/sobrepeso/guion.md). Archivo puro: sin React, sin three.
//   A. Adelanto   video 0.0–3.0  = historia 60.2–63.2 (el frenón: PISO – –, 212 KG, SOBREPESO)
//   B. Rebobinado video 3.0–4.0  = historia 63.2 → 4.0
//   C. La cinta   video 4.0–fin  = historia igual al video
export const FPS = 30;
export const DURACION = 88.0;
export const CUADROS = Math.round(DURACION * FPS);

export const ADELANTO = { desde: 0, hasta: 3.0, historia: 60.2 } as const;
export const REW = { desde: 3.0, hasta: 4.0, desdeHistoria: 63.2, hastaHistoria: 4.0 } as const;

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

// ── Puertas (0 cerradas, 1 abiertas) ─────────────────────────────────────────────────────────────────────────────
export const PUERTAS = [
  { abre: 8.5, cierra: 13.2 },
  { abre: 62.4, cierra: 80.2 },
] as const;
const DUR_PUERTA = 1.3;
export const puertas = (t: number) => {
  for (const p of PUERTAS) {
    if (t >= p.abre && t < p.cierra + DUR_PUERTA) return suave(p.abre, p.abre + DUR_PUERTA, t) * (1 - suave(p.cierra, p.cierra + DUR_PUERTA, t));
  }
  return 0;
};

/** Qué hay afuera de las puertas: el piso 12 o el piso sin número. */
export const afuera = (t: number): 12 | 0 => (t < 40 ? 12 : 0);

// ── Panel y pantalla ─────────────────────────────────────────────────────────────────────────────────────────────
export const BOTON_PB = 12.6;
export const ARRANQUE = 13.9;
export const FRENON = 60.0;
export const REANUDA = 81.6;

/** Cambios de piso (el tic de cada piso): [t, piso]; 0 = sin número ("- -"). */
export const PISOS: ReadonlyArray<readonly [number, number]> = [
  [0, 12],
  [24.0, 11],
  [29.0, 10],
  [35.6, 9],
  [36.35, 8],
  [39.4, 7],
  [41.6, 6],
  [45.4, 5],
  [50.0, 4],
  [54.8, 3],
  [FRENON, 0],
];
/** Peso: [t, kg]. */
export const PESOS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [10.0, 141],
  [36.35, 158],
  [39.4, 176],
  [41.6, 190],
  [50.0, 203],
  [54.8, 212],
  [74.6, 141],
  [76.6, 70],
];
const valorEn = (tabla: ReadonlyArray<readonly [number, number]>, t: number) => {
  let v = tabla[0][1];
  for (const [ti, x] of tabla) if (t >= ti) v = x;
  return v;
};
export const piso = (t: number) => valorEn(PISOS, t);
export const peso = (t: number) => valorEn(PESOS, t);
/** La cabina baja (flecha y vibración). */
export const bajando = (t: number) => (t >= ARRANQUE && t < FRENON) || t >= REANUDA;
/** SOBREPESO en rojo: parpadea desde el frenón hasta que se corta la alarma. */
export const SOBREPESO = { desde: FRENON, hasta: 63.0 } as const;
export const sobrepesoVisible = (t: number) => t >= SOBREPESO.desde && t < SOBREPESO.hasta && Math.floor((t - SOBREPESO.desde) / 0.35) % 2 === 0;

// ── El reflejo en las puertas ────────────────────────────────────────────────────────────────────────────────────
export const MANCHA = { aparece: 49.0, empana: 55.0, sale: 76.6 } as const;
/** Desde que se cierran las puertas a 80.2, en el acero ya no hay nadie (ni tú). */
export const SIN_REFLEJO = 80.6;
export const mancha = (t: number) => suave(MANCHA.aparece, MANCHA.aparece + 1.2, t) * (1 - suave(MANCHA.sale - 0.4, MANCHA.sale + 0.4, t));
export const empanado = (t: number) => suave(MANCHA.empana, MANCHA.empana + 2.0, t) * (1 - suave(62.0, 66.0, t));
export const reflejoTuyo = (t: number) => (t < SIN_REFLEJO ? 1 : 0);

// ── Pasillo del piso sin número: una lámpara al fondo que se apaga ───────────────────────────────────────────────
export const LAMPARA_FONDO_OFF = 77.8;

// ── Vibración y frenón ───────────────────────────────────────────────────────────────────────────────────────────
export const sacudida = (t: number) => {
  const d = t - FRENON;
  if (d < 0 || d > 0.6) return 0;
  return Math.exp(-d * 7) * Math.sin(d * 55);
};

/** Hora del OSD. */
export const hora = (t: number) => (t < 48.0 ? '01:12' : t < 80.0 ? '01:13' : '01:14');

// ── Parpadeos de la lámpara de la cabina y exposición automática ─────────────────────────────────────────────────
export const PARPADEOS: ReadonlyArray<number> = [5.2, 30.6, 60.0, 60.25, 61.3, 62.2, 70.4];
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

/** En el pasillo oscuro del inicio la cámara sube la ganancia: más grano (solo para el paso VHS). */
export const gananciaCinta = (t: number) => gananciaAuto(t) + 0.2 * (1 - suave(8.0, 10.5, t));

// ── Texto en cinta ───────────────────────────────────────────────────────────────────────────────────────────────
/** Lecturas de cerca: pantalla y hoja (menos dropouts y mano calmada). */
export const LECTURAS = [
  { desde: 14.2, hasta: 21.6 },
  { desde: 22.2, hasta: 33.9 },
  { desde: 34.4, hasta: 47.6 },
  { desde: 74.0, hasta: 77.4 },
] as const;
export const DESGARROS: ReadonlyArray<{ inicio: number; fin: number }> = [];
export const TITULO = { desde: 4.2, hasta: 6.5, texto: 'SOBREPESO' } as const;
export const PARTE = { desde: 87.0, hasta: 88.0, texto: 'PARTE 1' } as const;
export const FECHA = '14.03.98';
/** REC se apaga: ruido (86.6–86.8) y negro. */
export const REC_OFF = { ruido: 86.6, negro: 86.8 } as const;
/** Karaoke: se borra 0.3 s después de la última palabra; nada desde que se apaga REC. */
export const COLA_KARAOKE = 0.3;
export const FIN_TEXTO = 86.6;
