// La gasolinera de noche y la nave del túnel por fuera (Parte 1 al inicio; Parte 3 al salir). Islas de bombas sin
// marca bajo una marquesina, carretera negra al fondo, la caseta de pago con pantalla verde y ticket, el letrero
// amarillo MT-03 y la entrada con la cortina de tiras.
import * as THREE from 'three';
import { base, emisor, impreso, lampara, ZONA, type Comunes } from './materiales';
import { texturaFachada, texturaKiosco, texturaLetrero, texturaTicket, TICKET_M } from './impresos';
import { caja, plano } from './coche';
import { KIOSCO, LETRERO, MARQUESINA, NAVE, TUNEL } from './medidas';
import type { Luz } from './tunel';

const N_TIRAS = 16;
const LARGO_TIRA = 2.55;
const BISAGRA = NAVE.entradaAlto;

/** Perfil del coche (alto del techo, del cofre...) a una distancia zl de su centro (coordenadas del coche). */
const perfil = (zl: number) => {
  if (zl < -2.3 || zl > 2.3) return 0;
  if (zl < -0.95) return 0.92;
  if (zl < -0.06) return 0.97 + ((zl + 0.95) / 0.89) * 0.42;
  if (zl < 1.42) return 1.44;
  if (zl < 1.98) return 1.38 - ((zl - 1.42) / 0.56) * 0.38;
  return 0.98;
};

