# Canal de resúmenes comentados de Bob Esponja

Canal de videos cortos (Shorts, TikTok, Reels) que **cuentan y comentan capítulos de Bob Esponja** con narración
propia, apoyada en pedazos chicos y capturas del capítulo. Sin presentador en pantalla por ahora: el narrador comenta
en voz. Nombre del canal: _pendiente_.

Es un canal **completamente aparte** de "Acepto*" (`C:\dev\mi-primer-video`), decidido el 2026-11-22. De allá solo se
copió la base técnica: Remotion, los scripts de voz y las skills `narrar` y `revisar-video` (adaptadas).

## Riesgo aceptado

El usuario sabe y acepta que usar clips e imágenes de la serie (Paramount/Nickelodeon) puede traer reclamos de Content
ID, videos bloqueados, strikes o que YouTube/TikTok nieguen la monetización por "contenido reutilizado". El 2026-11-22
decidió hacer **resúmenes comentados de capítulos**, que es el formato con más riesgo de todos; lo sabe y lo acepta. Por
eso:

- **Nunca mezclar con "Acepto*"**: ni assets, ni logos, ni personajes (Diego, Pixel), ni la voz Mem, ni cuentas de
  redes. Si este canal cae, cae solo.
- No dar por hecho que se va a monetizar.

## Reglas del formato (no negociables)

- **Se entiende sin ver la pantalla.** El guion cuenta el capítulo con palabras propias y se tiene que entender solo
  escuchando la narración. Los clips solo dan contexto visual.
- **Pedazos chicos y cortados**: clips de 2–4 s, recortados, con zoom o marco, y capturas fijas. Entre clip y clip se
  corta (a otro clip o a una captura); nunca escenas completas ni tramos largos seguidos del capítulo.
- **Comentario propio**: 3–5 frases de opinión, chiste o dato curioso por video (marcadas `comentario: true`) y una
  pregunta al final para los comentarios. Es lo que más separa el video de un "contenido reutilizado".
- **Gancho (2026-11-24)**: la primera frase plantea el conflicto o la transformación y **guarda el desenlace**, como
  "¿Qué pasa si Plancton fotocopia a Bob Esponja… más de trescientas veces?" o "Bob Esponja termina con doscientos
  cincuenta y ocho caracoles en su casa. Y todo empezó con uno." Nunca dar la respuesta ("Spoiler: mil") ni frases
  vacías ("no vas a creer lo que pasa").
- **Dato curioso (2026-11-24)**: va **a la mitad** del video, no al final, y es sencillo: algo de ciencia o biología
  (la amiba se divide para crecer, los caracoles…) o algo especial que pasa dentro del capítulo. **No** datos de
  producción (estrella invitada, título original, fechas, audiencia). Sigue llevando fuente.
- **Cierre**: después del desenlace, una sola frase de remate que cierre el gancho y la pregunta para comentarios.
  Nada de explicaciones largas después del resultado.
- **Lenguaje natural**: español mexicano relajado, con un toque irónico de Generación Z solo en el tono, sin jerga
  ("la neta", "red flag"…) ni frases de manual ("apto para restaurantes"). Si no se sabe cómo se llama algo en el
  doblaje latino (un personaje secundario, un objeto con nombre), se describe sin nombrarlo.
- **Cero audio original** de la serie: ni voces ni efectos. **Excepción de música (decisión del usuario, 2026-11-24):**
  pidió usar de fondo un bucle de ~5 s de la música de cierre de la serie (versión "slowed + reverb" que bajó de
  YouTube), sabiendo que la música es lo que más detectan Facebook/YouTube/TikTok (puede silenciar o bloquear el video).
  Los 5 videos hechos antes de esa fecha usan la música propia.
- **Sin presentador en pantalla (por ahora)**: el 2026-11-22 se probó un buzo animado sobrepuesto y no convenció; se
  quitó. Los comentarios los dice el narrador y sus subtítulos van en otro color (verde agua). Si se retoma un
  presentador, debe ser diseño propio: no un personaje de la serie, ni la cara de una persona real, ni copiado de memes.
  El boceto quedó en `src/shared/Buzo.tsx` (sin usar).
