// (base de dudas: letras de pan-tostado, luz-apagada y nube, con f, ú y ×.)
// Pizarrón dentro del mundo: trazos de gis blanco en 3D que se dibujan avanzando (líneas, flechas curvas, líneas de
// medida con topes, arcos de giro y números escritos a mano). Cada trazo es una cinta que siempre da la cara a la
// cámara, con grano de gis y huecos, y una sombra oscura suave debajo para leerse sobre el tono papel.
// `progreso(p)` (0–1) dibuja hasta ese punto: las polilíneas se dibujan una tras otra en el orden en que se dan.
import * as THREE from 'three';
import { azar, type V3 } from './curvas';

const VERT = /* glsl */ `
attribute vec3 sig;
attribute float lado;
attribute float s;
attribute float u;
uniform float uAncho;
varying float vS;
varying float vU;
varying float vLado;
void main() {
  vec4 a = modelViewMatrix * vec4(position, 1.0);
  vec4 b = modelViewMatrix * vec4(sig, 1.0);
  vec3 tng = b.xyz - a.xyz;
  tng = length(tng) > 1e-6 ? normalize(tng) : vec3(1.0, 0.0, 0.0);
  vec3 perp = cross(tng, normalize(-a.xyz));
  perp = length(perp) > 1e-6 ? normalize(perp) : vec3(0.0, 1.0, 0.0);
  a.xyz += perp * lado * uAncho * 0.5;
  gl_Position = projectionMatrix * a;
  vS = s;
  vU = u;
  vLado = lado;
}`;

const FRAG = /* glsl */ `
varying float vS;
varying float vU;
varying float vLado;
uniform float uProg, uOpac, uGrano, uSemilla;
uniform vec3 uColor;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + uSemilla) * 43758.5453); }
void main() {
  if (vS > uProg) discard;
  float lado = abs(vLado);
  float a;
  if (uGrano > 0.5) {
    float rugo = hash(vec2(floor(vU * 140.0), 7.0));
    float borde = 1.0 - smoothstep(0.62 - 0.22 * rugo, 1.0, lado);
    float grano = hash(vec2(floor(vU * 420.0), floor((vLado * 0.5 + 0.5) * 7.0)));
    float hueco = smoothstep(0.04, 0.16, hash(vec2(floor(vU * 70.0), floor(vLado * 2.5))));
    a = borde * (0.78 + 0.22 * grano) * mix(0.55, 1.0, hueco);
  } else {
    a = 1.0 - smoothstep(0.2, 1.0, lado);
  }
  gl_FragColor = vec4(uColor, a * uOpac);
  #include <colorspace_fragment>
}`;

export type OpcionesGis = { ancho?: number; color?: string; semilla?: number; sombra?: boolean };

/** Un trazo de gis hecho de varias polilíneas que se dibujan en orden. */
export class Trazo {
  readonly grupo = new THREE.Group();
  private readonly mats: THREE.ShaderMaterial[] = [];

