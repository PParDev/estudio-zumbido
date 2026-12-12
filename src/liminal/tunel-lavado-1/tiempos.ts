// Línea de tiempo de "Túnel de lavado · Parte 1" (canales/liminal/cintas/tunel-lavado-1/guion.md). Archivo puro.
//   A. Adelanto   video 0.0–3.0  = historia 76.18–79.18 (primer golpe, el parcial pasa a 040.0, la cámara sube al techo)
//   B. Rebobinado video 3.0–4.0  = historia 79.18 → 4.0
// Los golpes, pasos, seguros, la banda y el panel siguen los efectos de scripts/liminal/sonido-tunel-lavado-1.cjs.
//   C. La cinta   video 4.0–fin  = historia según ANCLAS (los tiempos del guion se estiran para seguir a la voz)
// Todo lo que pasa se escribe en segundos del GUION (la historia); `ANCLAS` lleva cada inicio de frase del guion al
// segundo real de palabras.json, así la cámara y los objetos siguen a la voz sin reescribir nada.
export const FPS = 30;

/** [segundo del video, segundo del guion]: inicio real de cada frase (palabras.json) contra el del guion. */
export const ANCLAS: ReadonlyArray<readonly [number, number]> = [
  [4.0, 4.0],
  [88.5, 88.5],
];

export const DURACION = 88.5;
export const CUADROS = Math.round(DURACION * FPS);

export const ADELANTO = { desde: 0, hasta: 3.0, historia: 76.18 } as const;
export const REW = { desde: 3.0, hasta: 4.0, desdeHistoria: 79.18, hastaHistoria: 4.0 } as const;

const C_REW = Math.round(REW.desde * FPS);
const C_CINTA = Math.round(REW.hasta * FPS);
const N_REW = C_CINTA - C_REW;

/** Cuadro del REW (0…29), o −1 fuera del rebobinado. */
export const cuadroRew = (cuadro: number) => (cuadro >= C_REW && cuadro < C_CINTA ? cuadro - C_REW : -1);

/** Segundo del guion que corresponde a un segundo del video (tramo C). */
export const guionDe = (tv: number) => {
  const a = ANCLAS;
  if (tv <= a[0][0]) return a[0][1] + (tv - a[0][0]);
  for (let i = 0; i < a.length - 1; i++) {
    const [v0, g0] = a[i];
    const [v1, g1] = a[i + 1];
    if (tv <= v1) return g0 + ((tv - v0) * (g1 - g0)) / (v1 - v0);
  }
  const [vl, gl] = a[a.length - 1];
  return gl + (tv - vl);
};

/** Segundos de la historia que se ven en el cuadro del video. */
export const tEscena = (cuadro: number): number => {
  if (cuadro < C_REW) return ADELANTO.historia + cuadro / FPS;
  if (cuadro < C_CINTA) return REW.desdeHistoria + ((REW.hastaHistoria - REW.desdeHistoria) * (cuadro - C_REW)) / (N_REW - 1);
  return guionDe(cuadro / FPS);
};

export const tVideo = (cuadro: number) => cuadro / FPS;

export const suave = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const lineal = (tabla: ReadonlyArray<readonly [number, number]>, t: number) => {
  if (t <= tabla[0][0]) return tabla[0][1];
  for (let i = 0; i < tabla.length - 1; i++) {
    const [t0, v0] = tabla[i];
    const [t1, v1] = tabla[i + 1];
    if (t <= t1) return v0 + ((t - t0) * (v1 - v0)) / (t1 - t0);
  }
  return tabla[tabla.length - 1][1];
};
const escalon = <T,>(tabla: ReadonlyArray<readonly [number, T]>, t: number): T => {
  let v = tabla[0][1];
  for (const [ti, x] of tabla) if (t >= ti) v = x;
  return v;
};

