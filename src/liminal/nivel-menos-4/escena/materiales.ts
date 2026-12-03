// Materiales de luz plana del nivel (copia del sistema de "Cliente detrás"): suma de lámparas + rebote + niebla, y
// encima tres luces propias: el letrero verde, la luz de adentro del coche y los faros. El piso pulido y la lámina del
// coche reflejan los tubos (reflejo analítico contra el plano del techo, sin mapas).
import * as THREE from 'three';
import { N_LAMPARAS, normalizacion } from './luz';
import { CARRO, COL_X, LAMP_Y, LETRERO } from './medidas';

export const lin = (hex: string) => new THREE.Color(hex);
const f = (n: number) => n.toFixed(3);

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
uniform sampler2D uLamps;
uniform float uLampScale, uFogNorm, uFogDens, uVerde, uCab, uFaros, uAmb;
uniform vec3 uCam, uFog;
float gLocal;
const vec3 VERDE = vec3(0.03, 1.0, 0.30);
const vec3 CALIDA = vec3(1.0, 0.66, 0.20);

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), k = fract(p);
  k = k * k * (3.0 - 2.0 * k);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), k.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), k.x), k.y);
}
float fbm(vec2 p) { return 0.55 * vnoise(p) + 0.3 * vnoise(p * 2.3 + 7.1) + 0.15 * vnoise(p * 5.1 + 3.7); }

// interior = 1: adentro del coche (la luz de cabina le da completa)
vec3 luzEn(vec3 p, vec3 n, float interior) {
  vec3 dir = vec3(0.0), reb = vec3(0.0);
  gLocal = 0.0;
  vec3 pb = vec3(p.x, min(p.y, 1.3), p.z); // el rebote también alcanza el techo
  for (int i = 0; i < ${N_LAMPARAS}; i++) {
    float u = (float(i) + 0.5) / ${f(N_LAMPARAS)};
    vec4 c = texture2D(uLamps, vec2(u, 0.25));
    if (c.a <= 0.001) continue;
    vec3 lp = texture2D(uLamps, vec2(u, 0.75)).xyz;
    vec3 d = lp - p;
    float d2 = dot(d, d);
    vec3 L = d * inversesqrt(d2);
    dir += c.rgb * max(L.y, 0.0) * max(dot(n, L), 0.0) / (d2 + 0.3);
    vec3 e = lp - pb;
    float e2 = dot(e, e);
    float ce = e.y * inversesqrt(e2);
    reb += c.rgb * ce / (e2 + 1.5);
    gLocal += c.a * ce / (e2 + 1.0);
  }
  float techo = n.y < -0.5 ? 1.5 : 1.0;
  vec3 L = (dir * (1.0 - 0.55 * interior) + reb * 0.3 * techo) * uLampScale + vec3(uAmb);
  if (uVerde > 0.0) {
    vec3 d = vec3(${f(LETRERO.x)}, ${f(LETRERO.y)}, ${f(LETRERO.z + 0.15)}) - p;
    float d2 = dot(d, d);
    L += VERDE * uVerde * 0.35 * max(dot(n, d * inversesqrt(d2)), 0.0) / (d2 + 0.4);
  }
  if (uCab > 0.0) {
    vec3 d = vec3(${f(CARRO.x)}, 1.27, ${f(CARRO.z - 0.25)}) - p;
    float d2 = dot(d, d);
    float dif = max(dot(n, d * inversesqrt(d2)), 0.0);
    // hacia afuera solo sale por las ventanas
    float h = max(length(d.xz), 0.4);
    float sale = 1.0 - smoothstep(0.24, 0.42, (1.27 - p.y) * 0.85 / h);
    float k = mix(0.55 * sale, 1.0, interior);
    L += CALIDA * uCab * k * (dif + 0.12 * interior) * 0.55 / (d2 + 0.25);
  }
  if (uFaros > 0.0) {
    for (int s = 0; s < 2; s++) {
      vec3 v = p - vec3(${f(CARRO.x)} + (s == 0 ? -0.6 : 0.6), 0.62, ${f(CARRO.z + 2.3)});
      float d2 = dot(v, v);
      vec3 r = v * inversesqrt(d2);
      float cono = pow(max(dot(r, normalize(vec3(0.06, -0.04, 1.0))), 0.0), 18.0);
      L += vec3(1.0, 0.96, 0.86) * uFaros * cono * max(dot(n, -r), 0.0) * 60.0 / (d2 + 2.0);
    }
  }
  return L;
}

