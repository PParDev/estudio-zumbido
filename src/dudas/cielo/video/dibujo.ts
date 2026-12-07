// El dibujo de gis en la banqueta (a los pies de Tilo): casita, arbolito, pasto, sol en una esquina y el cielo del
// dibujo, que se pinta de azul, luego una raya morada, al final todo violeta, la silueta gris de Tilo y su nube
// blanca. Es un lienzo 2D que se vuelve a pintar en cada cuadro como función del tiempo (sin estado entre cuadros).
import * as THREE from 'three';
import { clamp, rampa } from '../../_base/motor/curvas';
import { azares } from './luz';
import type { Estudio } from '../../_base/motor/toon';
import { R, T } from './tiempos';

/** Rectángulo del dibujo en el piso (metros). Arriba del dibujo = lejos de la cámara (−z). */
export const DIBUJO = { x0: -1.0, x1: 0.8, z0: 0.3, z1: 2.1 };
/** El cielo del dibujo. */
export const CIELO = { x0: -0.97, x1: 0.77, z0: 0.33, z1: 1.32 };
/** Donde se acuesta Tilo (sus pies; la cabeza queda hacia −z). */
export const ACOSTADO = { x: -0.22, z: 1.42 };

const PX = 1024;
const M = PX / (DIBUJO.x1 - DIBUJO.x0);
const cx = (x: number) => (x - DIBUJO.x0) * M;
const cz = (z: number) => (z - DIBUJO.z0) * M;

type Raya = { a: [number, number]; b: [number, number] };

/** Rayones de relleno de una región (en metros), ordenados para irse llenando de izquierda a derecha. */
const rayones = (x0: number, x1: number, z0: number, z1: number, paso: number, semilla: number, inclinacion = 0.35): Raya[] => {
  const r = azares(4000, semilla);
  const out: Raya[] = [];
  let i = 0;
  for (let x = x0 - (z1 - z0) * inclinacion; x < x1; x += paso) {
    const j = r[i++ % r.length] * 0.02;
    out.push({ a: [x + j, z1 + 0.01], b: [x + (z1 - z0) * inclinacion + j, z0 - 0.01] });
  }
  return out;
};

const AZUL = rayones(CIELO.x0, CIELO.x1, CIELO.z0, CIELO.z1, 0.028, 11);
const VIOLETA = rayones(CIELO.x0, CIELO.x1, CIELO.z0, CIELO.z1, 0.026, 23, -0.3);
/** Hasta dónde llega el azul (x) en cada momento del gancho: se acaba en T.azul. */
const azulHasta = (t: number) => -0.2 + 0.32 * rampa(t, 0, T.azul);

/** Silueta de Tilo acostado visto desde arriba (cabeza grande, remolino, brazos y piernas abiertos). */
const silueta = () => {
  const { x, z } = ACOSTADO;
  const p = new Path2D();
  const elipse = (ex: number, ez: number, rx: number, rz: number) => {
    p.moveTo(cx(ex + rx), cz(ez));
    p.ellipse(cx(ex), cz(ez), rx * M, rz * M, 0, 0, Math.PI * 2);
  };
  elipse(x, z - 0.76, 0.255, 0.235); // cabeza
  elipse(x, z - 0.36, 0.16, 0.2); // cuerpo
  elipse(x + 0.07, z - 1.04, 0.05, 0.06); // remolino (bolita)
  elipse(x - 0.03, z - 1.0, 0.035, 0.05);
  const brazo = (s: number) => {
    const a: [number, number] = [x + s * 0.12, z - 0.48];
    const b: [number, number] = [x + s * 0.36, z - 0.66];
    for (let k = 0; k <= 8; k++) {
      const u = k / 8;
      elipse(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 0.05, 0.05);
    }
  };
  const pierna = (s: number) => {
    const a: [number, number] = [x + s * 0.06, z - 0.22];
    const b: [number, number] = [x + s * 0.2, z - 0.02];
    for (let k = 0; k <= 6; k++) {
      const u = k / 6;
      elipse(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 0.055, 0.055);
    }
  };
  brazo(1);
  brazo(-1);
  pierna(1);
  pierna(-1);
  return p;
};

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG = /* glsl */ `
uniform sampler2D uMapa;
uniform vec3 uPapel;
uniform float uCongelado;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(uMapa, vUv);
  if (c.a < 0.02) discard;
  float lum = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
  vec3 papel = uPapel * (0.42 + 0.72 * sqrt(lum));
  gl_FragColor = vec4(mix(c.rgb, papel, uCongelado), c.a);
  #include <colorspace_fragment>
}`;

