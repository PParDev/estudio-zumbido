// Actuación de Tilo y cámara de "cielo". Tilo nunca mira hacia el sol (arriba, atrás a su izquierda: +x, −z).
import type { ClaveCam } from '../../_base/motor/camara';
import type { V3 } from '../../_base/motor/curvas';
import type { Actuacion, ClaveCamino, ClavePose } from '../../_base/tilo/actuacion';
import { POSES, type Parcial } from '../../_base/tilo/poses';
import { ACOSTADO } from './dibujo';
import { PRISMA, RAYO } from './luz';
import { R, T } from './tiempos';

// ── poses propias (se arman con la biblioteca, Tilo no se cambia) ─────────────────────────────────────────────────
const HINCADO: Parcial = { cadY: -0.15, piernaL: 0.1, piernaR: 0.1, rodillaL: 1.6, rodillaR: 1.6, abrePiernas: 0.08, incl: 0.42 };
const PINTA_A: Parcial = { ...HINCADO, adelR: 1.05, abreR: 0.05, codoR: 0.35, manoR: 0.85, cabX: 0.32, mirarY: -0.7 };
const PINTA_B: Parcial = { ...HINCADO, adelR: 0.85, abreR: 0.3, codoR: 0.2, manoR: 0.85, cabX: 0.32, mirarY: -0.7, mirarX: -0.2 };
const COMPARA: Parcial = {
  ...HINCADO,
  incl: 0.05,
  adelR: 2.5,
  abreR: 0.55,
  codoR: 0.08,
  manoR: 0.85,
  cabY: -0.45,
  cabX: -0.3,
  mirarX: -0.6,
  mirarY: 0.75,
  ojos: 0.7,
  cejaAsim: -0.02,
  bocaChueca: 0.6,
  bocaCurva: -0.003,
};
const DE_PIE: Parcial = { ...POSES.neutral };
const TOCA: Parcial = { adelL: 1.45, abreL: 0.05, codoL: 0.55, manoL: 1, cabX: 0.05, mirarX: 0.3, incl: 0.06 };
const TOCA2: Parcial = { ...TOCA, codoL: 1.0, adelL: 1.3 };
const MANOS_VACIAS: Parcial = {
  adelL: 0.9,
  abreL: 0.75,
  codoL: 0.7,
  manoL: 0,
  adelR: 0.9,
  abreR: 0.75,
  codoR: 0.7,
  manoR: 0,
  bocaCurva: -0.006,
  cejaAng: 0.12,
  cejaAlto: 0.01,
};
const EMPUJA: Parcial = {
  incl: 0.42,
  adelL: 1.45,
  adelR: 1.45,
  abreL: 0.08,
  abreR: 0.08,
  codoL: 0.45,
  codoR: 0.45,
  manoL: 0.15,
  manoR: 0.15,
  cejaAng: -0.12,
  ojos: 0.55,
  bocaAbre: 0.25,
  bocaAncho: 0.08,
  cadY: -0.03,
};
const LEVANTA_ROJO: Parcial = { adelR: 1.0, abreR: 0.45, codoR: 0.5, manoR: 1, cabY: -0.35, mirarX: -0.5, mirarY: -0.2 };
const LEVANTA_VIOLETA: Parcial = { adelL: 1.0, abreL: 0.45, codoL: 0.5, manoL: 1, cabY: 0.35, mirarX: 0.5, mirarY: -0.2 };
const PICA: Parcial = { adelL: 1.7, abreL: 0.25, codoL: 0.2, senalaL: 1, manoL: 1, cabY: 0.3, mirarX: 0.6, mirarY: 0.3, cejaAlto: 0.01 };
const JARRAS: Parcial = { adelL: -0.25, abreL: 0.85, codoL: 1.9, manoL: 0.8, adelR: -0.25, abreR: 0.85, codoR: 1.9, manoR: 0.8, incl: -0.04 };
const BARRE: Parcial = { adelL: 1.0, abreL: 0.1, codoL: 0.6, manoL: 1, adelR: 0.7, abreR: -0.05, codoR: 0.9, manoR: 1, incl: 0.15, cabX: 0.15 };
const MIDE: Parcial = { ...HINCADO, adelL: 1.25, adelR: 1.25, abreL: -0.1, abreR: -0.1, codoL: 0.5, codoR: 0.5, manoL: 0.6, manoR: 0.6, cabX: 0.35, mirarY: -0.6 };
const MIGAJA_VE: Parcial = { adelL: 1.55, abreL: 0.42, codoL: 1.75, manoL: 0.9, cabY: 0.28, mirarX: 0.55, mirarY: 0, ojos: 1.15, cejaAlto: 0.012 };
const RECOGE: Parcial = { incl: 0.55, cadY: -0.08, rodillaL: 0.6, rodillaR: 0.6, adelL: 1.2, abreL: 0.1, codoL: 0.1, manoL: 0.6, cabX: 0.3, mirarY: -0.6 };
const ACOSTADO_POSE: Parcial = { ojos: 0.08, bocaCurva: 0.022, bocaAncho: 0.08, abreL: 0.35, abreR: 0.35, codoL: 0.1, codoR: 0.1 };
const ANGEL: Parcial = { ...ACOSTADO_POSE, abreL: 2.2, abreR: 2.2, abrePiernas: 0.35 };
const NUBE: Parcial = { ...HINCADO, incl: 0.05, adelL: 0.3, abreL: 1.6, codoL: 0.2, adelR: 0.3, abreR: 1.6, codoR: 0.2, manoL: 0, manoR: 0, bocaAbre: 0.5, bocaCurva: 0.024, cabX: -0.25, mirarY: 0.5 };

