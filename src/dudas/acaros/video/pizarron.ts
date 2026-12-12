// Gis de este video: sellos de frente a la cámara, surcos del terreno, luna, reloj de arena, caritas, bebé y abrazo,
// nubecita con corazón, pregunta tachada.
import * as THREE from 'three';
type Trazo = V3[];
import { AMARILLO, BLANCO, crearPizarron } from '../../_base/pizarron';
import { CAMARA, CORTE, SITIO, tr } from './actuacion';
import { REGRESO, T } from './tiempos';
import { trazosTexto } from './letras';
import { azar, enPlano, frente, type V3 } from './util';

type Pizarron = ReturnType<typeof crearPizarron>;

// posición de la cámara en un segundo dado (claves lineales, basta para orientar el gis)
const camEn = (t: number): V3 => {
  let k = CAMARA[0];
  for (const c of CAMARA) if (c.t <= t) k = c;
  return k.pos as V3;
};

const lazo = (c: V3, d: V3, a: V3, rx: number, ry: number, n = 30, desde = 0, hasta = Math.PI * 2): Trazo => {
  const pts: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const th = desde + ((hasta - desde) * i) / n;
    pts.push(enPlano(c, d, a, Math.cos(th) * rx, Math.sin(th) * ry));
  }
  return pts;
};
const linea = (c: V3, d: V3, a: V3, pts: [number, number][]): Trazo => pts.map(([x, y]) => enPlano(c, d, a, x, y));
// flecha de gis: palo y dos rayas de punta (lado: eje del plano para abrir la punta)
const flecha = (a: V3, b: V3, lado: V3): Trazo[] => {
  const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = Math.hypot(v[0], v[1], v[2]);
  const u = v.map((x) => x / l);
  const p = (s: number, k: number): V3 => [b[0] - u[0] * s + lado[0] * k, b[1] - u[1] * s + lado[1] * k, b[2] - u[2] * s + lado[2] * k];
  return [[a, b], [p(0.14, 0.08), b, p(0.14, -0.08)]];
};

// ácaro de gis: cuerpo largo y patitas adelante (mira a +x del plano)
const acaroGis = (c: V3, d: V3, a: V3, l: number): Trazo[] => {
  const t: Trazo[] = [lazo(c, d, a, l * 0.5, l * 0.16, 26)];
  for (let i = 0; i < 4; i++) {
    const x = l * (0.32 - i * 0.07);
    t.push(linea(c, d, a, [[x, l * 0.13], [x + l * 0.04, l * 0.26]]));
    t.push(linea(c, d, a, [[x, -l * 0.13], [x + l * 0.04, -l * 0.26]]));
  }
  return t;
};
const carita = (c: V3, d: V3, a: V3, r: number): Trazo[] => [
  lazo(c, d, a, r, r, 26),
  lazo(enPlano(c, d, a, -r * 0.35, r * 0.2), d, a, r * 0.07, r * 0.07, 8),
  lazo(enPlano(c, d, a, r * 0.35, r * 0.2), d, a, r * 0.07, r * 0.07, 8),
  linea(c, d, a, [[-r * 0.35, -r * 0.35], [r * 0.35, -r * 0.35]]),
];
const corazon = (c: V3, d: V3, a: V3, s: number): Trazo => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const th = (i / 40) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(th), 3);
    const y = 13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th);
    pts.push([(x / 17) * s, (y / 17) * s]);
  }
  return linea(c, d, a, pts);
};

