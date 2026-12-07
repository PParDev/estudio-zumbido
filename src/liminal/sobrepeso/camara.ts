// Recorrido de la videocámara (guion.md), en tiempo de la historia. yaw: 0 mira a −z (hacia el elevador desde el
// pasillo); + gira a la izquierda (90 mira a −x). Adentro de la cabina se mira a +z (yaw −180): el panel queda a la
// derecha del cuadro (−x). El espejo del fondo (z = −1.4) nunca entra a cuadro: al entrar miras al piso y giras por la
// pared derecha.
import { bajando, sacudida, suave } from './tiempos';
import { HOJA_POS, LCD } from './escena/medidas';

export type Pose = { pos: [number, number, number]; yaw: number; pitch: number; roll: number; fov: number; foco: number };
type Clave = { t: number; p: [number, number, number]; yaw: number; pitch: number; fov: number; foco: number };

const PANT: Omit<Clave, 't'> = { p: [LCD.x, LCD.y - 0.035, LCD.z - 0.34], yaw: -180, pitch: 3, fov: 50, foco: 0.34 };
const PANT_ABIERTA: Omit<Clave, 't'> = { p: [LCD.x + 0.02, LCD.y - 0.06, LCD.z - 0.42], yaw: -181, pitch: 4, fov: 56, foco: 0.42 };
const HOJA: Omit<Clave, 't'> = { p: [HOJA_POS.x, HOJA_POS.y + 0.01, HOJA_POS.z - 0.47], yaw: -180, pitch: 0, fov: 50, foco: 0.47 };
const BOTONES: Omit<Clave, 't'> = { p: [-0.08, 1.45, -0.62], yaw: -201, pitch: -25, fov: 56, foco: 0.62 };
// las puertas de frente: tu reflejo al centro y, a la izquierda del cuadro, la mancha
const PUERTAS: Omit<Clave, 't'> = { p: [0.0, 1.5, -1.05], yaw: -174.5, pitch: -2, fov: 56, foco: 1.05 };
const PUERTAS_CERCA: Omit<Clave, 't'> = { p: [0.0, 1.5, -1.05], yaw: -174.5, pitch: -3, fov: 48, foco: 1.05 };
const AFUERA: Omit<Clave, 't'> = { p: [0.2, 1.5, -0.9], yaw: -180, pitch: 0, fov: 50, foco: 8 };
const PLACA: Omit<Clave, 't'> = { p: [0.2, 1.5, -0.85], yaw: -179.8, pitch: 0.8, fov: 10, foco: 15.8 };
const PASILLO_FONDO: Omit<Clave, 't'> = { p: [0.2, 1.5, -0.85], yaw: -179.8, pitch: 2.2, fov: 26, foco: 14 };

const K: Clave[] = [
  // piso 12: por el pasillo hacia el elevador
  { t: 4.0, p: [0.4, 1.56, 9.6], yaw: 4, pitch: -2, fov: 55, foco: 9 },
  { t: 6.2, p: [0.32, 1.56, 6.6], yaw: 2, pitch: -2.5, fov: 55, foco: 6 },
  { t: 8.2, p: [0.25, 1.55, 3.3], yaw: 0, pitch: -3, fov: 55, foco: 3.3 },
  // las puertas se abren: miras al piso para entrar
  { t: 8.8, p: [0.25, 1.53, 2.7], yaw: 0, pitch: -50, fov: 55, foco: 1.6 },
  { t: 10.2, p: [0.22, 1.5, -0.2], yaw: -10, pitch: -55, fov: 55, foco: 1.2 },
  { t: 10.9, p: [0.12, 1.48, -0.6], yaw: -95, pitch: -22, fov: 55, foco: 0.8 },
  { t: 11.8, ...BOTONES },
  { t: 13.6, ...BOTONES },
  { t: 14.4, ...PANT },
  { t: 21.6, ...PANT },
  { t: 22.3, ...HOJA },
  { t: 33.9, ...HOJA },
  { t: 34.6, ...PANT },
  { t: 47.8, ...PANT },
  { t: 48.6, ...PUERTAS },
  { t: 54.6, ...PUERTAS },
  { t: 57.0, ...PUERTAS_CERCA },
  { t: 59.2, ...PUERTAS_CERCA },
  // frenón: a la pantalla (el encuadre del adelanto)
  { t: 59.9, ...PANT_ABIERTA },
  { t: 63.2, ...PANT_ABIERTA },
  // afuera: la placa vacía y la lámpara del fondo
  { t: 64.2, ...AFUERA },
  { t: 65.6, ...AFUERA },
  { t: 67.4, ...PLACA },
  { t: 73.4, ...PLACA },
  { t: 74.2, ...PANT },
  { t: 77.2, ...PANT },
  { t: 77.6, ...PASILLO_FONDO },
  { t: 80.0, ...PASILLO_FONDO },
  { t: 81.0, ...PUERTAS },
  { t: 86.6, ...PUERTAS_CERCA },
  { t: 88.5, ...PUERTAS_CERCA },
];


