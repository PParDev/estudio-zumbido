// Materiales de luz plana para el autolavado (versión del sistema de "Sobrepeso"): pocas lámparas en un arreglo de
// uniformes (se eligen las más cercanas a la cámara cada cuadro), rebote y niebla de vapor. Las lámparas tienen zona:
// las de afuera solo alumbran lo de afuera y las del túnel solo lo de adentro (así la lámina no deja pasar luz).
// El interior del coche no usa lámparas: lo alumbran las ventanas (uInt, sin sombras), con más luz del parabrisas.
// Piezas propias: vidrios con tierra, agua, espuma y tiras de la cortina; forro del techo que se hunde; tambores del
// odómetro; cepillos.
import * as THREE from 'three';
import { MAX_ABOLLADURAS } from '../tiempos';

export const lin = (hex: string) => new THREE.Color(hex);

export const N_LUCES = 16;
/** Zonas de las lámparas (uLP.w) y de los materiales (uZona). */
export const ZONA = { afuera: 0, tunel: 1, ambas: 2 } as const;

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
uniform float uAmb, uEscala, uZona, uT;
uniform vec3 uCam, uInt, uDomo, uDomoP;
uniform vec4 uNiebla;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), k = fract(p);
  k = k * k * (3.0 - 2.0 * k);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), k.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), k.x), k.y);
}
float fbm(vec2 p) { return 0.55 * vnoise(p) + 0.3 * vnoise(p * 2.3 + 7.1) + 0.15 * vnoise(p * 5.1 + 3.7); }

// zona 0: solo lámparas de afuera (w 0 o 1); zona 1: solo del túnel (w 2); zona 2: todas
vec3 luzEn(vec3 p, vec3 n) {
  vec3 dir = vec3(0.0), reb = vec3(0.0);
  for (int i = 0; i < ${N_LUCES}; i++) {
    vec3 c = uLC[i];
    if (c.r + c.g + c.b <= 0.0001) continue;
    float w = uLP[i].w;
    if (uZona < 0.5 && w > 1.5) continue;
    if (uZona > 0.5 && uZona < 1.5 && w < 1.5) continue;
    vec3 lp = uLP[i].xyz;
    vec3 d = lp - p;
    float d2 = dot(d, d);
    vec3 L = d * inversesqrt(d2);
    float abajo = w > 0.5 ? 0.3 + 0.7 * max(L.y, 0.0) : 1.0;
    dir += c * abajo * max(dot(n, L), 0.0) / (d2 + 0.25);
    reb += c / (d2 + 1.5);
  }
  return (dir + reb * 0.35) * uEscala + vec3(uAmb);
}

// adentro del coche: la luz entra por las ventanas (más por el parabrisas), sin sombras; más la luz del techo
// (uDomo, en uDomoP) cuando se prende
vec3 luzCoche(vec3 p, vec3 n) {
  float k = 0.25 + 0.5 * max(dot(n, normalize(vec3(0.0, -0.2, -1.0))), 0.0) + 0.28 * abs(n.x) + 0.2 * max(n.z, 0.0) + 0.12 * max(n.y, 0.0);
  vec3 d = uDomoP - p;
  float d2 = dot(d, d);
  float domo = (0.35 + 0.65 * max(dot(n, d * inversesqrt(d2 + 1e-6)), 0.0)) / (0.15 + d2 * 1.6);
  return uInt * k + uDomo * domo;
}

vec3 niebla(vec3 col, vec3 p, float cuanto) {
  float d = distance(p, uCam);
  float f = (1.0 - exp(-d * uNiebla.w)) * cuanto;
  return mix(col, uNiebla.rgb, f);
}
`;

const FRAG = {
  // uLuz: 0 alumbrado por las lámparas, 1 por las ventanas (adentro del coche)
  // uPatron: 0 liso, 1 lámina acanalada, 2 concreto mojado (con la banda), 3 asfalto, 4 plástico, 5 tela,
  //          6 pintura sucia del coche, 7 cepillo, 8 metal pintado, 9 tela con pliegues (asientos), 10 tela mojada
  //          (brilla en gotas), 11 alfombra, 12 vinil con grano y canto oscuro (puertas y tablero)
  BASE: /* glsl */ `
