// Caminado de caricatura de Tilo: pasos cortos con rebote (sube al cruzar las piernas, baja al apoyar), brazos
// contrarios a las piernas, cabeza que bambolea con un poco de retraso. Se suma a la pose con un peso (0 quieto,
// 1 caminando) que da la velocidad; la fase sale de la distancia recorrida, así los pies no patinan al frenar.
import { mezcla } from '../motor/curvas';
import type { Pose } from './poses';

/** Distancia recorrida por ciclo completo (dos pasos). */
export const ZANCADA = 0.42;
/** Cuánto sube y baja la cadera en cada paso. */
export const REBOTE = 0.024;

export const rebote = (fase: number) => REBOTE * (0.5 + 0.5 * Math.cos(4 * Math.PI * fase)) - REBOTE / 2;

export const caminar = (p: Pose, fase: number, peso: number): Pose => {
  if (peso <= 0) return p;
  const a = 2 * Math.PI * fase;
  const s = Math.sin(a);
  const c = Math.cos(a);
  const w = peso;
  const q = { ...p };
  q.piernaL = mezcla(p.piernaL, 0.52 * s, w);
  q.piernaR = mezcla(p.piernaR, -0.52 * s, w);
  q.rodillaL = mezcla(p.rodillaL, 1.05 * Math.max(0, c) ** 1.3, w);
  q.rodillaR = mezcla(p.rodillaR, 1.05 * Math.max(0, -c) ** 1.3, w);
  q.abrePiernas = mezcla(p.abrePiernas, 0.03, w);
  q.cadY = p.cadY + rebote(fase) * w;
  q.incl = p.incl + 0.08 * w;
  q.giro = p.giro + 0.1 * s * w;
  q.ladeo = p.ladeo + 0.035 * s * w;
  q.adelL = p.adelL - 0.5 * s * w;
  q.adelR = p.adelR + 0.5 * s * w;
  q.codoL = p.codoL + (0.3 + 0.2 * Math.max(0, -s)) * w;
  q.codoR = p.codoR + (0.3 + 0.2 * Math.max(0, s)) * w;
  q.cabX = p.cabX - 0.035 * Math.cos(2 * a - 0.7) * w - 0.05 * w;
  q.cabZ = p.cabZ - 0.035 * s * w;
  return q;
};