export const montarGis = (scene: THREE.Scene) => {
  const piz: Pizarron = crearPizarron(scene);
  const sello = (texto: string, p: V3, alto: number, t: number, borra: number, color = AMARILLO, ancho = 0.05) => {
    const { d, a } = frente(p, camEn(t + 0.2));
    piz.sello(texto, p, alto, [t, t + 0.7], [borra, borra + 0.3], { derecha: d, arriba: a, semilla: Math.round(p[0] * 7 + p[2] * 3), ancho, color });
  };
  // palabras en mayúsculas de gis propias (letras.ts)
  const palabra = (texto: string, p: V3, alto: number, t: number, borra: number, color = AMARILLO, ancho = 0.05) => {
    const { d, a } = frente(p, camEn(t + 0.2));
    const n = texto.replace(/ /g, '').length;
    piz.pieza(
      trazosTexto(texto).map((tz) => tz.map(([x, y]) => enPlano(p, d, a, x * alto, y * alto))),
      [t, t + 0.25 + n * 0.06],
      [borra, borra + 0.3],
      { ancho, color },
    );
  };
  const fin = REGRESO.salto - 0.5;

  // surcos de gis en el terreno, alrededor de la llegada
  const surcos: Trazo[] = [];
  const rs = azar(17);
  for (let i = -5; i <= 5; i++) {
    [1, -1].forEach((s) => {
      const pts: V3[] = [];
      for (let k = 0; k <= 10; k++) {
        const z = -7 + k * 1.6;
        pts.push(tr(i * 2.1 + s * (z * 0.62) + (rs() - 0.5) * 0.5, 0.04, z + (rs() - 0.5) * 0.3));
      }
      surcos.push(pts);
    });
  }
  piz.pieza(surcos, [16.0, 17.2], [fin, fin + 0.4], { ancho: 0.02, color: BLANCO });

  // S1 junto al alfiler
  const al = SITIO.alfiler;
  sello('0.3 mm', tr(al[0] - 0.1, 3.95, al[2] + 1.2), 0.55, T.decimas, CORTE.C - 0.4);

  // S2: 8 patas con flechas
  const ac = SITIO.acaroC;
  const pS2 = tr(ac[0] + 0.1, 1.85, ac[2] - 0.6);
  palabra('8 PATAS', pS2, 0.26, T.patas, CORTE.D - 0.35);
  {
    const { d, a } = frente(pS2, camEn(T.patas));
    const f1 = flecha(enPlano(pS2, d, a, 0.15, -0.2), tr(ac[0] + 0.5, 0.28, ac[2] + 0.2), d);
    const f2 = flecha(enPlano(pS2, d, a, 0.45, -0.2), tr(ac[0] + 0.62, 0.2, ac[2] + 0.25), d);
    piz.pieza([...f1, ...f2], [T.patas + 0.4, T.patas + 1.0], [CORTE.D - 0.35, CORTE.D - 0.05], { ancho: 0.03, color: AMARILLO });
  }

  // luna que sale al anochecer y vapor de media luna
  {
    const c = tr(-3.5, 3.0, 40);
    const { d, a } = frente(c, camEn(T.noche));
    piz.pieza([lazo(c, d, a, 2.0, 2.0, 40), lazo(enPlano(c, d, a, 0.7, 0.35), d, a, 1.45, 1.6, 30, Math.PI * 0.55, Math.PI * 1.45)], [T.noche - 1.4, T.noche - 0.3], [CORTE.F - 0.4, CORTE.F - 0.1], {
      ancho: 0.12,
      color: BLANCO,
    });
  }

  // S3: dos semanas, reloj de arena que se voltea (grupo propio)
  const reloj = new THREE.Group();
  reloj.position.set(...tr(SITIO.reloj[0], SITIO.reloj[1], SITIO.reloj[2]));
  scene.add(reloj);
  {
    const D: V3 = [1, 0, 0];
    const A: V3 = [0, 1, 0];
    const o: V3 = [0, 0, 0];
    piz.pieza(
      [
        linea(o, D, A, [[-0.38, 0.55], [0.38, 0.55]]),
        linea(o, D, A, [[-0.38, -0.55], [0.38, -0.55]]),
        linea(o, D, A, [[-0.3, 0.55], [-0.05, 0.02], [-0.3, -0.55]]),
        linea(o, D, A, [[0.3, 0.55], [0.05, 0.02], [0.3, -0.55]]),
      ],
      [T.n11 - 0.1, T.n11 + 0.5],
      [T.n12 - 0.3, T.n12],
      { ancho: 0.035, color: BLANCO, padre: reloj },
    );
  }
  palabra('2 SEMANAS', tr(SITIO.reloj[0], 2.9, SITIO.reloj[2]), 0.3, T.semanas, T.n12 - 0.1);

  // globo: pregunta de lo que se creía, tachada; S4
  const pG = tr(SITIO.acaroF[0], 2.5, SITIO.acaroF[2]);
  {
    const { d, a } = frente(pG, camEn(T.morir));
    piz.sello('?', pG, 0.3, [T.n12 + 1.6, T.n12 + 2.2], [T.tienen - 0.2, T.tienen + 0.1], { derecha: d, arriba: a, semilla: 3, ancho: 0.06, color: BLANCO });
    piz.pieza([linea(pG, d, a, [[-0.45, -0.45], [0.45, 0.45]])], [T.n13 + 0.3, T.n13 + 0.6], [T.tienen - 0.2, T.tienen + 0.1], { ancho: 0.07, color: AMARILLO });
  }
  palabra('SI TIENEN', tr(SITIO.acaroF[0] + 0.2, 2.55, SITIO.acaroF[2]), 0.26, T.tienen, CORTE.G - 0.35, BLANCO, 0.045);
  {
    const p = tr(SITIO.acaroF[0] + 1.1, 2.57, SITIO.acaroF[2]);
    const { d, a } = frente(p, camEn(T.tienen));
    piz.pieza([linea(p, d, a, [[-0.16, 0.0], [-0.04, -0.14], [0.2, 0.2]])], [T.tienen + 0.6, T.tienen + 0.9], [CORTE.G - 0.35, CORTE.G - 0.05], { ancho: 0.06, color: AMARILLO });
  }

  // diecinueve caritas en tres filas, cada una con su ácaro
  const mu = SITIO.muro;
  const filas = [7, 6, 6];
  let k = 0;
  const muroD: V3 = [1, 0, 0];
  const muroA: V3 = [0, 1, 0];
  filas.forEach((n, f) => {
    for (let i = 0; i < n; i++) {
      const c = tr(mu[0] + (i - (n - 1) / 2) * 0.52, 3.0 - f * 0.56, mu[2]);
      const a0 = T.adultos + k * 0.035;
      piz.pieza(carita(c, muroD, muroA, 0.16), [a0, a0 + 0.35], [T.diecinueve - 0.3, T.diecinueve], { ancho: 0.035, color: BLANCO });
      const m0 = T.encontro + k * 0.035;
      piz.pieza(acaroGis(enPlano(c, muroD, muroA, 0.17, -0.17), muroD, muroA, 0.17), [m0, m0 + 0.12], [T.diecinueve - 0.3, T.diecinueve], { ancho: 0.025, color: AMARILLO });
      k++;
    }
  });
  // S5, la respuesta
  sello('19 de 19', tr(mu[0] + 0.2, 2.85, mu[2] + 0.2), 0.48, T.diecinueve, T.n15 + 1.0, AMARILLO, 0.08);
  palabra('ADULTOS', tr(mu[0] + 0.2, 2.15, mu[2] + 0.2), 0.26, T.diecinueve + 0.5, T.n15 + 1.0, BLANCO, 0.045);

  // bebé en cobija y dos brazos que lo abrazan
  {
    const c = tr(mu[0] - 1.0, 2.0, mu[2] + 0.3);
    const t0 = T.n15 + 1.1;
    const b = T.n16 - 0.6;
    piz.pieza(
      [
        lazo(c, muroD, muroA, 0.42, 0.58, 30),
        lazo(enPlano(c, muroD, muroA, 0, 0.22), muroD, muroA, 0.22, 0.22, 22),
        linea(c, muroD, muroA, [[-0.09, 0.25], [-0.04, 0.23]]),
        linea(c, muroD, muroA, [[0.04, 0.23], [0.09, 0.25]]),
        lazo(enPlano(c, muroD, muroA, 0, 0.13), muroD, muroA, 0.05, 0.03, 10, Math.PI, Math.PI * 2),
      ],
      [t0, t0 + 0.6],
      [b, b + 0.3],
      { ancho: 0.035, color: BLANCO },
    );
    piz.pieza(
      [
        linea(c, muroD, muroA, [[-1.2, 0.5], [-0.8, 0.1], [-0.35, -0.25], [0.1, -0.45], [0.55, -0.25]]),
        linea(c, muroD, muroA, [[1.2, 0.45], [0.85, 0.0], [0.45, -0.1]]),
      ],
      [t0 + 0.5, t0 + 1.0],
      [b, b + 0.3],
      { ancho: 0.05, color: BLANCO },
    );
  }

  // nubecita con corazón (la pareja)
  {
    const c = tr(1.3, 1.45, 1.95);
    const { d, a } = frente(c, camEn(T.pareja));
    piz.pieza([corazon(c, d, a, 0.32)], [T.pareja + 0.1, T.pareja + 0.5], [CORTE.F - 0.6, CORTE.F - 0.3], { ancho: 0.05, color: AMARILLO });
  }

  return { piz, reloj };
};

// trayectoria del ácaro chiquito del brazo a la cobija (coordenadas del mundo)
export const rutaAbrazo = (u: number): V3 => {
  const mu = SITIO.muro;
  const pts: [number, number][] = [
    [-1.2, 0.5],
    [-0.8, 0.1],
    [-0.35, -0.25],
    [-0.1, -0.15],
    [0.0, 0.0],
  ];
  const f = Math.min(pts.length - 1.0001, Math.max(0, u * (pts.length - 1)));
  const i = Math.floor(f);
  const v = f - i;
  const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * v;
  const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * v;
  return tr(mu[0] - 1.0 + x, 2.0 + y, mu[2] + 0.36);
};