uniform vec3 uColor;
uniform int uPatron;
uniform float uLuz, uDesp;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 a = uColor;
  vec3 L = uLuz > 0.5 ? luzCoche(vW, n) : luzEn(vW, n);
  if (uPatron == 1) {
    // lámina acanalada: costillas a lo largo de y en las paredes (u = z) y escurrimientos
    float u = abs(n.x) > 0.5 ? vW.z : vW.x;
    float c = 0.5 + 0.5 * sin(u * 6.2831 / 0.2);
    a *= 0.84 + 0.16 * c;
    a *= 0.9 + 0.12 * fbm(vec2(u * 3.0, vW.y * 0.4));
    float oxido = smoothstep(0.72, 0.9, fbm(vec2(u * 1.3, vW.y * 0.25 + 3.0))) * smoothstep(1.4, 0.0, vW.y);
    a = mix(a, vec3(0.32, 0.24, 0.16), oxido * 0.5);
    float esc = smoothstep(0.6, 0.95, vnoise(vec2(u * 9.0, vW.y * 0.7)));
    a *= 1.0 - 0.18 * esc;
  } else if (uPatron == 2) {
    float m = fbm(vW.xz * 1.7);
    a *= 0.75 + 0.35 * m;
    float charco = smoothstep(0.55, 0.7, fbm(vW.xz * 0.6 + 9.0));
    a *= 1.0 - 0.35 * charco;
    // canal de la banda (llanta izquierda) con rodillos que avanzan
    float canal = step(abs(vW.x + 0.75), 0.17);
    float rod = smoothstep(0.35, 0.5, abs(fract((vW.z + uDesp) / 0.25) - 0.5) * 2.0);
    a = mix(a, vec3(0.13, 0.13, 0.14) * (0.6 + 0.6 * rod), canal);
  } else if (uPatron == 3) {
    a *= 0.7 + 0.45 * fbm(vW.xz * 2.5);
    a *= 0.9 + 0.2 * hash(floor(vW.xz * 60.0));
  } else if (uPatron == 4) {
    a *= 0.92 + 0.1 * vnoise(vW.xz * 140.0 + vW.y * 90.0);
  } else if (uPatron == 5) {
    a *= 0.88 + 0.14 * vnoise((vW.xz + vW.yy) * 220.0) + 0.06 * fbm(vW.xz * 9.0);
  } else if (uPatron == 6) {
    // pintura apagada con tierra; espuma encima cuando uDesp > 0 (uDesp = espuma)
    float t = fbm(vW.xz * 4.0);
    a = mix(a, vec3(0.42, 0.37, 0.3), 0.45 * t);
    float esp = smoothstep(1.0 - uDesp, 1.0 - uDesp + 0.2, fbm(vW.xz * 6.0 + 1.7));
    a = mix(a, vec3(0.85, 0.86, 0.88), esp);
  } else if (uPatron == 7) {
    float u = vUv.x;
    float fibra = vnoise(vec2(u * 260.0, vUv.y * 6.0));
    float tira = step(0.5, fract(u * 18.0));
    a = mix(a, a * 1.6, tira * 0.5);
    a *= 0.55 + 0.6 * fibra;
  } else if (uPatron == 8) {
    a *= 0.9 + 0.12 * fbm(vW.xy * 3.0 + vW.zz);
  } else if (uPatron == 9 || uPatron == 10) {
    // pliegues de terciopelo a lo largo de la cara (vUv.x) con costura oscura entre uno y otro
    float f = fract(vUv.x * 7.0);
    float costura = 1.0 - smoothstep(0.0, 0.08, min(f, 1.0 - f));
    a *= (0.78 + 0.3 * sin(f * 3.14159)) * (1.0 - 0.45 * costura);
    a *= 0.9 + 0.12 * vnoise(vUv * 90.0) + 0.08 * fbm(vW.xz * 7.0 + vW.y);
    float orilla = min(min(vUv.y, 1.0 - vUv.y), min(vUv.x, 1.0 - vUv.x));
    a *= 0.7 + 0.3 * smoothstep(0.0, 0.08, orilla);
  } else if (uPatron == 11) {
    a *= 0.8 + 0.3 * vnoise(vW.xz * 60.0 + vW.y * 30.0) + 0.1 * fbm(vW.xz * 5.0);
  } else if (uPatron == 12) {
    a *= 0.9 + 0.08 * vnoise((vW.xz + vW.yy) * 160.0) + 0.1 * fbm((vW.xz + vW.yx) * 6.0);
    float orilla = min(min(vUv.y, 1.0 - vUv.y), min(vUv.x, 1.0 - vUv.x));
    a *= 0.72 + 0.28 * smoothstep(0.0, 0.06, orilla);
  }
  vec3 col = a * L;
  if (uPatron == 10) {
    // mojado: más oscuro y con gotas que brillan con la luz
    col *= 0.62;
    vec2 celda = vUv * vec2(34.0, 24.0) + vW.y * 7.0;
    float gota = step(0.965, hash(floor(celda))) * (1.0 - smoothstep(0.1, 0.38, length(fract(celda) - 0.5)));
    float lamina = smoothstep(0.55, 0.85, fbm(vW.xz * 9.0 + vW.y * 4.0));
    col += L * (gota * 0.8 + lamina * 0.18);
  }
  col = niebla(col, vW, 1.0);
  gl_FragColor = vec4(col, 1.0);
}`,
  // Impresos: luz plana (de las lámparas o de las ventanas)
  IMPRESO: /* glsl */ `
