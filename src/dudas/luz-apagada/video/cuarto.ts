// El cuarto de Tilo, de noche (guion de luz-apagada): paredes lavanda, piso de madera, cama chica con cobija de rayas,
// ventana cerrada con luna, tapete redondo, buró, foco redondo con cable, apagador grande, lámpara de pie con pantalla
// coral y frasco de vidrio. Medidas en metros; la pared del fondo está en z = Z0 y el cuarto se abre hacia la cámara.
import * as THREE from 'three';
import type { V3 } from '../motor/curvas';
import { cajaEntre, cajaRedonda, cilindro, esfera, malla, torno } from '../motor/formas';
import { materialContorno, ponerContorno, sombraContacto, toon, type Estudio } from '../motor/toon';

export const CUARTO = { x: 1.25, z0: -1.3, alto: 3.0 };
export const FOCO: V3 = [0, 1.7, -0.7];
export const VENTANA = { x0: -1.02, x1: -0.47, y0: 0.95, y1: 1.6 };
export const BURO = { x: -0.57, z: -1.12, alto: 0.4 };
/** lámpara de pie (en su lugar) */
export const LAMPARA: V3 = [0.89, 0, -0.75];
export const PANTALLA = { r: 0.285, r2: 0.15, alto: 0.19 };
const MASTIL = 1.0;
export const CORAL = '#FF7F66';

