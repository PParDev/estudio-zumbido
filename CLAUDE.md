# Estudio Zumbido

Estudio de animación simulado: un equipo de agentes de Claude Code que hace videos para **varios canales**, cada uno
con su propio estilo. Todo se hace en código (Remotion + Three.js): nada filmado, nada generado con IA de video.

Este archivo tiene solo lo que vale para todo el estudio. **Lo de cada canal** (estilo, formato, voz, decisiones,
videos) vive en `canales/<canal>/CLAUDE.md` y su biblia; nadie da por hecho las reglas de un canal en otro.

## Canales

| Canal | Qué hace | Reglas |
|---|---|---|
| `liminal` | Historias de terror narradas, grabadas como cintas de videocámara de los 90 en lugares vacíos | [`canales/liminal/CLAUDE.md`](canales/liminal/CLAUDE.md) |
| `pocos` | Situaciones reales en las que poca gente ha estado, en primera persona con cámara de casco y narrador con datos verificados | [`canales/pocos/CLAUDE.md`](canales/pocos/CLAUDE.md) |
| `dudas` | Preguntas tontas con respuesta verificada, caricatura 3D en tercera persona con el mismo protagonista (Tilo) | [`canales/dudas/CLAUDE.md`](canales/dudas/CLAUDE.md) |
| `resumenes` | **No es del estudio**: proyecto aparte (resúmenes de videos ajenos) con su propio Remotion y sus propias reglas; solo comparte repo y portal (decidido por el usuario el 2026-12-07). Las reglas del estudio no aplican ahí ni sus assets se usan aquí | [`canales/resumenes/CLAUDE.md`](canales/resumenes/CLAUDE.md) |
| `bob-esponja` | **No es del estudio**: proyecto aparte (capítulos de Bob Esponja contados y comentados) con su propio Remotion y sus propias reglas; solo comparte repo y portal (decidido por el usuario el 2026-12-09). Material de la serie fuera de git; las reglas del estudio no aplican ahí | [`canales/bob-esponja/CLAUDE.md`](canales/bob-esponja/CLAUDE.md) |
| `noticiero` | **No es del estudio**: proyecto aparte (noticiero vertical animado con mascota, nombre de trabajo AL GRANO) hecho con Codex, con su propio Remotion, Node y FFmpeg en `.tools/`; solo comparte repo y portal (decidido por el usuario el 2026-12-10). Sus personajes salen de un generador de imágenes; las reglas del estudio no aplican ahí | [`canales/noticiero/CLAUDE.md`](canales/noticiero/CLAUDE.md) |

Esqueleto para uno nuevo: [`canales/_plantilla/`](canales/_plantilla/) (ver "Abrir un canal nuevo").

**Varios chats a la vez**: cada chat trabaja en **un** canal y lo dice al empezar. Solo toca `canales/<su canal>/`,
`src/<su canal>/`, `scripts/<su canal>/` y `public/audio/<su canal>/`. Lo compartido (`src/Root.tsx`,
`package.json`, este archivo, `.claude/agents/`, `herramientas/`) se edita poco y con cambios chicos, porque otro chat
puede estar usándolo.

**Un chat por video** (decidido por el usuario el 2026-12-02): el chat es desechable y la memoria vive en los archivos.
- Nombre del chat `<canal> · <video>`, en la sección de su canal de la barra lateral; lo que no es de un canal (base,
  herramientas, canal nuevo) va en la sección `Estudio` como `estudio · <tema>`.
- **Secciones de la barra lateral**, en este orden: `Pocos`, `Dudas`, `Liminal`, `Estudio`, `Resumenes`,
  `bob-esponja`. Si faltan (cuenta nueva u otra máquina), el primer chat las crea así, con esos nombres y ese orden; un
  canal nuevo agrega la suya al final.
- **Empezar o retomar**: leer el `CLAUDE.md` del canal, su tabla "Videos" y, al retomar, solo el guion de ese video.
- **Correcciones**: el mismo día, en el mismo chat; días después, en un chat nuevo ("Canal pocos, corregir saturacion: …").
- **Terminar**: antes de cerrar, anotar las decisiones con fecha y poner al día **Estado** y **Qué falta** en la tabla
  "Videos" del canal, y una línea de **gasto** en el registro del canal: tokens de cada puesto (vienen en el aviso
  con el que termina cada agente) y cuántas hojas miró cada uno. El usuario archiva el chat.
