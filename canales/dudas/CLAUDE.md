# Canal dudas

**Preguntas tontas que casi todos nos hemos hecho y casi nadie ha investigado** ("¿por qué el pan cae del lado de la
mantequilla?", "¿a dónde se va la luz cuando apagas el foco?"), contestadas con datos ciertos. Animación 3D de
caricatura en tercera persona, hecha en código (Remotion + Three.js), con **el mismo protagonista en todos los
videos: Tilo**. Vertical para Shorts, TikTok y Reels, en español de México. Las reglas generales del estudio (equipo,
pasos, monetización, reglas para todos los canales) están en el [`CLAUDE.md` del estudio](../../CLAUDE.md); aquí va
solo lo de este canal.

- **Biblia** (estilo y Tilo): [`biblia/estilo.md`](biblia/estilo.md).
- **Ideas**: [`videos/ideas.md`](videos/ideas.md).
- **Registro**: [`registro.md`](registro.md).
- **Videos**: [`videos/<video>/`](videos/) (fuentes, guion y documentos); plantilla en
  [`videos/_plantilla/`](videos/_plantilla/).

## Estilo

Caricatura 3D limpia, de colores planos y contorno negro (como un juguete de vinil animado), con cámara en **tercera
persona** que sigue a Tilo. El mundo es un diorama de casa y ciudad normal, y cuando llega la explicación **el mundo se
vuelve el pizarrón**: el tiempo se congela, aparecen flechas, medidas y diagramas dibujados dentro de la escena 3D, y
Tilo camina entre ellos. La firma visual es **el remolino de Tilo**: se enrosca en un **?** cuando le entra la duda y
se endereza en un **!** cuando entiende. El detalle va en la biblia.

## Formato (provisional mientras se hacen las pruebas)

- Vertical 1080×1920 a 30 fps.
- Duración: 45–70 s.
- Estructura:
  1. **La duda** (0–4 s): Tilo en una situación cotidiana; pasa la cosa tonta; el remolino se hace **?** y la
     pregunta aparece escrita. Es el gancho.
  2. **La investigación**: el tiempo se congela o el mundo cambia de escala y Tilo entra a la explicación (camina
     sobre el pan, se encoge dentro del foco, se para junto a una regla gigante). Un dato por tramo, siempre ligado a
     lo que se ve.
  3. **La respuesta**: el dato que contesta, con un sello de dato grande. El remolino se hace **!**.
  4. **Remate**: Tilo usa lo que aprendió y algo le sale mal o raro (comedia física, sin palabras). Sin pregunta A/B,
     sin "sígueme", sin frase fija de cierre.
- Texto en pantalla: la **pregunta** del video escrita al inicio (grande, arriba); subtítulos palabra por palabra en
  el tercio bajo; **sellos de dato** (número con unidad) dibujados como pizarrón dentro de la escena.

## Voz

- **Narrador en tercera persona**, presente, español de México, tono de amigo que sabe cosas raras y se ríe un poco de
  Tilo (con cariño). Frases cortas, números dichos como se dicen. Explica sin tecnicismos; si usa uno, lo traduce.
- **Tilo no habla**: hace sonidos (un "¿mm?", un "¡oh!", quejidos, risas cortas) sintetizados, sin palabras. Así el
  personaje es igual en todos los videos y no depende de un actor.
- **Voz del narrador**: plancton (`herramientas/chatterbox/referencia/plancton_ref.wav`) con
  `herramientas/qwen3tts/narrar_cinta_qwen.py`. Respaldo: Windows (Sabina).
- **Voz publicada**: plancton (diseño del usuario; "plancton" es solo el nombre del archivo). Nunca clonar ni imitar a
  una persona real sin permiso.
- **Música**: un motivo corto propio de caricatura (marimba o pizzicato sintetizado) bajo la voz; silencio de golpe
  cuando se congela el tiempo. Ver "Pendiente".

## Datos ciertos

- Cada dato dicho o escrito sale de **`videos/<video>/fuentes.md`** (dato, enlace, fecha de consulta; mejor dos
  fuentes para el dato que contesta la pregunta).
- Si las fuentes no coinciden, se redondea o se dice "unos". Si la ciencia no está cerrada, se dice ("todavía se
  discute; la idea más aceptada es...").
- Los mitos se pueden mostrar, pero el narrador dice claro que son mitos.

## Nunca

- Inventar o exagerar un dato, o contestar con un mito.
- Marcas, logos, empresas, productos reconocibles o personas reales (regla del estudio).
- Cambiar el diseño de Tilo de un video a otro (ver biblia: colores, proporciones, remolino).
- Que Tilo hable con palabras, o que el narrador se burle de quien hace la pregunta.
- Comedia que invite a imitar algo peligroso (fuego, electricidad, alturas).
- Look de `liminal` (VHS, OSD) o de `pocos` (primera persona, cámara de casco).

## Para el equipo en este canal

- **`guion`**: elige de [`videos/ideas.md`](videos/ideas.md); entrega `videos/<video>/fuentes.md` **antes** del
  guion y luego `guion.md` con la plantilla: situación cotidiana, cómo entra Tilo a la explicación, sellos de dato,
  remate físico, línea de tiempo con narrador N#, sonidos de Tilo T# y estado del remolino (normal / ? / !).
- **`animacion`**: motor de caricatura del canal (ver "Código"). Tilo siempre se arma con `tilo/` sin cambiarlo; lo
  nuevo de cada video es el lugar, los objetos, la cámara y la actuación.
- **`sonido`**: voz de cada frase (plancton con Qwen, rates 0–2), `palabras.json` con el formato de `liminal/cliente-detras`;
  sonidos de Tilo sintetizados (siempre la misma "voz" de Tilo: mismos timbres y tono), efectos de caricatura
  (pasos, golpes, *whoosh*, "congelado" del tiempo), motivo musical propio; mezcla a −14 LUFS.
- **`revision`**: cuadros de la duda, la entrada a la explicación, cada sello, la respuesta y el remate. ¿Cada dato
  está en `fuentes.md`? ¿Tilo se ve igual que en la biblia? ¿Se leen pregunta, sellos y subtítulos fuera de la
  interfaz de Shorts?

## Código de este canal

- Composiciones en `src/dudas/<video>/`, registradas en `src/Root.tsx` con nombres que empiecen por `Dudas`.
- **Motor de caricatura** (nuevo, no es el de `liminal` ni `pocos`): sombreado plano por bandas (*toon*), contorno
  negro, luz de estudio cálida, cámara en tercera persona con cuadros clave, y **Tilo** como pieza aparte con su
  esqueleto, caminado, expresiones y remolino. Lo arma `animacion` en el primer video (`src/dudas/pan-tostado/`);
  `tilo/` y `motor/` se copian igual a cada video nuevo (no se importan entre videos, para no cambiar videos hechos).
  Lo técnico que sirva (karaoke, carga de `palabras.json`, render en Remotion) se copia de `src/pocos/aerogenerador/`.
- Sonido: `scripts/dudas/sonido-<video>.cjs`, entrada `sonido:<video>` en `package.json`; audio en
  `public/audio/dudas/<video>/`.
- Render (en segundo plano):
  `npx remotion render <Composicion> canales/dudas/out/<video>/<video>.mp4 --gl=angle --concurrency=1 --timeout=240000`.

## Videos

| Video | Qué es | Render |
|---|---|---|
| Pan tostado | Primera prueba: ¿por qué el pan cae del lado de la mantequilla? | `canales/dudas/out/pan-tostado/pan-tostado-v3.mp4` (62.6 s; versión vigente) |
| Luz apagada | ¿A dónde se va la luz cuando apagas el foco? | `canales/dudas/out/luz-apagada/luz-apagada.mp4` (62.6 s; prueba, sin visto bueno) |

## Decidido

- 2026-11-30: se abre el canal `dudas`: preguntas tontas con respuesta verificada, animación de caricatura 3D en
  tercera persona, **mismo protagonista en todos los videos** (el usuario dio libertad creativa para lo demás).
  Propuesta de la sesión principal, a confirmar: Tilo, narrador en tercera persona, Tilo sin palabras.
- 2026-12-01: la voz de prueba del narrador es **plancton**. No decide la voz publicada.
- 2026-12-02: al usuario le gustó mucho más el **ritmo** de la versión 2 del pan tostado que el de la 1 ("muy pausado").
  Referencia para los siguientes: voz desde el primer segundo, frases corridas y con intención, huecos cortos (la voz
  ocupa ~3/4 del video), base rítmica suave en la explicación y subtítulos de un renglón. No aprueba
  todavía la publicación.
- 2026-12-02: la voz de la versión 2 se sentía apresurada en partes y el usuario no pidió acortar el video: la voz va a
  **velocidad natural**, la **animación se ajusta a la voz** (no al revés) y la duración se mantiene en **~1 minuto**; no
  se cambia la duración sin preguntarle.
- 2026-12-02: el usuario dio por buena la voz y el ritmo de la **versión 3** del pan tostado. No decide la publicación.
- 2026-12-02: el usuario confirmó que la voz **plancton es diseño suyo** y no imita a nadie ("únicamente tiene
  ese nombre"). Este canal se **publica con plancton**: excepción a la preferencia de voz humana del estudio.

## Pendiente (lo decide el usuario)

- **Nombre público** del canal (la carpeta es `dudas`) y si el protagonista se queda como **Tilo**.
- **Formato y duración**: vertical de 45–70 s es provisional.
- **Música**: motivo propio sintetizado en la prueba; decidir después.
