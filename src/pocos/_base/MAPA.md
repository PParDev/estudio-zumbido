# Mapa de la base de pocos

Para animar un video nuevo se lee el **guion**, este archivo y [`CATALOGO.md`](CATALOGO.md). No hace falta leer el
código de la base ni de otros videos. Ejemplo mínimo completo de un video: [`vitrina.tsx`](vitrina.tsx) (interior, agua y
exterior).

La base es el **motor** (cámara, manos, luz, acabado, textos). El lugar, los objetos de la historia, la secuencia de
cámara y las claves de las manos son de cada video.

## Archivos de un video

```
src/pocos/<video>/
  tiempos.ts          crearTiempos({...}) + estado del lugar por segundo (puertas, volantes, quién se mueve)
  camara.ts           crearCamara({ pistas, cabeza })
  manos.ts            crearManos({ izq, der, camara })
  escena.ts           crearMateriales, construirLugar (geometría, actualizar, desechar), lista de lámparas
  Pocos<Video>.tsx    crearVideo({...}); se registra en src/Root.tsx (1080 × 1920, 30 fps)
scripts/pocos/sonido-<video>.cjs    usa base-sonido.cjs
```

## Ejes y unidades

Metros, grados, segundos. `t` es siempre el **segundo de la historia** (durante el adelanto no es el del video; `tv` sí
lo es). y arriba. **yaw 0 mira a −z; 90 a −x; −90 a +x; 180 a +z**; pitch positivo mira arriba. Colores en hex sRGB o
terna lineal. `V3 = [x, y, z]`. El ojo de pie está a y ≈ 1.62–1.7; FOV vertical 100°.

## Qué exporta cada archivo

| Archivo | Lo que se usa |
|---|---|
| `tiempos.ts` | `crearTiempos({ duracion, adelanto: { hasta, historia }, apagados, relojes, pilas, sellos, finTexto? })`; `suave(a, b, t)` (0→1 con curva), `mezcla`, `FPS` |
| `camara.ts` | `crearCamara({ pistas, fov?, cabeza?, brusco?, ventanaCuerpo? })`; `vaivenAgua(t, k)`, `ventana(a, b, t)` (0→1→0) |
| `manos.ts` | `crearManos({ izq, der, camara, hombro? })`, `agarrar(punto, d, n)`, `FUERA_I`, `FUERA_D`, `aMundo`, `girar` |
| `brazos.ts` | `construirBrazos({ guante, hule, manga }, manos)` → `grupo`, `actualizar(t)`, `izq.g`/`der.g` (para colgar algo de la mano); `puntoDeAgarre(mano)`, `puno(mano)` (puntos en el mundo) |
| `tronco.ts` | `construirTronco({ traje, manga, arnes, metal, bota })` → `grupo`, `dePie`, `sentado` (se apaga una) |
| `materiales.ts` | `crearMateriales({ nLuces, ambiente, patrones?, tipos? })` → `base(c, hex, patron?)`, `emisor(c, hex, fuerza)`, `halo(c, hex, fuerza, ext)`, `material(tipo, c, uniformes, extra)`, `crearComunes` |
| `patrones.ts` | superficies por nombre (ver catálogo) |
| `ambientes/` | `ambienteInterior({ rebote, densidad })`, `ambienteAgua({ foco })` + `ponerAgua(c, cam, enAgua, lampara)`, `ambienteExterior({ sol, ... })`; agua y exterior también sirven secos/adentro (`uAgua`, `uExt` = 0) |
| `luz.ts` | tipo `Lampara`: `{ p, color, I }` o `{ p, rgb }`. Si hay más que `nLuces`, entran las más cercanas |
| `util.ts` | `caja`, `barra`, `tubo`, `torno`, `elipsoide`, `arrugas`, `losaConHueco`, `rectangulo`, `circulo`, `orientar`, `mulberry` (azar fijo), `almacen()` (`m()` guarda materiales, `soltar(grupo)`) |
| `Video.tsx` | `crearVideo(ConfigVideo)`, `ANCHO`, `ALTO`, tipo `Lugar = { grupo, actualizar(t, cam), desechar }` |
| `lente.ts`, `casco.ts`, `PasoCasco.tsx`, `Textos.tsx` | acabado, sellos, OSD y subtítulos: los usa `crearVideo`, no se tocan |

## Formatos