uniform sampler2D map;
uniform float uLuz, uEmis;
uniform vec2 uV;
void main() {
  vec3 n = normalize(vN);
  vec4 a = texture2D(map, vec2(vUv.x, vUv.y * uV.x + uV.y));
  if (a.a < 0.02) discard;
  vec3 L = uLuz > 0.5 ? luzCoche(vW, n) : luzEn(vW, n);
  gl_FragColor = vec4(niebla(a.rgb * (L + vec3(uEmis)), vW, 1.0), a.a);
}`,
  // Lámpara: brilla con el color de su luz si está en el arreglo, si no con uBrillo; la niebla apenas la tapa
  LAMPARA: /* glsl */ `
uniform vec3 uBrillo;
void main() {
  vec2 q = abs(vUv - 0.5) * 2.0;
  float borde = smoothstep(0.8, 0.95, max(q.x, q.y));
  vec3 luz = uBrillo * (1.3 + 0.3 * (1.0 - dot(q, q) * 0.5)) * (1.0 - 0.7 * borde);
  gl_FragColor = vec4(niebla(luz, vW, 0.55), 1.0);
}`,
  // Pantallas y LED: textura × emisión
  EMISOR: /* glsl */ `
uniform sampler2D map;
uniform float uEmis, uLuz;
void main() {
  vec3 c = texture2D(map, vUv).rgb * uEmis;
  vec3 n = normalize(vN);
  c += vec3(0.02) * (uLuz > 0.5 ? luzCoche(vW, n) : luzEn(vW, n));
  gl_FragColor = vec4(niebla(c, vW, 0.7), 1.0);
}`,
  // Vidrio con tierra, agua, espuma, tiras de la cortina, hueco y sombras de los cepillos. uv: x a lo ancho, y arriba.
  CRISTAL: /* glsl */ `