// ── lugares de Tilo ──────────────────────────────────────────────────────────────────────────────────────────────
export const PINTA = { x: -0.15, z: 0.12 };
/** el prisma empieza aquí y Tilo lo empuja hasta el rayo */
export const PRISMA_X0 = -0.45;
export const PRISMA_Z = RAYO.F[2];
const EMPUJE = PRISMA.r * 0.5 + 0.24;
export const LISTONES_TILO = { x: -1.45, z: 0.82 };
export const ESQUINA = { x: -1.78, z: 0.45 };
export const BARRAS = { x: -1.85, z: 0.62 };

const cam: ClaveCamino[] = [];
const ps: ClavePose[] = [];
const c = (t: number, x: number, z: number, yaw: number, curva?: ClaveCamino['curva']) => cam.push({ t, x, z, yaw, curva });
const p = (t: number, pose: Parcial | Parcial[], curva?: ClavePose['curva']) => ps.push({ t, pose, curva });

// gancho: hincado pintando el cielo de su dibujo
c(0, PINTA.x, PINTA.z, 0);
for (let t = 0; t < T.azul - 0.2; t += 0.28) p(t, Math.round(t / 0.28) % 2 === 0 ? PINTA_A : PINTA_B, 'suave');
p(T.azul, [PINTA_A, { cabX: 0.42, mirarY: -0.85, mirarX: -0.3, bocaAbre: 0.35, ojos: 1.15, cejaAlto: 0.012 }]);
p(T.azul + 0.25, [HINCADO, { adelR: 0.9, abreR: 0.75, codoR: 0.5, manoR: 0.85, cabY: -0.3, mirarX: -0.5, mirarY: -0.5 }]);
p(T.mm - 0.05, [COMPARA, { adelR: 1.6 }]);
p(T.mm + 0.35, COMPARA, 'rebote');
p(T.n2 - 0.1, COMPARA);
p(T.n2 + 0.35, PINTA_A);
for (let t = T.n2 + 0.5; t < T.n2 + 1.6; t += 0.25) p(t, Math.round(t / 0.25) % 2 === 0 ? { ...PINTA_A, abreR: -0.05 } : { ...PINTA_B, abreR: -0.15 });
// mira arriba, abajo, arriba, abajo (al cielo abierto, lejos del sol) y ladea la cabeza
const arriba: Parcial = { ...HINCADO, incl: 0.1, cabX: -0.32, cabY: -0.25, mirarY: 0.8, mirarX: -0.3, adelR: 0.6, codoR: 0.9, manoR: 0.85 };
const abajo: Parcial = { ...HINCADO, cabX: 0.35, mirarY: -0.8, adelR: 0.6, codoR: 0.9, manoR: 0.85 };
p(T.n2 + 1.8, arriba);
p(T.n2 + 2.3, abajo);
p(T.n2 + 2.8, arriba);
p(T.n2 + 3.3, abajo);
p(T.hm - 0.2, [abajo, { cabZ: 0.26, cabX: 0.15, bocaChueca: 0.8, cejaAsim: 0.02 }]);
// la mancha pasa: le acerca el dedo (mano izquierda, hacia +x)
p(T.n3 - 0.5, [HINCADO, { adelL: 1.2, abreL: 0.55, codoL: 0.15, manoL: 1, senalaL: 1, cabY: 0.35, cabX: 0.3, mirarX: 0.6, mirarY: -0.6 }]);
// congelado: sorpresa; mira el rayo a media altura (nunca hasta arriba)
p(T.n3 + 0.35, [HINCADO, POSES.sorpresa, { cadY: -0.12, cabY: 0.4, mirarX: 0.7, mirarY: 0.25 }]);
p(T.n3 + 1.2, [HINCADO, POSES.sorpresa, { cadY: -0.12, cabY: 0.45, mirarX: 0.75, mirarY: 0.3 }]);
// se para y lo toca con los nudillos
const tocaX = RAYO.F[0] - 0.38;
const tocaZ = RAYO.F[2] - 0.32;
c(T.n3 + 1.5, PINTA.x, PINTA.z, 0);
c(T.n3 + 2.0, tocaX, tocaZ, 58, 'suave');
p(T.n3 + 1.9, DE_PIE);
p(T.n3 + 2.1, TOCA);
p(T.n3 + 2.25, TOCA2);
p(T.n3 + 2.4, TOCA);
p(T.n3 + 2.55, TOCA2);
p(T.n3 + 2.7, TOCA);
// N4: el mito del mar. Voltea a un lado y al otro de la cerrada, abre las manos vacías
c(T.n4 + 0.2, tocaX, tocaZ, 58);
c(T.n4 + 0.8, -0.1, 0.42, 5, 'suave');
p(T.n4 + 0.6, { cabY: -0.4, mirarX: -0.5, mirarY: 0.35 });
p(T.n4 + 1.3, { cabY: 1.0, mirarX: 0.8, cejaAlto: 0.01 });
p(T.n4 + 1.9, { cabY: 1.0, mirarX: 0.8 });
p(T.n4 + 2.4, { cabY: -1.0, mirarX: -0.8 });
p(T.n4 + 2.8, { cabY: -1.0, mirarX: -0.8 });
p(T.noHayMar - 0.2, MANOS_VACIAS);
p(T.noHayMar + 0.8, [MANOS_VACIAS, { cabZ: 0.12 }]);
// N5: el triángulo se vuelve prisma; Tilo lo empuja hasta el rayo
p(T.n5 + 0.4, { cabY: -0.35, mirarX: -0.6, mirarY: -0.3, cejaAlto: 0.01 });
c(T.n5 + 1.2, -0.1, 0.42, 5);
c(T.n5 + 2.0, PRISMA_X0 - EMPUJE - 0.1, PRISMA_Z, 90, 'suave');
p(T.n5 + 1.9, POSES.anticipa);
p(T.n5 + 2.3, EMPUJA);
c(T.n5 + 2.3, PRISMA_X0 - EMPUJE, PRISMA_Z, 90);
c(T.prisma, RAYO.F[0] - EMPUJE, PRISMA_Z, 90, 'lineal');
p(T.prisma - 0.1, EMPUJA);
p(T.prisma + 0.3, [POSES.sorpresa, { cabY: 0.6, mirarX: 0.4, mirarY: -0.6 }]);
c(T.prisma + 0.5, RAYO.F[0] - EMPUJE, PRISMA_Z, 90);
c(T.prisma + 1.1, RAYO.F[0] - EMPUJE - 0.1, PRISMA_Z + 0.1, 20, 'suave');
p(T.prisma + 1.3, [POSES.contento, { bocaAbre: 0.6, bocaAncho: 0.06, ojos: 1.15, cabX: 0.3, mirarY: -0.6, mirarX: 0.4 }]);
// N6: va a las puntas de los listones y los levanta
c(T.n6 + 0.1, RAYO.F[0] - EMPUJE - 0.1, PRISMA_Z + 0.1, 20);
c(T.n6 + 1.0, LISTONES_TILO.x, LISTONES_TILO.z, 80, 'suave');
p(T.n6 + 1.0, { ...DE_PIE, cabX: 0.25, mirarY: -0.5 });
p(T.n6 + 1.4, [RECOGE, { adelL: 0.3, adelR: 1.2, abreR: 0.3, codoR: 0.1 }]);
p(T.n6 + 2.0, LEVANTA_ROJO);
p(T.setecientos - 0.3, [LEVANTA_ROJO, { adelR: 1.25 }]);
p(T.setecientos + 0.4, [LEVANTA_ROJO, { adelR: 0.85 }]);
p(T.cuatrocientos - 1.2, [LEVANTA_ROJO, RECOGE, { adelR: 1.0, abreR: 0.45, codoR: 0.5, manoR: 1 }]);
p(T.cuatrocientos - 0.6, [LEVANTA_ROJO, LEVANTA_VIOLETA]);
for (let t = T.cuatrocientos - 0.4; t < T.n7 + 0.4; t += 0.14) {
  const k = Math.round((t - T.cuatrocientos) / 0.14) % 2 === 0;
  p(t, [LEVANTA_ROJO, LEVANTA_VIOLETA, { codoL: k ? 0.4 : 0.65, bocaCurva: 0.02, bocaAbre: 0.3, ojos: 0.6, cabZ: k ? 0.06 : -0.03 }]);
}
// N7: el aire. Suelta los listones, pica un puntito, mira pasar las ondas
c(T.n7 + 0.4, LISTONES_TILO.x, LISTONES_TILO.z, 80);
c(T.n7 + 1.2, ESQUINA.x, ESQUINA.z, 25, 'suave');
p(T.n7 + 0.6, DE_PIE);
p(T.n7 + 1.4, PICA);
p(T.n7 + 1.8, [PICA, { adelL: 1.6, codoL: 0.4 }]);
p(T.n7 + 2.2, [PICA, { cejaAng: 0.1, bocaChueca: 0.6 }]);
p(T.n7 + 2.6, { cabY: 0.5, cabX: -0.15, mirarX: 0.6, mirarY: 0.6 });
p(T.largas, { cabY: 0.15, cabX: -0.2, mirarX: 0.3, mirarY: 0.7 });
p(T.cortas + 0.3, { cabY: 0.4, cabX: -0.2, mirarX: 0.5, mirarY: 0.6 });
p(T.cortas + 0.8, [POSES.sorpresa, { cabY: 0.5, mirarX: 0.6, mirarY: 0.5 }]);
p(T.n8 - 0.1, POSES.sorpresa);

