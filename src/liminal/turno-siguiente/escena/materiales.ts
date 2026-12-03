// Materiales de luz plana: ninguna luz de three.js. Las 476 lámparas viven en una DataTexture (17 × 28) y cada
// fragmento suma las de su vecindario (coseno del emisor × Lambert / (d² + ε)) más un rebote que sigue a la luz local.
// La niebla también sigue a la luz local: color de niebla × (luz local / luz media), y a lo lejos se va a
// fondo = niebla × 0.15. La oclusión ambiental es analítica (juntas con piso, plafón, muros, columnas y bajo las
// bancadas) y las hojas no la usan.
import * as THREE from 'three';
import { LAMP_J0, LAMP_NX, LAMP_NZ, LAMP_Y, COLOR_LAMPARA, LUZ_55, lampX, lampZ, type Luz } from './luz';

export const lin = (hex: string) => new THREE.Color(hex); // ColorManagement activo: hex sRGB → lineal

// ---------------------------------------------------------------------------------------------------------------
// Texturas de datos de las lámparas
// ---------------------------------------------------------------------------------------------------------------

// Color lineal de cada lámpara, por versión (cada versión trae su propio arreglo de lámparas).
const coloresCache = new WeakMap<Luz['LAMPARAS'], THREE.Color[]>();
const coloresDe = (luz: Luz) => {
  let c = coloresCache.get(luz.LAMPARAS);
  if (!c) {
    c = luz.LAMPARAS.map((l) => lin(COLOR_LAMPARA[l.tipo === 'orilla' ? 'normal' : l.tipo]));
    coloresCache.set(luz.LAMPARAS, c);
  }
  return c;
};