uniform vec2 uTam;
uniform float uEspuma, uAgua, uTierra, uTiras, uHueco, uSemilla, uLimpia, uMarco;
uniform vec4 uSombra, uPalma, uNudo;
// palma abierta apoyada desde afuera, borrosa: cojín, una masa de dedos sin separar y el pulgar (p en m; <1 adentro)
float palma(vec2 p) {
  float a = length(p / vec2(0.054, 0.06));
  float b = length((p - vec2(0.004, 0.07)) / vec2(0.056, 0.072));
  float c = length((p - vec2(-0.058, 0.016)) / vec2(0.024, 0.045));
  // unión suave: una sola mancha con la forma de la mano, sin bolitas separadas
  return -log(exp(-6.0 * a) + exp(-6.0 * b) + exp(-6.0 * c)) / 6.0;
}
float nudillos(vec2 p) {
  float d = 9.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    d = min(d, length((p - vec2(fi * 0.021 - 0.032, 0.004 * sin(fi * 2.1))) / vec2(0.011, 0.013)));
  }
  return d;
}
void main() {
  vec3 n = normalize(vN);
  vec2 q = vUv * uTam + uSemilla;
  vec3 luz = luzEn(vW, vec3(0.0, 1.0, 0.0)) * 0.3 + luzEn(vW, -n) * 0.12 + luzEn(vW, n) * 0.12 + uInt * 0.22;
  float alfa = 0.0;
  vec3 col = vec3(0.0);
  // tierra con los dos arcos del limpiador
  if (uTierra > 0.0) {
    float t = fbm(q * 5.0) * 0.6 + 0.4 * smoothstep(0.25, 0.0, min(min(vUv.x, 1.0 - vUv.x), vUv.y));
    vec2 a1 = (vUv - vec2(0.3, -0.12)) * vec2(1.6, 1.0);
    vec2 a2 = (vUv - vec2(0.72, -0.12)) * vec2(1.6, 1.0);
    float limpio = uLimpia * max(1.0 - smoothstep(0.62, 0.68, length(a1)), 1.0 - smoothstep(0.62, 0.68, length(a2)));
    float ta = uTierra * t * (0.42 - 0.3 * limpio);
    col = vec3(0.5, 0.45, 0.38) * luz;
    alfa = ta;
  }
  // tiras de la cortina: plástico oscuro, con aire entre una y otra
  if (uTiras > 0.0) {
    float x = vUv.x * 7.0 + 0.3 * sin(vUv.y * 3.0 + uT * 4.0);
    float tira = smoothstep(0.08, 0.14, fract(x)) * (1.0 - smoothstep(0.86, 0.92, fract(x)));
    float ta = uTiras * tira * 0.8;
    col = mix(col, vec3(0.16, 0.2, 0.24) * luz, ta);
    alfa = max(alfa, ta);
  }
  // espuma
  if (uEspuma > 0.0) {
    q.y += uT * 0.25 * uSombra.z; // los cepillos arrastran la espuma
    float c = fbm(q * 2.4) * 0.65 + 0.35 * vnoise(q * 8.0 + 3.0);
    float esc = vnoise(vec2(q.x * 11.0, q.y * 0.9 + uT * 0.07));
    c -= 0.18 * smoothstep(0.55, 0.85, esc);
    float umbral = 1.0 - uEspuma * 1.12;
    float m = smoothstep(umbral, umbral + 0.1, c);
    // hueco arriba al centro (se escurrió)
    vec2 h = (vUv - vec2(0.27, 0.87)) / vec2(0.26, 0.15);
    m *= 1.0 - uHueco * (1.0 - smoothstep(0.55, 1.0, length(h) + 0.25 * (fbm(q * 4.0) - 0.5)));
    float grueso = smoothstep(0.0, 0.35, c - umbral);
    // palma y nudillos: la espuma se aplasta (se adelgaza) y se junta en un borde más blanco alrededor
    vec2 pm = vUv * uTam;
    float dP = 9.0;
    float kP = 0.0;
    if (uPalma.w > 0.0) {
      dP = palma((pm - uPalma.xy) / uPalma.z) + 0.3 * (fbm(pm * 26.0) - 0.5);
      kP = uPalma.w;
    }
    if (uNudo.w > 0.0) {
      float dN = nudillos((pm - uNudo.xy) / uNudo.z) + 0.3 * (fbm(pm * 40.0) - 0.5);
      if (dN < dP) { dP = dN; kP = uNudo.w; }
    }
    float aplasta = kP * (1.0 - smoothstep(0.55, 1.2, dP));
    float borde = kP * smoothstep(0.85, 1.1, dP) * (1.0 - smoothstep(1.1, 1.5, dP));
    m = max(m * (1.0 - 0.85 * aplasta), borde * 0.9 * step(0.05, uEspuma));
    grueso = max(grueso, borde);
    float burbuja = 0.62 + 0.3 * vnoise(q * 70.0) - 0.22 * vnoise(q * 22.0) + 0.1 * vnoise(q * 150.0);
    // donde es delgada se ve gris (lo oscuro de atrás); donde es gruesa, blanca
    vec3 ce = vec3(0.86, 0.87, 0.9) * burbuja * luz * mix(0.55, 1.0, grueso);
    // sombras de los cepillos detrás de la espuma
    // uSombra.z < 0: dos bandas simétricas (los dos cepillos vistos por el parabrisas)
    float dx = uSombra.z < 0.0 ? min(abs(vUv.x - uSombra.x), abs(vUv.x - 1.0 + uSombra.x)) : vUv.x - uSombra.x;
    // núcleo plano y orilla deshilachada (las tiras del cepillo girando)
    float fibras = 0.72 + 0.28 * vnoise(vec2(vUv.x * 38.0, vUv.y * 5.0 + uT * 9.0));
    float s = abs(uSombra.z) * (1.0 - smoothstep(0.35, 1.0, abs(dx) / 0.1 + 0.6 * (vnoise(vec2(vUv.y * 30.0, uT * 6.0)) - 0.5))) * fibras;
    float dy = abs(vUv.y - uSombra.y) / 0.11 + 0.6 * (vnoise(vec2(vUv.x * 30.0, uT * 6.0)) - 0.5);
    s += uSombra.w * (1.0 - smoothstep(0.45, 1.0, dy)) * (0.72 + 0.28 * vnoise(vec2(vUv.x * 5.0 - uT * 9.0, vUv.y * 38.0)));
    ce *= 1.0 - 0.9 * clamp(s * 1.3, 0.0, 1.0);
    ce *= 1.0 + 0.25 * borde;
    float ae = m * mix(0.55, 0.95, grueso);
    col = mix(col, ce, ae);
    alfa = max(alfa, ae);
    // lo que se apoya del otro lado: una mancha oscura, sin forma de piel
    float sombraP = aplasta * smoothstep(0.2, 0.6, uEspuma);
    col = mix(col, vec3(0.16, 0.16, 0.17) * luz, sombraP * 0.6);
    alfa = max(alfa, sombraP * 0.7);
  }
  // agua escurriendo: rayas y gotas que brillan
  if (uAgua > 0.0) {
    float r = smoothstep(0.7, 0.95, vnoise(vec2(q.x * 26.0, q.y * 1.6 + uT * 1.4)));
    vec2 celda = q * 70.0 + vec2(0.0, floor(uT * 6.0));
    float g = step(0.965, hash(floor(celda))) * (1.0 - smoothstep(0.22, 0.42, length(fract(celda) - 0.5)));
    float aa = uAgua * (0.1 + 0.3 * r + 0.4 * g);
    col = mix(col, vec3(0.75, 0.78, 0.8) * luz, aa);
    alfa = max(alfa, aa);
  }
  // marco negro serigrafiado en la orilla del vidrio
  if (uMarco > 0.0) {
    vec2 o = min(vUv, 1.0 - vUv) * uTam;
    float mb = 1.0 - smoothstep(uMarco * 0.75, uMarco, min(o.x, o.y));
    col = mix(col, vec3(0.02), mb);
    alfa = max(alfa, mb * 0.97);
  }
  if (alfa < 0.03) discard;
  gl_FragColor = vec4(niebla(col, vW, 0.3), min(alfa, 0.97));
}`,
  // Halo de una lámpara lejana (se suma): el túnel que sigue y sigue se lee como filas de luces en el vapor
  HALO: /* glsl */ `
