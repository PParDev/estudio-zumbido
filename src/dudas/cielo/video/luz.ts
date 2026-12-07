// Lo que se vuelve cosa en el congelado: el rayo sólido, el prisma, los seis listones de luz (que se levantan como
// ondas), las ondas sueltas, el aire (puntitos de gis), las chispitas, la ventana sin aire, las barras del ojo, los
// vasitos (conos) y los cuadritos de la igualdad. Todo se pone en su lugar como función del tiempo.
import * as THREE from 'three';
import { azar, clamp, rampa, type V3 } from '../../_base/motor/curvas';

/** n números de azar deterministas en [0, 1). */
export const azares = (n: number, semilla: number) => Array.from({ length: n }, (_, i) => azar(i, semilla));

export const COLORES = ['#FF4B45', '#FF9A33', '#FFE03D', '#57D36A', '#3D86FF', '#9C5CFF'];
export const AZUL_LUZ = COLORES[4];
export const VIOLETA_LUZ = COLORES[5];

// ── rayo de sol sólido ────────────────────────────────────────────────────────────────────────────────────────────
/** El rayo baja de la copa (A, metida en las hojas) al dibujo (F). */
export const RAYO = { A: [0.98, 2.32, -0.28] as V3, F: [0.4, 0, 0.62] as V3, r: 0.085 };

