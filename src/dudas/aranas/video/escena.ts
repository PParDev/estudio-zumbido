// Escena de "aranas": corredor de noche, hamaca, araña, Tilo y el mundo de gis visto desde donde lo ve la araña.
// Todo es función del cuadro (Remotion pinta los cuadros en cualquier orden).
import * as THREE from 'three';
import { aplicarToma, tomaEn } from '../../_base/motor/camara';
import { nivelCongelado, tiempoMundo } from '../../_base/motor/congelado';
import type { Contexto, Montaje } from '../../_base/motor/Lienzo';
import { crearEstudio } from '../../_base/motor/toon';
import { evaluarTilo } from '../../_base/tilo/actuacion';
import { crearTilo } from '../../_base/tilo/Tilo';
import { AMARILLO, crearPizarron } from '../../_base/pizarron';
import { textoGis } from '../../_base/motor/gis';
import { X, Y } from '../../_base/pizarron';
import { crearArana, crearMosquito } from './arana';
import { crearCorredor, VIGA } from './corredor';
import { cabezaEnHamaca, CAMARA, ESCALA_A, HIP_HAMACA, L, ORIGEN_A, porta, TILO, type Porta } from './actuacion';
import * as G from './formasGis';
import { CONGELADO, FPS, T } from './tiempos';
import { mx, mx3, pista, pista3, rp, rs, sv, texturaRadial, type P3 } from './util';

const FONDO = '#141A33';

