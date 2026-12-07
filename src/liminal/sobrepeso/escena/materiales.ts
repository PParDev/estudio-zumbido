// Materiales de luz plana para la cabina y el pasillo (versión chica del sistema de "Nivel −4"): pocas lámparas en un
// arreglo de uniformes, rebote, y un muro del frente que solo deja pasar la luz por el vano de las puertas abiertas.
// El acero cepillado refleja el plafón (reflejo analítico contra el plano del techo). Las puertas reflejan, borroso y
// barato, dos manchas: tú (clara) y, desde 49.0, otra más alta a tu lado (oscura). Nada de reflexión real ni caras.
import * as THREE from 'three';
import { MURO, PLAFON, VANO } from './medidas';

export const lin = (hex: string) => new THREE.Color(hex);
const f = (n: number) => n.toFixed(3);

/** 0 plafón de la cabina, 1 plafón del pasillo junto al elevador, 2 plafón del fondo del pasillo, 3 brillo de la LCD. */
export const N_LUCES = 4;

const VERT = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const COMUN = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
uniform vec4 uLP[${N_LUCES}];
uniform vec3 uLC[${N_LUCES}];
uniform float uAbre, uAmb, uEscala;
uniform vec3 uCam;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), k = fract(p);
  k = k * k * (3.0 - 2.0 * k);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), k.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), k.x), k.y);
}
float fbm(vec2 p) { return 0.55 * vnoise(p) + 0.3 * vnoise(p * 2.3 + 7.1) + 0.15 * vnoise(p * 5.1 + 3.7); }

// lado del muro del frente: < 0 cabina, > 0 pasillo (la normal decide en las caras del muro y de las puertas)
float lado(vec3 p, vec3 n) { return p.z + n.z * 0.06 - ${f(MURO / 2)}; }

// 1 si la luz de lp llega a p: del mismo lado, o cruzando por el vano abierto
float pasa(vec3 lp, vec3 p, vec3 n) {
  float a = lp.z - ${f(MURO / 2)};
  float b = lado(p, n);
  if ((a < 0.0) == (b < 0.0)) return 1.0;
  vec3 d = p - lp;
  float s = (${f(MURO / 2)} - lp.z) / d.z;
  vec2 q = lp.xy + d.xy * s;
  float cx = ${f((VANO.x0 + VANO.x1) / 2)};
  return smoothstep(-0.03, 0.03, uAbre - abs(q.x - cx)) * step(q.y, ${f(VANO.alto)});
}

vec3 luzEn(vec3 p, vec3 n) {
  vec3 dir = vec3(0.0), reb = vec3(0.0);
  for (int i = 0; i < ${N_LUCES}; i++) {
    vec3 c = uLC[i];
    if (c.r + c.g + c.b <= 0.0001) continue;
    vec3 lp = uLP[i].xyz;
    float k = pasa(lp, p, n);
    if (k <= 0.0) continue;
    vec3 d = lp - p;
    float d2 = dot(d, d);
    vec3 L = d * inversesqrt(d2);
    float abajo = uLP[i].w > 0.5 ? 0.3 + 0.7 * max(L.y, 0.0) : 1.0;
    dir += c * k * abajo * max(dot(n, L), 0.0) / (d2 + 0.25);
    reb += c * k / (d2 + 1.5);
  }
  return (dir + reb * 0.35) * uEscala + vec3(uAmb);
}

// reflejo del plafón de la cabina en un metal cepillado vertical (se estira en y)
vec3 plafon(vec3 p, vec3 r, float borroso) {
  if (r.y <= 0.02 || p.z > 0.0) return vec3(0.0);
  vec3 q = p + r * ((${f(PLAFON.y)} - p.y) / r.y);
  vec2 d = max(abs(q.xz - vec2(${f(PLAFON.x)}, ${f(PLAFON.z)})) - vec2(${f(PLAFON.w / 2)}, ${f(PLAFON.d / 2)}), 0.0);
  return uLC[0] * exp(-dot(d, d) / borroso);
}

float mancha(vec2 q, vec2 c, vec2 r) { return 1.0 - smoothstep(0.25, 1.5, length((q - c) / r)); }
`;

const FRAG = {
  // 0 liso, 1 acero cepillado, 2 alfombra, 3 vinil, 4 plafón de oficina (techo), 5 puertas de acero, 6 pintura
  BASE: /* glsl */ `
