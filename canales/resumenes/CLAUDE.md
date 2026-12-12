# Resúmenes narrados de videos de Alejo Igoa

Proyecto de prueba (empezado el 2026-12-04): videos verticales que **resumen y narran** videos del canal de YouTube
de Alejo Igoa, con una voz de narrador propia, clips cortos del video y algunos momentos con su audio original.
Nombre del canal: _pendiente_.

Es **aparte** del Estudio Zumbido (`C:\dev\estudio-zumbido`), cuyas reglas prohíben usar material real ajeno, y de
`C:\dev\canal-bob-esponja`, del que solo se copió la base técnica (Remotion, recorte de tomas, masterizado).

## Riesgo aceptado

El material (imagen, voces y audio de los videos) es de otra persona. Usarlo puede traer reclamos de Content ID,
videos bloqueados o silenciados, strikes, o que YouTube/Facebook nieguen la monetización por "contenido reutilizado".
Descargar de YouTube también puede ir contra sus términos. El usuario lo sabe. Por eso:

- Nada de este proyecto se mezcla con el Estudio Zumbido ni con Bob Esponja (ni assets, ni cuentas).
- Lo del canal original (videos, clips, capturas, audio, transcripciones) no se versiona (`.gitignore`).
- No dar por hecho que se va a monetizar.

## Formato (decidido por el usuario el 2026-12-04)

- Vertical 1080x1920, 30 fps, **2:30–3:00**.
- **Narrador**: cuenta la historia con palabras propias en español mexicano relajado, con 3–4 comentarios propios
  (`comentario: true`, etiqueta rosa) y una pregunta al final. El gancho plantea el misterio sin dar el final.
- **Voz de prueba**: la referencia **plancton** del usuario (`C:\dev\estudio-zumbido\herramientas\chatterbox\
  referencia\plancton_ref.wav`) con Qwen3-TTS local, a velocidad natural (`--rate 0`).
- **Audio original en momentos cortos**: el narrador se calla y se oye el video, con subtítulo. **Sin avisar**
  (2026-12-08): nada de etiqueta "AUDIO ORIGINAL", borde rojo ni subtítulo distinto.
  **Base desde el 2026-12-05**: unos 12–15 momentos por video, de 2–6 s, como reacciones entre las frases del
  narrador; el video dura alrededor de 3 min. El resto de los clips va sin audio (2–4 s).
- **Que no se corten las frases** (2026-12-08): `npm run tomas` ajusta cada momento a palabras completas según la
  transcripción, reescribe sus números en `script.ts` y el audio entra y sale con desvanecido. El subtítulo debe
  escribirse con las mismas palabras de la transcripción y terminar en frase completa; revisar los avisos `OJO`.
- **El video no se estira** (salen personas reales): se recorta de los lados.
- **Fondo difuminado (2026-12-08)**, con la vibra de los Shorts de referencia: video a todo lo ancho y, donde no
  alcanza, el mismo video difuminado con bordes fundidos. Sin tarjeta ni fondo nocturno. Título arriba; subtítulos
  encima de la parte de abajo del video. Es `src/shared/ResumenDifuminado.tsx`; `ResumenNarrado.tsx` es el formato
  anterior y solo lo usan los videos ya hechos.
- **Subtítulos quemados (2026-12-10)**: si el original los trae en casi todas las tomas (la saga de la creadora:
  payaso, payasa, muñeca), el componente del video pasa `recorteAbajo={0.17}` a `ResumenDifuminado` y esa franja queda
  fuera del marco. Por omisión vale 0 y los videos anteriores no cambian.
- Se omiten los anuncios que traiga el video original (p. ej. el del show al inicio).
- **Marcas y juegos (2026-12-09)**: el narrador puede nombrarlos (Fortnite, Lego, Nerf…) cuando son parte de la
  historia; el usuario no ve problema. Los videos anteriores, que los evitaban, se quedan así.

## Cómo se hace un video

