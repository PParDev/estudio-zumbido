// El patio de atrás de la casa de Tilo al atardecer, y lo que se ve al encogerse el mundo (colonia, ciudad, campo).
// Todo en metros reales dentro de `grupo`, que el video escala alrededor de los pies de Tilo (el mundo se encoge y
// Tilo no). Tilo está en el origen; la barda queda al fondo (−z) y la casa atrás de la cámara (+z).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { azar, type V3 } from '../../_base/motor/curvas';
import { cajaEntre, cilindro, elipsoide, esfera, malla, torno } from '../../_base/motor/formas';
import { materialContorno, ponerContorno, sombraContacto, toon, type Estudio } from '../../_base/motor/toon';

export const POSTE: V3 = [-1.05, 0, 0.3];
export const POSTE_ALTO = 1.6;
export const POSTE_R = 0.035;
export const CUERDA = 1.0;
export const PELOTA_AMARILLA_R = 0.1;
export const PELOTA_ROJA_R = 0.085;

const BARDA_Z = -3.2;
const BARDA_ALTO = 1.8;

/** Cilindro de radio 1 y alto 1 (de y=0 a y=1) que se estira entre dos puntos. */
const CIL = new THREE.CylinderGeometry(1, 1, 1, 10, 1);
CIL.translate(0, 0.5, 0);
const ARRIBA = new THREE.Vector3(0, 1, 0);
export const entre = (m: THREE.Object3D, a: V3, b: V3, r: number) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const l = Math.max(1e-4, d.length());
  m.position.set(...a);
  m.quaternion.setFromUnitVectors(ARRIBA, d.normalize());
  m.scale.set(r, l, r);
};

