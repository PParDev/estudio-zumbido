// Escena de `luna`: patio al atardecer → el mundo se encoge bajo Tilo hasta que la Tierra es un globo → explicación
// en el espacio de papel → de regreso al patio y el bumerán del poste. Todo es función del cuadro.
import * as THREE from 'three';
import { aplicarToma, tomaEn } from '../../_base/motor/camara';
import { nivelCongelado, tiempoMundo } from '../../_base/motor/congelado';
import { clamp, facil, mezcla, mezclaV3, rampa, type V3 } from '../../_base/motor/curvas';
import { esfera } from '../../_base/motor/formas';
import type { Contexto, Montaje } from '../../_base/motor/Lienzo';
import { crearEstudio, materialContorno, ponerContorno, toon } from '../../_base/motor/toon';
import { evaluarTilo, raizEn, type Actuacion, type EstadoTilo } from '../../_base/tilo/actuacion';
import { caminar } from '../../_base/tilo/caminar';
import { mezclarPose } from '../../_base/tilo/poses';
import { crearTilo } from '../../_base/tilo/Tilo';
import { anclas } from '../../_base/anclas';
import {
  bajaTilo,
  CAMARA,
  CAMARA_CONGELADO,
  G,
  LUNA_FILA,
  lunaEnAnillo,
  lunaPatioEscala,
  PELOTA_ALTO,
  pelotaPoste,
  PICO,
  R_GLOBO,
  R_LUNA,
  R_PELOTITA,
  TILO,
  velocidadTilo,
  ZANCADA_CORRE,
} from './actuacion';
import { crearCielo, crearGlobo, crearLuna, crearPatio, entre, PELOTA_ROJA_R, RADIO_TIERRA, TIERRA_DESDE } from './patio';
import { crearGis, enOrbita, enTray, PERIODO, TRAY } from './pizarron';
import { ATERRIZA, CONGELADO, CRECE, FPS, REGRESA, SUBE3, T } from './tiempos';

const s = T;
const L3 = s.alto - SUBE3;
const K_FIN = R_GLOBO / RADIO_TIERRA;
const LOG_FIN = Math.log10(K_FIN);

/** escala del mundo (1 = patio real) */
const escalaMundo = (t: number) => {
  if (t < CRECE[0]) return 1;
  if (t < s.descongela) return Math.pow(10, LOG_FIN * facil(clamp((t - CRECE[0]) / (CRECE[1] - CRECE[0])), 'suave'));
  return Math.pow(10, LOG_FIN * (1 - facil(clamp((t - REGRESA[0]) / (REGRESA[1] - REGRESA[0])), 'suave')));
};
/** 0 = patio, 1 = espacio de papel */
const nivelEspacio = (t: number) => rampa(t, CRECE[0] + 1.2, CRECE[0] + 2.8) * (1 - rampa(t, REGRESA[0] + 0.1, REGRESA[1] - 0.15));

// la Luna del patio: detrás de la pelota en lo más alto, vista desde la cámara del congelado
const dirLuna = (() => {
  const d: V3 = [PELOTA_ALTO[0] - CAMARA_CONGELADO[0], PELOTA_ALTO[1] - CAMARA_CONGELADO[1], PELOTA_ALTO[2] - CAMARA_CONGELADO[2]];
  const l = Math.hypot(...d);
  return { d: [d[0] / l, d[1] / l, d[2] / l] as V3, l };
})();
const D_LUNA = 80;
const LUNA_CIELO: V3 = [0, 1, 2].map((e) => CAMARA_CONGELADO[e] + dirLuna.d[e] * D_LUNA) as V3;
const R_LUNA_CIELO = 0.9 * (PELOTA_ROJA_R / dirLuna.l) * D_LUNA;