uniform vec3 uBrillo;
void main() {
  vec2 q = (vUv - 0.5) * 2.0;
  float g = exp(-dot(q, q) * 3.5);
  float d = distance(vW, uCam);
  float lejos = smoothstep(3.0, 12.0, d);
  float vapor = exp(-d * uNiebla.w * 0.3);
  gl_FragColor = vec4(uBrillo * g * 0.95 * lejos * vapor, 1.0);
}`,
  // Rendija de una puerta entreabierta: luz del túnel y vapor que sube (se suma)
  RENDIJA: /* glsl */ `
uniform float uK;
void main() {
  float x = abs(vUv.x - 0.5) * 2.0;
  float linea = exp(-x * x * 9.0);
  float vapor = 0.55 + 0.45 * fbm(vec2(vUv.x * 3.0, vUv.y * 5.0 - uT * 0.7));
  float puntas = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.9, vUv.y);
  gl_FragColor = vec4(vec3(0.85, 0.9, 0.95) * linea * vapor * puntas * uK * 1.6, 1.0);
}`,
  // Forro del techo: tela gris; la luz de las ventanas marca dónde se hunde
  FORRO: /* glsl */ `
uniform vec3 uColor;
varying float vHondo;
varying float vPend;
void main() {
  vec3 n = normalize(vN);
  vec3 a = uColor * (0.9 + 0.1 * vnoise(vW.xz * 300.0) + 0.05 * fbm(vW.xz * 12.0));
  // costuras a lo ancho
  float sv = min(fract(vUv.y * 3.0), 1.0 - fract(vUv.y * 3.0)) * 0.5;
  a *= 1.0 - 0.22 * (1.0 - smoothstep(0.002, 0.006, sv));
  vec3 col = a * luzCoche(vW, n);
  // el bulto: la cara que mira al parabrisas se ilumina y la de atrás se oscurece; pliegue oscuro en la orilla
  float lado = dot(normalize(vec2(n.x, n.z) + 1e-5), normalize(vec2(-0.35, -1.0))) * length(n.xz);
  col *= clamp(1.0 + 2.6 * lado, 0.35, 2.2);
  col *= 1.0 - clamp(vPend * 1.2, 0.0, 0.35) * (1.0 - smoothstep(0.004, 0.02, vHondo));
  gl_FragColor = vec4(col, 1.0);
}`,
  // Tambores del odómetro: dígitos en la circunferencia; desenfoque cuando giran rápido
  TAMBOR: /* glsl */ `