  constructor(polilineas: V3[][], o: OpcionesGis = {}) {
    const ancho = o.ancho ?? 0.016;
    const lineas = polilineas.filter((l) => l.length >= 2);
    const largos = lineas.map((l) => {
      let d = 0;
      for (let i = 1; i < l.length; i++) d += dist(l[i - 1], l[i]);
      return d;
    });
    // los trazos cortos (puntas de flecha, topes) pesan un mínimo para que se vean dibujarse
    const pesos = largos.map((d) => Math.max(d, 0.08));
    const total = pesos.reduce((a, b) => a + b, 0);
    const pos: number[] = [];
    const sig: number[] = [];
    const lado: number[] = [];
    const s: number[] = [];
    const u: number[] = [];
    const idx: number[] = [];
    let acum = 0;
    let base = 0;
    let uGlobal = 0;
    lineas.forEach((l, k) => {
      let d = 0;
      for (let i = 0; i < l.length; i++) {
        if (i > 0) d += dist(l[i - 1], l[i]);
        const sg: V3 = i < l.length - 1 ? l[i + 1] : [2 * l[i][0] - l[i - 1][0], 2 * l[i][1] - l[i - 1][1], 2 * l[i][2] - l[i - 1][2]];
        const sv = (acum + (largos[k] > 0 ? (d / largos[k]) * pesos[k] : 0)) / total;
        for (const ld of [-1, 1]) {
          pos.push(...l[i]);
          sig.push(...sg);
          lado.push(ld);
          s.push(sv);
          u.push(uGlobal + d);
        }
        if (i < l.length - 1) {
          const a = base + i * 2;
          idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      base += l.length * 2;
      acum += pesos[k];
      uGlobal += largos[k] + 1.7;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('sig', new THREE.Float32BufferAttribute(sig, 3));
    geo.setAttribute('lado', new THREE.Float32BufferAttribute(lado, 1));
    geo.setAttribute('s', new THREE.Float32BufferAttribute(s, 1));
    geo.setAttribute('u', new THREE.Float32BufferAttribute(u, 1));
    geo.setIndex(idx);
    const mat = (anchoM: number, color: string, opac: number, grano: boolean, orden: number) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uAncho: { value: anchoM },
          uProg: { value: 0 },
          uOpac: { value: opac },
          uGrano: { value: grano ? 1 : 0 },
          uSemilla: { value: (o.semilla ?? 1) * 1.37 },
          uColor: { value: new THREE.Color(color) },
        },
      });
      const me = new THREE.Mesh(geo, m);
      me.renderOrder = orden;
      me.frustumCulled = false;
      me.userData.sinContorno = true;
      this.grupo.add(me);
      this.mats.push(m);
    };
    if (o.sombra !== false) mat(ancho * 2.8, '#1E1830', 0.5, false, 20);
    mat(ancho, o.color ?? '#F8F5EC', 1, true, 21);
    this.progreso(0);
  }

  /** Dibuja hasta p (0 = nada, 1 = todo). */
  progreso(p: number) {
    for (const m of this.mats) m.uniforms.uProg.value = p <= 0 ? -1 : p >= 1 ? 2 : p;
    this.grupo.visible = p > 0;
  }

  opacidad(a: number) {
    this.mats.forEach((m, i) => {
      m.uniforms.uOpac.value = a * (i === 0 && this.mats.length > 1 ? 0.5 : 1);
    });
  }
}

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const norm = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Curva de Bézier cuadrática a → c → b. */
export const bezier = (a: V3, c: V3, b: V3, n = 40): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const k0 = (1 - t) * (1 - t);
    const k1 = 2 * (1 - t) * t;
    const k2 = t * t;
    return [a[0] * k0 + c[0] * k1 + b[0] * k2, a[1] * k0 + c[1] * k1 + b[1] * k2, a[2] * k0 + c[2] * k1 + b[2] * k2] as V3;
  });

/** Punta de flecha (una sola polilínea: ala, punta, ala) al final de una polilínea. */
export const punta = (linea: V3[], tam: number, normalPlano: V3 = [0, 0, 1]): V3[] => {
  const b = linea[linea.length - 1];
  // dirección de llegada medida un poco atrás para que la punta siga la curva
  let k = linea.length - 2;
  while (k > 0 && dist(linea[k], b) < tam * 0.8) k--;
  const t = norm(sub(b, linea[k]));
  const p = norm(cruz(normalPlano, t));
  return [add(add(b, t, -tam), p, tam * 0.62), b, add(add(b, t, -tam), p, -tam * 0.62)];
};

/** Flecha curva de a a b pasando por el control c (la curva de una caída, de un salto). */
export const flechaCurva = (a: V3, c: V3, b: V3, tam = 0.09): V3[][] => {
  const linea = bezier(a, c, b);
  const nPlano = norm(cruz(sub(c, a), sub(b, a)));
  return [linea, punta(linea, tam, Math.hypot(...nPlano) > 0.5 ? nPlano : [0, 0, 1])];
};

/** Flecha recta. */
export const flecha = (a: V3, b: V3, tam = 0.08, normalPlano: V3 = [0, 0, 1]): V3[][] => {
  const linea: V3[] = [a, b];
  return [linea, punta(linea, tam, normalPlano)];
};

/**
 * Línea de medida de a a b con topes (rayitas perpendiculares) y puntas hacia adentro. `hacia` es la dirección en
 * que se abren los topes (perpendicular a la línea, en el plano en que se lee).
 */
