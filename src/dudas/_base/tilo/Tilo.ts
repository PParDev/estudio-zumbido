// Tilo armado con primitivas (medidas y colores de la biblia, ver medidas.ts) y su esqueleto simple:
//   raiz (piso, gira) → cadera (sube/baja) → torso (sudadera, brazos, cuello → cabeza) y piernas
//   cabeza: cráneo con escala (cara, pelo, orejas) + remolino sin escala
// `crearTilo` lo arma una vez; `aplicar(estado)` lo pone en la pose de un cuadro (ver actuacion.ts).
import * as THREE from 'three';
import { clamp, mezcla, type V3 } from '../motor/curvas';
import { capsulaColgada, elipsoide, esfera, malla, torno, TuboVariable } from '../motor/formas';
import { materialContorno, ponerContorno, sombraContacto, toon, type Estudio } from '../motor/toon';
import type { EstadoTilo } from './actuacion';
import { COLOR, MED } from './medidas';
import { N_REMOLINO } from './remolino';

export type Tilo = ReturnType<typeof crearTilo>;

const R = MED.cabeza.r;

/** Punto sobre la esfera de la cabeza (coordenadas del cráneo) a partir de x, y en la cara, y su normal. */
export const enCabeza = (x: number, y: number, extra = 0): { p: THREE.Vector3; n: THREE.Vector3 } => {
  const z = Math.sqrt(Math.max(0, R * R - x * x - y * y));
  const n = new THREE.Vector3(x, y, z).normalize();
  return { p: n.clone().multiplyScalar(R + extra), n };
};

const Z = new THREE.Vector3(0, 0, 1);

/** Boca: tira de vértices sobre la cara que cambia de forma cada cuadro (línea, sonrisa, "o", abierta, chueca). */
class Boca {
  readonly grupo = new THREE.Group();
  private readonly fondo: THREE.BufferGeometry;
  private readonly lengua: THREE.BufferGeometry;
  private static readonly C = 24;

  constructor(estudio: Estudio) {
    const hacer = (hex: string, orden: number) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(Boca.C * 2 * 3), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(Boca.C * 2 * 3), 3));
      const idx: number[] = [];
      for (let i = 0; i < Boca.C - 1; i++) {
        const a = i * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
      g.setIndex(idx);
      const m = malla(g, toon(estudio, hex, { mundo: false, plano: true, lados: THREE.DoubleSide }), [0, 0, 0], this.grupo);
      m.userData.sinContorno = true;
      m.renderOrder = orden;
      m.frustumCulled = false;
      return g;
    };
    this.fondo = hacer(COLOR.boca, 2);
    this.lengua = hacer(COLOR.lengua, 3);
  }

  actualizar(ancho: number, curva: number, abre: number, chueca: number) {
    const C = Boca.C;
    const y0 = -0.1;
    const linea = 0.0115;
    const h = clamp(abre) * 0.062;
    // reparto de la abertura: sonrisa abierta = "D" (arriba casi plano); "o" = pareja
    const arriba = 0.5 - 0.36 * clamp(curva / 0.02);
    const pf = this.fondo.getAttribute('position') as THREE.BufferAttribute;
    const pl = this.lengua.getAttribute('position') as THREE.BufferAttribute;
    const nf = this.fondo.getAttribute('normal') as THREE.BufferAttribute;
    const nl = this.lengua.getAttribute('normal') as THREE.BufferAttribute;
    const poner = (attr: THREE.BufferAttribute, nor: THREE.BufferAttribute, i: number, x: number, y: number, extra: number) => {
      const { p, n } = enCabeza(x, y, extra);
      attr.setXYZ(i, p.x, p.y, p.z);
      nor.setXYZ(i, n.x, n.y, n.z);
    };
    for (let i = 0; i < C; i++) {
      const u = (i / (C - 1)) * 2 - 1;
      const x = (u * ancho) / 2;
      const media = y0 + curva * u * u + chueca * (0.009 * u + 0.006 * u * u * Math.sign(u));
      const forma = Math.pow(Math.max(0, 1 - u * u), 0.6);
      const ab = h * forma;
      const g = linea * (1 - 0.45 * u * u);
      const sup = media + ab * arriba + g / 2;
      const inf = media - ab * (1 - arriba) - g / 2;
      poner(pf, nf, i * 2, x, sup, 0.003);
      poner(pf, nf, i * 2 + 1, x, inf, 0.003);
      // lengua: abajo, en el centro, solo con la boca abierta
      const lw = Math.max(0, 1 - (u * u) / 0.42);
      const alto = h * 0.42 * lw * clamp((abre - 0.25) / 0.4);
      poner(pl, nl, i * 2, x * 0.95, inf + alto, 0.0045);
      poner(pl, nl, i * 2 + 1, x * 0.95, inf + 0.0005, 0.0045);
    }
    pf.needsUpdate = true;
    pl.needsUpdate = true;
    nf.needsUpdate = true;
    nl.needsUpdate = true;
  }
}