export const crearPatio = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const contorno = materialContorno(estudio, 3.2, true);
  const contornoFino = materialContorno(estudio, 2, true);
  const t = (hex: string, o: Parameters<typeof toon>[2] = {}) => toon(estudio, hex, o);

  // ---------------------------------------------------------------- patio
  const patio = new THREE.Group();
  grupo.add(patio);
  const piso = t('#E6CDA2', { cuadro: 1.2, color2: '#DCC093' });
  cajaEntre(piso, -4.2, 4.2, -0.12, 0, BARDA_Z, 4.6, 0.02, patio);

  const barda = t('#CC6A45', { umbrales: [0.3, -0.3] });
  const remate = t('#F6F0E4');
  const juntas = t('#B65A38');
  const tramoBarda = (x0: number, x1: number, z0: number, z1: number) => {
    cajaEntre(barda, x0, x1, 0, BARDA_ALTO, z0, z1, 0.02, patio);
    cajaEntre(remate, x0 - 0.04, x1 + 0.04, BARDA_ALTO, BARDA_ALTO + 0.08, z0 - 0.04, z1 + 0.04, 0.02, patio);
    // juntas de block: rayas finas
    for (const y of [0.45, 0.9, 1.35]) {
      const dx = x1 - x0 > z1 - z0;
      if (dx) cajaEntre(juntas, x0, x1, y - 0.008, y + 0.008, z1 - 0.004, z1 + 0.004, 0.003, patio);
      else cajaEntre(juntas, x1 - 0.004, x1 + 0.004, y - 0.008, y + 0.008, z0, z1, 0.003, patio);
    }
  };
  tramoBarda(-4.4, 4.4, BARDA_Z - 0.2, BARDA_Z);
  tramoBarda(-4.4, -4.2, BARDA_Z, 4.6);
  {
    // barda derecha (las juntas miran a −x)
    cajaEntre(barda, 4.2, 4.4, 0, BARDA_ALTO, BARDA_Z, 4.6, 0.02, patio);
    cajaEntre(remate, 4.16, 4.44, BARDA_ALTO, BARDA_ALTO + 0.08, BARDA_Z - 0.04, 4.64, 0.02, patio);
    for (const y of [0.45, 0.9, 1.35]) cajaEntre(juntas, 4.196, 4.204, y - 0.008, y + 0.008, BARDA_Z, 4.6, 0.003, patio);
  }

  // casa de Tilo (atrás de la cámara casi siempre; se ve al subir)
  const casa = t('#F2D7A6');
  cajaEntre(casa, -4.4, 4.4, 0, 2.9, 4.6, 10.5, 0.03, patio);
  cajaEntre(t('#E9E2D2'), -4.5, 4.5, 2.9, 3.05, 4.5, 10.6, 0.03, patio);
  cajaEntre(t('#7AA9C9'), -1.4, -0.4, 1.0, 1.9, 4.56, 4.62, 0.02, patio);
  cajaEntre(t('#8A5A3C'), 1.0, 1.9, 0, 2.0, 4.56, 4.62, 0.02, patio);

  // tendedero con toallas lisas y calcetines
  const tubo = t('#D9D9D9');
  const zT = -2.5;
  cilindro(tubo, 0.03, 1.9, [-3.7, 0.95, zT], patio);
  cilindro(tubo, 0.03, 1.9, [3.7, 0.95, zT], patio);
  const lazo = malla(CIL, t('#F4F1EA'), [0, 0, 0], patio);
  entre(lazo, [-3.7, 1.82, zT], [3.7, 1.82, zT], 0.008);
  lazo.userData.sinContorno = true;
  const ropa: Array<[number, number, number, string]> = [
    [-3.1, 0.52, 0.7, '#F2C14E'],
    [-2.4, 0.46, 0.62, '#6FB7E0'],
    [-1.75, 0.16, 0.26, '#E77F9B'],
    [-1.5, 0.16, 0.26, '#FFFFFF'],
    [2.0, 0.16, 0.26, '#8CC7A1'],
    [2.3, 0.5, 0.66, '#E77F9B'],
    [3.0, 0.5, 0.7, '#B99BE0'],
  ];
  for (const [x, w, h, c] of ropa) cajaEntre(t(c), x - w / 2, x + w / 2, 1.82 - h, 1.83, zT - 0.012, zT + 0.012, 0.01, patio);

  // macetas de barro con plantas redondas y una cubeta
  const barro = t('#C9703E');
  const planta = t('#5FA05A', { umbrales: [0.25, -0.2] });
  const maceta = torno([
    [0.0, 0],
    [0.13, 0],
    [0.17, 0.26],
    [0.2, 0.3],
    [0.0, 0.3],
  ]);
  for (const [x, z, s] of [
    [-3.4, BARDA_Z + 0.45, 1.1],
    [-2.85, BARDA_Z + 0.35, 0.8],
    [2.9, BARDA_Z + 0.4, 1.0],
  ] as Array<[number, number, number]>) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    patio.add(g);
    malla(maceta, barro, [0, 0, 0], g);
    esfera(planta, 0.2, [0, 0.42, 0], g);
    esfera(planta, 0.14, [0.12, 0.36, 0.06], g);
    esfera(planta, 0.13, [-0.12, 0.38, -0.02], g);
  }
  const cubeta = torno([
    [0.0, 0],
    [0.13, 0],
    [0.16, 0.3],
    [0.0, 0.3],
  ]);
  malla(cubeta, t('#4E8FD0'), [3.2, 0, 0.9], patio);

  // poste de juego: tubo blanco, base de concreto, cuerda y pelota amarilla de esponja
  const poste = new THREE.Group();
  poste.position.set(...POSTE);
  patio.add(poste);
  cilindro(t('#BDB6AC'), 0.22, 0.12, [0, 0.06, 0], poste, 0.03);
  cilindro(t('#FBFBF8', { brillo: 0.2 }), POSTE_R, POSTE_ALTO, [0, POSTE_ALTO / 2, 0], poste);
  esfera(t('#FBFBF8'), POSTE_R * 1.3, [0, POSTE_ALTO, 0], poste);
  const sombraPoste = sombraContacto(estudio, 0.35);
  sombraPoste.scale.set(0.6, 1, 0.6);
  sombraPoste.position.y = 0.003;
  poste.add(sombraPoste);

  const pelotaAmarilla = esfera(t('#FFD23F', { brillo: 0.15 }), PELOTA_AMARILLA_R, [0, 0, 0], grupo);
  const cuerda = malla(CIL, t('#F1E9D6'), [0, 0, 0], grupo);
  cuerda.userData.sinContorno = true;
  // vueltas de cuerda enrolladas en el poste (se prenden una por una)
  const vueltasGeo = new THREE.TorusGeometry(POSTE_R + 0.008, 0.008, 6, 20);
  vueltasGeo.rotateX(Math.PI / 2);
  const vueltas = Array.from({ length: 9 }, (_, i) => malla(vueltasGeo, t('#F1E9D6'), [0, POSTE_ALTO - 0.05 - i * 0.018, 0], poste));
  vueltas.forEach((v) => (v.userData.sinContorno = true));

  ponerContorno(patio, contorno);
  ponerContorno(pelotaAmarilla, contorno);
  [lazo, ...vueltas].forEach((m) => m.children.forEach((c) => ((c as THREE.Mesh).material = contornoFino)));

  // ---------------------------------------------------------------- colonia: casitas de colores en cuadras
  const colonia = new THREE.Group();
  grupo.add(colonia);
  const colores = ['#F4A259', '#8CC7A1', '#F7D488', '#E07A5F', '#81B2D9', '#C3A6D8', '#F2E3C6'];
  const porColor: THREE.BufferGeometry[][] = colores.map(() => []);
  let n = 0;
  for (let bx = -11; bx <= 11; bx++) {
    for (let bz = -6; bz <= 6; bz++) {
      // cuadras de 18 × 36 m con calles de 8 m
      const cx = bx * 18;
      const cz = bz * 36;
      if (Math.hypot(cx, cz) > 210) continue;
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 4; j++) {
          const x = cx - 4.5 + i * 9;
          const z = cz - 12 + j * 8;
          if (Math.abs(x) < 7 && z > -7 && z < 13) continue; // la casa y el patio de Tilo
          const h = 2.6 + azar(n, 4) * 3.2;
          const g = new THREE.BoxGeometry(8, h, 7.2);
          g.translate(x, h / 2, z);
          porColor[Math.floor(azar(n + 900, 4) * colores.length)].push(g);
          n++;
        }
      }
    }
  }
  const casitas = porColor.map((gs, i) => {
    const m = new THREE.Mesh(mergeGeometries(gs), t(colores[i]));
    colonia.add(m);
    return m;
  });
  ponerContorno(colonia, contornoFino);
  const suelo = t('#CFC6B4');
  const sueloColonia = new THREE.Mesh(new THREE.CircleGeometry(230, 48).rotateX(-Math.PI / 2), suelo);
  sueloColonia.position.y = -0.05;
  colonia.add(sueloColonia);

  // ciudad (tapete de cuadras) y campo, en anillos que no se enciman
  const ciudadMat = t('#D8CBB0', { cuadro: 60, color2: '#BFB091' });
  ciudadMat.polygonOffset = true;
  ciudadMat.polygonOffsetFactor = -2;
  ciudadMat.polygonOffsetUnits = -2;
  const ciudad = new THREE.Mesh(new THREE.RingGeometry(229, 4200, 96, 1).rotateX(-Math.PI / 2), ciudadMat);
  ciudad.position.y = -0.05;
  grupo.add(ciudad);
  const campoMat = t('#AFC784', { cuadro: 1500, color2: '#C6CB8C' });
  const campo = new THREE.Mesh(new THREE.RingGeometry(4190, 2.5e6, 128, 1).rotateX(-Math.PI / 2), campoMat);
  campo.position.y = -0.05;
  grupo.add(campo);

  /** k = escala del mundo (1 = patio de tamaño real) */
  const escalar = (k: number) => {
    grupo.scale.setScalar(k);
    piso.uniforms.uCuadro.value = 1.2 * k;
    ciudadMat.uniforms.uCuadro.value = 60 * k;
    campoMat.uniforms.uCuadro.value = 1500 * k;
    patio.visible = k > 1.5e-3;
    pelotaAmarilla.visible = cuerda.visible = patio.visible;
    colonia.visible = k > 6e-5;
    casitas.forEach((c) => (c.visible = k > 2e-4));
    ciudad.visible = k > 2e-6;
    campo.visible = k > TIERRA_DESDE;
  };

  return { grupo, patio, poste, pelotaAmarilla, cuerda, vueltas, escalar };
};