- **Un solo render a la vez** entre todos los chats (memoria de video).
- **GitHub**: el estudio está en un repositorio público (`PParDev/estudio-zumbido`, rama `main`). Se sube solo cuando
  el usuario lo pide, y solo lo de tu canal; nunca renders, modelos, llaves ni datos personales (ver `.gitignore`).

## El equipo

La sesión principal es **dirección y producción ejecutiva**: habla con el usuario, decide con el usuario, escribe o aprueba la
idea y llama a cada agente con un encargo corto que **siempre dice el canal** y qué leer. Cada agente tiene el modelo
que pide su trabajo.

| Agente | Quién | Hace | Modelo |
|---|---|---|---|
| `guion` | Itzel Moreno | Ideas y guion completo (la parte creativa de dirección) | Opus |
| `animacion` | Sofía Garza | La imagen completa: lugar, cámara, luz, 3D, efectos, acabado y texto en pantalla | Opus |
| `sonido` | Nadia Ruiz | Voz, tiempos por palabra, efectos y mezcla a −14 LUFS | Sonnet |
| `revision` | Chema Treviño | Revisión rápida del render y el registro del canal | Haiku |

El 2026-11-29 se fusionaron los 9 puestos originales en estos 4 para gastar menos tokens: dirección y producción pasan
a la sesión principal; arte, cámara, luz y técnico de cinta pasan a `animacion`; producción (registro) pasa a
`revision`. El mismo día el estudio pasó a tener varios canales: el equipo es uno y las reglas de cada canal van en
`canales/<canal>/`.

## Cómo se hace un video

Cada canal dice en su `CLAUDE.md` cómo llama a sus videos y dónde viven sus documentos (por omisión
`canales/<canal>/videos/<video>/`; en `liminal` son `cintas/<cinta>/`). El código sigue siempre este orden:

```
canales/<canal>/<videos>/<video>/guion.md     guion y documentos del video
src/<canal>/<video>/                          composición de Remotion (registrada en src/Root.tsx)
scripts/<canal>/sonido-<video>.cjs            voz y mezcla (entrada sonido:<video> en package.json)
public/audio/<canal>/<video>/                 mezcla.wav, palabras.json, voces
canales/<canal>/out/<video>/                  renders (no se guardan en git)
```

**Modo prueba** (por defecto, mientras el formato del canal no esté decidido):
1. Idea y guion: la sesión principal (o `guion` si hay que escribir varias ideas).
2. `sonido` y `animacion` en paralelo, con encargos cortos y "modo prueba". Cada encargo repite estos límites:
   - `animacion` construye mientras sale la voz y al final alinea con `palabras.json` (la fuente de los tiempos).
     Revisa con **hojas** (varios cuadros en un PNG, `npm run fijos -- <Composicion> <t1> <t2> …`): **máximo 4 en
     modo prueba**, 8 en publicación. Lo que siga mal
     después de la última no lo persigue: lo anota con su segundo y lo ve el usuario en el render.
   - `sonido` lanza la voz en segundo plano y espera **con una sola espera** hasta tener voz, `palabras.json` y mezcla
     medida; no reporta avances por frase (cada aviso cuesta como un mensaje entero).
3. Render: la sesión principal, en segundo plano:
   `npx remotion render <Composicion> canales/<canal>/out/<video>/<video>.mp4 --gl=angle --concurrency=1 --timeout=240000`
   (`--gl=angle` es necesario en esta máquina; `--concurrency=1` por memoria de video).
4. Revisión: la sesión principal mide con `npm run medir -- <video>.mp4` y mira una hoja de 4–6 cuadros (adelanto,
   sellos, momento). Sin `revision`.

**Modo publicación** (cuando el usuario apruebe una prueba): lo mismo, más voz humana, pulido de `animacion` según una
revisión de `revision` con hasta 10 cuadros, y el registro en `canales/<canal>/registro.md` (en `liminal`,
`registro-de-cintas.md`).

Para ahorrar: encargos cortos que digan el canal, qué leer y qué no; nada de documentos intermedios; pocos fijos; no
volver a pasar por todos los puestos por un cambio chico. No cambiar el resultado de videos ya hechos: si algo
compartido no sirve, se copia a la carpeta del video nuevo.

## Reglas para todos los canales

- **Todo original y hecho a mano en código**: animación programada (no video generado con IA), guion escrito para cada
  video, sonido sintetizado o grabado a la medida. Ningún video reutiliza el guion de otro.
- **Nada real ajeno**: sin marcas, logos, empresas ni personas reales; ningún texto copiado de otros (si una guía o
  demo ajena inspira un estilo, se escribe con palabras propias y se respeta su licencia).
