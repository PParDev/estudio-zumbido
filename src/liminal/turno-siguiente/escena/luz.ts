// Las 476 lámparas del plafón: rejilla, zonas apagadas A y B, variación por lámpara (semilla 52), parpadeos, apagón,
// curva de luz para el zumbido y exposición automática. Archivo PURO (sin three ni React): lo importan la escena y
// scripts/curva-luz.mjs, para que imagen y sonido salgan del mismo código.
//
// Módulo compartido: `crearLuz(cfg)` arma las lámparas de una versión (tiempos, ruta, lámparas fijas, tramos sin
// parpadeo). Abajo está la instancia de la de 55 s con los nombres exportados de siempre; el piloto de 90 s arma la
// suya en src/liminal/turno-siguiente-90/luz.ts.

import { APAGON, CONGELADO, CUADROS, FPS, tGuion } from '../tiempos';
import { CAMARA_55, mulberry32, type Pose, type V3 } from '../camara';

export const LAMP_Y = 2.69;
export const LAMP_NX = 17; // i = 0 … 16 → X = 1.2 + 2.4·i
export const LAMP_NZ = 28; // j = −17 … 10 → Z = 1.2 + 2.4·j
export const LAMP_J0 = -17;
export const lampX = (i: number) => 1.2 + 2.4 * i;
export const lampZ = (j: number) => 1.2 + 2.4 * j;

export type TipoLampara = 'normal' | 'calida' | 'fria' | 'verdosa' | 'amarillenta' | 'apagada' | 'parpadea' | 'zona' | 'orilla';

export const COLOR_LAMPARA: Record<TipoLampara, string> = {
  normal: '#fbf6e6',
  calida: '#fff0d2',
  fria: '#eef3fb',
  verdosa: '#eefae4',
  amarillenta: '#f3ead0',
  apagada: '#cfcbbd',
  parpadea: '#fbf6e6',
  zona: '#cfcbbd',
  orilla: '#fbf6e6',
};

export type Lampara = {
  i: number;
  j: number;
  x: number;
  z: number;
  tipo: TipoLampara;
  base: number; // 1 normal, 0.35 orilla, 0 apagada / zona
  bichos: boolean;
  parpadeos: Array<[number, number]>; // [inicio, duración] en segundos de guion, cuantizados a cuadros
};

/** Lo que cambia de una versión a otra. */
export type ConfigLuz = {
  fps: number;
  cuadros: number;
  tGuion: (cuadro: number) => number;
  apagon: { inicio: number; fin: number };
  congelado: number;
  /** Ruta de la cámara (puntos P para las reglas de lámparas y la pose base para la curva). */
  puntosP: ReadonlyArray<V3>;
  poseBase: (t: number) => Pose;
  /** Tramos [a, b] en los que ningún parpadeo puede caer (un parpadeo [t0, t0 + 0.1] que los toque se quita). */
  sinParpadeo: ReadonlyArray<readonly [number, number]>;
  /** Lámparas (x, z) que nunca se apagan ni parpadean y van en color normal. */
  fijas?: ReadonlyArray<readonly [number, number]>;
};

// Las hojas y la pantalla (centros en planta) para las reglas de distancia. Mismas en todas las versiones.
const HOJAS_Y_PANTALLA: ReadonlyArray<[number, number]> = [
  [0.003, -2.4],
  [1.797, -7.25],
  [-0.057, -9.0],
  [3.025, -7.567],
  [4.8, -15.0],
];

const enZonaA = (x: number, z: number) => x <= 18.0 + 1e-6 && z <= -15.6 + 1e-6;
const enOrillaA = (x: number, z: number) =>
  (Math.abs(z - -13.2) < 1e-3 && x <= 18.0 + 1e-6) || (Math.abs(x - 20.4) < 1e-3 && z <= -13.2 + 1e-6);
const enZonaB = (x: number, z: number) => x >= 15.6 - 1e-6 && x <= 30.0 + 1e-6 && z >= 10.8 - 1e-6 && z <= 25.2 + 1e-6;
const enOrillaB = (x: number, z: number) =>
  ((Math.abs(x - 13.2) < 1e-3 || Math.abs(x - 32.4) < 1e-3) && z >= 8.4 - 1e-6 && z <= 25.2 + 1e-6) ||
  (Math.abs(z - 8.4) < 1e-3 && x >= 13.2 - 1e-6 && x <= 32.4 + 1e-6);

const distPlanta = (x: number, z: number, p: [number, number]) => Math.hypot(x - p[0], z - p[1]);

