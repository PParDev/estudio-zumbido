// Cámara de "Turno siguiente": cuadros clave, mano, respiración, curva de miedo, congelado, autofoco y zoom.
// Módulo compartido: `crearCamara(datos)` arma la cámara de una versión a partir de sus "Datos para código". Abajo
// está la instancia de la de 55 s (hoja-de-camara.md) con los mismos nombres exportados de siempre; el piloto de 90 s
// arma la suya en src/liminal/turno-siguiente-90/camara.ts. Archivo puro (sin three ni React): lo usan la escena, la
// curva de luz (scripts/liminal/curva-luz.mjs) y lo puede leer `cinta` o `sonido`.

export type V3 = [number, number, number];
export type Pose = { pos: V3; yaw: number; pitch: number; roll: number; fov: number; foco: number };
export type Clave = { t: number; pos: V3; yaw: number; pitch: number; fov: number; foco: number };
type Tramo = readonly [number, number];
type Mecida = { t: number; pitch: number; roll: number; y: number; hz: number; tau: number };

/** Todo lo que cambia de una versión a otra. Tiempos en segundos de guion. */
export type DatosCamara = {
  /** yaw SIN envolver: se interpola tal cual (PCHIP por canal). */
  cuadrosClave: ReadonlyArray<Clave>;
  /** Puntos P de la ruta (reglas de lámparas: ningún parpadeo a menos de 10 m de ellos). */
  puntosP: ReadonlyArray<V3>;
  curvaMiedo: ReadonlyArray<Tramo>;
  /** Respiración aguantada: la mano se queda con su valor del inicio y vuelve en 0.3 s. */
  aguantada: Tramo;
  caceriasAF: ReadonlyArray<readonly [number, number, number, number]>;
  ventanasAF: ReadonlyArray<Tramo>;
  /** Talón al piso (incluye los pasos suaves): mueven el balanceo. */
  pasos: ReadonlyArray<number>;
  ventanasLectura: ReadonlyArray<Tramo>;
  ventanasPantalla: ReadonlyArray<Tramo>;
  factorLectura: number;
  factorPantalla: number;
  rampa: number;
  /** Sobresalto (solo la mano): empieza en t0 y llega al pico en t1. */
  sobresalto: Tramo;
  /** La mano se suelta de soltar[0] a soltar[1] (la cámara queda apoyada) y el roll de apoyo entra en ese tramo. */
  soltar: Tramo;
  rollApoyo: number;
  mecidas: ReadonlyArray<Mecida>;
  /** Tope del temblor (°). Sin tope si no se da. */
  topeTemblor?: number;
  respiracion: {
    /** Una exhalación termina aquí (la señal vale −1). */
    exhalacionTermina: number;
    /** Largo de la tabla de fase (s). */
    duracion: number;
    /**
     * Opcional (piloto): la señal también sigue al guion. Sobresalto = inhalación hasta +1; aguantada = se queda en +1;
     * exhalación larga hasta −1; y de ahí el ciclo vuelve a empezar desde una inhalación.
     */
    guion?: { sobresalto: Tramo; aguantada: Tramo; exhalacionLarga: Tramo };
    /** Opcional: la fase vuelve a empezar desde una inhalación en estos tiempos (lo esconde un corte). */
    reinicios?: ReadonlyArray<number>;
    /** Opcional: [inicio, fin, factor] de amplitud de la respiración en la mano (no aguanta: solo es más baja). */
    bajas?: ReadonlyArray<readonly [number, number, number]>;
  };
};

// ---------------------------------------------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------------------------------------------

export const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const smoothstep = (a: number, b: number, x: number) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

