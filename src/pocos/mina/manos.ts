// Manos de "mina": la derecha en el pasamanos de la jaula y luego sobre la roca; la izquierda frente al chorro frío.
import { FUERA_D, FUERA_I, agarrar, crearManos, type ClaveMano } from '../_base/manos';
import type { V3 } from '../_base/util';
import { camara } from './camara';
import { BOCA, CHORRO, TOQUE, pasamanos } from './medidas';
import { F, K, Y0 } from './tiempos';

const mas = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

// pasamanos: puño desde arriba, dedos hacia la pared
const dR: V3 = [-0.9, 0.15, 0.35];
const nR: V3 = [-0.2, -1, 0];
const enRiel = (t: number) => agarrar(pasamanos(t), dR, nR);
const sobreRiel = (t: number) => agarrar(mas(pasamanos(t), [0.05, 0.13, -0.04]), dR, nR);

// roca: palma contra la roca (+z), dedos arriba
const roca: V3 = [TOQUE[0], TOQUE[1] + Y0, TOQUE[2]];
const dT: V3 = [0.12, 1, 0.12];
const nT: V3 = [0, -0.12, 1];
const enRoca = agarrar(mas(roca, [0, 0, 0.012]), dT, nT);
const antesRoca = agarrar(mas(roca, [0.03, -0.04, -0.13]), dT, nT);

// chorro: la palma mira a la boca, dedos abiertos hacia arriba; la mano tiembla poquito con el aire
const punto = mas(BOCA, CHORRO, 0.42);
const palma: V3 = [-CHORRO[0], 0.1, -CHORRO[2]];
const dC: V3 = [-0.2, 1, 0.1];
const enChorro = (t: number): V3 => {
  const w = mas(punto, [0.0, -0.11, 0.0]);
  return [w[0] + 0.004 * Math.sin(t * 17), w[1] + Y0 + 0.003 * Math.sin(t * 23 + 1), w[2] + 0.004 * Math.sin(t * 19 + 2)];
};
const antesChorro = (t: number): V3 => mas(enChorro(t), [0.1, -0.08, -0.12]);

const der: ClaveMano[] = [
  { t: 0, p: FUERA_D },
  { t: K.mano - 0.55, p: FUERA_D },
  { t: K.mano, m: true, p: sobreRiel, d: dR, n: nR, g: 0.25 },
  { t: K.mano + 0.4, m: true, p: enRiel, d: dR, n: nR, g: 0.93 },
  { t: K.rejaSube + 0.3, m: true, p: enRiel, d: dR, n: nR, g: 0.93 },
  { t: K.rejaSube + 0.7, m: true, p: sobreRiel, d: dR, n: nR, g: 0.3 },
  { t: K.rejaSube + 1.3, p: FUERA_D },
  { t: K.toca - 0.95, p: FUERA_D },
  { t: K.toca - 0.35, m: true, p: antesRoca, d: dT, n: nT, g: 0.1 },
  { t: K.toca, m: true, p: enRoca, d: dT, n: nT, g: 0.12 },
  { t: K.sueltaRoca, m: true, p: enRoca, d: dT, n: nT, g: 0.12 },
  { t: K.sueltaRoca + 0.35, m: true, p: antesRoca, d: dT, n: nT, g: 0.2 },
  { t: K.sueltaRoca + 0.9, p: FUERA_D },
  { t: K.fin + 1, p: FUERA_D },
];

const izq: ClaveMano[] = [
  { t: 0, p: FUERA_I },
  { t: K.chorro - 0.75, p: FUERA_I },
  { t: K.chorro - 0.2, m: true, p: antesChorro, d: dC, n: palma, g: 0.15 },
  { t: K.chorro + 0.25, m: true, p: enChorro, d: dC, n: palma, g: 0.0 },
  { t: K.tubo - 0.1, m: true, p: enChorro, d: dC, n: palma, g: 0.0 },
  { t: K.tubo + 0.6, p: FUERA_I },
  { t: K.vuelve + 0.3, p: FUERA_I },
  { t: K.vuelve + 1.0, m: true, p: antesChorro, d: dC, n: palma, g: 0.1 },
  { t: K.vuelve + 1.4, m: true, p: enChorro, d: dC, n: palma, g: 0.0 },
  { t: F.FIN + 10, m: true, p: enChorro, d: dC, n: palma, g: 0.0 },
];

export const manos = crearManos({ izq, der, camara });
