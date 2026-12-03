// Materiales de luz plana de "Cliente detrás" (versión chica del sistema de "Turno siguiente", para un cuarto de
// 12 × 8 m con 24 lámparas: se suman todas, no hace falta vecindario).
//   luz      = Σ color·I · cos(emisor) · Lambert / (d² + ε)  +  rebote (sigue a la luz local, sin Lambert)
//   niebla   = color de niebla × (luz local / luz media); a lo lejos, fondo = niebla × 0.15
//   AO       = analítica en las juntas (piso con muros, anaqueles, mostrador y refris; plafón con muros). Las hojas
//              no la usan (no dejan rectángulos oscuros).
import * as THREE from 'three';
import { N_LAMPARAS, normalizacion } from './luz';

export const lin = (hex: string) => new THREE.Color(hex);

const VERT = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
varying vec3 vColor;
void main() {
  vec4 p = vec4(position, 1.0);
  vec3 nn = normal;
#ifdef USE_INSTANCING
  p = instanceMatrix * p;
  nn = mat3(instanceMatrix) * nn;
#endif
  vColor = vec3(1.0);
#ifdef USE_INSTANCING_COLOR
  vColor = instanceColor;
#endif
  vec4 w = modelMatrix * p;
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * nn);
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const COMUN = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
varying vec3 vColor;
uniform sampler2D uLamps;
uniform float uLampScale, uFogNorm, uFogDens;
uniform vec3 uBounce, uCam, uFog;
float gLocal;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

vec3 luzEn(vec3 p, vec3 n) {
  vec3 dir = vec3(0.0);
  vec3 reb = vec3(0.0);
  gLocal = 0.0;
  for (int i = 0; i < ${N_LAMPARAS}; i++) {
    float u = (float(i) + 0.5) / ${N_LAMPARAS}.0;
    vec4 c = texture2D(uLamps, vec2(u, 0.25));
    vec3 lp = texture2D(uLamps, vec2(u, 0.75)).xyz;
    vec3 d = lp - p;
    float d2 = dot(d, d);
    vec3 L = d * inversesqrt(d2);
    float cosE = max(L.y, 0.0);
    dir += c.rgb * cosE * max(dot(n, L), 0.0) / (d2 + 0.3);
    reb += c.rgb * cosE / (d2 + 1.5);
    gLocal += c.a * cosE / (d2 + 1.0);
  }
  return (dir + reb * uBounce) * uLampScale;
}

// rectángulo en planta: distancia por fuera
float rect(vec2 p, vec2 c, vec2 h) { vec2 q = abs(p - c) - h; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
float distMuebles(vec2 p) {
  float d = min(min(6.0 - abs(p.x), -p.y), p.y + 8.0);
  d = min(d, rect(p, vec2(-4.6, -4.6), vec2(0.4, 2.0)));
  d = min(d, rect(p, vec2(-2.2, -4.6), vec2(0.4, 2.0)));
  d = min(d, rect(p, vec2(0.2, -4.6), vec2(0.4, 2.0)));
  d = min(d, rect(p, vec2(3.35, -2.5), vec2(0.35, 1.5)));
  d = min(d, rect(p, vec2(5.6, -2.5), vec2(0.4, 2.0)));
  d = min(d, rect(p, vec2(-2.0, -7.65), vec2(3.6, 0.35)));
  return d;
}
float ao(vec3 p, vec3 n) {
  float a = 1.0;
  if (n.y > 0.7 && p.y < 0.03) a *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.45, max(distMuebles(p.xz), 0.0)));
  if (abs(n.y) < 0.5) a *= 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.3, p.y));
  if (n.y < -0.7) a *= 1.0 - 0.4 * (1.0 - smoothstep(0.0, 0.5, min(6.0 - abs(p.x), min(-p.z, p.z + 8.0))));
  if (abs(n.y) < 0.5 && p.y > 2.6) a *= 1.0 - 0.25 * smoothstep(2.6, 3.0, p.y);
  return a;
}

