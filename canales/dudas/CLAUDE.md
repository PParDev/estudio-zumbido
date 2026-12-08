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

## Formato (aprobado por el usuario el 2026-12-05)

- Vertical 1080×1920 a 30 fps.
- Duración: **~1:30 (90 s)** desde 2026-12-04 (ver "Decidido"). No es estirar: más pasos de la explicación, más
  datos verificados y más momentos de Tilo.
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
  cuando se congela el tiempo. Aprobada el 2026-12-05; cada video escribe su propio motivo (nunca el de otro).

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
  remate físico, línea de tiempo con narrador N#, sonidos de Tilo T# y estado del remolino (normal / ? / !). Para
  ~90 s: más pasos de la explicación y más datos (cada uno en `fuentes.md`) y más momentos de Tilo, no frases de
  relleno. Revisa que situación, lugar, secuencia y remate no se parezcan a los de otro video (tabla "Videos").
- **`animacion`**: lee el guion, [`src/dudas/_base/MAPA.md`](../../src/dudas/_base/MAPA.md) y
  [`CATALOGO.md`](../../src/dudas/_base/CATALOGO.md); no lee el código de la base ni de otros videos. Importa la base
  (motor, Tilo, textos, pizarrón, piezas) y construye lo propio del video: lugar, objetos, cámara, actuación y remate.
  Tilo nunca se cambia. Al terminar, propone para el catálogo lo que se repitió.
- **`sonido`**: voz de cada frase (plancton con Qwen, velocidad natural), `palabras.json` y mezcla a −14 LUFS con
  `scripts/dudas/base-sonido.cjs` (narrador, voz fija de Tilo, efectos, instrumentos y master; uso en su encabezado,
  efectos en el catálogo). La **música es de cada video**: motivo, tonalidad y compás propios.
- **`revision`**: cuadros de la duda, la entrada a la explicación, cada sello, la respuesta y el remate. ¿Cada dato
  está en `fuentes.md`? ¿Tilo se ve igual que en la biblia? ¿Se leen pregunta, sellos y subtítulos fuera de la
  interfaz de Shorts?

## Código de este canal

- Composiciones en `src/dudas/<video>/`, registradas en `src/Root.tsx` con nombres que empiecen por `Dudas`.
- **Base del canal** (`src/dudas/_base/`, desde 2026-12-04): motor de caricatura (*toon* por bandas, contorno negro,
  congelado del tiempo, gis), **Tilo** (idéntico en todos los videos), cámara, textos (pregunta y subtítulos),
  `crearVideo`, pizarrón con sellos de dato, anclas de Tilo y piezas sueltas. Para animar se lee
  [`MAPA.md`](../../src/dudas/_base/MAPA.md) y [`CATALOGO.md`](../../src/dudas/_base/CATALOGO.md); ejemplo mínimo
  y todas las piezas en `vitrina.tsx`. Los videos nuevos **importan** la base (no copian `motor/` ni `tilo/`).
  Sonido: `scripts/dudas/base-sonido.cjs`.
  - Lo que usa un video terminado no se cambia: una pieza mejor entra con otro nombre; el motor solo crece.
  - Al terminar un video, lo que se repitió entra al catálogo (con "Salió de"). Nada de lugares completos,
    secuencias de cámara, músicas ni guiones.
  - `pan-tostado`, `luz-apagada` y `nube` se quedan con su propia copia y no se cambian. Comprobado el 2026-12-04:
    `nube` armado sobre la base dio cuadros idénticos byte por byte (23 a 400 px, 4 a 1080 × 1920), y las mezclas de
    `nube` y `luz-apagada` con `base-sonido.cjs` salieron idénticas.
- **Que no parezca plantilla** (regla, 2026-12-04): la base es solo técnica. Cada video lleva su **propia situación,
  lugar, puesta en escena (cámara, actuación de Tilo, cómo entra a la explicación), música y remate**, y nunca repite el
  guion, el lugar ni la secuencia de otro. Lo que se repite entre videos es lo que hace reconocible al canal (Tilo, su
  remolino, el congelado, el gis, la voz), no la forma de cada video: ni el mismo orden de tomas, ni el mismo tipo de
  remate, ni frases fijas. Antes de animar, `guion` y la sesión principal comparan con la tabla "Videos".