export const construirGasolinera = (c: Comunes, familia: string, aniso: number) => {
  const g = new THREE.Group();
  const A = ZONA.afuera;

  // ── piso: asfalto, banqueta de concreto junto a la nave y la carretera al fondo
  plano(g, base(c, '#3d3c3a', 3, 'mundo', A), 90, 90, [0, 0, 45], [-Math.PI / 2, 0, 0]);
  plano(g, base(c, '#77746d', 2, 'mundo', A), 7, 14, [0, 0.003, 7], [-Math.PI / 2, 0, 0]);
  plano(g, base(c, '#1d1d1e', 3, 'mundo', A), 90, 9, [0, 0.004, 48], [-Math.PI / 2, 0, 0]);
  const pintura = base(c, '#d8d4c4', 0, 'mundo', A);
  for (const x of [-1.25, 1.25]) caja(g, pintura, x - 0.05, x + 0.05, 0.004, 0.008, 0.2, 13);
  caja(g, pintura, -40, 40, 0.005, 0.009, 47.9, 48.05);

  // ── la nave del túnel (lámina blanca) con la entrada
  const lamina = base(c, '#cfd0cb', 1, 'mundo', A);
  const N = NAVE;
  caja(g, lamina, -N.x, -N.x + 0.05, 0, N.alto, -TUNEL.largoAfuera, 0);
  caja(g, lamina, N.x - 0.05, N.x, 0, N.alto, -TUNEL.largoAfuera, 0);
  caja(g, base(c, '#8a8c88', 1, 'mundo', A), -N.x - 0.1, N.x + 0.1, N.alto, N.alto + 0.08, -TUNEL.largoAfuera, 0.1);
  caja(g, lamina, -N.x, -N.entradaX, 0, N.alto, 0, 0.06);
  caja(g, lamina, N.entradaX, N.x, 0, N.alto, 0, 0.06);
  caja(g, lamina, -N.entradaX, N.entradaX, N.entradaAlto, N.alto, 0, 0.06);
  plano(g, impreso(c, texturaFachada(familia, aniso), 'mundo', A), 3.2, 0.52, [0, 3.55, 0.065], [0, 0, 0]);
  // marco de la entrada
  const marco = base(c, '#5f6d78', 8, 'mundo', A);
  caja(g, marco, -N.entradaX - 0.08, -N.entradaX, 0, N.entradaAlto, 0.06, 0.1);
  caja(g, marco, N.entradaX, N.entradaX + 0.08, 0, N.entradaAlto, 0.06, 0.1);
  caja(g, marco, -N.entradaX - 0.08, N.entradaX + 0.08, N.entradaAlto, N.entradaAlto + 0.08, 0.06, 0.1);
  // lámpara de la entrada
  caja(g, marco, -0.25, 0.25, 3.22, 3.34, 0.06, 0.3);
  plano(g, lampara(c, new THREE.Vector3(1.1, 1.0, 0.85)), 0.44, 0.2, [0, 3.215, 0.18], [Math.PI / 2, 0, 0]);
  // tiras de la cortina (bisagra arriba; se levantan sobre el coche)
  const matTira = base(c, '#3b4650', 0, 'mundo', ZONA.ambas);
  const tiras: THREE.Group[] = [];
  const anchoTira = (2 * N.entradaX) / N_TIRAS;
  for (let i = 0; i < N_TIRAS; i++) {
    const t = new THREE.Group();
    t.position.set(-N.entradaX + anchoTira * (i + 0.5), BISAGRA, 0.02);
    const me = new THREE.Mesh(new THREE.PlaneGeometry(anchoTira * 0.94, LARGO_TIRA), matTira);
    me.position.y = -LARGO_TIRA / 2;
    t.add(me);
    g.add(t);
    tiras.push(t);
  }

  // ── caseta de pago
  const K = KIOSCO;
  const gris = base(c, '#8d9396', 8, 'mundo', A);
  caja(g, gris, K.x - 0.2, K.cara, 0, 1.55, K.z - 0.3, K.z + 0.3);
  caja(g, base(c, '#2c2f31', 4, 'mundo', A), K.cara, K.cara + 0.03, 0.9, 1.5, K.z - 0.24, K.z + 0.24);
  const uPant = { value: texturaKiosco(familia, aniso) as THREE.Texture };
  plano(g, emisor(c, uPant, 1.2, 'mundo', A), 0.2, 0.15, [K.cara + 0.032, K.pantallaY, K.z], [0, Math.PI / 2, 0]);
  caja(g, base(c, '#0b0b0b', 4, 'mundo', A), K.cara + 0.03, K.cara + 0.04, K.ranuraY - 0.006, K.ranuraY + 0.006, K.z - 0.04, K.z + 0.04);
  // techito de la caseta con su lámpara
  caja(g, gris, K.x - 0.5, K.x + 0.45, 2.45, 2.55, K.z - 0.6, K.z + 0.6);
  caja(g, gris, K.x - 0.45, K.x - 0.38, 0, 2.45, K.z - 0.04, K.z + 0.04);
  plano(g, lampara(c, new THREE.Vector3(1.0, 1.0, 0.95)), 0.5, 0.3, [K.x, 2.445, K.z], [Math.PI / 2, 0, 0]);
  // postes amarillos
  const amarillo = base(c, '#c9a227', 0, 'mundo', A);
  for (const z of [K.z - 0.9, K.z + 0.9]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 14), amarillo);
    p.position.set(K.x + 0.1, 0.45, z);
    g.add(p);
  }
  // ticket: sale de la ranura hacia abajo
  const texTicket = texturaTicket(familia, aniso);
  const matTicket = impreso(c, texTicket, 'mundo', A, 0.15);
  matTicket.side = THREE.DoubleSide;
  const ticket = new THREE.Mesh(new THREE.PlaneGeometry(TICKET_M.w, TICKET_M.h), matTicket);
  ticket.rotation.set(0, Math.PI / 2, 0.03);
  g.add(ticket);

  // ── letrero de entrada
  const L = LETRERO;
  const poste = base(c, '#4b4f52', 8, 'mundo', A);
  caja(g, poste, L.x - 0.03, L.x + 0.03, 0, L.y - L.h / 2, L.z - 0.06, L.z - 0.02);
  const letrero = new THREE.Group();
  letrero.position.set(L.x, L.y, L.z);
  letrero.rotation.y = 0.22;
  g.add(letrero);
  plano(letrero, impreso(c, texturaLetrero(familia, aniso), 'mundo', A), L.w, L.h, [0, 0, 0.005], [0, 0, 0]);
  caja(letrero, poste, -L.w / 2 - 0.02, L.w / 2 + 0.02, -L.h / 2 - 0.02, L.h / 2 + 0.02, -0.03, 0);
  // lámpara de cuello sobre el letrero
  caja(letrero, poste, -0.04, 0.04, L.h / 2, L.h / 2 + 0.35, -0.04, 0.0);
  caja(letrero, poste, -0.1, 0.1, L.h / 2 + 0.3, L.h / 2 + 0.36, 0, 0.3);

  // ── marquesina y bombas (a la derecha)
  const Mq = MARQUESINA;
  caja(g, base(c, '#d8d8d2', 8, 'mundo', A), Mq.x0, Mq.x1, Mq.y, Mq.y + 0.6, Mq.z0, Mq.z1);
  caja(g, base(c, '#2f4a5e', 8, 'mundo', A), Mq.x0 - 0.02, Mq.x1 + 0.02, Mq.y + 0.15, Mq.y + 0.5, Mq.z0 - 0.02, Mq.z1 + 0.02);
  const LUCES_MQ: Array<[number, number]> = [];
  for (const x of [5.5, 9.5]) for (const z of [15.5, 21, 26.5]) LUCES_MQ.push([x, z]);
  const matMq = lampara(c, new THREE.Vector3(1.15, 1.12, 1.05));
  for (const [x, z] of LUCES_MQ) plano(g, matMq, 1.2, 0.6, [x, Mq.y - 0.005, z], [Math.PI / 2, 0, 0]);
  const blanco = base(c, '#c4c7c6', 8, 'mundo', A);
  const azul = base(c, '#3e5568', 8, 'mundo', A);
  const pantalla = base(c, '#101314', 4, 'mundo', A);
  for (const x of [5.5, 9.5]) {
    caja(g, base(c, '#8a877f', 2, 'mundo', A), x - 0.6, x + 0.6, 0, 0.18, 15, 27);
    for (const z of [18, 24]) {
      caja(g, blanco, x - 0.3, x + 0.3, 0.18, 1.9, z - 0.45, z + 0.45);
      caja(g, azul, x - 0.31, x + 0.31, 1.5, 1.9, z - 0.46, z + 0.46);
      caja(g, pantalla, x - 0.32, x - 0.3, 1.05, 1.35, z - 0.25, z + 0.25);
      caja(g, pantalla, x - 0.36, x - 0.3, 0.6, 0.9, z + 0.3, z + 0.4);
    }
    for (const z of [15.3, 26.7]) caja(g, blanco, x - 0.15, x + 0.15, 0, Mq.y, z - 0.15, z + 0.15);
  }
  // postes de luz de la carretera, alejándose
  const matPoste = lampara(c, new THREE.Vector3(1.1, 0.85, 0.55));
  const POSTES: Array<[number, number]> = [];
  for (let k = 0; k < 6; k++) POSTES.push([-26 + k * 14, 52.5]);
  for (const [x, z] of POSTES) {
    caja(g, poste, x - 0.06, x + 0.06, 0, 7, z - 0.06, z + 0.06);
    plano(g, matPoste, 0.5, 0.25, [x, 6.95, z - 0.6], [Math.PI / 2, 0, 0]);
  }

  const luces = (): Luz[] => [
    ...LUCES_MQ.map(([x, z]) => ({ pos: new THREE.Vector3(x, Mq.y - 0.1, z), color: new THREE.Vector3(1.0, 0.98, 0.92).multiplyScalar(1.6), zona: ZONA.afuera })),
    { pos: new THREE.Vector3(K.x, 2.4, K.z), color: new THREE.Vector3(0.6, 0.62, 0.6), zona: ZONA.afuera },
    { pos: new THREE.Vector3(0, 3.15, 0.35), color: new THREE.Vector3(0.75, 0.68, 0.55), zona: ZONA.afuera },
    { pos: new THREE.Vector3(L.x + 0.08, L.y + L.h / 2 + 0.25, L.z + 0.45), color: new THREE.Vector3(0.22, 0.21, 0.18), zona: ZONA.afuera },
    ...POSTES.map(([x, z]) => ({ pos: new THREE.Vector3(x, 6.8, z - 0.6), color: new THREE.Vector3(1.5, 1.15, 0.7), zona: ZONA.afuera })),
  ];

  const actualizar = (zCoche: number, ticketFuera: number) => {
    // cada tira cuelga hasta que la punta toca el perfil del coche
    tiras.forEach((t) => {
      const x = Math.abs(t.position.x);
      let ang = 0;
      if (x < 0.9) {
        for (let a = 0; a <= 1.45; a += 0.02) {
          const zt = -Math.sin(a) * LARGO_TIRA;
          const yt = BISAGRA - Math.cos(a) * LARGO_TIRA;
          ang = a;
          // revisa la punta y varios puntos a lo largo (que ninguno se meta al coche)
          let libre = yt >= perfil(zt - zCoche) + 0.03;
          for (let f = 0.2; libre && f < 1; f += 0.2) libre = BISAGRA - Math.cos(a) * LARGO_TIRA * f >= perfil(-Math.sin(a) * LARGO_TIRA * f - zCoche) + 0.03;
          if (libre) break;
        }
      }
      // la punta va hacia −z (hacia donde avanza el coche), igual que en la revisión de arriba
      t.rotation.x = ang;
    });
    // ticket
    const f = Math.max(0.001, ticketFuera);
    ticket.visible = ticketFuera > 0.01;
    ticket.scale.set(1, f, 1);
    ticket.position.set(K.cara + 0.045, K.ranuraY - 0.008 - (TICKET_M.h * f) / 2, K.z);
    (matTicket.uniforms.uV.value as THREE.Vector2).set(f, 0);
  };

  return {
    grupo: g,
    luces,
    actualizar,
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