// N8: chispitas que le llegan de todos lados; voltea a cada una
export const LLEGADAS: Array<{ t: number; ang: number; alto: number }> = [];
{
  const angs = [-60, 50, 0, -95, 85, -30, 30, 110, -110, 10, 65, -70, 40, -45, 95, -15, 20, -85];
  angs.slice(0, 13).forEach((a, i) => LLEGADAS.push({ t: T.n8 + 0.4 + i * 0.33, ang: a, alto: [0.55, 0.2, 0.9, 0.1][i % 4] }));
}
LLEGADAS.forEach(({ t, ang, alto }) => {
  const g = (Math.max(-100, Math.min(100, ang)) * Math.PI) / 180;
  p(t + 0.12, { cabY: g * 0.55, mirarX: Math.sin(g) * 0.8, mirarY: alto, cabX: -alto * 0.25, ojos: 1.1, cejaAlto: 0.01, bocaAbre: 0.2 });
});
p(T.diez - 0.1, { cabY: 0, mirarX: 0, mirarY: 0.1, ojos: 1.15 });
p(T.diez + 0.5, [POSES.contento, { mirarY: 0.15 }]);

// N9: la escoba; barre el aire y queda negro
const ESCOBA_TOMA = { x: -2.1, z: -1.08 };
c(T.n9 - 1.8, ESQUINA.x, ESQUINA.z, 25);
c(T.n9 - 1.0, ESCOBA_TOMA.x, ESCOBA_TOMA.z, 175, 'suave');
p(T.n9 - 1.1, { adelL: 1.3, adelR: 1.3, codoL: 0.4, codoR: 0.4, manoL: 0.6, manoR: 0.6 });
c(T.n9 - 0.75, ESCOBA_TOMA.x, ESCOBA_TOMA.z, 175);
export const BARRIDO = { desde: T.barrido - 1.1, hasta: T.barrido, x0: -2.05, x1: -1.02, z: 0.42 };
c(BARRIDO.desde, BARRIDO.x0, BARRIDO.z, 55, 'suave');
p(BARRIDO.desde - 0.3, BARRE);
for (let t = BARRIDO.desde; t < BARRIDO.hasta; t += 0.3) p(t, [BARRE, { giro: Math.round((t - BARRIDO.desde) / 0.3) % 2 === 0 ? 0.25 : -0.15 }]);
c(BARRIDO.hasta, BARRIDO.x1, BARRIDO.z, 55, 'lineal');
p(T.barrido + 0.3, [DE_PIE, { cabY: -0.5, mirarX: -0.6 }]);
c(T.barrido + 0.7, -0.98, 0.55, -35, 'suave');
// se asoma a lo negro
p(T.oh - 0.3, [DE_PIE, { ladeo: -0.25, incl: 0.2, cabY: -0.5, cabX: 0.05, mirarX: -0.7, ojos: 1.2, bocaAbre: 0.5, bocaAncho: 0.05, adelL: 0.6, codoL: 1.2 }]);
p(T.oh + 0.35, [DE_PIE, { ladeo: -0.3, incl: 0.2, cabY: -0.55, mirarX: -0.7, ojos: 1.2, bocaAbre: 0.55, bocaAncho: 0.05 }]);

