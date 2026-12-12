// Escena de mar-salado: todo es función del cuadro (Remotion pinta los cuadros en cualquier orden).
import * as THREE from 'three';
import { FPS } from '../../_base/Video';
import { anclas } from '../../_base/anclas';
import { aplicarToma, tomaEn } from '../../_base/motor/camara';
import { nivelCongelado, tiempoMundo } from '../../_base/motor/congelado';
import { azar, clamp, facil, mezcla, rampa, type V3 } from '../../_base/motor/curvas';
import { esfera } from '../../_base/motor/formas';
import type { Contexto, Montaje } from '../../_base/motor/Lienzo';
import { crearEstudio, toon } from '../../_base/motor/toon';
import { evaluarTilo } from '../../_base/tilo/actuacion';
import { formaRemolino, N_REMOLINO, type FormaRemolino } from '../../_base/tilo/remolino';
import { crearTilo } from '../../_base/tilo/Tilo';
import { CAMARA, D, G, TILO, traslado } from './actuacion';
import { AGUA_Y, CUBETA, CUERDA, crearMuelle, TRAPO } from './muelle';
import { crearGis, FONDO_GIS } from './pizarron';
import { CONGELADO, CRUCE, R, REGRESO, T } from './tiempos';
/** n números al azar (0–1) con la misma semilla. */const azares = (n: number, semilla: number) => Array.from({ length: n }, (_, i) => azar(i, semilla));

const CIELO = new THREE.Color('#9FD9F3');
const PIZARRA = new THREE.Color(FONDO_GIS);