vec3 niebla(vec3 col, vec3 p) {
  float dist = length(p - uCam);
  float f = 1.0 - exp(-dist * uFogDens);
  vec3 fc = uFog * clamp(gLocal * uFogNorm, 0.0, 2.0);
  vec3 lejos = uFog * 0.15;
  fc = mix(fc, lejos, smoothstep(14.0, 30.0, dist));
  return mix(col, fc, f);
}
`;

const FRAG = {
  // Superficies: color + patrón (0 liso, 1 loseta, 2 plafón, 3 muro, 4 instancias)
  BASE: /* glsl */ `
uniform vec3 uColor;
uniform int uPatron;
uniform float uAO;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 a = uColor;
  if (uPatron == 1) {
    vec2 q = vW.xz / 0.4;
    vec2 g = abs(fract(q) - 0.5);
    float junta = smoothstep(0.47, 0.49, max(g.x, g.y));
    float tono = 0.94 + 0.06 * hash(floor(q));
    float mugre = 0.85 + 0.15 * vnoise(vW.xz * 1.3);
    a *= tono * mugre * (1.0 - 0.28 * junta);
  } else if (uPatron == 2) {
    vec2 q = vW.xz / 0.6;
    vec2 g = abs(fract(q) - 0.5);
    float riel = smoothstep(0.475, 0.49, max(g.x, g.y));
    a *= (0.92 + 0.08 * vnoise(vW.xz * 4.0)) * (1.0 - 0.35 * riel);
  } else if (uPatron == 3) {
    a *= 0.9 + 0.1 * vnoise(vW.xy * 2.0 + vW.zz);
    a *= 1.0 - 0.3 * smoothstep(0.12, 0.1, vW.y); // zoclo
  } else if (uPatron == 4) {
    a = vColor * (0.9 + 0.1 * hash(floor(vW.xz * 20.0)));
  }
  vec3 L = luzEn(vW, n);
  float o = uAO > 0.5 ? ao(vW, n) : 1.0;
  gl_FragColor = vec4(niebla(a * L * o, vW), 1.0);
}`,
  // Hojas impresas: textura, luz plana, SIN AO.
  HOJA: /* glsl */ `
uniform sampler2D map;
void main() {
  vec3 n = normalize(vN);
  vec3 a = texture2D(map, vUv).rgb;
  gl_FragColor = vec4(niebla(a * luzEn(vW, n), vW), 1.0);
}`,
  // Difusor de lámpara: brilla con la intensidad de su lámpara.
  LAMPARA: /* glsl */ `
uniform float uIdx, uGlow;
void main() {
  vec4 c = texture2D(uLamps, vec2((uIdx + 0.5) / ${N_LAMPARAS}.0, 0.25));
  float borde = smoothstep(0.0, 0.08, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)) * 4.0);
  vec3 apagado = vec3(0.22, 0.23, 0.21) * luzEn(vW, normalize(vN)) * 3.0;
  gl_FragColor = vec4(apagado + c.rgb * uGlow * (0.75 + 0.25 * borde), 1.0);
}`,
  // Fondo iluminado del refri (emisor frío, no resplandece).
  EMISOR: /* glsl */ `
uniform vec3 uColor;
uniform float uEmis;
void main() {
  float v = 0.9 + 0.1 * smoothstep(0.0, 0.5, vUv.y);
  gl_FragColor = vec4(niebla(uColor * uEmis * v, vW), 1.0);
}`,
  // Vidrio: transparente, con un reflejo tenue de la luz y el vaho.
  VIDRIO: /* glsl */ `
