// Ayudantes chicos de este video (curvas, texturas de brillo). Todo función pura.
import * as THREE from 'three';

export type P3 = [number, number, number];

export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const rp = (t: number, a: number, b: number) => (b === a ? (t >= b ? 1 : 0) : cl((t - a) / (b - a)));
export const sv = (u: number) => u * u * (3 - 2 * u);
export const mx = (a: number, b: number, u: number) => a + (b - a) * u;
export const mx3 = (a: P3, b: P3, u: number): P3 => [mx(a[0], b[0], u), mx(a[1], b[1], u), mx(a[2], b[2], u)];
/** rampa suave de a a b */
export const rs = (t: number, a: number, b: number) => sv(rp(t, a, b));

/** pista de números: [[t, v], …] con interpolación suave */
export const pista = (claves: [number, number][], t: number) => {
  if (t <= claves[0][0]) return claves[0][1];
  for (let i = 1; i < claves.length; i++) {
    if (t <= claves[i][0]) {
      const [t0, v0] = claves[i - 1];
      const [t1, v1] = claves[i];
      return mx(v0, v1, sv(rp(t, t0, t1)));
    }
  }
  return claves[claves.length - 1][1];
};

export const pista3 = (claves: [number, P3][], t: number): P3 => {
  if (t <= claves[0][0]) return claves[0][1];
  for (let i = 1; i < claves.length; i++) {
    if (t <= claves[i][0]) {
      const [t0, v0] = claves[i - 1];
      const [t1, v1] = claves[i];
      return mx3(v0, v1, sv(rp(t, t0, t1)));
    }
  }
  return claves[claves.length - 1][1];
};

/** azar fijo por semilla */
export const azar = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** textura de brillo radial (para halos, charcos de luz y viñeta) */
export const texturaRadial = (paradas: [number, string][], tam = 256) => {
  const c = document.createElement('canvas');
  c.width = tam;
  c.height = tam;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(tam / 2, tam / 2, 0, tam / 2, tam / 2, tam / 2);
  paradas.forEach(([p, col]) => gr.addColorStop(p, col));
  g.fillStyle = gr;
  g.fillRect(0, 0, tam, tam);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
};

export const halo = (tx: THREE.Texture, color: string, tam: number, op: number, aditivo = true) => {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(tam, tam),
    new THREE.MeshBasicMaterial({
      map: tx,
      color,
      transparent: true,
      opacity: op,
      depthWrite: false,
      blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending,
      toneMapped: false,
    }),
  );
  return m;
};