/** rgb = color lineal × intensidad, a = intensidad. Se rellena cada cuadro. */
export const crearTexturaLamparas = () => {
  const data = new Float32Array(LAMP_NX * LAMP_NZ * 4);
  const tex = new THREE.DataTexture(data, LAMP_NX, LAMP_NZ, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
};

export const actualizarLamparas = (tex: THREE.DataTexture, t: number, luz: Luz = LUZ_55) => {
  const data = tex.image.data as Float32Array;
  const LAMPARAS = luz.LAMPARAS;
  const COLORES = coloresDe(luz);
  for (let k = 0; k < LAMPARAS.length; k++) {
    const l = LAMPARAS[k];
    const I = luz.intensidad(l, t);
    const c = COLORES[k];
    const o = ((l.j - LAMP_J0) * LAMP_NX + l.i) * 4;
    data[o] = c.r * I;
    data[o + 1] = c.g * I;
    data[o + 2] = c.b * I;
    data[o + 3] = I;
  }
  tex.needsUpdate = true;
};

/** Datos fijos por lámpara: r = bichos, g = difusor sin emisión (apagada/zona), b = azar, a = base. */
export const crearTexturaFija = (luz: Luz = LUZ_55) => {
  const data = new Float32Array(LAMP_NX * LAMP_NZ * 4);
  for (const l of luz.LAMPARAS) {
    const o = ((l.j - LAMP_J0) * LAMP_NX + l.i) * 4;
    data[o] = l.bichos ? 1 : 0;
    data[o + 1] = l.base === 0 ? 1 : 0;
    data[o + 2] = ((l.i * 73 + l.j * 151 + 52) % 97) / 97;
    data[o + 3] = l.base;
  }
  const tex = new THREE.DataTexture(data, LAMP_NX, LAMP_NZ, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
};

// ---------------------------------------------------------------------------------------------------------------
// Normalización (misma fórmula que el shader, en un punto lejos de las orillas)
// ---------------------------------------------------------------------------------------------------------------

const ventana = (dh: number, a: number, b: number) => {
  const u = Math.min(1, Math.max(0, (dh - a) / (b - a)));
  return 1 - u * u * (3 - 2 * u);
};
const normalizacion = () => {
  let suelo = 0;
  let amb = 0;
  let niebla = 0;
  const p = [lampX(8) + 1.2, 0, lampZ(-3) + 1.2];
  for (let i = 0; i < 17; i++) {
    for (let j = -17; j <= 10; j++) {
      const dx = lampX(i) - p[0];
      const dz = lampZ(j) - p[2];
      const dh = Math.hypot(dx, dz);
      const d2 = dh * dh + LAMP_Y * LAMP_Y;
      const ce = LAMP_Y / Math.sqrt(d2);
      suelo += (ventana(dh, 6.0, 8.4) * ce * ce) / (d2 + 0.25);
      amb += ventana(dh, 6.0, 8.4) / (dh * dh + 6);
      niebla += ventana(dh, 1.2, 2.4) / (dh * dh + 6);
    }
  }
  return { suelo, amb, niebla };
};
const NORM = normalizacion();

// ---------------------------------------------------------------------------------------------------------------
// GLSL
// ---------------------------------------------------------------------------------------------------------------

const VERT = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
#ifdef SILLA
attribute float aRaya;
varying float vRaya;
#endif
void main() {
  vec4 p = vec4(position, 1.0);
  vec3 nn = normal;
#ifdef USE_INSTANCING
  p = instanceMatrix * p;
  nn = mat3(instanceMatrix) * nn;
#endif
#ifdef SILLA
  vRaya = aRaya;
#endif
  vec4 w = modelMatrix * p;
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * nn);
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const COMUN = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
uniform sampler2D uLamps;
uniform sampler2D uFija;
uniform float uLampScale, uAmbNorm, uFogNorm, uGlow, uApagon;
uniform vec3 uBounce, uCam, uFogLit, uFogDark, uFogFar;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031 + 0.0052);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { return 0.55 * vnoise(p) + 0.3 * vnoise(p * 2.03 + 7.1) + 0.15 * vnoise(p * 4.11 + 3.7); }

vec4 lampAt(int i, int j) { return texelFetch(uLamps, ivec2(i, j + 17), 0); }
vec4 fijaAt(int i, int j) { return texelFetch(uFija, ivec2(i, j + 17), 0); }

// Detrás del muro de ventanillas (vestíbulo y pasillo de servicio) no llega luz: sin oclusión real, se apaga a mano.
float detrasMuro(vec3 p) { return p.x < -0.1 ? 1.0 : 0.0; }

void luz(vec3 wp, vec3 n, out vec3 direct, out float amb) {
  direct = vec3(0.0);
  amb = 0.0;
  if (detrasMuro(wp) > 0.5) return;
  int ci = int(floor((wp.x - 1.2) / 2.4 + 0.5));
  int cj = int(floor((wp.z - 1.2) / 2.4 + 0.5));
  for (int dj = -4; dj <= 4; dj++) {
    for (int di = -4; di <= 4; di++) {
      int i = ci + di;
      int j = cj + dj;
      if (i < 0 || i > 16 || j < -17 || j > 10) continue;
      vec4 L = lampAt(i, j);
      if (L.a <= 0.0) continue;
      vec3 lp = vec3(1.2 + 2.4 * float(i), ${LAMP_Y.toFixed(2)}, 1.2 + 2.4 * float(j));
      vec3 d = lp - wp;
      float dh = length(d.xz);
      float w = 1.0 - smoothstep(6.0, 8.4, dh);
      float d2 = dot(d, d);
      vec3 l = d * inversesqrt(d2);
      float ce = max(l.y, 0.0);
      float cr = max(dot(n, l), 0.0);
      direct += L.rgb * (w * ce * cr / (d2 + 0.25));
      amb += L.a * w / (dh * dh + 6.0);
    }
  }
}

float campoNiebla(vec3 p) {
  if (detrasMuro(p) > 0.5) return 0.0;
  int bi = int(floor((p.x - 1.2) / 2.4));
  int bj = int(floor((p.z - 1.2) / 2.4));
  float s = 0.0;
  for (int dj = -1; dj <= 2; dj++) {
    for (int di = -1; di <= 2; di++) {
      int i = bi + di;
      int j = bj + dj;
      if (i < 0 || i > 16 || j < -17 || j > 10) continue;
      float a = lampAt(i, j).a;
      vec2 d = vec2(1.2 + 2.4 * float(i), 1.2 + 2.4 * float(j)) - p.xz;
      float dh = length(d);
      s += a * (1.0 - smoothstep(1.2, 2.4, dh)) / (dh * dh + 6.0);
    }
  }
  return s / uFogNorm;
}

// Niebla que sigue a la luz: empieza a 4 m, llega al fondo (niebla × 0.15) hacia los 24 m.
// En el apagón (D2) la niebla es pareja (#0e100d) a cualquier distancia: no hay luz que haga siluetas.
vec3 nieblaE(vec3 col, vec3 emis, vec3 wp) {
  vec3 v = wp - uCam;
  float D = length(v);
  float f = pow(smoothstep(3.5, 30.0, D), 1.3);
  if (uApagon > 0.5) return uFogDark + emis * (1.0 - f);
  if (f <= 0.0) return col + emis;
  float Dm = clamp(D, 4.0, 24.0);
  float rho = 0.0, ws = 0.0;
  for (int k = 0; k < 8; k++) {
    float s = (float(k) + 0.5) / 8.0;
    float dk = mix(3.0, Dm, s);
    float w = 0.25 + s * s; // manda la luz cerca del fragmento: la bruma de una zona apagada es oscura
    rho += w * campoNiebla(uCam + v * (dk / D));
    ws += w;
  }
  rho /= ws;
  vec3 cerca = max(uFogLit * min(rho, 1.2), uFogDark);
  vec3 fc = mix(cerca, uFogFar, smoothstep(8.0, 26.0, D));
  return mix(col, fc, f) + emis * (1.0 - f);
}
vec3 niebla(vec3 col, vec3 wp) { return nieblaE(col, vec3(0.0), wp); }

// Oclusión ambiental analítica: juntas piso/muro, plafón/muro, columnas y bajo las bancadas.
float distColumna(vec2 p) {
  float cx = clamp(floor((p.x - 2.0) / 10.0 + 0.5), 0.0, 3.0) * 10.0 + 2.0;
  float cz = clamp(floor((p.y + 7.25) / 5.5 + 0.5), -5.0, 5.0) * 5.5 - 7.25;
  vec2 q = abs(p - vec2(cx, cz)) - 0.2;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}
float aoAnalitica(vec3 wp, vec3 n) {
  float ao = 1.0;
  if (n.y > 0.9 && wp.y < 0.05) {
    ao *= 1.0 - 0.38 * exp(-max(wp.x, 0.0) / 0.13);
    ao *= 1.0 - 0.34 * exp(-max(distColumna(wp.xz), 0.0) / 0.11);
    if (wp.x > 2.0 && wp.z > -8.3 && wp.z < 22.4) {
      float b = clamp(floor((wp.x - 3.025) / 1.9 + 0.5), 0.0, 18.0);
      float r = clamp(floor((wp.z + 7.8) / 1.1 + 0.5), 0.0, 27.0);
      vec2 c = vec2(3.025 + 1.9 * b, -7.82 + 1.1 * r);
      vec2 q = abs(wp.xz - c) - vec2(0.8, 0.22);
      float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
      ao *= 1.0 - 0.36 * (1.0 - smoothstep(-0.08, 0.24, d));
    }
  } else if (n.y < -0.9) {
    ao *= 1.0 - 0.3 * exp(-max(wp.x, 0.0) / 0.16);
    ao *= 1.0 - 0.3 * exp(-max(distColumna(wp.xz), 0.0) / 0.14);
  } else if (abs(n.y) < 0.2) {
    ao *= 1.0 - 0.32 * exp(-max(wp.y, 0.0) / 0.1);
    ao *= 1.0 - 0.26 * exp(-max(2.7 - wp.y, 0.0) / 0.13);
  }
  return ao;
}

// Evita moiré: devuelve 0 cuando el detalle es más chico que un píxel.
float detalle(float tamano, vec2 coord) {
  vec2 fw = fwidth(coord);
  return 1.0 - smoothstep(0.35, 1.0, max(fw.x, fw.y) / tamano);
}

vec3 iluminar(vec3 albedo, vec3 n, float ao) {
  vec3 direct;
  float amb;
  luz(vW, n, direct, amb);
  return albedo * (direct * uLampScale + uBounce * (amb / uAmbNorm)) * ao;
}
`;

// El texto del shader del vidrio con el paso de las franjas como literal (para la de 55 s sale idéntico al de siempre).
function fragVidrio(paso: string) {
  return /* glsl */ `
uniform vec3 uVidrio, uFranjaP;
void main() {
  vec3 n = normalize(vN);
  float f = 0.5 + 0.5 * sin(vW.y / ${paso} * 6.2831853);
  float franja = smoothstep(0.25, 0.75, f) * detalle(${paso}, vW.zy);
  vec3 a = mix(uVidrio, mix(uVidrio, uFranjaP, 0.55), franja);
  a = mix(a, mix(uVidrio, uFranjaP, 0.27), 1.0 - detalle(${paso}, vW.zy));
  gl_FragColor = vec4(niebla(iluminar(a, n, 1.0), vW), 1.0);
}`;
}

const FRAG: Record<string, string> = {
  // Color plano
  PLANO: /* glsl */ `
uniform vec3 uColor;
uniform float uAO;
void main() {
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float ao = mix(1.0, aoAnalitica(vW, n), uAO);
  gl_FragColor = vec4(niebla(iluminar(uColor, n, ao), vW), 1.0);
}`,
  // Piso de loseta vinílica moteada
  PISO: /* glsl */ `
uniform vec3 uBase, uOscura, uClara, uJunta;
void main() {
  vec3 n = vec3(0.0, 1.0, 0.0);
  vec2 p = vW.xz;
  vec2 cel = floor(p / 0.006);
  float h = hash12(cel + 52.0);
  vec3 mota = h < 0.09 ? uOscura : (h < 0.15 ? uClara : uBase);
  vec3 media = uBase * 0.85 + uOscura * 0.09 + uClara * 0.06;
  vec3 a = mix(media, mota, detalle(0.006, p));
  // loseta: ligera variación de tono por pieza y junta casi invisible
  vec2 l = floor(p / 0.3);
  a *= 0.97 + 0.06 * hash12(l + 3.0);
  vec2 fj = abs(fract(p / 0.3 + 0.5) - 0.5) * 0.3;
  float junta = (1.0 - smoothstep(0.0008, 0.0022, min(fj.x, fj.y))) * detalle(0.004, p);
  a = mix(a, uJunta, junta * 0.8);
  a *= 0.94 + 0.12 * fbm(p * 0.35);
  gl_FragColor = vec4(niebla(iluminar(a, n, aoAnalitica(vW, n)), vW), 1.0);
}`,
  // Plafón de placas 0.60 con lámparas empotradas 0.60 × 1.20
  PLAFON: /* glsl */ `
uniform vec3 uPlaca, uPoro, uPerfil, uMarco, uHumedad, uFaltante, uDifusorOff, uBicho;
void main() {
  vec3 n = vec3(0.0, -1.0, 0.0);
  vec2 p = vW.xz;
  float ao = aoAnalitica(vW, n);
  int i = int(floor((p.x - 1.2) / 2.4 + 0.5));
  int j = int(floor((p.y - 1.2) / 2.4 + 0.5));
  vec2 lc = vec2(1.2 + 2.4 * float(i), 1.2 + 2.4 * float(j));
  vec2 q = abs(p - lc);
  bool hayLamp = i >= 0 && i <= 16 && j >= -17 && j <= 10;
  vec3 emis = vec3(0.0);
  vec3 a;
  if (hayLamp && q.x < 0.3 && q.y < 0.6) {
    vec4 L = lampAt(i, j);
    vec4 F = fijaAt(i, j);
    float borde = min(0.3 - q.x, 0.6 - q.y);
    if (borde < 0.028) {
      a = uMarco;
    } else {
      a = uDifusorOff;
      // acrílico prismático: retícula fina apenas visible
      vec2 pr = abs(fract(p / 0.02) - 0.5);
      float prism = 0.96 + 0.04 * smoothstep(0.2, 0.5, max(pr.x, pr.y)) * detalle(0.02, p);
      // más luz al centro del panel (tubos detrás del difusor)
      float tubo = 0.9 + 0.1 * (1.0 - smoothstep(0.0, 0.28, q.x));
      float sombra = 1.0;
      if (F.r > 0.5) {
        // bichos muertos: manchitas oscuras juntas en una esquina del difusor
        vec2 e = (p - lc) - vec2(0.12, -0.35 + 0.5 * F.b);
        float b1 = vnoise((p - lc) * 60.0 + F.b * 40.0);
        sombra = 1.0 - 0.75 * smoothstep(0.08, 0.02, length(e)) * step(0.62, b1);
      }
      emis = L.rgb * uGlow * prism * tubo * sombra;
      a *= sombra;
    }
  } else {
    // placa mineral con poro, perfil en T, manchas de humedad y alguna faltante
    vec2 t = floor(p / 0.6);
    vec2 tc = (t + 0.5) * 0.6;
    float poro = step(0.82, hash12(floor(p / 0.004))) * detalle(0.004, p);
    a = mix(uPlaca, uPoro, poro);
    float ht = hash12(t + 52.0);
    bool fija = distance(tc, vec2(4.5, -12.3)) < 0.01;
    if (ht < 0.04 || fija) {
      float r = length(p - tc - (vec2(hash12(t + 1.0), hash12(t + 2.0)) - 0.5) * 0.2) + 0.06 * fbm(p * 9.0);
      float anillo = smoothstep(0.24, 0.17, r) * (0.55 + 0.45 * smoothstep(0.1, 0.2, r));
      a = mix(a, uHumedad, anillo * 0.85);
    }
    float lejos = distance(tc, vec2(1.6, -6.0));
    if (hash12(t + 91.0) < 0.01 && lejos > 14.0) a = uFaltante;
    vec2 fp = abs(fract(p / 0.6 + 0.5) - 0.5) * 0.6;
    float perfil = (1.0 - smoothstep(0.006, 0.009, min(fp.x, fp.y)));
    a = mix(a, uPerfil, perfil * mix(0.5, 1.0, detalle(0.012, p)));
  }
  vec3 col = nieblaE(iluminar(a, n, ao), emis, vW);
  gl_FragColor = vec4(col, 1.0);
}`,
  // Muro verde institucional con zoclo, franja descolorida y mancha de humedad
  MURO: /* glsl */ `
uniform vec3 uMuro, uZoclo, uFranja, uMancha;
void main() {
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float u = abs(n.x) > 0.5 ? vW.z : vW.x;
  vec3 a = uMuro * (0.965 + 0.07 * fbm(vec2(u, vW.y) * 0.8));
  // franja descolorida bajo el plafón en ~5 % del largo (tramos de 2 m)
  float seg = hash12(vec2(floor(u / 2.0), floor(abs(n.x) > 0.5 ? vW.x * 3.0 : vW.z * 3.0)) + 52.0);
  if (seg < 0.05 && vW.y > 2.58) a = mix(a, uFranja, 0.85);
  // mancha de humedad al pie del muro de ventanillas
  if (n.x > 0.5 && vW.x < 0.05 && vW.z > 2.0 && vW.z < 3.2) {
    float borde = 0.1 + 0.25 * smoothstep(2.0, 2.4, vW.z) * smoothstep(3.2, 2.8, vW.z) + 0.06 * fbm(vec2(vW.z * 6.0, vW.y * 4.0));
    a = mix(a, uMancha, (1.0 - smoothstep(borde - 0.04, borde, vW.y)) * 0.8);
  }
  if (vW.y < 0.10) a = uZoclo;
  gl_FragColor = vec4(niebla(iluminar(a, n, aoAnalitica(vW, n)), vW), 1.0);
}`,
  // Vidrio esmerilado opaco, sin reflejo; la persiana bajada son franjas en la textura (paso 0.025 en la de 55 s)
  VIDRIO: fragVidrio('0.025'),
  // Piloto 90 s: mismo vidrio con el paso de las lamas 3D (0.021)
  VIDRIO_021: fragVidrio('0.021'),
  // Piloto 90 s: lamas, riel y cabezal de la persiana, metidos en el grueso del muro (X ≈ −0.105). Detrás del muro el
  // shader no da luz (detrasMuro), así que se iluminan como la cara del muro justo enfrente y se oscurecen × uSombra
  // (0.65): una lama metida en el hueco no puede verse tan clara como el muro, aunque las lámparas no hagan sombra.
  LAMA: /* glsl */ `
uniform vec3 uColor;
uniform float uSombra;
void main() {
  vec3 n = vec3(1.0, 0.0, 0.0);
  vec3 direct;
  float amb;
  luz(vec3(0.02, vW.y, vW.z), n, direct, amb);
  vec3 c = uColor * (direct * uLampScale + uBounce * (amb / uAmbNorm)) * uSombra;
  gl_FragColor = vec4(niebla(c, vW), 1.0);
}`,
  // Texturas (hojas, placas de número): sin oclusión ambiental, misma luz que el muro
  MAPA: /* glsl */ `
uniform sampler2D uMap;
void main() {
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec4 t = texture2D(uMap, vUv);
  if (t.a < 0.02) discard;
  gl_FragColor = vec4(niebla(iluminar(t.rgb, n, 1.0), vW), t.a);
}`,
  // Concha de las sillas (la rayada lleva rayones finos)
  SILLA: /* glsl */ `
uniform vec3 uColor, uRaya;
varying float vRaya;
void main() {
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 a = uColor;
  if (vRaya > 0.5 && n.y > 0.8) {
    vec2 p = vW.xz * vec2(1.0, 1.0);
    float r = 0.0;
    for (int k = 0; k < 7; k++) {
      float fk = float(k);
      vec2 dir = normalize(vec2(1.0, 0.35 * sin(fk * 2.1)));
      float off = dot(p, vec2(-dir.y, dir.x)) * 140.0 + fk * 13.7;
      r = max(r, (1.0 - smoothstep(0.0, 0.18, abs(fract(off) - 0.5))) * step(0.5, vnoise(p * 30.0 + fk)));
    }
    a = mix(a, uRaya, r * 0.6);
  }
  float ao = 1.0 - 0.25 * smoothstep(0.1, -0.6, n.y);
  gl_FragColor = vec4(niebla(iluminar(a, n, ao), vW), 1.0);
}`,
  // Pantalla de turnos: siete segmentos, la ÚNICA señal de color. Emisivo muy alto para cruzar el umbral del bloom.
  PANTALLA: /* glsl */ `
uniform vec3 uCaratula, uApagado, uRojo;
uniform float uEmis;
uniform int uSeg[5];
float segmento(vec2 q, vec2 c, float medio, bool vertical) {
  vec2 l = q - c;
  if (vertical) l = l.yx;
  float t = 0.016;
  return max(abs(l.y) - t, abs(l.x) + abs(l.y) - medio);
}
void main() {
  vec3 n = normalize(vN);
  vec2 p = (vUv - 0.5) * vec2(1.40, 0.46);
  float encendido = 0.0;
  float apagado = 0.0;
  for (int k = 0; k < 5; k++) {
    vec2 q = p - vec2((float(k) - 2.0) * 0.22, 0.0);
    q.x += q.y * 0.105; // cursiva 6°
    float hx = 0.08 - 0.016, hy = 0.14 - 0.016;
    float d[7];
    d[0] = segmento(q, vec2(0.0, hy), 0.062, false);
    d[1] = segmento(q, vec2(hx, hy * 0.5), 0.062, true);
    d[2] = segmento(q, vec2(hx, -hy * 0.5), 0.062, true);
    d[3] = segmento(q, vec2(0.0, -hy), 0.062, false);
    d[4] = segmento(q, vec2(-hx, -hy * 0.5), 0.062, true);
    d[5] = segmento(q, vec2(-hx, hy * 0.5), 0.062, true);
    d[6] = segmento(q, vec2(0.0, 0.0), 0.062, false);
    int m = uSeg[k];
    for (int s = 0; s < 7; s++) {
      float aa = max(fwidth(d[s]), 1e-4);
      float cov = 1.0 - smoothstep(-aa, aa, d[s]);
      bool on = ((m >> s) & 1) == 1;
      if (on) encendido = max(encendido, cov); else apagado = max(apagado, cov);
    }
  }
  vec3 a = mix(uCaratula, uApagado, apagado);
  vec3 col = nieblaE(iluminar(a, n, 1.0), uRojo * uEmis * encendido, vW);
  gl_FragColor = vec4(col, 1.0);
}`,
};

export type Comunes = Record<string, THREE.IUniform>;

export const crearComunes = (lamps: THREE.DataTexture, fija: THREE.DataTexture): Comunes => ({
  uLamps: { value: lamps },
  uFija: { value: fija },
  uLampScale: { value: 1 / NORM.suelo },
  uAmbNorm: { value: NORM.amb },
  uFogNorm: { value: NORM.niebla },
  uGlow: { value: 0.95 },
  uBounce: { value: new THREE.Vector3(0.3, 0.33, 0.27) },
  uCam: { value: new THREE.Vector3() },
  uFogLit: { value: lin('#9aa58d') },
  uFogDark: { value: lin('#0e100d') },
  uFogFar: { value: lin('#171914') },
  uApagon: { value: 0 },
});

export type Tipo = keyof typeof FRAG;

export const material = (
  tipo: Tipo,
  comunes: Comunes,
  propios: Record<string, THREE.IUniform> = {},
  extra: Partial<THREE.ShaderMaterialParameters> = {},
) =>
  new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: COMUN + FRAG[tipo],
    uniforms: { ...comunes, ...propios },
    defines: tipo === 'SILLA' ? { SILLA: '' } : {},
    ...extra,
  });

/** Máscaras de siete segmentos (bit 0 = a … bit 6 = g). */
const DIGITOS: Record<string, number> = {
  '0': 63, '1': 6, '2': 91, '3': 79, '4': 102, '5': 109, '6': 125, '7': 7, '8': 127, '9': 111, A: 119, '-': 64,
};
export const mascaras = (turno: string | null) => {
  if (!turno) return [0, 0, 0, 0, 0];
  const txt = `A-${turno}`;
  return Array.from(txt).map((c) => DIGITOS[c] ?? 0);
};
