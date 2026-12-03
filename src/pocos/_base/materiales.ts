// Fábrica de materiales propios (ShaderMaterial): lámparas cercanas (Lambert / (d² + ε) + rebote, sin sombras) más lo que
// agregue el ambiente (ambientes/interior, agua, exterior). Cada video arma los suyos una vez con crearMateriales.
import * as THREE from 'three';
import { PATRONES } from './patrones';

export type Comunes = Record<string, THREE.IUniform>;
export const lin = (hex: string) => new THREE.Color(hex);

/** Lo que pone un ambiente en el shader. Las funciones son obligatorias (interior.ts trae las más simples). */
export type Ambiente = {
  /** Uniformes y funciones propias; va antes que todo (uCam y uT ya están declarados). */
  cabeza: string;
  /** Debe definir: vec3 atenua(float d), float rebote(), vec3 luzExtra(vec3 p, vec3 n), vec3 niebla(vec3 col, vec3 p). */
  funciones: string;
  comunes: () => Comunes;
  /** Fragmentos propios del ambiente. */
  tipos?: Record<string, string>;
};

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

const RUIDO = /* glsl */ `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

`;

/** Aditivo: halos, burbujas, vapor. */
export const ADITIVO: Partial<THREE.ShaderMaterialParameters> = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

const HALO = `
uniform vec3 uColor;
uniform float uEmis, uExt;
void main() {
  float r = length(vUv - 0.5) * 2.0;
  float k = pow(max(1.0 - r, 0.0), 3.0) + 0.9 * exp(-r * r * 60.0);
  gl_FragColor = vec4(uColor * uEmis * k * exp(-length(vW - uCam) * uExt), 1.0);
}`;

type Extra = Partial<THREE.ShaderMaterialParameters>;

export const crearMateriales = <P extends Record<string, string>, F extends Record<string, string>>(cfg: {
  nLuces: number;
  ambiente: Ambiente;
  /** Patrones propios del video (GLSL como en patrones.ts); se suman a los comunes. */
  patrones?: P;
  /** Fragmentos completos propios del video (`void main() {...}`); pueden usar luzEn, niebla, vnoise. */
  tipos?: F;
}) => {
  const COMUN = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
varying vec3 vColor;
uniform sampler2D uLamps;
uniform vec3 uCam;
uniform float uT;
${cfg.ambiente.cabeza}
${RUIDO}
${cfg.ambiente.funciones}
vec3 luzEn(vec3 p, vec3 n) {
  vec3 dir = vec3(0.0);
  vec3 reb = vec3(0.0);
  for (int i = 0; i < ${cfg.nLuces}; i++) {
    float u = (float(i) + 0.5) / ${cfg.nLuces}.0;
    vec4 c = texture2D(uLamps, vec2(u, 0.25));
    vec3 lp = texture2D(uLamps, vec2(u, 0.75)).xyz;
    vec3 d = lp - p;
    float d2 = max(dot(d, d), 1e-5);
    vec3 L = d * inversesqrt(d2);
    vec3 ext = atenua(sqrt(d2));
    dir += c.rgb * max(dot(n, L), 0.0) / (d2 + 0.25) * ext;
    reb += c.rgb / (d2 + 2.0) * ext;
  }
  return dir + reb * rebote() + luzExtra(p, n);
}
`;
  const patrones: Record<string, string> = { ...PATRONES, ...cfg.patrones };
  const nombres = Object.keys(patrones);
  const BASE = /* glsl */ `
uniform vec3 uColor;
uniform int uPatron;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 a = uColor;
${nombres.map((k, i) => `  ${i ? 'else ' : ''}if (uPatron == ${i + 1}) {${patrones[k]}\n  }`).join('\n')}
  gl_FragColor = vec4(niebla(a * luzEn(vW, n), vW), 1.0);
}`;
  const EMISOR = /* glsl */ `
uniform vec3 uColor;
uniform float uEmis;
void main() { gl_FragColor = vec4(niebla(uColor * uEmis, vW), 1.0); }`;
  const TIPOS: Record<string, string> = { BASE, EMISOR, HALO, ...cfg.ambiente.tipos, ...cfg.tipos };

  const material = (tipo: string, c: Comunes, propios: Record<string, THREE.IUniform> = {}, extra: Extra = {}) => {
    if (!TIPOS[tipo]) throw new Error(`No hay material ${tipo}`);
    return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: COMUN + TIPOS[tipo], uniforms: { ...c, ...propios }, ...extra });
  };
  return {
    crearComunes: (lamps: THREE.DataTexture): Comunes => ({ uLamps: { value: lamps }, uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, ...cfg.ambiente.comunes() }),
    /** `tipo`: BASE, EMISOR, HALO, los del ambiente o los del video. */
    material,
    base: (c: Comunes, hex: string, patron?: keyof typeof PATRONES | (keyof P & string), extra: Extra = {}) =>
      material('BASE', c, { uColor: { value: lin(hex) }, uPatron: { value: patron ? nombres.indexOf(patron) + 1 : 0 } }, extra),
    emisor: (c: Comunes, hex: string, emis: number) => material('EMISOR', c, { uColor: { value: lin(hex) }, uEmis: { value: emis } }),
    /** Halo aditivo en un plano que mira a la cámara; `ext`: cuánto se apaga por metro. */
    halo: (c: Comunes, hex: string, emis: number, ext: number) =>
      material('HALO', c, { uColor: { value: lin(hex) }, uEmis: { value: emis }, uExt: { value: ext } }, { ...ADITIVO, side: THREE.DoubleSide }),
  };
};
export type Materiales = {
  material: (tipo: string, c: Comunes, propios?: Record<string, THREE.IUniform>, extra?: Extra) => THREE.ShaderMaterial;
  base: (c: Comunes, hex: string, patron?: keyof typeof PATRONES, extra?: Extra) => THREE.ShaderMaterial;
  emisor: (c: Comunes, hex: string, emis: number) => THREE.ShaderMaterial;
  halo: (c: Comunes, hex: string, emis: number, ext: number) => THREE.ShaderMaterial;
};