```ts
// tiempos: la cámara se congela 2 cuadros en `congela`, negro hasta `enciende`, exposición de `desde` a 1 en `asienta`
apagados: [{ congela: 2.5, enciende: 3.2, asienta: 3.8, desde: 2.4 }]      // > 1 sobreexpuesta, < 1 subexpuesta
relojes: [3130, 0], pilas: [3, 4]                                          // uno por tramo (uno más que apagados)
sellos: [{ numero: '120', unidad: 'm', etiqueta: 'BAJO EL MAR', entra: 0.63, palabra: /^(ciento|120)/i }]
// `palabra` busca en palabras.json (sin acentos) y el sello entra cuando se dice; `entra` es la hora del guion

// cámara: una pista por lugar; el corte entre pistas debe quedar tapado (negro, burbujas, oscuridad)
pistas: [{ desde: 0, p: [{ t: 0, p: [0, 1.62, 0] }, { t: 4, p: [0, 1.62, -2], lin: true }], o: [{ t: 0, yaw: 0, pitch: -5 }] }]
cabeza: (t) => ({ amp: 1, pasos: 0, vaiven: vaivenAgua(t), temblor: 0.3, escalera: { k: 1, hz: 1.4 }, dPitch: 0 })   // todo opcional

// manos: p muñeca, d hacia dónde apuntan los dedos, n hacia dónde mira la palma, g cierre 0–1
{ t: 8, p: [0.2, -0.3, -0.4], d: [0, 0.3, -1], n: [0, -1, 0], g: 0.2 }     // espacio del cuerpo (sigue a la cámara)
{ t: 9, m: true, p: agarrar([1, 1.2, -3], d, n), d, n, g: 0.95 }           // m: en el mundo; p, d, n pueden ser (t) => V3

// patrón propio del video (GLSL): cambia `a` (color) y `n`; tiene vW (mundo), vUv, vColor, vnoise(vec2)
patrones: { teja: `a *= 0.8 + 0.2 * vnoise(vW.xz * 4.0);` }
```

`palabras.json` y `mezcla.wav` se buscan en `public/<audio>/`. Para aire libre, `lejos: 6000`; el domo del cielo (tipo
`CIELO`) y el mar (`FONDO`) son esferas `BackSide`, `depthWrite: false`, `renderOrder −10`, que siguen a la cámara.

## Agarrar un objeto

1. Saca el punto donde se toma (mundo) y usa `agarrar(punto, d, n)`: la barra queda dentro del puño. `d` y `n` casi
   perpendiculares; `g` 0.85–0.95 para barra, 0.5 para algo grueso.
2. Dos claves iguales (`llega` y `suelta`) con `m: true`; si el objeto se mueve, `p: (t) => agarrar(punto(t), d, n)`.
3. Antes y después, una clave a 8–15 cm del objeto con la mano abierta: la mano llega por delante, no lo atraviesa.
4. Al soltar, volver a `FUERA_I` / `FUERA_D` (los lados del cuerpo, fuera de cuadro).
5. El brazo mide 0.63 m del hombro a la muñeca: si el punto está más lejos, acerca la cámara.
6. Lo que cuelga de la mano se agrega a `der.g` / `izq.g`.

## Errores que ya pasaron

- **Mano flotante**: la manga va del hombro a la muñeca; si se ve el hueco, la mano está a más de 0.63 m o fuera de lado.
- **Solo se revisó la pose**: hay que ver también el camino entre dos poses (una hoja con 3–4 cuadros cada 0.2 s).
- **La imagen no hacía lo que dice el narrador**: si dice "a oscuras" es negro; si dice "jalas", las manos jalan; si
  dice "sube", se ve subir. Revisar frase por frase con los tiempos de la voz.
- **Silueta que no se entiende**: lo que se nombra debe leerse a tamaño de celular, con luz propia o contra algo claro.
- **Vistazos que arrastran las manos**: el cuerpo sigue la mirada promediada; para giros largos, deja 0.8 s.
- **Cambio de lugar con salto**: pista nueva sin nada que lo tape.
- **Rojo bajo el agua**: se vuelve café; aclarar el color del objeto cercano o iluminarlo de cerca.
- **Resplandor sobre todo**: en lugares blancos usa `criterio: 'rojo'` (como el aerogenerador); en oscuros, `'brillante'`.
- **Objetos que desaparecen**: malla que cambia de forma o de instancias → `frustumCulled = false`.

## Orden y revisión

1. Voz primero (`scripts/pocos/sonido-<video>.cjs`): la imagen se anima con los tiempos reales de `palabras.json`.
2. Fijos en **una o dos hojas**, sin renderizar todo:

```
npm run pocos:fijos -- PocosMiVideo 0.3 5.7 12.6 23.9          hoja en canales/pocos/out/
npm run pocos:fijos -- --video canales/pocos/out/x/x.mp4 --cada 8 --cols 6 --ancho 300
```

3. Sonido: `base-sonido.cjs` trae voz, ambientes, efectos, música, subtítulos y master; el uso está en su encabezado y
   los efectos en el catálogo.
4. `npm run lint`.

## Comprobado

El 2026-12-03 se armó una copia temporal de `saturacion` sobre esta base: 27 cuadros iguales al original (a lo más 1
nivel de 255), y las mezclas de `saturacion` y `aerogenerador` salieron idénticas byte por byte con `base-sonido.cjs`.
El ambiente `exterior`, los patrones de aerogenerador y los objetos de aerogenerador solo se vieron en la vitrina.
`saturacion` y `aerogenerador` siguen con su propio código: no usan la base y no se cambian.
