# Mapa de la base de dudas

Para animar un video nuevo se lee el **guion**, este archivo y [`CATALOGO.md`](CATALOGO.md). No hace falta leer el
código de la base ni de otros videos. Ejemplo mínimo completo: [`vitrina.tsx`](vitrina.tsx) (Tilo, cámara, congelado,
gis con sello, pregunta y subtítulos; todas las piezas del catálogo).

La base es **técnica**: motor, Tilo, textos, pizarrón y piezas sueltas. La situación, el lugar, la puesta en escena,
la cámara, la actuación de Tilo, la música y el remate son **de cada video** y nunca se copian de otro (regla del
canal: `canales/dudas/CLAUDE.md`, "Que no parezca plantilla").

## Archivos de un video

```
src/dudas/<video>/
  Dudas<Video>.tsx    crearVideo({ audio, fondo, montar, textos }); se registra en src/Root.tsx (1080 × 1920, 30 fps)
  video/tiempos.ts    DURACION, CUADROS, T (momentos de la voz sacados de palabras.json), CONGELADO, PREGUNTA, remate
  video/<lugar>.ts    el lugar y sus objetos propios (geometría con formas.ts y materiales toon)
  video/actuacion.ts  TILO (camino, poses, remolino) y CAMARA (claves)
  video/pizarron.ts   crearPizarron(scene) de la base + las formas de gis de este video
  video/escena.ts     montar<Video>(ctx) → { actualizar(cuadro), desechar }: todo función pura del cuadro
scripts/dudas/sonido-<video>.cjs    usa base-sonido.cjs (entrada sonido:<video> en package.json)
```

Se importa de `../_base/…` (o `../../_base/…` desde `video/`). **No se copia** `motor/` ni `tilo/` al video. Si algo de
la base no sirve, no se cambia: se agrega una pieza nueva con otro nombre (ver "Reglas de la base").

## Ejes y unidades

Metros y segundos del video. y arriba. **Tilo mira a +z con yaw 0; yaw 90 mira a +x** (grados en `camino`). Tilo mide
~1 m con pelo; la mano está a ~0.55 m del piso con el brazo abajo. `V3 = [x, y, z]`. Colores en hex sRGB. Lente de la
cámara en mm de cine (`mm`, 40 por omisión; 28–35 abierto, 50–70 cerrado).

## Qué exporta cada archivo

| Archivo | Lo que se usa |
|---|---|
| `Video.tsx` | `crearVideo({ audio: 'audio/dudas/<video>', fondo, montar, textos })` → componente; `ANCHO`, `ALTO`, `FPS` |
| `Textos.tsx` | lo usa `crearVideo`. `textos: { pregunta: { renglones: [{ texto, tam, color? }], entra, sale, giro? }, alturas: [[s, 0–1], …], alturaInicial?, letras? (27) }`; el último renglón de la pregunta va amarillo |
| `motor/Lienzo.tsx` | tipos `Contexto` (`{ scene, cam, ancho, alto, gl }`) y `Montaje` |
| `motor/toon.ts` | `crearEstudio(ancho, alto)` (uniformes: `uCongelado`, `uPapel` color del congelado, `uNoche`, `uLuz`); `toon(estudio, hex, { mundo, brillo, plano, cuadro, color2, umbrales, lados, noche, luna })`; `materialContorno(estudio, px, mundo)`; `ponerContorno(grupo, mat)`; `sombraContacto(estudio, op)` |
| `motor/formas.ts` | `malla`, `elipsoide`, `esfera`, `capsula`, `capsulaColgada`, `cajaRedonda`, `cajaEntre`, `cilindro`, `torno(perfil)`, `TuboVariable` |
| `motor/curvas.ts` | `clamp`, `mezcla`, `mezclaV3`, `rampa(t, a, b)` (0→1), `facil(u, curva)` (`suave`, `lineal`, `entra`, `sale`, `rapida`, `rebote`, `paso`), `resorte`, `pista`, `pistaNum`, `pistaV3`, `azar(n, semilla)`, `inercia` |
| `motor/camara.ts` | `tomaEn(claves, t)`, `aplicarToma(cam, toma, aspecto)`, `seguir(objetivo, t, ventana)` (la cámara sigue a Tilo sin temblar) |
| `motor/congelado.ts` | `tiempoMundo(t, tramos)` (reloj del mundo, se detiene), `nivelCongelado(t, tramos)` (0 color → 1 papel) |
| `motor/gis.ts` | `Trazo`; formas: `textoGis(texto, centro, alto, derecha, arriba, semilla)`, `flecha`, `flechaCurva`, `bezier`, `punta`, `lineaMedida(a, b, hacia, tope)`, `arcoGiro` |
| `tilo/` | `crearTilo(estudio)` → `{ grupo, craneo, aplicar(estado) }`; `evaluarTilo(TILO, t)`; `POSES` (`neutral`, `contento`, `duda`, `senalar`, `sorpresa`, `frustracion`, `celebrar`, `entendio`, `anticipa`); tipo `Parcial` (campos de la pose). **No se toca.** |
| `anclas.ts` | `anclas(tilo)` → `{ manos, tobillos, sombra, manoEn(i) }` (0 izquierda, 1 derecha) |
| `pizarron.ts` | `crearPizarron(scene, { ancho?, color? })` → `{ raiz, pieza, sello, actualizar(t) }`; `aristas(c, l)`, `chispa`, `circulo`; `BLANCO`, `AMARILLO`, `X`, `Y`, `Z` |
| `piezas/` | objetos y formas de gis de otros videos (ver catálogo) |

