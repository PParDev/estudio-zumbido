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
- **Historia primero**: una **prueba imposible** que da un objeto cotidiano (ticket, monitor, cajero, pizarrón) y una
  **amenaza concreta que no se puede mirar**, escalada. La prueba imposible es el centro de cada historia; las reglas
  no (ver "Las reglas" abajo).
- **Adelanto** (0–3 s): el momento pico sin el desenlace, con una frase que engancha; luego la cinta se rebobina y
  empieza.
- **Narrador** en segunda persona, presente, español de México, frases cortas; dice lo que sientes, sabes o temes, lee
  en voz alta lo que importa de un aviso o regla (si la historia los tiene) y calla en los momentos fuertes. **Karaoke** palabra por palabra sobre la imagen, arriba, con
  la **palabra fuerte de cada frase en negritas**.
- **Final**: en las partes 1 y 2, un giro que deja la siguiente parte en el aire sin explicarla; en la Parte 3, un
  final cerrado con un último giro. **Nada de preguntas A/B** (cliché de videos de
  IA).
- **Historias por partes** (2026-12-10): ver "Historias por partes" abajo.

## Historias por partes

Decidido el 2026-12-10 (el usuario pidió partes y dejó el cómo a la sesión principal):

- **3 partes por historia**, cada una de 85–95 s y un Short/Reel propio. Las tres se escriben juntas antes de animar
  la primera, para que el final ya exista cuando sale la Parte 1.
- **Parte 1**: lugar, regla y prueba imposible; final abierto. **Parte 2**: retoma justo donde quedó y escala; final
  abierto. **Parte 3**: el pico y un **final cerrado** con un último giro (la historia termina; no se promete Parte 4).
- **Cada parte tiene su adelanto y su rebobinado** (quien llega por la Parte 2 tiene que engancharse igual) y el narrador
  la ubica en una frase propia, sin resumen largo. En el OSD, junto a la fecha, `CINTA 1/3`, `2/3`, `3/3`.
- **Video largo para YouTube**: las tres partes en 9:16, en orden, con **un solo adelanto** al inicio (el de la
  Parte 3, sin desenlace). Las partes 2 y 3 entran sin su adelanto ni su rebobinado; entre partes, un corte de cinta
  (nieve y cambio de `CINTA n/3` en el OSD). Se publica después de la Parte 3.
- **Ritmo**: una parte cada 2–3 días; el título del Short lleva "Parte n".

## Interacción con el público

Decidido el 2026-12-10 (el usuario lo dejó a la sesión principal). Sin votaciones, sin A/B, sin "¿qué harías tú?":

- **Un detalle escondido por parte**: algo que se ve unos cuadros o al fondo (una hoja con una regla que el narrador no
  lee, alguien lejos en un monitor, un número que cambia) y que no se explica. Premia ver la cinta otra vez y da tema
  para comentar. Al menos uno por historia es una pista de qué es la Administración.
- **Comentario fijado** en cada parte: una pregunta abierta sobre la historia que se puede contestar con lo que se ve,
  distinta en cada parte (p. ej. "¿alguien vio qué decía la regla 7?"). Va en `publicar.md` como `Comentario fijado:`
  (el portal todavía no lo muestra).
- **Los comentarios alimentan la historia sin decidirla**: las partes 2 y 3 ya están escritas; si alguien encontró el
  detalle escondido, se le puede responder, pero la trama no cambia por votos.
- **Amenazas que no se ven de cerca**: sin monstruos en primer plano ni gore; lo que asusta se ve chico, lejos, en un
  monitor o no se ve.
- Duración: lo que pida la historia (las pruebas han durado 85–93 s).
- **Nunca**: la palabra "Backrooms", números de Level, entidades de la comunidad (además de lo que prohíbe el estudio:
  marcas, logos, personas reales).

## El mundo: la Administración

Todas las cintas pasan en el mismo mundo, con lugares distintos, y detrás de todos está **"la Administración"**:
nadie la ve, pero deja huella (hojas, avisos, letreros, voces de megafonía, un número de formato). Sus papeles son
hojas de impresora láser en papel amarillento, encabezado en sans condensada, número de formato y de revisión y una
despedida amable firmada por "la Administración". El número de formato (`MT-01`, `MT-07`, `MT-12`...) puede repetirse
entre cintas; **el texto nunca**: cada cinta escribe el suyo. Ninguna cinta reutiliza el guion o el lugar de otra.

**La Administración es el misterio largo del canal** (2026-12-10): cada historia deja una pista de qué es (va en el
detalle escondido; ver "Interacción con el público"), sin explicarla nunca del todo. Las pistas se anotan en
`cintas/administracion.md` para que no se contradigan.