const ease = (k: number) => k * k * (3 - 2 * k);
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

const base = (t: number): Clave => {
  if (t <= K[0].t) return K[0];
  for (let i = 0; i < K.length - 1; i++) {
    const a = K[i];
    const b = K[i + 1];
    if (t <= b.t) {
      const kk = (t - a.t) / (b.t - a.t);
      const k = b.t - a.t < 0.75 ? ease(ease(kk)) : ease(kk);
      return {
        t,
        p: [mezcla(a.p[0], b.p[0], k), mezcla(a.p[1], b.p[1], k), mezcla(a.p[2], b.p[2], k)],
        yaw: mezcla(a.yaw, b.yaw, k),
        pitch: mezcla(a.pitch, b.pitch, k),
        fov: Math.exp(mezcla(Math.log(a.fov), Math.log(b.fov), k)),
        foco: Math.exp(mezcla(Math.log(a.foco), Math.log(b.foco), k)),
      };
    }
  }
  return K[K.length - 1];
};

/** Velocidad horizontal (m/s). */
const velocidad = (t: number) => {
  const a = base(t - 0.05).p;
  const b = base(t + 0.05).p;
  return Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.1;
};

const ruido = (t: number, s: number) => Math.sin(t * 0.73 + s) * 0.5 + Math.sin(t * 1.37 + s * 2.1) * 0.3 + Math.sin(t * 2.91 + s * 3.7) * 0.2;

export const pose = (t: number): Pose => {
  const c = base(t);
  const v = Math.min(1, velocidad(t) / 0.9);
  // en las lecturas (pantalla, hoja) la mano se calma
  const lectura = suave(14.0, 14.6, t) * (1 - suave(47.6, 48.0, t));
  const mano = 1 - 0.6 * lectura;
  // la cabina baja: vibración fina; el frenón: sacudida
  const vib = bajando(t) ? 1 : 0;
  const sac = sacudida(t);
  const tiembla = 0.3 * suave(52.0, 53.0, t) * (1 - suave(63.0, 64.0, t));
  const paso = Math.sin(t * Math.PI * 2 * 1.8);
  const zoomK = 50 / c.fov;
  const freno = Math.sqrt(zoomK) * Math.max(1, zoomK * 0.45);
  const dYaw = (ruido(t, 1) * 0.55 * mano + v * 0.35 * Math.sin(t * Math.PI * 1.8) + tiembla * 0.5 * ruido(t * 9, 4)) / freno;
  const dPitch = (ruido(t, 2) * 0.4 * mano + v * 0.5 * paso + tiembla * 0.6 * ruido(t * 11, 5) + vib * 0.12 * Math.sin(t * 71) + sac * 2.2) / freno;
  const roll = ruido(t, 3) * 0.9 * mano + v * 0.6 * Math.sin(t * Math.PI * 1.8 + 0.4) + sac * 1.5;
  const dy = vib * 0.0012 * Math.sin(t * 89) + sac * 0.025;
  return {
    pos: [c.p[0] + ruido(t, 7) * 0.006 * mano, c.p[1] + ruido(t, 8) * 0.006 * mano + v * 0.018 * paso + dy, c.p[2] + ruido(t, 9) * 0.006 * mano],
    yaw: c.yaw + dYaw,
    pitch: c.pitch + dPitch,
    roll,
    fov: c.fov,
    foco: c.foco,
  };
};