const posLuna = (t: number): { p: V3; r: number; halo: number } => {
  const cielo = { p: LUNA_CIELO, r: R_LUNA_CIELO * lunaPatioEscala(t), halo: 1 };
  if (t < CRECE[0] + 1.0) return cielo;
  if (t < s.n9) {
    const u = rampa(t, CRECE[0] + 1.0, CRECE[1]);
    return { p: mezclaV3(LUNA_CIELO, LUNA_FILA, u), r: mezcla(R_LUNA_CIELO, R_LUNA, u), halo: 1 - u };
  }
  if (t < s.descongela) {
    const u = facil(clamp((t - s.n9) / 1.0), 'suave');
    return { p: mezclaV3(LUNA_FILA, lunaEnAnillo(Math.max(t, s.n9 + 1.0)), u), r: R_LUNA, halo: 0 };
  }
  const u = rampa(t, s.descongela, REGRESA[1]);
  return { p: mezclaV3(lunaEnAnillo(s.descongela), LUNA_CIELO, u), r: mezcla(R_LUNA, cielo.r, u), halo: u };
};

/** Tilo con la ropa de siempre; al correr, zancada larga (sin tocar la base) */
const TILO_QUIETO: Actuacion = { ...TILO, camino: TILO.camino.map((c) => ({ ...c, x: 0, z: 0 })) };
const distCorre = (() => {
  const paso = 1 / 120;
  const fin = TILO.camino[TILO.camino.length - 1].t + 1;
  const n = Math.ceil(fin / paso) + 2;
  const tabla = new Float64Array(n);
  let prev = raizEn(TILO, 0);
  for (let i = 1; i < n; i++) {
    const r = raizEn(TILO, i * paso);
    tabla[i] = tabla[i - 1] + Math.hypot(r.x - prev.x, r.z - prev.z);
    prev = r;
  }
  return (t: number) => {
    const k = clamp(t / paso, 0, n - 1);
    const i = Math.min(n - 2, Math.floor(k));
    return mezcla(tabla[i], tabla[i + 1], k - i);
  };
})();
const estadoTilo = (t: number): EstadoTilo => {
  const e = evaluarTilo(TILO, t);
  const w = rampa(velocidadTilo(t), 1.0, 2.0);
  if (w <= 0) return e;
  const quieto = evaluarTilo(TILO_QUIETO, t).pose;
  const corre = caminar({ ...quieto, incl: quieto.incl + 0.12, cabX: quieto.cabX - 0.08 }, distCorre(t) / ZANCADA_CORRE, 1);
  return { ...e, pose: mezclarPose(e.pose, corre, w) };
};