- **Voz propia**: nunca clonar ni imitar la voz del narrador francés de la serie ni de ningún actor de doblaje.
  **Desde el 2026-12-09 (decisión del usuario) la voz se genera como en los demás canales: Qwen3-TTS local con la
  referencia plancton** (`herramientas/chatterbox/referencia/plancton_ref.wav`), con `npm run voz -- <video> <IdVoz>
  --rate 0` (`scripts/voz-plancton.cjs`, copiado de `resumenes`; escribe `.wav`). Ya no se usa ElevenLabs: los videos
  hechos antes (voz Enrique Mondragón, `.mp3`) se quedan así y su script quedó como `npm run voz:elevenlabs`.
- **Trabajo pesado en el laptop con tarjeta (2026-12-09, pedido del usuario)**: voz y renders van al laptop (ver CLAUDE.md
  raíz), no a esta PC. Copia de Bob en `~/bob-esponja` (solo lo que pide cada video; `npm ci` hecho). Voz:
  `QWEN_DEVICE=cuda` con `~/qwen3tts/narrar_cinta_qwen.py` y `~/ref/plancton_ref.wav`, luego `npm run voz -- … --importar`
  aquí. Render con `--concurrency=8` (~4 min un video de 1:12). **Candado acordado con `resumenes`**: antes de usar la
  tarjeta o renderizar, `(set -o noclobber; echo bob-esponja $(date +%H:%M) > ~/gpu.lock)`; si existe, esperar; borrarlo
  al terminar.
- **Datos verificados**: todo dato curioso que se mencione lleva al menos una fuente confiable (wiki de la serie con
  referencias, entrevistas, notas de prensa). Si es rumor o teoría de fans, se dice que lo es.

## Formato del video (propuesta inicial)

- Vertical 1080x1920, 30 fps, **alrededor de 1:30** (los Shorts aceptan hasta 3 min). Unas 200–230 palabras de
  narración.
- Gancho en los primeros 2 s → el capítulo contado y comentado → remate o pregunta para comentarios.
- **Arriba, el nombre del episodio con una ligera variación** ("Espátula malvada" → "LA ESPÁTULA MÁS MALVADA"),
  no el nombre exacto, y sin subtítulo tipo "Temporada 9 · resumen comentado".
- **Formato difuminado (2026-12-09, a pedido del usuario: "como los resúmenes de Alejo")**: el capítulo a todo lo
  ancho entre y 330–1510, **sin estirar** (se recorta de los lados), y arriba y abajo la misma toma difuminada con
  bordes fundidos; sin tarjeta ni fondo de mar. Título calcomanía arriba, subtítulos encima de la parte de abajo del
  capítulo, comentarios en etiqueta verde agua, bucle de la música de cierre. Es `src/shared/ResumenDifuminado.tsx`;
  primera prueba `PerlitaDifuminado` (`out/pruebas/plantilla/perlita-difuminado.mp4`). Segunda prueba, también del
  2026-12-09: `PerlitaNarrada` (`src/videos/perlita-narrada/`), mismo capítulo con humor dentro de la narración, frases
  encadenadas y reacciones del narrador en primera persona (tomado de un canal de resúmenes de series, sin jerga ni
  audio original); 1:33. **El 2026-12-10 el usuario prefirió la narración de antes** (frases cortas, humor solo en
  los comentarios): sintió que con la voz sintética ese estilo de narrador con personalidad no funciona. Los guiones
  siguen como `perlita`; `perlita-narrada` queda solo como prueba. Lo de abajo (tarjeta, mar,
  estirado) es el formato anterior y solo lo usan los videos ya hechos.
- **El episodio a todo lo ancho** (y 340–1240): se recorta ~10 % de cada lado y se estira un poco hacia abajo (~20 %).
  El usuario acepta que los personajes se deformen un poco a cambio de que el episodio ocupe más pantalla.
- Fondo propio: degradado azul de mar con rayos de luz y burbujas (le gustó al usuario).
- **Estilo vivo, no de presentación** (2026-11-24, el usuario lo sentía "plano, como PowerPoint"): luces de agua que se
  mueven, algas meciéndose abajo, burbujas en tres capas (algunas grandes por delante, en las orillas); el episodio en
  una tarjeta redondeada que flota y se mece; cada corte entra con golpe de zoom y destello; título tipo calcomanía
  (contorno grueso, inclinado); subtítulos con contorno y los comentarios dentro de una etiqueta verde agua inclinada.