export const crearDibujo = (estudio: Estudio, padre: THREE.Object3D) => {
  const lienzo = document.createElement('canvas');
  lienzo.width = PX;
  lienzo.height = PX;
  const ctx = lienzo.getContext('2d') as CanvasRenderingContext2D;
  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    uniforms: { uMapa: { value: tex }, uPapel: estudio.u.uPapel, uCongelado: estudio.u.uCongelado },
  });
  const w = DIBUJO.x1 - DIBUJO.x0;
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(w, w), mat);
  plano.rotation.x = -Math.PI / 2;
  plano.position.set((DIBUJO.x0 + DIBUJO.x1) / 2, 0.003, (DIBUJO.z0 + DIBUJO.z1) / 2);
  plano.renderOrder = 1;
  padre.add(plano);

  // grano del gis: puntitos que se borran encima de todo lo pintado
  const grano = document.createElement('canvas');
  grano.width = PX;
  grano.height = PX;
  const g = grano.getContext('2d') as CanvasRenderingContext2D;
  const rg = azares(9000, 5);
  for (let i = 0; i < 4500; i++) {
    g.fillStyle = `rgba(0,0,0,${0.25 + rg[i * 2 % rg.length] * 0.5})`;
    g.fillRect(rg[i % rg.length] * PX, rg[(i * 7 + 3) % rg.length] * PX, 2 + (i % 3), 2);
  }
  const rg2 = azares(30000, 6);
  for (let i = 0; i < 14000; i++) {
    g.fillStyle = `rgba(0,0,0,${0.2 + rg2[(i * 3) % rg2.length] * 0.4})`;
    g.fillRect(rg2[(i * 2) % rg2.length] * PX, rg2[(i * 2 + 1) % rg2.length] * PX, 2, 2);
  }

  const raya = (c: string, ancho: number, puntos: Array<[number, number]>, alfa = 0.9) => {
    ctx.strokeStyle = c;
    ctx.globalAlpha = alfa;
    ctx.lineWidth = ancho * M;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    puntos.forEach(([x, z], i) => (i === 0 ? ctx.moveTo(cx(x), cz(z)) : ctx.lineTo(cx(x), cz(z))));
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  const rellenar = (lista: Raya[], hasta: number, c: string, ancho: number, recorte?: (x: number) => boolean) => {
    const n = Math.floor(lista.length * clamp(hasta));
    for (let i = 0; i < n; i++) {
      const { a, b } = lista[i];
      if (recorte && !recorte((a[0] + b[0]) / 2)) continue;
      raya(c, ancho, [a, b], 0.85);
    }
  };
  const recorteCielo = () => {
    ctx.beginPath();
    ctx.rect(cx(CIELO.x0), cz(CIELO.z0), (CIELO.x1 - CIELO.x0) * M, (CIELO.z1 - CIELO.z0) * M);
    ctx.clip();
  };
  const formaTilo = silueta();

  const pintar = (t: number) => {
    ctx.clearRect(0, 0, PX, PX);
    // cielo azul (a medias) y la raya morada del gancho
    ctx.save();
    recorteCielo();
    const hasta = azulHasta(t);
    AZUL.forEach(({ a, b }) => {
      if ((a[0] + b[0]) / 2 < hasta) raya('#4F8FE8', 0.034, [a, b], 0.85);
    });
    const kRaya = rampa(t, T.n2 + 0.5, T.n2 + 1.6);
    if (kRaya > 0) {
      const z0 = CIELO.z0 + 0.12;
      raya('#8F55E0', 0.05, [
        [0.15, z0],
        [0.15 + 0.5 * kRaya, z0 + 0.05 * kRaya],
      ]);
    }
    // remate: todo el cielo violeta a toda velocidad
    rellenar(VIOLETA, rampa(t, R.pinta, R.pintaFin), '#8F55E0', 0.036);
    ctx.restore();

    // sol dibujado en la esquina, casita, arbolito, pasto
    const sol: [number, number] = [-0.72, 0.56];
    ctx.fillStyle = '#FFD23C';
    ctx.beginPath();
    ctx.arc(cx(sol[0]), cz(sol[1]), 0.11 * M, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2 + 0.3;
      raya('#FFD23C', 0.022, [
        [sol[0] + Math.cos(a) * 0.15, sol[1] + Math.sin(a) * 0.15],
        [sol[0] + Math.cos(a) * 0.22, sol[1] + Math.sin(a) * 0.22],
      ]);
    }
    rayones(DIBUJO.x0 + 0.04, DIBUJO.x1 - 0.04, 1.78, 2.05, 0.03, 31, 0.15).forEach(({ a, b }) => raya('#4CC25E', 0.03, [a, b], 0.85));
    const c0 = 0.18;
    const c1 = 0.62;
    raya('#F7F4EC', 0.022, [
      [c0, 1.78],
      [c0, 1.47],
      [c1, 1.47],
      [c1, 1.78],
    ]);
    raya('#E5483E', 0.026, [
      [c0 - 0.06, 1.48],
      [(c0 + c1) / 2, 1.3],
      [c1 + 0.06, 1.48],
      [c0 - 0.06, 1.48],
    ]);
    raya('#E5483E', 0.022, [
      [0.35, 1.78],
      [0.35, 1.62],
      [0.45, 1.62],
      [0.45, 1.78],
    ]);
    raya('#FFD23C', 0.02, [
      [0.22, 1.53],
      [0.3, 1.53],
      [0.3, 1.6],
      [0.22, 1.6],
      [0.22, 1.53],
    ]);
    raya('#F7F4EC', 0.026, [
      [-0.55, 1.8],
      [-0.55, 1.55],
    ]);
    ctx.fillStyle = '#4CC25E';
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(cx(-0.55), cz(1.48), 0.1 * M, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // la silueta de Tilo: cemento que se asoma donde se acostó; luego se rellena de blanco (su nube)
    if (t > R.acuesta + 0.6) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fill(formaTilo);
      ctx.restore();
      const kb = rampa(t, R.rellena, R.rellenaFin);
      if (kb > 0) {
        ctx.save();
        ctx.clip(formaTilo);
        const n = Math.floor(BLANCO.length * kb);
        for (let i = 0; i < n; i++) raya('#FBFAF5', 0.04, [BLANCO[i].a, BLANCO[i].b], 0.95);
        ctx.restore();
        if (kb > 0.98) {
          // orilla azulita solo por fuera (se pinta la raya gruesa y encima el relleno)
          ctx.save();
          ctx.strokeStyle = '#A9C6EE';
          ctx.lineWidth = 0.04 * M;
          ctx.stroke(formaTilo);
          ctx.fillStyle = '#FBFAF5';
          ctx.fill(formaTilo);
          ctx.restore();
        }
      }
    }
    // grano
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(grano, 0, 0);
    ctx.restore();
    tex.needsUpdate = true;
  };
  const BLANCO = rayones(ACOSTADO.x - 0.45, ACOSTADO.x + 0.45, ACOSTADO.z - 1.1, ACOSTADO.z + 0.02, 0.03, 41, 0.3);

  return { plano, pintar };
};