/** PCHIP (Fritsch–Carlson): cúbica monótona por canal. Un cuadro clave repetido queda como parada. */
const pchip = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const h: number[] = [];
  const d: number[] = [];
  for (let k = 0; k < n - 1; k++) {
    h.push(xs[k + 1] - xs[k]);
    d.push((ys[k + 1] - ys[k]) / (xs[k + 1] - xs[k]));
  }
  const m: number[] = new Array(n).fill(0);
  for (let k = 1; k < n - 1; k++) {
    if (d[k - 1] * d[k] <= 0) m[k] = 0;
    else {
      const w1 = 2 * h[k] + h[k - 1];
      const w2 = h[k] + 2 * h[k - 1];
      m[k] = (w1 + w2) / (w1 / d[k - 1] + w2 / d[k]);
    }
  }
  const borde = (h0: number, h1: number, d0: number, d1: number) => {
    let v = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1);
    if (Math.sign(v) !== Math.sign(d0)) v = 0;
    else if (Math.sign(d0) !== Math.sign(d1) && Math.abs(v) > Math.abs(3 * d0)) v = 3 * d0;
    return v;
  };
  if (n > 2) {
    m[0] = borde(h[0], h[1], d[0], d[1]);
    m[n - 1] = borde(h[n - 2], h[n - 3], d[n - 2], d[n - 3]);
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let k = 0;
    while (k < n - 2 && x > xs[k + 1]) k++;
    const t = (x - xs[k]) / h[k];
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[k] + (t3 - 2 * t2 + t) * h[k] * m[k] + (-2 * t3 + 3 * t2) * ys[k + 1] + (t3 - t2) * h[k] * m[k + 1]
    );
  };
};

export const lineal = (tabla: ReadonlyArray<readonly [number, number]>, t: number) => {
  if (t <= tabla[0][0]) return tabla[0][1];
  for (let k = 1; k < tabla.length; k++) {
    if (t <= tabla[k][0]) {
      const [a, va] = tabla[k - 1];
      const [b, vb] = tabla[k];
      return va + ((t - a) / (b - a)) * (vb - va);
    }
  }
  return tabla[tabla.length - 1][1];
};

// ---------------------------------------------------------------------------------------------------------------
// Óptica (para la profundidad de campo): igual en todas las versiones, es la misma videocámara
// ---------------------------------------------------------------------------------------------------------------

/** Sensor de 1/4": 2.7 mm de alto en 4:3. Focal a partir del campo vertical. */
export const SENSOR_ALTO_M = 0.0027;
export const focal = (fovDeg: number) => SENSOR_ALTO_M / 2 / Math.tan((fovDeg * Math.PI) / 360);

/** Número f: el zoom cierra el cuadro y abre el diafragma (biblia). 2.4 en gran angular → 1.6 en tele. */
export const numeroF = (fovDeg: number) => {
  const zoom = Math.tan((36.4 * Math.PI) / 360) / Math.tan((fovDeg * Math.PI) / 360);
  return 2.4 - 0.8 * smoothstep(1, 4, zoom);
};

// ---------------------------------------------------------------------------------------------------------------
// La cámara de una versión
// ---------------------------------------------------------------------------------------------------------------

type Mano = { y: number; lado: number; yaw: number; pitch: number; roll: number };
const ceroMano: Mano = { y: 0, lado: 0, yaw: 0, pitch: 0, roll: 0 };
const suma = (a: Mano, b: Mano): Mano => ({ y: a.y + b.y, lado: a.lado + b.lado, yaw: a.yaw + b.yaw, pitch: a.pitch + b.pitch, roll: a.roll + b.roll });
const mezcla = (a: Mano, b: Mano, u: number): Mano => ({
  y: a.y + (b.y - a.y) * u,
  lado: a.lado + (b.lado - a.lado) * u,
  yaw: a.yaw + (b.yaw - a.yaw) * u,
  pitch: a.pitch + (b.pitch - a.pitch) * u,
  roll: a.roll + (b.roll - a.roll) * u,
});

export type Camara = ReturnType<typeof crearCamara>;