/** escala del mundo a partir de la cual el campo plano se cambia por la Tierra redonda */
export const TIERRA_DESDE = 3e-4;
export const RADIO_TIERRA = 6.371e6;

// ---------------------------------------------------------------- la Tierra (globo de caricatura)
/** Globo de radio 1 (los continentes salen 0.02): océano por bandas, continentes redondeados y nubes. */
export const crearGlobo = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const oceano = toon(estudio, '#3C8FD8', { mundo: false, brillo: 0.2, umbrales: [0.35, -0.1] });
  const verde = toon(estudio, '#6DBE5B', { mundo: false, umbrales: [0.3, -0.15] });
  const cafe = toon(estudio, '#C99A5B', { mundo: false, umbrales: [0.3, -0.15] });
  const nube = toon(estudio, '#FFFFFF', { mundo: false, umbrales: [0.2, -0.4] });
  esfera(oceano, 1, [0, 0, 0], grupo);
  const mancha = (mat: THREE.Material, lat: number, lon: number, a: number, b: number, giro: number, alto = 0.02) => {
    const n = new THREE.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
    const g = new THREE.Group();
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    g.rotateZ(giro);
    grupo.add(g);
    const e = elipsoide(mat, [a, b, 0.05], [0, 0, 1 + alto - 0.05], g);
    // que la orilla se pegue a la esfera
    e.position.z = Math.sqrt(Math.max(0, 1 - a * a * 0.25)) + alto - 0.05;
    return e;
  };
  const r = (d: number) => (d * Math.PI) / 180;
  // continente del polo de arriba: ahí está parado Tilo al encogerse el mundo
  mancha(verde, r(90), 0, 0.34, 0.3, 0.4);
  mancha(verde, r(62), r(30), 0.3, 0.22, 1.1);
  mancha(cafe, r(70), r(-40), 0.18, 0.12, 0.2, 0.024);
  mancha(verde, r(20), r(40), 0.34, 0.24, 0.8);
  mancha(cafe, r(8), r(52), 0.18, 0.14, 0.3, 0.024);
  mancha(verde, r(-25), r(-30), 0.3, 0.2, -0.5);
  mancha(verde, r(10), r(-120), 0.32, 0.26, 0.2);
  mancha(cafe, r(-5), r(-110), 0.16, 0.12, 0.6, 0.024);
  mancha(verde, r(-40), r(130), 0.26, 0.2, 1.2);
  mancha(verde, r(35), r(160), 0.3, 0.2, -0.3);
  // remolinos de nube
  for (const [la, lo] of [
    [40, 80],
    [-10, 10],
    [5, -70],
    [-50, -150],
    [30, -160],
  ]) {
    mancha(nube, r(la), r(lo), 0.13, 0.05, 0.6, 0.035);
    mancha(nube, r(la + 6), r(lo + 8), 0.1, 0.04, 0.9, 0.037);
  }
  ponerContorno(grupo.children[0], materialContorno(estudio, 3.6, false));
  return { grupo };
};