// ── El coche: dónde va (z del centro del coche; el túnel empieza en z = 0 y sigue hacia −z) ─────────────────────────
export const BANDA = { jala: 17.7, para: 68.0, vel: 0.55 } as const;
/** Posición del coche: llega a la caseta, avanza al letrero, entra a la banda y la banda lo jala hasta que todo para. */
export const zCoche = (t: number): number => {
  if (t < 7.6) {
    // llega frenando a la caseta (15 km/h → 0)
    const k = Math.min(1, Math.max(0, (t - 4.0) / 3.6));
    return 8.3 + (16.0 - 8.3) * (1 - k) * (1 - k) - (t < 4.0 ? (t - 4.0) * 4.3 : 0);
  }
  if (t < 12.4) return 8.3;
  if (t < 16.0) return 8.3 + (4.2 - 8.3) * suave(12.4, 16.0, t);
  if (t < BANDA.jala) return 4.2 + (1.15 - 4.2) * suave(15.9, 17.5, t);
  const fin = BANDA.para;
  // la banda: arranca de golpe y, al final, se frena en ~0.6 s
  const tt = Math.min(t, fin);
  let z = 1.15 - BANDA.vel * (tt - BANDA.jala);
  if (t > fin - 0.6) {
    const d = Math.min(t, fin) - (fin - 0.6);
    z += BANDA.vel * (d * d) / (2 * 0.6);
  }
  return z;
};
/** Sacudidas del coche (cabeceo en grados): la banda que jala y la que frena. */
export const sacudidaCoche = (t: number) => {
  let s = 0;
  for (const [t0, a] of [[BANDA.jala, 1.6], [BANDA.para, -1.0]] as const) {
    const d = t - t0;
    if (d >= 0 && d < 1.2) s += a * Math.exp(-d * 5) * Math.sin(d * 22);
  }
  return s;
};
/** Palanca: D hasta 16.6, luego N. */
export const PALANCA_N = 16.6;

// ── Parcial del odómetro (km) ────────────────────────────────────────────────────────────────────────────────────
export const PARCIAL_CERO = 21.6;
const PARCIAL: ReadonlyArray<readonly [number, number]> = [
  [PARCIAL_CERO, 0],
  [26.0, 0.04],
  [33.0, 0.3],
  [41.4, 2.4],
  [46.0, 4.0],
  [52.6, 6.5],
  [57.8, 10.2],
  [62.0, 16.0],
  [66.0, 28.0],
  [68.0, 35.5],
  [69.5, 38.6],
  [72.0, 39.6],
  [74.2, 39.9],
  [76.35, 39.9],
  [76.6, 40.0],
];
export const parcial = (t: number) => (t < PARCIAL_CERO ? 482.6 : lineal(PARCIAL, t));
export const total = (t: number) => 108356.4 + (t < PARCIAL_CERO ? 0 : lineal(PARCIAL, t));
/** km/s del parcial (para el desenfoque de los tambores). */
export const velParcial = (t: number) => (t < PARCIAL_CERO ? 0 : (lineal(PARCIAL, t + 0.05) - lineal(PARCIAL, t - 0.05)) / 0.1);
/** El botón del parcial se hunde un momento. */
export const botonParcial = (t: number) => suave(PARCIAL_CERO - 0.25, PARCIAL_CERO - 0.05, t) * (1 - suave(PARCIAL_CERO + 0.05, PARCIAL_CERO + 0.3, t));

// ── Hora: 2:17 afuera; al cruzar la cortina se brinca a 2:21 y ahí se queda ────────────────────────────────────────
export const CORTINA = 18.9;
export const hora = (t: number) => (t < CORTINA ? '02:17' : '02:21');
export const horaTablero = (t: number) => (t < CORTINA ? '2:17' : '2:21');

// ── Ticket ───────────────────────────────────────────────────────────────────────────────────────────────────────
/** 0 adentro de la ranura, 1 afuera. */
export const ticketFuera = (t: number) => suave(9.9, 10.8, t);

// ── El túnel ─────────────────────────────────────────────────────────────────────────────────────────────────────
/** Cepillos girando. */
export const cepillosGiran = (t: number) => suave(26.4, 27.0, t) * (1 - suave(35.4, 36.2, t));
/** Panel LED sobre el carril (texto en dos renglones; '' apagado). */
export const PANEL: ReadonlyArray<readonly [number, string]> = [
  [0, ''],
  [19.8, 'JABÓN'],
  [27.4, 'CEPILLOS'],
  [35.2, 'ENJUAGUE'],
  [36.9, 'CERA'],
  [37.9, 'SECADO'],
  [39.0, 'JABÓN'],
  [BANDA.para + 0.5, ''],
  [79.4, 'LAVADO DE|INTERIORES'],
  [82.6, 'ABRA LAS|PUERTAS'],
];
export const panelTexto = (t: number) => escalon(PANEL, t);
/** Detalle escondido: la placa de la pared (38.0–38.8). */
export const PLACA = { desde: 38.0, hasta: 38.8 } as const;