uniform vec3 uColor;
uniform int uPatron;
uniform float uTu, uMancha, uEmpana;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 a = uColor;
  vec3 L = luzEn(vW, n);
  vec3 col;
  if (uPatron == 1 || uPatron == 5) {
    vec3 V = normalize(uCam - vW);
    float u = abs(n.x) > 0.5 ? vW.z : vW.x;
    float raya = 0.86 + 0.22 * hash(vec2(floor(u * 520.0), 3.0)) + 0.06 * vnoise(vec2(u * 40.0, vW.y * 0.6));
    vec3 r = reflect(-V, n);
    float fr = 0.35 + 0.5 * pow(1.0 - max(dot(V, n), 0.0), 3.0);
    vec3 env = L * 0.28 + plafon(vW, r, 0.06) * 0.55;
    if (uPatron == 5 && n.z < -0.5 && uCam.z < 0.0) {
      // la cabina reflejada en las puertas: borroso, sin detalle
      vec3 rr = reflect(normalize(vW - uCam), n);
      float tq = (uCam.z + 0.08 - vW.z) / min(rr.z, -0.05);
      vec2 q = (vW + rr * tq).xy;
      q.x += (hash(vec2(floor(vW.x * 300.0), 7.0)) - 0.5) * 0.05;
      float luz = dot(uLC[0], vec3(0.33));
      vec3 fondo = vec3(0.16, 0.165, 0.17) * luz;
      // tú: cuerpo, hombros y cabeza (con la cámara enfrente); la otra: lo mismo, más alta y oscura
      float tu = max(mancha(q, vec2(uCam.x, 1.0), vec2(0.25, 0.66)), mancha(q, vec2(uCam.x, 1.6), vec2(0.13, 0.16)));
      float foco = exp(-dot(q - vec2(uCam.x, 1.46), q - vec2(uCam.x, 1.46)) / 0.0015);
      vec2 cm = vec2(uCam.x + 0.4, 0.0);
      float otra = max(mancha(q, vec2(cm.x, 1.2), vec2(0.24, 0.86)), mancha(q, vec2(cm.x, 2.0), vec2(0.14, 0.18)) * 0.9);
      otra = smoothstep(0.0, 1.0, otra) * (0.85 + 0.15 * fbm(q * 6.0));
      vec3 refl = fondo;
      refl = mix(refl, vec3(0.34, 0.33, 0.31) * luz, tu * uTu);
      refl += vec3(0.9, 0.85, 0.75) * foco * 0.22 * uTu;
      refl = mix(refl, vec3(0.02, 0.019, 0.02) * luz, otra * uMancha * 0.8);
      // vaho a la altura de tu hombro (en la superficie, no en el reflejo)
      vec2 hombro = vec2((uCam.x + cm.x) * 0.5, 1.5);
      float vaho = uEmpana * (1.0 - smoothstep(0.2, 1.1, length((vW.xy - hombro) / vec2(0.13, 0.09)))) * (0.75 + 0.25 * fbm(vW.xy * 40.0));
      refl = mix(refl, vec3(0.2, 0.2, 0.2) * luz, vaho * 0.7);
      refl += vec3(0.05) * vaho * luz;
      // la puerta es casi solo reflejo: poco difuso, para que las manchas se lean
      col = (a * L * 0.07 + refl * 1.6 + plafon(vW, r, 0.06) * 0.12) * (0.93 + 0.14 * (raya - 0.97));
      gl_FragColor = vec4(col, 1.0);
      return;
    }
    col = (a * L * 0.35 + env * fr) * raya;
  } else if (uPatron == 2) {
    float m = fbm(vW.xz * 6.0);
    vec2 g = abs(fract(vW.xz * 2.0) - 0.5);
    a *= (0.78 + 0.35 * m) * (1.0 - 0.12 * step(0.46, max(g.x, g.y)));
    a *= 0.9 + 0.2 * hash(floor(vW.xz * 90.0));
    col = a * L;
  } else if (uPatron == 3) {
    a *= 0.85 + 0.2 * fbm(vW.xz * 3.0);
    a *= 0.92 + 0.16 * step(0.93, hash(floor(vW.xz * 140.0)));
    vec3 V = normalize(uCam - vW);
    vec3 r = reflect(-V, n);
    col = a * L + plafon(vW, r, 0.4) * 0.05;
  } else if (uPatron == 4) {
    vec2 g = abs(fract(vW.xz / vec2(0.6, 0.6)) - 0.5);
    a *= (0.85 + 0.2 * fbm(vW.xz * 2.0)) * (1.0 - 0.35 * smoothstep(0.47, 0.49, max(g.x, g.y)));
    col = a * L;
  } else if (uPatron == 6) {
    float u = abs(n.x) > 0.5 ? vW.z : vW.x;
    a *= 0.88 + 0.16 * fbm(vec2(u, vW.y) * 2.0);
    a = mix(a, vec3(0.16, 0.15, 0.14), 1.0 - smoothstep(0.11, 0.115, vW.y)); // zoclo
    col = a * L;
  } else {
    col = a * L;
  }
  gl_FragColor = vec4(col, 1.0);
}`,
  // Impresos: luz plana
  IMPRESO: /* glsl */ `