// N10: se cree que ya entendió (manos en la cintura)… y mira el violeta
export const N10_TILO = { x: -1.0, z: 0.7 };
c(T.n10, -1.0, 0.55, -35);
c(T.n10 + 0.8, N10_TILO.x, N10_TILO.z, 15, 'suave');
p(T.n10 + 0.5, [POSES.entendio]);
p(T.n10 + 1.1, [POSES.entendio, JARRAS]);
p(T.violeta10 - 0.2, [JARRAS, POSES.contento]);
p(T.violeta10 + 0.4, [JARRAS, { cabY: 0.7, cabX: 0.3, mirarX: 0.7, mirarY: -0.5, cejaAlto: 0.012 }]);
p(T.violeta10 + 1.8, [JARRAS, { cabY: 0.75, cabX: 0.3, mirarX: 0.7, mirarY: -0.4, ojos: 1.2, bocaAbre: 0.25 }]);
p(T.entonces - 0.3, [JARRAS, { cabY: 0.3, mirarX: 0.3, ojos: 1.1, bocaCurva: -0.004 }]);
p(T.entonces + 0.4, [POSES.duda]);

// N11: mide el ancho del azul y del violeta con los dedos
export const MIDE_TILO = { x: -1.25, z: -0.12 };
c(T.n11, N10_TILO.x, N10_TILO.z, 15);
c(T.n11 + 0.9, MIDE_TILO.x, MIDE_TILO.z, 10, 'suave');
p(T.n11 + 0.8, DE_PIE);
p(T.n11 + 1.2, MIDE);
p(T.n11 + 1.8, [MIDE, { abreL: 0.2, abreR: 0.2 }]);
p(T.n11 + 2.4, [MIDE, { abreL: -0.05, abreR: -0.05, cabY: -0.15 }]);
p(T.n11 + 3.0, [MIDE, { abreL: 0.1, abreR: 0.1, cabY: -0.15, cejaAlto: 0.012 }]);