- Sonido: `scripts/dudas/sonido-<video>.cjs` sobre `base-sonido.cjs`, entrada `sonido:<video>` en `package.json`;
  audio en `public/audio/dudas/<video>/`.
- Render (en segundo plano):
  `npx remotion render <Composicion> canales/dudas/out/<video>/<video>.mp4 --gl=angle --concurrency=1 --timeout=240000`.
- Revisar con hojas: `npm run fijos -- <Composicion> <t1> <t2> …` (o `--video <mp4>`); volumen con
  `npm run medir -- <archivo>` (ver el `CLAUDE.md` del estudio).

## Videos

| Video | Qué es | Render |
|---|---|---|
| Pan tostado | Primera prueba: ¿por qué el pan cae del lado de la mantequilla? | `canales/dudas/out/pan-tostado/pan-tostado-v3.mp4` (62.6 s; aprobado el 2026-12-05, se queda de ~1 min) |
| Luz apagada | ¿A dónde se va la luz cuando apagas el foco? | `canales/dudas/out/luz-apagada/luz-apagada.mp4` (62.6 s; aprobado el 2026-12-05, se queda de ~1 min) |
| Nube | ¿Cuánto pesa una nube? | `canales/dudas/out/nube/nube.mp4` (62.0 s, −14.02 LUFS; aprobado el 2026-12-05, se queda de ~1 min). Detalles vistos en la revisión, que el usuario aprobó así: sello `30 m por hora` cortado a la derecha (33.5–38 s); revisar en el render el pellizco (1.3–3 s), `½ gramo` (18–20 s), Tilo casi parado al esperar (31–35 s), letrero chico de la balanza (42.9–44 s), Tilo tapa elefantes (27–28 s) y subtítulos sobre la báscula (61–62 s) |
| Dedos arrugados | ¿Por qué se arrugan los dedos en el agua? Primero de ~1:30 y primero sobre la base | `canales/dudas/out/dedos-arrugados/dedos-arrugados-v3.mp4` (94.1 s, −14.03 LUFS, −1.28 dBTP; v1 y v2 se quedan en la carpeta). **Estado**: v3 aprobada por el usuario el 2026-12-05 ("me gusta así"); lo de "Qué falta" queda así salvo que pida cambios. La v1 tenía pies descalzos metidos en la cara de Tilo (error de `vestirParaTina`), Tilo diminuto en la yema y cuadros negros al inicio; la v2 los corrigió y la v3 deja el sello `NERVIOS` ~2 s en pantalla (antes < 1 s). **Qué falta**: la cabeza de Tilo tapa el poro al asomarse (46–48 s); el dedo toca el cachete muy abajo (8 s); el remolino erizado del final se ve alto con la cámara cerca (90–92 s); `12 %` dura ~2 s; la silueta de "palmas y plantas" entra ~1 s después de que la voz lo dice (60.7 s); tiempos de "1936", "doce por ciento" y "cuarenta personas" estimados |
| Luna | ¿Por qué no se cae la Luna? Sí se está cayendo y nunca le atina (patio al atardecer, Tilo crece, cañón de gis, remate en bumerán) | `canales/dudas/out/luna/luna-v2.mp4` (94.2 s, −14.02 LUFS, −1.27 dBTP; la v1 se queda en la carpeta). **Estado**: prueba v2, espera que el usuario la vea. La v1 tenía la explicación del cañón (38–54 s) tapada por la Tierra y a Tilo de espaldas en momentos clave; la v2 los corrigió. **Qué falta**: la montaña de gis se ve chiquita, junto a la boca de Tilo, y en 50–52 s su nariz toca el globo; Tilo de espaldas en 22 s y de lado en 31–32, 55–56, ~72 y 77–80 s; las `E` del sello `SIEMPRE CAE` parecen `Ξ`; tiempos de "trescientos ochenta y cuatro mil", "treinta" y "ocho" repartidos dentro de la cifra (estimados) |
| Cielo | ¿Por qué el cielo no es morado? El aire dispersa más el violeta, pero el sol manda poco y el ojo casi no lo ve (banqueta de una cerrada, rayo de sol congelado, prisma, remate: Tilo se borra del dibujo y queda nube) | `canales/dudas/out/cielo/cielo-v2.mp4` (95.9 s, −14.02 LUFS, −1.28 dBTP; la v1 se queda en la carpeta). **Estado**: prueba v2, espera que el usuario la vea. La v1 tenía `700 nm` metido en Tilo, a Tilo tapando la ventana de la Luna, rectángulos blancos en las orillas (70–82 s) y a Tilo cortado (50 y 70 s). **Qué falta**: Tilo de espaldas en 22 s (empuja el prisma) y chiquito de espaldas en 43.7–44.8 s; barre casi corriendo (45.2 s); subtítulos sobre los vasitos (69.5–73 s); la migaja violeta casi no se ve y el remolino roza `sensible al violeta` (64–66 s); Tilo hincado visto muy desde arriba (57–60 s); en el remate cenital (84–90 s) se le ve poco la cara; el gesto "! que se dobla en ?" quedó como cambio directo |
| Caracol | ¿Se oye el mar en un caracol? Es mito: el hueco hace sonar el ruido de alrededor (sala con librero, "¡shh!" que congela y deja el cuarto callado, aros de ruidos, remate: olas de arroz en una charola) | `canales/dudas/out/caracol/caracol-v2.mp4` (95.3 s, −14.01 LUFS, −2.51 dBTP; la v1 se queda en la carpeta). **Estado**: prueba v2, espera que el usuario la vea. La v1 tenía el caracol tapándole el ojo (1–2.5 s) y la boca (17.5–20 s) a Tilo, y un letrero cortado en 54 s. **Qué falta**: en 1.5 s el caracol todavía roza el ojo de lado; la toma de la ventana (6.9–9 s) no se lee como azoteas; el sacudido del caracol y el polvo (19.5–24 s) se leen poco; Tilo cortado a la izquierda a media vuelta de cámara (54 s); el vaso queda separado de la cabeza (59–63 s); subtítulos sobre los aros chiquitos (75–77 s); la ola de arroz (87 s) se ve como montón; Tilo chico en el general final (92–95 s) |
| Hielo | ¿Por qué flota el hielo? El agua crece ~9 % al congelarse (mesa de picnic en un parque, mantel que se voltea y se vuelve pizarrón, hojas desplegables, remate: vaso al borde que no se derrama… hasta que le echa otro hielo) | `canales/dudas/out/hielo/hielo.mp4` (98.9 s, −14.02 LUFS, −5.53 dBTP). **Estado**: prueba v1, espera que el usuario la vea; antes del render se corrigieron objetos que tocaban la cara de Tilo (85–91 s) y el remate que no se leía. **Qué falta**: dura ~99 s (la voz salió más larga); el cartel de `4 vecinos` se queda vacío (~46 s); `0 gotas` sale cortado a la derecha (82 s) y la banca cruza las piernas de Tilo (78–82 s); en "hasta que le echó otro" (94.5 s) Tilo sale de espaldas y el ! que se derrite casi no se ve; el chorrito es una gota chica; cabeza cortada a la izquierda (85 s) |
| Cebolla | ¿Por qué la cebolla te hace llorar? Al romperse sus cajitas, dos enzimas arman un gas que pica y el ojo se lava (puesto de verduras con toldo, la cortina metálica que se baja y es pizarrón por dentro, remate: ping-pong de gas con el aventador y llega un huacal de cebollas). Sin cuchillos; la marchanta no tiene cara | `canales/dudas/out/cebolla/cebolla-v2.mp4` (92.0 s, −14.03 LUFS, −1.28 dBTP; la v1 se queda en la carpeta). **Estado**: prueba v2, espera que el usuario la vea. La v1 tenía el tazón tapándole la boca a Tilo (5–7 s), cebollas estiradas como rayas moradas que le cruzaban la cara (89 s) y los brazos de la marchanta como troncos. **Qué falta**: Tilo chico en el general del congelado (10.6–12 s); la maquinita 1 chica (28–32 s); el remolino toca el dibujo del ojo (57–65 s); el pizarrón queda tapado a la derecha por el faldón y el mostrador; el aventador se ve de canto (82–86 s); de la marchanta solo se ven los brazos; Tilo chico en el general final (90–92 s); caen pedacitos de cebolla al piso desde 90.1 s |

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
- 2026-12-04: el usuario decidió producir este canal. **Duración nueva: ~1:30 (90 s)**, para explicar más detalles: no
  es estirar ni rellenar, sino más pasos de la explicación, más datos verificados y más momentos de Tilo.
