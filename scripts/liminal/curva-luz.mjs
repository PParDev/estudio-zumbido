// Exporta la curva de luz de "Turno siguiente" para sonido (y para cinta) desde el MISMO código que usa la escena:
//   src/liminal/turno-siguiente/escena/luz.ts  (lámparas, parpadeos, apagón, exposición: crearLuz)
//   src/liminal/turno-siguiente/camara.ts      (ruta de la cámara, respiración: crearCamara)
// y, para el piloto, las instancias de src/liminal/turno-siguiente-90/ (tiempos, camara, luz).
//
// Uso:  node scripts/liminal/curva-luz.mjs [55|90] [--salida <ruta.json>]
//   55 (por omisión) → public/audio/liminal/turno-siguiente/curva-luz.json     (1650 cuadros)
//   90               → public/audio/liminal/turno-siguiente-90/curva-luz.json  (2685 cuadros)
// Requiere Node con TypeScript nativo (type stripping, Node ≥ 22.18 / 23.6; aquí corre en Node 26).
import { registerHooks } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Los módulos de src/ importan sin extensión (estilo bundler); en Node se resuelven a .ts y se cargan como ESM.
registerHooks({
  resolve(spec, ctx, next) {
    if ((spec.startsWith('./') || spec.startsWith('../')) && !/\.[cm]?[jt]s$/.test(spec)) {
      try {
        return next(spec + '.ts', ctx);
      } catch {
        /* sigue abajo */
      }
    }
    return next(spec, ctx);
  },
  load(url, ctx, next) {
    if (url.endsWith('.ts')) return { ...next(url, { ...ctx, format: 'module-typescript' }), format: 'module-typescript' };
    return next(url, ctx);
  },
});

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const src = (p) => new URL('file:///' + resolve(raiz, p).replace(/\\/g, '/')).href;

const args = process.argv.slice(2);
const iSalida = args.indexOf('--salida');
const salidaArg = iSalida >= 0 ? args[iSalida + 1] : null;
const version = args.find((a, k) => !a.startsWith('--') && (iSalida < 0 || k !== iSalida + 1)) ?? '55';

// Lo que cambia entre versiones: de dónde salen los datos y los textos de las descripciones.
const VERSIONES = {
  55: {
    cinta: 'turno-siguiente',
    generado: 'scripts/liminal/curva-luz.mjs desde src/liminal/turno-siguiente/escena/luz.ts',
    tiempo: 'segundos de guion (warp apagado, D4): cuadro n = n/30 s',
    destino: 'public/audio/liminal/turno-siguiente/curva-luz.json',
    cargar: async () => {
      const T = await import(src('src/liminal/turno-siguiente/tiempos.ts'));
      const C = await import(src('src/liminal/turno-siguiente/camara.ts'));
      const L = await import(src('src/liminal/turno-siguiente/escena/luz.ts'));
      return { T, cam: C.CAMARA_55, luz: L.LUZ_55, LAMP_Y: L.LAMP_Y };
    },
    parpadeos:
      'Cada apagón de 0.1 s de una lámpara lejana (2 % de las lámparas, todas a >10 m de la ruta). Cuadro 1 al 25 %, cuadros 2–3 al 3 %, y regresa al 100 % (re-encendido). distancia = a la cámara (m); enCuadro = la lámpara está dentro del cuadro en ese momento. Ninguno entre 49.2 y 51.0 ni desde 54.4.',
    apagon: 'D2: todas las lámparas a 0 de golpe y de regreso a la vez. En la curva vale 0 exacto.',
    respiracion:
      'Respiración del operador (mismo módulo que mueve la cámara, camara.ts): −1 = fin de exhalación (una termina en 12.1), +1 = fin de inhalación. Frecuencia 0.27 + 0.35·máx(0, miedo − 0.2) Hz. Referencia: la aguantada (25.8–27.2) y la exhalación (27.2–28.4) las decide sonido; esta señal no se detiene.',
  },
  90: {
    cinta: 'turno-siguiente-90',
    generado: 'scripts/liminal/curva-luz.mjs 90 desde src/liminal/turno-siguiente-90/luz.ts (crearLuz de src/liminal/turno-siguiente/escena/luz.ts)',
    tiempo: 'segundos de guion-90 (sin warp): cuadro n = n/30 s',
    destino: 'public/audio/liminal/turno-siguiente-90/curva-luz.json',
    cargar: async () => {
      const T = await import(src('src/liminal/turno-siguiente-90/tiempos.ts'));
      const C = await import(src('src/liminal/turno-siguiente-90/camara.ts'));
      const L = await import(src('src/liminal/turno-siguiente-90/luz.ts'));
      const B = await import(src('src/liminal/turno-siguiente/escena/luz.ts'));
      return { T, cam: C.CAMARA_90, luz: L.LUZ_90, LAMP_Y: B.LAMP_Y, fijas: L.LAMPARAS_FIJAS };
    },
    parpadeos:
      'Cada apagón de 0.1 s de una lámpara lejana (2 % de las lámparas, todas a >10 m de la ruta). Cuadro 1 al 25 %, cuadros 2–3 al 3 %, y regresa al 100 % (re-encendido). distancia = a la cámara (m); enCuadro = la lámpara está dentro del cuadro en ese momento. Ninguno en 41.0–42.5 (zona B), 52.6–63.2 (encuadre de P11 y desgarro), 78.9–81.1 (apagón) ni desde 85.0 (congelado). Las 4 lámparas de la ventanilla 3 (1.2, −8.4), (1.2, −10.8), (3.6, −8.4) y (3.6, −10.8) nunca se apagan.',
    apagon: 'Todas las lámparas a 0 de golpe en 79.0 (cuadro 2370) y de regreso a la vez en 81.0 (cuadro 2430). En la curva vale 0 exacto.',
    respiracion:
      'Respiración del operador (mismo módulo que mueve la cámara, crearCamara con hoja-de-camara-90.md): −1 = fin de exhalación, +1 = fin de inhalación. Frecuencia 0.27 + 0.35·máx(0, miedo − 0.2) Hz. Una exhalación termina en 20.9. Sigue al guion: 35.02–35.2 inhalación de sobresalto (sube a +1), 35.2–36.6 aguantada (+1 fijo), 36.6–37.8 exhalación larga (baja a −1) y de ahí el ciclo arranca desde una inhalación; en 57.6 (tras el desgarro) la fase vuelve a empezar desde una inhalación. Rápida después del desgarro porque sube el miedo. `amplitud` = cuánto se mueve (1 normal, 0.4 en la respiración muy baja de 51.8–57.0, con rampas de 0.3 s).',
  },
};

