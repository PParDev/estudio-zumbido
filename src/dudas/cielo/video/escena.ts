// Escena de "cielo": todo es función del cuadro.
import * as THREE from 'three';
import { anclas } from '../../_base/anclas';
import { aplicarToma, tomaEn } from '../../_base/motor/camara';
import { nivelCongelado, tiempoMundo } from '../../_base/motor/congelado';
import { clamp, rampa, type V3 } from '../../_base/motor/curvas';
import { lineaMedida } from '../../_base/motor/gis';
import { capsula } from '../../_base/motor/formas';
import type { Contexto, Montaje } from '../../_base/motor/Lienzo';
import { crearEstudio, materialContorno, ponerContorno, toon } from '../../_base/motor/toon';
import { evaluarTilo } from '../../_base/tilo/actuacion';
import { crearTilo } from '../../_base/tilo/Tilo';
import { AMARILLO, BLANCO, crearPizarron, Y } from '../../_base/pizarron';
import {
  acostado,
  BARRAS,
  BARRIDO,
  CAMARA,
  ESQUINA,
  LLEGADAS,
  N10_TILO,
  PRISMA_X0,
  PRISMA_Z,
  RESPUESTA,
  TILO,
} from './actuacion';
import { crearCerrada, LUGAR } from './cerrada';
import { crearDibujo } from './dibujo';
import {
  ABANICO,
  aparecer,
  azares,
  AZUL_LUZ,
  COLORES,
  crearAire,
  crearBarras,
  crearChispas,
  crearCuadrito,
  crearListones,
  crearOnda,
  crearPolvo,
  crearPrisma,
  crearRayo,
  crearVasitos,
  crearVentana,
  estallido,
  finListon,
  PRISMA,
  RAYO,
  VENTANA,
  VIOLETA_LUZ,
  type Chispa,
} from './luz';
import { cuadro, deFrente, igual, mayusculas, ojoGis, olaConFlecha, solGis, tache } from './pizarron';
import { CONGELADO, FPS, R, T } from './tiempos';

const ROJO_GIS = '#FF7A6B';

