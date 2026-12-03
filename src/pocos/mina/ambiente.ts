// Ambiente de "mina": interior con lámpara de casco en el aire (sin agua), vaho que se ve en el haz y un borrón vertical
// para lo que pasa rápido (pared del tiro). Tipos propios: VAPOR (lo usa `nube` de la base), ROCA (mojada, con brillo).
// Candidato para el catálogo: ambiente "casco seco" (cono + vaho).
import * as THREE from 'three';
import type { Ambiente, Comunes } from '../_base/materiales';

const CASCO = /* glsl */ `
uniform float uLampI, uVaho, uBorron;
uniform vec3 uLampP, uLampD;
vec3 casco(vec3 p) {
  vec3 d = p - uLampP;
  float l = length(d);
  float c = dot(d / max(l, 1e-3), uLampD);
  float cono = smoothstep(0.82, 0.965, c) + 0.06 * smoothstep(0.2, 0.9, c);
  return vec3(1.0, 0.95, 0.86) * uLampI * cono / (0.45 + 0.42 * l * l);
}
`;

const FUNCIONES = /* glsl */ `
// ruido sin seno (el vnoise común da cuadros con coordenadas o frecuencias grandes)
float h2(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vn2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);
}
vec3 atenua(float d) { return vec3(1.0); }
float rebote() { return 0.34; }
vec3 luzExtra(vec3 p, vec3 n) {
  vec3 L = normalize(uLampP - p);
  return casco(p) * (max(dot(n, L), 0.0) * 0.9 + 0.1) * 2.6;
}
vec3 niebla(vec3 col, vec3 p) {
  vec3 dv = p - uCam;
  float d = length(dv);
  vec3 c = col * exp(-d * 0.03);
  if (uVaho > 0.001) {
    vec3 rd = dv / max(d, 1e-3);
    float L = min(d, 5.0);
    float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    vec3 sc = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      float k = (float(i) + j) / 8.0;
      float s = 0.15 + L * k * k;
      float ds = L * 2.0 * k / 8.0;
      vec3 x = uCam + rd * s;
      x.y = mod(x.y, 40.0);
      float tur = 0.2 + 1.9 * vn2(x.xz * 1.9 + vec2(uT * 0.13, x.y * 1.4 - uT * 0.2)) * vn2(x.xy * 2.6 - vec2(uT * 0.08, -uT * 0.15));
      sc += casco(x) * tur * ds;
    }
    c += sc * uVaho * vec3(0.02, 0.02, 0.019);
  }
  return c;
}
`;

const tipos = (n: number, y0: number) => ({
  /** Nube suave (neblina del enfriador, vaho): uColor y color por instancia; la alumbra el casco y algo de lámparas. */
  VAPOR: /* glsl */ `
uniform vec3 uColor;
void main() {
  float f = abs(dot(normalize(vN), normalize(uCam - vW)));
  vec3 l = casco(vW) * 0.45 + luzEn(vW, vec3(0.0, 1.0, 0.0)) * 0.06 + 0.004;
  gl_FragColor = vec4(uColor * l * pow(f, 2.0) * vColor, 1.0);
}`,
  /** Roca mojada: oscura con vetas claras, agua que escurre y brillo del casco y de las lámparas. */
  ROCA: /* glsl */ `
uniform vec3 uColor;
uniform float uMoja, uVetas;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  // coordenadas cerca del frente: con números grandes el ruido se hace cuadros (precisión de sin)
  float yl = vW.y - (${y0.toFixed(3)});
  float zl = vW.z - 24.0;
  vec2 q = vec2(vW.x + zl * 0.83, yl + zl * 0.41 - vW.x * 0.27);
  float g = vn2(q * 1.7) * 0.6 + vn2(q * 5.3) * 0.3 + vn2(q * 17.0) * 0.1;
  vec3 a = uColor * (0.3 + 1.2 * g * g);
  float veta = 1.0 - smoothstep(0.0, 0.035, abs(vn2(q * vec2(0.9, 1.6) + 4.0) - 0.5));
  a = mix(a, vec3(0.62, 0.6, 0.55), veta * uVetas);
  // agua que escurre: hilos que bajan despacio
  float hilo = smoothstep(0.35, 0.9, vn2(vec2(q.x * 7.0, q.y * 0.8 + uT * 0.25)) * vn2(vec2(q.x * 13.0, q.y * 1.5 + uT * 0.4)) * 2.0);
  vec3 pn = vec3(vn2(q * 14.0) - 0.5, vn2(q * 14.0 + 3.1) - 0.5, vn2(q * 14.0 + 7.3) - 0.5);
  n = normalize(n + pn * 0.6);
  vec3 V = normalize(uCam - vW);
  vec3 col = a * luzEn(vW, n);
  vec3 L = normalize(uLampP - vW);
  float esp = pow(max(dot(n, normalize(L + V)), 0.0), 160.0);
  vec3 brillo = casco(vW) * esp * (0.6 + 2.2 * hilo) * uMoja;
  for (int i = 0; i < ${n}; i++) {
    float u = (float(i) + 0.5) / ${n}.0;
    vec3 lc = texture2D(uLamps, vec2(u, 0.25)).rgb;
    vec3 d = texture2D(uLamps, vec2(u, 0.75)).xyz - vW;
    float d2 = max(dot(d, d), 1e-4);
    brillo += lc * pow(max(dot(n, normalize(d * inversesqrt(d2) + V)), 0.0), 50.0) / (d2 + 0.25) * uMoja * 0.6;
  }
  gl_FragColor = vec4(niebla(col + brillo, vW), 1.0);
}`,
});

export const ambienteMina = (nLuces: number, y0: number): Ambiente => ({
  cabeza: CASCO,
  funciones: FUNCIONES,
  comunes: () => ({
    uLampI: { value: 0 },
    uVaho: { value: 0 },
    uBorron: { value: 0 },
    uLampP: { value: new THREE.Vector3() },
    uLampD: { value: new THREE.Vector3(0, 0, -1) },
  }),
  tipos: tipos(nLuces, y0),
});

/** Cada cuadro: lámpara del casco (arriba a la derecha), vaho y borrón vertical (metros que se corre la pared). */
export const ponerCasco = (c: Comunes, cam: THREE.PerspectiveCamera, lampara: number, vaho: number, borron: number) => {
  c.uLampI.value = lampara;
  c.uVaho.value = vaho;
  c.uBorron.value = borron;
  (c.uLampP.value as THREE.Vector3).set(0.12, 0.2, 0.02).applyQuaternion(cam.quaternion).add(cam.position);
  (c.uLampD.value as THREE.Vector3).set(-0.04, -0.07, -1).normalize().applyQuaternion(cam.quaternion);
};
