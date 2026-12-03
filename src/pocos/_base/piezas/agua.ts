// Partículas para el ambiente de agua (ver ../CATALOGO.md). Todo sale del segundo de la historia, sin estado entre cuadros.
import * as THREE from 'three';
import { ADITIVO, type Comunes, type Materiales } from '../materiales';
import { GLSL_AGUA } from '../ambientes/agua';
import { mezcla } from '../tiempos';
import { mulberry, type V3 } from '../util';

const VERT_NIEVE = /* glsl */ `
${GLSL_AGUA}
uniform float uCaja;
attribute vec4 aDato;
varying vec3 vC;
void main() {
  float L = uCaja;
  vec3 d = vec3(0.05 * sin(uT * 0.3 + aDato.x * 40.0) + 0.03 * uT, -0.045 * uT * (0.6 + aDato.y), 0.05 * cos(uT * 0.27 + aDato.y * 40.0));
  vec3 p = position + d;
  p = mod(p - uCam + L * 0.5, L) - L * 0.5 + uCam;
  float l = length(p - uCam);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float r = 0.0026 + 0.006 * aDato.z * aDato.z;
  gl_PointSize = clamp(r * 1074.0 / max(-mv.z, 0.05), 1.2, 16.0);
  vC = casco(p) * 3.2 * exp(-ABS * l) * smoothstep(0.22, 0.6, l) * (0.35 + 0.65 * aDato.w);
}`;
const FRAG_NIEVE = /* glsl */ `
varying vec3 vC;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float k = 1.0 - smoothstep(0.25, 1.0, r);
  if (k <= 0.0) discard;
  gl_FragColor = vec4(vC * k, 1.0);
}`;

/** Nieve marina: polvo que flota en un cubo de `caja` metros alrededor de la cámara y brilla con la lámpara. */
export const nieveMarina = (c: Comunes, o: { n?: number; caja?: number; azar?: () => number } = {}) => {
  const n = o.n ?? 3200;
  const caja = o.caja ?? 7;
  const azar = o.azar ?? mulberry(7);
  const geo = new THREE.BufferGeometry();
  const p = new Float32Array(n * 3);
  const d = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) p[i * 3 + k] = azar() * caja;
    for (let k = 0; k < 4; k++) d[i * 4 + k] = azar();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  geo.setAttribute('aDato', new THREE.BufferAttribute(d, 4));
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT_NIEVE, fragmentShader: FRAG_NIEVE, uniforms: { ...c, uCaja: { value: caja } }, ...ADITIVO });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return { malla: pts, mat };
};

const M = new THREE.Matrix4();
const V = new THREE.Vector3();
const S = new THREE.Vector3();
const Q0 = new THREE.Quaternion();
const ocultar = (im: THREE.InstancedMesh, i: number) => im.setMatrixAt(i, M.makeScale(0, 0, 0));
const datos = (n: number) => {
  const r = mulberry(99);
  return Array.from({ length: n }, () => [r(), r(), r(), r(), r()]);
};

/** Burbujas que exhalas cada `periodo` segundos a los lados del casco y suben. `origen(te, lado, d)`: de dónde sale cada
 *  una (mundo) en el segundo te; d son azares 0–1. `desde`: cuándo entras al agua. */
export const burbujas = (mats: Materiales, c: Comunes, o: { base: number; desde: number; periodo?: number; porSoplo?: number; soplos?: number; origen: (te: number, lado: -1 | 1, d: number[]) => V3 }) => {
  const periodo = o.periodo ?? 3.7;
  const por = o.porSoplo ?? 64;
  const soplos = o.soplos ?? 4;
  const mat = mats.material('BURBUJA', c, {}, ADITIVO);
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), mat, por * soplos);
  im.frustumCulled = false;
  const D = datos(por * 8);
  return {
    malla: im,
    mat,
    actualizar: (t: number) => {
      const n = Math.floor((t - o.base) / periodo);
      for (let s = 0; s < soplos; s++) {
        const k = n - s;
        const t0 = o.base + k * periodo;
        for (let j = 0; j < por; j++) {
          const i = s * por + j;
          const d = D[(((k % 8) + 8) % 8) * por + j];
          const te = Math.max(o.desde, t0 + 1.2 * d[0]);
          const edad = t - te;
          if (k < 0 || edad <= 0 || edad > 11) {
            ocultar(im, i);
            continue;
          }
          const p = o.origen(te, j % 2 ? 1 : -1, d);
          const r = 0.004 + 0.015 * d[4] * d[4];
          const sube = (0.34 + 0.22 * Math.sqrt(r / 0.02)) * edad;
          const w = 0.03 + 0.05 * Math.min(1, edad * 0.4);
          V.set(p[0] + w * Math.sin(edad * 4.2 + d[1] * 20) + 0.05 * edad * (d[2] - 0.5), p[1] + sube, p[2] + w * Math.cos(edad * 3.7 + d[3] * 20) + 0.05 * edad * (d[0] - 0.5));
          S.set(r * 1.1, r * (0.82 + 0.1 * Math.sin(edad * 9 + j)), r * 1.1);
          im.setMatrixAt(i, M.compose(V, Q0, S));
        }
      }
      im.instanceMatrix.needsUpdate = true;
    },
  };
};

/** Nube corta (vapor del puño, polvo del fondo): `n` bolas que salen de `origen` durante `dura` s y viven `vida` s. */
export const nube = (mats: Materiales, c: Comunes, o: { n: number; color: V3; t0: number; dura: number; vida: number; origen: (te: number) => V3; vel: (d: number[]) => V3; r0: number; r1: number }) => {
  const mat = mats.material('VAPOR', c, { uColor: { value: new THREE.Vector3(...o.color) } }, ADITIVO);
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), mat, o.n);
  im.frustumCulled = false;
  const D = datos(o.n);
  const col = new THREE.Color(1, 1, 1);
  for (let i = 0; i < o.n; i++) im.setColorAt(i, col);
  return {
    malla: im,
    mat,
    actualizar: (t: number) => {
      for (let i = 0; i < o.n; i++) {
        const d = D[i];
        const te = o.t0 + o.dura * (i / o.n);
        const e = t - te;
        if (t < o.t0 || e <= 0 || e > o.vida) {
          ocultar(im, i);
          continue;
        }
        const p = o.origen(te);
        const v = o.vel(d);
        const fr = (1 - Math.exp(-e * 1.6)) / 1.6;
        V.set(p[0] + v[0] * fr, p[1] + v[1] * fr, p[2] + v[2] * fr);
        const r = mezcla(o.r0, o.r1, Math.sqrt(e / o.vida)) * (0.6 + 0.8 * d[4]);
        S.set(r, r, r);
        im.setMatrixAt(i, M.compose(V, Q0, S));
        const a = Math.min(1, e * 5) * (1 - e / o.vida);
        im.setColorAt(i, col.setRGB(a, a, a));
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    },
  };
};
