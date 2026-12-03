// Agua oscura con lámpara de casco: cono con absorción (los rojos se pierden), haz visible y resplandor de un foco lejano.
// uAgua 0 = interior seco (lámparas), 1 = en el agua: un mismo video puede usar los dos.
import * as THREE from 'three';
import type { Ambiente, Comunes } from '../materiales';

const CASCO = /* glsl */ `
uniform float uAgua, uLampI;
uniform vec3 uLampP, uLampD;
const vec3 ABS = vec3(0.25, 0.11, 0.082);
vec3 casco(vec3 p) {
  vec3 d = p - uLampP;
  float l = length(d);
  float c = dot(d / max(l, 1e-3), uLampD);
  float cono = smoothstep(0.83, 0.968, c) + 0.05 * smoothstep(0.2, 0.9, c);
  return vec3(1.0, 0.97, 0.9) * uLampI * cono / (0.8 + 0.36 * l * l) * exp(-ABS * l);
}
`;

/** Para shaders de partículas con vértice propio (incluye uCam y uT). */
export const GLSL_AGUA = 'uniform float uT;\nuniform vec3 uCam;\n' + CASCO;

const FUNCIONES = /* glsl */ `
vec3 atenua(float d) { return mix(vec3(1.0), exp(-ABS * d * 0.3), uAgua); }
float rebote() { return mix(0.42, 0.15, uAgua); }
vec3 luzExtra(vec3 p, vec3 n) {
  if (uAgua < 0.5) return vec3(0.0);
  vec3 L = normalize(uLampP - p);
  float nl = max(dot(n, L), 0.0);
  return casco(p) * (nl * 0.9 + 0.1) * 3.2 + vec3(0.0012, 0.004, 0.006) * (0.5 + 0.5 * n.y);
}

// resplandor lejano de un foco grande (una campana, un barco)
vec3 resplandor(vec3 rd) {
  vec3 b = uFoco - uCam;
  float l = length(b);
  float c = max(dot(rd, b / l), 0.0);
  return uFocoI * (vec3(0.06, 0.062, 0.04) * pow(c, 14.0) + vec3(0.005, 0.011, 0.012) * pow(c, 2.5)) * exp(-l * 0.1) + vec3(0.0006, 0.0022, 0.0034);
}

vec3 agua(vec3 col, vec3 p) {
  vec3 dv = p - uCam;
  float d = length(dv);
  vec3 rd = dv / max(d, 1e-3);
  vec3 c = col * exp(-ABS * d * 0.8);
  float L = min(d, 9.0);
  vec3 sc = vec3(0.0);
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  for (int i = 0; i < 12; i++) {
    float k = (float(i) + j) / 12.0;
    float s = L * k * k;
    float ds = L * 2.0 * k / 12.0;
    vec3 x = uCam + rd * s;
    float tur = 0.3 + 2.1 * vnoise(x.xz * 1.3 + vec2(uT * 0.05, x.y * 0.9)) * vnoise(x.xy * 2.1 - vec2(uT * 0.04, 0.0));
    sc += casco(x) * exp(-ABS * s) * tur * ds;
  }
  c += sc * vec3(0.017, 0.030, 0.037);
  c += resplandor(rd) * (1.0 - exp(-d * 0.16));
  return c;
}

vec3 niebla(vec3 col, vec3 p) {
  if (uAgua > 0.5) return agua(col, p);
  return col * exp(-length(p - uCam) * 0.02);
}

// burbujas en celdas que suben (aro claro)
float burb(vec2 q, float s) {
  vec2 id = floor(q), f = fract(q);
  float r = 0.08 + 0.22 * hash(id + s);
  vec2 ce = vec2(0.5) + (vec2(hash(id + s + 1.7), hash(id + s + 3.1)) - 0.5) * (0.9 - 2.0 * r);
  float d = length(f - ce) / r;
  return (1.0 - smoothstep(0.8, 1.0, d)) * (0.2 + 0.8 * smoothstep(0.3, 0.9, d)) * step(0.45, hash(id + s + 7.0));
}
`;

const TIPOS = {
  /** El negro del mar (esfera grande por dentro): solo el haz y el resplandor. */
  FONDO: /* glsl */ `
void main() { gl_FragColor = vec4(agua(vec3(0.0), vW), 1.0); }`,
  BURBUJA: /* glsl */ `
void main() {
  vec3 v = normalize(uCam - vW);
  float f = 1.0 - abs(dot(normalize(vN), v));
  float esp = pow(max(dot(normalize(vN), normalize(uLampP - vW + vec3(0.0, 0.4, 0.0))), 0.0), 18.0);
  vec3 l = casco(vW) * 2.4 + texture2D(uLamps, vec2(0.0625, 0.25)).rgb * 0.02;
  float cerca = smoothstep(0.18, 0.4, length(uCam - vW));
  gl_FragColor = vec4(l * vec3(0.8, 1.0, 1.0) * (0.06 + 0.75 * pow(f, 2.2) + 1.2 * esp) * exp(-ABS * length(vW - uCam)) * cerca, 1.0);
}`,
  /** Nube suave (vapor, polvo): necesita uColor y color por instancia. */
  VAPOR: /* glsl */ `
uniform vec3 uColor;
void main() {
  float f = abs(dot(normalize(vN), normalize(uCam - vW)));
  gl_FragColor = vec4(uColor * (casco(vW) + 0.004) * pow(f, 2.0) * vColor, 1.0);
}`,
};

export const ambienteAgua = (o: { foco?: [number, number, number] } = {}): Ambiente => ({
  cabeza: CASCO + '\nuniform vec3 uFoco;\nuniform float uFocoI;',
  funciones: FUNCIONES,
  comunes: () => ({
    uAgua: { value: 0 },
    uLampI: { value: 0 },
    uLampP: { value: new THREE.Vector3() },
    uLampD: { value: new THREE.Vector3(0, 0, -1) },
    uFoco: { value: new THREE.Vector3(...(o.foco ?? [0, 30, 0])) },
    uFocoI: { value: o.foco ? 1 : 0 },
  }),
  tipos: TIPOS,
});

/** Cada cuadro: en el agua o no, e intensidad de la lámpara (arriba a la derecha del casco). */
export const ponerAgua = (c: Comunes, cam: THREE.PerspectiveCamera, enAgua: boolean, lampara: number) => {
  c.uAgua.value = enAgua ? 1 : 0;
  c.uLampI.value = lampara;
  (c.uLampP.value as THREE.Vector3).set(0.25, 0.27, 0.05).applyQuaternion(cam.quaternion).add(cam.position);
  (c.uLampD.value as THREE.Vector3).set(-0.07, -0.08, -1).normalize().applyQuaternion(cam.quaternion);
};