export const crearCamara = (d: DatosCamara) => {
  // --- Ruta base (solo cuadros clave) ---
  const TS = d.cuadrosClave.map((c) => c.t);
  const canal = (f: (c: Clave) => number) => pchip(TS, d.cuadrosClave.map(f));
  const CX = canal((c) => c.pos[0]);
  const CY = canal((c) => c.pos[1]);
  const CZ = canal((c) => c.pos[2]);
  const CYAW = canal((c) => c.yaw);
  const CPITCH = canal((c) => c.pitch);
  const CFOV = canal((c) => c.fov);
  const CDIOP = canal((c) => 1 / c.foco);

  const miedo = (t: number) => lineal(d.curvaMiedo, t);

  /** Foco (m): cuadros clave en dioptrías; dentro de cada ventana de AF manda la cacería (smoothstep en dioptrías). */
  const foco = (t: number): number => {
    const ventana = d.ventanasAF.some(([a, b]) => t >= a && t <= b);
    if (!ventana) return 1 / CDIOP(t);
    let r = 1 / CDIOP(t);
    for (const [a, b, desde, hasta] of d.caceriasAF) {
      if (t < a) break;
      const u = smoothstep(a, b, t);
      r = 1 / (1 / desde + (1 / hasta - 1 / desde) * u);
    }
    return r;
  };

  const poseBase = (t: number): Pose => ({
    pos: [CX(t), CY(t), CZ(t)],
    yaw: CYAW(t),
    pitch: CPITCH(t),
    roll: 0,
    fov: CFOV(t),
    foco: foco(t),
  });

  // --- La mano ---
  const rng = mulberry32(52);
  const FASES = Array.from({ length: 9 }, () => rng() * Math.PI * 2);
  const ruido = (t: number, eje: number) =>
    0.6 * Math.sin(2 * Math.PI * 1.3 * t + FASES[eje * 3]) +
    0.3 * Math.sin(2 * Math.PI * 2.9 * t + FASES[eje * 3 + 1]) +
    0.1 * Math.sin(2 * Math.PI * 5.3 * t + FASES[eje * 3 + 2]);

  // Fase de la respiración: integral de la frecuencia (que depende del miedo). Tabla a 600 Hz.
  const PASO_RESP = 1 / 600;
  const FASE_RESP: number[] = (() => {
    const out = [0];
    let f = 0;
    for (let k = 1; k * PASO_RESP <= d.respiracion.duracion; k++) {
      const t = (k - 0.5) * PASO_RESP;
      f += 2 * Math.PI * (0.27 + 0.35 * Math.max(0, miedo(t) - 0.2)) * PASO_RESP;
      out.push(f);
    }
    return out;
  })();
  const faseCruda = (t: number) => {
    const x = Math.max(0, t) / PASO_RESP;
    const k = Math.min(FASE_RESP.length - 2, Math.floor(x));
    return FASE_RESP[k] + (FASE_RESP[k + 1] - FASE_RESP[k]) * (x - k);
  };
  const FASE0 = -Math.PI / 2 - faseCruda(d.respiracion.exhalacionTermina);

  const R = d.respiracion;
  /** Ciclo libre, con los reinicios de fase (cada uno arranca en −1, inicio de una inhalación). */
  const ciclo = (t: number) => {
    let ancla = -1;
    if (R.guion && t >= R.guion.exhalacionLarga[1]) ancla = R.guion.exhalacionLarga[1];
    for (const r of R.reinicios ?? []) if (t >= r && r > ancla) ancla = r;
    if (ancla < 0) return Math.sin(faseCruda(t) + FASE0);
    return Math.sin(-Math.PI / 2 + faseCruda(t) - faseCruda(ancla));
  };

  /** Respiración del operador, −1 (fin de exhalación, pecho abajo) a +1 (fin de inhalación). Mismo módulo para sonido. */
  const respiracion = (t: number) => {
    const g = R.guion;
    if (!g) return ciclo(t);
    const [s0, s1] = g.sobresalto;
    const [e0, e1] = g.exhalacionLarga;
    if (t < s0 || t >= e1) return ciclo(t);
    if (t < s1) {
      const v0 = ciclo(s0);
      return v0 + (1 - v0) * smoothstep(s0, s1, t);
    }
    if (t < e0) return 1; // inhalación de sobresalto y respiración aguantada: pecho arriba
    return 1 - 2 * smoothstep(e0, e1, t);
  };

  /** Amplitud de la respiración en la mano (1 normal; 0.4 en la respiración muy baja). */
  const amplitudRespiracion = (t: number) => {
    let k = 1;
    for (const [a, b, f] of R.bajas ?? []) {
      const w = Math.min(smoothstep(a - d.rampa, a, t), 1 - smoothstep(b, b + d.rampa, t));
      k = Math.min(k, 1 - (1 - f) * w);
    }
    return k;
  };

  const factorVentanas = (t: number, ventanas: ReadonlyArray<Tramo>, f: number) => {
    let k = 1;
    for (const [a, b] of ventanas) {
      const entra = smoothstep(a - d.rampa, a, t);
      const sale = 1 - smoothstep(b, b + d.rampa, t);
      const w = Math.min(entra, sale);
      k = Math.min(k, 1 - (1 - f) * w);
    }
    return k;
  };

  const velocidad = (t: number) => {
    const e = 1 / 60;
    const dx = CX(t + e) - CX(t - e);
    const dy = CY(t + e) - CY(t - e);
    const dz = CZ(t + e) - CZ(t - e);
    return Math.sqrt(dx * dx + dy * dy + dz * dz) / (2 * e);
  };

  const PASOS = d.pasos;
  /** Coordenada continua de paso: entero = talón al piso. */
  const pasoContinuo = (t: number) => {
    if (t <= PASOS[0]) return 0;
    for (let k = 1; k < PASOS.length; k++) if (t <= PASOS[k]) return k - 1 + (t - PASOS[k - 1]) / (PASOS[k] - PASOS[k - 1]);
    return PASOS.length - 1;
  };

  const manoViva = (t: number): Mano => {
    const m = miedo(t);
    const temblor = d.topeTemblor === undefined ? 0.05 + 0.35 * m : Math.min(d.topeTemblor, 0.05 + 0.35 * m);
    const k = (0.6 + m);
    const kb = R.bajas ? amplitudRespiracion(t) : 1;
    const b = respiracion(t);
    const bp = respiracion(t - 0.3);
    const s = pasoContinuo(t);
    const e = Math.min(1, velocidad(t) / 1.35);
    let baja = 0;
    for (const p of PASOS) baja += Math.exp(-(((t - p) / 0.13) ** 2));
    const f = Math.min(factorVentanas(t, d.ventanasLectura, d.factorLectura), factorVentanas(t, d.ventanasPantalla, d.factorPantalla));
    return {
      y: f * (0.004 * k * b * kb - 0.01 * Math.min(1, baja) * e),
      lado: f * 0.01 * Math.sin(Math.PI * s) * e,
      yaw: f * temblor * ruido(t, 0),
      pitch: f * (temblor * ruido(t, 1) + 0.12 * k * bp * kb),
      roll: f * (0.5 * temblor * ruido(t, 2) + 0.5 * Math.sin(Math.PI * s) * e),
    };
  };

  const [so0, so1] = d.sobresalto;
  const sobresalto = (t: number): Mano => {
    if (t < so0) return ceroMano;
    const u = smoothstep(so0, so1, t) * Math.exp(-Math.max(0, t - so1) / 0.9);
    return { y: -0.004 * u, lado: 0, yaw: 0, pitch: -0.5 * u, roll: 0 };
  };

  /** Mano completa con el congelado de la respiración aguantada (vuelve en 0.3 s). */
  const mano = (t: number): Mano => {
    const [c0, c1] = d.aguantada;
    const cruda = (x: number) => suma(manoViva(x), sobresalto(x));
    let h: Mano;
    if (t >= c0 && t <= c1) h = cruda(c0);
    else if (t > c1 && t < c1 + 0.3) h = mezcla(cruda(c0), cruda(t), smoothstep(c1, c1 + 0.3, t));
    else h = cruda(t);
    // Sin mano desde soltar[1]: la cámara está apoyada en el asiento.
    const viva = 1 - smoothstep(d.soltar[0], d.soltar[1], t);
    return mezcla(ceroMano, h, viva);
  };

  /** Apoyo y mecidas del riel después de dejar la cámara. */
  const apoyo = (t: number): Mano => {
    const r: Mano = { y: 0, lado: 0, yaw: 0, pitch: 0, roll: d.rollApoyo * smoothstep(d.soltar[0], d.soltar[1], t) };
    for (const m of d.mecidas) {
      if (t < m.t) continue;
      const dt = t - m.t;
      const a = Math.exp(-dt / m.tau) * Math.sin(2 * Math.PI * m.hz * dt);
      r.pitch += m.pitch * a;
      r.roll += m.roll * a;
      r.y += m.y * a;
    }
    return r;
  };

  /** Pose final de la cámara en segundos de guion (t ya pasó por tGuion y por el congelado). */
  const pose = (t: number): Pose => {
    const b = poseBase(t);
    const h = suma(mano(t), apoyo(t));
    const yr = (b.yaw * Math.PI) / 180;
    const derecha: V3 = [Math.cos(yr), 0, -Math.sin(yr)];
    return {
      pos: [b.pos[0] + derecha[0] * h.lado, b.pos[1] + h.y, b.pos[2] + derecha[2] * h.lado],
      yaw: b.yaw + h.yaw,
      pitch: b.pitch + h.pitch,
      roll: h.roll,
      fov: b.fov,
      foco: b.foco,
    };
  };

  return { datos: d, PUNTOS_P: d.puntosP, miedo, foco, poseBase, respiracion, amplitudRespiracion, mano, pose, focal, numeroF };
};