// reflejo de los tubos (1.2 m a lo largo de z) en una superficie pulida
vec3 tubos(vec3 p, vec3 n, float borroso) {
  vec3 r = reflect(normalize(p - uCam), n);
  vec3 s = vec3(0.0);
  if (r.y > 0.02) {
    vec3 q = p + r * ((${f(LAMP_Y)} - p.y) / r.y);
    for (int i = 0; i < ${N_LAMPARAS}; i++) {
      float u = (float(i) + 0.5) / ${f(N_LAMPARAS)};
      vec4 c = texture2D(uLamps, vec2(u, 0.25));
      if (c.a <= 0.001) continue;
      vec3 lp = texture2D(uLamps, vec2(u, 0.75)).xyz;
      vec2 d = max(abs(q.xz - lp.xz) - vec2(0.12, 0.6), 0.0);
      s += c.rgb * exp(-dot(d, d) / borroso);
    }
  }
  return s;
}

vec3 niebla(vec3 col, vec3 p) {
  float dist = length(p - uCam);
  float k = 1.0 - exp(-dist * uFogDens);
  vec3 fc = uFog * clamp(gLocal * uFogNorm, 0.0, 1.6);
  fc *= mix(1.0, 0.5, smoothstep(14.0, 32.0, dist));
  return mix(col, fc, k);
}
`;

const FRAG = {
  // 0 liso, 1 piso, 2 techo, 3 muro, 4 columna, 5 lámina del coche
  BASE: /* glsl */ `
uniform vec3 uColor;
uniform int uPatron;
uniform float uInterior, uPolvo;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 a = uColor;
  vec3 extra = vec3(0.0);
  float o = 1.0;
  if (uPatron == 1) {
    float m = fbm(vW.xz * 0.7);
    a *= 0.72 + 0.45 * m;
    a *= 1.0 - 0.4 * smoothstep(0.62, 0.8, fbm(vW.xz * 1.6 + 20.0)); // aceite viejo
    vec2 j = abs(fract(vec2(vW.x / 4.0, (vW.z + 1.5) / 5.0)) - 0.5);
    a *= 1.0 - 0.3 * step(0.4985, max(j.x, j.y));
    // cajones: a los lados del carril y contra el muro del fondo
    float lz = abs(fract((vW.z + 1.5) / 2.5) - 0.5) * 2.5;
    float raya = step(3.4, abs(vW.x)) * step(1.2, lz) * step(-28.8, vW.z);
    float lx = abs(fract((vW.x + 0.3) / 2.6 + 0.5) - 0.5) * 2.6;
    raya = max(raya, step(vW.z, -28.9) * step(vW.x, 0.0) * step(lx, 0.05));
    raya *= smoothstep(0.2, 0.5, fbm(vW.xz * 5.0)) * 0.75;
    a = mix(a, vec3(0.55, 0.54, 0.5), raya);
    // junta con muros y columnas
    float dm = min(8.0 - abs(vW.x), min(-vW.z, vW.z + 34.0));
    vec2 dc = vec2(abs(abs(vW.x) - ${f(COL_X)}), abs(mod(-vW.z - 1.5, 5.0) - 2.5)) - 0.25;
    o *= 1.0 - 0.4 * (1.0 - smoothstep(0.0, 0.5, max(dm, 0.0)));
    o *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.4, length(max(dc, 0.0))));
    vec3 V = normalize(uCam - vW);
    float fr = 0.03 + 0.5 * pow(1.0 - max(dot(V, n), 0.0), 4.0);
    vec3 nn = normalize(n + vec3(fbm(vW.xz * 3.0) - 0.5, 0.0, fbm(vW.xz * 3.0 + 9.0) - 0.5) * 0.02);
    extra += tubos(vW, nn, 0.22) * fr * (0.6 + 0.5 * m);
    // reflejo del letrero, de los faros y de la cabina
    vec3 r = reflect(-V, nn);
    if (r.z < -0.01) {
      if (vW.z > ${f(LETRERO.z)}) {
        vec3 q = vW + r * ((${f(LETRERO.z)} - vW.z) / r.z);
        vec2 d = max(abs(q.xy - vec2(${f(LETRERO.x)}, ${f(LETRERO.y)})) - vec2(0.55, 0.15), 0.0);
        extra += VERDE * uVerde * fr * 1.1 * exp(-dot(d, d) * 5.0);
      }
      if (vW.z > ${f(CARRO.z + 2.3)}) {
        vec3 qf = vW + r * ((${f(CARRO.z + 2.25)} - vW.z) / r.z);
        vec2 df = vec2(abs(qf.x - (${f(CARRO.x)})) - 0.6, (qf.y - 0.62) * 0.5);
        extra += vec3(1.0, 0.95, 0.85) * uFaros * fr * 5.0 * exp(-dot(df, df) * 14.0);
        vec3 qc = vW + r * ((${f(CARRO.z + 0.8)} - vW.z) / r.z);
        vec2 dk = max(abs(qc.xy - vec2(${f(CARRO.x)}, 1.13)) - vec2(0.6, 0.15), 0.0);
        extra += CALIDA * uCab * fr * 0.28 * exp(-dot(dk, dk) * 5.0);
      }
    }
  } else if (uPatron == 2) {
    vec2 q = vW.xz / vec2(2.4, 1.2);
    vec2 g = abs(fract(q) - 0.5);
    a *= (0.82 + 0.3 * fbm(vW.xz * 1.2)) * (1.0 - 0.25 * smoothstep(0.485, 0.495, max(g.x, g.y)));
  } else if (uPatron == 3) {
    float u = abs(n.x) > 0.5 ? vW.z : vW.x;
    a *= 0.8 + 0.3 * fbm(vec2(u, vW.y) * 1.3);
    a *= 1.0 - 0.35 * smoothstep(0.5, 0.75, fbm(vec2(u * 2.2, vW.y * 0.35))) * smoothstep(0.4, 2.4, vW.y); // escurridos
    a = mix(a, vec3(0.06, 0.062, 0.066), (1.0 - smoothstep(0.88, 0.9, vW.y)) * 0.75);
    o *= 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.3, vW.y)) - 0.2 * smoothstep(2.0, 2.4, vW.y);
  } else if (uPatron == 4) {
    float u = abs(n.x) > 0.5 ? vW.z : vW.x;
    a *= 0.78 + 0.34 * fbm(vec2(u * 3.0, vW.y * 2.0) + vW.xz);
    a = mix(a, vec3(0.045, 0.046, 0.05), smoothstep(1.06, 1.07, vW.y) * (1.0 - smoothstep(1.76, 1.77, vW.y)) * 0.92);
    o *= 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.3, vW.y)) - 0.2 * smoothstep(2.0, 2.4, vW.y);
  } else if (uPatron == 5) {
    vec2 q = abs(n.x) > 0.5 ? vW.zy : abs(n.z) > 0.6 ? vW.xy : vW.xz;
    float arriba = clamp(0.45 + 0.6 * n.y, 0.25, 1.0);
    float capa = clamp(uPolvo * (arriba * 1.05 + 0.4 * (fbm(q * 3.0) - 0.4)), 0.0, 0.96);
    float escurre = smoothstep(0.55, 0.75, fbm(vec2(q.x * 9.0, q.y * 0.8)));
    capa *= 1.0 - 0.45 * escurre * (1.0 - smoothstep(0.3, 0.7, n.y));
    a = mix(a, vec3(0.23, 0.21, 0.175) * (0.8 + 0.4 * fbm(q * 14.0)), capa);
    vec3 V = normalize(uCam - vW);
    float fr = 0.06 + 0.6 * pow(1.0 - max(dot(V, n), 0.0), 4.0);
    extra += tubos(vW, n, 0.5) * fr * 0.9 * (1.0 - capa);
    o *= 0.55 + 0.45 * smoothstep(0.1, 0.6, vW.y);
  }
  vec3 L = luzEn(vW, n, uInterior);
  gl_FragColor = vec4(niebla(a * L * o + extra, vW), 1.0);
}`,
  // Impresos con alfa: luz plana
  IMPRESO: /* glsl */ `