export const lineaMedida = (a: V3, b: V3, hacia: V3, tope = 0.06): V3[][] => {
  const t = norm(sub(b, a));
  const h = norm(hacia);
  const p = 0.045;
  const nPlano = norm(cruz(t, h));
  return [
    [add(a, h, -tope), add(a, h, tope)],
    [add(b, h, -tope), add(b, h, tope)],
    [a, b],
    punta([add(a, t, p * 2), a], p, nPlano),
    punta([add(b, t, -p * 2), b], p, nPlano),
  ];
};

/** Arco de giro alrededor de un centro, de ang0 a ang1 (radianes) en el plano (e1, e2), con punta al final. */
export const arcoGiro = (centro: V3, radio: number, ang0: number, ang1: number, e1: V3 = [1, 0, 0], e2: V3 = [0, 1, 0], tam = 0.07): V3[][] => {
  const n = 48;
  const linea: V3[] = Array.from({ length: n + 1 }, (_, i) => {
    const a = ang0 + ((ang1 - ang0) * i) / n;
    return add(add(centro, e1, radio * Math.cos(a)), e2, radio * Math.sin(a));
  });
  return [linea, punta(linea, tam, norm(cruz(e1, e2)))];
};

// ---------------------------------------------------------------- letra de gis (trazo sencillo, escrita a mano)

type P2 = [number, number];
type Glifo = { ancho: number; trazos: P2[][] };