- 2026-12-04: **base reutilizable** del canal en `src/dudas/_base/` y `scripts/dudas/base-sonido.cjs` (como la de
  `pocos`), con la regla **"Que no parezca plantilla"** (ver "Código de este canal").
- 2026-12-05: el usuario confirmó su visto bueno ("por todo lo demás le doy el visto bueno"): **aprueba los 3 videos**
  (Pan tostado v3, Luz apagada y Nube) y lo que estaba pendiente: **Tilo** se queda como protagonista, el **formato**
  (estructura de duda, investigación, respuesta y remate, vertical 1080×1920) y la **música** sintetizada propia.
- 2026-12-05: los 3 videos viejos **se quedan como están** (~1 min, con su propio código); la duración de ~1:30 vale
  desde el siguiente video, que se hace sobre la base.
- 2026-12-05: **dedos-arrugados** es el primer video de ~1:30 y el primero armado sobre la base (modo prueba). La sesión
  principal cambió el cierre N13 a "Agarre: buenísimo. Puntería… todavía no." para no repetir "todavía se discute" de
  N12.
- 2026-12-05: en el gis de `dedos-arrugados` no hay `á` ni `ñ`: el sello chico de `0 arrugas` dice `nervio cortado` (la voz dice "dañado"; las dos cosas están en `fuentes.md`, D4) y `12 %` va sin "más rápido" (lo dice la voz).
- 2026-12-05: el usuario aprobó la **v3 de dedos-arrugados** ("me gusta así"), con los detalles anotados en la tabla "Videos".
- 2026-12-05: **luna** (modo prueba) en este mismo chat, a pedido del usuario ("puedes continuar haciendo más"), porque desde Remote Control este chat no puede abrir otro. La voz no nombra a Newton ("un científico"), por la regla de nada de personas reales; está en `fuentes.md`.
- 2026-12-06: **cielo** (modo prueba) en este mismo chat, a pedido del usuario ("puedes hacer otro video"). Se eligió sobre la de los pájaros en los cables por la regla de no invitar a imitar con electricidad. La sesión principal quitó de N11 "un poquito se pierde allá arriba" (D11, una sola fuente) y de N12 "la más grande" (las fuentes no dicen qué causa pesa más).
- 2026-12-06: el usuario pidió "dejar unos 3 más en cola" y dio libertad para decidir mientras no está ("cualquier cosa acepto"). Se hicieron **caracol**, **hielo** y **cebolla** (ideas nuevas en `videos/ideas.md`). Decisiones de la sesión principal: en caracol, N12 sin "un poco menos" (una sola fuente); en hielo se quedan las burbujitas (sin llamarlo mito) y `920 g`; en cebolla, sin cuchillo en pantalla y sin el truco del cuchillo.
- 2026-12-03 (chat `estudio · identidad`): **nombre público "¿Y Eso Por Qué?"**. El @ corto probablemente está ocupado: alternativas @yesoporque.tilo o @yesoporquetilo, hashtag propuesto #yesoporquetilo (confirmar al crear las cuentas). Foto de perfil, banner y hashtag en los `publicar.md` siguen pendientes.

## Pendiente (lo decide el usuario)

- **@usuario y hashtag** del canal al crear las cuentas (nombre ya decidido: ¿Y Eso Por Qué?).
- **Tilo en la tina** (dedos-arrugados, 2026-12-05): la prueba lo tapa con espuma hasta los hombros para no decidir su
  ropa (no se ve nunca). Propuesta de `guion`, aceptada por la sesión principal solo para la prueba.