uniform sampler2D map;
uniform float uPolvo;
void main() {
  vec3 n = normalize(vN);
  vec4 a = texture2D(map, vUv);
  a.rgb = mix(a.rgb, vec3(0.2, 0.185, 0.155), uPolvo * (0.2 + 0.5 * smoothstep(0.35, 0.7, fbm(vUv * vec2(9.0, 5.0)))));
  if (a.a < 0.02) discard;
  gl_FragColor = vec4(niebla(a.rgb * luzEn(vW, n, 0.0), vW), a.a);
}`,
  LAMPARA: /* glsl */ `
uniform float uIdx;
void main() {
  vec4 c = texture2D(uLamps, vec2((uIdx + 0.5) / ${f(N_LAMPARAS)}, 0.25));
  vec3 apagado = vec3(0.16) * (luzEn(vW, vec3(0.0, -1.0, 0.0), 0.0) + 0.02);
  // dos tubos a lo largo
  float tubo = smoothstep(0.16, 0.05, abs(abs(vUv.x - 0.5) - 0.22));
  gl_FragColor = vec4(apagado + c.rgb * (0.45 + 1.0 * tubo) * (c.a > 0.0 ? 0.6 + 0.4 * c.a : 0.0), 1.0);
}`,
  // Emisor con textura: letrero y pantalla
  EMISOR: /* glsl */ `
uniform sampler2D map;
uniform float uEmis, uLineas, uSemilla;
void main() {
  vec3 c = texture2D(map, vUv).rgb * uEmis;
  if (uLineas > 0.5) {
    c *= 0.9 + 0.1 * sin(vUv.y * 240.0 * 3.14159);
    c *= 0.97 + 0.06 * hash(vec2(uSemilla, 3.0));
    vec2 q = vUv - 0.5;
    c *= 1.0 - 0.6 * dot(q, q);
  }
  gl_FragColor = vec4(c, 1.0);
}`,
  // Color que brilla: foco del techo del coche, faros, resplandor de la cabina (uForma = 1)
  BRILLO: /* glsl */ `