const V = VERSIONES[version];
if (!V) {
  console.error(`Versión desconocida: ${version} (usa 55 o 90)`);
  process.exit(1);
}
const { T, cam, luz, LAMP_Y } = await V.cargar();

const r4 = (x) => Math.round(x * 10000) / 10000;
const { curva, ganancia } = luz.tablasLuz();

const parpadeos = [];
for (const l of luz.LAMPARAS) {
  for (const [t, duracion] of l.parpadeos) {
    const p = cam.poseBase(t).pos;
    const distancia = Math.hypot(l.x - p[0], LAMP_Y - p[1], l.z - p[2]);
    parpadeos.push({
      t: r4(t),
      duracion,
      cuadro: Math.round(t * T.FPS),
      lampara: { i: l.i, j: l.j },
      pos: [r4(l.x), LAMP_Y, r4(l.z)],
      distancia: Math.round(distancia * 100) / 100,
      enCuadro: luz.lamparaEnCuadro(l, t),
    });
  }
}
parpadeos.sort((a, b) => a.t - b.t);

const respiracion = [];
for (let n = 0; n < T.CUADROS; n++) respiracion.push(r4(cam.respiracion(T.tGuion(n))));

const salida = {
  cinta: V.cinta,
  generado: V.generado,
  fps: T.FPS,
  cuadros: T.CUADROS,
  tiempo: V.tiempo,
  curva: {
    descripcion:
      'Luz de las lámparas alrededor de la cámara, 0–1, ANTES de la exposición automática: media de las intensidades de las lámparas a ≤10 m en planta, pesada por 1/(d²+2). 0.95 ≈ cuarto normal; 0 = apagón. El tubo se apaga y prende al instante (sin retardo). Uno por cuadro.',
    valores: Array.from(curva, r4),
  },
  parpadeos: {
    descripcion: V.parpadeos,
    lista: parpadeos,
  },
  apagon: {
    descripcion: V.apagon,
    inicio: T.APAGON.inicio,
    fin: T.APAGON.fin,
    cuadroInicio: Math.round(T.APAGON.inicio * T.FPS),
    cuadroFin: Math.round(T.APAGON.fin * T.FPS),
  },
  congelado: { t: T.CONGELADO, cuadro: Math.round(T.CONGELADO * T.FPS), descripcion: 'pila agotada: cuadro congelado, audio a cero' },
  ganancia: {
    descripcion:
      'Ganancia de la exposición automática de la cámara (1 = normal, tope 2.0). Sigue a la curva con retardo de primer orden (τ 0.15 s, ~0.45 s al 95 %). Para cinta: el ruido de sombras sube con esto. Sonido NO la usa (el micrófono no tiene autoexposición).',
    valores: Array.from(ganancia, r4),
  },
  respiracion: {
    descripcion: V.respiracion,
    valores: respiracion,
  },
};
if (version === '90') {
  const amplitud = [];
  for (let n = 0; n < T.CUADROS; n++) amplitud.push(r4(cam.amplitudRespiracion(T.tGuion(n))));
  salida.respiracion.amplitud = amplitud;
}

const destino = salidaArg ? resolve(salidaArg) : resolve(raiz, V.destino);
mkdirSync(dirname(destino), { recursive: true });
writeFileSync(destino, JSON.stringify(salida, null, 1));

const min = Math.min(...curva);
const max = Math.max(...curva);
console.log(`${destino}`);
console.log(`curva-luz.json (${version}): ${T.CUADROS} cuadros, curva ${min.toFixed(3)}–${max.toFixed(3)}, ${parpadeos.length} parpadeos (${parpadeos.filter((p) => p.enCuadro).length} en cuadro), ganancia máx ${Math.max(...ganancia).toFixed(2)}`);
console.log('lámparas:', Object.entries(luz.LAMPARAS.reduce((a, l) => ((a[l.tipo] = (a[l.tipo] || 0) + 1), a), {})).map(([k, v]) => `${k} ${v}`).join(', '));
