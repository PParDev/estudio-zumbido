// El remolino de Tilo (la firma del canal). Un mechón que sale de la coronilla y cambia de forma:
//   normal    rizo suave que rebota con cada paso (resorte con retraso)
//   duda      se enrosca en un "?" con su punto flotando arriba de la cabeza
//   entendio  se estira recto hacia arriba como un "!" (con su punto), con un "boing"
//   triunfo   el "!" más alto posible (celebra)
//   erizado   susto: zigzag tieso que tiembla
//   caido     tristeza: cae de lado
// El punto es una bolita de pelo que queda entre la cabeza y el trazo, unida por un hilo casi invisible.
// Coordenadas: las de la cabeza (origen en su centro, sin escala), Tilo mira a +z. Todo es función del tiempo.
import * as THREE from 'three';
import { clamp, mezcla, resorte, type V3 } from '../motor/curvas';

export type EstadoRemolino = 'normal' | 'duda' | 'entendio' | 'triunfo' | 'erizado' | 'caido';
export type ClaveRemolino = { t: number; estado: EstadoRemolino };
export type FormaRemolino = { puntos: V3[]; radios: number[]; punto: V3; rPunto: number };

/** Puntos del eje del tubo (siempre los mismos, para mezclar formas punto a punto). */
export const N_REMOLINO = 44;

const RAIZ: V3 = [0, 0.212, -0.02];
const PUNTO: V3 = [0, 0.272, 0];

type Def = { eje: V3[]; r: number[]; rPunto: number; flex: number };

const DEFS: Record<EstadoRemolino, Def> = {
  normal: {
    eje: [RAIZ, [0, 0.262, -0.026], [0.006, 0.305, -0.016], [0.022, 0.342, -0.006], [0.048, 0.362, 0], [0.074, 0.356, 0.002], [0.088, 0.334, 0.002], [0.082, 0.313, 0], [0.064, 0.308, -0.002]],
    r: [0.026, 0.023, 0.02, 0.017, 0.015, 0.013, 0.012, 0.011, 0.01],
    rPunto: 0,
    flex: 1,
  },
  duda: {
    eje: [RAIZ, PUNTO, [0, 0.302, 0], [0, 0.328, 0], [0, 0.36, 0], [0.012, 0.39, 0], [0.046, 0.41, 0], [0.074, 0.437, 0], [0.082, 0.474, 0], [0.064, 0.509, 0], [0.026, 0.526, 0], [-0.02, 0.522, 0], [-0.056, 0.5, 0], [-0.071, 0.47, 0]],
    r: [0.004, 0.004, 0.004, 0.012, 0.019, 0.021, 0.021, 0.021, 0.021, 0.021, 0.02, 0.019, 0.018, 0.017],
    rPunto: 0.026,
    flex: 0.45,
  },
  entendio: {
    eje: [RAIZ, PUNTO, [0, 0.302, 0], [0, 0.328, 0], [0, 0.37, 0], [0, 0.42, 0], [0, 0.47, 0], [0, 0.51, 0], [0, 0.54, 0]],
    r: [0.004, 0.004, 0.004, 0.011, 0.016, 0.021, 0.025, 0.027, 0.026],
    rPunto: 0.027,
    flex: 0.35,
  },
  triunfo: {
    eje: [RAIZ, PUNTO, [0, 0.302, 0], [0, 0.328, 0], [0, 0.39, 0], [0, 0.46, 0], [0, 0.53, 0], [0, 0.59, 0], [0, 0.63, 0]],
    r: [0.004, 0.004, 0.004, 0.012, 0.018, 0.023, 0.027, 0.029, 0.028],
    rPunto: 0.028,
    flex: 0.3,
  },
  erizado: {
    eje: [RAIZ, [0, 0.27, -0.01], [0.032, 0.31, 0], [-0.026, 0.352, 0], [0.03, 0.396, 0], [-0.022, 0.442, 0], [0.012, 0.49, 0]],
    r: [0.026, 0.021, 0.018, 0.015, 0.012, 0.009, 0.006],
    rPunto: 0,
    flex: 0.15,
  },
  caido: {
    eje: [RAIZ, [0.03, 0.262, -0.012], [0.08, 0.272, 0], [0.13, 0.257, 0.006], [0.18, 0.226, 0.01], [0.22, 0.18, 0.012], [0.246, 0.13, 0.012]],
    r: [0.026, 0.021, 0.018, 0.016, 0.014, 0.012, 0.01],
    rPunto: 0,
    flex: 1.3,
  },
};