// N12: barras del ojo. Hombro con hombro con la azul; recoge la migaja violeta y la mira de cerca
c(T.n12, MIDE_TILO.x, MIDE_TILO.z, 10);
c(T.n12 + 1.0, BARRAS.x, BARRAS.z, 0, 'suave');
p(T.n12 + 0.4, DE_PIE);
p(T.n12 + 1.6, [DE_PIE, { cabY: 0.5, mirarX: 0.7, mirarY: 0.5, cejaAlto: 0.01 }]);
p(T.n12 + 2.2, [POSES.contento, { incl: -0.05, cabX: -0.1, cabY: 0.2, mirarX: 0.4, mirarY: 0.5 }]);
p(T.cien - 1.2, [POSES.contento, { mirarY: -0.5, cabX: 0.3 }]);
p(T.cien - 0.6, RECOGE);
p(T.cien - 0.2, RECOGE);
p(T.cien + 0.4, MIGAJA_VE);
p(T.n13 - 0.3, [MIGAJA_VE, { cejaAng: 0.12 }]);

// N13: los conos. Suelta la migaja; ojo grande y vasitos
c(T.n13 + 0.2, BARRAS.x, BARRAS.z, 0);
c(T.n13 + 1.0, BARRAS.x + 0.85, BARRAS.z + 0.2, -35, 'suave');
p(T.n13 + 0.3, DE_PIE);
p(T.n13 + 1.2, [POSES.duda, { cabY: -0.3, mirarX: -0.5, mirarY: 0.4 }]);
p(T.igual - 0.6, [POSES.duda, { cabY: -0.4, mirarX: -0.5, mirarY: -0.4 }]);
p(T.igual + 0.3, [POSES.senalar, { giro: 0.3, cabY: -0.4, adelR: 1.3, abreR: 0.4 }]);
p(T.igual + 1.2, [POSES.senalar, { giro: 0.4, cabY: -0.5, adelR: 1.35, abreR: 0.75 }]);
p(T.igual + 2.0, [POSES.senalar, { giro: 0.2, cabY: -0.3, adelR: 1.3, abreR: 0.15 }]);