const arc = (cx: number, cy: number, rx: number, ry: number, g0: number, g1: number, n = 18): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((g0 + ((g1 - g0) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as P2;
  });

const GLIFOS: Record<string, Glifo> = {
  '0': { ancho: 0.62, trazos: [arc(0.3, 0.5, 0.27, 0.5, 95, 455, 28)] },
  '1': { ancho: 0.45, trazos: [[[0.06, 0.78], [0.26, 1], [0.26, 0]]] },
  '2': { ancho: 0.62, trazos: [[...arc(0.29, 0.72, 0.26, 0.27, 165, -20), [0.04, 0], [0.6, 0]]] },
  '3': { ancho: 0.6, trazos: [[...arc(0.27, 0.76, 0.23, 0.24, 155, -90), ...arc(0.28, 0.27, 0.27, 0.27, 90, -155)]] },
  '4': { ancho: 0.62, trazos: [[[0.46, 0], [0.46, 1], [0.02, 0.32], [0.62, 0.32]]] },
  '5': { ancho: 0.6, trazos: [[[0.55, 1], [0.11, 1], [0.07, 0.56], ...arc(0.29, 0.33, 0.27, 0.33, 125, -150)]] },
  '6': { ancho: 0.6, trazos: [[...arc(0.33, 0.52, 0.29, 0.48, 55, 185, 14), ...arc(0.31, 0.3, 0.27, 0.3, 185, 540, 24)]] },
  '7': { ancho: 0.6, trazos: [[[0.02, 1], [0.6, 1], [0.2, 0]]] },
  '8': { ancho: 0.6, trazos: [[...arc(0.3, 0.77, 0.22, 0.23, -90, 270, 22), ...arc(0.3, 0.28, 0.28, 0.27, 90, 450, 24)]] },
  '9': { ancho: 0.6, trazos: [[...arc(0.3, 0.7, 0.26, 0.3, 0, 365, 24), [0.56, 0.6], [0.5, 0.25], [0.38, 0.04], [0.14, 0.03]]] },
  '.': { ancho: 0.25, trazos: [arc(0.1, 0.05, 0.035, 0.035, 0, 360, 10)] },
  ',': { ancho: 0.25, trazos: [[[0.13, 0.07], [0.07, -0.12]]] },
  ' ': { ancho: 0.32, trazos: [] },
  C: { ancho: 0.72, trazos: [arc(0.37, 0.5, 0.34, 0.5, 42, 318, 24)] },
  A: { ancho: 0.72, trazos: [[[0.36, 1], [0.02, 0]], [[0.36, 1], [0.7, 0]], [[0.15, 0.36], [0.57, 0.36]]] },
  L: { ancho: 0.56, trazos: [[[0.06, 1], [0.06, 0]], [[0.06, 0], [0.54, 0]]] },
  O: { ancho: 0.76, trazos: [arc(0.38, 0.5, 0.35, 0.5, 95, 455, 28)] },
  R: { ancho: 0.66, trazos: [[[0.06, 1], [0.06, 0]], [[0.06, 1], [0.2, 1], ...arc(0.34, 0.75, 0.25, 0.25, 90, -90, 18), [0.2, 0.5], [0.06, 0.5]], [[0.3, 0.5], [0.64, 0]]] },
  c: { ancho: 0.52, trazos: [arc(0.27, 0.3, 0.24, 0.3, 40, 320)] },
  m: { ancho: 0.8, trazos: [[[0.04, 0], [0.04, 0.6]], [[0.04, 0.4], ...arc(0.21, 0.42, 0.17, 0.18, 180, 0, 10), [0.38, 0]], [[0.38, 0.4], ...arc(0.55, 0.42, 0.17, 0.18, 180, 0, 10), [0.72, 0]]] },
  s: { ancho: 0.5, trazos: [[...arc(0.25, 0.46, 0.19, 0.14, 20, 270, 12), ...arc(0.25, 0.16, 0.2, 0.16, 90, -160, 12)]] },
  k: { ancho: 0.52, trazos: [[[0.04, 1], [0.04, 0]], [[0.44, 0.6], [0.04, 0.24]], [[0.17, 0.35], [0.48, 0]]] },
  g: { ancho: 0.58, trazos: [arc(0.27, 0.4, 0.23, 0.2, 0, 365, 20), [[0.5, 0.6], [0.5, -0.12], ...arc(0.29, -0.14, 0.21, 0.16, 0, -165, 10)]] },
  h: { ancho: 0.55, trazos: [[[0.04, 1], [0.04, 0]], [[0.04, 0.42], ...arc(0.25, 0.42, 0.21, 0.18, 180, 0, 12), [0.46, 0]]] },
  a: { ancho: 0.55, trazos: [arc(0.25, 0.3, 0.22, 0.3, 0, 365, 20), [[0.47, 0.6], [0.47, 0]]] },
  b: { ancho: 0.55, trazos: [[[0.04, 1], [0.04, 0]], arc(0.26, 0.3, 0.22, 0.3, 0, 365, 20)] },
  d: { ancho: 0.55, trazos: [arc(0.25, 0.3, 0.22, 0.3, 0, 365, 20), [[0.47, 1], [0.47, 0]]] },
  e: { ancho: 0.52, trazos: [[[0.04, 0.3], [0.46, 0.3], ...arc(0.25, 0.3, 0.22, 0.3, 5, 325, 18)]] },
  i: { ancho: 0.2, trazos: [[[0.08, 0], [0.08, 0.6]], arc(0.08, 0.84, 0.035, 0.035, 0, 360, 8)] },
  j: { ancho: 0.3, trazos: [[[0.16, 0.6], [0.16, -0.1], ...arc(0.04, -0.1, 0.12, 0.13, 0, -160, 8)], arc(0.16, 0.84, 0.035, 0.035, 0, 360, 8)] },
  l: { ancho: 0.2, trazos: [[[0.08, 1], [0.08, 0]]] },
  n: { ancho: 0.52, trazos: [[[0.04, 0], [0.04, 0.6]], [[0.04, 0.42], ...arc(0.24, 0.42, 0.2, 0.18, 180, 0, 10), [0.44, 0]]] },
  o: { ancho: 0.52, trazos: [arc(0.25, 0.3, 0.23, 0.3, 90, 455, 20)] },
  p: { ancho: 0.55, trazos: [[[0.04, 0.6], [0.04, -0.32]], arc(0.26, 0.3, 0.22, 0.3, 0, 365, 20)] },
  q: { ancho: 0.55, trazos: [arc(0.25, 0.3, 0.22, 0.3, 0, 365, 20), [[0.47, 0.6], [0.47, -0.32]]] },
  r: { ancho: 0.4, trazos: [[[0.04, 0], [0.04, 0.6]], [[0.04, 0.36], ...arc(0.22, 0.4, 0.18, 0.18, 180, 40, 8)]] },
  t: { ancho: 0.36, trazos: [[[0.15, 0.92], [0.15, 0.08], [0.32, 0]], [[0.0, 0.6], [0.32, 0.6]]] },
  u: { ancho: 0.5, trazos: [[[0.04, 0.6], [0.04, 0.2], ...arc(0.23, 0.2, 0.19, 0.2, 180, 360, 10)], [[0.42, 0.6], [0.42, 0]]] },
  v: { ancho: 0.48, trazos: [[[0.02, 0.6], [0.24, 0], [0.46, 0.6]]] },
  y: { ancho: 0.48, trazos: [[[0.02, 0.6], [0.24, 0]], [[0.46, 0.6], [0.16, -0.32]]] },
  '✓': { ancho: 0.62, trazos: [[[0.0, 0.38], [0.2, 0.08], [0.62, 0.8]]] },
  '½': { ancho: 0.7, trazos: [[[0.04, 0.84], [0.14, 0.96], [0.14, 0.48]], [[0.08, 0.0], [0.6, 1.0]], [...arc(0.5, 0.36, 0.12, 0.12, 160, -25, 10), [0.38, 0], [0.64, 0]]] },
  '°': { ancho: 0.32, trazos: [arc(0.14, 0.88, 0.1, 0.1, 0, 360, 12)] },
  '?': { ancho: 0.58, trazos: [[...arc(0.28, 0.72, 0.24, 0.25, 160, -70, 16), [0.3, 0.42], [0.3, 0.26]], arc(0.3, 0.05, 0.035, 0.035, 0, 360, 10)] },
  '!': { ancho: 0.3, trazos: [[[0.14, 1], [0.14, 0.28]], arc(0.14, 0.05, 0.035, 0.035, 0, 360, 10)] },
  '=': { ancho: 0.6, trazos: [[[0.05, 0.62], [0.55, 0.62]], [[0.05, 0.36], [0.55, 0.36]]] },
  f: { ancho: 0.4, trazos: [[[0.12, 0], [0.12, 0.78], ...arc(0.28, 0.78, 0.16, 0.2, 180, 20, 8)], [[0.0, 0.58], [0.34, 0.58]]] },
  ú: { ancho: 0.5, trazos: [[[0.04, 0.6], [0.04, 0.2], ...arc(0.23, 0.2, 0.19, 0.2, 180, 360, 10)], [[0.42, 0.6], [0.42, 0]], [[0.2, 0.74], [0.32, 0.92]]] },
  '×': { ancho: 0.5, trazos: [[[0.06, 0.62], [0.44, 0.18]], [[0.44, 0.62], [0.06, 0.18]]] },
  x: { ancho: 0.55, trazos: [[[0.05, 0.6], [0.5, 0]], [[0.5, 0.6], [0.05, 0]]] },
  '-': { ancho: 0.5, trazos: [[[0.05, 0.45], [0.45, 0.45]]] },
  '+': { ancho: 0.6, trazos: [[[0.05, 0.45], [0.55, 0.45]], [[0.3, 0.2], [0.3, 0.7]]] },
  '/': { ancho: 0.5, trazos: [[[0.05, -0.05], [0.45, 1.05]]] },
  '%': { ancho: 0.75, trazos: [arc(0.17, 0.8, 0.12, 0.17, 0, 360, 12), [[0.65, 1], [0.1, 0]], arc(0.58, 0.2, 0.12, 0.17, 0, 360, 12)] },
};

/**
 * Texto escrito con gis en el plano (derecha, arriba), centrado en `centro`. `alto` es la altura de un número.
 * Cada letra lleva un pequeño temblor de mano, siempre el mismo.
 */
export const textoGis = (texto: string, centro: V3, alto: number, derecha: V3 = [1, 0, 0], arriba: V3 = [0, 1, 0], semilla = 3): V3[][] => {
  const esp = 0.12;
  const glifos = [...texto].map((ch) => GLIFOS[ch] ?? GLIFOS['?']);
  const ancho = glifos.reduce((a, g) => a + g.ancho + esp, -esp);
  const out: V3[][] = [];
  let x = -ancho / 2;
  glifos.forEach((g, i) => {
    const gira = (azar(i, semilla) - 0.5) * 0.08;
    const dy = (azar(i + 50, semilla) - 0.5) * 0.06;
    for (const tr of g.trazos) {
      out.push(
        tr.map(([gx, gy]) => {
          const cx = gx - g.ancho / 2;
          const cy = gy - 0.5;
          const rx = cx * Math.cos(gira) - cy * Math.sin(gira) + g.ancho / 2;
          const ry = cx * Math.sin(gira) + cy * Math.cos(gira) + 0.5 + dy;
          return add(add(centro, derecha, (x + rx) * alto), arriba, (ry - 0.5) * alto);
        }),
      );
    }
    x += g.ancho + esp;
  });
  return out;
};