const VERT_VIDRIO = /* glsl */ `
varying vec3 vN;
varying vec3 vV;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG_VIDRIO = /* glsl */ `
uniform vec3 uCentro, uBorde;
uniform float uOp, uRim;
varying vec3 vN;
varying vec3 vV;
void main() {
  float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  vec3 col = mix(uCentro, uBorde, smoothstep(0.35, 0.8, f));
  float a = uOp * mix(0.75, 1.0, f);
  if (f > uRim) { col = vec3(0.09, 0.07, 0.11); a = uOp > 0.05 ? 1.0 : 0.0; }
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`;
const vidrio = (centro: string, borde: string, op: number, rim: number) =>
  new THREE.ShaderMaterial({
    vertexShader: VERT_VIDRIO,
    fragmentShader: FRAG_VIDRIO,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uCentro: { value: new THREE.Color(centro) },
      uBorde: { value: new THREE.Color(borde) },
      uOp: { value: op },
      uRim: { value: rim },
    },
  });

export const crearRayo = (padre: THREE.Object3D) => {
  const A = new THREE.Vector3(...RAYO.A);
  const F = new THREE.Vector3(...RAYO.F);
  const largo = A.distanceTo(F);
  const geo = new THREE.CylinderGeometry(RAYO.r, RAYO.r, largo, 28, 1, true);
  geo.translate(0, largo / 2, 0);
  const mat = vidrio('#FFFDF2', '#E9F1FF', 0.88, 0.93);
  const rayo = new THREE.Mesh(geo, mat);
  rayo.position.copy(F);
  rayo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), A.clone().sub(F).normalize());
  rayo.renderOrder = 5;
  padre.add(rayo);
  // la mancha de luz en el piso (antes y después del congelado es solo esto)
  const mancha = new THREE.Mesh(
    new THREE.CircleGeometry(0.12, 32),
    new THREE.MeshBasicMaterial({ color: '#FFF6D8', transparent: true, opacity: 0.75, depthWrite: false }),
  );
  mancha.rotation.x = -Math.PI / 2;
  mancha.scale.set(1.25, 0.85, 1);
  mancha.renderOrder = 3;
  padre.add(mancha);
  /** k: 0 mancha, 1 rayo completo. p: dónde está la mancha. */
  const poner = (k: number, p: V3) => {
    rayo.visible = k > 0.002;
    rayo.scale.set(1, Math.max(0.001, k), 1);
    mancha.position.set(p[0], 0.007, p[2]);
  };
  return { rayo, mancha, poner, punto: (y: number): V3 => {
    const u = y / (A.y - F.y);
    return [F.x + (A.x - F.x) * u, y, F.z + (A.z - F.z) * u];
  } };
};

// ── prisma de vidrio ──────────────────────────────────────────────────────────────────────────────────────────────
export const PRISMA = { r: 0.31, alto: 0.38 };
export const crearPrisma = (padre: THREE.Object3D) => {
  const g = new THREE.Group();
  padre.add(g);
  const geo = new THREE.CylinderGeometry(PRISMA.r, PRISMA.r, PRISMA.alto, 3, 1);
  geo.translate(0, PRISMA.alto / 2, 0);
  const m = new THREE.Mesh(geo, vidrio('#DDF3FF', '#9FD0EE', 0.42, 2));
  m.rotation.y = Math.PI / 2; // una arista hacia +x; cara plana hacia −x (donde empuja Tilo)
  m.renderOrder = 6;
  g.add(m);
  /** aristas del prisma en coordenadas del grupo (para el gis) */
  const v = [0, 1, 2].map((i) => {
    const a = (i / 3) * Math.PI * 2;
    // vértice del cilindro: (r sin a, ·, r cos a); girado 90° en y → (r cos a, ·, −r sin a)
    return [PRISMA.r * Math.cos(a), PRISMA.r * -Math.sin(a)] as [number, number];
  });
  const aristas: V3[][] = [];
  for (let i = 0; i < 3; i++) {
    const [x0, z0] = v[i];
    const [x1, z1] = v[(i + 1) % 3];
    aristas.push([[x0, 0.005, z0], [x1, 0.005, z1]]);
    aristas.push([[x0, PRISMA.alto, z0], [x1, PRISMA.alto, z1]]);
    aristas.push([[x0, 0.005, z0], [x0, PRISMA.alto, z0]]);
  }
  const material = m.material as THREE.ShaderMaterial;
  return { grupo: g, malla: m, aristas, opacidad: (k: number) => (material.uniforms.uOp.value = 0.42 * k) };
};

// ── listones de luz ───────────────────────────────────────────────────────────────────────────────────────────────
/** Abanico: sale del prisma hacia −x, sobre la banqueta. Ángulo en el plano xz (0 = +x, 90 = +z). */
export const ABANICO = {
  O: [0.22, 0.012, 0.62] as V3,
  angulos: [150, 159, 168, 177, 186, 196],
  largo: 1.62,
  ancho: [0.15, 0.15, 0.15, 0.15, 0.15, 0.112],
  opacidad: [0.82, 0.82, 0.82, 0.82, 0.8, 0.6],
};
export const finListon = (i: number, s = 1): V3 => {
  const a = (ABANICO.angulos[i] * Math.PI) / 180;
  const L = ABANICO.largo * s;
  return [ABANICO.O[0] + Math.cos(a) * L, ABANICO.O[1], ABANICO.O[2] + Math.sin(a) * L];
};

export type EstadoListon = {
  /** cuánto del listón existe (0–1, crece del prisma hacia afuera) */
  sale: number;
  /** 0 en el piso, 1 levantado hasta la mano */
  alza: number;
  mano: V3;
  /** onda: amplitud (m), largo de onda (m), frecuencia (Hz), tiempo */
  amp: number;
  lambda: number;
  frec: number;
  t: number;
  op: number;
};

const N_SEG = 90;
export const crearListones = (padre: THREE.Object3D) =>
  COLORES.map((c, i) => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array((N_SEG + 1) * 2 * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const idx: number[] = [];
    for (let k = 0; k < N_SEG; k++) {
      const a = k * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    geo.setIndex(idx);
    const mat = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: ABANICO.opacidad[i], side: THREE.DoubleSide, depthWrite: false });
    const m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false;
    m.renderOrder = 4 + i * 0.01;
    padre.add(m);
    const a = (ABANICO.angulos[i] * Math.PI) / 180;
    const d = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const lado = new THREE.Vector3(-d.z, 0, d.x);
    const poner = (e: EstadoListon) => {
      m.visible = e.sale > 0.002 && e.op > 0.01;
      mat.opacity = ABANICO.opacidad[i] * e.op;
      const fin = new THREE.Vector3(...finListon(i));
      const mano = new THREE.Vector3(...e.mano);
      for (let k = 0; k <= N_SEG; k++) {
        const s = (k / N_SEG) * e.sale;
        const p = new THREE.Vector3(...ABANICO.O).addScaledVector(d, s * ABANICO.largo);
        p.y = 0.012 + i * 0.0015;
        // levantado: de s = 0.35 a la punta sube hasta la mano y ondula
        const ks = clamp((s - 0.3) / 0.7);
        const kk = ks * ks * (3 - 2 * ks) * e.alza;
        p.addScaledVector(mano.clone().sub(fin), kk);
        const fase = (s * ABANICO.largo) / e.lambda - e.frec * e.t;
        p.y += e.amp * kk * Math.sin(fase * Math.PI * 2) * (1 - Math.max(0, (s - 0.96) / 0.04));
        const w = (0.25 + 0.75 * s) * ABANICO.ancho[i] * 0.5;
        pos.set([p.x + lado.x * w, p.y, p.z + lado.z * w], k * 6);
        pos.set([p.x - lado.x * w, p.y + kk * w * 0.0, p.z - lado.z * w], k * 6 + 3);
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeBoundingSphere();
    };
    return { malla: m, poner };
  });

// ── ondas sueltas en el aire (N7) ─────────────────────────────────────────────────────────────────────────────────
export type Onda = { color: string; y: number; z: number; amp: number; lambda: number; largo: number; grueso: number };
export const crearOnda = (padre: THREE.Object3D, o: Onda) => {
  const n = 160;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array((n + 1) * 2 * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const idx: number[] = [];
  for (let k = 0; k < n; k++) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
  geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ color: o.color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  m.renderOrder = 7;
  padre.add(m);
  /** cabeza: x de la punta; cola: largo visible; tt: tiempo para la fase */
  const poner = (cabeza: number, largo: number, op: number) => {
    m.visible = largo > 0.01 && op > 0.01;
    mat.opacity = 0.9 * op;
    for (let k = 0; k <= n; k++) {
      const x = cabeza - largo + (k / n) * largo;
      const env = Math.min(1, (k / n) * 6, ((n - k) / n) * 6);
      const y = o.y + o.amp * env * Math.sin(((x - cabeza) / o.lambda) * Math.PI * 2);
      const dy = Math.cos(((x - cabeza) / o.lambda) * Math.PI * 2) * ((o.amp * env * Math.PI * 2) / o.lambda);
      const nn = o.grueso / 2 / Math.sqrt(1 + dy * dy);
      pos.set([x + dy * nn * 0, y + nn, o.z], k * 6);
      pos.set([x, y - nn, o.z], k * 6 + 3);
    }
    geo.attributes.position.needsUpdate = true;
  };
  return { malla: m, poner };
};

// ── texturas de puntitos ──────────────────────────────────────────────────────────────────────────────────────────
const textura = (dibujar: (c: CanvasRenderingContext2D, s: number) => void, s = 64) => {
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  dibujar(cv.getContext('2d') as CanvasRenderingContext2D, s);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const texAire = () =>
  textura((c, s) => {
    c.fillStyle = '#F8F5EC';
    c.strokeStyle = '#2A2233';
    c.lineWidth = s * 0.07;
    [0.36, 0.64].forEach((x) => {
      c.beginPath();
      c.arc(x * s, 0.5 * s, s * 0.2, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    });
  });
const texChispa = () =>
  textura((c, s) => {
    c.fillStyle = '#FFFFFF';
    c.strokeStyle = 'rgba(20,14,30,0.85)';
    c.lineWidth = s * 0.08;
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const r = k % 2 === 0 ? 0.44 : 0.2;
      c.lineTo(s / 2 + Math.cos(a) * r * s, s / 2 + Math.sin(a) * r * s);
    }
    c.closePath();
    c.fill();
    c.stroke();
  });

// ── el aire: pares de bolitas de gis ──────────────────────────────────────────────────────────────────────────────
export const AIRE = { n: 520, x: [-2.8, 1.8], y: [0.05, 2.7], z: [-1.2, 2.2] };
export const crearAire = (padre: THREE.Object3D) => {
  const r = azares(AIRE.n * 4, 77);
  const base = Array.from({ length: AIRE.n }, (_, i) => [
    AIRE.x[0] + r[i * 4] * (AIRE.x[1] - AIRE.x[0]),
    AIRE.y[0] + r[i * 4 + 1] * (AIRE.y[1] - AIRE.y[0]),
    AIRE.z[0] + r[i * 4 + 2] * (AIRE.z[1] - AIRE.z[0]),
    r[i * 4 + 3],
  ]);
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(AIRE.n * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: texAire(), size: 0.065, transparent: true, alphaTest: 0.3, depthWrite: false });
  const p = new THREE.Points(geo, mat);
  p.frustumCulled = false;
  p.renderOrder = 8;
  padre.add(p);
  /** k: 0–1 aparecen; quitar(x,y,z) → true si ahí ya no hay aire */
  const poner = (t: number, k: number, quitar: (x: number, y: number, z: number) => boolean) => {
    p.visible = k > 0.01;
    mat.size = 0.065 * k;
    base.forEach(([x, y, z, f], i) => {
      const px = x + 0.02 * Math.sin(t * 1.3 + f * 40);
      const py = y + 0.02 * Math.cos(t * 1.1 + f * 33);
      if (quitar(px, py, z)) pos.set([0, -50, 0], i * 3);
      else pos.set([px, py, z], i * 3);
    });
    geo.attributes.position.needsUpdate = true;
  };
  return { puntos: p, poner };
};

// ── chispitas: rebotes de la luz (azules y violetas) ──────────────────────────────────────────────────────────────
export type Chispa = { t0: number; dur: number; a: V3; b: V3; color: string; tam?: number };
export const crearChispas = (padre: THREE.Object3D, max: number) => {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(max * 3);
  const col = new Float32Array(max * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ map: texChispa(), size: 0.1, vertexColors: true, transparent: true, alphaTest: 0.3, depthWrite: false });
  const p = new THREE.Points(geo, mat);
  p.frustumCulled = false;
  p.renderOrder = 9;
  padre.add(p);
  const c = new THREE.Color();
  const poner = (t: number, lista: Chispa[]) => {
    let n = 0;
    for (const ch of lista) {
      if (n >= max) break;
      const u = (t - ch.t0) / ch.dur;
      if (u < 0 || u > 1) continue;
      const e = 1 - (1 - u) * (1 - u);
      pos.set([ch.a[0] + (ch.b[0] - ch.a[0]) * e, ch.a[1] + (ch.b[1] - ch.a[1]) * e, ch.a[2] + (ch.b[2] - ch.a[2]) * e], n * 3);
      c.set(ch.color);
      col.set([c.r, c.g, c.b], n * 3);
      n++;
    }
    for (let i = n; i < max; i++) pos.set([0, -50, 0], i * 3);
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  };
  return { puntos: p, poner };
};

/** Estallido: chispitas que salen de un punto para todos lados. */
export const estallido = (centro: V3, t0: number, n: number, colores: string[], semilla: number, radio = 0.8, dur = 0.7): Chispa[] => {
  const r = azares(n * 4, semilla);
  return Array.from({ length: n }, (_, i) => {
    const th = r[i * 4] * Math.PI * 2;
    const ph = Math.acos(2 * r[i * 4 + 1] - 1);
    const rr = radio * (0.5 + 0.5 * r[i * 4 + 2]);
    return {
      t0: t0 + r[i * 4 + 3] * 0.35,
      dur,
      a: centro,
      b: [centro[0] + Math.sin(ph) * Math.cos(th) * rr, Math.max(0.05, centro[1] + Math.cos(ph) * rr), centro[2] + Math.sin(ph) * Math.sin(th) * rr * 0.6],
      color: colores[i % colores.length],
    };
  });
};

// ── polvo de gis (cuando se desmorona) ────────────────────────────────────────────────────────────────────────────
export const crearPolvo = (padre: THREE.Object3D, color: string) => {
  const n = 40;
  const r = azares(n * 3, color.length * 7);
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color, size: 0.022, transparent: true, depthWrite: false });
  const p = new THREE.Points(geo, mat);
  p.frustumCulled = false;
  padre.add(p);
  const poner = (t: number, t0: number, en: V3) => {
    const u = (t - t0) / 1.2;
    p.visible = u > 0 && u < 1;
    if (!p.visible) return;
    mat.opacity = 1 - u;
    for (let i = 0; i < n; i++) {
      const dx = (r[i * 3] - 0.5) * 0.35 * Math.sqrt(u);
      const dz = (r[i * 3 + 1] - 0.5) * 0.35 * Math.sqrt(u);
      const y = Math.max(0.01, en[1] + 0.12 * Math.sqrt(u) * r[i * 3 + 2] - 0.5 * u * u);
      pos.set([en[0] + dx, y, en[2] + dz], i * 3);
    }
    geo.attributes.position.needsUpdate = true;
  };
  return poner;
};

// ── ventana sin aire (N9) ─────────────────────────────────────────────────────────────────────────────────────────
export const VENTANA = { x0: -2.35, x1: -1.3, y0: 0.05, y1: 1.25, z: 0.55 };
export const crearVentana = (padre: THREE.Object3D) => {
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.translate(0.5, 0.5, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#07070C', side: THREE.DoubleSide }));
  m.position.set(VENTANA.x0, VENTANA.y0, VENTANA.z);
  m.renderOrder = 3;
  padre.add(m);
  /** hasta: x hasta donde ya se barrió (de x0 hacia x1) */
  const poner = (hasta: number, op: number) => {
    const w = hasta - VENTANA.x0;
    m.visible = w > 0.005 && op > 0.01;
    m.scale.set(Math.max(0.001, w), (VENTANA.y1 - VENTANA.y0) * op, 1);
  };
  return { malla: m, poner };
};

// ── barras del ojo (N12): azul de ~1 m y migaja violeta de ~1 cm ──────────────────────────────────────────────────
export const crearBarras = (padre: THREE.Object3D) => {
  const azul = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1, 24), vidrio('#5D9BFF', '#2F6BE0', 0.85, 0.9));
  azul.geometry.translate(0, 0.5, 0);
  azul.renderOrder = 6;
  padre.add(azul);
  const migaja = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.018), new THREE.MeshBasicMaterial({ color: '#A64DFF' }));
  padre.add(migaja);
  return { azul, migaja };
};

// ── los conos: tres vasitos con un punto de color, que se llenan ──────────────────────────────────────────────────
export const crearVasitos = (padre: THREE.Object3D, colores: string[]) =>
  colores.map((c) => {
    const g = new THREE.Group();
    padre.add(g);
    const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.17, 24, 1, true), vidrio('#EAF6FF', '#9FC4DD', 0.5, 0.86));
    vaso.position.y = 0.085;
    vaso.renderOrder = 7;
    g.add(vaso);
    const fondo = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshBasicMaterial({ color: '#2A2233' }));
    fondo.rotation.x = -Math.PI / 2;
    fondo.position.y = 0.004;
    g.add(fondo);
    const lleno = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.058, 1, 24), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 }));
    lleno.geometry.translate(0, 0.5, 0);
    lleno.position.y = 0.005;
    lleno.renderOrder = 6;
    g.add(lleno);
    const punto = new THREE.Mesh(new THREE.CircleGeometry(0.028, 20), new THREE.MeshBasicMaterial({ color: c }));
    punto.position.set(0, 0.11, 0.072);
    g.add(punto);
    const anillo = new THREE.Mesh(new THREE.RingGeometry(0.028, 0.036, 20), new THREE.MeshBasicMaterial({ color: '#17121C' }));
    anillo.position.set(0, 0.11, 0.073);
    g.add(anillo);
    return {
      grupo: g,
      llenar: (k: number) => {
        lleno.visible = k > 0.01;
        lleno.scale.y = Math.max(0.001, 0.16 * k);
      },
    };
  });

/** Cuadrito plano de color (para la igualdad), con su contorno de gis aparte. */
export const crearCuadrito = (padre: THREE.Object3D, color: string, lado: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(lado, lado), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide }));
  m.renderOrder = 8;
  padre.add(m);
  return m;
};

export const aparecer = (t: number, a: number, b: number, c: number, d: number) => rampa(t, a, b) * (1 - rampa(t, c, d));