export const crearTilo = (estudio: Estudio) => {
  const m = (hex: string, brillo = 0) => toon(estudio, hex, { mundo: false, brillo });
  const mat = {
    piel: m(COLOR.piel, 0.12),
    sudadera: m(COLOR.sudadera, 0.18),
    cordon: m(COLOR.cordon),
    pantalon: m(COLOR.pantalon, 0.12),
    tenis: m(COLOR.tenis, 0.3),
    suela: m(COLOR.suela),
    pelo: toon(estudio, COLOR.pelo, { mundo: false, umbrales: [0.05, -0.45] }),
    ojo: toon(estudio, COLOR.ojo, { mundo: false, plano: true }),
    pupila: toon(estudio, COLOR.pupila, { mundo: false, plano: true }),
    brillo: toon(estudio, '#FFFFFF', { mundo: false, plano: true }),
    mejilla: toon(estudio, COLOR.mejilla, { mundo: false, plano: true }),
  };
  const contorno = materialContorno(estudio, 4.5, false);
  const contornoFino = materialContorno(estudio, 2.4, false);

  const raiz = new THREE.Group();
  raiz.name = 'Tilo';
  const sombra = sombraContacto(estudio, 0.45);
  sombra.position.y = 0.002;
  sombra.scale.set(0.46, 1, 0.38);
  raiz.add(sombra);

  const cadera = new THREE.Group();
  raiz.add(cadera);
  const torso = new THREE.Group();
  torso.rotation.order = 'YXZ';
  cadera.add(torso);
  const y0 = MED.cadera.y;

  // short (en la cadera) y sudadera de frijol (en el torso), aplastados de frente
  const short = malla(torno([[0.0, 0.17], [0.12, 0.172], [0.15, 0.2], [0.158, 0.25], [0.15, 0.3], [0.0, 0.31]].map(([r, y]) => [r, y - y0])), mat.pantalon, [0, 0, 0], cadera);
  short.scale.z = 0.86;
  const sud = malla(
    torno([[0.0, 0.262], [0.14, 0.265], [0.17, 0.29], [0.169, 0.34], [0.158, 0.41], [0.143, 0.465], [0.122, 0.515], [0.088, 0.548], [0.04, 0.563], [0.0, 0.566]].map(([r, y]) => [r, y - y0])),
    mat.sudadera,
    [0, 0, 0],
    torso,
  );
  sud.scale.z = 0.86;
  const resorteBajo = malla(new THREE.TorusGeometry(0.162, 0.017, 12, 48), mat.sudadera, [0, 0.287 - y0, 0], torso);
  resorteBajo.rotation.x = Math.PI / 2;
  resorteBajo.scale.set(1, 0.86, 1);
  // capucha bajada, detrás del cuello
  const capucha = malla(new THREE.TorusGeometry(0.085, 0.04, 14, 36), mat.sudadera, [0, 0.535 - y0, -0.075], torso);
  capucha.rotation.x = Math.PI / 2 - 0.55;
  capucha.scale.set(1.15, 1, 1);
  // cordones blancos
  const cordones: THREE.Mesh[] = [];
  for (const s of [1, -1]) {
    const g = new THREE.Group();
    g.position.set(s * 0.036, 0.522 - y0, 0.104);
    g.rotation.set(-0.32, 0, s * 0.06);
    torso.add(g);
    cordones.push(capsulaColgada(mat.cordon, 0.0065, 0.07, g));
    const punta = elipsoide(mat.cordon, [0.0095, 0.014, 0.0095], [0, -0.078, 0], g);
    cordones.push(punta);
  }

  // piernas
  const pierna: THREE.Group[] = [];
  const rodilla: THREE.Group[] = [];
  const tobillo: THREE.Group[] = [];
  for (const s of [1, -1]) {
    const pg = new THREE.Group();
    pg.position.set(s * MED.cadera.separacion, 0, 0);
    cadera.add(pg);
    capsulaColgada(mat.pantalon, MED.muslo.r, MED.muslo.largo, pg);
    const rg = new THREE.Group();
    rg.position.y = -MED.muslo.largo;
    pg.add(rg);
    capsulaColgada(mat.piel, MED.pantorrilla.r, MED.pantorrilla.largo - 0.01, rg);
    const tg = new THREE.Group();
    tg.position.y = -MED.pantorrilla.largo;
    rg.add(tg);
    elipsoide(mat.tenis, [0.072, 0.058, 0.118], [0, -0.012, 0.035], tg);
    elipsoide(mat.suela, [0.077, 0.024, 0.123], [0, -0.046, 0.035], tg);
    pierna.push(pg);
    rodilla.push(rg);
    tobillo.push(tg);
  }

  // brazos y manos (palma hacia el cuerpo; tres dedos y pulgar, como guante)
  const hombro: THREE.Group[] = [];
  const codo: THREE.Group[] = [];
  const dedos: THREE.Group[][] = [];
  const pulgar: THREE.Group[] = [];
  for (const s of [1, -1]) {
    const hg = new THREE.Group();
    hg.rotation.order = 'XZY';
    hg.position.set(s * MED.hombro.x, MED.hombro.y - y0, 0);
    torso.add(hg);
    capsulaColgada(mat.sudadera, MED.brazo.r, MED.brazo.largo, hg);
    const cg = new THREE.Group();
    cg.position.y = -MED.brazo.largo;
    hg.add(cg);
    capsulaColgada(mat.sudadera, MED.antebrazo.r, MED.antebrazo.largo - 0.015, cg);
    const puno = malla(new THREE.TorusGeometry(0.035, 0.012, 10, 28), mat.sudadera, [0, -MED.antebrazo.largo + 0.008, 0], cg);
    puno.rotation.x = Math.PI / 2;
    const mg = new THREE.Group();
    mg.position.y = -MED.antebrazo.largo;
    cg.add(mg);
    elipsoide(mat.piel, [0.034, 0.042, 0.044], [0, -0.03, 0], mg);
    const lista: THREE.Group[] = [];
    for (const dz of [0.025, 0, -0.025]) {
      const dg = new THREE.Group();
      dg.position.set(0, -0.058, dz);
      mg.add(dg);
      capsulaColgada(mat.piel, MED.dedo.r, MED.dedo.largo, dg);
      lista.push(dg);
    }
    const pg = new THREE.Group();
    pg.position.set(-s * 0.012, -0.022, 0.036);
    pg.rotation.set(0.9, 0, 0);
    mg.add(pg);
    capsulaColgada(mat.piel, 0.016, 0.022, pg);
    hombro.push(hg);
    codo.push(cg);
    dedos.push(lista);
    pulgar.push(pg);
  }

  // cabeza
  const cuello = new THREE.Group();
  cuello.rotation.order = 'YXZ';
  cuello.position.y = MED.cuello.y - y0;
  torso.add(cuello);
  const cabeza = new THREE.Group();
  cabeza.position.y = MED.cabeza.sobreCuello;
  cuello.add(cabeza);
  const craneo = new THREE.Group();
  craneo.scale.set(...MED.cabeza.escala);
  cabeza.add(craneo);
  malla(new THREE.SphereGeometry(R, 56, 40), mat.piel, [0, 0, 0], craneo);
  for (const s of [1, -1]) elipsoide(mat.piel, [0.034, 0.05, 0.028], [s * 0.229, -0.012, -0.005], craneo);
  // casquete de pelo liso, inclinado hacia atrás (la frente queda libre)
  const pelo = malla(new THREE.SphereGeometry(R + 0.012, 56, 30, 0, Math.PI * 2, 0, 1.3), mat.pelo, [0, 0, 0], craneo);
  pelo.rotation.x = -0.6;
  // nariz de bolita
  const nariz = enCabeza(0, -0.032, -0.006);
  const narizM = esfera(mat.piel, 0.025, [nariz.p.x, nariz.p.y, nariz.p.z], craneo);
  // mejillas
  for (const s of [1, -1]) {
    const c = enCabeza(s * 0.138, -0.068, -0.006);
    const me = elipsoide(mat.mejilla, [0.036, 0.024, 0.012], [c.p.x, c.p.y, c.p.z], craneo);
    me.quaternion.setFromUnitVectors(Z, c.n);
    me.userData.sinContorno = true;
  }
  // ojos
  const ojo: THREE.Group[] = [];
  const pupila: THREE.Mesh[] = [];
  const brillo: THREE.Mesh[] = [];
  for (const s of [1, -1]) {
    const c = enCabeza(s * 0.086, 0.018, -0.014);
    const g = new THREE.Group();
    g.position.copy(c.p);
    g.quaternion.setFromUnitVectors(Z, c.n.clone().add(new THREE.Vector3(0, 0, 0.9)).normalize());
    craneo.add(g);
    elipsoide(mat.ojo, [0.056, 0.074, 0.032], [0, 0, 0], g);
    const pu = elipsoide(mat.pupila, [0.031, 0.043, 0.012], [0, 0, 0.026], g);
    pu.userData.sinContorno = true;
    const br = esfera(mat.brillo, 0.0115, [0.012, 0.016, 0.04], g);
    br.userData.sinContorno = true;
    ojo.push(g);
    pupila.push(pu);
    brillo.push(br);
  }
  // cejas gruesas (lo que más actúa)
  const ceja: THREE.Mesh[] = [];
  const geoCeja = new THREE.CapsuleGeometry(0.0165, 0.05, 6, 14);
  geoCeja.rotateZ(Math.PI / 2);
  for (let i = 0; i < 2; i++) {
    const ce = malla(geoCeja, mat.pelo, [0, 0, 0], craneo);
    ce.userData.sinContorno = true;
    ceja.push(ce);
  }
  const boca = new Boca(estudio);
  craneo.add(boca.grupo);

  // remolino (sin la escala del cráneo) y su punto
  const tubo = new TuboVariable(N_REMOLINO, 12, 4);
  const remolino = malla(tubo.geo, mat.pelo, [0, 0, 0], cabeza);
  remolino.frustumCulled = false;
  const punto = esfera(mat.pelo, 1, [0, 0, 0], cabeza);

  ponerContorno(raiz, contorno);
  // contorno fino en los detalles chicos
  for (const o of [...cordones, narizM]) {
    o.children.filter((c) => c.userData.esContorno).forEach((c) => ((c as THREE.Mesh).material = contornoFino));
  }

  const aplicar = (e: EstadoTilo) => {
    const p = e.pose;
    raiz.position.set(e.x, 0, e.z);
    raiz.rotation.y = e.yaw;
    cadera.position.y = y0 + p.cadY;
    sombra.scale.set(0.46 * (1 - clamp(p.cadY, 0, 0.3) * 2), 1, 0.38 * (1 - clamp(p.cadY, 0, 0.3) * 2));
    sombra.position.y = 0.002;
    torso.rotation.set(p.incl, p.giro, p.ladeo);
    cuello.rotation.set(p.cabX, p.cabY, p.cabZ);

    const piernas: Array<[number, number]> = [
      [p.piernaL, p.rodillaL],
      [p.piernaR, p.rodillaR],
    ];
    [1, -1].forEach((s, i) => {
      const [ad, ro] = piernas[i];
      pierna[i].rotation.set(-ad, 0, s * p.abrePiernas);
      rodilla[i].rotation.set(ro, 0, 0);
      tobillo[i].rotation.set(ad - ro - p.incl * 0, 0, -s * p.abrePiernas);
    });

    const brazos = [
      { adel: p.adelL, abre: p.abreL, codo: p.codoL, tuerce: p.tuerceL, mano: p.manoL, senala: p.senalaL },
      { adel: p.adelR, abre: p.abreR, codo: p.codoR, tuerce: p.tuerceR, mano: p.manoR, senala: p.senalaR },
    ];
    [1, -1].forEach((s, i) => {
      const b = brazos[i];
      hombro[i].rotation.set(-b.adel, s * b.tuerce, s * b.abre);
      codo[i].rotation.set(-b.codo, 0, 0);
      dedos[i].forEach((d, j) => {
        const cierre = j === 0 ? mezcla(b.mano, 0, b.senala) : mezcla(b.mano, 1, b.senala);
        d.rotation.set(0, 0, -s * 1.9 * cierre);
      });
      pulgar[i].rotation.set(0.9 - 0.5 * Math.max(b.mano, b.senala), 0, -s * 0.9 * Math.max(b.mano, b.senala));
    });

    // ojos: abiertos × parpadeo; pupilas miran
    const abierto = Math.max(0.09, p.ojos * (1 - e.parpadeo));
    for (let i = 0; i < 2; i++) {
      ojo[i].scale.set(1 + 0.12 * (p.ojos - 1), abierto, 1);
      pupila[i].scale.set(0.031 * p.pupila, 0.043 * p.pupila, 0.012);
      pupila[i].position.set(p.mirarX * 0.019, p.mirarY * 0.022, 0.026);
      brillo[i].position.set(p.mirarX * 0.019 + 0.012 * p.pupila, p.mirarY * 0.022 + 0.017 * p.pupila, 0.04);
      brillo[i].visible = abierto > 0.45;
    }
    // cejas
    [1, -1].forEach((s, i) => {
      const alto = 0.122 + p.cejaAlto + s * p.cejaAsim * 0.5 + 0.02 * (p.ojos - 1) - 0.01 * e.parpadeo;
      const c = enCabeza(s * 0.088, alto, 0.006);
      ceja[i].position.copy(c.p);
      ceja[i].quaternion.setFromUnitVectors(Z, c.n);
      ceja[i].rotateZ(-s * p.cejaAng + s * 0.08);
    });
    boca.actualizar(p.bocaAncho, p.bocaCurva, p.bocaAbre, p.bocaChueca);

    // remolino
    tubo.actualizar(e.remolino.puntos, e.remolino.radios);
    const rp = e.remolino.rPunto;
    punto.visible = rp > 0.003;
    punto.scale.setScalar(Math.max(rp, 1e-3));
    punto.position.set(...(e.remolino.punto as V3));
  };

  // craneo: para accesorios de un video (p. ej. mantequilla en la cara), sin cambiar a Tilo
  return { grupo: raiz, craneo, aplicar };
};
