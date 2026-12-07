// Objetos de caricatura que ya salieron en un video y sirven en otros (ver CATALOGO.md). Cada uno es el código del
// video de donde salió, tal cual; solo cambian los parámetros que eran fijos del lugar. Nada de lugares completos.
// `mundo` = true: el objeto pierde color en el congelado (es parte del mundo); false: lo conserva (lo que se sigue).
import * as THREE from 'three';
import { azar } from '../motor/curvas';
import { cajaRedonda, cilindro, elipsoide, malla, torno } from '../motor/formas';
import { materialContorno, ponerContorno, toon, type Estudio } from '../motor/toon';

// ── de nube ─────────────────────────────────────────────────────────────────────────────────────────────────────
/** Nube de caricatura: esferas blancas juntas (base plana, panza redonda). */
export const crearNube = (estudio: Estudio, padre: THREE.Object3D, tam: number, semilla: number, mundo = true) => {
  const g = new THREE.Group();
  padre.add(g);
  const mat = toon(estudio, '#FFFFFF', { mundo, umbrales: [0.12, -0.35] });
  // la sombra de la nube tira a azul (no a morado)
  mat.uniforms.uSombra.value = new THREE.Vector3(0.62, 0.7, 0.92);
  mat.uniforms.uMedio.value = new THREE.Vector3(0.84, 0.88, 0.98);
  const bolas: Array<[number, number, number, number]> = [
    [0, 0.05, 0, 0.55],
    [-0.52, -0.08, 0.05, 0.4],
    [0.55, -0.06, -0.02, 0.43],
    [-0.22, 0.38, -0.05, 0.42],
    [0.27, 0.33, 0.04, 0.4],
    [0.02, 0.62, -0.02, 0.3],
    [-0.88, -0.2, 0, 0.26],
    [0.92, -0.2, 0.02, 0.27],
    [-0.1, -0.12, 0.35, 0.36],
    [0.3, -0.1, -0.35, 0.34],
  ];
  bolas.forEach(([x, y, z, r], i) => {
    const k = 0.92 + azar(i, semilla) * 0.16;
    elipsoide(mat, [r * k * tam, r * k * tam * 0.92, r * k * tam], [x * tam, y * tam, z * tam], g);
  });
  ponerContorno(g, materialContorno(estudio, 3.4, mundo));
  return g;
};

/** Báscula de baño redonda, carátula de aguja grande inclinada hacia el frente (sin marca). Origen en el piso. */
export const crearBascula = (estudio: Estudio, mundo = true) => {
  const g = new THREE.Group();
  const cuerpo = toon(estudio, '#F4F1EA', { mundo, brillo: 0.3 });
  cilindro(cuerpo, 0.24, 0.07, [0, 0.035, 0], g, 0.03);
  cilindro(toon(estudio, '#9FB4C8', { mundo }), 0.2, 0.012, [0, 0.074, 0.0], g, 0.004);
  // carátula: caja redonda inclinada al frente
  const car = new THREE.Group();
  car.position.set(0, 0.09, 0.2);
  car.rotation.x = -0.75;
  g.add(car);
  cajaRedonda(cuerpo, [0.24, 0.17, 0.05], 0.02, [0, 0, 0], car);
  const fondo = malla(new THREE.CircleGeometry(0.075, 40), toon(estudio, '#FFFDF5', { mundo, plano: true }), [0, 0, 0.026], car);
  fondo.userData.sinContorno = true;
  // rayitas de la escala (de −100° a 100°) y el 0 marcado en rojo
  const rayas = new THREE.Group();
  rayas.position.set(0, 0, 0.028);
  car.add(rayas);
  for (let i = 0; i <= 10; i++) {
    const a = ((-100 + i * 20) * Math.PI) / 180;
    const m = malla(new THREE.PlaneGeometry(0.006, i % 5 === 0 ? 0.022 : 0.013), new THREE.MeshBasicMaterial({ color: i === 0 ? '#E8553E' : '#2E3A5C' }), [Math.sin(a) * 0.06, Math.cos(a) * 0.06, 0], rayas);
    m.rotation.z = -a;
    m.userData.sinContorno = true;
  }
  const aguja = new THREE.Group();
  aguja.position.set(0, 0, 0.031);
  car.add(aguja);
  const ag = malla(new THREE.PlaneGeometry(0.009, 0.066), new THREE.MeshBasicMaterial({ color: '#E8553E' }), [0, 0.03, 0], aguja);
  ag.userData.sinContorno = true;
  const eje = malla(new THREE.CircleGeometry(0.01, 16), new THREE.MeshBasicMaterial({ color: '#2E3A5C' }), [0, 0, 0.001], aguja);
  eje.userData.sinContorno = true;
  ponerContorno(g, materialContorno(estudio, 3.0, mundo));
  /** ángulo de la aguja: 0 = en el cero (arriba a la izquierda del todo) … 1 = una rayita */
  const marcar = (k: number) => {
    aguja.rotation.z = ((100 - k * 20) * Math.PI) / 180;
  };
  marcar(0);
  return { grupo: g, marcar };
};

