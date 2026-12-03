// Recorrido de la videocámara (guion.md), en tiempo de la historia. yaw: 0 mira a −z (al fondo); + gira a la izquierda
// (90 mira a −x). Los cambios de nivel son cortes a la mitad de cada desgarro (dos claves pegadas).
import { CAMBIOS, suave } from './tiempos';
import { CARRO, HOJA_POS, PANTALLA } from './escena/medidas';

export type Pose = { pos: [number, number, number]; yaw: number; pitch: number; roll: number; fov: number; foco: number };
type Clave = { t: number; p: [number, number, number]; yaw: number; pitch: number; fov: number; foco: number };

const PANT: Omit<Clave, 't'> = { p: [PANTALLA.x, PANTALLA.y - 0.075, PANTALLA.z + 0.76], yaw: 0, pitch: 0, fov: 50, foco: 0.76 };
const HOJA: Omit<Clave, 't'> = { p: [HOJA_POS.x, HOJA_POS.y + 0.012, HOJA_POS.z + 0.49], yaw: 0, pitch: 0, fov: 50, foco: 0.49 };
const CHAPA: Omit<Clave, 't'> = { p: [CARRO.x + 1.24, 1.04, CARRO.z - 0.27], yaw: 90, pitch: -36, fov: 40, foco: 0.5 };
// el encuadre del adelanto y de 69.0 en adelante
const LEJOS: Omit<Clave, 't'> = { p: [0.3, 1.5, -2.6], yaw: 3.6, pitch: -1.2, fov: 13.5, foco: 27 };