uniform sampler2D map;
void main() {
  vec3 n = normalize(vN);
  vec4 a = texture2D(map, vUv);
  if (a.a < 0.02) discard;
  gl_FragColor = vec4(a.rgb * luzEn(vW, n), a.a);
}`,
  // Plafón: brilla con el color de su luz (uIdx < 0: siempre apagado)
  LAMPARA: /* glsl */ `
uniform float uIdx;
void main() {
  vec3 c = vec3(0.0);
  for (int i = 0; i < ${N_LUCES}; i++) if (float(i) == uIdx) c = uLC[i];
  vec3 apagado = vec3(0.16) * luzEn(vW, vec3(0.0, -1.0, 0.0));
  vec2 q = abs(vUv - 0.5) * 2.0;
  float borde = smoothstep(0.86, 0.95, max(q.x, q.y));
  vec3 luz = c * (1.4 + 0.3 * (1.0 - dot(q, q) * 0.5)) * (1.0 - 0.6 * borde);
  gl_FragColor = vec4(apagado + luz, 1.0);
}`,
  // LCD: textura × emisión, con un poco de líneas y vidrio
  EMISOR: /* glsl */ `
uniform sampler2D map;
uniform float uEmis;
void main() {
  vec3 c = texture2D(map, vUv).rgb * uEmis;
  c *= 0.92 + 0.08 * sin(vUv.y * 180.0 * 3.14159);
  vec2 q = vUv - 0.5;
  c *= 1.0 - 0.5 * dot(q, q);
  c += vec3(0.015, 0.012, 0.01) * luzEn(vW, normalize(vN));
  gl_FragColor = vec4(c, 1.0);
}`,
  // Botón iluminado (anillo)
  BRILLO: /* glsl */ `
uniform vec3 uColor;
uniform float uEmis;
void main() {
  float r = length(vUv - 0.5) * 2.0;
  float anillo = smoothstep(0.62, 0.75, r) * (1.0 - smoothstep(0.92, 1.0, r));
  if (r > 1.0) discard;
  gl_FragColor = vec4(vec3(0.25) * luzEn(vW, normalize(vN)) + uColor * uEmis * anillo, 1.0);
}`,
};

export type Comunes = Record<string, THREE.IUniform>;

export const crearComunes = (): Comunes => ({
  uLP: { value: Array.from({ length: N_LUCES }, () => new THREE.Vector4()) },
  uLC: { value: Array.from({ length: N_LUCES }, () => new THREE.Vector3()) },
  uAbre: { value: 0 },
  uAmb: { value: 0.004 },
  uEscala: { value: 5.0 },
  uCam: { value: new THREE.Vector3() },
});

export const material = (tipo: keyof typeof FRAG, comunes: Comunes, propios: Record<string, THREE.IUniform> = {}, extra: Partial<THREE.ShaderMaterialParameters> = {}) =>
  new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: COMUN + FRAG[tipo], uniforms: { ...comunes, ...propios }, ...extra });

/** Uniformes del reflejo (las puertas los comparten). */
export const reflejo = { uTu: { value: 1 }, uMancha: { value: 0 }, uEmpana: { value: 0 } };

export const base = (comunes: Comunes, hex: string, patron = 0) =>
  material('BASE', comunes, { uColor: { value: lin(hex) }, uPatron: { value: patron }, ...reflejo }, { side: THREE.DoubleSide });