- **Música de fondo propia**, generada con código (`npm run fondo` → `public/musica/fondo-mar.mp3`): acordes suaves,
  oleaje, burbujas y punteo tipo ukulele, ~19 dB debajo de la voz. La música de la serie tiene derechos (no existe
  versión "sin copyright"), y las pistas libres de Kevin MacLeod no le gustaron al usuario.
- **Bucle de la música de cierre** (ver la excepción arriba): `Creditos bob esponja.mp3` (raíz, no se versiona) →
  `npm run bucle -- "Creditos bob esponja.mp3" out/pruebas/musica/creditos-bucle.wav --desde 2 --largo 4.8` → bucle
  de 4.8 s a −30 LUFS (el usuario lo fue recortando a oído desde 5.04 s), copiado a `public/musica/creditos-bucle.wav`
  para los videos. `scripts/bucle-musica.cjs` sirve para cualquier pista: busca el punto de unión más parecido al
  inicio y funde 40 ms.
- Subtítulos debajo del episodio, dentro de x 60–920.
- Zonas seguras: nada importante arriba de y = 220, abajo de y = 1500, ni a la derecha de x = 920 de media pantalla
  hacia abajo (botones de la app).

## Material de la serie

- Episodios completos en `originales/`; de ahí se cortan los clips. Fuera de `public/` para que Remotion no los copie
  en cada render. Nombre sugerido: `T01E05-nombre-del-capitulo.mp4`.
- Los clips van en `public/clips/` y las capturas en `public/imagenes/`.
- Nada de esto se versiona (está en `.gitignore`): no es nuestro y pesa. Lo consigue el usuario.

## Estado

Código de cada video en `src/videos/<video>/`: `script.ts` (guion, fuentes y marcas de tono), `tomas.json` (segundo
del episodio de cada clip o captura), `publicar.json` (títulos, descripción, hashtags) y el componente.

**Todo organizado, nada suelto en `out/`** (el usuario lo pidió el 2026-11-25):
- `out/capitulos/<video>/` — lo que se publica, junto: `video.mp4`, `miniatura.png` y `publicar.md`. Los renders y las
  miniaturas se generan **directo aquí**, nunca sueltos en `out/`.
- `out/pruebas/` — todo lo que no se publica: `voces/` (muestras de voz), `musica/` (pistas probadas y el bucle),
  `plantilla/` (vistas previas), `revision/` (fotogramas de revisión), `versiones-viejas/`.

Capítulos hechos (T9):
- `espatula-malvada` — "La espátula más malvada" (1:32, voz natural). Primer video; el usuario lo subió a Facebook.
- `fotocopiado`, `librito-amarillo`, `vendida` — los siguientes 3 (voz animada).
- `que-come-patricio` — "¿Qué tanto come Patricio?" (1:28, voz animada).
- `mascota-plancton` — "La mascotita de Plancton" (1:29). Primero con la plantilla viva y el bucle de la música de
  cierre (`musica` en `ResumenComentado`, volumen 0.6).
- `santuario` — "¡Santuario de caracoles!" (1:30), mismo formato.
- `erizo` — "¡Iiih, un erizo!" (1:37). Primero con las reglas nuevas (gancho sin respuesta, dato de biología a la mitad).
- `tiburones`, `gimnasio`, `juguete-gary`, `manchas`, `galleta`, `perlita` — 6 más (2026-11-26), mismo formato.
  `galleta` trae marca de agua de otra página desde el minuto 6 (avisado en su `publicar.md`).
- **2026-12-10 (pedido del usuario): todos rehechos en formato difuminado** con voz plancton, guiones alargados a
  ~270–290 palabras (~1:30) y miniatura nueva (`PortadaDifuminada`). Las versiones anteriores (video, miniatura,
  publicar) están en `out/pruebas/versiones-viejas/<video>/`. `espatula-malvada` no se tocó (ya está publicado).
- **11 nuevos (2026-12-10)**, mismo formato: `parachoques`, `defensa`, `laguna`, `sesion`, `instructor`, `mas-uno`,
  `ejecutivo`, `juego-patricio`, `pesadilla-arenita`, `naufragos` (marca de agua de otra página, avisado) y `diente`.
