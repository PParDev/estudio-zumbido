// Materiales del motor de caricatura de `dudas`:
//   toon       sombreado plano por bandas (luz, medio tono, sombra) con la sombra que tira a morado/azul, brillo de
//              vinil opcional, cuadrícula opcional (piso) y congelado (el mundo pierde color hacia tono papel)
//   contorno   casco invertido: la malla se infla en espacio de pantalla un grosor fijo en píxeles y se pinta solo por
//              detrás, así el contorno no cambia con la distancia ni se rompe en las esquinas (usa normales suavizadas)
//   noche      (nuevo en luz-apagada) luz apagada: todo baja a azul noche con un filo de luna en Tilo; `uNocheK` por
//              material dice cuánto le afecta (0 = los ojos de Tilo, siempre blancos) y `uLuna` aclara su silueta
//   sombra     sombra de contacto: mancha suave bajo pies y objetos
// Los colores se dan en sRGB (como en la biblia) y se trabaja en lineal; el shader convierte a la salida.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type Estudio = ReturnType<typeof crearEstudio>;

/** Luz de estudio cálida y uniformes que comparten todos los materiales de una escena. */
export const crearEstudio = (ancho: number, alto: number) => {
  const u = {
    // dirección hacia la luz principal (arriba, al frente y a la izquierda)
    uLuz: { value: new THREE.Vector3(-0.5, 0.85, 0.65).normalize() },
    // multiplicadores (en lineal) del medio tono y la sombra: tiran a morado/azul, nunca a negro
    uMedio: { value: new THREE.Vector3(0.74, 0.68, 0.88) },
    uSombra: { value: new THREE.Vector3(0.42, 0.36, 0.66) },
    // tinte de la luz (cálida, casi neutra para no cambiar los colores de la biblia)
    uTinte: { value: new THREE.Vector3(1.0, 0.985, 0.955) },
    uCongelado: { value: 0 },
    // 0 = luz prendida, 1 = apagada
    uNoche: { value: 0 },
    uPapel: { value: new THREE.Color('#B09A76') },
    uRes: { value: new THREE.Vector2(ancho, alto) },
  };
  return { u };
};