const K: Clave[] = [
  // −1: hacia el cajero
  { t: 4.0, p: [0.4, 1.55, -5.5], yaw: 9, pitch: -2, fov: 55, foco: 8 },
  { t: 5.6, p: [0.2, 1.55, -8.0], yaw: 14, pitch: -2, fov: 55, foco: 8 },
  { t: 8.4, p: [-0.8, 1.55, -13.5], yaw: 8, pitch: -3, fov: 55, foco: 5 },
  { t: 10.2, p: [-1.75, 1.45, -17.6], yaw: 2, pitch: -3, fov: 53, foco: 1.8 },
  { t: 11.2, ...PANT },
  { t: 20.4, ...PANT },
  { t: 21.2, ...HOJA },
  { t: 32.0, ...HOJA },
  { t: 33.2, p: [0.3, 1.52, -18.4], yaw: -9, pitch: 2, fov: 46, foco: 12 },
  { t: 34.6, p: [0.7, 1.52, -20.2], yaw: -10, pitch: 2.6, fov: 27, foco: 11 },
  { t: 36.0, p: [1.3, 1.54, -23.0], yaw: -9.4, pitch: 3.2, fov: 30, foco: 9 },
  { t: 37.6, p: [2.1, 1.55, -27.0], yaw: -7, pitch: 5, fov: 46, foco: 5 },
  { t: CAMBIOS[0], p: [2.6, 1.5, -30.2], yaw: -2, pitch: -14, fov: 55, foco: 4 },
  // −2: el coche, la llave, la flecha
  { t: CAMBIOS[0] + 0.001, p: [1.1, 1.55, -22.6], yaw: 13, pitch: -4, fov: 55, foco: 8 },
  { t: 39.8, p: [1.0, 1.55, -23.6], yaw: 14, pitch: -5, fov: 55, foco: 7 },
  { t: 41.2, p: [0.5, 1.5, -28.0], yaw: 33, pitch: -9, fov: 55, foco: 3 },
  { t: 42.3, ...CHAPA },
  { t: 44.6, ...CHAPA },
  { t: 45.9, p: [0.9, 1.5, -27.8], yaw: -25, pitch: 4.5, fov: 50, foco: 4.6 },
  { t: CAMBIOS[1], p: [1.0, 1.5, -27.6], yaw: -23, pitch: 5, fov: 30, foco: 4.8 },
  // −3: no te acercas
  { t: CAMBIOS[1] + 0.001, p: [1.0, 1.55, -19.6], yaw: 8, pitch: -4, fov: 55, foco: 10 },
  { t: 49.4, p: [1.2, 1.55, -20.6], yaw: 10, pitch: -4, fov: 55, foco: 9 },
  { t: 51.8, p: [2.2, 1.5, -24.4], yaw: 33, pitch: -7, fov: 50, foco: 6 },
  { t: 54.8, p: [2.2, 1.5, -24.4], yaw: 33, pitch: -7.5, fov: 40, foco: 6 },
  { t: 55.5, p: [2.2, 1.5, -24.4], yaw: 40.7, pitch: -10.3, fov: 9, foco: 5.8 },
  { t: 56.5, p: [2.2, 1.5, -24.4], yaw: 40.7, pitch: -10.3, fov: 8.5, foco: 5.8 },
  { t: 57.2, p: [2.2, 1.5, -24.4], yaw: 24.4, pitch: -7.0, fov: 12, foco: 7.1 },
  { t: CAMBIOS[2], p: [2.2, 1.5, -24.4], yaw: 24.4, pitch: -7.0, fov: 11, foco: 7.1 },
  // −4: el número en la columna, el coche al fondo, zoom lento
  { t: CAMBIOS[2] + 0.001, p: [0.5, 1.5, -1.2], yaw: -18.5, pitch: -0.5, fov: 30, foco: 8 },
  { t: 60.0, p: [0.5, 1.5, -1.4], yaw: -18.5, pitch: -0.5, fov: 30, foco: 8 },
  { t: 61.6, p: [0.45, 1.5, -1.8], yaw: 3.2, pitch: -2, fov: 46, foco: 22 },
  { t: 66.0, p: [0.35, 1.5, -2.5], yaw: 3.4, pitch: -1.8, fov: 36, foco: 27 },
  { t: 69.0, ...LEJOS },
  { t: 88.5, ...LEJOS },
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

/** Velocidad horizontal (m/s); en los cortes de nivel no cuenta el salto. */
const velocidad = (t: number) => {
  if (CAMBIOS.some((c) => Math.abs(t - c) < 0.06)) return 1;
  const a = base(t - 0.05).p;
  const b = base(t + 0.05).p;
  return Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.1;
};

const ruido = (t: number, s: number) => Math.sin(t * 0.73 + s) * 0.5 + Math.sin(t * 1.37 + s * 2.1) * 0.3 + Math.sin(t * 2.91 + s * 3.7) * 0.2;

export const pose = (t: number): Pose => {
  const c = base(t);
  const v = Math.min(1, velocidad(t) / 0.9);
  // en las lecturas (pantalla, hoja) la mano se calma
  const lectura = suave(11.0, 11.6, t) * (1 - suave(31.8, 32.2, t));
  const mano = 1 - 0.7 * lectura;
  // te tiemblan las manos con Alguien al volante
  const tiembla = 0.35 * suave(69.0, 70.0, t) + 0.35 * suave(84.6, 86.0, t);
  const paso = Math.sin(t * Math.PI * 2 * 1.8);
  // con zoom el ángulo se reduce (en pantalla se sigue notando más)
  const zoomK = 50 / c.fov;
  const freno = Math.sqrt(zoomK) * Math.max(1, zoomK * 0.45);
  const dYaw = (ruido(t, 1) * 0.55 * mano + v * 0.35 * Math.sin(t * Math.PI * 1.8) + tiembla * 0.5 * ruido(t * 9, 4)) / freno;
  const dPitch = (ruido(t, 2) * 0.4 * mano + v * 0.5 * paso + tiembla * 0.6 * ruido(t * 11, 5)) / freno;
  const roll = ruido(t, 3) * 0.9 * mano + v * 0.6 * Math.sin(t * Math.PI * 1.8 + 0.4);
  return {
    pos: [c.p[0] + ruido(t, 7) * 0.006 * mano, c.p[1] + ruido(t, 8) * 0.006 * mano + v * 0.018 * paso, c.p[2] + ruido(t, 9) * 0.006 * mano],
    yaw: c.yaw + dYaw,
    pitch: c.pitch + dPitch,
    roll,
    fov: c.fov,
    foco: c.foco,
  };
};