// ---------------------------------------------------------------- la Luna
const HALO_FRAG = /* glsl */ `
varying vec2 vUv;
uniform float uOpac;
void main() {
  float r = length(vUv - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.45, r) * 0.55 + smoothstep(0.6, 0.48, r) * 0.25;
  gl_FragColor = vec4(1.0, 0.95, 0.82, a * uOpac);
}`;

/** Luna llena de caricatura (radio 1) con cráteres redondos que siempre dan a la cámara, y un halo. */
export const crearLuna = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const cuerpo = new THREE.Group();
  grupo.add(cuerpo);
  const gris = toon(estudio, '#E4E1EA', { mundo: false, umbrales: [-0.2, -0.65] });
  const crater = toon(estudio, '#BDB7CC', { mundo: false, umbrales: [-0.2, -0.65] });
  esfera(gris, 1, [0, 0, 0], cuerpo);
  for (const [x, y, rr] of [
    [-0.35, 0.3, 0.24],
    [0.3, 0.42, 0.15],
    [0.38, -0.2, 0.2],
    [-0.15, -0.45, 0.14],
    [0.02, 0.05, 0.1],
    [-0.6, -0.1, 0.1],
  ]) {
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    const c = elipsoide(crater, [rr, rr, 0.03], [x * 1.0, y * 1.0, z - 0.012], cuerpo);
    c.lookAt(x * 3, y * 3, z * 3);
    c.userData.sinContorno = true;
  }
  ponerContorno(cuerpo.children[0], materialContorno(estudio, 3.2, false));
  const haloMat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: HALO_FRAG,
    transparent: true,
    depthWrite: false,
    uniforms: { uOpac: { value: 1 } },
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), haloMat);
  halo.position.z = -1.05;
  halo.renderOrder = -1;
  grupo.add(halo);
  /** pon la Luna en p con radio r, mirando a la cámara */
  const poner = (p: V3, r: number, cam: THREE.Camera, haloOp: number) => {
    grupo.position.set(...p);
    grupo.scale.setScalar(r);
    grupo.lookAt(cam.position);
    haloMat.uniforms.uOpac.value = haloOp;
    halo.visible = haloOp > 0.01;
  };
  return { grupo, poner };
};