// ===============================================================================================================
// La de 55 s: "Datos para código" de hoja-de-camara.md (aprobada; estos números no se tocan)
// ===============================================================================================================

// yaw SIN envolver (212 = −148, 350 = −10): se interpola tal cual.
export const CUADROS_CLAVE: ReadonlyArray<Clave> = [
  { t: 0, pos: [1.6, 1.45, -2.7], yaw: -14.6, pitch: 2.9, fov: 15, foco: 12.73 },
  { t: 2.9, pos: [1.6, 1.45, -2.7], yaw: -14.6, pitch: 2.9, fov: 15, foco: 12.73 },
  { t: 4.5, pos: [0.533, 1.5, -2.4], yaw: 90, pitch: 0, fov: 36.4, foco: 0.53 },
  { t: 8.3, pos: [0.533, 1.5, -2.4], yaw: 90, pitch: 0, fov: 36.4, foco: 0.53 },
  { t: 9.5, pos: [1.3, 1.45, -2.6], yaw: -15.8, pitch: 2.9, fov: 36.4, foco: 12.9 },
  { t: 10, pos: [1.3, 1.45, -2.6], yaw: -15.8, pitch: 2.9, fov: 36.4, foco: 12.9 },
  { t: 10.8, pos: [1.3, 1.45, -2.6], yaw: -15.8, pitch: 2.9, fov: 28, foco: 12.9 },
  { t: 12.9, pos: [1.3, 1.45, -2.6], yaw: -15.8, pitch: 2.9, fov: 28, foco: 12.9 },
  { t: 13.6, pos: [1.403, 1.45, -3.202], yaw: -16.1, pitch: 3, fov: 28, foco: 12.29 },
  { t: 14.6, pos: [1.667, 1.45, -4.534], yaw: -16.7, pitch: 3.4, fov: 28, foco: 10.94 },
  { t: 15.5, pos: [1.587, 1.45, -5.741], yaw: -58, pitch: -12, fov: 28, foco: 2.6 },
  { t: 16.2, pos: [1.345, 1.45, -6.657], yaw: -33, pitch: 0, fov: 28, foco: 6 },
  { t: 16.9, pos: [1.2, 1.45, -7.25], yaw: -24.9, pitch: 4.3, fov: 28, foco: 8.57 },
  { t: 17, pos: [1.2, 1.45, -7.25], yaw: -24.9, pitch: 4.3, fov: 28, foco: 8.57 },
  { t: 18, pos: [1.2, 1.45, -7.25], yaw: -24.9, pitch: 4.3, fov: 22, foco: 8.57 },
  { t: 21, pos: [1.2, 1.45, -7.25], yaw: -24.9, pitch: 4.3, fov: 22, foco: 8.57 },
  { t: 21.6, pos: [1.2, 1.5, -7.25], yaw: -90, pitch: 0, fov: 32.6, foco: 0.6 },
  { t: 25.6, pos: [1.2, 1.5, -7.25], yaw: -90, pitch: 0, fov: 32.6, foco: 0.6 },
  { t: 27.6, pos: [1.2, 1.5, -7.25], yaw: -90, pitch: 0, fov: 32.6, foco: 0.6 },
  { t: 28.8, pos: [1.2, 1.5, -7.25], yaw: -30, pitch: 2, fov: 32.6, foco: 8.57 },
  { t: 29, pos: [1.2, 1.5, -7.25], yaw: -30, pitch: 2, fov: 32.6, foco: 8.57 },
  { t: 30.2, pos: [1.007, 1.45, -8.351], yaw: 50, pitch: 1, fov: 32.6, foco: 1.4 },
  { t: 31, pos: [0.893, 1.42, -9], yaw: 90, pitch: 0, fov: 20.8, foco: 0.95 },
  { t: 34.6, pos: [0.893, 1.42, -9], yaw: 90, pitch: 0, fov: 20.8, foco: 0.95 },
  { t: 35.8, pos: [2.15, 1.4, -8.75], yaw: 212, pitch: -9, fov: 36.4, foco: 3 },
  { t: 37.2, pos: [2.15, 1.4, -8.75], yaw: 212, pitch: -9, fov: 36.4, foco: 3 },
  { t: 38.2, pos: [3.025, 0.808, -8.091], yaw: 180, pitch: -8.5, fov: 36.4, foco: 0.53 },
  { t: 42, pos: [3.025, 0.808, -8.091], yaw: 180, pitch: -8.5, fov: 36.4, foco: 0.53 },
  { t: 42.4, pos: [3.025, 0.7, -7.9], yaw: 265, pitch: 0, fov: 36.4, foco: 0.53 },
  { t: 42.8, pos: [3.025, 0.56, -7.72], yaw: 350, pitch: 8.5, fov: 36.4, foco: 7.5 },
  { t: 55, pos: [3.025, 0.56, -7.72], yaw: 350, pitch: 8.5, fov: 36.4, foco: 7.5 },
];

