// El otro coche (Parte 2): sedán verde oscuro apagado, detenido en la banda de al lado con las cuatro puertas abiertas,
// la luz de adentro prendida, asientos brillantes de agua, gotas cayendo del forro y una videocámara en el tablero
// apuntando a los asientos con su foquito rojo de REC. Su parcial marca 040.0.
// Coordenadas propias iguales a las del coche: origen en el piso al centro, x a la derecha, −z al frente.
import * as THREE from 'three';
import { base, cristal, impreso, lampara, ZONA, type Comunes } from './materiales';
import { texturaCuadroOtro } from './impresos';
import { caja, cuadri, viga } from './coche';
import type { Luz } from './tunel';

type V = readonly [number, number, number];

/** Piezas que la cámara busca (coordenadas del otro coche). */
export const OTRO = {
  cuadro: [-0.3, 1.015, -0.6] as V,
  camara: [0.06, 1.03, -0.64] as V,
  domo: [0, 1.36, 0.45] as V,
  asientoAtras: [-0.2, 0.62, 1.05] as V,
  techo: [-0.1, 1.38, 0.55] as V,
} as const;

export type EstadoOtro = { x: number; z: number; luz: number; t: number };

/** Delanteras casi a 80° (no tapan el tablero visto desde tu coche); traseras a 60°. */
const ABIERTA = { delantera: 1.36, trasera: 1.05 } as const;
const N_GOTAS = 22;