// ---------------------------------------------------------------- cielo
const CIELO_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const CIELO_FRAG = /* glsl */ `
varying vec3 vDir;
uniform vec3 c0, c1, c2, c3, uPapel, uEspacio;
uniform float uCong, uEsp;
void main() {
  float e = vDir.y;
  vec3 col = e < 0.07 ? c0 : e < 0.2 ? c1 : e < 0.42 ? c2 : c3;
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col, uPapel * (0.42 + 0.72 * sqrt(lum)), uCong);
  vec3 esp = uEspacio * mix(1.0, 0.9, smoothstep(0.2, 0.8, e));
  col = mix(col, esp, uEsp);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
const ESTRELLA_FRAG = /* glsl */ `
uniform float uOpac;
uniform vec3 uColor;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r = length(d) * 2.0;
  if (r > 1.0) discard;
  gl_FragColor = vec4(uColor, (1.0 - smoothstep(0.55, 1.0, r)) * uOpac);
  #include <colorspace_fragment>
}`;

export const crearCielo = (estudio: Estudio) => {
  const grupo = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    vertexShader: CIELO_VERT,
    fragmentShader: CIELO_FRAG,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      c0: { value: new THREE.Color('#F9B98A') },
      c1: { value: new THREE.Color('#F09DAE') },
      c2: { value: new THREE.Color('#B48ACB') },
      c3: { value: new THREE.Color('#7A63B0') },
      uPapel: estudio.u.uPapel,
      uEspacio: { value: new THREE.Color('#1D2648') },
      uCong: { value: 0 },
      uEsp: { value: 0 },
    },
  });
  const domo = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), mat);
  domo.renderOrder = -10;
  domo.frustumCulled = false;
  grupo.add(domo);

  // estrellitas de gis: unas pocas en el patio, muchas en el espacio
  const estrellas = (n: number, semilla: number, minY: number, tam: number) => {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const y = minY + (1 - minY) * azar(i, semilla);
      const a = azar(i + 300, semilla) * Math.PI * 2;
      const r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(a) * r * 450, y * 450, Math.sin(a) * r * 450], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.ShaderMaterial({
      vertexShader: `uniform float uTam; void main() { gl_PointSize = uTam; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: ESTRELLA_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: { uOpac: { value: 0 }, uTam: { value: tam }, uColor: { value: new THREE.Color('#F8F5EC') } },
    });
    const p = new THREE.Points(geo, m);
    p.renderOrder = -9;
    p.frustumCulled = false;
    grupo.add(p);
    return m;
  };
  const pocas = estrellas(4, 11, 0.55, 5);
  const muchas = estrellas(260, 5, -0.6, 6);

  const actualizar = (cam: THREE.Camera, cong: number, esp: number, estrellasEsp: number) => {
    grupo.position.copy(cam.position);
    mat.uniforms.uCong.value = cong;
    mat.uniforms.uEsp.value = esp;
    pocas.uniforms.uOpac.value = 0.55 * (1 - esp);
    muchas.uniforms.uOpac.value = estrellasEsp;
  };
  return { grupo, actualizar };
};