export const montarCielo = ({ scene, cam, ancho, alto }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  scene.background = new THREE.Color('#CFE9FA');
  const lugar = crearCerrada(estudio, scene);
  const dibujo = crearDibujo(estudio, lugar.mundo);

  const tilo = crearTilo(estudio);
  scene.add(tilo.grupo);
  const { manoEn } = anclas(tilo);
  const contorno = materialContorno(estudio, 2.6, false);

  // gises en la mano (derecha): cabito azul, morado, blanco
  const gisMano = (color: string, largo: number) => {
    const g = new THREE.Group();
    capsula(toon(estudio, color, { mundo: false }), 0.017, largo, [0, 0, 0], g);
    ponerContorno(g, contorno);
    scene.add(g);
    return g;
  };
  const enMano = { azul: gisMano('#4F8FE8', 0.035), morado: gisMano('#8F55E0', 0.09), blanco: gisMano('#F7F4EC', 0.09) };
  const polvoAzul = crearPolvo(scene, '#7FB0F5');
  const polvoMorado = crearPolvo(scene, '#A57BEA');

  // luz hecha cosa
  const luzGrupo = new THREE.Group();
  scene.add(luzGrupo);
  const rayo = crearRayo(luzGrupo);
  const prisma = crearPrisma(luzGrupo);
  const listones = crearListones(luzGrupo);
  const ondas = [
    crearOnda(luzGrupo, { color: COLORES[0], y: 1.85, z: 1.3, amp: 0.07, lambda: 0.55, largo: 1.4, grueso: 0.04 }),
    crearOnda(luzGrupo, { color: AZUL_LUZ, y: 1.62, z: 1.3, amp: 0.045, lambda: 0.2, largo: 1.2, grueso: 0.035 }),
    crearOnda(luzGrupo, { color: VIOLETA_LUZ, y: 1.45, z: 1.3, amp: 0.04, lambda: 0.15, largo: 1.2, grueso: 0.03 }),
  ];
  const aire = crearAire(luzGrupo);
  const chispas = crearChispas(luzGrupo, 260);
  const ventana = crearVentana(luzGrupo);
  const barras = crearBarras(luzGrupo);
  const vasitos = crearVasitos(luzGrupo, [COLORES[0], COLORES[3], COLORES[4]]);
  const VASOS_X = [-2.05, -1.8, -1.55];
  const VASOS_Z = 1.0;
  vasitos.forEach((v, i) => v.grupo.position.set(VASOS_X[i], 0, VASOS_Z));

  // ── gis ────────────────────────────────────────────────────────────────────────────────────────────────────────
  const pizarron = crearPizarron(scene);
  const camEn = (t: number) => tomaEn(CAMARA, t).pos;
  const sello = (texto: string, c: V3, h: number, t0: number, borra: [number, number], color = AMARILLO) =>
    pizarron.sello(texto, c, h, [t0, t0 + 0.6], borra, { color, derecha: deFrente(camEn(t0 + 1), c) });
  const borraTodo: [number, number] = [R.descongela, R.descongela + 0.45];
  /** en la respuesta se van el prisma, los vasitos y la igualdad (en la toma cerrada solo asomaban en las orillas) */
  const borraN14: [number, number] = [T.n14 + 0.2, T.n14 + 0.6];

  // N4: la ola de mar con flecha al cielo, tachada
  const olaC: V3 = [-0.85, 1.15, 0.5];
  pizarron.pieza(olaConFlecha(olaC, 0.6), [T.n4 + 0.3, T.n4 + 1.5], [T.n5 + 0.1, T.n5 + 0.5], { ancho: 0.022 });
  pizarron.pieza(tache([olaC[0], olaC[1] + 0.2, olaC[2] + 0.01], 0.7, 0.62), [T.noHayMar, T.noHayMar + 0.4], [T.n5 + 0.1, T.n5 + 0.5], {
    ancho: 0.03,
    color: ROJO_GIS,
  });
  // N5: el triángulo (la tapa del prisma) y las demás aristas
  pizarron.pieza(prisma.aristas.filter((_, i) => i % 3 === 1), [T.n5 + 0.4, T.n5 + 1.1], borraN14, { ancho: 0.018, padre: prisma.grupo });
  pizarron.pieza(prisma.aristas.filter((_, i) => i % 3 !== 1), [T.n5 + 1.5, T.n5 + 2.0], borraN14, { ancho: 0.016, padre: prisma.grupo });
  // N6: sellos de los largos de onda
  const borraN6: [number, number] = [T.n7 + 1.0, T.n7 + 1.4];
  sello('700 nm', [-0.7, 1.0, 0.35], 0.14, T.setecientos, borraN6);
  sello('400 nm', [-0.75, 1.58, 0.35], 0.15, T.cuatrocientos, borraN6);
  sello('1 nm', [-0.75, 1.38, 0.35], 0.075, T.millonesimas, borraN6, BLANCO);
  sello('0.000001 mm', [-0.75, 1.26, 0.35], 0.075, T.millonesimas + 0.3, borraN6, BLANCO);
  // N8
  const borraN8: [number, number] = [T.n9 + 0.5, T.n9 + 0.9];
  sello('×10', [-1.75, 1.74, 0.45], 0.22, T.diez, borraN8);
  sello('400 nm contra', [-1.76, 1.55, 0.45], 0.07, T.diez + 0.5, borraN8, BLANCO);
  sello('700 nm', [-1.76, 1.45, 0.45], 0.07, T.diez + 0.8, borraN8, BLANCO);
  // N9: lo negro, sin aire: un sol de gis y LUNA
  const borraN9: [number, number] = [T.n10 + 0.4, T.n10 + 0.8];
  pizarron.pieza(solGis([-2.08, 0.98, VENTANA.z + 0.02], 0.07), [T.barrido, T.barrido + 0.5], borraN9, { ancho: 0.016 });
  pizarron.pieza(mayusculas('LUNA', [-1.82, 0.5, VENTANA.z + 0.02], 0.17), [T.barrido + 0.2, T.barrido + 0.8], borraN9, { ancho: 0.024 });
  // N11: el ancho del azul y del violeta
  const medida = (i: number, s: number): V3[][] => {
    const a = (ABANICO.angulos[i] * Math.PI) / 180;
    const c = finListon(i, s);
    const w = (0.25 + 0.75 * s) * ABANICO.ancho[i] * 0.5;
    const lado: V3 = [-Math.sin(a), 0, Math.cos(a)];
    return lineaMedida([c[0] + lado[0] * w, 0.05, c[2] + lado[2] * w], [c[0] - lado[0] * w, 0.05, c[2] - lado[2] * w], Y, 0.04);
  };
  pizarron.pieza(medida(4, 0.9), [T.n11 + 1.2, T.n11 + 1.6], [T.n12 + 0.6, T.n12 + 1.0], { ancho: 0.012 });
  pizarron.pieza(medida(5, 0.9), [T.n11 + 2.4, T.n11 + 2.8], [T.n12 + 0.6, T.n12 + 1.0], { ancho: 0.012 });
  // N12
  const borraN12: [number, number] = [T.n13 + 0.1, T.n13 + 0.5];
  sello('100 veces menos', [BARRAS.x + 0.15, 1.64, BARRAS.z], 0.12, T.cien, borraN12);
  sello('sensible al violeta', [BARRAS.x + 0.15, 1.46, BARRAS.z], 0.07, T.cien + 0.5, borraN12, BLANCO);
  // N13: el ojo grande y la igualdad de cuadritos
  const ojoC: V3 = [-1.78, 1.42, 0.3];
  pizarron.pieza(ojoGis(ojoC, 0.78), [T.n13 + 0.3, T.n13 + 1.3], [T.n14 + 0.2, T.n14 + 0.6], { ancho: 0.02 });
  const IG = { y: 0.56, z: 0.88, l: 0.16, xs: [-2.2, -2.0, -1.6, -1.4], eq: -1.8 };
  const colIg = [VIOLETA_LUZ, AZUL_LUZ, AZUL_LUZ, '#FFFFFF'];
  const cuadritos = IG.xs.map((x, i) => {
    const m = crearCuadrito(luzGrupo, colIg[i], IG.l);
    m.position.set(x, IG.y, IG.z);
    pizarron.pieza(cuadro([x, IG.y, IG.z + 0.005], IG.l), [T.igual + i * 0.12, T.igual + 0.4 + i * 0.12], borraN14, { ancho: 0.012 });
    return m;
  });
  pizarron.pieza(igual([IG.eq, IG.y, IG.z], 0.12), [T.igual + 0.5, T.igual + 0.8], borraN14, { ancho: 0.02 });
  // N14: la respuesta
  const S5: V3 = [RESPUESTA.x, 1.8, RESPUESTA.z - 0.1];
  pizarron.pieza(mayusculas('SOL + OJO', S5, 0.2, deFrente(camEn(T.caso + 1), S5)), [T.caso, T.caso + 0.8], borraTodo, { ancho: 0.028, color: AMARILLO });
  sello('poco violeta y poco caso', [RESPUESTA.x, 1.53, RESPUESTA.z - 0.1], 0.075, T.caso + 0.6, borraTodo, BLANCO);

  // ── chispitas (lista fija) ───────────────────────────────────────────────────────────────────────────────────
  const lista: Chispa[] = [];
  const ONDA = { v: 1.1, x0: -2.7 };
  const ondaRoja = T.n7 + 2.4;
  const ondaAzul = T.cortas - 0.7;
  const ondaVioleta = T.cortas - 0.3;
  const choque = { azul: -1.25, violeta: -1.05 };
  const tChoque = (t0: number, xb: number) => t0 + (xb - ONDA.x0) / ONDA.v;
  for (let k = 0; k < 6; k++) {
    lista.push(...estallido([choque.azul, 1.62, 1.3], tChoque(ondaAzul, choque.azul) + k * 0.1, 6, [AZUL_LUZ], 100 + k, 0.9));
    lista.push(...estallido([choque.violeta, 1.45, 1.3], tChoque(ondaVioleta, choque.violeta) + k * 0.1, 7, [VIOLETA_LUZ], 200 + k, 0.9));
  }
  const cabeza: V3 = [ESQUINA.x, 0.82, ESQUINA.z];
  LLEGADAS.forEach(({ t, ang, alto }) => {
    const g = ((ang + 25) * Math.PI) / 180;
    lista.push({ t0: t - 0.45, dur: 0.45, a: [cabeza[0] + Math.sin(g) * 1.1, cabeza[1] + 0.2 + alto * 0.8, cabeza[2] + Math.cos(g) * 1.1], b: cabeza, color: AZUL_LUZ, tam: 1 });
  });
  for (let k = 0; k < 4; k++)
    lista.push({ t0: T.barrido + 0.6 + k * 0.3, dur: 1.0, a: [-0.9, 0.75 + k * 0.1, 0.9], b: [-2.9, 0.6 + k * 0.08, -0.6], color: AZUL_LUZ });
  const rv = azares(400, 9);
  for (let k = 0; k < 22; k++) {
    const s = 0.2 + rv[k] * 0.8;
    const p = finListon(5, s);
    lista.push(...estallido([p[0], 0.05, p[2]], T.violeta10 + k * 0.17, 6, [VIOLETA_LUZ], 300 + k, 0.55, 0.5));
    if (k % 3 === 0) {
      const q = finListon(4, 0.2 + rv[k + 50] * 0.8);
      lista.push(...estallido([q[0], 0.05, q[2]], T.violeta10 + k * 0.17, 4, [AZUL_LUZ], 400 + k, 0.4, 0.5));
    }
  }
  for (let k = 0; k < 36; k++) {
    const i = k % 3;
    const t0 = T.n13 + 1.5 + (k / 36) * (T.igual - T.n13 - 1.9);
    lista.push({
      t0,
      dur: 0.5,
      a: [VASOS_X[i] + (rv[k + 100] - 0.5) * 0.2, 1.2 + rv[k + 140] * 0.3, VASOS_Z],
      b: [VASOS_X[i], 0.12, VASOS_Z],
      color: k % 2 === 0 ? AZUL_LUZ : VIOLETA_LUZ,
    });
  }

  return {
    actualizar: (c: number) => {
      const t = c / FPS;
      const tm = tiempoMundo(t, CONGELADO);
      estudio.u.uCongelado.value = nivelCongelado(t, CONGELADO);
      lugar.sombra.uniforms.uT.value = tm;

      // Tilo (acostado: se gira boca arriba sobre sus pies)
      tilo.aplicar(evaluarTilo(TILO, t));
      const ka = acostado(t);
      tilo.grupo.rotation.order = 'YXZ';
      tilo.grupo.rotation.x = (-Math.PI / 2) * ka;
      tilo.grupo.position.y += 0.2 * ka;
      tilo.grupo.updateMatrixWorld(true);
      const manoR = manoEn(1);
      const manoL = manoEn(0);

      // gis en la mano
      const gisEn = (g: THREE.Group, visible: boolean) => {
        g.visible = visible;
        if (visible) g.position.set(manoR.x, manoR.y - 0.035, manoR.z);
      };
      gisEn(enMano.azul, t < T.azul);
      gisEn(enMano.morado, (t > T.azul + 0.25 && t < T.n3 + 1.5) || (t > R.pinta - 0.1 && t < R.crac));
      gisEn(enMano.blanco, t > R.blanco);
      lugar.gises.morado.visible = !((t > T.azul + 0.25 && t < T.n3 + 1.5) || t > R.pinta - 0.1);
      lugar.gises.blanco.visible = t < R.blanco;
      polvoAzul(t, T.azul, [manoR.x, Math.max(0.05, manoR.y - 0.03), manoR.z]);
      polvoMorado(t, R.crac, [manoR.x, Math.max(0.05, manoR.y - 0.03), manoR.z]);

      // el dibujo
      dibujo.pintar(t);

      // la hoja a medio caer
      const th = tm - 8.0;
      if (th < 0) lugar.hoja.position.set(1.05, 2.0, -0.1);
      else {
        const y = Math.max(0.012, 2.0 - 0.33 * th);
        lugar.hoja.position.set(1.05 - 0.15 * th + 0.08 * Math.sin(th * 3), y, -0.1 + 0.12 * th);
        lugar.hoja.rotation.set(0.4 * Math.sin(th * 3), th, 0.3 * Math.cos(th * 2.5));
      }

      // la mancha de luz y el rayo
      const F = RAYO.F;
      const mx = tm < 8.0 ? 0.95 + 0.05 * Math.sin(tm) : tm < T.n3 ? 0.95 + (F[0] - 0.95) * rampa(tm, 8.0, T.n3) : F[0] + 0.15 * clamp((tm - T.n3) / 3);
      const mz = tm < 8.0 ? 0.25 : tm < T.n3 ? 0.25 + (F[2] - 0.25) * rampa(tm, 8.0, T.n3) : F[2] - 0.1 * clamp((tm - T.n3) / 3);
      const kRayo = rampa(t, T.n3 + 0.2, T.n3 + 1.4) * (1 - rampa(t, R.descongela, R.descongela + 0.6));
      rayo.poner(kRayo, [mx, 0, mz]);

      // el prisma: aparece bajo el triángulo, Tilo lo empuja al rayo
      const kp = rampa(t, T.n5 + 1.1, T.n5 + 1.6) * (1 - rampa(t, T.n14 + 0.2, T.n14 + 0.6));
      prisma.grupo.visible = t > T.n5 + 0.3 && t < T.n14 + 0.7;
      prisma.malla.scale.y = Math.max(0.001, rampa(t, T.n5 + 1.1, T.n5 + 1.6));
      prisma.malla.position.y = PRISMA.alto * (1 - prisma.malla.scale.y);
      prisma.opacidad(kp);
      const px = t < T.n5 + 2.3 ? PRISMA_X0 : PRISMA_X0 + (F[0] - PRISMA_X0) * rampa(t, T.n5 + 2.3, T.prisma);
      prisma.grupo.position.set(px, 0, PRISMA_Z);

      // los listones
      const sale = rampa(t, T.prisma, T.prisma + 0.8);
      const opL = 1 - rampa(t, R.descongela, R.descongela + 0.5);
      const suelta = 1 - rampa(t, T.n7 + 0.3, T.n7 + 0.9);
      listones.forEach((l, i) => {
        const rojo = i === 0;
        const violeta = i === 5;
        const alza = rojo ? rampa(t, T.n6 + 1.5, T.n6 + 2.1) * suelta : violeta ? rampa(t, T.cuatrocientos - 0.8, T.cuatrocientos - 0.2) * suelta : 0;
        const m = rojo ? manoR : manoL;
        l.poner({
          sale,
          alza,
          mano: [m.x, m.y, m.z],
          amp: rojo ? 0.13 : 0.06,
          lambda: rojo ? 0.7 : 0.19,
          frec: rojo ? 0.9 : 3.2,
          t,
          op: opL,
        });
      });

      // las ondas sueltas (N7)
      const cabezaOnda = (t0: number) => ONDA.x0 + ONDA.v * (t - t0);
      const roja = cabezaOnda(ondaRoja);
      ondas[0].poner(roja, clamp(roja - ONDA.x0, 0, 1.4), t > ondaRoja && roja - 1.4 < 0.6 ? 1 : 0);
      [
        [ondaAzul, choque.azul],
        [ondaVioleta, choque.violeta],
      ].forEach(([t0, xb], i) => {
        const cab = cabezaOnda(t0);
        const tc = tChoque(t0, xb);
        const largo = t < tc ? clamp(cab - ONDA.x0, 0, 1.2) : 1.2 * (1 - clamp((t - tc) / 0.6));
        ondas[i + 1].poner(Math.min(cab, xb), largo, t > t0 ? 1 : 0);
      });

      // el aire: aparece en N7; la escoba quita un rectángulo (lo negro)
      const kAire = rampa(t, T.n7 + 0.3, T.n7 + 1.3) * (1 - rampa(t, T.n11 - 0.4, T.n11 + 0.2));
      const barrido = VENTANA.x0 + (VENTANA.x1 - VENTANA.x0) * rampa(t, BARRIDO.desde, BARRIDO.hasta);
      const kVentana = t > BARRIDO.desde && t < T.n10 + 0.9 ? 1 - rampa(t, T.n10 + 0.4, T.n10 + 0.9) : 0;
      // sin aire donde está lo negro: se quita todo puntito que se vea delante del rectángulo (proyectado desde la cámara)
      const cp = tomaEn(CAMARA, t).pos;
      aire.poner(t, kAire, (x, y, z) => {
        if (kVentana <= 0.02 || z < VENTANA.z - 0.3 || z >= cp[2] - 0.05) return false;
        const s = (cp[2] - VENTANA.z) / (cp[2] - z);
        const px = cp[0] + (x - cp[0]) * s;
        const py = cp[1] + (y - cp[1]) * s;
        return px > VENTANA.x0 - 0.08 && px < barrido + 0.08 && py > VENTANA.y0 - 0.05 && py < VENTANA.y1 + 0.08;
      });
      ventana.poner(barrido, kVentana);

      // la escoba: recargada, en las manos al barrer, tirada después
      const esc = lugar.escoba;
      const ponerEscoba = (base: V3, punta: THREE.Vector3) => {
        const b = new THREE.Vector3(...base);
        const d = punta.clone().sub(b).normalize();
        esc.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
        esc.position.copy(b).addScaledVector(d, 0.35);
      };
      if (t < T.n9 - 0.9) ponerEscoba([LUGAR.escoba[0], 0.0, LUGAR.escoba[2]], new THREE.Vector3(LUGAR.escoba[0], 1, LUGAR.escoba[2] - 0.2));
      else if (t < T.n10 + 0.4) {
        const vaiven = Math.sin((t - BARRIDO.desde) * Math.PI * 3.4) * 0.22 * (t > BARRIDO.desde && t < BARRIDO.hasta ? 1 : 0);
        const mano = manoL.clone().add(manoR).multiplyScalar(0.5);
        const base: V3 = [mano.x - 0.5 + vaiven, 0.02, mano.z + 0.05];
        ponerEscoba(base, mano);
      } else ponerEscoba([N10_TILO.x - 0.75, 0.04, N10_TILO.z - 0.25], new THREE.Vector3(N10_TILO.x - 0.75 + 1.0, 0.06, N10_TILO.z - 0.4));

      // barras del ojo y la migaja
      const kb = rampa(t, T.n12 + 1.0, T.n12 + 1.6) * (1 - rampa(t, T.n13 + 0.2, T.n13 + 0.6));
      barras.azul.visible = kb > 0.002;
      barras.azul.scale.set(1, Math.max(0.001, kb), 1);
      barras.azul.position.set(BARRAS.x + 0.38, 0, BARRAS.z);
      const migajaSuelo: V3 = [BARRAS.x + 0.14, 0.007, BARRAS.z + 0.22];
      barras.migaja.visible = kb > 0.5 || (t > T.n12 + 1.6 && t < T.n13 + 0.6);
      if (t > T.cien - 0.2 && t < T.n13 + 0.3) barras.migaja.position.set(manoL.x, manoL.y + 0.02, manoL.z);
      else barras.migaja.position.set(...migajaSuelo);
      barras.migaja.rotation.set(t * 0.7, t, 0);

      // vasitos y cuadritos
      const kv = aparecer(t, T.n13 + 0.8, T.n13 + 1.2, T.n14 + 0.2, T.n14 + 0.6);
      const llena = rampa(t, T.n13 + 1.7, T.igual - 0.2);
      vasitos.forEach((v, i) => {
        v.grupo.visible = kv > 0.01;
        v.grupo.scale.setScalar(Math.max(0.001, kv));
        v.llenar(llena * (i === 2 ? 0.85 : 0.28));
      });
      cuadritos.forEach((m, i) => {
        const k = aparecer(t, T.igual + i * 0.12, T.igual + 0.3 + i * 0.12, T.n14 + 0.2, T.n14 + 0.6);
        m.visible = k > 0.01;
        (m.material as THREE.MeshBasicMaterial).opacity = k;
      });

      chispas.poner(t, lista);
      pizarron.actualizar(t);
      aplicarToma(cam, tomaEn(CAMARA, t), ancho / alto);
    },
    desechar: () => {
      scene.clear();
    },
  };
};