export const montarAranas = ({ scene, ancho, alto, cam }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  scene.background = new THREE.Color(FONDO);
  estudio.u.uPapel.value.set('#3A4A86');

  const corredor = crearCorredor(estudio, scene);

  // ---- Tilo dentro de su porta (cadera como pivote) ----
  const tilo = crearTilo(estudio);
  const portaG = new THREE.Group();
  const baja = new THREE.Group();
  baja.position.y = -0.35;
  baja.add(tilo.grupo);
  portaG.add(baja);
  scene.add(portaG);

  // ---- la araña y el mosquito ----
  const arana = crearArana(estudio);
  scene.add(arana.grupo);
  const ESC_ARANA = 0.021;
  const mosquito = crearMosquito(estudio);
  mosquito.grupo.scale.setScalar(0.03);
  scene.add(mosquito.grupo);
  const bulto = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: '#EEF1FF', toneMapped: false }));
  bulto.scale.set(0.014, 0.02, 0.014);
  scene.add(bulto);

  // ---- mundo de la araña (gis chiquito sobre la viga) ----
  const mundoA = new THREE.Group();
  mundoA.position.set(...ORIGEN_A);
  mundoA.rotation.y = Math.PI;
  mundoA.scale.setScalar(ESCALA_A);
  scene.add(mundoA);
  const sub = (p: P3 = [0, 0, 0]) => {
    const g = new THREE.Group();
    g.position.set(...p);
    mundoA.add(g);
    return g;
  };

  // ---- gis ----
  const piz = crearPizarron(scene);
  const W = 0.012; // ancho del gis a escala de la hamaca
  const WA = 0.0045; // ancho del gis en el mundo de la araña (el ancho va en metros del mundo, no se escala)
  const B = (lineas: G.Linea[], dibuja: [number, number], borra: [number, number], padre?: THREE.Object3D, ancho = WA, color?: typeof AMARILLO) =>
    piz.pieza(lineas, dibuja, borra, color ? { ancho, padre, color } : { ancho, padre });
  const texto = (s: string, c: P3, h: number, dibuja: [number, number], borra: [number, number], padre: THREE.Object3D, ancho = WA, color?: typeof AMARILLO) =>
    B(textoGis(s, c, h, X, Y, 7), dibuja, borra, padre, ancho, color);

  // contorno de Tilo dormido que se queda en la hamaca
  const cont = new THREE.Group();
  cont.position.set(HIP_HAMACA[0], HIP_HAMACA[1] + 0.16, HIP_HAMACA[2]);
  scene.add(cont);
  B(G.contornoDormido(), [T.congela + 0.4, T.congela + 1.3], [T.descongela - 0.3, T.descongela + 0.2], cont, W);
  // latidos: tres aros por latido que salen del pecho
  const pecho: P3 = [-0.05, 0, 0];
  for (let k = 0; k < 7; k++) {
    const a = T.n7 + 0.4 + k * 0.8;
    [0.12, 0.24, 0.36].forEach((r, j) => B([G.arco(pecho, r, r * 0.8, 0, Math.PI * 2, 'xz', 36)], [a + j * 0.1, a + j * 0.1 + 0.08], [a + 0.45 + j * 0.05, a + 0.6 + j * 0.05], cont, W));
  }
  // respiración: flechas que suben y bajan junto al pecho
  const flechas = new THREE.Group();
  flechas.position.set(HIP_HAMACA[0] - 0.05, HIP_HAMACA[1] + 0.2, HIP_HAMACA[2] + 0.32);
  scene.add(flechas);
  for (let k = 0; k < 2; k++) {
    const a = T.pecho + k * 1.0;
    B(G.flechaXY([0, 0, 0], [0, 0.3, 0], 0.07), [a, a + 0.3], [a + 0.5, a + 0.6], flechas, W);
    B(G.flechaXY([0.12, 0.3, 0], [0.12, 0, 0], 0.07), [a + 0.5, a + 0.8], [a + 0.95, a + 1.0], flechas, W);
  }
  // ronquido en zigzag que sube de la boca, y aros que suben hasta la viga
  const zig = new THREE.Group();
  const boca = cabezaEnHamaca(0.12);
  zig.position.set(boca.c[0] - 0.05, boca.c[1] + 0.25, VIGA.z + 0.1);
  scene.add(zig);
  B([G.zigzag([0, 0, 0], 1.05, 0.05, 14)], [T.ronca, T.ronca + 0.9], [T.n8 - 0.3, T.n8 + 0.1], zig, W);
  for (let k = 0; k < 6; k++) {
    const a = T.ronca + 0.2 + k * 0.3;
    const y = 0.25 + k * 0.2;
    B([G.arco([0, y, 0], 0.14 + k * 0.03, 0.1 + k * 0.02, 0, Math.PI * 2, 'xz', 30)], [a, a + 0.12], [a + 0.6, a + 0.75], zig, W);
  }

  // --- S1: la araña de gis, la lupa y las ranuras ---
  const ag = sub([-1.3, 1.65, -0.8]);
  B(G.aranaGis([0, 0, 0], 1.3, true), [T.n8, T.n8 + 0.8], [T.n10 - 0.4, T.n10], ag);
  const agPatas = new THREE.Group();
  agPatas.position.set(0, -0.39, 0);
  ag.add(agPatas);
  B(G.mover(G.patasDelanteras([0, 0.39, 0], 1.3), [0, 0, 0]), [T.n8 + 0.6, T.n8 + 0.9], [T.n10 - 0.4, T.n10], agPatas);
  const LUPA: P3 = [0.95, 1.85, -0.8];
  B(G.lupa(LUPA, 0.72), [T.n8 + 1.0, T.n8 + 1.6], [T.n9 - 0.2, T.n9 + 0.2], mundoA);
  B(G.pataLupa(LUPA, 0.62), [T.n8 + 1.4, T.n8 + 2.0], [T.n9 - 0.2, T.n9 + 0.2], mundoA);
  B(G.ranuras(LUPA, 0.62), [T.ranuras, T.ranuras + 0.8], [T.n9 - 0.2, T.n9 + 0.2], mundoA);
  [1.0, 1.8, 2.6].forEach((d) => B(G.ranuras([LUPA[0], LUPA[1], LUPA[2] + 0.02], 0.62), [T.ranuras + d, T.ranuras + d + 0.05], [T.ranuras + d + 0.35, T.ranuras + d + 0.4], mundoA, WA * 1.6, AMARILLO));
  B(G.mayus('SIENTE CON', [0, 3.55, -0.8], 0.34, 1), [T.s1, T.s1 + 0.8], [T.n9 + 0.4, T.n9 + 0.8], mundoA, WA * 1.2, AMARILLO);
  B(G.mayus('LAS PATAS', [0, 3.0, -0.8], 0.34, 2), [T.s1 + 0.5, T.s1 + 1.2], [T.n9 + 0.4, T.n9 + 0.8], mundoA, WA * 1.2, AMARILLO);
  B(G.flechaXY([0.5, 2.72, -0.8], [0.92, 2.05, -0.8], 0.14), [T.s1 + 1.1, T.s1 + 1.4], [T.n9 + 0.4, T.n9 + 0.8], mundoA, WA, AMARILLO);
  // peligro
  B(G.peligro([-1.3, 2.75, -0.8], 0.8), [T.peligro - 0.2, T.peligro + 0.4], [T.n10 - 0.4, T.n10], mundoA, WA * 1.3, AMARILLO);

  // --- el plano de la casa (en el piso del mundo de la araña) ---
  const plano = sub([0, 0.02, -0.6]);
  const pc = G.planoCasa(4, 4);
  const BP: [number, number] = [T.n12 - 0.6, T.n12 - 0.1];
  B(pc.muros, [T.n10, T.n10 + 1.4], BP, plano);
  B(pc.cama, [T.n10 + 1.1, T.n10 + 1.7], BP, plano);
  B(pc.telas, [T.n10 + 1.6, T.rincones + 0.5], BP, plano);
  B(pc.moscas, [T.rincones, T.rincones + 0.4], BP, plano);
  B(pc.caminos, [T.rincones + 0.6, T.rincones + 2.8], BP, plano, WA * 0.8);
  // calendario sobre la cama
  const CAL: P3 = [pc.cama0[0], 1.5, -0.6 + pc.cama0[2]];
  B(G.arosCalendario(CAL, 1.1, 0.95), [T.n11, T.n11 + 0.3], BP, mundoA);
  const HOJAS = 12;
  const hoja = (i: number) => T.n11 + 0.4 + i * 0.2;
  for (let i = 0; i < HOJAS; i++) {
    const ultima = i === HOJAS - 1;
    B(G.hojaCalendario(CAL, 1.1, 0.95), [hoja(i), hoja(i) + 0.04], ultima ? BP : [hoja(i + 1) - 0.02, hoja(i + 1)], mundoA);
  }
  // dos arañitas cruzan la cama en todo el año
  const cruzan = [sub(), sub()];
  [3, 9].forEach((i, k) => B(G.aranita([0, 0, 0], 0.22, 'xz'), [hoja(i), hoja(i) + 0.05], [hoja(i) + 1.0, hoja(i) + 1.05], cruzan[k]));
  texto('1 o 2 por cama', [0.1, 2.85, -2.4], 0.36, [T.s2, T.s2 + 0.9], [T.n12 - 0.4, T.n12], mundoA, WA * 1.2, AMARILLO);

  // --- la boca-cueva ---
  const CARA: P3 = [0.35, 2.75, -1.6];
  const cara = G.caraCueva(CARA, 1.05);
  const BC: [number, number] = [T.n14 - 0.5, T.n14 - 0.1];
  B(cara.cabeza, [T.n12, T.n12 + 1.1], BC, mundoA);
  B(cara.ojoD, [T.n12 + 0.7, T.n12 + 1.0], [T.cara, T.cara + 0.05], mundoA);
  B(cara.boca, [T.n12 + 0.5, T.n12 + 1.3], BC, mundoA);
  B(cara.ojoAbierto, [T.cara, T.cara + 0.25], BC, mundoA);
  const vientos = sub();
  for (let k = 0; k < 4; k++) {
    const a: P3 = [CARA[0] - 0.25 + k * 0.17, CARA[1] - 0.82, CARA[2] + 0.02];
    const b: P3 = [CARA[0] - 1.6 + k * 0.25, CARA[1] - 1.55 - k * 0.1, CARA[2] + 0.02];
    B([G.onda(a, b, 0.06, 2.5)], [T.cueva - 0.8 + k * 0.15, T.cueva - 0.2 + k * 0.15], [T.n13 + 0.4, T.n13 + 0.8], vientos);
  }
  const ac = sub();
  B(G.aranaGis([0, 0, 0], 0.5), [T.n12 + 1.2, T.n12 + 1.6], [T.n14 - 0.6, T.n14 - 0.3], ac);

  // --- la respuesta: tarjeta con ocho arañitas, el 8 y el sello MITO ---
  const TARJ: P3 = [0.15, 3.1, -1.45];
  const fondoTarj = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.7), new THREE.MeshBasicMaterial({ color: '#141B3A', transparent: true, opacity: 0, depthWrite: false }));
  fondoTarj.position.set(TARJ[0], TARJ[1], TARJ[2] - 0.02);
  mundoA.add(fondoTarj);
  const BT: [number, number] = [T.n15 - 0.3, T.n15 + 0.1];
  B([G.marco(TARJ, 3.2, 2.6)], [T.n14, T.n14 + 0.4], BT, mundoA);
  for (let i = 0; i < 8; i++) {
    const c: P3 = [TARJ[0] - 1.25 + (i % 4) * 0.42, TARJ[1] + (i < 4 ? 0.72 : 0.18), TARJ[2]];
    B(G.aranita(c, 0.34), [T.n14 + 0.25 + i * 0.12, T.n14 + 0.4 + i * 0.12], BT, mundoA, WA * 0.9);
  }
  texto('8', [TARJ[0] + 1.0, TARJ[1] + 0.45, TARJ[2]], 0.95, [T.n14 + 1.0, T.n14 + 1.4], BT, mundoA, WA * 1.8);
  const mito = sub([TARJ[0], TARJ[1] - 0.48, TARJ[2] + 0.05]);
  mito.rotation.z = 0.12;
  B([...G.mayus('MITO', [0, 0, 0], 0.55, 4), G.marco([0, 0, 0], 2.1, 0.82)], [T.s3, T.s3 + 0.3], BT, mito, WA * 2.0, AMARILLO);
  texto('0 casos documentados', [TARJ[0], TARJ[1] - 1.08, TARJ[2]], 0.22, [T.s3 + 0.6, T.s3 + 1.4], BT, mundoA, WA * 0.9);

  // --- la moneda que cae de canto ---
  const moneda = sub();
  B([G.arco([0, 0, 0], 0.16, 0.16, 0, Math.PI * 2, 'xy', 28), G.arco([0, 0, 0], 0.1, 0.1, 0, Math.PI * 2, 'xy', 20)], [T.n15 - 0.15, T.n15], [T.n16 - 0.2, T.n16], moneda);

  // --- la revista y la firma que se revuelve ---
  const REV: P3 = [0.15, 2.45, -1.45];
  const BR: [number, number] = [T.descongela - 0.5, T.descongela];
  B(G.revista(REV, 2.6, 1.6), [T.n16, T.n16 + 0.8], BR, mundoA);
  const FIRMA: P3 = [REV[0] + 0.65, REV[1] + 0.48, REV[2] + 0.01];
  B(G.garabato(FIRMA, 0.95, 0.14, 1), [T.n16 + 0.8, T.n16 + 1.3], [T.n16 + 2.0, T.n16 + 2.02], mundoA);
  for (let k = 0; T.n16 + 2.0 + k * 0.18 < T.inventada - 0.3; k++) {
    const a = T.n16 + 2.0 + k * 0.18;
    B(G.garabato(FIRMA, 0.95, 0.14, 2 + k), [a, a + 0.02], [a + 0.18, a + 0.2], mundoA);
  }
  B(G.lupa([FIRMA[0], FIRMA[1], FIRMA[2] + 0.02], 0.42), [T.n16 + 1.2, T.n16 + 1.6], BR, mundoA);

  // ---- viñeta pegada a la cámara (rincones en sombra morada) ----
  scene.add(cam);
  const txVin = texturaRadial([
    [0, 'rgba(0,0,0,0)'],
    [0.55, 'rgba(0,0,0,0)'],
    [1, 'rgba(0,0,0,1)'],
  ]);
  const vineta = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: txVin, color: '#120C2A', transparent: true, opacity: 0.75, depthTest: false, depthWrite: false, toneMapped: false }),
  );
  vineta.renderOrder = 999;
  cam.add(vineta);

  // giro de Tilo: rumbo, reclinado, giro sobre su eje largo (para dar la cara a la cámara) y bamboleo
  const giroPorta = (pp: Porta) =>
    new THREE.Quaternion()
      .setFromAxisAngle(new THREE.Vector3(0, 1, 0), pp.yaw)
      .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), pp.reclina - Math.PI / 2))
      .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), pp.gira))
      .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), pp.roll));
  const cabeza = (pp: Porta) => {
    const qq = giroPorta(pp);
    const c = new THREE.Vector3(0, 0.35 * pp.escala, 0).applyQuaternion(qq).add(new THREE.Vector3(...pp.pos));
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(qq);
    const abajo = new THREE.Vector3(0, -1, 0).applyQuaternion(qq);
    const lado = n.clone().cross(abajo.clone().negate());
    if (lado.y < 0) lado.negate();
    return { c, n, abajo, lado };
  };
  const CAB0 = cabeza(porta(0));
  // la araña cuelga frente a la cara, a un lado y arriba de la boca, para que la cara y la boca se lean
  const BOCA = CAB0.c.clone().addScaledVector(CAB0.n, 0.35).addScaledVector(CAB0.lado, 0.4).addScaledVector(CAB0.abajo, -0.12).toArray() as P3;
  const CAB_REMATE = cabeza(porta(T.mosquito));
  const q = new THREE.Quaternion();
  const qa = new THREE.Quaternion();

  return {
    actualizar: (cuadro: number) => {
      const t = cuadro / FPS;
      const tm = tiempoMundo(t, CONGELADO);
      const frio = nivelCongelado(t, CONGELADO);
      estudio.u.uCongelado.value = frio;

      // hamaca a medio vaivén cuando se congela (pasa por cero en T.congela)
      const vaiven = 0.045 * Math.sin((tm - T.congela) * 1.6) * (t > T.remate + 0.4 && t < T.ronquido + 2.7 ? 1.6 : 1);
      const temblor = rp(t, T.n7 + 1.6, T.n7 + 2.6) * (1 - rp(t, T.n8 + 0.3, T.n8 + 1.2)) + rs(t, T.ronquido, T.ronquido + 0.3) * (1 - rp(t, T.ronquido + 2.4, T.ronquido + 2.8)) * 0.6;
      corredor.actualizar(tm, t, temblor, frio, vaiven);

      // Tilo
      const p = porta(t);
      portaG.position.set(...p.pos);
      if (p.enHamaca > 0) {
        // se mece con la hamaca
        const piv = new THREE.Vector3(0, 1.55, VIGA.z);
        const v = new THREE.Vector3(...p.pos).sub(piv).applyAxisAngle(new THREE.Vector3(1, 0, 0), vaiven * p.enHamaca).add(piv);
        portaG.position.copy(v);
      }
      q.copy(giroPorta(p));
      qa.setFromAxisAngle(new THREE.Vector3(1, 0, 0), vaiven * p.enHamaca);
      portaG.quaternion.copy(qa).multiply(q);
      portaG.scale.setScalar(p.escala);
      tilo.aplicar(evaluarTilo(TILO, t));

      // la araña: en el gancho cuelga a un palmo de la boca; en el remate, frente a la nariz
      const frente: P3 = CAB_REMATE.c.clone().addScaledVector(CAB_REMATE.n, 0.45).addScaledVector(CAB_REMATE.lado, 0.3).toArray() as P3;
      const hiloX = t < T.descongela ? BOCA[0] : mx(BOCA[0], frente[0], rs(t, T.descongela, T.descongela + 1.4));
      const hiloZ = t < T.descongela ? BOCA[2] : mx(BOCA[2], frente[2], rs(t, T.descongela, T.descongela + 1.4));
      const bajada = (u: number) => {
        // baja a tirones: suelta hilo, se detiene ("tink")
        const pasos = 5;
        const k = Math.floor(u * pasos);
        const f = u * pasos - k;
        return (k + sv(Math.min(1, f * 1.6))) / pasos;
      };
      const yColgada = pista(
        [
          [0, 2.28],
          [3.0, BOCA[1]],
          [T.n4 - 0.9, BOCA[1]],
          [T.n4 - 0.1, 2.16],
        ],
        t < 3.0 ? 3.0 * bajada(t / 3.0) : t,
      );
      const enViga = L([-0.9, 0, 0]);
      let ap: P3;
      let colgada = 1; // 1 colgada cabeza abajo, 0 parada en la viga
      if (t < T.congela + 0.3) {
        ap = [hiloX, yColgada, hiloZ];
      } else if (t < T.arriba) {
        const u = rs(t, T.congela + 0.3, T.arriba - 0.4);
        ap = [hiloX, mx(2.16, VIGA.y - 0.1, u), hiloZ];
        const v = rs(t, T.arriba - 0.5, T.arriba);
        if (v > 0) ap = mx3(ap, [enViga[0], enViga[1] + 0.012, enViga[2]], v);
        colgada = 1 - v;
      } else if (t < T.descongela) {
        ap = [enViga[0], enViga[1] + 0.012, enViga[2]];
        colgada = 0;
      } else {
        const yRem = pista(
          [
            [T.descongela + 0.4, VIGA.y - 0.1],
            [T.descongela + 1.6, frente[1]],
            [T.ronquido + 0.4, frente[1]],
            [T.ronquido + 1.8, 2.15],
            [T.atrapa - 0.45, 2.15],
            [T.atrapa, frente[1] + 0.06],
            [T.atrapa + 0.45, frente[1] + 0.06],
            [T.atrapa + 1.1, 1.85],
          ],
          t,
        );
        colgada = rs(t, T.descongela, T.descongela + 0.4);
        ap = [hiloX, t < T.descongela + 0.4 ? mx(enViga[1] + 0.012, VIGA.y - 0.1, colgada) : yRem, hiloZ];
      }
      arana.grupo.position.set(...ap);
      arana.grupo.scale.setScalar(ESC_ARANA);
      const giro = Math.sin(tm * 0.9) * 0.6;
      const qCuelga = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, giro, 0, 'YXZ'));
      const qParada = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0));
      arana.grupo.quaternion.copy(qParada).slerp(qCuelga, colgada);
      const camina = t > T.atrapa - 0.5 && t < T.atrapa + 1.1 ? 0.6 : 0;
      arana.animar(t, camina, rs(t, T.pata, T.pata + 0.5), rs(t, T.atrapa - 0.1, T.atrapa + 0.2) * (1 - rs(t, T.atrapa + 1.0, T.atrapa + 1.5)));
      // hilo: del techo a la araña (en el congelado se recoge con ella)
      const arriba: P3 = [hiloX, VIGA.y - VIGA.alto / 2, VIGA.z + Math.max(-0.06, Math.min(0.06, hiloZ - VIGA.z))];
      if (t > T.arriba - 0.5 && t < T.descongela + 0.3) corredor.ponerHilo(arriba, arriba);
      else corredor.ponerHilo(arriba, [ap[0], ap[1] + ESC_ARANA * 0.4, ap[2]]);

      // mosquito: entra, da vueltas alrededor de la cabeza (sin tocarla) y queda frente a la nariz
      const m0 = T.mosquito - 0.3;
      mosquito.grupo.visible = t > m0 && t < T.atrapa + 0.15;
      if (mosquito.grupo.visible) {
        const hc = CAB_REMATE.c.toArray() as P3;
        const ang = (t - m0) * 4.2;
        const orbita: P3 = [hc[0] + Math.cos(ang) * 0.5, hc[1] + 0.32 + Math.sin(ang * 2.1) * 0.05, hc[2] + Math.sin(ang) * 0.5];
        const entra = rs(t, m0, m0 + 0.6);
        const llega = rs(t, T.atrapa - 0.7, T.atrapa - 0.3);
        const desde: P3 = [-0.9, 1.75, 0.4];
        let mp = mx3(desde, orbita, entra);
        mp = mx3(mp, frente, llega);
        mosquito.grupo.position.set(...mp);
        mosquito.grupo.rotation.set(0, ang + Math.PI, 0);
        mosquito.animar(t);
      }
      bulto.visible = t >= T.atrapa + 0.15;
      if (bulto.visible) bulto.position.set(ap[0], ap[1] - 0.025, ap[2]);

      // piezas que se mueven
      // la araña de gis retrocede tres pasos y levanta las patas delanteras
      const paso = (rs(t, T.n9 + 0.6, T.n9 + 0.8) + rs(t, T.n9 + 1.0, T.n9 + 1.2) + rs(t, T.n9 + 1.4, T.n9 + 1.6)) / 3;
      ag.position.set(-1.3 - paso * 0.5, 1.65, -0.8);
      agPatas.rotation.z = 0;
      agPatas.scale.y = 1 - 1.8 * rs(t, T.n9 + 0.2, T.n9 + 0.5);
      // arañitas que cruzan la cama
      cruzan.forEach((g, k) => {
        const a = hoja(k === 0 ? 3 : 9);
        const u = rp(t, a, a + 1.0);
        g.position.set(pc.cama0[0] - 0.7 + u * 1.4, 0.04, -0.6 + pc.cama0[2] + (k ? 0.25 : -0.2));
      });
      // la arañita de la cueva: el viento la empuja, sube a la mejilla y se va de puntitas
      const empuje = Math.sin(t * 9) * 0.06 * rp(t, T.cueva - 0.8, T.cueva) * (1 - rp(t, T.n13, T.n13 + 0.3));
      const acP = pista3(
        [
          [T.n12 + 1.2, [CARA[0] - 0.55, CARA[1] - 1.0, CARA[2] + 0.03]],
          [T.cueva - 0.5, [CARA[0] - 0.55, CARA[1] - 1.0, CARA[2] + 0.03]],
          [T.cueva + 0.5, [CARA[0] - 0.95, CARA[1] - 1.15, CARA[2] + 0.03]],
          [T.n13 + 0.3, [CARA[0] - 0.95, CARA[1] - 1.15, CARA[2] + 0.03]],
          [T.n13 + 1.6, [CARA[0] + 0.62, CARA[1] - 0.25, CARA[2] + 0.03]],
          [T.cara + 0.7, [CARA[0] + 0.62, CARA[1] - 0.25, CARA[2] + 0.03]],
          [T.n14 - 0.5, [CARA[0] + 1.7, CARA[1] - 0.6, CARA[2] + 0.03]],
        ],
        t,
      );
      ac.position.set(acP[0] + empuje, acP[1] + Math.abs(Math.sin(t * 14)) * 0.04 * rp(t, T.cara + 0.7, T.cara + 0.9), acP[2]);
      ac.rotation.z = empuje * 2;
      // tarjeta
      (fondoTarj.material as THREE.MeshBasicMaterial).opacity = 0.9 * rs(t, T.n14 - 0.2, T.n14 + 0.2) * (1 - rs(t, BT[0], BT[1]));
      // MITO cae con golpe
      const golpe = rp(t, T.s3, T.s3 + 0.25);
      mito.scale.setScalar(t < T.s3 ? 1.4 : mx(1.4, 1, sv(golpe)) + Math.sin(golpe * Math.PI) * 0.05);
      // moneda: sube girando, cae y se queda parada de canto
      const mu = rp(t, T.n15 - 0.1, T.n15 + 0.8);
      const mAlto = mu < 1 ? 0.55 + Math.sin(mu * Math.PI) * 1.2 - mu * 0.39 : 0.16;
      moneda.position.set(mx(0.35, 0.85, mu), mAlto, 0.15);
      const bambolea = Math.exp(-(t - T.n15 - 0.8) * 3) * Math.sin((t - T.n15 - 0.8) * 18) * 0.35;
      moneda.rotation.set(mu < 1 ? mu * Math.PI * 6 : 0, mu < 1 ? 0 : bambolea, 0);

      // viñeta y luna en el congelado
      const tom = tomaEn(CAMARA, t);
      aplicarToma(cam, tom, ancho / alto);
      cam.near = 0.01;
      cam.updateProjectionMatrix();
      const d = 0.05;
      const h = 2 * d * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      vineta.position.set(0, 0, -d);
      (vineta.material as THREE.MeshBasicMaterial).opacity = 0.75 - 0.3 * frio;
      vineta.scale.set(h * cam.aspect * 1.45, h * 1.12, 1);
      corredor.luna.material.color.setScalar(1 - frio * 0.35);
      corredor.haloLuna.material.opacity = 0.55 * (1 - frio * 0.5);
      piz.actualizar(t);
    },
    desechar: () => {
      scene.clear();
    },
  };
};
