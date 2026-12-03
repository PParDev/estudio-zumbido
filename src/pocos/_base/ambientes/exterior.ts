// Aire libre: sol direccional (sin sombras), cielo hemisférico y bruma que se aclara hacia el sol.
// uExt 0 = interior (lámparas), 1 = afuera: un mismo video puede usar los dos.
import * as THREE from 'three';
import type { Ambiente } from '../materiales';

type C = [number, number, number];
export type OpcionesExterior = {
  /** Dirección hacia el sol (se normaliza). */
  sol: C;
  solColor?: C;
  cielo?: C;
  suelo?: C;
  bruma?: C;
  /** Densidad de la bruma por metro, adentro y afuera. */
  densInt?: number;
  densExt?: number;
  /** Colores del domo del cielo. */
  cenit?: C;
  horizonte?: C;
  rebote?: number;
};

const f3 = (v: number[]) => `vec3(${v.map((x) => x.toFixed(4)).join(', ')})`;

export const ambienteExterior = (o: OpcionesExterior): Ambiente => ({
  cabeza: 'uniform float uExt, uDensInt, uDensExt;\nuniform vec3 uSol, uSolCol, uCielo, uSuelo, uHaze;',
  funciones: /* glsl */ `
vec3 atenua(float d) { return vec3(1.0); }
float rebote() { return ${(o.rebote ?? 0.3).toFixed(4)}; }
vec3 luzExtra(vec3 p, vec3 n) {
  float sol = max(dot(n, uSol), 0.0);
  vec3 hemi = mix(uSuelo, uCielo, n.y * 0.5 + 0.5);
  return uExt * (uSolCol * sol + hemi);
}
vec3 bruma(vec3 dir) {
  float s = max(dot(dir, uSol), 0.0);
  return uHaze * (1.0 + 0.9 * pow(s, 5.0));
}

vec3 niebla(vec3 col, vec3 p) {
  vec3 dv = p - uCam;
  float d = length(dv);
  vec3 adentro = col * exp(-d * uDensInt);
  vec3 afuera = mix(col, bruma(dv / max(d, 1e-3)), 1.0 - exp(-d * uDensExt));
  return mix(adentro, afuera, uExt);
}
`,
  comunes: () => ({
    uExt: { value: 0 },
    uDensInt: { value: o.densInt ?? 0.012 },
    uDensExt: { value: o.densExt ?? 1 / 2600 },
    uSol: { value: new THREE.Vector3(...o.sol).normalize() },
    uSolCol: { value: new THREE.Vector3(...(o.solColor ?? [2.7, 2.05, 1.4])) },
    uCielo: { value: new THREE.Vector3(...(o.cielo ?? [0.36, 0.46, 0.66])) },
    uSuelo: { value: new THREE.Vector3(...(o.suelo ?? [0.22, 0.19, 0.14])) },
    uHaze: { value: new THREE.Vector3(...(o.bruma ?? [0.78, 0.66, 0.55])) },
  }),
  tipos: {
    /** Domo del cielo con sol y nubes bajas (esfera grande por dentro, sin profundidad, renderOrder −10, sigue a la cámara). */
    CIELO: /* glsl */ `
void main() {
  vec3 d = normalize(vW - uCam);
  float h = d.y;
  float s = max(dot(d, uSol), 0.0);
  vec3 zen = ${f3(o.cenit ?? [0.09, 0.2, 0.52])};
  vec3 hor = ${f3(o.horizonte ?? [0.86, 0.6, 0.38])};
  vec3 c = mix(hor, zen, pow(clamp(h, 0.0, 1.0), 0.42));
  c += vec3(1.0, 0.6, 0.3) * pow(s, 8.0) * 0.9 + vec3(1.0, 0.78, 0.5) * pow(s, 90.0) * 3.0;
  c += vec3(40.0, 34.0, 26.0) * smoothstep(0.99955, 0.99975, s);
  vec2 az = d.xz / max(length(d.xz), 1e-3);
  float banda = smoothstep(0.008, 0.03, h) * (1.0 - smoothstep(0.05, 0.12, h));
  float nube = smoothstep(0.58, 0.78, vnoise(az * 7.0 + vec2(h * 25.0, 0.0)) * 0.65 + vnoise(az * 23.0 + vec2(0.0, h * 80.0)) * 0.35);
  vec3 nc = mix(vec3(0.85, 0.68, 0.55), vec3(1.6, 1.05, 0.6), pow(s, 5.0));
  c = mix(c, nc, banda * nube * 0.85);
  c = mix(c, bruma(d), smoothstep(0.004, -0.01, h));
  gl_FragColor = vec4(c, 1.0);
}`,
  },
});
