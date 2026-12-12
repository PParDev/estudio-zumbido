# Noticiero animado (AL GRANO)

Noticiero vertical animado con una mascota que conduce. Nombre de trabajo **AL GRANO** (no se ha comprobado como
marca). Nombre del canal: _pendiente_.

Es **aparte** del Estudio Zumbido (decidido por el usuario el 2026-12-10): solo comparte repo y portal. Las reglas
del estudio no aplican aquí y sus assets no se usan en otros canales. Se hizo con Codex en otra máquina y se copió
aquí el 2026-12-10 desde `C:\dev\noticiero-animado-robot\noticiero-animado\` (el original sigue allá, sin tocar).

## Qué hay

- **Piloto 001** (30/11/2026): 80 s, 1080x1920, 30 fps, sin voz. Sismo en Chiapas, COP31 y Cyber Monday, con fuentes
  y hora de corte. Mascota simple en SVG. `src/Noticiero.tsx`, `src/escenas.tsx`, `episodios/piloto/`.
- **Pruebas de estilo** de 15 s (marioneta de mesa y recortes pop): `src/pruebas-estilos/`.
- **Catálogo de 10 personajes** tipo marioneta (sapo, paloma, cucaracha, radio, cangrejo, camaleón, murciélago,
  tamal, guante de box y robot de ferretería): `src/propuestas-personajes/`. Imágenes hechas con generador de imágenes.
- **Robot de ferretería**: prueba de actuación de 10 s, recortado de su imagen (ceja, ojos, mandíbula, brazo): `src/pruebas-robot/`.
- **Pez presentador** y **Tacho** (títere de mano): pruebas en `src/pruebas-pez/` y `src/pruebas-tacho/`.
- `EDITORIAL.md`: criterio editorial (fuentes, sensibilidad, humor). `README.md`: cómo abrir y renderizar.

## Herramientas

Trae su propio Node, Chromium y FFmpeg en `.tools/` y su propio Remotion 4.0.547. Doble clic en `PREVIEW.cmd` (editor),
`BUILD.cmd` (render del piloto), `VER-ESTILOS.cmd` y `PRUEBAS-ESTILOS.cmd`. Desde PowerShell: `. .\local-env.ps1` y
luego `& .\.tools\node\node.exe <script>.mjs`. Tipos: `& .\.tools\node\node.exe node_modules\typescript\bin\tsc --noEmit`.
`.tools/`, renders, `qa/`, audio y `propuestas/` no van a git (`.gitignore`).

## Riesgos

- **El pez** nació de la "Realistic Fish Head" de una caricatura conocida (ver `propuestas/cabeza-pez-*`). No
  seguirlo como personaje del canal.
- Los personajes vienen de un generador de imágenes; el robot animado recorta esa imagen.
- Las noticias caducan rápido: cada edición tiene fecha de corte y hay que revisar vigencia antes de publicar.

## Casting en 3D (2026-12-10)

Tres candidatos nuevos y propios, hechos en Three.js (`@remotion/three`) dentro del mismo set, 6 s cada uno, sin voz:
**Grano** (elote; le revienta un grano y se vuelve palomita), **Gela** (gelatina de mosaico translúcida con cereza;
tiembla) y **Don Garrafón** (garrafón de 20 L con bigote; le sube una burbuja, "glup"). Se mueven "en dos" (15 cps)
para que parezcan marioneta. Código en `src/presentadores/`; render con `render-presentadores.mjs --hoja 30,95,…` o
`--video` → `renders/presentadores/casting.mp4`. Otras ideas que quedaron en la lista: un foco que se funde, un
molcajete que muele la noticia, un cono de tráfico, un calcetín sin par.

Propuesta de formato que dio Claude (no decidida): una noticia curiosa por video, 45–70 s, con el detalle que casi
nadie leyó, sin tragedias; la noticia se cuenta con objetos en el escritorio; voz del usuario con filtro.

## Títeres de foto (2026-12-10)

Al usuario **no le gustaron** los tres del casting en 3D. Prefiere el aspecto de marioneta real del catálogo (el robot y
los demás) con **poco movimiento**: solo la boca y un temblor ligero. `src/titeres/Titeres.tsx` (`TitereFoto`) usa la
imagen del personaje casi quieta, recorta la mandíbula de la misma imagen (polígono por personaje en `BOCAS`, en píxeles
de la imagen de 1086x1448) y la baja o la gira sobre una bisagra; detrás pinta el color de la boca. El títere tiembla a
15 cuadros por segundo y cabecea con cada sílaba. Casting de los 10 personajes, 4 s cada uno:
`render-titeres.mjs --hoja …` o `--video` → `renders/titeres/casting-titeres.mp4` (`ESCALA=1` para cuadros grandes).
La boca todavía no sigue una voz: falta conectarla a `palabras.json` cuando haya narración.

## Rombo, el calcetín sin par (2026-12-10)

Con la condición del usuario (títere de mano) se propuso un calcetín de rombos (descripción y prompt para generador en
`presentador/prompts.md`; la manopla se descartó). Claude lo hizo en Three.js: tejido de punto dibujado en canvas
(`src/rombo/texturas.ts`), cabeza = talón y mandíbula = punta en petróleo liso, ojos de botón distintos, cejas de
estambre, corbata diminuta, parche zurcido y pelusas (`src/rombo/Rombo.tsx`). Solo boca, cabeceo y temblor "en dos".
Prueba sola: `render-rombo.mjs` (`RomboPrueba`).

## Prueba de video normal: "la letra chiquita" (2026-12-10)

Una noticia sola, ~30 s, en dos versiones con la misma voz y los mismos objetos: **sin presentador**
(`LetraChiquitaSin`, objetos sobre el escritorio y rótulo arriba) y **con Rombo** (`LetraChiquitaRombo`, objetos en
una pantalla a su lado; la boca sigue los tiempos por palabra). Noticia: recomendaciones de Profeco para el Cyber
Monday (fuente del piloto; ya caducó, solo prueba). Guion en `episodios/prueba-letra-chiquita/`. Voz de prueba de
Windows (Sabina) con `voz-windows-palabras.ps1` del estudio; `audio-letra-chiquita.mjs` arma la mezcla a −14 LUFS
(`public/prueba-letra-chiquita/mezcla.wav`) y `src/letra-chiquita/tiempos.json`. Render:
`render-letra-chiquita.mjs --comp <id> --hoja …|--video` → `renders/letra-chiquita/<id>.mp4`.

## Primer video desde cero: "la letra chiquita del aguinaldo" (2026-12-10)

Noticia investigada por Claude en la fuente original: se descargó el PDF vigente de la Ley Federal del Trabajo
(Cámara de Diputados, última reforma DOF 14-05-2026) y se leyeron los artículos 87 y 516; PROFEDET como apoyo. Fuentes
y lo que es comentario en `episodios/aguinaldo/fuentes.md`; guion en `episodios/aguinaldo/guion.md`. ~36 s, voz de
prueba de Windows, mismas dos versiones que la prueba anterior (`AguinaldoSin`, `AguinaldoRombo`) con objetos propios
(`src/aguinaldo/Objetos.tsx`). Audio: `audio-aguinaldo.mjs`; render: `render-aguinaldo.mjs --comp <id> --video` →
`renders/aguinaldo/<id>.mp4`. Vigente hasta el 20/12/2026 (fecha límite de pago).

## Pendiente (lo decide el usuario)

- Presentador (de los 10 títeres del catálogo u otro), nombre del canal, formato, voz y duración.

## Decisiones

- 2026-12-10: entra al repo como proyecto aparte, igual que `resumenes` y `bob-esponja`.
- 2026-12-10: el presentador será un personaje nuevo en 3D; primero un casting para escoger.