/** Gota de caricatura (torno, punta arriba, alto ~2.25 por radio 1): escalar a gusto. */
export const GOTA_GEO = torno([
  [0, -1],
  [0.55, -0.85],
  [0.95, -0.35],
  [0.8, 0.25],
  [0.38, 0.75],
  [0, 1.25],
]);

/** Lluvia de caricatura: gotas que caen en un cilindro y se repiten. */
export const crearLluvia = (estudio: Estudio, padre: THREE.Object3D, n: number) => {
  const mat = new THREE.MeshBasicMaterial({ color: '#4FB2F0' });
  const contorno = materialContorno(estudio, 1.8, false);
  return Array.from({ length: n }, (_, i) => {
    const m = malla(GOTA_GEO, mat, [0, 0, 0], padre);
    m.add(Object.assign(new THREE.Mesh(GOTA_GEO, contorno), { userData: { esContorno: true } }));
    const a = azar(i, 41) * Math.PI * 2;
    const r = Math.sqrt(azar(i, 42)) * 0.26;
    return { m, dx: Math.cos(a) * r, dz: Math.sin(a) * r, fase: azar(i, 43) };
  });
};

// ── de pan-tostado ──────────────────────────────────────────────────────────────────────────────────────────────
export const PAN = { lado: 0.1, grueso: 0.012 };
export const COLOR_MANTEQUILLA = '#FFE14D';
export type Pan = { grupo: THREE.Group; mantequilla: THREE.Group };

/** Pan con la mantequilla hacia +y local. */
export const crearPan = (estudio: Estudio, conMantequilla = true): Pan => {
  const g = new THREE.Group();
  const L = PAN.lado;
  const h = PAN.grueso;
  cajaRedonda(toon(estudio, '#A8642E', { brillo: 0.1, mundo: false }), [L, h, L], 0.004, [0, 0, 0], g);
  const miga = toon(estudio, '#E2A452', { mundo: false });
  for (const s of [1, -1]) {
    const m = cajaRedonda(miga, [L - 0.012, 0.002, L - 0.012], 0.001, [0, (s * h) / 2, 0], g);
    m.userData.sinContorno = true;
  }
  const mantequilla = new THREE.Group();
  g.add(mantequilla);
  const capa = cajaRedonda(toon(estudio, COLOR_MANTEQUILLA, { brillo: 0.55, mundo: false }), [L - 0.008, 0.004, L - 0.008], 0.0019, [0, h / 2 + 0.0015, 0], mantequilla);
  capa.userData.sinContorno = true;
  cajaRedonda(toon(estudio, '#FFF3A6', { brillo: 0.7, mundo: false }), [0.026, 0.012, 0.026], 0.005, [0.008, h / 2 + 0.007, -0.006], mantequilla);
  mantequilla.visible = conMantequilla;
  // el pan no pierde color en el congelado: la cara con mantequilla es lo que se sigue en todo el video
  ponerContorno(g, materialContorno(estudio, 3.2, false));
  return { grupo: g, mantequilla };
};

// ── de luz-apagada ──────────────────────────────────────────────────────────────────────────────────────────────
export const CORAL = '#FF7F66';
/** medidas de la pantalla de lámpara de luz-apagada */
export const PANTALLA = { r: 0.285, r2: 0.15, alto: 0.19 };