// N14: la respuesta. Cerrado con el cielo de papel detrás
export const RESPUESTA = { x: -0.62, z: 1.02 };
c(T.n14, BARRAS.x + 0.85, BARRAS.z + 0.2, -35);
c(T.n14 + 1.0, RESPUESTA.x, RESPUESTA.z, 0, 'suave');
p(T.n14 + 1.0, [POSES.duda, { cabY: 0.1 }]);
p(T.caso - 1.2, [POSES.duda, { cabY: -0.1, mirarY: 0.6 }]);
p(T.caso + 0.25, [POSES.entendio]);
p(T.aaah, [POSES.entendio, { bocaAbre: 0.8 }]);
p(T.aaah - 0.9, [POSES.senalar, { adelR: 2.3, abreR: 0.2, cabY: 0, cabX: -0.25, mirarY: 0.8 }]);
p(T.aaah + 0.55 + 0, [POSES.contento, { cabX: -0.35, mirarY: 0.85, mirarX: -0.2 }]);
p(T.aaah + 0.55 + 0.35, [POSES.contento, { cabX: -0.05, mirarY: 0.5, mirarX: -0.2 }]);
p(T.aaah + 0.55 + 0.7, [POSES.contento, { cabX: -0.35, mirarY: 0.85, mirarX: -0.2 }]);
p(T.aaah + 0.55 + 1.05, [POSES.contento, { cabX: -0.05, mirarY: 0.5, mirarX: -0.2 }]);

// remate: el gis morado con otros ojos; pinta todo el cielo de violeta
export const CAJA_TILO = { x: -0.22, z: 0.12 };
c(R.descongela + 0.2, RESPUESTA.x, RESPUESTA.z, 0);
c(R.pinta - 0.1, CAJA_TILO.x, CAJA_TILO.z, -45, 'suave');
p(R.pinta - 0.4, [DE_PIE, { incl: 0.3, adelR: 1.0, abreR: 0.4, cabX: 0.35, mirarY: -0.6 }]);
p(R.pinta, [DE_PIE, { adelR: 1.2, codoR: 1.5, manoR: 0.85, cabY: -0.1, mirarX: -0.3, ojos: 1.15, bocaCurva: 0.02 }]);
c(R.pinta + 0.3, CAJA_TILO.x, CAJA_TILO.z, -45);
const pintaZ = [0.12, 0.45, 0.8, 1.05];
pintaZ.forEach((z, i) => {
  const t0 = R.pinta + 0.45 + i * ((R.pintaFin - R.pinta - 0.45) / pintaZ.length);
  c(t0, -0.6 + (i % 2) * 0.75, z, 0, 'suave');
});
for (let t = R.pinta + 0.5; t < R.pintaFin; t += 0.13) p(t, Math.round(t / 0.13) % 2 === 0 ? { ...PINTA_A, abreR: -0.25, bocaCurva: 0.02 } : { ...PINTA_B, abreR: 0.5, bocaCurva: 0.02 });
// se para a admirarlo, puños en la cintura
c(R.admira, 0.0, 1.05, 0);
c(R.acuesta - 0.3, ACOSTADO.x, ACOSTADO.z, 0, 'suave');
p(R.admira, [JARRAS, POSES.contento, { cabX: 0.3, mirarY: -0.6, bocaAbre: 0.3 }]);
p(R.acuesta - 0.2, [POSES.anticipa, POSES.contento]);
// acostado (la escena lo gira): ángel en la nieve con los ojos cerrados
p(R.acuesta + 0.4, ACOSTADO_POSE);
for (let t = R.angel; t < R.levanta - 0.2; t += 0.35) p(t, Math.round((t - R.angel) / 0.35) % 2 === 0 ? ANGEL : ACOSTADO_POSE);
p(R.levanta, DE_PIE);
c(R.levanta + 0.2, ACOSTADO.x, ACOSTADO.z, 0);
c(R.silueta, 0.5, 1.0, -55, 'suave');
p(R.levanta + 0.5, [DE_PIE, { ladeo: 0.15, giro: 0.3, adelL: 0.4, abreL: 0.9 }]);
p(R.levanta + 0.7, [DE_PIE, { ladeo: -0.15, giro: -0.3, adelR: 0.4, abreR: 0.9 }]);
p(R.silueta, [DE_PIE, { cabX: 0.4, mirarY: -0.8, mirarX: 0.4, cejaAlto: 0.012, bocaAbre: 0.25 }]);
// se hinca a rellenarla con el morado… y se desmorona
p(R.hinca, PINTA_A);
p(R.crac - 0.15, PINTA_B);
p(R.crac, [PINTA_A, { cabX: 0.42, mirarY: -0.85, bocaAbre: 0.35, ojos: 1.15, cejaAng: 0.15 }]);
p(R.crac + 0.5, [HINCADO, { cabY: 0.6, mirarX: 0.8, cejaAng: 0.15, bocaCurva: -0.006 }]);
p(R.blanco - 0.1, [HINCADO, { incl: 0.1, ladeo: 0.15, adelL: 0.6, abreL: 0.6, codoL: 0.8, adelR: 0.6, abreR: 0.6, codoR: 0.8, manoL: 0, manoR: 0 }]);
p(R.blanco + 0.3, [HINCADO, { adelR: 1.0, codoR: 0.6, manoR: 0.85, bocaCurva: 0.012 }]);
for (let t = R.rellena; t < R.rellenaFin; t += 0.18) p(t, Math.round(t / 0.18) % 2 === 0 ? { ...PINTA_A, abreR: -0.25 } : { ...PINTA_B, abreR: 0.3 });
p(R.rellenaFin + 0.2, [HINCADO, POSES.contento, { incl: 0.1, cabX: 0.2, mirarY: -0.5, mirarX: 0.5 }]);
p(R.rie - 0.3, NUBE);
p(R.rie + 0.4, [NUBE, { bocaAbre: 0.7, ojos: 0.45, cabZ: 0.06 }]);
p(R.rie + 0.8, [NUBE, { bocaAbre: 0.45, ojos: 0.5, cabZ: -0.04 }]);
p(R.rie + 1.2, [NUBE, { bocaAbre: 0.7, ojos: 0.45, cabZ: 0.05 }]);

