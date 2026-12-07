// La banqueta de una cerrada a media mañana: cemento con juntas, guarnición amarilla, fachada mostaza de la casa de
// Tilo con puerta y ventana de herrería, dos vecinas (rosa y verde agua), árbol de banqueta con su sombra moteada,
// cielo azul sin nubes, escoba recargada y la caja de gises. Nada de coches, macetas ni tendedero.
import * as THREE from 'three';
import { cajaEntre, cajaRedonda, capsula, cilindro, elipsoide, esfera, malla } from '../../_base/motor/formas';
import { materialContorno, ponerContorno, toon, type Estudio } from '../../_base/motor/toon';

/** Dónde está cada cosa (metros). Tilo pinta mirando a +z (a la cámara); la fachada está detrás de él. */
export const LUGAR = {
  fachadaZ: -1.6,
  guarnicionZ: 2.3,
  arbol: { x: 1.55, z: -0.85, copa: [1.3, 2.55, -0.65] as [number, number, number] },
  escoba: [-2.1, 0, -1.47] as [number, number, number],
  caja: [-0.52, 0, 0.2] as [number, number, number],
};

const VERT_CIELO = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const FRAG_CIELO = /* glsl */ `
uniform vec3 uArriba, uHorizonte, uPapel;
uniform float uCongelado;
varying vec3 vDir;
void main() {
  float h = clamp(vDir.y * 2.2, 0.0, 1.0);
  vec3 col = mix(uHorizonte, uArriba, pow(h, 0.7));
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  vec3 papel = uPapel * (0.42 + 0.72 * sqrt(lum));
  col = mix(col, papel, uCongelado);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

/** Cielo: domo con degradado (más clarito en el horizonte); se vuelve papel en el congelado como el resto del mundo. */
const crearCielo = (estudio: Estudio, scene: THREE.Scene) => {
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT_CIELO,
    fragmentShader: FRAG_CIELO,
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uArriba: { value: new THREE.Color('#5FA8EE') },
      uHorizonte: { value: new THREE.Color('#CFE9FA') },
      uPapel: estudio.u.uPapel,
      uCongelado: estudio.u.uCongelado,
    },
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(28, 32, 16), mat);
  m.renderOrder = -10;
  scene.add(m);
  return m;
};

const VERT_SOMBRA = /* glsl */ `
varying vec2 vP;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vP = w.xz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG_SOMBRA = /* glsl */ `
uniform float uT, uOp;
uniform vec2 uCentro, uRadio;
varying vec2 vP;
float mancha(vec2 p, vec2 c, float r) { return 1.0 - smoothstep(r * 0.82, r, length(p - c)); }
void main() {
  vec2 q = (vP - uCentro) / uRadio;
  float borde = 1.0 - smoothstep(0.78, 1.0, length(q) + 0.07 * sin(atan(q.y, q.x) * 7.0));
  float luz = 0.0;
  for (int i = 0; i < 14; i++) {
    float f = float(i);
    vec2 c = uCentro + uRadio * 0.8 * vec2(sin(f * 2.31 + 0.4), cos(f * 1.77 + 1.1));
    c += 0.05 * vec2(sin(uT * 0.9 + f), cos(uT * 0.7 + f * 1.3));
    luz = max(luz, mancha(vP, c, 0.07 + 0.05 * fract(f * 0.618)));
  }
  float a = borde * (1.0 - luz) * uOp;
  if (a < 0.01) discard;
  gl_FragColor = vec4(0.16, 0.2, 0.36, a);
}`;

export type Cerrada = ReturnType<typeof crearCerrada>;