/** Pantalla cónica de la lámpara (origen en el borde de abajo, abierta por los dos lados). */
export const crearPantalla = (estudio: Estudio, mundo: boolean) => {
  const g = new THREE.Group();
  const { r, r2, alto } = PANTALLA;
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
  malla(geo, toon(estudio, CORAL, { mundo, brillo: 0.2, lados: THREE.DoubleSide }), [0, 0, 0], g);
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

export const crearCuarto = (estudio: Estudio, scene: THREE.Scene, apagadorEn: { x: number; y: number }) => {
  const mundo = new THREE.Group();
  scene.add(mundo);
  const w = (hex: string, brillo = 0) => toon(estudio, hex, { brillo });
  const plano = (hex: string) => toon(estudio, hex, { plano: true });
  const { x: X, z0: Z0, alto: H } = CUARTO;
  const LARGO = 14;
  const superficie = (a: number, b: number, mat: THREE.Material, pos: V3, rot: V3) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b), mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.userData.sinContorno = true;
    mundo.add(m);
    return m;
  };
  const zc = Z0 + LARGO / 2;
  superficie(X * 2, LARGO, plano('#D79F66'), [0, 0, zc], [-Math.PI / 2, 0, 0]);
  superficie(X * 2, LARGO, plano('#F3EDFA'), [0, H, zc], [Math.PI / 2, 0, 0]);
  superficie(X * 2, H, plano('#D3C4F0'), [0, H / 2, Z0], [0, 0, 0]);
  superficie(LARGO, H, plano('#BFAEE4'), [-X, H / 2, zc], [0, Math.PI / 2, 0]);
  superficie(LARGO, H, plano('#C6B6E8'), [X, H / 2, zc], [0, -Math.PI / 2, 0]);
  // duela
  for (let i = -5; i <= 4; i++) superficie(0.012, LARGO, plano('#B97F4B'), [i * 0.25 + 0.125, 0.002, zc], [-Math.PI / 2, 0, 0]);
  for (let i = 0; i < 26; i++) superficie(0.25, 0.012, plano('#B97F4B'), [((i * 3) % 9) * 0.25 - 1.0, 0.002, Z0 + 0.4 + i * 0.28], [-Math.PI / 2, 0, 0]);
  // zoclo
  const zoclo = w('#FFFFFF');
  for (const b of [
    cajaEntre(zoclo, -X, X, 0, 0.09, Z0, Z0 + 0.02, 0.006, mundo),
    cajaEntre(zoclo, -X, -X + 0.02, 0, 0.09, Z0, 8, 0.006, mundo),
    cajaEntre(zoclo, X - 0.02, X, 0, 0.09, Z0, 8, 0.006, mundo),
  ])
    b.userData.sinContorno = true;

  const objetos = new THREE.Group();
  mundo.add(objetos);

  // tapete redondo
  for (const [r, hex, y] of [
    [0.62, '#F29C6B', 0.005],
    [0.5, '#FBE3B5', 0.008],
    [0.36, '#F29C6B', 0.011],
    [0.2, '#FBE3B5', 0.014],
  ] as Array<[number, string, number]>) {
    const c = new THREE.Mesh(new THREE.CircleGeometry(r, 48), plano(hex));
    c.rotation.x = -Math.PI / 2;
    c.position.set(0.1, y, 0.35);
    c.userData.sinContorno = true;
    mundo.add(c);
  }

  // ventana cerrada, cielo de noche y luna
  const { x0, x1, y0, y1 } = VENTANA;
  const marco = w('#FFFFFF', 0.1);
  cajaEntre(marco, x0 - 0.05, x1 + 0.05, y0 - 0.05, y1 + 0.05, Z0, Z0 + 0.045, 0.02, objetos);
  const cielo = cajaEntre(toon(estudio, '#2F4590', { plano: true, noche: 0.75 }), x0, x1, y0, y1, Z0 + 0.035, Z0 + 0.05, 0.004, objetos);
  cielo.userData.sinContorno = true;
  const disco = (r: number, hex: string, x: number, y: number) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), toon(estudio, hex, { plano: true, noche: 0.7 }));
    m.position.set(x, y, Z0 + 0.054);
    m.userData.sinContorno = true;
    objetos.add(m);
  };
  disco(0.085, '#FFF6D2', x0 + 0.16, y1 - 0.16);
  for (const [a, b] of [
    [0.1, 0.12],
    [0.42, 0.25],
    [0.46, 0.52],
    [0.22, 0.22],
    [0.47, 0.1],
  ])
    disco(0.009, '#FFFFFF', x0 + a, y0 + b);
  const xm = (x0 + x1) / 2;
  const ym = (y0 + y1) / 2;
  cajaEntre(marco, xm - 0.016, xm + 0.016, y0, y1, Z0 + 0.045, Z0 + 0.07, 0.01, objetos);
  cajaEntre(marco, x0, x1, ym - 0.016, ym + 0.016, Z0 + 0.045, Z0 + 0.07, 0.01, objetos);
  cajaEntre(marco, x0 - 0.07, x1 + 0.07, y0 - 0.09, y0 - 0.045, Z0, Z0 + 0.1, 0.015, objetos);

  // cama chica (contra la pared izquierda) con cobija de rayas
  const mad = w('#B9824A', 0.15);
  cajaEntre(mad, -1.24, -0.76, 0.0, 0.24, Z0 + 0.02, 0.1, 0.03, objetos);
  cajaEntre(mad, -1.24, -0.74, 0.0, 0.62, Z0 + 0.005, Z0 + 0.07, 0.03, objetos);
  cajaEntre(mad, -1.24, -0.74, 0.0, 0.42, 0.07, 0.13, 0.03, objetos);
  cajaEntre(w('#FFFFFF', 0.1), -1.22, -0.78, 0.2, 0.33, Z0 + 0.06, 0.07, 0.05, objetos);
  cajaEntre(w('#FFFDF4', 0.1), -1.18, -0.82, 0.3, 0.41, Z0 + 0.08, Z0 + 0.36, 0.05, objetos);
  for (let i = 0; i < 7; i++) {
    const b = cajaEntre(w(i % 2 === 0 ? '#4E86D6' : '#FFE08A'), -1.235, -0.755, 0.17, 0.352, Z0 + 0.42 + i * 0.133, Z0 + 0.42 + (i + 1) * 0.133 + 0.004, 0.02, objetos);
    b.userData.sinContorno = true;
  }

  // buró
  cajaEntre(mad, BURO.x - 0.16, BURO.x + 0.16, 0.03, BURO.alto, Z0 + 0.02, Z0 + 0.34, 0.025, objetos);
  cajaEntre(w('#CF9A60', 0.15), BURO.x - 0.13, BURO.x + 0.13, 0.16, 0.33, Z0 + 0.335, Z0 + 0.352, 0.012, objetos);
  esfera(w('#F2B93B', 0.4), 0.018, [BURO.x, 0.25, Z0 + 0.365], objetos);

  // apagador grande
  const ap = new THREE.Group();
  ap.position.set(apagadorEn.x, apagadorEn.y, Z0);
  objetos.add(ap);
  cajaRedonda(w('#FFF6E2', 0.2), [0.17, 0.26, 0.04], 0.018, [0, 0, 0.02], ap);
  cajaRedonda(w('#E9D9B8', 0.1), [0.07, 0.14, 0.012], 0.005, [0, 0, 0.042], ap);
  const palanca = new THREE.Group();
  palanca.position.set(0, 0, 0.04);
  ap.add(palanca);
  cajaRedonda(w('#F2543F', 0.4), [0.05, 0.05, 0.085], 0.016, [0, 0, 0.04], palanca);

  // foco redondo con cable
  const foco = new THREE.Group();
  foco.position.set(...FOCO);
  objetos.add(foco);
  cilindro(w('#4A4460'), 0.008, H - FOCO[1] - 0.16, [0, (H - FOCO[1]) / 2 + 0.08, 0], foco, 0.002);
  cilindro(w('#4A4460', 0.3), 0.045, 0.09, [0, 0.13, 0], foco, 0.015);
  const bulboMat = toon(estudio, '#FFD84A', { plano: true, luna: '#131c42' });
  esfera(bulboMat, 0.1, [0, 0, 0], foco);
  cilindro(w('#4A4460'), 0.07, 0.03, [0, H - FOCO[1] - 0.015, 0], foco, 0.01);
  const halos = [0.18, 0.3].map((r, i) => {
    const mat = new THREE.MeshBasicMaterial({ color: '#FFE88A', transparent: true, opacity: 0.4, depthWrite: false });
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), mat);
    m.position.set(FOCO[0], FOCO[1], FOCO[2] - 0.11 - i * 0.02);
    m.renderOrder = 1;
    m.userData.sinContorno = true;
    mundo.add(m);
    return { m, mat };
  });

  // lámpara de pie (mástil y base; la pantalla va aparte)
  const lampara = new THREE.Group();
  lampara.position.set(...LAMPARA);
  objetos.add(lampara);
  const metal = w('#5B4B7A', 0.3);
  cilindro(metal, 0.15, 0.035, [0, 0.018, 0], lampara, 0.012);
  cilindro(metal, 0.017, MASTIL, [0, MASTIL / 2 + 0.02, 0], lampara, 0.006);
  cilindro(w('#E9D9B8', 0.2), 0.034, 0.05, [0, MASTIL + 0.01, 0], lampara, 0.01);
  esfera(w('#F7F1E4', 0.3), 0.05, [0, MASTIL + 0.075, 0], lampara);

  ponerContorno(objetos, materialContorno(estudio, 3.2, true));
  const pantalla = crearPantalla(estudio, true);
  pantalla.position.set(0, MASTIL - 0.04, 0);
  lampara.add(pantalla);

  // sombras de contacto
  const sm = (x: number, z: number, sx: number, sz: number, o = 0.4) => {
    const s = sombraContacto(estudio, o);
    s.position.set(x, 0.016, z);
    s.scale.set(sx, 1, sz);
    mundo.add(s);
    return s;
  };
  sm(-0.95, -0.55, 0.9, 1.75, 0.32);
  sm(BURO.x, Z0 + 0.2, 0.5, 0.5, 0.32);
  const sombraLampara = sm(LAMPARA[0], LAMPARA[2], 0.46, 0.46, 0.35);

  const AMA = new THREE.Color('#FFD84A');
  const GRIS = new THREE.Color('#F1EAD2');
  /** prendido 0–1 y posición de la palanca (1 arriba, 0 a medias, −1 abajo). */
  const luz = (prendido: number, pal: number) => {
    (bulboMat.uniforms.uColor.value as THREE.Color).copy(GRIS).lerp(AMA, prendido);
    halos.forEach(({ m, mat }, i) => {
      mat.opacity = prendido * (i === 0 ? 0.5 : 0.28);
      m.visible = prendido > 0.01;
    });
    palanca.rotation.x = -0.6 * pal;
  };
  /** Lámpara recargada en la pared: su punta queda bajo la palanca (k 0–1: cuánto la empujó). */
  const recargada = (si: boolean, k = 1, golpe = -1) => {
    // tras el choque la pantalla ya está en la cabeza de Tilo y el mástil se tambalea hasta quedar quieto
    pantalla.visible = !si && golpe < 0.12;
    if (!si) {
      lampara.position.set(...LAMPARA);
      lampara.quaternion.identity();
      if (golpe > 0) lampara.rotation.z = -0.22 * Math.exp(-golpe * 2.4) * Math.sin(golpe * 16 + 0.3);
    } else {
      const punta = new THREE.Vector3(apagadorEn.x + 0.03, apagadorEn.y - 0.09 - 0.05 * (1 - k), Z0 + 0.13);
      const piso = new THREE.Vector3(apagadorEn.x + 0.28, 0.13, -0.18);
      const dir = punta.clone().sub(piso).normalize();
      lampara.position.copy(punta).addScaledVector(dir, -(MASTIL + 0.12));
      lampara.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    }
    sombraLampara.position.set(lampara.position.x, 0.016, lampara.position.z);
  };
  return { mundo, luz, recargada, sombra: sm };
};