uniform vec3 uColor;
uniform float uAlpha, uVaho;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 L = luzEn(vW, n);
  // vaho: crece desde un centro con bordes irregulares
  vec2 c = vUv - vec2(0.5, 0.58);
  float r = length(c * vec2(1.0, 0.55));
  float borde = 0.38 * uVaho + 0.06 * (vnoise(vUv * 9.0) - 0.5);
  float v = (1.0 - smoothstep(borde - 0.08, borde, r)) * smoothstep(0.0, 0.2, uVaho);
  v *= 0.75 + 0.25 * vnoise(vUv * 40.0);
  vec3 col = mix(uColor * L * 0.4, vec3(0.75, 0.78, 0.77) * (0.6 + 0.4 * L), v);
  gl_FragColor = vec4(niebla(col, vW), clamp(uAlpha + v * 0.85, 0.0, 1.0));
}`,
  // La única señal de color: el foquito rojo del monitor. Emisivo muy alto (cruza el umbral del resplandor).
  LED: /* glsl */ `
uniform vec3 uColor;
uniform float uEmis;
void main() { gl_FragColor = vec4(uColor * uEmis, 1.0); }`,
  // Pantalla del monitor de seguridad: blanco y negro, ruido, la etiqueta de la cámara. Lee el render a textura.
  PANTALLA: /* glsl */ `
uniform sampler2D tSeg, tEtiqueta;
uniform float uSemilla, uEmis, uCambio;
void main() {
  vec2 q = vUv - 0.5;
  vec2 uv = 0.5 + q * (1.0 - 0.06 * dot(q, q));
  vec3 s = texture2D(tSeg, uv).rgb;
  // CCTV barato: color lavado (~40 % de saturación), verdoso; la chamarra mostaza se sigue reconociendo
  s = s / (1.0 + s) * 1.7;                         // curva de la cámara de seguridad
  s = pow(clamp(s, 0.0, 1.0), vec3(0.9));
  float y = dot(s, vec3(0.299, 0.587, 0.114));
  vec3 sc = mix(vec3(y), s, 0.42) * vec3(0.94, 1.04, 0.9);
  float n = hash(floor(uv * vec2(240.0, 180.0)) + uSemilla) - 0.5;
  y += n * 0.16;
  y *= 0.92 + 0.08 * sin(uv.y * 180.0 * 3.14159);  // líneas del CRT de la tienda (no es la cinta)
  y += uCambio * (hash(floor(uv * vec2(80.0, 240.0)) + uSemilla * 1.7) - 0.3); // clic de cambio: nieve
  float e = texture2D(tEtiqueta, uv).r;
  float vin = 1.0 - 0.55 * pow(length(q) * 1.45, 2.5);
  vec3 col = mix(sc + (y - dot(sc, vec3(0.299, 0.587, 0.114))), vec3(0.95), e);
  col = clamp(col, 0.0, 1.2) * vin * uEmis;
  gl_FragColor = vec4(col, 1.0);
}`,
};

export type Comunes = Record<string, THREE.IUniform>;

export const crearComunes = (lamps: THREE.DataTexture): Comunes => {
  const n = normalizacion();
  return {
    uLamps: { value: lamps },
    uLampScale: { value: 1 / n.suelo },
    uFogNorm: { value: 1 / n.local },
    uFogDens: { value: 0.03 },
    uBounce: { value: new THREE.Vector3(0.32, 0.33, 0.3) },
    uCam: { value: new THREE.Vector3() },
    uFog: { value: lin('#b9bfac') },
  };
};

export type Tipo = keyof typeof FRAG;

export const material = (tipo: Tipo, comunes: Comunes, propios: Record<string, THREE.IUniform> = {}, extra: Partial<THREE.ShaderMaterialParameters> = {}) =>
  new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: COMUN + FRAG[tipo], uniforms: { ...comunes, ...propios }, ...extra });

export const base = (comunes: Comunes, hex: string, patron = 0, conAO = true) =>
  material('BASE', comunes, { uColor: { value: lin(hex) }, uPatron: { value: patron }, uAO: { value: conAO ? 1 : 0 } });