### Las reglas

Decidido el 2026-12-10 por la sesión principal. Las historias de "lista de reglas" están gastadas y son el formato
más repetido del terror corto; si cada cinta abre con una hoja leída en voz alta, el canal se vuelve plantilla (lo que
YouTube castiga) y el arranque se hace lento. Por eso:

- **La hoja de reglas es opcional**: una historia la usa solo si la prueba imposible la necesita. No más de una de cada
  tres historias.
- Cuando aparece: **pocas reglas a la vista** y el narrador lee **una o dos**, las que importan; nunca la lista entera
  como arranque. Una regla que contradice a otra, o una que alguien tachó, vale más que diez reglas.
- La Administración también habla por otros medios: un aviso en una pantalla, una megafonía, un formato a medio llenar,
  un ticket. La hoja no es su única voz.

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
- **Render en el laptop** (2026-12-10): el proyecto del estudio está en `~/estudio` (solo código, `package*.json`, los
  `.json` de `public/` y el audio de la cinta que se renderiza; copiar con `tar` por SSH). **Con la tarjeta**
  (tomando `~/gpu.lock`): `--gl=angle-egl --concurrency=4 --crf=20`, ~1.5 min por cinta de 88 s; script
  `~/estudio/render-tunel.sh` como ejemplo. Sin la tarjeta, `--gl=swangle --concurrency=4` (~64 min). Lanzar con
  `setsid nohup` para que no muera con la conexión.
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
| Túnel de lavado 1/3 (~88 s) | Primera historia en tres partes: autolavado donde el parcial del odómetro marca 40 km en un túnel de 30 m. **Estado**: pulida (2026-12-12): coche nuevo por dentro, placa chica al fondo, copiloto sin botón, sin el clic de 61.9; −14.02 LUFS, −1.55 dBTP, 88.5 s, 306 MB (`--crf=20`). Al usuario le gustó la primera prueba (2026-12-12). **Qué falta**: que el usuario vea la versión pulida; forro del techo (50–54) todavía abstracto; a 10 s la pantalla del kiosco roza el karaoke | `canales/liminal/out/tunel-lavado-1/` |
| Túnel de lavado 2/3 (~88 s) | Retoma con tu seguro subiendo: lo del techo rodea el coche (palmas en la espuma), el otro coche abierto con su videocámara grabando, y la puerta del copiloto se abre un dedo. **Estado**: corregida (2026-12-12): ya nada parece una persona en el otro coche, el parcial lee `041.0`, el pulgar tiene uña; −14.03 LUFS, −2.49 dBTP, 88.5 s, 249 MB. **Qué falta**: que el usuario la vea; el otro coche todavía tiene mucho marco verde (2, 50–58); a 66 la cabecera sigue tapando la vista atrás; a 84–87 la puerta entreabierta no se distingue (se ve un panel café en diagonal) | `canales/liminal/out/tunel-lavado-2/` |
| Túnel de lavado 3/3 (~93.5 s) | Final cerrado: el panel ofrece la salida si pones drive y es mentira; te salvas obedeciendo el letrero de la entrada; afuera, las pisadas de espuma bajan del techo a la puerta del copiloto y el asiento está mojado. **Estado**: guion (2026-12-12). **Qué falta**: voz, imagen y render | `canales/liminal/out/tunel-lavado-3/` |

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
- 2026-12-10 (después de ver un canal de terror de Facebook con buenas cifras): historias por partes, cada parte un
  Short y en YouTube un video largo con todas juntas; palabra fuerte en negritas en el karaoke. **No** se adopta que el
  público vote o elija qué pasa ni qué cinta sigue, ni el acompañante con detalle imposible ni el reloj siempre a la
  vista (se parecían demasiado a ese canal). El detalle de partes e interacción lo decidió la sesión principal (ver
  "Historias por partes" e "Interacción con el público").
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

- **Duración del canal** y **nombre del canal**. Favorito del usuario para el nombre: **RECorrido** (lo dijo el 2026-12-08; falta decidirlo). Después siguen foto de perfil y banner.

## De dónde sale el estilo

Del estilo nº 64 de [Lemo-Opuscar](https://lemomo-ai.github.io/lemo-opuscar/styles/backrooms/). Su guía está bajo
CC BY-NC 4.0 y el código de su demo bajo MIT. La biblia de este canal está escrita con palabras propias; **no copiar
texto de su guía**, y si algún día se usa código de su demo, conservar su aviso MIT.