type Forma = { puntos: V3[]; radios: number[]; rPunto: number; flex: number };

/** Remuestrea cada forma a N puntos repartidos por largo (para que las formas se mezclen bien). */
const FORMAS = Object.fromEntries(
  (Object.keys(DEFS) as EstadoRemolino[]).map((k) => {
    const d = DEFS[k];
    const curva = new THREE.CatmullRomCurve3(
      d.eje.map((p) => new THREE.Vector3(...p)),
      false,
      'centripetal',
    );
    const puntos: V3[] = [];
    const radios: number[] = [];
    for (let i = 0; i < N_REMOLINO; i++) {
      const u = i / (N_REMOLINO - 1);
      const p = curva.getPointAt(u);
      puntos.push([p.x, p.y, p.z]);
      const t = curva.getUtoTmapping(u, 0) * (d.r.length - 1);
      const j = Math.min(d.r.length - 2, Math.floor(t));
      radios.push(mezcla(d.r[j], d.r[j + 1], t - j));
    }
    return [k, { puntos, radios, rPunto: d.rPunto, flex: d.flex } satisfies Forma];
  }),
) as Record<EstadoRemolino, Forma>;

const mezclarForma = (a: Forma, b: Forma, u: number): Forma => ({
  puntos: a.puntos.map((p, i) => [mezcla(p[0], b.puntos[i][0], u), mezcla(p[1], b.puntos[i][1], u), mezcla(p[2], b.puntos[i][2], u)] as V3),
  radios: a.radios.map((r, i) => Math.max(0.003, mezcla(r, b.radios[i], u))),
  rPunto: Math.max(0, mezcla(a.rPunto, b.rPunto, u)),
  flex: mezcla(a.flex, b.flex, clamp(u)),
});

/** Forma (sin inercia) en el tiempo t: cada cambio llega con resorte (~0.4 s, pasa de largo y regresa). */
const formaBase = (claves: ClaveRemolino[], t: number, hasta = claves.length): Forma => {
  let k = -1;
  for (let i = 0; i < hasta; i++) if (claves[i].t <= t) k = i;
  if (k < 0) return FORMAS[claves.length > 0 ? claves[0].estado : 'normal'];
  const destino = FORMAS[claves[k].estado];
  if (k === 0) return destino;
  const origen = formaBase(claves, claves[k].t, k);
  const x = t - claves[k].t;
  const u = resorte(x, 2.6, 0.38);
  const f = mezclarForma(origen, destino, u);
  // "boing": el mechón se estira y se encoge desde la raíz
  const b = 0.2 * Math.exp(-7 * x) * Math.sin(24 * x);
  f.puntos = f.puntos.map((p, i) => {
    const s = i / (N_REMOLINO - 1);
    const k2 = 1 + b * s;
    return [RAIZ[0] + (p[0] - RAIZ[0]) * k2, RAIZ[1] + (p[1] - RAIZ[1]) * k2, RAIZ[2] + (p[2] - RAIZ[2]) * k2];
  });
  return f;
};

/**
 * Forma final del remolino: la de las claves más la inercia (desplazamiento del resorte, en coordenadas de la cabeza)
 * que lo hace rebotar con cada paso y seguir de largo al frenar.
 */
export const formaRemolino = (claves: ClaveRemolino[], t: number, inercia: V3): FormaRemolino => {
  const f = formaBase(claves, t);
  const tieso = claves.length > 0 && formaEstado(claves, t) === 'erizado';
  const puntos = f.puntos.map((p, i) => {
    const s = i / (N_REMOLINO - 1);
    const w = s * s * f.flex;
    let x = p[0] + inercia[0] * w;
    let y = p[1] + inercia[1] * w;
    const z = p[2] + inercia[2] * w;
    if (tieso) {
      x += 0.004 * Math.sin(t * 95 + i * 1.7) * s;
      y += 0.003 * Math.sin(t * 81 + i * 2.3) * s;
    }
    return [x, y, z] as V3;
  });
  const sp = 0.2 * 0.2 * f.flex;
  return {
    puntos,
    radios: f.radios,
    punto: [PUNTO[0] + inercia[0] * sp, PUNTO[1] + inercia[1] * sp, PUNTO[2] + inercia[2] * sp],
    rPunto: f.rPunto,
  };
};

export const formaEstado = (claves: ClaveRemolino[], t: number): EstadoRemolino => {
  let e: EstadoRemolino = claves.length > 0 ? claves[0].estado : 'normal';
  for (const c of claves) if (c.t <= t) e = c.estado;
  return e;
};