export const construirOtroCoche = (c: Comunes, familia: string, aniso: number) => {
  const g = new THREE.Group();
  const Z = ZONA.tunel;
  const pintura = base(c, '#4f6f58', 8, 'mundo', Z);
  const oscuro = base(c, '#1a1b1c', 4, 'mundo', Z);
  const llanta = base(c, '#101011', 4, 'mundo', Z);
  const plastico = base(c, '#2b2c2f', 12, 'mundo', Z);
  const panel = base(c, '#4a4c50', 12, 'mundo', Z);
  // tapiz café rojizo con pliegues, empapado (que nunca se lea como alguien sentado)
  const mojada = base(c, '#74503f', 10, 'mundo', Z);
  const cromo = base(c, '#a9a8a3', 8, 'mundo', Z);
  const forroMojado = base(c, '#8f897d', 10, 'mundo', Z);
  const alfombra = base(c, '#262628', 11, 'mundo', Z);

  // ── carrocería sin las puertas
  caja(g, pintura, -0.9, 0.9, 0.3, 0.9, -2.25, -0.82);
  caja(g, pintura, -0.9, 0.9, 0.3, 0.97, 1.46, 2.25);
  caja(g, oscuro, -0.93, 0.93, 0.24, 0.44, -2.36, -2.2);
  caja(g, oscuro, -0.93, 0.93, 0.24, 0.44, 2.2, 2.36);
  caja(g, alfombra, -0.86, 0.86, 0.22, 0.3, -0.82, 1.46);
  for (const s of [-1, 1]) {
    caja(g, pintura, s * 0.9 - 0.04, s * 0.9 + 0.04, 0.2, 0.36, -0.82, 1.46);
    // postes A, B y C
    viga(g, pintura, [s * 0.84, 0.92, -0.86], [s * 0.74, 1.4, -0.08], 0.07, 0.07);
    caja(g, pintura, s * 0.86 - 0.035, s * 0.86 + 0.035, 0.36, 0.97, 0.42, 0.52);
    caja(g, oscuro, s * 0.84 - 0.03, s * 0.84 + 0.03, 0.97, 1.4, 0.43, 0.51);
    viga(g, pintura, [s * 0.86, 0.97, 1.5], [s * 0.76, 1.4, 1.4], 0.08, 0.1);
    // llantas
    for (const zr of [-1.42, 1.42]) {
      const ll = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 20), llanta);
      ll.rotation.z = Math.PI / 2;
      ll.position.set(s * 0.8, 0.3, zr);
      g.add(ll);
    }
  }
  caja(g, pintura, -0.84, 0.84, 1.4, 1.48, -0.12, 1.46);
  // volumen de sedán: cofre inclinado, base del parabrisas, cajuela, molduras del techo, espejos y calaveras
  cuadri(g, pintura, [-0.88, 0.86, -2.25], [0.88, 0.86, -2.25], [0.88, 0.95, -0.86], [-0.88, 0.95, -0.86]);
  caja(g, oscuro, -0.82, 0.82, 0.93, 0.97, -0.92, -0.84);
  cuadri(g, pintura, [0.88, 1.0, 2.25], [-0.88, 1.0, 2.25], [-0.88, 0.99, 1.5], [0.88, 0.99, 1.5]);
  for (const s of [-1, 1]) {
    caja(g, pintura, s * 0.8 - 0.05, s * 0.8 + 0.05, 1.33, 1.46, -0.1, 1.44);
    caja(g, oscuro, s * 0.97 - 0.06, s * 0.97 + 0.06, 0.96, 1.08, -0.86, -0.76);
    caja(g, base(c, '#d9d6c8', 4, 'mundo', Z), s * 0.62 - 0.2, s * 0.62 + 0.2, 0.62, 0.74, -2.27, -2.24);
    caja(g, base(c, '#5c1712', 4, 'mundo', Z), s * 0.62 - 0.22, s * 0.62 + 0.22, 0.7, 0.86, 2.24, 2.27);
    // tolvas oscuras de las llantas
    for (const zr of [-1.42, 1.42]) caja(g, oscuro, s * 0.905 - 0.005, s * 0.905 + 0.005, 0.3, 0.62, zr - 0.38, zr + 0.38);
  }
  // vidrios mojados (parabrisas y medallón)
  const vp = cristal(c, 1.5, 0.9, 11.0);
  vp.u.uAgua.value = 1;
  vp.u.uEspuma.value = 0.22;
  vp.u.uTierra.value = 0.7;
  cuadri(g, vp.m, [-0.74, 0.92, -0.86], [0.74, 0.92, -0.86], [0.7, 1.4, -0.08], [-0.7, 1.4, -0.08]);
  const vm = cristal(c, 1.4, 0.7, 12.0);
  vm.u.uAgua.value = 1;
  vm.u.uEspuma.value = 0.22;
  vm.u.uTierra.value = 0.7;
  cuadri(g, vm.m, [0.72, 0.97, 2.0], [-0.72, 0.97, 2.0], [-0.7, 1.4, 1.44], [0.7, 1.4, 1.44]);

  // ── adentro: forro mojado, tablero, cuadro con el parcial, volante, asientos mojados
  caja(g, forroMojado, -0.78, 0.78, 1.38, 1.4, -0.08, 1.44);
  caja(g, plastico, -0.86, 0.86, 0.5, 0.95, -0.82, -0.55);
  caja(g, plastico, -0.12, 0.16, 0.3, 0.48, -0.55, 0.45);
  const cuadro = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.115), impreso(c, texturaCuadroOtro(familia, aniso, '040.0'), 'mundo', Z, 0.55));
  cuadro.position.set(...OTRO.cuadro);
  // en una cápsula sobre el tablero, girado hacia la puerta del conductor: se lee desde el carril de al lado
  cuadro.rotation.set(-0.12, -0.55, 0, 'YXZ');
  g.add(cuadro);
  caja(g, plastico, -0.48, -0.12, 0.94, 0.95, -0.66, -0.52);
  const vol = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 8, 36), oscuro);
  vol.position.set(-0.38, 0.79, -0.36);
  vol.rotation.x = -0.42;
  g.add(vol);
  for (const xc of [-0.41, 0.41]) {
    caja(g, mojada, xc - 0.26, xc + 0.26, 0.42, 0.55, -0.15, 0.42);
    // respaldo ancho y plano con costados; cabecera rectangular separada por dos postes de metal
    viga(g, mojada, [xc, 0.55, 0.47], [xc, 1.06, 0.6], 0.54, 0.12);
    for (const s of [-1, 1]) viga(g, mojada, [xc + s * 0.27, 0.56, 0.45], [xc + s * 0.27, 1.02, 0.57], 0.06, 0.15);
    for (const s of [-1, 1]) viga(g, cromo, [xc + s * 0.07, 1.05, 0.6], [xc + s * 0.07, 1.16, 0.62], 0.012);
    caja(g, mojada, xc - 0.14, xc + 0.14, 1.15, 1.28, 0.58, 0.67);
  }
  caja(g, mojada, -0.8, 0.8, 0.4, 0.55, 0.85, 1.45);
  viga(g, mojada, [0, 0.55, 1.5], [0, 1.02, 1.68], 1.6, 0.16);
  // luz de adentro
  const brilloDomo = new THREE.Vector3(1.0, 0.86, 0.6);
  const lente = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.07), lampara(c, brilloDomo));
  lente.rotation.x = Math.PI / 2;
  lente.position.set(OTRO.domo[0], OTRO.domo[1] + 0.012, OTRO.domo[2]);
  g.add(lente);

  // ── la videocámara en el tablero, apuntando atrás (a los asientos), con su foquito de REC
  const cam = new THREE.Group();
  cam.position.set(...OTRO.camara);
  g.add(cam);
  const cuerpo = base(c, '#2a2b2d', 8, 'mundo', Z);
  caja(cam, cuerpo, -0.05, 0.05, -0.05, 0.05, -0.11, 0.1);
  const lenteCam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.038, 0.08, 18), oscuro);
  lenteCam.rotation.x = Math.PI / 2;
  lenteCam.position.set(0.0, 0.0, 0.14);
  cam.add(lenteCam);
  caja(cam, cuerpo, -0.05, -0.02, 0.05, 0.08, -0.1, -0.02);
  caja(cam, base(c, '#3b3d40', 8, 'mundo', Z), -0.065, -0.05, -0.035, 0.035, -0.06, 0.05);
  const rojo = new THREE.Vector3(1.6, 0.05, 0.03);
  const foco = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), lampara(c, rojo));
  foco.position.set(-0.052, 0.034, 0.07);
  cam.add(foco);
  const haloRojo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.09, 0.09),
    new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vUv; void main(){ vec2 q = (vUv - 0.5) * 2.0; float k = exp(-dot(q, q) * 5.0); gl_FragColor = vec4(vec3(0.9, 0.04, 0.02) * k, 1.0); }',
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
  );
  haloRojo.rotation.y = Math.PI / 2;
  haloRojo.position.set(-0.056, 0.034, 0.07);
  cam.add(haloRojo);

  // ── las cuatro puertas abiertas (bisagra adelante); por dentro, panel y vidrio mojado
  const puertas: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    for (const [zb, largo] of [[-0.82, 1.22], [0.47, 0.98]] as const) {
      const p = new THREE.Group();
      p.position.set(s * 0.88, 0, zb);
      p.rotation.y = s * (zb < 0 ? ABIERTA.delantera : ABIERTA.trasera);
      g.add(p);
      caja(p, pintura, -0.035, 0.035, 0.3, 0.97, 0.02, largo - 0.02);
      caja(p, oscuro, -0.04, 0.04, 0.55, 0.6, 0.04, largo - 0.04);
      caja(p, panel, -s * 0.045, -s * 0.025, 0.34, 0.93, 0.05, largo - 0.05);
      caja(p, plastico, -s * 0.1, -s * 0.04, 0.62, 0.67, 0.15, largo - 0.2);
      // marcos de ventana delgados y negros (como los de un sedán de los 90), no de lámina
      viga(p, oscuro, [0, 0.95, largo - 0.04], [0, 1.37, largo - 0.06], 0.025, 0.03);
      viga(p, oscuro, [0, 1.37, largo - 0.06], [0, 1.37, zb < 0 ? 0.62 : 0.04], 0.025, 0.025);
      if (zb < 0) viga(p, oscuro, [0, 0.95, 0.04], [0, 1.37, 0.62], 0.025, 0.025);
      // manija de afuera
      caja(p, cromo, -0.035, 0.035, 0.84, 0.865, largo - 0.24, largo - 0.1);
      const vv = cristal(c, largo, 0.4, 20 + zb + s);
      vv.u.uAgua.value = 1;
      vv.u.uEspuma.value = 0.2;
      // película de jabón seco: que el vidrio se vea como vidrio
      vv.u.uTierra.value = 0.8;
      cuadri(p, vv.m, [0, 0.95, 0.06], [0, 0.95, largo - 0.06], [0, 1.37, largo - 0.06], [0, 1.37, zb < 0 ? 0.62 : 0.06]);
      puertas.push(p);
    }
  }

  // ── gotas que caen del forro a los asientos
  const matGota = lampara(c, new THREE.Vector3(0.55, 0.6, 0.66));
  const geoGota = new THREE.PlaneGeometry(0.005, 0.045);
  const gotas: Array<{ me: THREE.Mesh; x: number; z: number; fase: number; per: number }> = [];
  for (let i = 0; i < N_GOTAS; i++) {
    const me = new THREE.Mesh(geoGota, matGota);
    me.rotation.y = Math.PI / 2;
    g.add(me);
    const a = Math.sin(i * 12.9898) * 43758.5453;
    const b = Math.sin(i * 78.233) * 12345.678;
    gotas.push({ me, x: -0.6 + 1.2 * (a - Math.floor(a)), z: -0.3 + 1.7 * (b - Math.floor(b)), fase: (a * 7) % 1, per: 0.55 + 0.35 * (b - Math.floor(b)) });
  }

  const actualizar = (e: EstadoOtro) => {
    g.position.set(e.x, 0, e.z);
    g.updateMatrixWorld();
    brilloDomo.set(1.0, 0.86, 0.6).multiplyScalar(1.4 * e.luz);
    for (const d of gotas) {
      const k = (((e.t / d.per + d.fase) % 1) + 1) % 1;
      d.me.position.set(d.x, 1.37 - k * k * 0.8, d.z);
      d.me.visible = k < 0.97;
    }
  };

  /** Su luz de adentro, para el arreglo de lámparas (también alumbra el túnel por las puertas). */
  const luz = (k: number): Luz | null =>
    k > 0.01 ? { pos: new THREE.Vector3(...OTRO.domo).applyMatrix4(g.matrixWorld), color: new THREE.Vector3(1.0, 0.82, 0.55).multiplyScalar(0.5 * k), zona: ZONA.tunel } : null;

  return {
    grupo: g,
    actualizar,
    luz,
    desechar: () => {
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
    },
  };
};