// ── Vidrios: tierra, agua, espuma ────────────────────────────────────────────────────────────────────────────────
/** Espuma del parabrisas (0 limpio, 1 cubierto). */
export const espuma = (t: number) =>
  lineal(
    [
      [22.6, 0],
      [25.0, 0.97],
      [35.2, 0.97],
      [36.4, 0.0],
      [41.3, 0.0],
      [43.2, 0.95],
      [69.0, 0.95],
      [84.0, 0.82],
    ],
    t,
  );
/** Espuma de los vidrios de los lados y de atrás (va un poco atrás del parabrisas). */
export const espumaLados = (t: number) => espuma(t - 0.8) * 0.97;
/** Agua escurriendo (chorros y enjuague). */
export const agua = (t: number) =>
  Math.max(suave(20.4, 21.0, t) * (1 - suave(23.5, 25.0, t)), suave(35.0, 35.4, t) * (1 - suave(40.5, 42.5, t)) * 0.9, suave(41.2, 41.6, t) * (1 - suave(43.0, 44.0, t)));
/** La tierra del parabrisas se va con el primer chorro. */
export const tierra = (t: number) => 1 - suave(20.6, 22.0, t);
/** Las tiras de la cortina sobre el parabrisas. */
export const tiras = (t: number) => suave(CORTINA - 0.8, CORTINA - 0.5, t) * (1 - suave(CORTINA + 0.6, CORTINA + 1.0, t));
/** Hueco en la espuma, arriba al centro, por donde se lee el panel al final. */
export const hueco = (t: number) => suave(76.5, 80.0, t);
/** Sombra de los cepillos sobre la espuma (−1…1: de dónde a dónde pasa). */
export const sombraCepillos = (t: number) => ({ k: cepillosGiran(t), pos: lineal([[27.2, -1], [34.2, 1]], t) });

// ── Lo del techo: abolladuras del forro (coordenadas del coche: x a la derecha, z hacia atrás) ─────────────────────
export type Paso = { t: number; x: number; z: number; hondo: number; suelta?: number };
/** Golpe al bajar, golpe atrás, pasos hacia el frente y se queda arriba de ti. `suelta`: cuándo se levanta ese pie. */
export const PASOS: ReadonlyArray<Paso> = [
  { t: 43.05, x: 0.12, z: 0.95, hondo: 0.04, suelta: 43.3 },
  { t: 44.9, x: -0.1, z: 1.25, hondo: 0.05, suelta: 47.7 },
  { t: 46.9, x: 0.18, z: 1.12, hondo: 0.055, suelta: 48.5 },
  { t: 47.7, x: -0.22, z: 0.98, hondo: 0.058, suelta: 49.3 },
  { t: 48.5, x: 0.12, z: 0.82, hondo: 0.06, suelta: 50.1 },
  { t: 49.3, x: -0.28, z: 0.68, hondo: 0.062, suelta: 50.9 },
  { t: 50.1, x: 0.04, z: 0.55, hondo: 0.064, suelta: 51.7 },
  { t: 50.9, x: -0.34, z: 0.46, hondo: 0.066, suelta: 52.45 },
  { t: 51.7, x: -0.02, z: 0.4 },
  { t: 52.45, x: -0.36, z: 0.36, hondo: 0.075 },
].map((p) => ({ hondo: 0.065, ...p }));
/** Tres golpes con educación. */
export const GOLPES = [76.3, 76.95, 77.55] as const;
/** Golpes sordos (para la cámara): bajar, atrás y los tres. */
export const SACUDIDAS = [43.05, 44.9, ...GOLPES] as const;