export const crearCerrada = (estudio: Estudio, scene: THREE.Scene) => {
  const contorno = materialContorno(estudio, 3.2, true);
  const mundo = new THREE.Group();
  scene.add(mundo);
  /** lo fijo del lugar (piso y fachadas): un solo contorno */
  const fijo = new THREE.Group();
  mundo.add(fijo);
  crearCielo(estudio, scene);

  // ── piso: banqueta (cuadros de cemento), guarnición amarilla despintada, calle de la cerrada ───────────────────
  const cemento = toon(estudio, '#D9D6CF', { cuadro: 0.9, color2: '#CDC9C1' });
  cajaEntre(cemento, -9, 9, -0.12, 0, LUGAR.fachadaZ - 0.3, LUGAR.guarnicionZ, 0.01, fijo);
  const guarnicion = toon(estudio, '#E8C64A');
  cajaEntre(guarnicion, -9, 9, -0.12, 0.0, LUGAR.guarnicionZ, LUGAR.guarnicionZ + 0.22, 0.02, fijo);
  [-5.2, -2.1, 0.7, 3.6, 6.3].forEach((x) =>
    cajaEntre(toon(estudio, '#D8D1BC'), x, x + 0.55, -0.11, 0.003, LUGAR.guarnicionZ + 0.01, LUGAR.guarnicionZ + 0.21, 0.01, fijo),
  );
  cajaEntre(toon(estudio, '#7D7F86'), -20, 20, -0.4, -0.15, LUGAR.guarnicionZ + 0.22, 20, 0.01, fijo);
  cajaEntre(toon(estudio, '#7D7F86'), -20, 20, -0.4, -0.12, -20, LUGAR.fachadaZ - 0.3, 0.01, fijo);

  // ── fachadas ──────────────────────────────────────────────────────────────────────────────────────────────────
  const fz = LUGAR.fachadaZ;
  const mostaza = toon(estudio, '#E2AE3C');
  cajaEntre(mostaza, -2.3, 2.3, 0, 2.7, fz - 0.3, fz, 0.03, fijo);
  cajaEntre(toon(estudio, '#C9962E'), -2.36, 2.36, 2.7, 2.86, fz - 0.32, fz + 0.06, 0.03, fijo); // pretil
  cajaEntre(toon(estudio, '#B98A2A'), -2.3, 2.3, 0, 0.18, fz - 0.3, fz + 0.03, 0.02, fijo); // rodapié
  // puerta de herrería (verde oscuro) con tablero
  const herreria = toon(estudio, '#2F4A3E', { brillo: 0.3 });
  cajaEntre(herreria, -1.95, -1.05, 0.02, 2.05, fz - 0.02, fz + 0.04, 0.02, fijo);
  cajaEntre(toon(estudio, '#3D5E4F'), -1.85, -1.15, 1.0, 1.95, fz + 0.035, fz + 0.06, 0.01, fijo);
  esfera(toon(estudio, '#D9C27A', { brillo: 0.6 }), 0.035, [-1.2, 1.0, fz + 0.08], fijo);
  // ventana con barrotes
  const vidrio = toon(estudio, '#9CCBE0', { plano: true });
  cajaEntre(vidrio, -0.35, 0.75, 1.05, 2.0, fz - 0.02, fz + 0.01, 0.01, fijo);
  cajaEntre(herreria, -0.4, 0.8, 1.0, 1.06, fz, fz + 0.05, 0.01, fijo);
  cajaEntre(herreria, -0.4, 0.8, 1.99, 2.05, fz, fz + 0.05, 0.01, fijo);
  for (let i = 0; i <= 5; i++) {
    const x = -0.37 + (i * 1.14) / 5;
    cajaEntre(herreria, x - 0.02, x + 0.02, 1.0, 2.05, fz + 0.01, fz + 0.05, 0.005, fijo);
  }
  cajaEntre(toon(estudio, '#C9962E'), -0.45, 0.85, 0.94, 1.0, fz, fz + 0.1, 0.01, fijo); // repisa
  // vecinas
  cajaEntre(toon(estudio, '#EE9BB0'), -5.4, -2.3, 0, 3.0, fz - 0.4, fz - 0.06, 0.03, fijo);
  cajaEntre(toon(estudio, '#D97F98'), -5.45, -2.3, 3.0, 3.14, fz - 0.42, fz, 0.03, fijo);
  cajaEntre(toon(estudio, '#9CCBE0', { plano: true }), -4.4, -3.2, 1.1, 2.1, fz - 0.07, fz - 0.03, 0.01, fijo);
  cajaEntre(toon(estudio, '#7FD3C4'), 2.3, 5.6, 0, 2.45, fz - 0.45, fz - 0.1, 0.03, fijo);
  cajaEntre(toon(estudio, '#63B9AA'), 2.3, 5.65, 2.45, 2.58, fz - 0.47, fz - 0.06, 0.03, fijo);
  cajaEntre(toon(estudio, '#8B5A3C'), 3.2, 4.0, 0.02, 2.0, fz - 0.11, fz - 0.06, 0.02, fijo);
  cajaEntre(toon(estudio, '#F4E2B8'), -9, -5.4, 0, 2.6, fz - 0.5, fz - 0.2, 0.03, fijo);
  cajaEntre(toon(estudio, '#B9A8E0'), 5.6, 9, 0, 2.8, fz - 0.5, fz - 0.2, 0.03, fijo);

  // ── árbol de banqueta en su cuadro de tierra ──────────────────────────────────────────────────────────────────
  const { x: ax, z: az, copa } = LUGAR.arbol;
  cajaEntre(toon(estudio, '#8A6446'), ax - 0.42, ax + 0.42, -0.1, 0.012, az - 0.42, az + 0.42, 0.01, fijo);
  cajaEntre(toon(estudio, '#BDB8AE'), ax - 0.47, ax + 0.47, -0.1, 0.02, az - 0.47, az - 0.42, 0.005, fijo);
  cajaEntre(toon(estudio, '#BDB8AE'), ax - 0.47, ax + 0.47, -0.1, 0.02, az + 0.42, az + 0.47, 0.005, fijo);
  cajaEntre(toon(estudio, '#BDB8AE'), ax - 0.47, ax - 0.42, -0.1, 0.02, az - 0.42, az + 0.42, 0.005, fijo);
  cajaEntre(toon(estudio, '#BDB8AE'), ax + 0.42, ax + 0.47, -0.1, 0.02, az - 0.42, az + 0.42, 0.005, fijo);
  const tronco = toon(estudio, '#7A5236');
  const arbol = new THREE.Group();
  mundo.add(arbol);
  capsula(tronco, 0.1, 1.7, [ax, 0.85, az], arbol);
  const rama = capsula(tronco, 0.05, 0.6, [ax - 0.15, 1.75, az + 0.05], arbol);
  rama.rotation.z = 0.7;
  const hojas = toon(estudio, '#4FAE55', { color2: '#3F9A48' });
  const copaGrupo = new THREE.Group();
  copaGrupo.position.set(...copa);
  arbol.add(copaGrupo);
  const bolas: Array<[number, number, number, number]> = [
    [0, 0, 0, 0.82],
    [-0.62, -0.22, 0.25, 0.55],
    [0.55, -0.12, 0.2, 0.6],
    [-0.2, 0.45, 0.05, 0.6],
    [0.3, 0.35, -0.35, 0.55],
    [-0.35, -0.35, 0.55, 0.45],
  ];
  bolas.forEach(([x, y, z, r]) => esfera(hojas, r, [x, y, z], copaGrupo));
  ponerContorno(arbol, contorno);

  // sombra del árbol con manchas de luz (se mueven poquito con el viento; se detienen en el congelado)
  const matSombra = new THREE.ShaderMaterial({
    vertexShader: VERT_SOMBRA,
    fragmentShader: FRAG_SOMBRA,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uT: { value: 0 },
      uOp: { value: 0.3 },
      uCentro: { value: new THREE.Vector2(0.9, 0.05) },
      uRadio: { value: new THREE.Vector2(1.35, 0.95) },
    },
  });
  const sombra = malla(new THREE.PlaneGeometry(4, 3), matSombra, [0.9, 0.004, 0.05], mundo);
  sombra.rotation.x = -Math.PI / 2;
  sombra.renderOrder = 2;

  // ── escoba de vara recargada en la fachada ────────────────────────────────────────────────────────────────────
  const escoba = new THREE.Group();
  mundo.add(escoba);
  const vara = toon(estudio, '#C98F52');
  cilindro(vara, 0.018, 1.05, [0, 0.33, 0], escoba);
  const cepillo = toon(estudio, '#E6C75E', { color2: '#D2AE45' });
  cajaRedonda(cepillo, [0.3, 0.2, 0.07], 0.03, [0, -0.25, 0], escoba);
  cajaRedonda(toon(estudio, '#C0392B'), [0.32, 0.05, 0.08], 0.02, [0, -0.13, 0], escoba);
  ponerContorno(escoba, contorno);

  // ── caja de gises (cartón liso, sin letras) ───────────────────────────────────────────────────────────────────
  const caja = new THREE.Group();
  caja.position.set(...LUGAR.caja);
  mundo.add(caja);
  cajaRedonda(toon(estudio, '#C8A57A'), [0.26, 0.07, 0.15], 0.01, [0, 0.035, 0], caja);
  const gises: Record<string, THREE.Mesh> = {};
  (
    [
      ['rojo', '#E5483E', -0.09],
      ['amarillo', '#FFD23C', -0.05],
      ['verde', '#4CC25E', -0.01],
      ['morado', '#8F55E0', 0.03],
      ['blanco', '#F7F4EC', 0.075],
    ] as Array<[string, string, number]>
  ).forEach(([n, c, x]) => {
    const g = capsula(toon(estudio, c), 0.016, 0.13, [x, 0.085, 0], caja);
    g.rotation.x = Math.PI / 2;
    gises[n] = g;
  });
  ponerContorno(caja, contorno);
  ponerContorno(fijo, contorno);

  // la hoja que se queda en el aire a medio caer
  const hoja = new THREE.Group();
  elipsoide(toon(estudio, '#5DBB5F'), [0.06, 0.012, 0.035], [0, 0, 0], hoja);
  ponerContorno(hoja, contorno);
  mundo.add(hoja);

  return { mundo, sombra: matSombra, escoba, caja, gises, hoja, copaGrupo };
};
