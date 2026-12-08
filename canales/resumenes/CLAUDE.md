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
- **Audio original en momentos cortos**: el narrador se calla, la tarjeta se pone roja y sale la etiqueta
  "AUDIO ORIGINAL" con el subtítulo de lo que se dice. El resto de los clips va sin audio (2–4 s).
  **Base desde el 2026-12-05 (el usuario eligió la versión `payaso-mas-audio`)**: unos 12–15 momentos por video, de
  2–6 s, como reacciones entre las frases del narrador; el video dura alrededor de 3 min.
- **El video no se estira** (salen personas reales): se recorta de los lados para llenar la tarjeta.
- **Tarjeta grande (2026-12-05, el usuario pidió más video en pantalla)**: de y 330 a 1490, casi todo el ancho; se ve
  ~50 % del ancho original. Los subtítulos van encima de la parte de abajo del video, con una sombra para leerse.
- Fondo propio (degradado nocturno con luces y destellos), título tipo calcomanía con una variación del título original.
- Se omiten los anuncios que traiga el video original (p. ej. el del show al inicio).

## Cómo se hace un video

Los videos originales están en `C:\dev\referencias\alejo-igoa\videos-1080p\` (descargados con yt-dlp, fuera de
cualquier repositorio).

1. Transcribir: extraer el audio a 16 kHz y correr Whisper del estudio
   (`C:\dev\estudio-zumbido\herramientas\qwen3tts\py311\python.exe sin_soxr.py transcribir.py <audio.wav> --palabras`,
   con `HF_HOME` en `herramientas\qwen3tts\hf`). Queda en `trabajo/<video>/`.
2. Hojas de fotogramas cada 4 s para recorrer el video y elegir tomas.
3. Escribir `src/videos/<video>/script.ts` (frases y momentos `original: [segundo, duración]`) y `tomas.json`.
4. `npm run tomas -- src/videos/<video>/tomas.json` (clips, capturas y momentos originales con audio).
5. `npm run voz -- <video> <Id> --rate 0` (genera la voz y escribe `src/voiceover/<Id>.ts`). `--importar` solo
   cambia de velocidad sin volver a generar.
6. Componente de pocas líneas con `src/shared/ResumenNarrado.tsx` y registrarlo en `src/Root.tsx`.
7. `npx remotion render <Id> out/videos/<video>/video.mp4 --gl=angle --concurrency=1 --timeout=240000` y
   `npm run master -- out/videos/<video>/video.mp4` (−14 LUFS).

### Varios videos a la vez (2026-12-05)

Whisper, Qwen y el render no caben juntos en la RAM: los trabajos pesados van por la cola
`powershell -File scripts\cola.ps1` (corre uno a la vez, en orden de nombre). Cada trabajo es un archivo
`trabajo\_cola\pendiente\<orden>-<nombre>.txt` con una línea `transcribir|hojas|voz|render <carpeta> <ID o Id>`
(ver el encabezado del script). `voz` registra la composición en `src/Root.tsx` con `scripts/registrar.cjs`;
`render` deja `out/videos/<carpeta>/video.mp4` ya masterizado. Mientras corre la cola, se escriben los guiones.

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

Orden de la saga para publicar (del primero al último): `payaso-mas-audio`, `payaso-six-seven`, `escondemos-maestra`,
`hija-muneca`, `espiamos-payaso`, `six-seven-lulu`.

## Pendiente

1. Nombre del canal y si se publica.
2. Voz definitiva (la plancton es "por mientras").
3. Música de fondo (la prueba no lleva).