const MAX_ABOLLADURAS = 8;
/** Abolladuras activas en t: [x, z, radio, hondo]. */
export const abolladuras = (t: number): Array<[number, number, number, number]> => {
  const out: Array<[number, number, number, number]> = [];
  for (const p of PASOS) {
    if (t < p.t) continue;
    const d = t - p.t;
    // pisada: baja en 0.1 s con un rebote chico
    let h = Math.min(1, d / 0.1) * (1 + 0.18 * Math.exp(-d * 9) * Math.sin(d * 30));
    if (p.suelta !== undefined && t > p.suelta) h *= 0.18 + 0.82 * Math.exp(-(t - p.suelta) / 0.18);
    // el pie de arriba de ti se hunde más con cada golpe
    if (p.suelta === undefined) {
      for (const g of GOLPES) {
        const dg = t - g;
        if (dg >= 0 && dg < 0.6) h += 0.45 * Math.exp(-dg * 8) * Math.max(0, Math.cos(dg * 14));
      }
    }
    if (h > 0.01) out.push([p.x, p.z, p.suelta === undefined ? 0.13 : 0.12, p.hondo * h]);
  }
  return out.slice(-MAX_ABOLLADURAS);
};
export { MAX_ABOLLADURAS };

// ── Seguros: 1 arriba (abierto), 0 abajo. [conductor, atrás izq., atrás der.]; el copiloto no tiene botón ──────────
export const SEGUROS = { conductor: 61.2, atrasIzq: 62.5, atrasDer: 63.3 } as const;
const bajaEn = (t: number, t0: number) => 1 - suave(t0 - 0.12, t0 + 0.05, t);
/** El roce del seguro que sube suena de 85.2 a 87.15: sube a tirones, un centímetro. */
export const seguroConductor = (t: number) => {
  if (t < 85.0) return bajaEn(t, SEGUROS.conductor);
  const k = Math.min(1, Math.max(0, (t - 85.2) / 1.95));
  const tirones = k + 0.06 * Math.sin(k * Math.PI * 6) * (1 - k);
  return 0.55 * Math.max(0, tirones);
};
export const seguroAtrasIzq = (t: number) => bajaEn(t, SEGUROS.atrasIzq);
export const seguroAtrasDer = (t: number) => bajaEn(t, SEGUROS.atrasDer);

// ── Luz interior y exposición ────────────────────────────────────────────────────────────────────────────────────
export const PARPADEOS: ReadonlyArray<number> = [BANDA.para + 0.6, 79.0];
export const PARPADEO_DUR = 0.1;
export const RECUPERA = 0.45;
export const curvaParpadeo = (t: number) => {
  let v = 1;
  for (const p of PARPADEOS) {
    if (t >= p && t < p + PARPADEO_DUR) {
      const k = (t - p) / PARPADEO_DUR;
      v = Math.min(v, 0.15 + 0.85 * Math.abs(Math.cos(k * Math.PI * 1.5)) * (k > 0.5 ? 0.6 : 0.2));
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
/** Afuera, de noche, la cámara sube la ganancia: más grano. */
export const gananciaCinta = (t: number) => gananciaAuto(t) + 0.25 * (1 - suave(18.5, 20.5, t));

// ── Texto en cinta ───────────────────────────────────────────────────────────────────────────────────────────────
/** Lecturas de cerca (menos dropouts y la mano se calma): ticket, letrero, parcial, placa, panel, seguro. */
export const LECTURAS = [
  { desde: 9.8, hasta: 15.6 },
  { desde: 32.6, hasta: 33.9 },
  { desde: 37.9, hasta: 38.9 },
  { desde: 55.4, hasta: 59.6 },
  { desde: 73.6, hasta: 76.9 },
  { desde: 82.4, hasta: 84.3 },
  { desde: 84.9, hasta: 87.5 },
] as const;
export const DESGARROS: ReadonlyArray<{ inicio: number; fin: number }> = [];
export const TITULO = { desde: 4.2, hasta: 6.5, texto: 'TÚNEL DE LAVADO' } as const;
export const PARTE = { desde: 87.75, hasta: 88.5, texto: 'PARTE 1 DE 3' } as const;
export const FECHA = '22.08.97';
export const CINTA = 'CINTA 1/3';
/** REC se apaga: ruido (87.5–87.7) y negro (segundos del video). */
export const REC_OFF = { ruido: 87.5, negro: 87.7 } as const;
/** Karaoke: se borra 0.3 s después de la última palabra; nada desde que se apaga REC. */
export const COLA_KARAOKE = 0.3;
export const FIN_TEXTO = 87.5;