export const PUNTOS_P: ReadonlyArray<V3> = [
  [1.6, 1.45, -2.7],
  [0.533, 1.5, -2.4],
  [1.3, 1.45, -2.6],
  [1.2, 1.45, -7.25],
  [0.893, 1.42, -9],
  [2.15, 1.4, -8.75],
  [3.025, 0.808, -8.091],
  [3.025, 0.56, -7.72],
];

export const CURVA_MIEDO: ReadonlyArray<readonly [number, number]> = [
  [0, 0.2], [4.5, 0.15], [8.3, 0.15], [9.3, 0.2], [12.1, 0.25], [14.2, 0.3], [18.2, 0.38],
  [21, 0.4], [25.6, 0.52], [25.7, 0.75], [27.2, 0.72], [28.4, 0.55], [31, 0.45], [34.6, 0.45],
  [36.2, 0.5], [36.8, 0.78], [38.2, 0.85], [42, 0.88], [43, 0.88], [44, 0.95], [46.4, 0.95],
];

export const RESPIRACION_AGUANTADA: readonly [number, number] = [25.8, 27.2];

export const CACERIAS_AF: ReadonlyArray<readonly [number, number, number, number]> = [
  [0, 0.9, 3, 12.73], [1, 1.4, 12.73, 30], [1.5, 2.1, 30, 12.73],
  [8.3, 8.95, 0.53, 4], [9, 9.35, 4, 30], [9.45, 9.8, 30, 12.9],
  [27.6, 28.15, 0.6, 25], [28.25, 28.8, 25, 8.57],
  [42.25, 42.7, 0.53, 14], [42.8, 43.1, 14, 7.5],
];
export const VENTANAS_AF: ReadonlyArray<readonly [number, number]> = [[0, 2.1], [8.3, 9.8], [27.6, 28.8], [42.25, 43.1]];