export const montarLuna = ({ scene, ancho, alto, cam }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  scene.background = new THREE.Color('#1D2648');
  const cielo = crearCielo(estudio);
  scene.add(cielo.grupo);

  const patio = crearPatio(estudio);
  scene.add(patio.grupo);
  const globo = crearGlobo(estudio);
  scene.add(globo.grupo);
  const luna = crearLuna(estudio);
  scene.add(luna.grupo);

  const contorno = materialContorno(estudio, 3.2, false);
  const pelotaRoja = esfera(toon(estudio, '#E8443A', { mundo: false, brillo: 0.25 }), PELOTA_ROJA_R, [0, 0, 0], patio.grupo);
  ponerContorno(pelotaRoja, contorno);
  const blanco = toon(estudio, '#FBF8F0', { mundo: false, umbrales: [0.1, -0.5] });
  const pelotitas = [0, 1, 2].map(() => {
    const m = esfera(blanco, R_PELOTITA, [0, 0, 0], scene);
    ponerContorno(m, materialContorno(estudio, 2.4, false));
    return m;
  });
  const grisPolvo = toon(estudio, '#BDB7CC', { mundo: false, plano: true });
  const polvo = Array.from({ length: 6 }, () => esfera(grisPolvo, 0.008, [0, 0, 0], scene));

  const tilo = crearTilo(estudio);
  scene.add(tilo.grupo);
  const { manoEn } = anclas(tilo);
  const cabeza = tilo.craneo.parent as THREE.Object3D;

  const gis = crearGis(scene);

  // manos de Tilo en cualquier momento (para lanzar y cachar); cálculo puro, en caché
  const cacheManos = new Map<number, { l: THREE.Vector3; r: THREE.Vector3; m: THREE.Vector3 }>();
  const manosEn = (t: number) => {
    const key = Math.round(t * 1000);
    const ya = cacheManos.get(key);
    if (ya) return ya;
    tilo.aplicar(estadoTilo(t));
    tilo.grupo.position.y = -bajaTilo(t);
    tilo.grupo.updateMatrixWorld(true);
    const l = manoEn(0);
    const r = manoEn(1);
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(tilo.grupo.quaternion);
    const m = l.clone().add(r).multiplyScalar(0.5).addScaledVector(fwd, 0.07).add(new THREE.Vector3(0, 0.03, 0));
    const v = { l, r: r.clone().addScaledVector(fwd, 0.02).add(new THREE.Vector3(0, 0.07, 0)), m };
    cacheManos.set(key, v);
    return v;
  };
  const v3 = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];

  /** vuelo vertical entre dos puntos en `dur` segundos (parábola) */
  const vuelo = (a: V3, b: V3, u: number, dur: number): V3 => {
    const h = (9.8 * dur * dur) / 8;
    return [mezcla(a[0], b[0], u), mezcla(a[1], b[1], u) + 4 * h * u * (1 - u), mezcla(a[2], b[2], u)];
  };
  // la pelota roja suelta: cae, rebota y se queda
  const caida = (p0: V3, tau: number): V3 => {
    const fin: V3 = [p0[0] + 0.22, PELOTA_ROJA_R, p0[2] - 0.3];
    let y0 = p0[1] - PELOTA_ROJA_R;
    let v = 0;
    let tt = tau;
    let k = 0;
    for (let i = 0; i < 5; i++) {
      const tc = (v + Math.sqrt(v * v + 2 * 9.8 * y0)) / 9.8;
      if (tt < tc) {
        k += tt;
        const u = clamp(k / 1.1);
        return [mezcla(p0[0], fin[0], facil(u, 'sale')), PELOTA_ROJA_R + y0 + v * tt - 4.9 * tt * tt, mezcla(p0[2], fin[2], facil(u, 'sale'))];
      }
      tt -= tc;
      k += tc;
      v = (v + 9.8 * tc) * 0.45;
      y0 = 0;
    }
    return fin;
  };
  const posPelotaRoja = (t: number, tm: number): V3 => {
    const m = (q: number) => v3(manosEn(q).m);
    const r = (q: number) => v3(manosEn(q).r);
    if (t < s.n1 + 0.03) return m(t);
    if (t < s.atrapa1) return vuelo(m(s.n1 + 0.03), m(s.atrapa1), (t - s.n1 - 0.03) / (s.atrapa1 - s.n1 - 0.03), s.atrapa1 - s.n1 - 0.03);
    if (t < s.lanza2 + 0.03) return m(t);
    if (t < s.atrapa2) return vuelo(m(s.lanza2 + 0.03), m(s.atrapa2), (t - s.lanza2 - 0.03) / (s.atrapa2 - s.lanza2 - 0.03), s.atrapa2 - s.lanza2 - 0.03);
    if (t < s.mira + 0.35) return m(t);
    const suelta = s.colgada + 0.05;
    if (t < suelta) return r(t);
    const recoge = L3 - 0.4;
    if (t < recoge) return caida(r(suelta), t - suelta);
    if (t < L3 - 0.16) return r(t);
    const lanza = L3 + 0.03;
    if (t < lanza) return m(t);
    // tercer tiro: llega a lo más alto justo en el "Alto" (reloj del mundo) y regresa a las manos
    const p0 = m(lanza);
    const sube = s.alto - lanza;
    if (tm < s.alto) {
      const u = (tm - lanza) / sube;
      return [mezcla(p0[0], PELOTA_ALTO[0], u), PELOTA_ALTO[1] - (PELOTA_ALTO[1] - p0[1]) * (1 - u) * (1 - u), mezcla(p0[2], PELOTA_ALTO[2], u)];
    }
    if (t < s.cae) {
      const p1 = m(s.cae);
      const u = clamp((tm - s.alto) / SUBE3);
      return [mezcla(PELOTA_ALTO[0], p1[0], u), PELOTA_ALTO[1] - (PELOTA_ALTO[1] - p1[1]) * u * u, mezcla(PELOTA_ALTO[2], p1[2], u)];
    }
    const deja = s.cae + 0.5;
    if (t < deja) return m(t);
    return caida(m(deja), t - deja);
  };

  return {
    actualizar: (cuadro: number) => {
      const t = cuadro / FPS;
      const tm = tiempoMundo(t, CONGELADO);
      const cong = nivelCongelado(t, CONGELADO);
      const k = escalaMundo(t);
      const esp = nivelEspacio(t);
      estudio.u.uCongelado.value = cong;
      // papel sepia del congelado → papel azul oscuro del espacio
      estudio.u.uPapel.value.set('#B09A76').lerp(new THREE.Color('#2B3763'), esp);
      // sol bajo y cálido en el patio; luz de estudio en el espacio
      estudio.u.uLuz.value.set(mezcla(0.62, -0.5, esp), mezcla(0.5, 0.85, esp), mezcla(0.6, 0.65, esp)).normalize();
      estudio.u.uTinte.value.set(1.0, mezcla(0.94, 0.985, esp), mezcla(0.86, 0.955, esp));

      // cámara
      aplicarToma(cam, tomaEn(CAMARA, t), ancho / alto);
      const creciendo = t > CRECE[0] && t < ATERRIZA + 0.3;
      const regresando = t > s.descongela && t < REGRESA[1] + 0.1;
      cam.near = creciendo || regresando ? 0.25 : 0.05;
      cam.far = 2e5;
      cam.updateMatrixWorld();
      cielo.actualizar(cam, cong, esp, rampa(t, CRECE[0] + 1.8, CRECE[0] + 3.0) * (1 - rampa(t, REGRESA[0], REGRESA[0] + 0.5)));

      // el mundo
      patio.escalar(k);
      const rOceano = RADIO_TIERRA * k;
      const esExplicacion = t >= CRECE[1] && t <= s.descongela + 0.35;
      if (esExplicacion) {
        const u = facil(rampa(t, CRECE[1], ATERRIZA), 'suave') * (1 - facil(rampa(t, s.descongela, s.descongela + 0.35), 'suave'));
        globo.grupo.visible = true;
        globo.grupo.scale.setScalar(R_GLOBO);
        globo.grupo.position.set(...mezclaV3([0, -1.02 * R_GLOBO, 0], G, u));
        globo.grupo.rotation.set(mezcla(0, 0.35, u), mezcla(0, -2.2, u), 0);
      } else {
        globo.grupo.visible = k < TIERRA_DESDE;
        globo.grupo.scale.setScalar(rOceano);
        globo.grupo.position.set(0, -1.02 * rOceano - 0.3 * k, 0);
        globo.grupo.rotation.set(0, 0, 0);
      }

      // Luna
      const L = posLuna(t);
      luna.poner(L.p, L.r, cam, L.halo);

      // Tilo y sus manos (antes de ponerlo en su lugar para este cuadro)
      const pr = posPelotaRoja(t, tm);
      const e = estadoTilo(t);
      tilo.aplicar(e);
      tilo.grupo.position.y = -bajaTilo(t);
      tilo.grupo.updateMatrixWorld(true);
      // el remolino da la cara a la cámara (sin cambiar a Tilo: se gira su forma)
      const enCabeza = cabeza.worldToLocal(cam.position.clone());
      const giro = Math.atan2(enCabeza.x, enCabeza.z);
      const cg = Math.cos(giro);
      const sg = Math.sin(giro);
      const rot = (p: V3): V3 => [p[0] * cg + p[2] * sg, p[1], -p[0] * sg + p[2] * cg];
      const rem = { ...e.remolino, puntos: e.remolino.puntos.map(rot), punto: rot(e.remolino.punto) };
      // gesto nuevo: el punto le da vueltas a la cabeza, lento, como lunita
      const orb = rampa(t, s.nuca + 0.35, s.nuca + 0.9);
      if (orb > 0) {
        const a = ((t - s.nuca) * 2 * Math.PI) / 2.6;
        rem.rPunto = 0.028 * orb;
        rem.punto = [0.34 * Math.cos(a), 0.2 + 0.05 * Math.sin(a + 0.6), 0.34 * Math.sin(a)];
      }
      tilo.aplicar({ ...e, remolino: rem });
      tilo.grupo.position.y = -bajaTilo(t);
      tilo.grupo.updateMatrixWorld(true);

      // pelota roja (vive en el patio: se encoge con él)
      pelotaRoja.position.set(pr[0] / 1, pr[1], pr[2]);
      pelotaRoja.visible = k > 1e-9;

      // poste: pelota amarilla y cuerda
      const pp = pelotaPoste(t);
      patio.pelotaAmarilla.position.set(...pp.p);
      const dir: V3 = [pp.p[0] - pp.ancla[0], pp.p[1] - pp.ancla[1], pp.p[2] - pp.ancla[2]];
      const l = Math.hypot(...dir);
      const fin: V3 = [pp.ancla[0] + (dir[0] * (l - 0.09)) / l, pp.ancla[1] + (dir[1] * (l - 0.09)) / l, pp.ancla[2] + (dir[2] * (l - 0.09)) / l];
      const ancla: V3 = [pp.ancla[0] + (dir[0] / l) * 0.035, pp.ancla[1], pp.ancla[2] + (dir[2] / l) * 0.035];
      entre(patio.cuerda, ancla, fin, 0.007);
      patio.vueltas.forEach((v, i) => (v.visible = i < Math.round(pp.enrollado * patio.vueltas.length)));

      // pelotitas de gis
      const aparece = [s.esto + 0.6, s.despacito + 0.7, s.fuerte + 0.7];
      const tiro = [s.despacito, s.fuerte, s.ocho];
      const fuera = rampa(t, s.n10 - 0.3, s.n10 + 0.1);
      pelotitas.forEach((m, i) => {
        const vis = t >= aparece[i] && fuera < 1 && t < s.descongela;
        m.visible = vis;
        if (!vis) return;
        const pop = facil(clamp((t - aparece[i]) / 0.3), 'rebote');
        m.scale.setScalar(R_PELOTITA * Math.max(0.001, pop * (1 - fuera)));
        const tau = t - tiro[i];
        const p = i < 2 ? enTray(TRAY[i], tau) : tau > 0 ? enOrbita(tau) : PICO;
        m.position.set(...p);
      });
      void PERIODO;

      // polvo gris de Luna en los nudillos, y lo sopla
      const tp = s.toc1;
      polvo.forEach((m, i) => {
        const vis = t > tp && t < s.sopla + 0.6;
        m.visible = vis;
        if (!vis) return;
        const h = manoEn(1);
        const vuela = rampa(t, s.sopla, s.sopla + 0.55);
        const a = i * 1.7;
        m.position.set(h.x + 0.03 * Math.cos(a) + vuela * 0.3 * Math.cos(a), h.y + 0.02 + 0.015 * Math.sin(a) + vuela * 0.15, h.z + 0.03 * Math.sin(a) + vuela * 0.3 * Math.sin(a * 0.7));
        m.scale.setScalar(0.008 * (1 - vuela));
      });

      gis.actualizar(t);
    },
    desechar: () => {
      scene.clear();
    },
  };
};
