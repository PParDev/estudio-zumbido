// La cabina del elevador y el pasillo de afuera (guion.md). Un solo lugar: `actualizar(t)` abre las puertas, cambia la
// pantalla, la luz, la placa del piso (12 o vacía) y el reflejo.
import * as THREE from 'three';
import { base, material, reflejo, type Comunes } from './materiales';
import { BOTONES, desecharLcd, HOJA_M, texturaHoja, texturaLcd, texturaPanel, texturaPlaca } from './impresos';
import { CABINA, HOJA_POS, LCD, MURO, PANEL, PASILLO, PLACA, PLAFON, PLAFONES_Z, VANO } from './medidas';
import { afuera, bajando, BOTON_PB, curvaParpadeo, empanado, LAMPARA_FONDO_OFF, mancha, peso, piso, puertas, reflejoTuyo, sobrepesoVisible } from '../tiempos';

type V = [number, number, number];

export const caja = (g: THREE.Object3D, m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
  const me = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m);
  me.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  g.add(me);
  return me;
};

export const plano = (g: THREE.Object3D, m: THREE.Material, w: number, h: number, pos: V, rot: V) => {
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  me.position.set(...pos);
  me.rotation.set(...rot);
  g.add(me);
  return me;
};

const COLOR_CABINA = new THREE.Vector3(0.9, 1.0, 0.9);
const COLOR_PASILLO = new THREE.Vector3(1.0, 0.98, 0.9);