export const PASOS: ReadonlyArray<number> = [
  3.3, 3.9, 8.75, 9.25, 13.15, 13.7, 14.25, 14.8, 15.35, 15.9, 16.45, 29.3, 29.8, 30.3, 30.75, 34.85, 35.25, 35.6, 37.5, 37.9,
];

export const CAMARA_55 = crearCamara({
  cuadrosClave: CUADROS_CLAVE,
  puntosP: PUNTOS_P,
  curvaMiedo: CURVA_MIEDO,
  aguantada: RESPIRACION_AGUANTADA,
  caceriasAF: CACERIAS_AF,
  ventanasAF: VENTANAS_AF,
  pasos: PASOS,
  ventanasLectura: [[4.5, 8.3], [21.6, 25.6], [31, 34.6], [38.2, 42]],
  ventanasPantalla: [[0, 2.9], [9.8, 12.9], [17, 21]],
  factorLectura: 0.15,
  factorPantalla: 0.4,
  rampa: 0.3,
  sobresalto: [25.62, 25.68],
  soltar: [42.4, 42.8],
  rollApoyo: 1.5,
  mecidas: [
    { t: 42.8, pitch: 0.4, roll: 0.2, y: 0, hz: 6, tau: 0.08 },
    { t: 43, pitch: 0.9, roll: 0.45, y: 0.004, hz: 3.2, tau: 0.18 },
    { t: 46.4, pitch: 0.7, roll: 0.35, y: 0.003, hz: 3.2, tau: 0.18 },
  ],
  // Una exhalación termina en 12.1 (lo pidió sonido): ahí la señal vale −1.
  respiracion: { exhalacionTermina: 12.1, duracion: 60 },
});

export const { miedo, foco, poseBase, respiracion, mano, pose } = CAMARA_55;
