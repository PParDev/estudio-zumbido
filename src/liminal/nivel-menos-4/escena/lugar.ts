// El nivel (guion.md): ~16 × 34 m, techo a 2.4, columnas, cajones, tubos, rampa y letrero al fondo, cajero (−1) y tu
// coche (−2, −3, −4). Un solo lugar; `actualizar(t)` cambia número, luz, polvo, letrero y lo que existe en cada nivel.
import * as THREE from 'three';
import { base, material, materialVelo, type Comunes } from './materiales';
import { LAMPARAS } from './luz';
import { HOJA_M, texturaHoja, texturaLetrero, texturaNumero, texturaPantalla } from './impresos';
import { caja, crearCoche, plano } from './coche';
import { CAJERO_Z, CARRO, COL_X, COL_Z, FONDO, HOJA_POS, LAMP_Y, LETRERO, PANTALLA, RAMPA, RANURA_Y, TECHO } from './medidas';
import { blanco, boleto, faros, LLAVE, luzCoche, nivel, PANTALLA_CAMBIA, suave, vibracion } from '../tiempos';

export const construirLugar = (c: Comunes, familia: string, aniso: number) => {
  const g = new THREE.Group();

  // ── cuarto
  plano(g, base(c, '#9b9992', 1), 16, 34, [0, 0, FONDO / 2], [-Math.PI / 2, 0, 0]);
  plano(g, base(c, '#8d8b85', 2), 16, 34, [0, TECHO, FONDO / 2], [Math.PI / 2, 0, 0]);
  const muro = base(c, '#a5a299', 3);
  plano(g, muro, 34, TECHO, [-8, TECHO / 2, FONDO / 2], [0, Math.PI / 2, 0]);
  plano(g, muro, 34, TECHO, [8, TECHO / 2, FONDO / 2], [0, -Math.PI / 2, 0]);
  plano(g, muro, 16, TECHO, [0, TECHO / 2, 0], [0, Math.PI, 0]);
  // muro del fondo con el hueco de la rampa
  const { x0, x1, alto } = RAMPA;
  const cx = (x0 + x1) / 2;
  plano(g, muro, 8 + x0, TECHO, [(x0 - 8) / 2, TECHO / 2, FONDO], [0, 0, 0]);
  plano(g, muro, 8 - x1, TECHO, [(8 + x1) / 2, TECHO / 2, FONDO], [0, 0, 0]);
  plano(g, muro, x1 - x0, TECHO - alto, [cx, (TECHO + alto) / 2, FONDO], [0, 0, 0]);
  const tapia = plano(g, muro, x1 - x0, alto, [cx, alto / 2, FONDO], [0, 0, 0]); // en −4 no hay rampa
  const rampa = new THREE.Group();
  const largo = 12;
  const baja = 3.0;
  const ang = Math.atan2(baja, largo);
  const hip = Math.hypot(baja, largo);
  const concreto = base(c, '#7d7b75');
  plano(rampa, concreto, x1 - x0, hip, [cx, -baja / 2, FONDO - largo / 2], [-Math.PI / 2 - ang, 0, 0]);
  plano(rampa, concreto, x1 - x0, hip, [cx, alto - baja / 2, FONDO - largo / 2], [Math.PI / 2 - ang, 0, 0]);
  plano(rampa, concreto, largo, 8, [x0, 0, FONDO - largo / 2], [0, Math.PI / 2, 0]);
  plano(rampa, concreto, largo, 8, [x1, 0, FONDO - largo / 2], [0, -Math.PI / 2, 0]);
  const rayaRampa = base(c, '#c9c6ba');
  for (let i = 0; i < 9; i++) {
    const z = 0.5 + i * 1.2;
    plano(rampa, rayaRampa, x1 - x0 - 0.5, 0.09, [cx, -(z / largo) * baja + 0.012, FONDO - z], [-Math.PI / 2 - ang, 0, 0]);
  }
  g.add(rampa);

  // ── columnas y trabes, con el número del nivel
  const numeros = ([1, 2, 3, 4] as const).map((n) => texturaNumero(n, familia));
  const uNumero = { value: numeros[0] };
  const matNumero = material('IMPRESO', c, { map: uNumero, uPolvo: { value: 0 } }, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const columna = base(c, '#a19e95', 4);
  const trabe = base(c, '#85837c', 2);
  for (const z of COL_Z) {
    for (const s of [-1, 1]) {
      if (s > 0 && z === -29) continue; // frente a la rampa no hay
      caja(g, columna, s * COL_X - 0.25, s * COL_X + 0.25, 0, TECHO, z - 0.25, z + 0.25);
      // solo al frente: en dos caras contiguas el número se leía doble
      plano(g, matNumero, 0.5, 0.5, [s * COL_X, 1.415, z + 0.254], [0, 0, 0]);
    }
    caja(g, trabe, -8, 8, 2.2, TECHO, z - 0.2, z + 0.2);
  }
  plano(g, matNumero, 0.74, 0.74, [-0.08, 1.6, FONDO + 0.01], [0, 0, 0]);

  // ── tubería
  const tubo = (r: number, x: number, y: number, hex: string) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 34, 14), base(c, hex));
    m.rotation.x = Math.PI / 2;
    m.position.set(x, y, FONDO / 2);
    g.add(m);
  };
  tubo(0.075, -1.75, 2.1, '#77766f');
  tubo(0.04, -1.5, 2.14, '#8f8d86');
  tubo(0.055, 4.7, 2.12, '#6b6a66');
  caja(g, base(c, '#8a8984'), 5.9, 6.6, 1.95, 2.3, FONDO, 0);

  // ── lámparas
  const carcasa = base(c, '#8d8c86');
  LAMPARAS.forEach((l, k) => {
    caja(g, carcasa, l.x - 0.15, l.x + 0.15, LAMP_Y + 0.01, TECHO, l.z - 0.64, l.z + 0.64);
    plano(g, material('LAMPARA', c, { uIdx: { value: k } }), 0.28, 1.24, [l.x, LAMP_Y, l.z], [Math.PI / 2, 0, 0]);
  });

  // ── letrero de SALIDA
  const letrero = new THREE.Group();
  const emiLetrero = material('EMISOR', c, { map: { value: texturaLetrero(familia, aniso) }, uEmis: { value: 0.95 }, uLineas: { value: 0 }, uSemilla: { value: 0 } });
  const lw = LETRERO.w / 2 + 0.02;
  const lh = LETRERO.h / 2 + 0.02;
  caja(letrero, base(c, '#1a1c1b'), LETRERO.x - lw, LETRERO.x + lw, LETRERO.y - lh, LETRERO.y + lh, LETRERO.z - 0.06, LETRERO.z + 0.06);
  plano(letrero, emiLetrero, LETRERO.w, LETRERO.h, [LETRERO.x, LETRERO.y, LETRERO.z + 0.063], [0, 0, 0]);
  for (const s of [-0.45, 0.45]) caja(letrero, base(c, '#3a3b3b'), LETRERO.x + s - 0.01, LETRERO.x + s + 0.01, LETRERO.y, TECHO, LETRERO.z - 0.01, LETRERO.z + 0.01);
  g.add(letrero);

  // ── cajero de pago (−1)
  const cajero = new THREE.Group();
  const X = PANTALLA.x;
  const Z = CAJERO_Z;
  caja(cajero, base(c, '#a5a299', 3), X - 1.1, X + 1.1, 0, TECHO, Z - 0.75, Z - 0.5);
  caja(cajero, base(c, '#8f9294'), X - 0.34, X + 0.34, 0.12, 1.82, Z - 0.5, Z);
  caja(cajero, base(c, '#2b2c2d'), X - 0.36, X + 0.36, 0, 0.12, Z - 0.5, Z + 0.02);
  caja(cajero, base(c, '#4b4e50'), X - 0.36, X + 0.36, 1.82, 1.9, Z - 0.5, Z + 0.03);
  // marco de la pantalla
  const marco = base(c, '#2a2c2e');
  const mw = PANTALLA.w / 2;
  const mh = PANTALLA.h / 2;
  const y = PANTALLA.y;
  caja(cajero, marco, X - mw - 0.03, X + mw + 0.03, y + mh, y + mh + 0.03, Z - 0.02, Z + 0.025);
  caja(cajero, marco, X - mw - 0.03, X + mw + 0.03, y - mh - 0.03, y - mh, Z - 0.02, Z + 0.025);
  for (const s of [-1, 1]) caja(cajero, marco, X + s * (mw + 0.015) - 0.015, X + s * (mw + 0.015) + 0.015, y - mh, y + mh, Z - 0.02, Z + 0.025);
  const texAntes = texturaPantalla(false);
  const texPagado = texturaPantalla(true);
  const uPantalla = { value: texAntes };
  const uEmisPantalla = { value: 0.95 };
  const uSemilla = { value: 0 };
  plano(cajero, material('EMISOR', c, { map: uPantalla, uEmis: uEmisPantalla, uLineas: { value: 1 }, uSemilla }), PANTALLA.w, PANTALLA.h, [X, y, PANTALLA.z], [0, 0, 0]);
  // ranura y boleto
  caja(cajero, base(c, '#5b5e60'), X - 0.085, X + 0.085, RANURA_Y - 0.03, RANURA_Y + 0.03, Z, Z + 0.018);
  caja(cajero, base(c, '#060606'), X - 0.055, X + 0.055, RANURA_Y - 0.004, RANURA_Y + 0.004, Z, Z + 0.02);
  const papel = caja(cajero, base(c, '#dcd6c2'), X - 0.045, X + 0.045, RANURA_Y - 0.0008, RANURA_Y + 0.0008, Z, Z + 0.12);
  const papelZ = papel.position.z;
  // hoja de reglas
  plano(cajero, material('IMPRESO', c, { map: { value: texturaHoja(familia, aniso) }, uPolvo: { value: 0 } }), HOJA_M.w, HOJA_M.h, [HOJA_POS.x, HOJA_POS.y, HOJA_POS.z], [0, 0, 0]);
  g.add(cajero);

  // ── tu coche y la llave (punta hacia −x)
  const coche = crearCoche(c, familia, aniso);
  coche.grupo.position.set(CARRO.x, 0, CARRO.z);
  g.add(coche.grupo);
  const llave = new THREE.Group();
  const metal = base(c, '#a7a598');
  const guante = base(c, '#3d3a37');
  caja(llave, metal, 0, 0.04, -0.0012, 0.0012, -0.0045, 0.0045);
  for (let i = 0; i < 4; i++) caja(llave, metal, 0.004 + i * 0.006, 0.007 + i * 0.006, -0.0012, 0.0012, 0.004, 0.0062 - (i % 2) * 0.001);
  const ojo = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.004, 24), base(c, '#1c1c1e'));
  ojo.position.set(0.05, 0, 0);
  llave.add(ojo);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0014, 8, 24), metal);
  aro.position.set(0.068, -0.012, 0.012);
  llave.add(aro);
  // puño cerrado con guante: pulgar encima de la llave, nudillos al frente y manga hacia abajo
  const bola = (p: [number, number, number], s: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), guante);
    m.position.set(...p);
    m.scale.set(...s);
    llave.add(m);
  };
  const tramo = (a: [number, number, number], b: [number, number, number], ra: number, rb: number, mat = guante) => {
    const va = new THREE.Vector3(...a);
    const d = new THREE.Vector3(...b).sub(va);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rb, ra, d.length(), 20), mat);
    m.position.copy(va).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    llave.add(m);
  };
  bola([0.112, -0.024, -0.004], [0.048, 0.036, 0.042]);
  for (let i = 0; i < 4; i++) bola([0.076 + i * 0.004, -0.014 - i * 0.012, -0.012], [0.021, 0.0105, 0.026]);
  tramo([0.118, 0.004, 0.03], [0.084, 0.013, 0.016], 0.0135, 0.0115);
  tramo([0.084, 0.013, 0.016], [0.053, 0.0095, 0.002], 0.0115, 0.0095);
  bola([0.118, 0.004, 0.03], [0.0137, 0.0137, 0.0137]);
  bola([0.084, 0.013, 0.016], [0.0115, 0.0115, 0.0115]);
  bola([0.053, 0.0095, 0.002], [0.0095, 0.0095, 0.0095]);
  tramo([0.13, -0.035, -0.004], [0.175, -0.085, -0.004], 0.034, 0.033);
  tramo([0.165, -0.074, -0.004], [0.34, -0.27, -0.004], 0.043, 0.055, base(c, '#57514a'));
  g.add(llave);

  // ── velo de los faros
  const matVelo = materialVelo();
  const velo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), matVelo);
  velo.frustumCulled = false;
  velo.renderOrder = 999;
  g.add(velo);

  const actualizar = (t: number, cam: THREE.PerspectiveCamera) => {
    const n = nivel(t);
    uNumero.value = numeros[n - 1];
    letrero.visible = n < 4;
    rampa.visible = n < 4;
    tapia.visible = n === 4;
    cajero.visible = n === 1;
    coche.grupo.visible = n > 1;
    c.uVerde.value = n < 4 ? 1 : 0;
    c.uCab.value = n === 4 ? luzCoche(t) : 0;
    c.uFaros.value = n === 4 ? faros(t) : 0;
    c.uAmb.value = [0.02, 0.02, 0.016, 0.012][n - 1];
    c.uFogDens.value = [0.02, 0.02, 0.018, 0.008][n - 1];

    uPantalla.value = t >= PANTALLA_CAMBIA ? texPagado : texAntes;
    uSemilla.value = Math.round(t * 30) % 997;
    uEmisPantalla.value = t >= PANTALLA_CAMBIA - 0.07 && t < PANTALLA_CAMBIA ? 0.1 : 0.95;
    papel.position.z = papelZ - 0.125 * boleto(t);
    papel.visible = t < 12.3;

    coche.poner({
      polvo: n === 2 ? 0.04 : n === 3 ? 0.95 : 0.8,
      bajas: n >= 3,
      cabina: n === 4 ? luzCoche(t) : 0,
      faros: n === 4 ? faros(t) : 0,
      alguien: n === 4,
      vibra: n === 4 ? vibracion(t) : 0,
    });

    llave.visible = n === 2 && t > LLAVE.desde && t < LLAVE.fuera;
    if (llave.visible) {
      const lejos = 0.13 * (1 - suave(LLAVE.desde, LLAVE.topa, t)) + 0.16 * suave(LLAVE.retira, LLAVE.fuera, t);
      const raspa = t > LLAVE.raspa - 0.1 && t < LLAVE.retira ? 1 : 0;
      llave.position.set(CARRO.x + coche.X + 0.004 + lejos + raspa * 0.003 * Math.abs(Math.sin(t * 17)), 0.72 - 0.6 * lejos + raspa * 0.002 * Math.sin(t * 23), CARRO.z - 0.27 + raspa * 0.002 * Math.sin(t * 31));
      llave.rotation.set(raspa * 0.1 * Math.sin(t * 19), 0, raspa * 0.03 * Math.sin(t * 13));
    }

    velo.visible = n === 4 && faros(t) > 0;
    if (velo.visible) {
      for (const [u, s] of [['uA', -0.6], ['uB', 0.6]] as const) {
        const v = new THREE.Vector3(CARRO.x + s, 0.6, CARRO.z + 2.3).project(cam);
        (matVelo.uniforms[u].value as THREE.Vector2).set(v.x, v.y);
      }
      matVelo.uniforms.uBlanco.value = blanco(t);
      matVelo.uniforms.uFaros.value = faros(t);
    }
  };

  return {
    grupo: g,
    actualizar,
    desechar: () =>
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      }),
  };
};