/** Pantalla cónica de lámpara (origen en el borde de abajo, abierta por los dos lados). */
export const crearPantalla = (estudio: Estudio, mundo: boolean, medidas = PANTALLA, color = CORAL) => {
  const g = new THREE.Group();
  const { r, r2, alto } = medidas;
  const perfil = [
    [r - 0.012, 0.004],
    [r, 0],
    [r + 0.004, 0.012],
    [r2 + 0.006, alto - 0.01],
    [r2, alto],
    [r2 - 0.014, alto - 0.004],
    [r - 0.012, 0.004],
  ];
  const geo = new THREE.LatheGeometry(
    perfil.map(([a, b]) => new THREE.Vector2(a, b)),
    44,
  );
  geo.computeVertexNormals();
  malla(geo, toon(estudio, color, { mundo, brillo: 0.2, lados: THREE.DoubleSide }), [0, 0, 0], g);
  for (const [rr, y] of [
    [r + 0.002, 0.012],
    [r2 + 0.004, alto - 0.006],
  ]) {
    const t = malla(new THREE.TorusGeometry(rr, 0.011, 10, 48), toon(estudio, '#FFF1DC', { mundo }), [0, y, 0], g);
    t.rotation.x = Math.PI / 2;
  }
  ponerContorno(g, materialContorno(estudio, 3.6, mundo));
  return g;
};

const VIDRIO_VERT = /* glsl */ `
varying vec3 vN;
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const VIDRIO_FRAG = /* glsl */ `
varying vec3 vN;
varying vec3 vW;
uniform vec3 uTono;
uniform float uNoche, uLleno;
void main() {
  float filo = 1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vW)));
  float borde = smoothstep(0.80, 0.86, filo);
  vec3 c = mix(uTono, vec3(0.10, 0.12, 0.25), borde);
  vec3 n = mix(vec3(0.02, 0.03, 0.09), vec3(0.12, 0.18, 0.42), borde);
  float a = mix(mix(0.3, 0.62, uLleno), 1.0, borde);
  gl_FragColor = vec4(mix(c, n, uNoche), a);
  #include <colorspace_fragment>
}`;

/** Frasco (origen en su base) y su tapa aparte. */
export const crearFrasco = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    vertexShader: VIDRIO_VERT,
    fragmentShader: VIDRIO_FRAG,
    transparent: true,
    depthWrite: false,
    uniforms: { uTono: { value: new THREE.Color('#CFEFF5') }, uNoche: estudio.u.uNoche, uLleno: { value: 0 } },
  });
  const perfil: Array<[number, number]> = [
    [0.0, 0.0],
    [0.06, 0.0],
    [0.078, 0.02],
    [0.08, 0.09],
    [0.074, 0.13],
    [0.058, 0.155],
    [0.056, 0.175],
  ];
  const v = malla(torno(perfil), mat, [0, 0, 0], grupo);
  v.renderOrder = 6;
  for (const [r, y, luna] of [
    [0.057, 0.172, '#26346b'],
    [0.06, 0.012, '#1c2856'],
  ] as Array<[number, number, string]>) {
    const aro = malla(new THREE.TorusGeometry(r, 0.008, 8, 36), toon(estudio, '#DDF3F8', { mundo: false, luna }), [0, y, 0], grupo);
    aro.rotation.x = Math.PI / 2;
    ponerContorno(aro, materialContorno(estudio, 2.6, false));
  }
  const tapa = new THREE.Group();
  cilindro(toon(estudio, '#F2B93B', { mundo: false, brillo: 0.4, luna: '#141d44' }), 0.066, 0.04, [0, 0.02, 0], tapa, 0.01);
  ponerContorno(tapa, materialContorno(estudio, 3, false));
  const VACIO = new THREE.Color('#CFEFF5');
  const LLENO = new THREE.Color('#FFE25A');
  const lleno = (k: number) => {
    mat.uniforms.uLleno.value = k;
    (mat.uniforms.uTono.value as THREE.Color).copy(VACIO).lerp(LLENO, k);
  };
  return { grupo, tapa, lleno };
};