// ── costra de sal: una capa encima del remolino (misma geometría, inflada un poco), sin cambiar a Tilo ────────────
const VERT_COSTRA = /* glsl */ `
uniform float uEmp;
varying vec3 vP;
varying vec3 vN;
void main() {
  vP = position;
  vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * uEmp, 1.0);
}`;
const FRAG_COSTRA = /* glsl */ `
uniform float uCostra;
uniform float uBrillo;
varying vec3 vP;
varying vec3 vN;
float h(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float ruido(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y);
  float b = mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y);
  return mix(a, b, f.z);
}
void main() {
  float n = ruido(vP * 60.0) * 0.7 + ruido(vP * 150.0) * 0.3;
  if (n > uCostra * 1.05) discard;
  float luz = 0.82 + 0.18 * clamp(vN.y + vN.z * 0.5, 0.0, 1.0);
  vec3 col = vec3(0.93, 0.95, 0.97) * luz;
  float chispa = step(0.93, h(floor(vP * 260.0)));
  col = mix(col, vec3(1.0), chispa * uBrillo);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export const montarMarSalado = ({ scene, ancho, alto, cam }: Contexto): Montaje => {
  const estudio = crearEstudio(ancho, alto);
  const LUZ0 = estudio.u.uLuz.value.clone();
  scene.background = CIELO.clone();
  const fondo = scene.background as THREE.Color;

  const muelle = crearMuelle(estudio, scene);
  const gisW = crearGis(estudio, scene);
  gisW.raiz.position.set(...G);

  // Tilo dentro de un porta (vuelos, boca abajo, capa) que gira alrededor de sus pies
  const tilo = crearTilo(estudio);
  const porta = new THREE.Group();
  const centro = new THREE.Group();
  scene.add(porta);
  porta.add(centro);
  centro.add(tilo.grupo);
  const { manoEn, sombra } = anclas(tilo);

  // el remolino y su costra
  let remolino: THREE.Mesh | null = null;
  tilo.grupo.traverse((o) => {
    const me = o as THREE.Mesh;
    if (!me.isMesh || me.userData.esContorno || remolino) return;
    const pos = me.geometry.getAttribute('position');
    if (pos && pos.count === (N_REMOLINO + 8) * 12) remolino = me;
  });
  const matCostra = new THREE.ShaderMaterial({
    vertexShader: VERT_COSTRA,
    fragmentShader: FRAG_COSTRA,
    uniforms: { uEmp: { value: 0.0035 }, uCostra: { value: 0 }, uBrillo: { value: 1 } },
  });
  const rem = remolino as THREE.Mesh | null;
  if (rem) {
    const costra = new THREE.Mesh(rem.geometry, matCostra);
    costra.frustumCulled = false;
    costra.userData.sinContorno = true;
    costra.renderOrder = 2;
    rem.add(costra);
  }
  const fCaido = formaRemolino([{ t: 0, estado: 'caido' }], 10, [0, 0, 0]);
  const fEnt = formaRemolino([{ t: 0, estado: 'entendio' }], 10, [0, 0, 0]);
  const mezclaForma = (a: FormaRemolino, b: FormaRemolino, k: number, t: number, temblor: number): FormaRemolino => ({
    puntos: a.puntos.map((p, i) => {
      const s = i / (a.puntos.length - 1);
      const q = b.puntos[i];
      const tb = temblor * s * 0.005;
      return [mezcla(p[0], q[0], k) + Math.sin(t * 90 + i) * tb, mezcla(p[1], q[1], k) + Math.sin(t * 77 + i * 2) * tb, mezcla(p[2], q[2], k)] as V3;
    }),
    radios: a.radios.map((r, i) => mezcla(r, b.radios[i], k) * 1.06),
    punto: a.punto,
    rPunto: a.rPunto,
  });

  // cristalitos de sal (del trapo y del remolino) y gotas de la salpicada
  const matSal = toon(estudio, '#FFFFFF', { mundo: false, brillo: 0.9 });
  const cristales = Array.from({ length: 34 }, () => {
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.011), matSal);
    c.userData.sinContorno = true;
    scene.add(c);
    return c;
  });
  const matGota = toon(estudio, '#5FB4E4', { brillo: 0.8 });
  const gotas = Array.from({ length: 10 }, () => esfera(matGota, 0.022, [0, -9, 0], scene));
  const gotaTrapo = esfera(toon(estudio, '#8FCBEA', { brillo: 0.8 }), 0.014, [0, -9, 0], muelle.grupo);
  const az = azares(200, 17);

  const v = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const local = (p: THREE.Vector3) => muelle.grupo.worldToLocal(p.clone());

  /** Trapo del mar: dónde está y qué forma tiene en el segundo t. */
  const trapoMar = (t: number, tm: number) => {
    const tr = muelle.trapoMar;
    const lineaPos = new THREE.Vector3(CUERDA.x - 0.01, CUERDA.y - 0.04, TRAPO.zMar);
    const lineaRot = -Math.PI / 2;
    const yaw = tilo.grupo.rotation.y;
    // ancla en las manos: el centro entre las dos, o la derecha cuando sostiene con una
    const m0 = manoEn(0);
    const m1 = manoEn(1);
    const unaMano = rampa(t, T.n2 + 0.1, T.n2 + 0.45) * (1 - rampa(t, T.n3 - 0.2, T.n3 + 0.2));
    const manos = local(m0.clone().add(m1).multiplyScalar(0.5).lerp(m1, unaMano));
    manos.add(new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(0.03));
    const enLinea = (k: number, forma: (u: number, v: number) => V3) => {
      tr.grupo.position.copy(lineaPos.clone().lerp(manos, k));
      let dr = yaw - lineaRot;
      dr = Math.atan2(Math.sin(dr), Math.cos(dr));
      tr.grupo.rotation.set(0, lineaRot + dr * k, 0);
      tr.deformar(forma);
    };
    const crunch = (tc: number) => Math.exp(-Math.max(0, t - tc) * 4) * (t >= tc ? 1 : 0);
    const doblez = clamp(0.05 + crunch(T.crunch1) * 0.85 + crunch(T.crunch2) * 0.6 + (t > T.crunch1 ? 0.18 : 0));
    const temblor = crunch(T.crunch1) + crunch(T.crunch2);
    const tieso = muelle.formaTiesa(doblez, temblor);
    const f15 = T.n15;
    tr.verCostra(t < f15 + 1.85);
    if (t < 0.55) return enLinea(0, muelle.formaTiesa(0.05, 0));
    if (t < 0.85) return enLinea(facil(rampa(t, 0.55, 0.85)), tieso);
    if (t < T.n4 - 0.5) return enLinea(1, tieso);
    if (t < T.n4) return enLinea(1 - facil(rampa(t, T.n4 - 0.5, T.n4 - 0.05)), muelle.formaTiesa(0.1, 0));
    if (t < f15 + 0.3) return enLinea(0, muelle.formaTiesa(0.05, 0));
    if (t < f15 + 0.55) return enLinea(facil(rampa(t, f15 + 0.3, f15 + 0.55)), muelle.formaTiesa(0.1, 0));
    if (t < f15 + 1.6) return enLinea(1, muelle.formaTiesa(0.1, 0));
    const cub = muelle.cubeta.position.clone().add(new THREE.Vector3(0, 0.3, 0));
    if (t < f15 + 2.2) {
      // se mete a la cubeta y sale suavecito
      const k = Math.sin(rampa(t, f15 + 1.6, f15 + 2.2) * Math.PI);
      tr.grupo.position.copy(manos.clone().lerp(cub.clone().add(new THREE.Vector3(0, -0.12, 0)), k));
      tr.grupo.rotation.set(0, yaw, 0);
      tr.deformar(t < f15 + 1.85 ? muelle.formaTiesa(0.1, 0) : muelle.formaSuave(tm, 0.2, 1));
      return;
    }
    if (t < T.finVoz - 0.4) {
      // lo exprime: se tuerce
      const tw = rampa(t, f15 + 2.5, T.finVoz - 0.5) * 2.2;
      const suave = muelle.formaSuave(tm, 0.1, 1);
      tr.grupo.position.copy(manos);
      tr.grupo.rotation.set(0, yaw, 0);
      tr.deformar((u, vv) => {
        const p = suave(u, vv);
        const a = tw * vv;
        return [p[0] * Math.cos(a) * (1 - 0.4 * Math.min(1, tw)), p[1], p[0] * Math.sin(a) + p[2]];
      });
      return;
    }
    // lo cuelga en el barandal del río
    const riel = new THREE.Vector3(-1.13, 0.66, 0.4);
    const k = facil(rampa(t, T.finVoz - 0.4, T.finVoz));
    tr.grupo.position.copy(manos.clone().lerp(riel, k));
    let dr = Math.PI / 2 - yaw;
    dr = Math.atan2(Math.sin(dr), Math.cos(dr));
    tr.grupo.rotation.set(0, yaw + dr * k, 0);
    tr.deformar(muelle.formaSuave(tm, 0.25, 0.4 * (1 - k)));
  };

  return {
    actualizar: (cuadro: number) => {
      const t = cuadro / FPS;
      const tm = tiempoMundo(t, CONGELADO);
      estudio.u.uCongelado.value = nivelCongelado(t, CONGELADO);
      const enGis = t >= CRUCE && t < REGRESO;
      muelle.grupo.visible = !enGis;
      gisW.raiz.visible = enGis;
      fondo.copy(enGis ? PIZARRA : CIELO);
      if (t >= R.sol0 && t < R.sol1) fondo.lerp(new THREE.Color('#FFD7A0'), Math.sin(rampa(t, R.sol0, R.sol1) * Math.PI) * 0.35);
      if (t >= REGRESO) muelle.grupo.position.set(...D);
      else muelle.grupo.position.set(0, 0, 0);

      // Tilo
      const e = evaluarTilo(TILO, t);
      if (t >= R.seco) {
        const k = 0.16 * facil(rampa(t, R.intenta, R.crack - 0.05)) * (1 - rampa(t, R.crack - 0.05, R.crack + 0.1)) - 0.07 * rampa(t, R.crack, R.crack + 0.15);
        const temblor = rampa(t, R.intenta, R.intenta + 0.1) * (1 - rampa(t, R.crack, R.crack + 0.05));
        e.remolino = mezclaForma(fCaido, fEnt, k, t, temblor);
      }
      tilo.aplicar(e);
      const tr = traslado(t);
      porta.position.set(e.x + tr.pos[0], tr.pos[1], e.z + tr.pos[2]);
      porta.rotation.set(tr.rot[0], tr.rot[1], tr.rot[2]);
      centro.position.set(-e.x, 0, -e.z);
      porta.updateMatrixWorld(true);
      if (sombra) sombra.visible = tr.sombra;
      matCostra.uniforms.uCostra.value = facil(rampa(t, R.seco, R.seco + 0.6));
      matCostra.uniforms.uBrillo.value = 0.6 + 0.4 * Math.sin(t * 13);

      // muelle
      muelle.colgar(muelle.trapoRio, TRAPO.zRio, muelle.formaSuave(tm, 0.35 + Math.sin(rampa(t, T.n2 + 0.6, T.n2 + 2.2) * Math.PI) * 0.9), 2);
      muelle.pinzas[0].visible = t < 0.55 || (t > T.n4 - 0.1 && t < T.n15 + 0.35);
      muelle.pinzas[1].visible = muelle.pinzas[0].visible;
      muelle.pinzas[0].position.set(CUERDA.x - 0.012, CUERDA.y - 0.03, TRAPO.zMar + TRAPO.ancho * 0.38);
      muelle.pinzas[1].position.set(CUERDA.x - 0.012, CUERDA.y - 0.04, TRAPO.zMar - TRAPO.ancho * 0.38);
      if (!enGis) trapoMar(t, tm);
      const kg = (tm * 0.9) % 1;
      gotaTrapo.position.set(CUERDA.x - 0.01, CUERDA.y - 0.04 - TRAPO.alto - kg * kg * 1.2, TRAPO.zRio + 0.05);
      gotaTrapo.visible = t < T.n15;
      muelle.olas.forEach(({ me, x, z, f }) => {
        me.position.set(x + Math.sin(tm * 0.6 + f) * 0.15, AGUA_Y + 0.02, z);
        me.scale.setScalar(0.75 + 0.3 * Math.sin(tm * 1.4 + f));
      });
      muelle.manivela.rotation.z = -rampa(t, T.n4 + 1.6, T.jala - 0.5) * Math.PI * 5;
      // time-lapse del remate: el sol cruza el cielo y la luz da la vuelta
      const us = facil(rampa(t, R.sol0, R.sol1), 'suave');
      muelle.sol.position.set(t < R.sol0 ? 40 : mezcla(55, -95, us), 22 + Math.sin(us * Math.PI) * 8, -90);
      estudio.u.uLuz.value.copy(LUZ0).applyAxisAngle(new THREE.Vector3(0, 1, 0), us * Math.PI * 2);

      // cubetita: cuelga en el río; Tilo la sube de rodillas
      const sube = facil(rampa(t, T.n15 + 1.3, T.n15 + 1.8));
      const abajo: V3 = [-1.55, AGUA_Y - 0.06, CUBETA.z];
      const arriba: V3 = [CUBETA.x, 0, CUBETA.z];
      muelle.cubeta.position.set(mezcla(abajo[0], arriba[0], sube), mezcla(abajo[1], arriba[1], sube) + Math.sin(sube * Math.PI) * 0.5, CUBETA.z);
      muelle.cubeta.rotation.z = Math.sin(tm * 1.3) * 0.08 * (1 - sube);
      muelle.sombraCubeta.visible = sube > 0.95;
      muelle.sombraCubeta.position.set(CUBETA.x, 0.005, CUBETA.z);
      const amarre = new THREE.Vector3(-1.14, 0.64, CUBETA.z);
      const asa = muelle.cubeta.position.clone().add(new THREE.Vector3(0, 0.27, 0));
      const dir = asa.clone().sub(amarre);
      muelle.cuerdaCubeta.position.copy(amarre.clone().add(asa).multiplyScalar(0.5));
      muelle.cuerdaCubeta.scale.set(1, dir.length(), 1);
      muelle.cuerdaCubeta.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());

      // el pez salta del mar, pasa sobre Tilo y se mete al río
      const up = rampa(t, R.pez, R.pez + 0.8);
      muelle.pez.visible = t > R.pez && up < 1;
      const pezEn = (u: number) => new THREE.Vector3(mezcla(2.4, -2.4, u), AGUA_Y + Math.sin(u * Math.PI) * 2.3, mezcla(0.2, 0.9, u));
      muelle.pez.position.copy(pezEn(up));
      muelle.pez.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), pezEn(Math.min(1, up + 0.02)).sub(pezEn(up)).normalize());
      // gotas: caen del pez a la cabeza de Tilo y salpican
      tilo.craneo.getWorldPosition(v);
      gotas.forEach((gt, i) => {
        const t0 = R.pez + 0.25 + i * 0.012;
        const k = rampa(t, t0, R.moja);
        if (t < t0 || t > R.moja + 0.35) {
          gt.visible = false;
          return;
        }
        gt.visible = true;
        muelle.grupo.localToWorld(v2.copy(pezEn(clamp((t0 - R.pez) / 0.8))));
        if (t < R.moja) {
          gt.position.lerpVectors(v2, v, k).add(new THREE.Vector3((az[i] - 0.5) * 0.15, 0.18 + Math.sin(k * Math.PI) * 0.3, (az[i + 10] - 0.5) * 0.15));
        } else {
          const s = (t - R.moja) / 0.35;
          const a = (i / 10) * Math.PI * 2;
          gt.position.set(v.x + Math.cos(a) * 0.35 * s, v.y + 0.2 + 0.25 * s - 1.6 * s * s, v.z + Math.sin(a) * 0.35 * s);
        }
      });
      // cristalitos: del trapo al crujir (a los tenis) y del remolino al tronar (a la nariz)
      const caen = (c: THREE.Mesh, i: number, t0: number, de: THREE.Vector3, a: THREE.Vector3, dur: number) => {
        const k = rampa(t, t0, t0 + dur);
        c.visible = t >= t0 && t < t0 + dur + 0.6;
        c.position.set(mezcla(de.x, a.x, k), mezcla(de.y, a.y, k * k), mezcla(de.z, a.z, k));
        c.rotation.set(t * 7 + i, t * 5, 0);
      };
      const yaw = tilo.grupo.rotation.y;
      const frente = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
      const der = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      cristales.forEach((c, i) => {
        if (i < 18 && !enGis && t < T.n4) {
          const t0 = (i < 10 ? T.crunch1 : T.crunch2) + az[i] * 0.25;
          const de = tilo.grupo.position.clone().add(frente.clone().multiplyScalar(0.2)).add(der.clone().multiplyScalar((az[i + 20] - 0.5) * 0.35));
          de.y = 0.28 + az[i + 40] * 0.1;
          const a = de.clone().add(frente.clone().multiplyScalar(-0.05 + az[i + 60] * 0.1));
          a.y = 0.012;
          caen(c, i, t0, muelle.grupo.localToWorld(de.clone()), muelle.grupo.localToWorld(a.clone()), 0.45);
          return;
        }
        if (i >= 18 && rem && t >= R.crack - 0.05) {
          const j = i - 18;
          const t0 = R.crack + (j / 16) * (R.fin - R.crack - 0.3);
          const p = fCaido.puntos[Math.floor(N_REMOLINO * (0.35 + az[j + 80] * 0.6))];
          rem.localToWorld(v2.set(p[0], p[1], p[2]));
          tilo.craneo.localToWorld(v.set(0, -0.02, 0.26));
          const k = rampa(t, t0, t0 + 0.3);
          c.visible = t >= t0 && t < t0 + 1.2;
          if (k < 1) c.position.lerpVectors(v2, v, k * k);
          else {
            const s = t - t0 - 0.3;
            c.position.set(v.x + (az[j + 100] - 0.5) * s * 0.6, v.y + 0.12 * s - 2.5 * s * s, v.z + 0.25 * s);
          }
          c.rotation.set(t * 6 + j, t * 4, 0);
          return;
        }
        c.visible = false;
      });

      gisW.actualizar(t);
      aplicarToma(cam, tomaEn(CAMARA, t), ancho / alto);
    },
    desechar: () => {
      scene.clear();
    },
  };
};