uniform vec3 uColor;
uniform float uEmis, uForma;
void main() {
  vec3 n = normalize(vN);
  if (uForma > 0.5) {
    float k = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x) * (0.55 + 0.45 * vUv.y);
    gl_FragColor = vec4(uColor * uEmis * k, clamp(uEmis * k, 0.0, 1.0));
  } else {
    gl_FragColor = vec4(vec3(0.2) * luzEn(vW, n, 0.0) + uColor * uEmis, 1.0);
  }
}`,
  VIDRIO: /* glsl */ `
uniform float uAlpha, uPolvo;
void main() {
  vec3 n = normalize(vN);
  vec3 V = normalize(uCam - vW);
  if (dot(n, V) < 0.0) n = -n;
  vec3 L = luzEn(vW, n, 0.0);
  float fr = 0.05 + 0.6 * pow(1.0 - max(dot(V, n), 0.0), 4.0);
  vec3 col = vec3(0.012, 0.014, 0.015) * L + tubos(vW, n, 0.35) * fr;
  vec2 q = abs(n.x) > 0.5 ? vW.zy : vW.xy;
  float p = uPolvo * (0.5 + 0.5 * fbm(q * 4.0));
  col = mix(col, vec3(0.2, 0.185, 0.155) * L, p * 0.85);
  gl_FragColor = vec4(niebla(col, vW), clamp(uAlpha + p * 0.5 * smoothstep(0.1, 0.5, uAlpha) + p * 0.12 + fr * 0.3, 0.0, 1.0));
}`,
  SOMBRA: /* glsl */ `
void main() {
  vec2 q = abs(vUv - 0.5) * 2.0;
  float a = (1.0 - smoothstep(0.55, 1.0, q.x)) * (1.0 - smoothstep(0.75, 1.0, q.y));
  gl_FragColor = vec4(0.0, 0.0, 0.0, a * 0.82);
}`,
};

export type Comunes = Record<string, THREE.IUniform>;

export const crearComunes = (lamps: THREE.DataTexture): Comunes => {
  const n = normalizacion();
  return {
    uLamps: { value: lamps },
    uLampScale: { value: 1 / n.suelo },
    uFogNorm: { value: 1 / n.local },
    uFogDens: { value: 0.02 },
    uCam: { value: new THREE.Vector3() },
    uFog: { value: lin('#8f948a') },
    uVerde: { value: 1 },
    uCab: { value: 0 },
    uFaros: { value: 0 },
    uAmb: { value: 0.01 },
  };
};

export const material = (tipo: keyof typeof FRAG, comunes: Comunes, propios: Record<string, THREE.IUniform> = {}, extra: Partial<THREE.ShaderMaterialParameters> = {}) =>
  new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: COMUN + FRAG[tipo], uniforms: { ...comunes, ...propios }, ...extra });

export const base = (comunes: Comunes, hex: string, patron = 0, interior = 0, polvo: THREE.IUniform = { value: 0 }) =>
  material('BASE', comunes, { uColor: { value: lin(hex) }, uPatron: { value: patron }, uInterior: { value: interior }, uPolvo: polvo }, { side: THREE.DoubleSide });

/** Velo de los faros: cuadro completo, aditivo; crece poco a poco hasta el blanco. */
export const materialVelo = () =>
  new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */ `
varying vec2 vP;
uniform vec2 uA, uB;
uniform float uBlanco, uFaros;
float dist(vec2 c) { return length((vP - c) * vec2(0.5625, 1.0)); }
void main() {
  float b = uBlanco;
  float dA = dist(uA), dB = dist(uB);
  // núcleo chico en cada faro, halo ancho que crece despacio y, al final, todo el cuadro (la ganancia lo multiplica ~2)
  float s = 0.0015 + 0.004 * b;
  float h = (exp(-dA * dA / s) + exp(-dB * dB / s)) * (0.6 * uFaros + 0.4 * b);
  h += 0.16 * b * (exp(-dA / 0.35) + exp(-dB / 0.35));
  h += 0.6 * b * b * b;
  // raya horizontal del destello en la lente
  vec2 d = vP - 0.5 * (uA + uB);
  h += 0.1 * uFaros * exp(-d.y * d.y * 1500.0) * exp(-abs(d.x) * 1.8);
  gl_FragColor = vec4(vec3(1.0, 0.975, 0.91) * h, 1.0);
}`,
    uniforms: { uA: { value: new THREE.Vector2() }, uB: { value: new THREE.Vector2() }, uBlanco: { value: 0 }, uFaros: { value: 0 } },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthTest: false,
    depthWrite: false,
  });
