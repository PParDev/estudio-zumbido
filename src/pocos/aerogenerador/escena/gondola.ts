// La góndola (guion.md, Lugar 2 y 3): caja de 12 × 4.4 × 4 m de fibra de vidrio blanca, piso de rejilla con el hueco
// de la escalera, eje principal, cojinete, bloque de engranes y generador (gris verdoso con aceite), barandales
// amarillos, armarios, caja de herramientas, escalerita a la trampilla del techo con la línea de luz de día.
// Por fuera: techo blanco con orillas curvas, tiras antiderrapantes, anillos, mástil con anemómetro y luz roja; al
// frente la nariz y las 3 aspas trabadas en Y invertida y en bandera.
import * as THREE from 'three';
import { base, emisor, material, type Comunes } from './materiales';
import { LAMPARAS } from './luz';
import { barra, caja, losaConHueco, rectangulo } from './util';
import { crearRotor, geometriaNariz } from './rotor';
import { BUJE, GONDOLA, HUECO_PISO, MASTIL, TRAMPILLA_TECHO, Z_PASILLO } from '../medidas';
import { ANILLO_GONDOLA, ANILLO_TECHO } from '../manos';

export const construirGondola = (c: Comunes) => {
  const g = new THREE.Group();
  const mats: THREE.Material[] = [];
  const m = <T extends THREE.Material>(x: T) => {
    mats.push(x);
    return x;
  };
  const fibra = m(base(c, '#e9e9e4', 7, { side: THREE.DoubleSide }));
  const blanco = m(base(c, '#eef0ee', 0, { side: THREE.DoubleSide }));
  const rejilla = m(base(c, '#9ea3a5', 2, { side: THREE.DoubleSide }));
  const maquina = m(base(c, '#717b75', 8));
  const maquinaOsc = m(base(c, '#525955', 8));
  const acero = m(base(c, '#8e9396', 0));
  const amarillo = m(base(c, '#d9a514', 0));
  const gris = m(base(c, '#80868a', 0));
  const tira = m(base(c, '#5d6164', 3));
  const naranja = m(base(c, '#b8471f', 0));
  const negro = m(base(c, '#151617', 0));
  const alu = m(base(c, '#b9bec0', 0));
  const lampara = m(emisor(c, '#fff0d8', 4.0));
  const lineaLuz = m(emisor(c, '#fffaf0', 7.0));
  const led = m(material('LED', c, { uColor: { value: new THREE.Color(1.0, 0.04, 0.02) }, uEmis: { value: 6 } }));
  const ledApagado = m(base(c, '#5a1410', 0));

  const { x0, x1, y0, y1, medioZ: Z, borde: B } = GONDOLA;

  // ── piso de rejilla con el hueco de la escalera
  const piso = new THREE.Mesh(losaConHueco(rectangulo(x0, x1, -Z, Z), HUECO_PISO), rejilla);
  piso.position.y = y0 + 0.05;
  g.add(piso);
  // borde amarillo del hueco
  caja(g, amarillo, HUECO_PISO.x0 - 0.05, HUECO_PISO.x0, y0 + 0.05, y0 + 0.09, HUECO_PISO.z0, HUECO_PISO.z1);
  caja(g, amarillo, HUECO_PISO.x1, HUECO_PISO.x1 + 0.05, y0 + 0.05, y0 + 0.09, HUECO_PISO.z0, HUECO_PISO.z1);
  caja(g, amarillo, HUECO_PISO.x0 - 0.05, HUECO_PISO.x1 + 0.05, y0 + 0.05, y0 + 0.09, HUECO_PISO.z1, HUECO_PISO.z1 + 0.05);
  // panza de la góndola (por fuera, blanca)
  caja(g, blanco, x0, x1, y0 - 0.25, y0 - 0.2, -Z, Z);

  // ── paredes (fibra de vidrio por dentro y por fuera) y orillas curvas del techo
  const yPared = y1 - B;
  caja(g, fibra, x0, x1, y0 - 0.2, yPared, -Z - 0.04, -Z);
  caja(g, fibra, x0, x1, y0 - 0.2, yPared, Z, Z + 0.04);
  caja(g, fibra, x1, x1 + 0.04, y0 - 0.2, y1, -Z, Z);
  caja(g, fibra, x0 - 0.04, x0, y0 - 0.2, y1, -Z, Z);
  for (const s of [-1, 1]) {
    const geo = new THREE.CylinderGeometry(B, B, x1 - x0, 12, 1, true, s > 0 ? 0 : Math.PI / 2, Math.PI / 2);
    geo.rotateZ(Math.PI / 2);
    const me = new THREE.Mesh(geo, fibra);
    me.position.set((x0 + x1) / 2, yPared, s * (Z - B));
    g.add(me);
  }
  // techo plano con el hueco de la trampilla
  const techo = new THREE.Mesh(losaConHueco(rectangulo(x0, x1, -(Z - B), Z - B), TRAMPILLA_TECHO), fibra);
  techo.position.y = y1;
  g.add(techo);
  // marco de la trampilla del techo y línea de luz (antes de abrir)
  const T = TRAMPILLA_TECHO;
  caja(g, gris, T.x0 - 0.06, T.x0, y1 - 0.08, y1 + 0.06, T.z0 - 0.06, T.z1 + 0.06);
  caja(g, gris, T.x1, T.x1 + 0.06, y1 - 0.08, y1 + 0.06, T.z0 - 0.06, T.z1 + 0.06);
  caja(g, gris, T.x0, T.x1, y1 - 0.08, y1 + 0.06, T.z0 - 0.06, T.z0);
  caja(g, gris, T.x0, T.x1, y1 - 0.08, y1 + 0.06, T.z1, T.z1 + 0.06);
  const linea = new THREE.Group();
  caja(linea, lineaLuz, T.x0, T.x1, y1 + 0.005, y1 + 0.015, T.z0, T.z0 + 0.012);
  caja(linea, lineaLuz, T.x0, T.x1, y1 + 0.005, y1 + 0.015, T.z1 - 0.012, T.z1);
  caja(linea, lineaLuz, T.x0, T.x0 + 0.012, y1 + 0.005, y1 + 0.015, T.z0, T.z1);
  g.add(linea);
  // tapa (bisagra en el lado trasero, +x)
  const tapa = new THREE.Group();
  tapa.position.set(T.x1, y1 + 0.06, (T.z0 + T.z1) / 2);
  caja(tapa, blanco, -(T.x1 - T.x0) - 0.05, 0.02, 0, 0.05, -(T.z1 - T.z0) / 2 - 0.05, (T.z1 - T.z0) / 2 + 0.05);
  caja(tapa, gris, -(T.x1 - T.x0) + 0.1, -0.2, -0.04, 0, -0.06, 0.06);
  g.add(tapa);
  // escalerita de 4 peldaños bajo la trampilla
  {
    const xs = T.x1 + 0.18;
    const zc = (T.z0 + T.z1) / 2;
    for (const dz of [-0.22, 0.22]) barra(g, alu, [xs, y0, zc + dz], [xs, y1 - 0.05, zc + dz], 0.022, 6);
    for (let k = 1; k <= 4; k++) barra(g, alu, [xs, y0 + k * 0.78, zc - 0.22], [xs, y0 + k * 0.78, zc + 0.22], 0.016, 6);
  }
  // anillo de anclaje del techo por dentro
  {
    const an = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.009, 8, 20), acero);
    an.position.set(...ANILLO_GONDOLA);
    g.add(an);
    caja(g, acero, ANILLO_GONDOLA[0] - 0.05, ANILLO_GONDOLA[0] + 0.05, y1 - 0.06, y1 - 0.01, ANILLO_GONDOLA[2] - 0.05, ANILLO_GONDOLA[2] + 0.05);
  }

  // ── máquina: eje, cojinete, engranes, acople, generador
  const yE = y0 + 1.9;
  {
    const eje = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 5.6, 28), maquina);
    eje.rotation.z = Math.PI / 2;
    eje.position.set(-2.0, yE, 0);
    g.add(eje);
    caja(g, maquinaOsc, -3.7, -2.6, y0 + 0.3, yE + 0.75, -0.8, 0.8);
    caja(g, maquinaOsc, -4.0, 0.6, y0 + 0.05, y0 + 0.35, -0.85, 0.85);
    // bloque de engranes (~2.5 m)
    caja(g, maquina, 0.6, 3.0, y0 + 0.35, yE + 1.2, -0.85, 0.85);
    const tapaE = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.3, 28), maquinaOsc);
    tapaE.rotation.z = Math.PI / 2;
    tapaE.position.set(0.5, yE, 0);
    g.add(tapaE);
    const acople = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.0, 16), acero);
    acople.rotation.z = Math.PI / 2;
    acople.position.set(3.5, yE, 0);
    g.add(acople);
    // generador (~2 m de diámetro)
    const gen = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.1, 32), maquina);
    gen.rotation.z = Math.PI / 2;
    gen.position.set(5.05, yE, 0);
    g.add(gen);
    for (const x of [4.05, 6.05]) {
      const aro = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 32), maquinaOsc);
      aro.rotation.z = Math.PI / 2;
      aro.position.set(x, yE, 0);
      g.add(aro);
    }
    caja(g, maquinaOsc, 3.9, 6.2, y0 + 0.05, y0 + 1.0, -0.7, 0.7);
  }
  // barandal amarillo entre el pasillo y la máquina
  for (let x = -3.4; x <= 5.4; x += 1.1) barra(g, amarillo, [x, y0 + 0.05, -0.95], [x, y0 + 1.1, -0.95], 0.022);
  barra(g, amarillo, [-3.4, y0 + 1.1, -0.95], [5.4, y0 + 1.1, -0.95], 0.022);
  barra(g, amarillo, [-3.4, y0 + 0.6, -0.95], [5.4, y0 + 0.6, -0.95], 0.018);
  // armarios eléctricos y caja de herramientas
  caja(g, gris, 6.75, 7.35, y0 + 0.05, y0 + 2.0, -0.6, 0.6);
  caja(g, gris, 6.75, 7.35, y0 + 0.05, y0 + 1.7, 0.75, 1.95);
  caja(g, gris, -4.4, -3.8, y0 + 0.05, y0 + 1.9, 1.2, 2.1);
  caja(g, naranja, 2.2, 2.8, y0 + 0.05, y0 + 0.35, Z_PASILLO - 0.6, Z_PASILLO - 0.32);
  caja(g, negro, 2.35, 2.65, y0 + 0.35, y0 + 0.38, Z_PASILLO - 0.5, Z_PASILLO - 0.42);
  // lámparas de trabajo
  LAMPARAS.filter((l) => l.tipo === 'gondola').forEach((l) => {
    caja(g, gris, l.p[0] - 0.35, l.p[0] + 0.35, y1 - 0.06, y1 - 0.01, l.p[2] - 0.08, l.p[2] + 0.08);
    caja(g, lampara, l.p[0] - 0.3, l.p[0] + 0.3, y1 - 0.08, y1 - 0.06, l.p[2] - 0.05, l.p[2] + 0.05);
  });

  // ── techo por fuera: tiras antiderrapantes y anillos
  for (const z of [-1.82, 0.7]) caja(g, tira, x0 + 0.4, x1 - 0.3, y1, y1 + 0.012, z - 0.13, z + 0.13);
  for (const p of [ANILLO_TECHO, [2.0, y1 + 0.04, -1.55], [-2.0, y1 + 0.04, -1.55], [-3.8, y1 + 0.04, 0.2]] as Array<[number, number, number]>) {
    const an = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.01, 8, 20), acero);
    an.position.set(p[0], y1 + 0.05, p[2]);
    g.add(an);
    caja(g, acero, p[0] - 0.06, p[0] + 0.06, y1, y1 + 0.02, p[2] - 0.04, p[2] + 0.04);
  }
  // mástil: anemómetro de cazoletas, veleta y luz roja de obstáculo
  const anem = new THREE.Group();
  const luz = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10), led);
  const luzOff = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10), ledApagado);
  {
    const yb = y1;
    const yt = y1 + MASTIL.alto;
    barra(g, acero, [MASTIL.x, yb, MASTIL.z], [MASTIL.x, yt, MASTIL.z], 0.04, 10);
    barra(g, acero, [MASTIL.x - 0.5, yt - 0.3, MASTIL.z], [MASTIL.x + 0.5, yt - 0.3, MASTIL.z], 0.02, 8);
    // anemómetro en la punta izquierda del travesaño
    anem.position.set(MASTIL.x - 0.5, yt - 0.05, MASTIL.z);
    barra(anem, acero, [0, -0.25, 0], [0, 0, 0], 0.012, 6);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      const brazo = new THREE.Group();
      brazo.rotation.y = a;
      barra(brazo, acero, [0, 0, 0], [0.16, 0, 0], 0.006, 5);
      const caz = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8, 0, Math.PI), gris);
      caz.position.set(0.17, 0, 0);
      caz.rotation.y = Math.PI / 2;
      brazo.add(caz);
      anem.add(brazo);
    }
    g.add(anem);
    // veleta a la derecha
    barra(g, acero, [MASTIL.x + 0.5, yt - 0.3, MASTIL.z], [MASTIL.x + 0.5, yt - 0.05, MASTIL.z], 0.012, 6);
    caja(g, gris, MASTIL.x + 0.5, MASTIL.x + 0.85, yt - 0.12, yt + 0.02, MASTIL.z - 0.005, MASTIL.z + 0.005);
    // luz roja arriba del mástil
    luz.position.set(MASTIL.x, yt + 0.1, MASTIL.z);
    luzOff.position.copy(luz.position);
    caja(g, gris, MASTIL.x - 0.06, MASTIL.x + 0.06, yt, yt + 0.03, MASTIL.z - 0.06, MASTIL.z + 0.06);
    g.add(luz, luzOff);
  }

  // ── rotor: nariz y 3 aspas trabadas en Y invertida, en bandera
  const nariz = new THREE.Mesh(geometriaNariz(), blanco);
  nariz.position.set(x0 - 0.15, BUJE.y, BUJE.z);
  g.add(nariz);
  const { rotor, aspa } = crearRotor(blanco, 82);
  rotor.position.set(BUJE.x, BUJE.y, BUJE.z);
  g.add(rotor);
  // cubo que une la nariz con la góndola
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.6, 28), blanco);
  cuello.rotation.z = Math.PI / 2;
  cuello.position.set(x0 - 0.1, BUJE.y, BUJE.z);
  g.add(cuello);

  return {
    grupo: g,
    aspa,
    actualizar: (t: number, abiertaTecho: number, vibra: number, rojo: boolean) => {
      tapa.rotation.z = -abiertaTecho * (110 * Math.PI) / 180;
      linea.visible = abiertaTecho < 0.02;
      anem.rotation.y = t * Math.PI * 2 * 1.3;
      luz.visible = rojo;
      luzOff.visible = !rojo;
      // la punta del aspa de arriba vibra unos centímetros con las ráfagas (giro mínimo del rotor)
      rotor.rotation.x = vibra * 0.0006;
    },
    desechar: () => {
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      mats.forEach((x) => x.dispose());
    },
  };
};

