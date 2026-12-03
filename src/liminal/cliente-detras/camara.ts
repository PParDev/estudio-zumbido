// Recorrido de la videocámara por tramos (guion.md). Cuadros clave en tiempo de la historia; entre uno y otro, curva
// suave. Encima, la mano: deriva lenta, pasos al caminar, temblor fuerte en las monedas (59.5–64).
// yaw: 0 mira a −z (al fondo de la tienda); −90 mira a +x (al mostrador); ±180 mira a +z (a la puerta).

export type Pose = { pos: [number, number, number]; yaw: number; pitch: number; roll: number; fov: number; foco: number };
type Clave = { t: number; p: [number, number, number]; yaw: number; pitch: number; fov: number; foco: number };

const HOJA: Omit<Clave, 't'> = { p: [2.62, 1.22, -2.4], yaw: -90, pitch: 0, fov: 50, foco: 0.47 };
const MONITOR: Omit<Clave, 't'> = { p: [2.42, 1.23, -3.2], yaw: -90, pitch: 0, fov: 56, foco: 0.7 };
const MONITOR_CERCA: Omit<Clave, 't'> = { p: [2.575, 1.21, -3.2], yaw: -90, pitch: 0, fov: 62, foco: 0.55 };
const PASILLO: Omit<Clave, 't'> = { p: [2.42, 1.42, -3.2], yaw: 85, pitch: -7, fov: 55, foco: 6 };
const REFRI: Omit<Clave, 't'> = { p: [2.5, 1.45, -3.4], yaw: 19, pitch: -4.5, fov: 22, foco: 4.6 };
const MONEDAS: Omit<Clave, 't'> = { p: [2.6, 1.45, -2.0], yaw: -90, pitch: -55, fov: 50, foco: 0.6 };
const PUERTA: Omit<Clave, 't'> = { p: [-2.0, 1.55, -1.5], yaw: -180, pitch: -3, fov: 55, foco: 1.5 };

const K: Clave[] = [
  { t: 4.0, p: [-2.0, 1.55, 3.4], yaw: 0, pitch: -3, fov: 55, foco: 3.4 },
  { t: 5.6, p: [-2.0, 1.55, 3.0], yaw: 0, pitch: -3, fov: 55, foco: 3.0 },
  { t: 8.0, p: [-2.0, 1.55, 1.0], yaw: 0, pitch: -4, fov: 55, foco: 4 },
  { t: 10.5, p: [-1.6, 1.55, -1.0], yaw: -35, pitch: -5, fov: 55, foco: 4 },
  { t: 13.5, p: [0.4, 1.55, -1.9], yaw: -75, pitch: -5, fov: 55, foco: 3.5 },
  { t: 16.5, p: [2.0, 1.45, -2.3], yaw: -88, pitch: -10, fov: 55, foco: 1.2 },
  { t: 17.8, ...HOJA },
  { t: 29.0, ...HOJA },
  { t: 30.3, ...MONITOR },
  { t: 37.0, ...MONITOR },
  { t: 38.8, p: [2.1, 1.55, -3.8], yaw: -8, pitch: -4, fov: 55, foco: 4 },
  { t: 41.0, p: [1.15, 1.5, -6.7], yaw: 0, pitch: -10, fov: 55, foco: 0.9 },
  { t: 43.5, p: [1.15, 1.5, -6.6], yaw: 0, pitch: -16, fov: 55, foco: 0.6 },
  { t: 45.0, p: [1.8, 1.55, -4.6], yaw: -140, pitch: -4, fov: 55, foco: 3 },
  { t: 46.3, ...MONITOR },
  { t: 49.3, ...MONITOR },
  { t: 49.8, ...PASILLO },
  { t: 52.2, ...PASILLO },
  { t: 53.0, ...MONITOR },
  { t: 54.6, ...MONITOR },
  { t: 55.4, ...REFRI },
  { t: 59.0, ...REFRI },
  { t: 60.0, ...MONEDAS },
  { t: 63.8, ...MONEDAS },
  { t: 64.6, ...MONITOR_CERCA },
  { t: 69.0, ...MONITOR_CERCA },
  { t: 70.0, p: [1.4, 1.55, -2.4], yaw: -250, pitch: -3, fov: 55, foco: 3 },
  { t: 71.8, ...PUERTA },
  { t: 77.0, ...PUERTA },
  { t: 78.0, p: [-1.9, 1.55, -1.55], yaw: -70, pitch: -3.2, fov: 38, foco: 5.2 },
  // 79.6: el monitor (0.46 m) llena ~75 % del ancho; se lee CAM 1 y la figura saliendo
  { t: 79.6, p: [-1.4, 1.5, -1.75], yaw: -72.2, pitch: -3.4, fov: 13, foco: 4.75 },
  { t: 86.0, p: [-1.3, 1.5, -1.78], yaw: -72.2, pitch: -3.4, fov: 12.5, foco: 4.65 },
];

const ease = (k: number) => k * k * (3 - 2 * k);
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

const base = (t: number): Clave => {
  if (t <= K[0].t) return K[0];
  for (let i = 0; i < K.length - 1; i++) {
    const a = K[i];
    const b = K[i + 1];
    if (t <= b.t) {
      // los giros rápidos (whip) usan una curva más dura
      const kk = (t - a.t) / (b.t - a.t);
      const k = b.t - a.t < 0.7 ? ease(ease(kk)) : ease(kk);
      return {
        t,
        p: [mezcla(a.p[0], b.p[0], k), mezcla(a.p[1], b.p[1], k), mezcla(a.p[2], b.p[2], k)],
        yaw: mezcla(a.yaw, b.yaw, k),
        pitch: mezcla(a.pitch, b.pitch, k),
        // el zoom va en escala logarítmica
        fov: Math.exp(mezcla(Math.log(a.fov), Math.log(b.fov), k)),
        foco: Math.exp(mezcla(Math.log(a.foco), Math.log(b.foco), k)),
      };
    }
  }
  return K[K.length - 1];
};

/** ¿Caminando? Velocidad horizontal entre cuadros clave (m/s). */
const velocidad = (t: number) => {
  const a = base(t - 0.05).p;
  const b = base(t + 0.05).p;
  return Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.1;
};

const ruido = (t: number, s: number) =>
  Math.sin(t * 0.73 + s) * 0.5 + Math.sin(t * 1.37 + s * 2.1) * 0.3 + Math.sin(t * 2.91 + s * 3.7) * 0.2;

const suave = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

export const pose = (t: number): Pose => {
  const c = base(t);
  const v = Math.min(1, velocidad(t) / 0.9);
  // en las lecturas la mano se calma (la hoja se lee)
  const lectura = suave(17.6, 18.2, t) * (1 - suave(28.8, 29.2, t));
  const mano = 1 - 0.7 * lectura;
  // te tiemblan las manos (59.5–64) y en el monitor del final (64–69)
  const tiembla = suave(59.6, 60.6, t) * (1 - suave(63.6, 64.2, t)) + 0.4 * suave(64.5, 65.5, t) * (1 - suave(68.6, 69.2, t));
  const paso = Math.sin(t * Math.PI * 2 * 1.8);
  const zoomK = 50 / c.fov; // con zoom el pulso se nota más
  const dYaw = (ruido(t, 1) * 0.55 * mano + v * 0.35 * Math.sin(t * Math.PI * 1.8) + tiembla * 0.5 * ruido(t * 9, 4)) / Math.sqrt(zoomK);
  const dPitch = (ruido(t, 2) * 0.4 * mano + v * 0.5 * paso + tiembla * 0.6 * ruido(t * 11, 5)) / Math.sqrt(zoomK);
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
