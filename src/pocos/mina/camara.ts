// Cámara de casco de "mina": una sola pista (plataforma → jaula → galería → frente); el adelanto usa la del frente.
// Ejes: arriba y; la jaula baja en y; la galería y el frente van hacia +z (yaw 180) en el fondo del tiro (Y0).
import { crearCamara, ventana } from '../_base/camara';
import { mezcla, suave } from '../_base/tiempos';
import type { ClaveO, ClaveP } from '../_base/camara';
import type { V3 } from '../_base/util';
import { F, K, Y0, pisoJaula } from './tiempos';

/** Donde te paras en la jaula (x, z) y a qué altura va el ojo. */
export const EN_JAULA: [number, number] = [-0.32, -1.15];
export const OJO = 1.65;
export const OJO_FRENTE = 1.45;
/** Donde te detienes frente a la roca. */
export const EN_FRENTE: V3 = [-0.05, Y0 + OJO_FRENTE, 25.95];

const p: ClaveP[] = [
  { t: K.enciende, p: [-0.25, OJO, 2.3] },
  { t: K.camina, p: [-0.25, OJO, 2.3] },
  { t: K.dentro, p: [-0.3, OJO, -1.5] },
  { t: K.dentro + 0.7, p: [EN_JAULA[0], OJO, EN_JAULA[1]] },
];
// la jaula: muestras cada 0.1 s a velocidad constante entre ellas
for (let t = K.cae - 0.1; t <= K.para + 0.25; t += 0.1) p.push({ t, p: [EN_JAULA[0], OJO + pisoJaula(t), EN_JAULA[1]], lin: true });
// galería: paso parejo hasta el frente
const camino: Array<[number, number, number]> = [
  [EN_JAULA[0], OJO, EN_JAULA[1]],
  [-0.42, OJO, 1.5],
  [-0.5, OJO, 9],
  [-0.48, OJO, 16],
  [-0.3, OJO - 0.06, 19.5],
  [-0.12, OJO_FRENTE + 0.02, 23.2],
  [EN_FRENTE[0], OJO_FRENTE, EN_FRENTE[2]],
];
const largos = camino.map((q, i) => (i ? Math.hypot(q[0] - camino[i - 1][0], q[2] - camino[i - 1][2]) : 0));
const total = largos.reduce((a, b) => a + b, 0);
let llevo = 0;
camino.forEach((q, i) => {
  llevo += largos[i];
  const t = i === 0 ? K.sale : K.sale + 0.35 + (K.frente - K.sale - 0.35) * (llevo / total);
  p.push({ t, p: [q[0], q[1] + Y0, q[2]], lin: i > 1 && i < camino.length - 1 });
});

const o: ClaveO[] = [
  { t: K.enciende, yaw: 2, pitch: -4 },
  { t: F.N2 + 0.9, yaw: -3, pitch: 24 }, // cables que suben a lo oscuro
  { t: K.camina, yaw: 0, pitch: -6 },
  { t: K.gira, yaw: 0, pitch: -8 },
  { t: F.N3 + 0.2, yaw: 168, pitch: -6 }, // de frente a la reja
  { t: K.mano, yaw: 166, pitch: -12 },
  { t: K.cae, yaw: 168, pitch: -10 },
  { t: F.N4 + 2.6, yaw: 170, pitch: -8 },
  { t: F.N4 + 3.4, yaw: 174, pitch: -46 }, // el hoyo que no ves dónde termina
  { t: F.N5 - 0.5, yaw: 174, pitch: -40 },
  { t: F.N5 + 0.3, yaw: 176, pitch: -4 }, // las luces que pasan
  { t: F.N7 + 3.0, yaw: 172, pitch: -6 },
  { t: K.para, yaw: 172, pitch: -4 },
  { t: K.sale, yaw: 180, pitch: -4 },
  { t: F.N9 + 2.0, yaw: 180, pitch: -2 },
  { t: F.N9 + 2.7, yaw: 182, pitch: 14 }, // los focos del túnel
  { t: F.N10 - 0.2, yaw: 182, pitch: 2 },
  { t: F.N10 + 0.6, yaw: 196, pitch: 34 }, // el tubo del techo
  { t: F.N10 + 1.8, yaw: 194, pitch: 32 },
  { t: F.N10 + 2.6, yaw: 197, pitch: -36 }, // los rieles
  { t: F.N10 + 3.9, yaw: 193, pitch: -33 },
  { t: F.N10 + 4.8, yaw: 180, pitch: -4 },
  { t: F.N11 + 1.8, yaw: 180, pitch: 10 }, // el techo baja
  { t: K.frente - 0.6, yaw: 181, pitch: -6 },
  { t: K.toca, yaw: 182, pitch: -14 },
  { t: F.N13 + 0.2, yaw: 182, pitch: -12 },
  { t: F.N13 + 1.3, yaw: 198, pitch: 30 }, // la lámpara recorre el techo
  { t: F.N13 + 2.7, yaw: 165, pitch: 34 },
  { t: F.MOMENTO - 0.2, yaw: 178, pitch: 4 },
  { t: F.MOMENTO + 2.0, yaw: 179, pitch: 2 },
  { t: K.giraFrio, yaw: 180, pitch: 0 },
  { t: K.giraFrio + 1.2, yaw: 88, pitch: -8 }, // el enfriador
  { t: K.tubo - 0.3, yaw: 86, pitch: -6 },
  { t: K.tubo + 1.0, yaw: 70, pitch: 22 }, // el tubo sube
  { t: K.tubo + 2.6, yaw: 42, pitch: 26 }, // y se va por el techo hacia atrás
  { t: F.N16 + 2.0, yaw: 38, pitch: 24 },
  { t: K.vuelve, yaw: 52, pitch: 12 },
  { t: K.vuelve + 1.2, yaw: 86, pitch: -6 },
  { t: K.fin, yaw: 90, pitch: -3 },
];

const cae = (t: number) => ventana(K.cae - 0.1, K.frena + 0.8, t, 0.5, 1.4);

export const camara = crearCamara({
  pistas: [{ desde: 0, p, o }],
  brusco: 0.6,
  cabeza: (t) => {
    const enFrente = suave(F.N11 + 1, K.frente, t);
    const b = cae(t);
    return {
      amp: t < K.sale ? 0.55 : mezcla(0.8, 0.5, enFrente),
      hzPaso: 2.0,
      respira: mezcla(0.4, 0.95, enFrente),
      hzRespira: mezcla(0.27, 0.45, enFrente),
      temblor: 0.75 * b,
      vaiven: [0.006 * b * Math.sin(t * 8.3), 0.004 * b * Math.sin(t * 12.7 + 1)],
      // se te va el estómago: la cabeza se levanta; al frenar, se hunde
      dPitch: 5 * ventana(K.cae - 0.05, K.cae + 1.0, t, 0.25, 0.7) - 4 * ventana(K.frena, K.para + 0.5, t, 0.5, 0.6),
      dFov: 3 * ventana(K.cae, K.cae + 1.2, t, 0.3, 0.8),
    };
  },
});
