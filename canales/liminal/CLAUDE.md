# Canal liminal (Liminal Found Footage)

**Historias de terror narradas, grabadas como cintas de videocámara de los 90** en lugares vacíos con luz
fluorescente. Se publican en vertical (Shorts, TikTok, Reels). Todo en código con Remotion + Three.js. Las reglas
generales del estudio (equipo, pasos, monetización, reglas para todos los canales) están en el
[`CLAUDE.md` del estudio](../../CLAUDE.md); aquí va solo lo de este canal.

- **Biblia del look**: [`biblia/estilo.md`](biblia/estilo.md) (luz, VHS, sonido). Sus reglas viejas ya no obligan; ver
  "Lo que la biblia dice y ya no vale".
- **Motor visual** (cómo se hace la imagen): [`docs/motor-visual.md`](docs/motor-visual.md). La skill `cinta-vhs`
  lleva una copia del motor para otros proyectos.
- **Registro**: [`registro-de-cintas.md`](registro-de-cintas.md).
- **Videos**: aquí se llaman **cintas** y viven en [`cintas/<cinta>/`](cintas/) (guion y documentos); plantilla vieja
  en [`cintas/_plantilla/`](cintas/_plantilla/).

## Cómo es una cinta

- **Pantalla completa 9:16** (1080×1920, 30 fps): la imagen de la videocámara ocupa todo, con OSD (REC, pila, hora,
  fecha) y el look VHS.
- **Historia primero**: una **prueba imposible** que da un objeto cotidiano (ticket, monitor, cajero, pizarrón), una
  **amenaza concreta que no se puede mirar** y una regla que prohíbe comprobarla, escalada y, si ayuda, cuenta
  regresiva.
- **Adelanto** (0–3 s): el momento pico sin el desenlace, con una frase que engancha; luego la cinta se rebobina y
  empieza.
- **Narrador** en segunda persona, presente, español de México, frases cortas; dice lo que sientes, sabes o temes, lee
  las reglas en voz alta y calla en los momentos fuertes. **Karaoke** palabra por palabra sobre la imagen, arriba.
- **Final**: un giro que deja la **Parte 2** en el aire sin explicarla. **Nada de preguntas A/B** (cliché de videos de
  IA).
- **Amenazas que no se ven de cerca**: sin monstruos en primer plano ni gore; lo que asusta se ve chico, lejos, en un
  monitor o no se ve.
- Duración: lo que pida la historia (las pruebas han durado 85–93 s).
- **Nunca**: la palabra "Backrooms", números de Level, entidades de la comunidad (además de lo que prohíbe el estudio:
  marcas, logos, personas reales).

## El mundo: la Administración

Todas las cintas pasan en el mismo mundo, con lugares distintos. Las hojas de reglas vienen de **"la Administración"**:
hojas de impresora láser en papel amarillento, encabezado en sans condensada, número de formato y de revisión, reglas
numeradas y una despedida amable firmada por "la Administración". El número de formato (`MT-01`, `MT-07`, `MT-12`...)
puede repetirse entre cintas porque es la misma Administración; **el texto de las hojas nunca**: cada cinta escribe
las suyas. Ninguna cinta reutiliza el guion o el lugar de otra.

## Voz del narrador

- **Voz del canal: Mem** (2026-12-01, la decidió el usuario), con Qwen3-TTS local:
  `herramientas/qwen3tts/narrar_cinta_qwen.py` y la referencia `herramientas/chatterbox/referencia/voz_ejemplo_12s.wav`
  (con su `.txt`). El usuario dice que la voz es diseño suyo. Los tiempos por palabra los mide Whisper.
- `cliente-detras`: `npm run sonido:cliente-detras` usa Qwen; `-- --chatterbox` y `-- --sabina` usan las voces
  anteriores.
- **Versión publicada**: también con Mem (2026-12-02, la decidió el usuario). Es una excepción de este canal a la regla
  de voz humana del `CLAUDE.md` del estudio; antes de publicar, revisar las reglas de YouTube sobre voz sintética.
- El narrador es la firma del canal, pero sus frases cambian en cada cinta: sin muletillas fijas, sin saludo ni cierre
  que se repita.
- La megafonía sí puede ser texto a voz: es un sonido del lugar.

## Para el equipo en este canal

Lo que antes vivía en los agentes y es solo de `liminal`:

- **`guion`**: guion de ejemplo y formato base: [`cintas/cliente-detras/guion.md`](cintas/cliente-detras/guion.md).
  Entrega en `cintas/<cinta>/guion.md`: lugar, objetos y efectos; texto de las hojas; línea de tiempo por tramos (qué
  se ve, narrador N# con inicio y texto, sonido); texto para la voz.
- **`animacion`**: imagen 1080×1920 a 30 fps, pantalla completa, con paso VHS, OSD, rebobinado y karaoke (ver "Código
  de este canal").
- **`sonido`**: voz de cada frase del narrador (Mem con Qwen, ver "Voz del narrador") y de la megafonía si la hay
  (Sabina); en las dos, Rate 0 y hasta Rate 2 si no cabe;
  `palabras.json` con el formato de `cliente-detras`; mezcla **sin música de fondo** (así se han hecho todas; la
  biblia ya no lo obliga, así que una cinta con música necesita el visto bueno del usuario).
- **`revision`**: los cuadros clave son el adelanto, la prueba imposible, el pico y el remate final; ¿se lee el
  karaoke?; riesgos propios: "Backrooms", números de Level, entidades de la comunidad.

## Código de este canal

- Composiciones en `src/liminal/<cinta>/`, registradas en `src/Root.tsx`. **Base para una cinta nueva**:
  `src/liminal/cliente-detras/` (luz plana y niebla para lugares enormes: `src/liminal/turno-siguiente/escena/`; paso
  VHS, OSD y fuente: `src/liminal/turno-siguiente/cinta/`; rebobinado: `src/liminal/turno-siguiente-narrado/`).
- Sonido: `scripts/liminal/sonido-<cinta>.cjs` (base: `scripts/liminal/sonido-cliente-detras.cjs`), entrada
  `sonido:<cinta>` en `package.json`; audio en `public/audio/liminal/<cinta>/` (`mezcla.wav`, `palabras.json`).
- Render (en segundo plano):
  `npx remotion render <Composicion> canales/liminal/out/<cinta>/<cinta>.mp4 --gl=angle --concurrency=1 --timeout=240000`.
  Fijos: en una sola hoja con `npm run fijos -- <Composicion> <t1> <t2> …` (o `--video <mp4>`; ver el `CLAUDE.md` del
  estudio); uno suelto con `npx remotion still <Composicion> canales/liminal/out/<cinta>/fijos/<t>.png --frame=<n> --gl=angle`.
- No cambiar el resultado de cintas ya hechas: si algo compartido no sirve, se copia a la carpeta nueva.

## Cintas

| Cinta | Qué es | Video |
|---|---|---|
| Turno siguiente (55 s) | Prueba técnica sin narrador | `canales/liminal/out/turno-siguiente/` |
| Turno siguiente 90 s | Prueba con voz del expediente (descartada) | `canales/liminal/out/turno-siguiente-90/` |
| Turno siguiente narrada (93 s) | Primera prueba con narrador y karaoke | `canales/liminal/out/turno-siguiente-narrado/` |
| Cliente detrás (85 s) | Primera prueba con el formato actual | `canales/liminal/out/cliente-detras/` |
| Nivel −4 (88.5 s) | Primera hecha desde cero con Mem en Qwen | `canales/liminal/out/nivel-menos-4/` |
| Sobrepeso (88 s) | Elevador de oficinas: la pantalla marca más peso del que llevas. **Estado**: prueba (2026-12-03). **Qué falta**: que el usuario la vea; pico real −0.98 dBTP en el mp4 (0.02 sobre el tope); puertas grises y planas al final (81–86.6), tu reflejo se distingue poco (52–57), rayas del acero muy marcadas, la lámpara del fondo se apaga a 77.8 y no a 77.0; efectos sin escuchar | `canales/liminal/out/sobrepeso/` |

Ideas guardadas: [`cintas/ideas-2.md`](cintas/ideas-2.md) (Alberca techada; Nivel −4 ya se hizo) y
[`cintas/ideas.md`](cintas/ideas.md) (primera ronda: Alberca ocupada, Boleto perdido).

## Decidido

- 2026-11-27: estilo de cinta de videocámara encontrada en espacios liminales.
- 2026-11-28: vertical para Shorts, TikTok y Reels; español de México; mismo mundo con lugares distintos (las hojas
  vienen de "la Administración").
- 2026-11-29: narrador en segunda persona con karaoke, adelanto con rebobinado, final con gancho de Parte 2 sin
  pregunta A/B, pantalla completa, historias con prueba imposible, sin monstruos de cerca.
- 2026-11-29: el canal se trabaja con el equipo de 4 del estudio (ver el `CLAUDE.md` del estudio).
- 2026-12-01: la voz del narrador es Mem, con Qwen3-TTS local (antes se pedía una distinta de Mem).
- 2026-12-02: la versión publicada también va con Mem, en vez de voz humana.
- Se descartaron: la voz del expediente (fría y lejana; propuesta en
  [`cintas/propuesta-narracion.md`](cintas/propuesta-narracion.md)), el cuadro 4:3 con barras y la historia de
  "Turno siguiente".

### Provisionales de la cinta 1 (2026-11-27) y qué pasó con ellos

"Turno siguiente" se hizo con reglas provisionales que no contaban como decididas (detalle en
[`cintas/turno-siguiente/ficha.md`](cintas/turno-siguiente/ficha.md)):

- Vertical 1080×1920 a 30 fps con cuadro 4:3 de 1080×810 al centro y barras negras → **se descartó el 4:3**
  (2026-11-29); hoy es pantalla completa.
- Duración 45–60 s (objetivo 55 s) → hoy, lo que pida la historia (85–93 s en las pruebas).
- Español de México en carteles, megafonía y subtítulos → **decidido** (2026-11-28).
- Motor: Remotion 4.0.542 + three 0.187.0 + React 19 → sigue igual (ver `package.json`).

## Lo que la biblia dice y ya no vale

La biblia queda como referencia del **look** (luz, VHS, sonido). Estas reglas suyas ya no obligan:

- Una sola toma continua y un solo color saturado de señal.
- Sin música de fondo.
- Cuadro 4:3 con karaoke en la barra negra de arriba → hoy pantalla completa con karaoke sobre la imagen.
- "Final cerrado" sin frase que deje abierta otra cinta → hoy el final deja la Parte 2 en el aire (sin pregunta A/B).

## Pendiente (lo decide el usuario)

- **Duración del canal** y **nombre del canal**.

## De dónde sale el estilo

Del estilo nº 64 de [Lemo-Opuscar](https://lemomo-ai.github.io/lemo-opuscar/styles/backrooms/). Su guía está bajo
CC BY-NC 4.0 y el código de su demo bajo MIT. La biblia de este canal está escrita con palabras propias; **no copiar
texto de su guía**, y si algún día se usa código de su demo, conservar su aviso MIT.