- **Voces**: nunca clonar ni imitar la voz de una persona real sin su permiso. Las voces de prueba (Windows, Chatterbox
  con su voz por defecto) no se publican si el canal pide voz humana.
- **Las carpetas de videos no se borran**: son la prueba del proceso creativo para la monetización. Se mueven, nunca se
  borran.
- **Las decisiones las toma el usuario**: lo pendiente se queda en "Pendiente" del canal hasta que el usuario diga; cada
  decisión se anota con fecha en el `CLAUDE.md` del canal.

## Monetización (YouTube endurece las reglas sobre IA)

Revisado el 2026-11-28. Lo que YouTube castiga es el **contenido no auténtico**: producido en masa, repetitivo, de
plantilla o con texto copiado. La voz sintética por sí sola no quita la monetización, pero ha disparado revisiones
manuales. Por eso:

- **Todo original y hecho a mano** (ver arriba); las carpetas de `canales/<canal>/` son la prueba del proceso.
- **Voz humana en la versión publicada** cuando el canal tenga narrador (de preferencia la del usuario). Las voces
  sintéticas quedan para pruebas.
- **Nada de plantilla**: la firma de un canal es su voz y su forma, no frases fijas; sin muletillas ni preguntas A/B.
  Ningún video reutiliza el guion o el lugar de otro.
- **Sin ráfagas**: publicar a ritmo humano, también sumando todos los canales.
- **Dónde y qué se publica** (decidido por el usuario el 2026-12-03): en **YouTube (Shorts) y Facebook (Reels)**. La
  **última versión** de cada video es siempre la que el usuario aprueba; no hace falta preguntar cuál.
- **Etiqueta de contenido alterado o sintético**: no aplica a animación claramente no realista ni a texto a voz que no
  imita a una persona real.
- Antes de publicar, revisar si YouTube cambió sus reglas.

## Herramientas comunes