cam.sort((a, b) => a.t - b.t);
ps.sort((a, b) => a.t - b.t);

export const TILO: Actuacion = {
  semilla: 7,
  camino: cam,
  poses: ps,
  remolino: [
    { t: 0, estado: 'normal' },
    { t: T.mm, estado: 'duda' },
    { t: T.oh + 0.3, estado: 'entendio' },
    { t: T.entonces, estado: 'duda' },
    { t: T.caso, estado: 'entendio' },
    { t: R.silueta - 0.1, estado: 'caido' },
    { t: R.rellenaFin, estado: 'normal' },
  ],
  parpadeos: [5.6, 13.0, 24.0, 33.0, 41.5, 57.0, 66.0, 72.5],
};

/** Acostado: 0 de pie, 1 boca arriba (la cabeza hacia −z). */
export const acostado = (t: number) => {
  const a = Math.min(1, Math.max(0, (t - R.acuesta) / 0.55));
  const b = Math.min(1, Math.max(0, (t - R.levanta) / 0.5));
  const e = (u: number) => u * u * (3 - 2 * u);
  return e(a) * (1 - e(b));
};

// ── cámara ───────────────────────────────────────────────────────────────────────────────────────────────────────
const k = (t: number, pos: V3, mira: V3, mm = 35, curva: ClaveCam['curva'] = 'suave'): ClaveCam => ({ t, pos, mira, mm, curva });
export const CAMARA: ClaveCam[] = [
  // gancho: medio general un poco desde arriba
  k(0, [0.6, 1.45, 4.3], [-0.12, 0.95, 0.2], 30),
  k(T.azul - 0.2, [0.5, 1.4, 3.9], [-0.12, 0.9, 0.2], 30),
  // cerrado a cara y remolino, desde abajo: el gis contra el cielo abierto
  k(T.mm - 0.15, [-0.3, 0.45, 1.75], [-0.3, 0.95, 0.0], 32, 'rapida'),
  k(T.n2 - 0.1, [-0.32, 0.45, 1.65], [-0.3, 0.98, 0.0], 32),
  // medio: pinta la raya morada; la cámara se inclina con él
  k(T.n2 + 0.5, [0.25, 1.5, 2.7], [-0.05, 0.55, 0.3], 32),
  k(T.n2 + 1.8, [0.25, 1.45, 2.7], [-0.05, 0.75, 0.3], 32),
  k(T.n2 + 2.3, [0.25, 1.5, 2.7], [-0.05, 0.55, 0.3], 32),
  k(T.n2 + 2.8, [0.25, 1.45, 2.7], [-0.05, 0.75, 0.3], 32),
  k(T.n2 + 3.3, [0.25, 1.5, 2.7], [-0.05, 0.55, 0.3], 32),
  // la mancha, el congelado y el rayo (más abierto para verlo entero)
  k(T.n3 - 0.4, [0.35, 1.45, 3.0], [0.15, 0.6, 0.35], 32),
  k(T.n3 + 1.4, [0.1, 1.35, 3.7], [0.3, 1.05, 0.2], 28),
  k(T.n4, [0.05, 1.3, 3.4], [0.15, 0.85, 0.3], 30),
  // N4: la ola de mar y el tache
  k(T.n4 + 1.0, [-0.3, 1.25, 3.5], [-0.35, 0.95, 0.4], 30),
  k(T.n5 + 0.5, [-0.35, 1.25, 3.4], [-0.3, 0.8, 0.5], 30),
  // N5: lo empuja; general para ver el abanico
  k(T.prisma - 0.4, [0.95, 1.15, 2.85], [-0.15, 0.5, 0.55], 32),
  k(T.prisma + 0.8, [-0.35, 2.4, 3.7], [-0.4, 0.25, 0.7], 30),
  // N6: los listones, de frente a Tilo
  k(T.n6 + 1.2, [0.85, 1.25, 3.1], [-0.95, 0.6, 0.75], 32),
  k(T.n7 - 0.2, [0.75, 1.2, 3.0], [-0.95, 0.65, 0.75], 34),
  // N7: se acerca al aire (los puntitos) y pasan las ondas
  k(T.n7 + 1.4, [-1.25, 1.15, 3.55], [-1.25, 1.0, 0.6], 30),
  k(T.n8 - 0.3, [-1.25, 1.15, 3.45], [-1.25, 1.0, 0.6], 30),
  // N8: medio cerrado, las chispitas le llegan de todos lados
  k(T.n8 + 0.6, [-1.65, 1.15, 3.05], [-1.75, 0.98, 0.45], 32),
  k(T.n9 - 1.9, [-1.6, 1.15, 3.0], [-1.75, 0.98, 0.45], 32),
  // N9: la escoba y la ventana sin aire
  k(T.n9 - 0.9, [-1.8, 1.25, 3.4], [-1.85, 0.6, -0.3], 30),
  k(T.barrido, [-1.55, 1.05, 3.9], [-1.55, 0.7, 0.1], 30),
  k(T.n10 - 0.1, [-1.5, 1.05, 3.8], [-1.5, 0.7, 0.2], 30),
  // N10: manos en la cintura, el violeta rebota más
  k(T.n10 + 1.2, [-0.95, 1.35, 3.2], [-1.0, 0.55, 0.4], 30),
  k(T.entonces, [-1.05, 1.2, 2.9], [-1.15, 0.6, 0.45], 32),
  // N11: general de los seis listones
  k(T.n11 + 1.0, [-0.75, 1.55, 3.0], [-0.85, 0.3, 0.35], 30),
  k(T.n12 - 0.2, [-0.8, 1.5, 2.9], [-0.9, 0.3, 0.35], 30),
  // N12: barras; luego de cerca a la migaja
  k(T.n12 + 1.2, [-1.6, 1.0, 3.2], [-1.65, 0.65, 0.6], 33),
  k(T.cien + 2.2, [-1.6, 1.0, 3.0], [-1.65, 0.65, 0.6], 34),
  k(T.cien + 2.9, [-1.75, 0.92, 2.15], [-1.82, 0.72, 0.6], 40),
  k(T.n13 - 0.1, [-1.75, 0.92, 2.1], [-1.82, 0.72, 0.6], 40),
  // N13: el ojo y los vasitos
  k(T.n13 + 0.9, [-1.52, 1.15, 3.8], [-1.52, 0.8, 0.5], 30),
  k(T.n14 - 0.1, [-1.5, 1.1, 3.75], [-1.5, 0.78, 0.5], 30),
  // N14: la respuesta; cerrado desde abajo, con el cielo de papel detrás
  k(T.n14 + 1.2, [-0.62, 0.55, 3.35], [-0.62, 1.05, 0.9], 32),
  k(R.descongela - 0.2, [-0.62, 0.55, 3.25], [-0.62, 1.08, 0.9], 32),
  // remate: medio, pinta su cielo
  k(R.pinta + 0.2, [0.15, 1.9, 3.3], [-0.15, 0.3, 0.75], 30),
  k(R.admira, [0.15, 1.95, 3.4], [-0.15, 0.35, 0.8], 30),
  // cenital: flota en su cielo violeta
  k(R.acuesta + 0.4, [-0.12, 3.55, 1.05], [-0.12, 0, 0.92], 35),
  k(R.levanta + 0.2, [-0.12, 3.55, 1.05], [-0.12, 0, 0.92], 35),
  // desde arriba y de frente: la silueta, el crac y la nube
  k(R.silueta + 0.2, [0.0, 3.3, 3.0], [-0.12, 0, 1.25], 32),
  k(R.rellenaFin + 1.6, [0.0, 3.3, 2.9], [-0.12, 0, 1.25], 32),
];
