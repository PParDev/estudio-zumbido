// Luz del desván a oscuras: un material toon propio del video con la linterna como luz principal (cono con bandas),
// relleno azul de la lluvia, relámpago lento y el foco que regresa. El toon de la base no tiene luz de linterna; este es
// otro material con otro nombre (la base no se toca). También: haz con polvo, ventana con lluvia y la luz de Tilo.
import * as THREE from 'three';
import type { Estudio } from '../../_base/motor/toon';

export const crearLuces = () => ({
  uSpot: { value: new THREE.Vector3(0, 1, 0) },
  uSpotDir: { value: new THREE.Vector3(0, 0, -1) },
  /** coseno del cono interior y exterior */
  uSpotCos: { value: new THREE.Vector2(Math.cos(0.2), Math.cos(0.38)) },
  uSpotCol: { value: new THREE.Vector3(2.3, 1.75, 1.12) },
  uSpotOn: { value: 1 },
  /** multiplicador de la penumbra (lineal): morado-azul, nunca negro */
  uAmb: { value: new THREE.Vector3(0.06, 0.055, 0.13) },
  uDirAmb: { value: new THREE.Vector3(0.0, 0.55, 0.85).normalize() },
  uRelampago: { value: 0 },
  uFoco: { value: 0 },
  uFocoPos: { value: new THREE.Vector3(1.05, 1.95, -1.55) },
});
export type Luces = ReturnType<typeof crearLuces>;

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
uniform vec3 uColor, uColor2, uPapel;
uniform float uCongelado, uMundo, uTablas, uTablasZ, uPlano;
uniform vec3 uSpot, uSpotDir, uSpotCol, uAmb, uDirAmb, uFocoPos;
uniform vec2 uSpotCos;
uniform float uSpotOn, uRelampago, uFoco;
void main() {
  vec3 base = uColor;
  if (uTablas > 0.0) {
    float coord = uTablasZ > 0.5 ? vW.z : vW.x;
    float k = coord / uTablas;
    float id = floor(k);
    float f = fract(k);
    base = mod(id, 2.0) < 0.5 ? uColor : uColor2;
    base *= mix(1.0, 0.5, 1.0 - smoothstep(0.0, 0.05, f));
  }
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  float da = dot(n, normalize(uDirAmb));
  vec3 col = base * uAmb * mix(0.62, 1.0, smoothstep(-0.05, 0.05, da));
  // linterna: cono suave, bandas de caricatura y caída con la distancia
  vec3 dl = vW - uSpot;
  float dist = max(length(dl), 1e-3);
  vec3 ld = dl / dist;
  float cono = smoothstep(uSpotCos.y, uSpotCos.x, dot(ld, normalize(uSpotDir)));
  float lam = dot(n, -ld);
  float banda = 0.5 * smoothstep(-0.1, -0.02, lam) + 0.5 * smoothstep(0.3, 0.36, lam);
  float aten = 1.0 / (0.35 + 0.22 * dist * dist);
  col += base * uSpotCol * cono * banda * aten * uSpotOn;
  // el foco (cuando vuelve la luz): toon normal, cálido
  vec3 lf = normalize(uFocoPos - vW);
  float df = dot(n, lf);
  vec3 colF = mix(base * vec3(0.42, 0.36, 0.62), mix(base * vec3(0.76, 0.68, 0.86), base * vec3(1.04, 0.97, 0.86), smoothstep(0.28, 0.34, df)), smoothstep(-0.22, -0.16, df));
  col = mix(col, colF, uFoco);
  // relámpago lejano: azul suave
  col += base * vec3(0.22, 0.28, 0.55) * uRelampago * mix(0.5, 1.0, smoothstep(-0.05, 0.05, da));
  col = mix(col, base * (uAmb * 2.5 + vec3(uFoco)), uPlano);
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  vec3 papel = uPapel * (0.22 + 0.95 * sqrt(lum));
  col = mix(col, papel, uCongelado * uMundo);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export type OpcionesD = { color2?: string; tablas?: number; tablasZ?: boolean; plano?: boolean; lados?: THREE.Side; mundo?: boolean };

/** Material toon del desván (se congela con el mundo; la linterna y el foco lo alumbran). */
export const toonD = (estudio: Estudio, luces: Luces, hex: string, o: OpcionesD = {}) =>
  new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: o.lados ?? THREE.FrontSide,
    uniforms: {
      ...estudio.u,
      ...luces,
      uColor: { value: new THREE.Color(hex) },
      uColor2: { value: new THREE.Color(o.color2 ?? hex) },
      uTablas: { value: o.tablas ?? 0 },
      uTablasZ: { value: o.tablasZ ? 1 : 0 },
      uPlano: { value: o.plano ? 1 : 0 },
      uMundo: { value: o.mundo === false ? 0 : 1 },
    },
  });

/** Cuánto alumbra la linterna un punto (0–1), para lo que se ilumina a mano (el pelo, el polvo). */
export const enCono = (luces: Luces, p: THREE.Vector3) => {
  const d = p.clone().sub(luces.uSpot.value);
  const L = d.length();
  if (L < 1e-4) return 0;
  const c = d.divideScalar(L).dot(luces.uSpotDir.value);
  const [ci, co] = [luces.uSpotCos.value.x, luces.uSpotCos.value.y];
  const u = Math.min(1, Math.max(0, (c - co) / (ci - co)));
  return u * u * (3 - 2 * u) * luces.uSpotOn.value;
};

// ---------------------------------------------------------------- haz de la linterna