- 2026-12-10: a `santuario` se le quitó la frase f18 (dato de producción: estrella invitada, persona real), que venía
  de antes de la regla del 2026-11-24; voz y render nuevos, 1:21.

Flujo difuminado (desde 2026-12-10), todo pesado en el laptop:
1. `script.ts`, `tomas.json`, `id.txt`, `publicar.json` (con `portada: {segundo, arriba, abajo}`) y `npm run tomas`.
2. `node scripts/nuevo-difuminado.cjs <video>` crea `<Id>Difuminado.tsx`; tras la voz,
   `node scripts/registrar-difuminado.cjs <video…>` lo registra en `src/Root.tsx`.
3. `powershell -File scripts/laptop/lote.ps1 -Videos a,b [-SoloVoz|-SoloRender]`: voz plancton y render en el laptop
   (con el candado), trae `out/capitulos/<video>/video.mp4` y mueve lo anterior a `versiones-viejas`.
4. Miniatura: `npx remotion still PortadaDifuminada out/capitulos/<video>/miniatura.png --props=<archivo.json>`
   (`{imagen:"imagenes/<video>/portada.jpg", arriba, abajo, x, y, zoom}`), más `miniatura.jpg`.
5. `npm run empaquetar -- <video>`; revisar con `npm run medir` y una hoja cada 4 s (`npm run fijos -- --video …`).

El flujo de abajo es el del formato anterior:

Flujo de un video nuevo:
1. `npm run hojas -- "<episodio.mp4>" <carpeta>` — hojas de fotogramas (cada 3 s) para recorrer el capítulo.
2. Verificar la trama y los datos en la wiki (Encyclopedia SpongeBobia) y anotar las fuentes en `script.ts`.
3. Escribir `script.ts` y `tomas.json`; el usuario aprueba el guion y la cotización.
4. `npm run voz` + `npm run voz:cortar` (skill `narrar`), `npm run tomas -- src/videos/<video>/tomas.json`.
5. Componente de 10 líneas que usa `src/shared/ResumenComentado.tsx` (la plantilla) y registrarlo en `src/Root.tsx`.
6. `npx remotion render <Id> out/capitulos/<video>/video.mp4`, `npm run master -- out/capitulos/<video>/video.mp4`
   y `npm run revisar:frases -- <Id> out/capitulos/<video>/video.mp4 out/pruebas/revision/<video>`.
7. Miniatura **con fondo de mar y tarjeta** (el usuario volvió a preferirla el 2026-11-25; `"completa":true` da la
   versión a pantalla completa): sacar el fotograma a `public/imagenes/<video>/portada.jpg` y
   `npx remotion still Portada out/capitulos/<video>/miniatura.png --props='{"imagen":"…","arriba":"…","abajo":"…"}'`
   (`src/herramientas/Portada.tsx`). Texto corto, sin revelar el final.
8. Títulos, descripción y hashtags en `src/videos/<video>/publicar.json`, y `npm run empaquetar -- <video>`: escribe
   `publicar.md` en la carpeta del capítulo y avisa si falta el video o la miniatura.

Piezas:
- `src/shared/ResumenComentado.tsx` — plantilla del formato (título, episodio, subtítulos, voz y música).
- `src/shared/narration.tsx` — narración por frases + subtítulos palabra por palabra.
- `src/shared/FondoMusical.tsx` + `scripts/generar-fondo.cjs` (`npm run fondo`) — música de fondo propia.
- `scripts/cortar-tomas.cjs` (`npm run tomas`), `scripts/hojas-episodio.cjs` (`npm run hojas`).
- `scripts/generar-toma.mjs` (`npm run voz`), `scripts/cortar-toma.cjs` (`npm run voz:cortar`),
  `scripts/masterizar-audio.cjs` (`npm run master`, −14 LUFS). Ver la skill `narrar`.
- `src/shared/estimar.ts` — tiempos estimados para probar un video antes de generar la voz.
- `src/Plantilla.tsx`, `src/shared/Buzo.tsx` — bocetos viejos, sin usar.

## Pendiente

1. Nombre del canal.
2. Ver cómo le va al primer video en Facebook antes de hacer muchos más.
