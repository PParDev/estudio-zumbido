// La torre por dentro (guion.md, Lugar 1): tubo de acero cónico de 101 m, bridas con tuercas, 4 plataformas con
// trampilla y barandal amarillo, escalera con cable de línea de vida, anillos de anclaje, haz de cables negros con
// abrazaderas y lazo colgante arriba, lámparas chicas cada ~4 m, base de concreto con puerta quemada de luz y
// gabinetes con pictograma de rayo. Por fuera: la misma torre blanca (se ve desde el techo).
import * as THREE from 'three';
import { base, emisor, material, type Comunes } from './materiales';
import { LAMPARAS } from './luz';
import { barra, caja, circulo, losaConHueco, tubo, type V3 } from './util';
import { ALTO_TORRE, ANG, PLATAFORMAS, radioTorre, TRAMPILLA, zCable, zEscalera } from '../medidas';
import { ANILLO_PLATAFORMA } from '../manos';

const enPared = (ang: number, y: number, adentro = 0): V3 => {
  const r = radioTorre(y) - adentro;
  return [r * Math.cos(ang), y, r * Math.sin(ang)];
};

/** Pictograma genérico de riesgo eléctrico (triángulo amarillo con rayo), dibujado en canvas. */
const texturaRayo = () => {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const x = cv.getContext('2d');
  if (!x) throw new Error('canvas 2d');
  x.fillStyle = '#9ea2a3';
  x.fillRect(0, 0, 128, 128);
  x.fillStyle = '#e9b818';
  x.strokeStyle = '#111';
  x.lineWidth = 8;
  x.beginPath();
  x.moveTo(64, 12);
  x.lineTo(118, 112);
  x.lineTo(10, 112);
  x.closePath();
  x.fill();
  x.stroke();
  x.fillStyle = '#111';
  x.beginPath();
  x.moveTo(70, 38);
  x.lineTo(50, 78);
  x.lineTo(64, 78);
  x.lineTo(56, 104);
  x.lineTo(80, 64);
  x.lineTo(66, 64);
  x.closePath();
  x.fill();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export const construirTorre = (c: Comunes) => {
  const g = new THREE.Group();
  const mats: THREE.Material[] = [];
  const m = <T extends THREE.Material>(x: T) => {
    mats.push(x);
    return x;
  };
  const pared = m(base(c, '#d9dbd8', 1, { side: THREE.BackSide }));
  const paredDoble = m(base(c, '#d4d6d3', 1, { side: THREE.DoubleSide }));
  const blanco = m(base(c, '#e6e8e6', 0));
  const acero = m(base(c, '#8e9396', 0));
  const aluminio = m(base(c, '#b9bec0', 0));
  const chapa = m(base(c, '#aeb3b5', 3, { side: THREE.DoubleSide }));
  const amarillo = m(base(c, '#d9a514', 0));
  const negro = m(base(c, '#141516', 0));
  const concreto = m(base(c, '#8c8b86', 6));
  const gris = m(base(c, '#7d8386', 0));
  const lampara = m(emisor(c, '#e9f0ff', 5.0));
  const puertaLuz = m(emisor(c, '#f4f6ff', 9.0));
  const rayo = texturaRayo();
  const letrero = m(material('LETRERO', c, { map: { value: rayo } }));

  // ── tubo (adentro y afuera)
  const rAbajo = radioTorre(0);
  const rArriba = radioTorre(ALTO_TORRE);
  const tuboIn = new THREE.Mesh(new THREE.CylinderGeometry(rArriba, rAbajo, ALTO_TORRE, 56, 1, true), pared);
  tuboIn.position.y = ALTO_TORRE / 2;
  g.add(tuboIn);
  const tuboOut = new THREE.Mesh(new THREE.CylinderGeometry(rArriba + 0.03, rAbajo + 0.03, ALTO_TORRE, 40, 1, true), blanco);
  tuboOut.position.y = ALTO_TORRE / 2;
  g.add(tuboOut);

  // ── piso de concreto
  const piso = new THREE.Mesh(new THREE.CircleGeometry(rAbajo, 40), concreto);
  piso.rotation.x = -Math.PI / 2;
  piso.position.y = 0.001;
  g.add(piso);

  // ── puerta abierta (luz de día quemada) y su marco
  {
    const r = rAbajo - 0.01;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.1), puertaLuz);
    p.position.set(r * Math.cos(ANG.puerta), 1.12, r * Math.sin(ANG.puerta));
    p.lookAt(0, 1.12, 0);
    g.add(p);
    const marco = new THREE.Mesh(new THREE.BoxGeometry(1.08, 2.28, 0.06), gris);
    marco.position.copy(p.position).multiplyScalar(1.005);
    marco.position.y = 1.12;
    marco.lookAt(0, 1.12, 0);
    marco.scale.set(1, 1, 1);
    const hueco = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.12, 0.08), puertaLuz);
    hueco.position.copy(marco.position);
    hueco.quaternion.copy(marco.quaternion);
    g.add(marco, hueco);
  }

  // ── gabinetes eléctricos (sin letreros salvo el rayo)
  [-130, -150, -170].forEach((deg, k) => {
    const a = (deg * Math.PI) / 180;
    const r = rAbajo - 0.45;
    const gab = new THREE.Group();
    caja(gab, gris, -0.4, 0.4, 0, 1.9 - k * 0.15, -0.25, 0.25);
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), letrero);
    l.position.set(0, 1.45 - k * 0.15, -0.252);
    l.rotation.y = Math.PI;
    gab.add(l);
    gab.position.set(r * Math.cos(a), 0, r * Math.sin(a));
    gab.lookAt(0, 0, 0);
    gab.rotateY(Math.PI);
    g.add(gab);
  });

  // ── escalera: largueros, peldaños cada 0.28 m, cable de la línea de vida
  {
    const y0 = 0;
    const y1 = ALTO_TORRE - 0.05;
    for (const x of [-0.225, 0.225]) {
      barra(g, aluminio, [x, y0, zEscalera(y0) + 0.0], [x, y1, zEscalera(y1)], 0.022, 6).scale.set(1, 1, 2.2);
    }
    const n = Math.floor((y1 - 0.3) / 0.28);
    const peldano = new THREE.CylinderGeometry(0.016, 0.016, 0.45, 8);
    peldano.rotateZ(Math.PI / 2);
    const inst = new THREE.InstancedMesh(peldano, aluminio, n);
    const mm = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const y = 0.3 + i * 0.28;
      mm.makeTranslation(0, y, zEscalera(y));
      inst.setMatrixAt(i, mm);
    }
    g.add(inst);
    barra(g, acero, [0, 0.1, zCable(0.1)], [0, y1, zCable(y1)], 0.008, 6);
    // soportes del cable cada ~8 m
    for (let y = 4; y < y1; y += 8) caja(g, acero, -0.03, 0.03, y - 0.04, y + 0.04, zEscalera(y), zCable(y) + 0.01);
  }

  // ── bridas con tuercas (2 m abajo de cada plataforma) y costuras ya van en la pared
  {
    const tuerca = new THREE.CylinderGeometry(0.028, 0.028, 0.05, 6);
    tuerca.rotateX(Math.PI / 2);
    const ys = PLATAFORMAS.map((y) => y - 2).concat([ALTO_TORRE - 4]);
    const inst = new THREE.InstancedMesh(tuerca, acero, ys.length * 120);
    const mm = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    let k = 0;
    for (const y of ys) {
      const r = radioTorre(y);
      const anillo = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.02, r - 0.02, 0.14, 56, 1, true), paredDoble);
      anillo.position.y = y;
      anillo.scale.set(0.93, 1, 0.93);
      g.add(anillo);
      const tapaA = new THREE.Mesh(new THREE.RingGeometry(r * 0.93 - 0.02, r, 56), paredDoble);
      tapaA.rotation.x = Math.PI / 2;
      tapaA.position.y = y - 0.07;
      const tapaB = tapaA.clone();
      tapaB.rotation.x = -Math.PI / 2;
      tapaB.position.y = y + 0.07;
      g.add(tapaA, tapaB);
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a + Math.PI / 2);
        const rr = r * 0.93 - 0.03;
        mm.compose(new THREE.Vector3(rr * Math.cos(a), y + 0.09, rr * Math.sin(a)), q, new THREE.Vector3(1, 1, 1));
        inst.setMatrixAt(k++, mm);
      }
    }
    g.add(inst);
  }

  // ── plataformas con trampilla y barandal
  const tapas: THREE.Object3D[] = [];
  for (const y of PLATAFORMAS) {
    const r = radioTorre(y) - 0.01;
    const hueco = { x0: -TRAMPILLA.medioX, x1: TRAMPILLA.medioX, z0: -(r - TRAMPILLA.desdePared), z1: -(r - TRAMPILLA.hastaPared) };
    const losa = new THREE.Mesh(losaConHueco(circulo(r), { x0: hueco.x0, x1: hueco.x1, z0: hueco.z1, z1: hueco.z0 }), chapa);
    losa.position.y = y;
    g.add(losa);
    // canto de la losa y vigas abajo
    const canto = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12, 56, 1, true), aluminio);
    canto.position.y = y - 0.06;
    g.add(canto);
    for (const x of [-0.9, 0.9]) caja(g, gris, x - 0.05, x + 0.05, y - 0.22, y - 0.01, -Math.sqrt(r * r - x * x), Math.sqrt(r * r - x * x));
    // borde amarillo del hueco
    const zA = hueco.z0;
    const zB = hueco.z1;
    caja(g, amarillo, hueco.x0 - 0.05, hueco.x0, y, y + 0.03, zA, zB);
    caja(g, amarillo, hueco.x1, hueco.x1 + 0.05, y, y + 0.03, zA, zB);
    caja(g, amarillo, hueco.x0 - 0.05, hueco.x1 + 0.05, y, y + 0.03, zB, zB + 0.05);
    // barandal bajo a los dos lados
    for (const x of [hueco.x0 - 0.1, hueco.x1 + 0.1]) {
      barra(g, amarillo, [x, y, zA + 0.08], [x, y + 1.05, zA + 0.08], 0.022);
      barra(g, amarillo, [x, y, zB + 0.12], [x, y + 1.05, zB + 0.12], 0.022);
      barra(g, amarillo, [x, y + 1.05, zA + 0.08], [x, y + 1.05, zB + 0.12], 0.022);
      barra(g, amarillo, [x, y + 0.55, zA + 0.08], [x, y + 0.55, zB + 0.12], 0.018);
    }
    // tapa con bisagra en el lado +x (se abre hacia arriba)
    const piv = new THREE.Group();
    piv.position.set(hueco.x1, y + 0.035, (zA + zB) / 2);
    const tapa = new THREE.Group();
    caja(tapa, chapa, -0.74, 0, 0, 0.035, -0.385, 0.385);
    caja(tapa, amarillo, -0.74, -0.7, 0.035, 0.05, -0.385, 0.385);
    caja(tapa, acero, -0.6, -0.5, 0.035, 0.07, -0.05, 0.05);
    piv.add(tapa);
    g.add(piv);
    tapas.push(piv);
    // anillo de anclaje en la pared, a la derecha de la escalera
    const an = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.009, 8, 20), acero);
    const ap = y === 20 ? ANILLO_PLATAFORMA : enPared(-75 * (Math.PI / 180), y + 1.3, 0.03);
    an.position.set(...ap);
    an.lookAt(0, ap[1], 0);
    g.add(an);
    caja(g, acero, ap[0] - 0.04, ap[0] + 0.04, ap[1] - 0.09, ap[1] - 0.04, ap[2] - 0.03, ap[2] + 0.02);
  }

  // ── haz de cables de potencia (5) por la pared, con abrazaderas; arriba el lazo colgante
  {
    const ang = ANG.cables;
    const offs = [-0.12, -0.06, 0, 0.06, 0.12];
    const tAng = new THREE.Vector3(-Math.sin(ang), 0, Math.cos(ang));
    offs.forEach((o, k) => {
      const pa = enPared(ang, 0, 0.1);
      const pb = enPared(ang, 90, 0.1);
      const pt = (p: V3, dy = 0): V3 => [p[0] + tAng.x * o, p[1] + dy, p[2] + tAng.z * o];
      barra(g, negro, pt(pa), pt(pb), 0.04, 8);
      // lazo: sale de la pared a 90 m, baja colgando y sube al centro (la góndola gira)
      const w = enPared(ang, 90, 0.1);
      const w2 = enPared(ang, 92.5, 0.35);
      const lazo: V3[] = [
        pt(w),
        pt(w2),
        [0.95 + o, 93.0, -0.35 + o * 0.5],
        [0.85 + o, 89.2 - k * 0.08, -0.5 + o * 0.5],
        [0.45 + o, 88.6 - k * 0.06, -0.35 + o * 0.5],
        [0.15 + o * 0.6, 91.5, -0.1 + o * 0.5],
        [0.05 + o * 0.5, 96.5, 0.05 + o * 0.5],
        [0.05 + o * 0.5, ALTO_TORRE + 0.3, 0.05 + o * 0.5],
      ];
      const lz = new THREE.Mesh(tubo(lazo, 0.04, 80, 8), negro);
      g.add(lz);
    });
    const abr = new THREE.BoxGeometry(0.4, 0.06, 0.12);
    const n = 44;
    const inst = new THREE.InstancedMesh(abr, acero, n);
    const mm = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -ang + Math.PI / 2);
    for (let i = 0; i < n; i++) {
      const y = 1 + i * 2;
      const p = enPared(ang, y, 0.07);
      mm.compose(new THREE.Vector3(...p), q, new THREE.Vector3(1, 1, 1));
      inst.setMatrixAt(i, mm);
    }
    g.add(inst);
  }

  // ── lámparas de la pared (difusor emisivo; las cercanas alumbran desde luz.ts)
  {
    const geo = new THREE.BoxGeometry(0.26, 0.07, 0.07);
    const lt = LAMPARAS.filter((l) => l.tipo === 'torre');
    const inst = new THREE.InstancedMesh(geo, lampara, lt.length);
    const caj = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.1, 0.06), gris, lt.length);
    const mm = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    lt.forEach((l, i) => {
      const a = Math.atan2(l.p[2], l.p[0]);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a + Math.PI / 2);
      mm.compose(new THREE.Vector3(l.p[0] * 0.985, l.p[1], l.p[2] * 0.985), q, new THREE.Vector3(1, 1, 1));
      inst.setMatrixAt(i, mm);
      mm.compose(new THREE.Vector3(l.p[0] * 1.005, l.p[1], l.p[2] * 1.005), q, new THREE.Vector3(1, 1, 1));
      caj.setMatrixAt(i, mm);
    });
    g.add(inst, caj);
  }

  return {
    grupo: g,
    /** Tapa de la plataforma 1 (0 cerrada, 1 abierta); las otras se quedan cerradas. */
    ponerTapa: (abierta: number) => {
      tapas[0].rotation.z = -abierta * (93 * Math.PI) / 180;
    },
    desechar: () => {
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      mats.forEach((x) => x.dispose());
      rayo.dispose();
    },
  };
};