uniform sampler2D map;
uniform float uBlur, uLuzT, uAncho;
varying vec3 vP;
void main() {
  float ang = atan(vP.y, vP.z);
  float s = -ang / 6.28318 * 10.0;
  float u = vP.x / uAncho + 0.5;
  vec3 c = vec3(0.0);
  for (int i = 0; i < 7; i++) {
    float o = (float(i) / 6.0 - 0.5) * uBlur;
    float v = 1.0 - mod(s + o + 0.5, 10.0) / 10.0;
    c += texture2D(map, vec2(u, v)).rgb;
  }
  c /= 7.0;
  // se oscurece hacia arriba y abajo (la curva del tambor)
  float frente = max(vP.z / length(vP.yz), 0.0);
  gl_FragColor = vec4(c * uLuzT * (0.35 + 0.65 * frente), 1.0);
}`,
};

const VERT_TAMBOR = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
varying vec3 vP;
void main() {
  vP = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

// El forro: plano horizontal en coordenadas del coche; se baja donde hay abolladuras (gaussianas)
const VERT_FORRO = /* glsl */ `
uniform vec4 uAbol[${MAX_ABOLLADURAS}];
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
varying float vHondo;
varying float vPend;
float alto(vec2 q) {
  float y = 0.022 * (1.0 - (q.x * q.x) / (0.86 * 0.86));
  y -= 0.05 * smoothstep(0.62, 0.86, abs(q.x));
  for (int i = 0; i < ${MAX_ABOLLADURAS}; i++) {
    vec4 a = uAbol[i];
    if (a.w <= 0.0) continue;
    vec2 d = (q - a.xy) / a.z;
    float r2 = dot(d, d);
    // tela estirada: centro redondo y una falda que baja más despacio
    y -= a.w * (0.75 * exp(-r2 * 1.6) + 0.25 * exp(-r2 * 0.45));
  }
  return y;
}
void main() {
  vec2 q = position.xz;
  float h = alto(q);
  float e = 0.006;
  float hx = (alto(q + vec2(e, 0.0)) - alto(q - vec2(e, 0.0))) / (2.0 * e);
  float hz = (alto(q + vec2(0.0, e)) - alto(q - vec2(0.0, e))) / (2.0 * e);
  float base = 0.022 * (1.0 - (q.x * q.x) / (0.86 * 0.86)) - 0.05 * smoothstep(0.62, 0.86, abs(q.x));
  vHondo = base - h;
  vPend = length(vec2(hx, hz)) * step(0.002, vHondo);
  vec3 p = vec3(position.x, position.y + h, position.z);
  vec3 nl = normalize(vec3(hx, -1.0, hz));
  vec4 w = modelMatrix * vec4(p, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * nl);
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export type Comunes = Record<string, THREE.IUniform>;

export const crearComunes = (): Comunes => ({
  uLP: { value: Array.from({ length: N_LUCES }, () => new THREE.Vector4()) },
  uLC: { value: Array.from({ length: N_LUCES }, () => new THREE.Vector3()) },
  uAmb: { value: 0.003 },
  uEscala: { value: 5.0 },
  uT: { value: 0 },
  uCam: { value: new THREE.Vector3() },
  uInt: { value: new THREE.Vector3(0.2, 0.2, 0.2) },
  uDomo: { value: new THREE.Vector3(0, 0, 0) },
  uDomoP: { value: new THREE.Vector3(0, 1.3, 0) },
  uNiebla: { value: new THREE.Vector4(0.05, 0.055, 0.06, 0.02) },
});

const conZona = (zona: number) => ({ uZona: { value: zona } });

export const material = (tipo: keyof typeof FRAG, comunes: Comunes, propios: Record<string, THREE.IUniform> = {}, extra: Partial<THREE.ShaderMaterialParameters> = {}, zona: number = ZONA.ambas) =>
  new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: COMUN + FRAG[tipo], uniforms: { ...comunes, ...conZona(zona), ...propios }, ...extra });