## Formatos

```ts
// Tilo: camino en el piso, poses que se mezclan y el remolino ('normal' | 'duda' | 'entendio' | 'triunfo' | 'erizado' | 'caido')
const TILO: Actuacion = {
  camino: [{ t: 0, x: 0, z: 0, yaw: 0 }, { t: 3, x: 0.5, z: -0.4, yaw: 160, curva: 'suave' }],   // camina solo (pasos por velocidad)
  poses: [{ t: 0, pose: POSES.duda }, { t: 2.2, pose: { ...POSES.senalar, bocaAbre: 0.3 } }],
  remolino: [{ t: 0, estado: 'normal' }, { t: 1.2, estado: 'duda' }],   // "?" al entrar la duda, "!" al entender
  parpadeos: [4.1], semilla: 3,
};
// cámara: claves de posición, punto que mira y lente; la curva va en la clave de llegada
const CAMARA: ClaveCam[] = [{ t: 0, pos: [0, 1.4, 4], mira: [0, 0.9, 0], mm: 35 }, { t: 7, pos: [1, 2, 6], mira: [0, 1.5, -2], curva: 'suave' }];
// congelado: el mundo se detiene en `desde` y vuelve en `hasta`; Tilo sigue
const CONGELADO = [{ desde: T.congelemos, hasta: T.descongela, entra: 0.3, sale: 0.25 }];
// gis: dibuja de a1 a a2 y se borra de b1 a b2 (segundos del video)
pizarron.pieza(flecha([0, 1, 0], [1, 1, 0]), [a1, a2], [b1, b2], { ancho: 0.02, color: AMARILLO, padre });
pizarron.sello('500 toneladas', [x, y, z], 0.42, [T.toneladas, T.toneladas + 0.9], [T.n6 - 0.3, T.n6]);
```

Por cuadro, en `actualizar(cuadro)`: `t = cuadro / FPS`; `estudio.u.uCongelado.value = nivelCongelado(t, CONGELADO)`;
lo del mundo se mueve con `tiempoMundo(t, CONGELADO)`; `tilo.aplicar(evaluarTilo(TILO, t))`;
`pizarron.actualizar(t)`; `aplicarToma(cam, tomaEn(CAMARA, t), ancho / alto)`.
Todo es función del cuadro: nada de estado entre cuadros (Remotion pinta los cuadros en cualquier orden).

## Tiempos de la voz

`palabras.json` manda: la animación se ajusta a la voz. En `video/tiempos.ts` se escribe `T` con el inicio de las
palabras que disparan algo (el sello entra cuando se dice el número), copiado de `palabras.json`. Si la voz cambia, se
corrigen esos números y nada más.

## Errores que ya pasaron

- **Sello cortado en el borde** (nube, `30 m por hora`): centra los sellos y deja ~8 % de margen a cada lado del cuadro.
- **Tilo tapa el gis** (nube, elefantes): lo que se explica va arriba o al lado de Tilo, no detrás.
- **Subtítulos sobre lo importante** (nube, báscula): `alturas` por tramo, siempre debajo de la cara de Tilo y fuera
  de lo que se está explicando; la zona de abajo del cuadro la tapa la interfaz de Shorts.
- **Letras chicas de gis**: a tamaño de celular, nada de gis con letras de menos de ~0.08 m a 4–5 m de cámara.
- **Tilo casi quieto mientras espera**: siempre una pose que cambie (impaciente, cuenta con los dedos) cada 1–2 s.
- **La imagen no hace lo que dice el narrador**: revisar frase por frase con los tiempos de la voz.

## Orden y revisión

1. Voz primero (`scripts/dudas/sonido-<video>.cjs` sobre `base-sonido.cjs`): la imagen se anima con `palabras.json`.
2. Fijos en hojas, sin renderizar todo (máximo 4 hojas en modo prueba):

```
npm run fijos -- DudasMiVideo 0.3 5.7 12.6 23.9          hoja en canales/dudas/out/
npm run fijos -- DudasVitrina 0.6 3.3 5.6 --entrada src/dudas/_base/vitrina.tsx
```

3. `npm run lint`.

## Reglas de la base

- Lo que usa un video terminado no se cambia. Una pieza mejor entra **con otro nombre**; `motor/` y `tilo/` solo
  crecen con cosas nuevas que no cambian lo que ya hacen (como `uNoche`, que vale 0 si nadie lo usa).
- Al terminar un video, lo que se repitió entra a `piezas/` y al catálogo (con "Salió de"). Nada de lugares
  completos, secuencias de cámara ni guiones.
- `pan-tostado`, `luz-apagada` y `nube` tienen su propia copia del motor y de Tilo y no se cambian.

## Comprobado

El 2026-12-04 se armó una copia temporal de `nube` sobre esta base (motor, Tilo, textos, `crearVideo`, pizarrón con
`sello`, `anclas`, `crearNube`, `crearBascula`, `crearLluvia`, elefante de gis): 23 cuadros idénticos byte por byte al
original a 400 px y 4 idénticos a 1080 × 1920. Las mezclas de `nube` y `luz-apagada` hechas con `base-sonido.cjs`
salieron idénticas byte por byte, con `palabras.json` igual. `crearPan`, `crearFrasco` y `crearPantalla` solo se vieron
en la vitrina. Los tres videos siguen con su propio código y no se cambiaron.