const VERT = /* glsl */ `
varying vec3 vN;
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
varying vec3 vN;
varying vec3 vW;
uniform vec3 uColor, uColor2, uLuz, uMedio, uSombra, uTinte, uPapel;
uniform vec3 uLuna;
uniform float uCuadro, uBrillo, uPlano, uCongelado, uMundo, uUmbral1, uUmbral2, uNoche, uNocheK;

void main() {
  vec3 base = uColor;
  if (uCuadro > 0.0) {
    vec2 c = floor(vW.xz / uCuadro);
    base = mod(c.x + c.y, 2.0) < 0.5 ? uColor : uColor2;
  }
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  vec3 l = normalize(uLuz);
  float d = dot(n, l);
  float fw = max(fwidth(d), 0.002);
  float luz = smoothstep(uUmbral1 - fw, uUmbral1 + fw, d);
  float medio = smoothstep(uUmbral2 - fw, uUmbral2 + fw, d);
  vec3 col = mix(base * uSombra, mix(base * uMedio, base * uTinte, luz), medio);
  // brillo de vinil: una mancha dura
  if (uBrillo > 0.0) {
    vec3 v = normalize(cameraPosition - vW);
    float s = pow(max(dot(n, normalize(l + v)), 0.0), 70.0);
    float fs = max(fwidth(s), 0.002);
    col = mix(col, vec3(1.0, 0.98, 0.94), smoothstep(0.55 - fs, 0.55 + fs, s) * uBrillo);
  }
  col = mix(col, base, uPlano);
  // congelado: el mundo pierde color hacia el tono papel (conserva las bandas por su luminancia)
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  vec3 papel = uPapel * (0.42 + 0.72 * sqrt(lum));
  col = mix(col, papel, uCongelado * uMundo);
  // luz apagada: azul noche, con un filo de luna en lo que no es mundo (Tilo)
  if (uNoche > 0.0) {
    float filo = 1.0 - abs(dot(n, normalize(cameraPosition - vW)));
    vec3 noche = col * vec3(0.026, 0.037, 0.098) + vec3(0.002, 0.003, 0.012) + uLuna;
    noche += (1.0 - uMundo) * (1.0 - uPlano) * smoothstep(0.62, 0.68, filo) * vec3(0.014, 0.026, 0.08);
    col = mix(col, noche, uNoche * uNocheK);
  }
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export type OpcionesToon = {
  /** es parte del mundo (se congela); Tilo y lo que deba seguir a color: false */
  mundo?: boolean;
  /** brillo de vinil (0–1) */
  brillo?: number;
  /** sin sombreado (ventanas, cielo) */
  plano?: boolean;
  /** cuadrícula en planta (piso): tamaño del cuadro y segundo color */
  cuadro?: number;
  color2?: string;
  /** umbrales de las bandas (dot(n, luz)): luz/medio y medio/sombra */
  umbrales?: [number, number];
  lados?: THREE.Side;
  /** cuánto lo oscurece la luz apagada (1 = todo; 0 = nada) */
  noche?: number;
  /** luz propia que se le suma a oscuras (color en hex) */
  luna?: string;
};

export const toon = (estudio: Estudio, hex: string, o: OpcionesToon = {}) =>
  new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: o.lados ?? THREE.FrontSide,
    uniforms: {
      ...estudio.u,
      uColor: { value: new THREE.Color(hex) },
      uColor2: { value: new THREE.Color(o.color2 ?? hex) },
      uCuadro: { value: o.cuadro ?? 0 },
      uBrillo: { value: o.brillo ?? 0 },
      uPlano: { value: o.plano ? 1 : 0 },
      uMundo: { value: o.mundo === false ? 0 : 1 },
      uNocheK: { value: o.noche ?? 1 },
      uLuna: { value: new THREE.Color(o.luna ?? '#000000') },
      uUmbral1: { value: o.umbrales?.[0] ?? 0.32 },
      uUmbral2: { value: o.umbrales?.[1] ?? -0.18 },
    },
  });

// ---------------------------------------------------------------- contorno (casco invertido)

const VERT_CONTORNO = /* glsl */ `
uniform float uGrosor;
uniform vec2 uRes;
void main() {
  vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vec3 nv = normalize(normalMatrix * normal);
  vec2 nc = (projectionMatrix * vec4(nv, 0.0)).xy * uRes;
  float L = length(nc);
  vec2 dir = L > 1e-6 ? nc / L : vec2(0.0);
  clip.xy += dir * uGrosor * 2.0 / uRes * clip.w;
  gl_Position = clip;
}`;

const FRAG_CONTORNO = /* glsl */ `
uniform vec3 uColor, uPapel, uLuna;
uniform float uCongelado, uMundo, uNoche;
void main() {
  vec3 col = mix(uColor, uPapel * 0.32, uCongelado * uMundo);
  col = mix(col, vec3(0.0012, 0.0015, 0.005) + uLuna, uNoche);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export const COLOR_CONTORNO = '#17121C';

export const materialContorno = (estudio: Estudio, grosorPx: number, mundo = true, luna = '#000000') =>
  new THREE.ShaderMaterial({
    vertexShader: VERT_CONTORNO,
    fragmentShader: FRAG_CONTORNO,
    side: THREE.BackSide,
    uniforms: {
      uRes: estudio.u.uRes,
      uPapel: estudio.u.uPapel,
      uCongelado: estudio.u.uCongelado,
      uNoche: estudio.u.uNoche,
      uLuna: { value: new THREE.Color(luna) },
      uGrosor: { value: grosorPx },
      uColor: { value: new THREE.Color(COLOR_CONTORNO) },
      uMundo: { value: mundo ? 1 : 0 },
    },
  });

const suavizadas = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();

/** Geometría con normales promediadas por posición (para que el casco no se abra en las aristas). */
export const geometriaSuave = (geo: THREE.BufferGeometry) => {
  if (geo.userData.dinamica) return geo; // la que cambia cada cuadro ya trae normales suaves
  const ya = suavizadas.get(geo);
  if (ya) return ya;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', geo.getAttribute('position').clone());
  if (geo.index) g.setIndex(geo.index.clone());
  const m = mergeVertices(g, 1e-4);
  m.computeVertexNormals();
  suavizadas.set(geo, m);
  return m;
};

/** Pone contorno a todas las mallas bajo `raiz` (salvo las marcadas con userData.sinContorno). */
export const ponerContorno = (raiz: THREE.Object3D, material: THREE.ShaderMaterial) => {
  const mallas: THREE.Mesh[] = [];
  raiz.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && !o.userData.sinContorno && !o.userData.esContorno) mallas.push(o as THREE.Mesh);
  });
  for (const m of mallas) {
    const casco = new THREE.Mesh(geometriaSuave(m.geometry), material);
    casco.userData.esContorno = true;
    casco.renderOrder = m.renderOrder;
    m.add(casco);
  }
};

// ---------------------------------------------------------------- sombra de contacto

const FRAG_SOMBRA = /* glsl */ `
varying vec2 vUv;
uniform vec3 uColor, uPapel;
uniform float uOpac, uCongelado, uNoche;
void main() {
  float r = length(vUv - 0.5) * 2.0;
  float a = (1.0 - smoothstep(0.35, 1.0, r)) * uOpac;
  vec3 col = mix(uColor, uPapel * 0.45, uCongelado);
  col = mix(col, vec3(0.002, 0.003, 0.01), uNoche);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`;

/** Mancha de sombra (plano horizontal de 1 × 1, se escala con la malla). */
export const sombraContacto = (estudio: Estudio, opacidad = 0.42) => {
  const mat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: FRAG_SOMBRA,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: {
      uColor: { value: new THREE.Color('#3B2C5E') },
      uPapel: estudio.u.uPapel,
      uCongelado: estudio.u.uCongelado,
      uNoche: estudio.u.uNoche,
      uOpac: { value: opacidad },
    },
  });
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.userData.sinContorno = true;
  m.renderOrder = 1;
  return m;
};