/** Material liso o con patrón. `luz`: 'mundo' (lámparas de esa zona) o 'coche' (ventanas). */
export const base = (comunes: Comunes, hex: string, patron = 0, luz: 'mundo' | 'coche' = 'mundo', zona: number = ZONA.ambas, desp?: THREE.IUniform) =>
  material('BASE', comunes, { uColor: { value: lin(hex) }, uPatron: { value: patron }, uLuz: { value: luz === 'coche' ? 1 : 0 }, uDesp: desp ?? { value: 0 } }, { side: THREE.DoubleSide }, zona);

export const impreso = (comunes: Comunes, map: THREE.Texture, luz: 'mundo' | 'coche' = 'mundo', zona: number = ZONA.ambas, emis = 0) =>
  material('IMPRESO', comunes, { map: { value: map }, uLuz: { value: luz === 'coche' ? 1 : 0 }, uEmis: { value: emis }, uV: { value: new THREE.Vector2(1, 0) } }, { transparent: true }, zona);

export const emisor = (comunes: Comunes, map: THREE.IUniform<THREE.Texture>, emis: number, luz: 'mundo' | 'coche' = 'mundo', zona: number = ZONA.ambas) =>
  material('EMISOR', comunes, { map, uEmis: { value: emis }, uLuz: { value: luz === 'coche' ? 1 : 0 } }, {}, zona);