/** Cono aditivo con el vértice en el origen que apunta a +y (el grupo se orienta con la linterna). */
export const crearHaz = (largo: number, angulo: number) => {
  const r = largo * Math.tan(angulo);
  const geo = new THREE.ConeGeometry(r, largo, 40, 12, true);
  geo.translate(0, -largo / 2, 0);
  geo.rotateX(Math.PI); // vértice en 0, base en +y
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uOp: { value: 0.16 }, uLargo: { value: largo } },
    vertexShader: /* glsl */ `
      varying float vH; varying float vF;
      uniform float uLargo;
      void main() {
        vH = position.y / uLargo;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 nv = normalize(normalMatrix * normal);
        vF = abs(dot(nv, normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vH; varying float vF;
      uniform float uOp;
      void main() {
        float a = uOp * pow(1.0 - vH, 1.6) * smoothstep(0.0, 0.08, vH) * pow(vF, 1.4);
        gl_FragColor = vec4(vec3(1.0, 0.82, 0.55) * a, a);
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.userData.sinContorno = true;
  m.renderOrder = 5;
  return { malla: m, mat };
};

/** Polvo que flota: puntos que solo brillan dentro del cono de la linterna. */
export const crearPolvo = (luces: Luces, n: number, caja: [number, number, number, number, number, number], semilla = 1) => {
  const pos = new Float32Array(n * 3);
  const fase = new Float32Array(n);
  let s = semilla * 9301 + 49297;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < n; i++) {
    pos[i * 3] = caja[0] + rnd() * (caja[1] - caja[0]);
    pos[i * 3 + 1] = caja[2] + rnd() * (caja[3] - caja[2]);
    pos[i * 3 + 2] = caja[4] + rnd() * (caja[5] - caja[4]);
    fase[i] = rnd() * 6.283;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('fase', new THREE.BufferAttribute(fase, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { ...luces, uT: { value: 0 }, uAlto: { value: 1920 } },
    vertexShader: /* glsl */ `
      attribute float fase;
      uniform float uT, uAlto, uSpotOn;
      uniform vec3 uSpot, uSpotDir;
      uniform vec2 uSpotCos;
      varying float vA;
      void main() {
        vec3 p = position + vec3(sin(uT * 0.21 + fase) * 0.12, sin(uT * 0.13 + fase * 1.7) * 0.1, cos(uT * 0.17 + fase) * 0.12);
        vec3 d = p - uSpot;
        float L = max(length(d), 1e-3);
        float c = smoothstep(uSpotCos.y, uSpotCos.x, dot(d / L, normalize(uSpotDir)));
        vA = c * uSpotOn * (0.55 + 0.45 * sin(uT * 1.3 + fase * 3.0)) / (0.6 + 0.3 * L * L);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uAlto * 0.0045 / max(0.2, -mv.z) * (0.6 + 0.4 * fract(fase));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float a = (1.0 - smoothstep(0.2, 1.0, r)) * vA;
        gl_FragColor = vec4(vec3(1.0, 0.88, 0.66) * a, a);
      }`,
  });
  const puntos = new THREE.Points(geo, mat);
  puntos.frustumCulled = false;
  puntos.renderOrder = 6;
  return { puntos, mat };
};

// ---------------------------------------------------------------- tragaluz con lluvia

export const crearVidrioLluvia = (luces: Luces, radio: number) => {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uRelampago: luces.uRelampago, uCongelado: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uT, uRelampago, uCongelado;
      float h(float x) { return fract(sin(x * 127.1) * 43758.5453); }
      void main() {
        vec3 col = mix(vec3(0.020, 0.032, 0.085), vec3(0.045, 0.07, 0.16), vUv.y);
        float gotas = 0.0;
        for (int i = 0; i < 3; i++) {
          float fi = float(i);
          float cols = 9.0 + fi * 5.0;
          float c = floor(vUv.x * cols);
          float x = fract(vUv.x * cols) - 0.5;
          float v = 0.25 + h(c + fi * 17.0) * 0.35;
          float y = fract(vUv.y * (1.2 + fi * 0.5) + uT * v + h(c * 3.1 + fi));
          float cuerpo = smoothstep(0.08, 0.0, abs(x + 0.08 * sin(vUv.y * 9.0 + c))) * smoothstep(0.0, 0.05, y) * (1.0 - smoothstep(0.05, 0.4, y));
          gotas += cuerpo * (0.6 - fi * 0.15);
        }
        col += vec3(0.10, 0.15, 0.26) * gotas;
        col += vec3(0.30, 0.38, 0.62) * uRelampago;
        float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = mix(col, vec3(lum) * vec3(0.9, 0.95, 1.1), uCongelado * 0.7);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.CircleGeometry(radio, 48), mat);
  m.userData.sinContorno = true;
  return { malla: m, mat };
};

// ---------------------------------------------------------------- luz de Tilo

/** Tilo a oscuras sigue legible: luz cálida tenue de frente, sombras moradas. `abajo` = linterna bajo la barbilla. */
export const luzTilo = (estudio: Estudio, foco: number, abajo: number, relampago: number) => {
  const u = estudio.u;
  const k = 0.82 + 0.18 * foco + 0.1 * relampago;
  u.uTinte.value.set(1.0 * k, 0.9 * k, 0.76 * k + 0.1 * relampago);
  u.uMedio.value.set(0.6 + 0.14 * foco, 0.52 + 0.16 * foco, 0.78 + 0.1 * foco);
  u.uSombra.value.set(0.3 + 0.12 * foco, 0.26 + 0.1 * foco, 0.56 + 0.1 * foco);
  const arriba = new THREE.Vector3(-0.45, 0.8, 0.7).normalize();
  const frente = new THREE.Vector3(-0.35, 0.3, 0.9).normalize();
  const bajo = new THREE.Vector3(0.0, -0.75, 0.66).normalize();
  const d = frente.clone().lerp(arriba, foco).lerp(bajo, abajo).normalize();
  u.uLuz.value.copy(d);
};