export const construirLugar = (c: Comunes, familia: string, aniso: number) => {
  const g = new THREE.Group();
  const { x0, x1, z0, z1, alto } = CABINA;

  // ── cabina
  const acero = base(c, '#9a9ea0', 1);
  plano(g, base(c, '#7d7f80', 3), x1 - x0, z1 - z0, [0, 0, (z0 + z1) / 2], [-Math.PI / 2, 0, 0]);
  plano(g, acero, z1 - z0, alto, [x0, alto / 2, (z0 + z1) / 2], [0, Math.PI / 2, 0]);
  plano(g, acero, z1 - z0, alto, [x1, alto / 2, (z0 + z1) / 2], [0, -Math.PI / 2, 0]);
  // fondo: acero abajo y el espejo (nunca a cuadro: es solo un acero más oscuro)
  plano(g, acero, x1 - x0, alto, [0, alto / 2, z0], [0, 0, 0]);
  plano(g, base(c, '#3a3d3f', 1), 1.3, 1.1, [0, 1.55, z0 + 0.005], [0, 0, 0]);
  // techo con el plafón
  plano(g, base(c, '#6e7173', 0), x1 - x0, z1 - z0, [0, alto, (z0 + z1) / 2], [Math.PI / 2, 0, 0]);
  plano(g, material('LAMPARA', c, { uIdx: { value: 0 } }), PLAFON.w, PLAFON.d, [PLAFON.x, PLAFON.y + 0.015, PLAFON.z], [Math.PI / 2, 0, 0]);
  caja(g, base(c, '#5b5e60', 1), PLAFON.x - PLAFON.w / 2 - 0.03, PLAFON.x + PLAFON.w / 2 + 0.03, PLAFON.y + 0.005, alto, PLAFON.z - PLAFON.d / 2 - 0.03, PLAFON.z - PLAFON.d / 2);
  caja(g, base(c, '#5b5e60', 1), PLAFON.x - PLAFON.w / 2 - 0.03, PLAFON.x + PLAFON.w / 2 + 0.03, PLAFON.y + 0.005, alto, PLAFON.z + PLAFON.d / 2, PLAFON.z + PLAFON.d / 2 + 0.03);
  // pasamanos en los lados y el fondo
  const tubo = (a: V, b: V) => {
    const va = new THREE.Vector3(...a);
    const d = new THREE.Vector3(...b).sub(va);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, d.length(), 14), base(c, '#b8bbbc', 1));
    m.position.copy(va).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    g.add(m);
  };
  tubo([x0 + 0.06, 0.92, z0 + 0.15], [x0 + 0.06, 0.92, z1 - 0.35]);
  tubo([x1 - 0.06, 0.92, z0 + 0.15], [x1 - 0.06, 0.92, z1 - 0.35]);
  tubo([x0 + 0.15, 0.92, z0 + 0.06], [x1 - 0.15, 0.92, z0 + 0.06]);
  // zoclo
  const zoclo = base(c, '#2c2d2e', 0);
  caja(g, zoclo, x0, x0 + 0.01, 0, 0.1, z0, z1);
  caja(g, zoclo, x1 - 0.01, x1, 0, 0.1, z0, z1);

  // ── muro del frente (cara de la cabina y cara del pasillo) con el vano
  const frente = base(c, '#9a9ea0', 1);
  caja(g, frente, x0, VANO.x0, 0, alto, 0, MURO);
  caja(g, frente, VANO.x1, x1, 0, alto, 0, MURO);
  caja(g, frente, VANO.x0, VANO.x1, VANO.alto, alto, 0, MURO);
  // del lado del pasillo el muro sigue hasta las paredes del pasillo (pintura)
  const pintura = base(c, '#a8a191', 6);
  caja(g, pintura, PASILLO.x0, x0, 0, PASILLO.alto, 0, MURO);
  caja(g, pintura, x1, PASILLO.x1, 0, PASILLO.alto, 0, MURO);
  caja(g, pintura, x0, x1, alto, PASILLO.alto, 0, MURO);
  // marco de acero del lado del pasillo
  const marco = base(c, '#7e8284', 1);
  caja(g, marco, VANO.x0 - 0.08, VANO.x0, 0, VANO.alto + 0.08, MURO, MURO + 0.02);
  caja(g, marco, VANO.x1, VANO.x1 + 0.08, 0, VANO.alto + 0.08, MURO, MURO + 0.02);
  caja(g, marco, VANO.x0 - 0.08, VANO.x1 + 0.08, VANO.alto, VANO.alto + 0.08, MURO, MURO + 0.02);
  // umbral
  caja(g, base(c, '#5e6062', 1), VANO.x0, VANO.x1, 0, 0.004, -0.02, MURO + 0.06);

  // ── puertas: dos hojas que se meten en el muro
  const matPuerta = base(c, '#9ea2a4', 5);
  const ancho = (VANO.x1 - VANO.x0) / 2;
  const cx = (VANO.x0 + VANO.x1) / 2;
  const hojaIzq = caja(g, matPuerta, VANO.x0, cx, 0, VANO.alto, 0.012, 0.042);
  const hojaDer = caja(g, matPuerta, cx, VANO.x1, 0, VANO.alto, 0.012, 0.042);
  const izqX = hojaIzq.position.x;
  const derX = hojaDer.position.x;

  // ── panel, pantalla y hoja
  plano(g, material('IMPRESO', c, { map: { value: texturaPanel(familia, aniso) } }), PANEL.w, PANEL.h, [PANEL.x, PANEL.y, PANEL.z], [0, Math.PI, 0]);
  const uLcd = { value: texturaLcd({ piso: 12, peso: 0, baja: false, sobrepeso: false }) };
  plano(g, material('EMISOR', c, { map: uLcd, uEmis: { value: 1.6 } }), LCD.w, LCD.h, [LCD.x, LCD.y, LCD.z], [0, Math.PI, 0]);
  const pb = BOTONES[0];
  const botonPB = material('BRILLO', c, { uColor: { value: new THREE.Color(1.0, 0.62, 0.2) }, uEmis: { value: 0 } });
  // en el plano girado (mira a −z), u crece hacia −x
  plano(g, botonPB, 0.052, 0.052, [PANEL.x + PANEL.w / 2 - pb.u * PANEL.w, PANEL.y - PANEL.h / 2 + pb.v * PANEL.h, PANEL.z - 0.002], [0, Math.PI, 0]);
  plano(g, material('IMPRESO', c, { map: { value: texturaHoja(familia, aniso) } }), HOJA_M.w, HOJA_M.h, [HOJA_POS.x, HOJA_POS.y, HOJA_POS.z], [0, Math.PI, 0]);

  // ── pasillo
  const P = PASILLO;
  const largo = P.z1 - P.z0;
  const zc = (P.z0 + P.z1) / 2;
  plano(g, base(c, '#4e5560', 2), P.x1 - P.x0, largo, [(P.x0 + P.x1) / 2, 0, zc], [-Math.PI / 2, 0, 0]);
  plano(g, base(c, '#a7a49a', 4), P.x1 - P.x0, largo, [(P.x0 + P.x1) / 2, P.alto, zc], [Math.PI / 2, 0, 0]);
  plano(g, pintura, largo, P.alto, [P.x0, P.alto / 2, zc], [0, Math.PI / 2, 0]);
  plano(g, pintura, largo, P.alto, [P.x1, P.alto / 2, zc], [0, -Math.PI / 2, 0]);
  plano(g, pintura, P.x1 - P.x0, P.alto, [(P.x0 + P.x1) / 2, P.alto / 2, P.z1], [0, Math.PI, 0]);
  // puertas de oficinas (oscuras, con vidrio)
  const madera = base(c, '#3b3027', 0);
  const vidrio = base(c, '#0d0f11', 1);
  for (const [s, z] of [[-1, 3.6], [1, 5.0], [-1, 8.4], [1, 9.6], [-1, 12.6], [1, 13.4]] as const) {
    const xw = s < 0 ? P.x0 : P.x1;
    caja(g, madera, xw - 0.03, xw + 0.03, 0, 2.1, z - 0.47, z + 0.47);
    caja(g, vidrio, xw - 0.035, xw + 0.035, 1.1, 1.9, z - 0.3, z + 0.3);
  }
  // plafones: el 0 del pasillo junto al elevador (luz 1) y el del fondo (luz 2)
  PLAFONES_Z.forEach((z, k) => {
    const idx = k === 0 ? 1 : k === PLAFONES_Z.length - 1 ? 2 : -1;
    plano(g, material('LAMPARA', c, { uIdx: { value: idx } }), 0.6, 0.6, [0.1, P.alto - 0.005, z], [Math.PI / 2, 0, 0]);
  });
  // placa del piso, en la pared del fondo (enfrente de las puertas)
  const placa12 = texturaPlaca('12', familia, aniso);
  const placaVacia = texturaPlaca('', familia, aniso);
  const uPlaca = { value: placa12 };
  plano(g, material('IMPRESO', c, { map: uPlaca }), PLACA.w, PLACA.h, [PLACA.x, PLACA.y, PLACA.z], [0, Math.PI, 0]);
  // el "12" junto al elevador, del lado del pasillo (lo ves al llegar)
  const letrero = texturaPlaca('12', familia, aniso);
  const matLetrero = material('IMPRESO', c, { map: { value: letrero } });
  const letrero12 = plano(g, matLetrero, 0.3, 0.2, [VANO.x1 + 0.4, 1.75, MURO + 0.003], [0, 0, 0]);

  const actualizar = (t: number) => {
    const ab = puertas(t);
    c.uAbre.value = ((VANO.x1 - VANO.x0) / 2) * ab;
    hojaIzq.position.x = izqX - ancho * ab;
    hojaDer.position.x = derX + ancho * ab;

    // luces
    const LP = c.uLP.value as THREE.Vector4[];
    const LC = c.uLC.value as THREE.Vector3[];
    const p = curvaParpadeo(t);
    LP[0].set(PLAFON.x, PLAFON.y - 0.02, PLAFON.z, 1);
    LC[0].copy(COLOR_CABINA).multiplyScalar(0.5 * (0.9 + 0.1 * p) * p);
    const piso12 = afuera(t) === 12;
    LP[1].set(0.1, P.alto - 0.05, PLAFONES_Z[0], 1);
    LC[1].copy(COLOR_PASILLO).multiplyScalar(piso12 ? 0.32 : 0);
    LP[2].set(0.1, P.alto - 0.05, PLAFONES_Z[PLAFONES_Z.length - 1], 1);
    LC[2].copy(COLOR_PASILLO).multiplyScalar(!piso12 && t < LAMPARA_FONDO_OFF ? 0.5 : 0);
    LP[3].set(LCD.x, LCD.y, LCD.z - 0.05, 0);
    LC[3].set(0.03, 0.016, 0.003);

    // pantalla y botón
    uLcd.value = texturaLcd({ piso: piso(t), peso: peso(t), baja: bajando(t), sobrepeso: sobrepesoVisible(t) });
    botonPB.uniforms.uEmis.value = t >= BOTON_PB && t < 60.0 ? 2.2 : 0;
    uPlaca.value = piso12 ? placa12 : placaVacia;
    letrero12.visible = piso12;

    // reflejo
    reflejo.uTu.value = reflejoTuyo(t);
    reflejo.uMancha.value = mancha(t);
    reflejo.uEmpana.value = empanado(t);
  };

  return {
    grupo: g,
    actualizar,
    desechar: () => {
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      desecharLcd();
    },
  };
};