export const lampara = (comunes: Comunes, brillo: THREE.Vector3) => material('LAMPARA', comunes, { uBrillo: { value: brillo } });

const SUMA: Partial<THREE.ShaderMaterialParameters> = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide };
export const halo = (comunes: Comunes, brillo: THREE.Vector3) => material('HALO', comunes, { uBrillo: { value: brillo } }, SUMA);
export const rendija = (comunes: Comunes, k: THREE.IUniform<number>) => material('RENDIJA', comunes, { uK: k }, SUMA);

export type UniformesCristal = {
  uTam: THREE.IUniform<THREE.Vector2>;
  uEspuma: THREE.IUniform<number>;
  uAgua: THREE.IUniform<number>;
  uTierra: THREE.IUniform<number>;
  uTiras: THREE.IUniform<number>;
  uHueco: THREE.IUniform<number>;
  uSemilla: THREE.IUniform<number>;
  uLimpia: THREE.IUniform<number>;
  uSombra: THREE.IUniform<THREE.Vector4>;
  /** Palma y nudillos apoyados desde afuera: centro (m sobre el vidrio, desde la esquina a), escala, fuerza. */
  uPalma: THREE.IUniform<THREE.Vector4>;
  uNudo: THREE.IUniform<THREE.Vector4>;
  uMarco: THREE.IUniform<number>;
};
export const cristal = (comunes: Comunes, ancho: number, alto: number, semilla: number, limpia = 0, marco = 0) => {
  const u: UniformesCristal = {
    uTam: { value: new THREE.Vector2(ancho, alto) },
    uEspuma: { value: 0 },
    uAgua: { value: 0 },
    uTierra: { value: 0 },
    uTiras: { value: 0 },
    uHueco: { value: 0 },
    uSemilla: { value: semilla },
    uLimpia: { value: limpia },
    uSombra: { value: new THREE.Vector4(0, 0, 0, 0) },
    uPalma: { value: new THREE.Vector4(0, 0, 1, 0) },
    uNudo: { value: new THREE.Vector4(0, 0, 1, 0) },
    uMarco: { value: marco },
  };
  const m = material('CRISTAL', comunes, u as unknown as Record<string, THREE.IUniform>, { transparent: true, side: THREE.DoubleSide, depthWrite: false }, ZONA.ambas);
  return { m, u };
};

export const forro = (comunes: Comunes, hex: string) => {
  const uAbol = { value: Array.from({ length: MAX_ABOLLADURAS }, () => new THREE.Vector4()) };
  const m = new THREE.ShaderMaterial({
    vertexShader: VERT_FORRO,
    fragmentShader: COMUN + FRAG.FORRO,
    uniforms: { ...comunes, ...conZona(ZONA.ambas), uColor: { value: lin(hex) }, uAbol },
    side: THREE.DoubleSide,
  });
  return { m, uAbol };
};

export const tambor = (comunes: Comunes, map: THREE.Texture, ancho: number) => {
  const u = { map: { value: map }, uBlur: { value: 0 }, uLuzT: { value: 1 }, uAncho: { value: ancho } };
  const m = new THREE.ShaderMaterial({ vertexShader: VERT_TAMBOR, fragmentShader: COMUN + FRAG.TAMBOR, uniforms: { ...comunes, ...conZona(ZONA.ambas), ...u } });
  return { m, u };
};