- **`npm run portal`** (`herramientas/portal/`): portal local (http://127.0.0.1:4321) para subir a mano. Muestra la
  última versión de cada video con su texto para copiar, portada y "ya lo subí". El texto sale de
  `canales/<canal>/<videos>/<video>/publicar.md`: solo `Título:` (también sirve de descripción) y `Hashtags:` (3–4,
  sin `#shorts`, que el portal agrega para YouTube). Al terminar un video, el chat de ese video escribe su
  `publicar.md`. No sube nada solo.
- **Proyecto Remotion** en la raíz (`package.json`, `src/Root.tsx`, `public/`): uno solo para todos los canales.
  `npm run dev` abre el estudio; `npm run lint` revisa ESLint y TypeScript.
- **`herramientas/voz-windows/`**: voz de Windows (Sabina, es-MX) para pruebas. `voz-windows-palabras.ps1` da tiempos
  por palabra para karaoke (con salida a 22 050 Hz corrige el ×1.378 de SpeakProgress).
- **`herramientas/chatterbox/`**: Chatterbox TTS Multilingual local (CPU, ~6 GB). Python portátil en `py311\`, paquetes
  en `python\cpython-3.11.18-windows-x86_64-none\Lib\site-packages`, modelo en `hf\`, prueba en `prueba.py`, audios en
  `pruebas\`. `py311\python311._pth` apunta con **ruta absoluta** a esos paquetes: si se mueve la carpeta, hay que
  actualizar esa línea. Comprobar con
  `herramientas\chatterbox\py311\python.exe -c "import torch, chatterbox"`. Windows tiene Smart App Control: **no usar
  el Python de uv** (está bloqueado) y no desactivar esa protección. Sin voz de referencia de otra persona.
- **`herramientas/qwen3tts/`**: Qwen3-TTS local (CPU, Apache 2.0) y Whisper. Correr siempre con su
  `py311\python.exe` y `HF_HOME` en `herramientas\qwen3tts\hf`. `narrar_cinta_qwen.py <lineas.json> <referencia.wav>
  <salida>` narra un video y mide tiempos por palabra; `transcribir.py` transcribe; `clonar_qwen.py` saca una muestra.
  Cada referencia necesita su `.txt` con el texto exacto. Si un script falla al cargar `soxr` (Smart App Control
  bloquea su DLL desde 2026-12-03), córrelo a través de `herramientas\qwen3tts\sin_soxr.py <script.py> [args]`, que
  lo cambia por scipy; no se desactiva la protección.
- **`npm run fijos -- <Composicion> <t1> <t2> …`** (`herramientas/fijos.cjs`): junta cuadros sueltos en una hoja PNG
  en `canales/<canal>/out/hoja-<Composicion>.png`, sin renderizar el video; `--video <mp4>` saca los cuadros de un
  render; `--cada 5` uno cada 5 s; `--cols`, `--ancho`. Sirve para todos los canales (`pocos:fijos` es la versión
  vieja de `pocos` y se queda igual).
- **`npm run medir -- <archivo.wav|mp4> [...]`** (`herramientas/medir.cjs`): LUFS integrados, pico real, duración,
  tamaño y resolución; dice si cumple −14 LUFS y ≤ −1 dBTP. El ffmpeg de Remotion no trae `ebur128`: no buscar otro.
- **Voces de referencia** (en `herramientas/chatterbox/referencia/`; el usuario dice que ambas son diseño suyo). Cada
  canal dice en su `CLAUDE.md` cuál usa:
  - **Mem**: `voz_ejemplo_12s.wav`. La usa `liminal`.
  - **plancton**: `plancton_ref.wav`. Para otros canales del usuario. Trae fondo musical: conviene limpiarla o
    cambiarla por una muestra sin música.
- **Laptop con tarjeta NVIDIA** (2026-12-09): equipo aparte con Ubuntu 24.04 sin pantalla, `pardo@192.168.1.186` por SSH con la
  llave `~/.ssh/pardo_server` (sin contraseña; si la dirección cambia, verla en el laptop con `hostname -I`). Ryzen 9 5900HS,
  16 GB, **RTX 3060 de 6 GB: un solo trabajo pesado a la vez**. **El kernel se queda en `6.8.0-138-generic`: el `155` dejaba sin
  teclado ni wifi y se quitó; no actualizar el kernel.** Instalado en el usuario: Node 22 (`~/node/bin`), Python con PyTorch
  (`~/venv`), modelos en `~/hf`, scripts de voz en `~/qwen3tts`. Hoy solo tiene el proyecto de `resumenes` (`~/resumenes`).
  - Qwen3-TTS y Whisper con la tarjeta: `QWEN_DEVICE=cuda` (~6 s por frase contra ~57 s en CPU). Chatterbox no está instalado allá.
  - El render allá tarda lo mismo que aquí: sirve para **renderizar a la vez en las dos máquinas** (el "un solo render a la vez"
    es por la memoria de esta PC, no del laptop).
  - **Regla (2026-12-09): el trabajo pesado (voz Qwen, Whisper y renders) va a esta laptop, no a la PC principal**: con 16 GB
    dos procesos de Python no caben juntos y se pisan los chats. Un solo trabajo pesado a la vez en la tarjeta.
  - Cualquier canal puede usarlo, pero antes hay que copiar allá su `src/<canal>/`, `public/` y lo que importe, e instalar lo que
    le falte. **Cada chat avisa en su respuesta que lo va a usar** para no chocar con otro. Detalle en `canales/resumenes/CLAUDE.md`.
- Skills útiles: `revisar-video` (revisión de cuadros), `empaquetar` (títulos, descripción, miniatura), `cinta-vhs`
  (motor VHS del canal `liminal`).
- `C:\dev\mi-primer-video` es otro proyecto (otro canal, voz Mem de ElevenLabs): no se toca desde aquí.

## Abrir un canal nuevo

1. Elegir con el usuario un nombre corto en minúsculas (`<canal>`) y copiar `canales/_plantilla/` a
   `canales/<canal>/`.
2. Llenar con el usuario `canales/<canal>/CLAUDE.md` (qué es, estilo, formato, voz, nunca) y empezar la biblia; lo que
   no esté decidido va a "Pendiente".
3. Agregar el canal a la tabla de "Canales" de arriba.
4. El código del canal va en `src/<canal>/`, `scripts/<canal>/` y `public/audio/<canal>/`; las composiciones se
   registran en `src/Root.tsx` con un nombre que no choque con los de otros canales.
5. Primer video en modo prueba.

## Carpetas

```
CLAUDE.md            este archivo (lo general del estudio)
.claude/agents/      el equipo (4 puestos, sin estilo fijo)
canales/<canal>/     CLAUDE.md, biblia, registro, videos y renders (out/) de cada canal
canales/_plantilla/  esqueleto para un canal nuevo
src/<canal>/         código de cada canal (src/Root.tsx registra todo)
scripts/<canal>/     voz y mezclas de cada canal
public/audio/<canal>/
herramientas/        lo común: voz de Windows, Chatterbox
```