Los videos originales están en `C:\dev\referencias\alejo-igoa\videos-1080p\` (descargados con yt-dlp, fuera de
cualquier repositorio). Cada bloque es una lista `bloque-N.txt` junto a esa carpeta; yt-dlp deja video y audio separados
(no hay ffmpeg en el PATH) y se unen con el ffmpeg de Remotion (`-c copy`).

1. Transcribir: extraer el audio a 16 kHz y correr Whisper del estudio
   (`C:\dev\estudio-zumbido\herramientas\qwen3tts\py311\python.exe sin_soxr.py transcribir.py <audio.wav> --palabras`,
   con `HF_HOME` en `herramientas\qwen3tts\hf`). Queda en `trabajo/<video>/`.
2. Hojas de fotogramas cada 4 s para recorrer el video y elegir tomas.
3. Escribir `src/videos/<video>/script.ts` (frases y momentos `original: [segundo, duración]`) y `tomas.json`.
4. `npm run tomas -- src/videos/<video>/tomas.json` (clips, capturas y momentos originales con audio).
5. `npm run voz -- <video> <Id> --rate 0` (genera la voz y escribe `src/voiceover/<Id>.ts`). `--importar` solo
   cambia de velocidad sin volver a generar.
6. Componente de pocas líneas con `src/shared/ResumenDifuminado.tsx` y registrarlo en `src/Root.tsx`.
7. `npx remotion render <Id> out/videos/<video>/video.mp4 --gl=angle --concurrency=1 --timeout=240000` y
   `npm run master -- out/videos/<video>/video.mp4` (−14 LUFS).

### Varios videos a la vez (2026-12-05)

Whisper, Qwen y el render no caben juntos en la RAM: los trabajos pesados van por la cola
`powershell -File scripts\cola.ps1` (corre uno a la vez, en orden de nombre). Cada trabajo es un archivo
`trabajo\_cola\pendiente\<orden>-<nombre>.txt` con una línea `transcribir|hojas|voz|render <carpeta> <ID o Id>`
(ver el encabezado del script). `voz` registra la composición en `src/Root.tsx` con `scripts/registrar.cjs`;
`render` deja `out/videos/<carpeta>/video.mp4` ya masterizado. Mientras corre la cola, se escriben los guiones.

## Cortos "¿Qué pasó?" (formato en prueba, 2026-12-11)

El usuario pidió un concepto más viral que **se pueda sacar de cualquier video**. Es un corto de 30–45 s con **un solo
momento** del original (cada video da 2–3 cortos: un susto, una caída, un ganador, una reacción):

1. **Gancho** (2–4 s): el instante más fuerte con su audio original, sin explicar (primera línea `original`; arranca
   en el cuadro 0).
2. **Contexto**: 2–3 frases del narrador, con 1–2 momentos originales cortos.
3. **Pausa**: la frase `PREGUNTA` (`comentario: true`, `pause` ~1.3) con **una sola captura** en `tomas.json` (imagen
   congelada justo antes del desenlace), oscurecida y con cuenta regresiva 3-2-1. Pide escribir la respuesta.
4. **Revelación**: el desenlace con clip y audio original.
5. **Cierre en bucle**: la última frase empata con el gancho (el corto termina sin cola y se repite solo).

**Van aparte de los resúmenes** (pedido del usuario el 2026-12-11): código en `src/cortos/corto-<nombre>/` y renders en
`out/cortos/corto-<nombre>/video.mp4`. Todo lo que empieza con `corto-` lo mandan ahí `voz-plancton`, `voz-laptop`,
`registrar` y `render-laptop`; el portal los muestra en su propia sección (`resumenes-cortos`).

Código: `src/shared/CortoSuspenso.tsx` (envuelve `ResumenDifuminado` con su capa `encima`) y `duracionCorto`.
**Para hacer uno**:
1. Elegir el momento en el guion del resumen (`src/videos/<video>/script.ts`) y mirar los cuadros alrededor de la
   revelación: el **cuadro congelado no debe dejar ver la respuesta** (ni en el centro, que es lo que se ve en vertical).
   Descartar momentos donde la respuesta ya se ve en las tomas del contexto (p. ej. los colores reales en la ronda de los
   lentes de `arte-arena`) o no se ve en ningún lado (la explosión de `experimento`, el huevo de `saltar`).
2. Escribir una spec y correr `node scripts/nuevo-corto.cjs <spec.json>` (ver su encabezado): crea `script.ts`, `tomas.json`
   con su **propia** `carpeta`, el componente, `publicar.md` y copia la transcripción a `trabajo/<carpeta>/`. Las specs
   del primer lote están en `trabajo/_cortos/lote1.json`.
3. `node scripts/cortar-tomas.cjs src/cortos/<carpeta>/tomas.json`, luego `voz-laptop`, `registrar` y `render-laptop`.

| Corto | De | Estado |
|---|---|---|
| `corto-payaso-puerta` | `payaso-deep-web` (cpCa261YH7M) | Primera prueba 2026-12-11 (0:40, −14.1 LUFS): el payaso en el cuarto de juegos y la puerta; pausa congelada en 1045.8 s (en 1046.3 ya se asomaba). Falta que el usuario lo vea |
| `corto-pastel-cerdo` | `arte-pastel` | Lote 1, 2026-12-11 (0:30, −14 LUFS): ¿QUÉ TIENE EL CERDO? Falta que el usuario lo vea |
| `corto-muneca-caja` | `hija-muneca` | Lote 1, 2026-12-11 (0:38, −14 LUFS): ¿QUIÉN APARECIÓ? Falta que el usuario lo vea |
| `corto-cofre` | `si-lo-encuentras` | Lote 1, 2026-12-11 (0:30, −14 LUFS): ¿QUÉ HABÍA ENTERRADO?: bajo las manos de la pausa se asoma un poco el juguete. Falta que el usuario lo vea |
| `corto-playstation` | `si-lo-encuentras` | Lote 1, 2026-12-11 (0:28, −14 LUFS): ¿QUÉ ENCONTRARON?: el gancho ya enseña la caja dorada (sin que se sepa qué es). Falta que el usuario lo vea |
| `corto-trenzador` | `cajas-misteriosas` | Lote 1, 2026-12-11 (0:28, −14 LUFS): ¿FUNCIONÓ? Falta que el usuario lo vea |
| `corto-caca` | `cajas-misteriosas` | Lote 1, 2026-12-11 (0:28, −14 LUFS): ¿QUÉ TRAE LA CAJA? Falta que el usuario lo vea |
| `corto-hospital` | `minecraft-real` | Lote 1, 2026-12-11 (0:38, −14 LUFS): ¿QUÉ LE PASÓ A LA CIUDAD? Falta que el usuario lo vea |
| `corto-montana-rusa` | `minecraft-real` | Lote 1, 2026-12-11 (0:30, −14 LUFS): ¿LLEGARÁ AL FINAL? Falta que el usuario lo vea |
| `corto-six-seven-papa` | `payaso-six-seven` | Lote 1, 2026-12-11 (0:36, −14 LUFS): ¿QUIÉN ES SU PAPÁ? Falta que el usuario lo vea |
| `corto-carcel-vuelta` | `carcel-carton` | Lote 1, 2026-12-11 (0:33, −14 LUFS): ¿A DÓNDE SALIERON? Falta que el usuario lo vea |
| `corto-fin-fuego` | `llego-fin` | Lote 1, 2026-12-11 (0:30, −14 LUFS): ¿QUÉ PASÓ CON ELLOS? Falta que el usuario lo vea |
| `corto-candado` | `escondemos-maestra` | Lote 1, 2026-12-11 (0:35, −14 LUFS): ¿CUÁL ES LA CLAVE? Falta que el usuario lo vea |
| `corto-moana` | `mezcla-bebidas` | Lote 1, 2026-12-11 (0:34, −14 LUFS): ¿LA RESCATARON? Falta que el usuario lo vea |
| `corto-pis` | `piscina-caliente` | Lote 1, 2026-12-11 (0:27, −14 LUFS): ¿QUÉ CONFESÓ? Falta que el usuario lo vea |

## Videos

**`registro.md` lleva todos los originales descargados y cuál ya tiene resumen: revisarlo antes de elegir uno y
ponerlo al día al empezar y al terminar (el usuario pidió que no se repitan, 2026-12-05).**

| Video | Original | Estado |
|---|---|---|
| `payaso-deep-web` | "Compré un payaso en la deep web" (cpCa261YH7M) | Primera prueba (2:31), voz plancton, 6 momentos originales; `video-v2.mp4` con tarjeta grande |
| `payaso-mas-audio` | el mismo | Versión con 15 momentos originales (~3:07), pedida el 2026-12-05; reutiliza la voz de `PayasoDeepWeb` |
| `payaso-six-seven` | "El payaso Six Seven" (HsXybAF3cgQ) | Hecho 2026-12-05 (3:33, 15 momentos). La canción del inicio trae la letra quemada: no usar sus tomas |
| `espiamos-payaso` | "Espiamos al payaso Six Seven" (8SkvD1p8oVU) | Hecho 2026-12-05 (3:21, 15 momentos) |
| `hija-muneca` | "La hija de la muñeca" (a2D8Hd9y0LU) | Hecho 2026-12-05 (3:05, 15 momentos). La canción de Lulú trae la letra quemada |
| `six-seven-lulu` | "El payaso Six Seven y Lulú" (GCT1O6Am0Wk) | Hecho 2026-12-05 (3:01, 15 momentos) |
| `escondemos-maestra` | "Nos escondemos de la maestra" (m6c8eeLqE5M) | Hecho 2026-12-05 (3:11, 15 momentos) |
| `vivir-miniatura` | "24 horas viviendo en miniatura" (aj6t1LdUK4Q) | Hecho 2026-12-05 (3:03, 14 momentos). Reto sin historia: se omiten el sketch de Papá Noel y el anuncio |
| `si-lo-encuentras` | "Si lo encuentras, es tuyo" (7qeQmo4x3kU) | Hecho 2026-12-05 (2:53, 14 momentos). Los precios del final vienen quemados en pantalla |
| `comidas-extranas` | "24 horas comiendo comidas extrañas" (m17botdjqpI) | Hecho 2026-12-05 (3:03, 14 momentos). Tour de comida: se omiten el anuncio del inicio, el subtítulo de 2:56 y el cuadro negro de 10:56 |
| `carcel-carton` | "24 horas en cárcel de cartón" (rXHlHUfMGUA) | Hecho 2026-12-05 (3:05, 15 momentos). Escape con pistas; termina de vuelta en sus celdas |
| `casa-rodante` | "24 horas en casa rodante" (vhdJpqTPqh4) | Hecho 2026-12-06 (3:11, 15 momentos). Precios quemados en 2:16–3:04 y subtítulos en 9:20 y 15:48: no usar esas tomas |
| `minecraft-real` | "Construí Minecraft en la vida real" (0D7c-EQfJm0) | Hecho 2026-12-06 (3:04, 15 momentos). Concurso por rondas; Whisper perdió 8:53–9:41 |
| `colegio-carton` | "24 horas en colegio de cartón" (8joi2x4nTHA) | Hecho 2026-12-06 (2:55, 15 momentos). Escape por salones; botón de like encima en 2:20–2:28 |
| `casa-agua` | "24 horas en casa sobre el agua" (7INq5OU7Oko) | Hecho 2026-12-06 (2:35, 15 momentos). Recorrido; subtítulos quemados en 2:04–3:08 y 9:44 |
| `auto-comida` | "24 horas comiendo sin bajarnos del auto" (MhS5c2K3O7M) | Hecho 2026-12-06 (3:22, 15 momentos). Ruta de 10 paradas, sin nombrar marcas; like encima en 1:00, 3:20, 12:00 |
| `un-color` | "24 horas viviendo de un color" (-Pxszx9ndU8) | Hecho 2026-12-06 (3:02, 15 momentos). Por lugares: juguetería, camioneta, maquinitas; like encima en 0:40 y 5:48 |
| `arte-pastel` | "El mejor arte de pastel gana" (_pbL6RSlLSE) | Hecho 2026-12-06 (2:50, 15 momentos). Concurso por rondas sin nombrar personajes en la voz; anuncio en 0:05–0:22, like en 3:28 |
| `productos-virales` | "100 productos virales de internet" (mufuDzWC1MI) | Hecho 2026-12-06 (2:32, 15 momentos). Prueba de productos con el hilo del árbol y el rescate; like encima en 0:08, 4:48, 5:04, 9:48 |
| `acampando` | "24 horas acampando azul vs. rosa" (NiWIVBGWkU0) | Hecho 2026-12-07 (2:48, 15 momentos). Equipos azul y rosa: tienda, alberca, retos y noche; like encima en 0:52, 3:48, 8:48 |
| `mezcla-bebidas` | "Mezclamos todas las bebidas del mundo" (2BIqw7Q-Z5c) | Hecho 2026-12-07 (2:03, 15 momentos; más corto porque el original dura 12 min). Tienda, dos botellas, rescate de la muñeca; like en 1:44 y 7:40 |
| `casa-miniatura` | "24 horas en casa miniatura" (Y8n_H_jDoSg) | Hecho 2026-12-07 (2:27, 15 momentos). Recorrido por cuartos, puestos de comida, escondite y figuras de bloques; like en 0:56 |
| `en-el-auto` | "24 horas en el auto" (WikE-xReic4) | Hecho 2026-12-07 (2:45, 15 momentos). Retos alrededor de la camioneta, de la hamburguesa a las pinzas en la cara; like en 1:32–1:42 y 2:16 |
| `abriendo-virales` | "Abriendo productos virales de internet" (ise-J04cr5M) | Hecho 2026-12-08 (2:22, 14 momentos), primero con fondo difuminado. Se omiten anuncio y sorteo |
| `arte-arena` | "El mejor arte con arena gana" (ECU-4MacLXs) | Hecho 2026-12-08 (2:02, 14 momentos), fondo difuminado. Concurso por rondas |
| `golosinas` | "24 horas en mansión de golosinas" (WFluigyNCqk) | Hecho 2026-12-08 (2:56, 13 momentos. Recorrido por habitaciones; sin marcas en la voz). Formato difuminado |
| `escolares-prohibidos` | "10 productos escolares prohibidos en el colegio" (komO5mjowOA) | Hecho 2026-12-08 (3:05, 13 momentos. Sketch en el salón; se omite el sorteo). Formato difuminado |
| `estacion-servicio` | "24 horas comiendo de estación de servicio" (CWu6nhWfOdE) | Hecho 2026-12-08 (2:54, 12 momentos. Ruta de gasolineras). Formato difuminado |
| `en-un-barco` | "24 horas en un barco" (zDlX_QrRNpg) | Hecho 2026-12-08 (2:42, 12 momentos. Varias escenas de noche, oscuras en el original). Formato difuminado |
| `bunker-lego` | "El mejor bunker de Lego gana" (c5hSBXccsDc) | Hecho 2026-12-08 (2:48, 12 momentos. Se omite el sorteo). Formato difuminado |
| `minecraft-dos` | "Construimos Minecraft en la vida real" (HyY2ffDv5OU) | Hecho 2026-12-08 (2:50, 13 momentos. Distinto de `minecraft-real`). Formato difuminado |
| `piscina-pelotas` | "Piscina de pelotas" (3tApP0Bvcv0) | Hecho 2026-12-09 (2:54, 14 momentos). Bloque 4: voz y render en la laptop; nombra marcas |
| `barco-basura` | "Barcos de basura" (zvdVsX1jHys) | Hecho 2026-12-09 (2:36, 15 momentos) |
| `isla` | "24 horas en una isla" (IVzsEkb92Io) | Hecho 2026-12-09 (3:10, 15 momentos). Noche muy oscura en el original (~2:21) |
| `experimento` | "El mejor experimento gana" (3TyD1cHfU3M) | Hecho 2026-12-09 (2:59, 15 momentos) |
| `piscina-caliente` | "24 horas en piscina caliente vs. fría" (ga9G1XkL1Tc) | Hecho 2026-12-09 (2:38, 13 momentos). "Wasted" quemado en el original ~2:21 |
| `retos-virales` | "100 retos virales de internet" (xH8LWv80RGo) | Hecho 2026-12-09 (2:01, 12 momentos; corto) |
| `juego-mesa-piscinas` | "Juego de mesa gigante con piscinas" (aHFixsH2DR8) | Hecho 2026-12-09 (2:23, 17 momentos) |
| `saltar` | "El último en dejar de saltar gana" (vwoziOp8b-E) | Hecho 2026-12-09 (1:58, 14 momentos; corto) |
| `dormirse` | "El que se duerma pierde" (7OHDbHPO26M) | Hecho 2026-12-09 (2:20, 15 momentos) |
| `cajas-navidad` | "Cajas de regalos de Navidad" (DkRJoOnc7HE) | Hecho 2026-12-09 (2:13, 13 momentos). Whisper no entendió 0:00–0:20. El 2026-12-10 se corrigió el subtítulo pegado de 0:28 (en `ResumenDifuminado` la palabra resaltada crece ×1.05 con margen de 22 px) |
| `bunker-navidad` | "El mejor bunker de Navidad gana" (puLkK8EDHIc) | Hecho 2026-12-10 (2:26, 13 momentos). Bloque 5; se omiten los pedidos de like |
| `fiestas` | "24 fiestas en 24 horas" (SUu3BZ_aLj0) | Hecho 2026-12-10 (2:29, 15 momentos). Recorrido por 11 fiestas |
| `cajas-misteriosas` | "Compré muchas cajas misteriosas en internet" (CtrDH8dirU8) | Hecho 2026-12-10 (2:19, 13 momentos). Prueba de productos |
| `llego-fin` | "Llegó el fin" (GYidX3Tvzzg) | Hecho 2026-12-10 (2:22, 18 momentos; alargado el mismo día). Final de la saga de la creadora; subtítulos quemados → recorteAbajo |
| `parque-agua-payaso` | "Visitamos el parque de agua del payaso" (vBPaNWrsJp8) | Hecho 2026-12-10 (2:08, 17 momentos; alargado el mismo día). Saga; noche oscura, recorteAbajo |
| `mansion-payaso` | "Visitamos la mansión del payaso" (40mEzl5M1FU) | Hecho 2026-12-10 (2:26, 19 momentos; alargado el mismo día). Saga; recorteAbajo |
| `parque-payasa` | "Visitamos el parque de la payasa" (TXOz5CIr7lA) | Hecho 2026-12-10 (2:11, 21 momentos; alargado el mismo día). Saga; recorteAbajo |
| `casamiento-muneca` | "El casamiento de la muñeca y el muñeco" (RJ6gKrKNQgw) | Hecho 2026-12-10 (2:12, 18 momentos; alargado el mismo día, el original dura 8 min). Saga; recorteAbajo |
| `parque-muneca` | "Visitamos el parque de la muñeca" (If4ZxIu8R8M) | Hecho 2026-12-10 (2:07, 20 momentos; alargado el mismo día). Saga; recorteAbajo |
| `payasa-futuro` | "La payasa nos lee el futuro" (AKliptzTNPU) | Hecho 2026-12-10 (2:31, 19 momentos; alargado el mismo día). Saga; recorteAbajo |

Orden de la saga para publicar (del primero al último): `payaso-mas-audio`, `payaso-six-seven`, `escondemos-maestra`,
`hija-muneca`, `espiamos-payaso`, `six-seven-lulu`.
Saga de la creadora del bloque 5 (orden probable del original, sin confirmar): `parque-muneca`, `casamiento-muneca`,
`parque-payasa`, `mansion-payaso`, `parque-agua-payaso`, `payasa-futuro`, `llego-fin`.

## Pendiente

1. Nombre del canal y si se publica.
2. Voz definitiva (la plancton es "por mientras").
3. Música de fondo (la prueba no lleva).

## Segunda máquina con tarjeta NVIDIA (2026-12-09)

Laptop con Ubuntu 24.04 sin pantalla: `pardo@192.168.1.186` por SSH con la llave `~/.ssh/pardo_server` (sin contraseña).
Ryzen 9 5900HS, 16 GB, RTX 3060 de 6 GB. **Kernel fijo en `6.8.0-138-generic`: el `155` dejaba sin teclado ni wifi y se
quitó; no actualizar el kernel sin avisar.** Si la dirección cambia, hay que verla en el laptop (`hostname -I`).
- Lo instalado vive en el usuario: Node 22 en `~/node/bin`, Python con PyTorch en `~/venv`, proyecto en `~/resumenes`,
  scripts de voz en `~/qwen3tts`, referencia en `~/ref`, modelos en `~/hf` (`HF_HOME`).
- **Voz y Whisper con la tarjeta**: `QWEN_DEVICE=cuda` (por omisión sigue en CPU). Medido: ~6 s por frase contra ~57 s en
  CPU. Falta el programa `sox` (solo avisa).
- **Render**: `npx remotion render <Id> … --concurrency=8` tarda lo mismo que en la PC principal (52 s contra 53 s en 10 s
  de video); sirve para renderizar **a la vez en las dos máquinas**.
- Para un video nuevo hay que copiar su `public/clips|imagenes|voiceover/<…>` y `src/videos/<video>`; los originales
  (19 GB) no se copian: los clips se cortan aquí.