const PARPADEO_DUR = 0.1;
const RADIO_CURVA = 10;

/** Luz de referencia: un punto del cuarto con todas las lámparas normales y el 3 % de apagadas sueltas. */
export const LUZ_REFERENCIA = 0.95;
const GANANCIA_MIN = 0.85;
const GANANCIA_MAX = 2.0; // tope: en el apagón las sillas y el piso no se reconocen; al volver, nunca cuadro blanco
const TAU_EXPOSICION = 0.15; // 95 % en ~0.45 s

type Tablas = { curva: Float32Array; ganancia: Float32Array };

export type Luz = ReturnType<typeof crearLuz>;

export const crearLuz = (cfg: ConfigLuz) => {
  const FPS_ = cfg.fps;
  const CUADROS_ = cfg.cuadros;
  const CONGELADO_ = cfg.congelado;
  const fijas = cfg.fijas ?? [];
  const esFija = (x: number, z: number) => fijas.some(([fx, fz]) => Math.abs(fx - x) < 1e-3 && Math.abs(fz - z) < 1e-3);

  const LAMPARAS: ReadonlyArray<Lampara> = (() => {
    const rTipo = mulberry32(52);
    const rBichos = mulberry32(52 * 7 + 1);
    const rParp = mulberry32(52 * 13 + 5);
    const out: Lampara[] = [];
    for (let jj = 0; jj < LAMP_NZ; jj++) {
      for (let i = 0; i < LAMP_NX; i++) {
        const j = LAMP_J0 + jj;
        const x = lampX(i);
        const z = lampZ(j);
        const rt = rTipo();
        const rb = rBichos();
        let tipo: TipoLampara = 'normal';
        let base = 1;
        const cercaHoja = HOJAS_Y_PANTALLA.some((p) => distPlanta(x, z, p) < 3);
        const lejosRuta = cfg.puntosP.every((p) => distPlanta(x, z, [p[0], p[2]]) > 10);
        if (enZonaA(x, z) || enZonaB(x, z)) {
          tipo = 'zona';
          base = 0;
        } else if (enOrillaA(x, z) || enOrillaB(x, z)) {
          tipo = 'orilla';
          base = 0.35;
        } else if (rt < 0.04) tipo = 'calida';
        else if (rt < 0.07) tipo = 'fria';
        else if (rt < 0.09) tipo = 'verdosa';
        else if (rt < 0.15) tipo = 'amarillenta';
        else if (rt < 0.18) tipo = cercaHoja ? 'normal' : 'apagada';
        else if (rt < 0.2) tipo = cercaHoja || !lejosRuta ? 'normal' : 'parpadea';
        if (esFija(x, z)) {
          tipo = 'normal';
          base = 1;
        }
        if (tipo === 'apagada') base = 0;
        // Bichos muertos en el 5 % de los difusores encendidos, ninguno sobre las hojas.
        const hojaCerca = HOJAS_Y_PANTALLA.slice(0, 4).some((p) => distPlanta(x, z, p) < 1.6);
        const bichos = base > 0 && rb < 0.05 && !hojaCerca;
        const parpadeos: Array<[number, number]> = [];
        if (tipo === 'parpadea') {
          let t = 0.5 + rParp() * 4;
          while (t < CONGELADO_) {
            const t0 = Math.round(t * FPS_) / FPS_;
            const choca = cfg.sinParpadeo.some(([a, b]) => t0 + PARPADEO_DUR > a && t0 < b);
            if (!choca && t0 + PARPADEO_DUR < CONGELADO_) parpadeos.push([t0, PARPADEO_DUR]);
            t += 4 + rParp() * 7;
          }
        }
        out.push({ i, j, x, z, tipo, base, bichos, parpadeos });
      }
    }
    return out;
  })();

  const lamparaEn = (i: number, j: number) => LAMPARAS[(j - LAMP_J0) * LAMP_NX + i];

  /** ¿Está apagado todo el cuarto? (apagón: inicio ≤ t < fin). */
  const enApagon = (t: number) => t >= cfg.apagon.inicio - 1e-9 && t < cfg.apagon.fin - 1e-9;

  /** Intensidad (0–1) de una lámpara en `t` (segundos de guion). El tubo se apaga y prende al instante. */
  const intensidad = (l: Lampara, t: number): number => {
    if (l.base === 0) return 0;
    if (enApagon(t)) return 0;
    let k = 1;
    for (const [t0, d] of l.parpadeos) {
      if (t >= t0 - 1e-6 && t < t0 + d - 1e-6) {
        // primer cuadro a medias, luego casi apagado
        k = t < t0 + 1 / FPS_ - 1e-6 ? 0.25 : 0.03;
        break;
      }
    }
    return l.base * k;
  };

  /** Luz media de las lámparas alrededor de un punto (0–1), pesada por 1/(d²+2) en planta, radio 10 m. */
  const luzLocal = (p: V3, t: number) => {
    let s = 0;
    let w = 0;
    for (const l of LAMPARAS) {
      const d2 = (l.x - p[0]) ** 2 + (l.z - p[2]) ** 2;
      if (d2 > RADIO_CURVA * RADIO_CURVA) continue;
      const wi = 1 / (d2 + 2);
      s += wi * intensidad(l, t);
      w += wi;
    }
    return w > 0 ? s / w : 0;
  };

  let tablas: Tablas | null = null;
  /** Curva por cuadro (luz de lámparas alrededor de la cámara, ANTES de la exposición) y ganancia de la cámara. */
  const tablasLuz = (): Tablas => {
    if (tablas) return tablas;
    const curva = new Float32Array(CUADROS_);
    const ganancia = new Float32Array(CUADROS_);
    const k = 1 - Math.exp(-1 / FPS_ / TAU_EXPOSICION);
    let g = 1;
    for (let n = 0; n < CUADROS_; n++) {
      const t = Math.min(cfg.tGuion(n), CONGELADO_);
      const c = luzLocal(cfg.poseBase(t).pos, t);
      curva[n] = c;
      const objetivo = Math.min(GANANCIA_MAX, Math.max(GANANCIA_MIN, LUZ_REFERENCIA / Math.max(c, 0.02)));
      if (n === 0) g = objetivo;
      else if (cfg.tGuion(n) < CONGELADO_) g += (objetivo - g) * k;
      ganancia[n] = g;
    }
    tablas = { curva, ganancia };
    return tablas;
  };

  const curvaLuz = (cuadro: number) => tablasLuz().curva[Math.max(0, Math.min(CUADROS_ - 1, Math.round(cuadro)))];
  const ganancia = (cuadro: number) => tablasLuz().ganancia[Math.max(0, Math.min(CUADROS_ - 1, Math.round(cuadro)))];

  /** ¿Se ve la lámpara en el cuadro de la cámara base en `t`? (para que sonido sepa qué parpadeos se ven). */
  const lamparaEnCuadro = (l: Lampara, t: number) => {
    const b = cfg.poseBase(t);
    const yr = (b.yaw * Math.PI) / 180;
    const pr = (b.pitch * Math.PI) / 180;
    const f: V3 = [-Math.sin(yr) * Math.cos(pr), Math.sin(pr), -Math.cos(yr) * Math.cos(pr)];
    const r: V3 = [Math.cos(yr), 0, -Math.sin(yr)];
    const u: V3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const d: V3 = [l.x - b.pos[0], LAMP_Y - b.pos[1], l.z - b.pos[2]];
    const zc = d[0] * f[0] + d[1] * f[1] + d[2] * f[2];
    if (zc <= 0.1) return false;
    const xc = d[0] * r[0] + d[1] * r[1] + d[2] * r[2];
    const yc = d[0] * u[0] + d[1] * u[1] + d[2] * u[2];
    const tv = Math.tan((b.fov * Math.PI) / 360);
    return Math.abs(yc / zc) < tv && Math.abs(xc / zc) < tv * (4 / 3);
  };

  return { cfg, LAMPARAS, lamparaEn, enApagon, intensidad, luzLocal, tablasLuz, curvaLuz, ganancia, lamparaEnCuadro };
};

// ===============================================================================================================
// La de 55 s
// ===============================================================================================================

export const LUZ_55 = crearLuz({
  fps: FPS,
  cuadros: CUADROS,
  tGuion,
  apagon: APAGON,
  congelado: CONGELADO,
  puntosP: CAMARA_55.PUNTOS_P,
  poseBase: CAMARA_55.poseBase,
  // D2: ningún parpadeo a 0.1 s o menos del apagón (y ninguno desde el congelado).
  sinParpadeo: [[APAGON.inicio - 0.1, APAGON.fin + 0.1]],
});

export const { LAMPARAS, lamparaEn, enApagon, intensidad, luzLocal, tablasLuz, curvaLuz, ganancia, lamparaEnCuadro } = LUZ_55;
