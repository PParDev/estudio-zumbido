# Canal pocos

**Situaciones reales en las que poca gente ha estado**, vividas en primera persona: la cámara es tu casco y un
narrador te va contando, en segunda persona, lo que estás viendo y lo que casi nadie sabe de ese lugar. Todo es
animación hecha en código (Remotion + Three.js), con datos ciertos y verificados. Las reglas generales del estudio
(equipo, pasos, monetización, reglas para todos los canales) están en el [`CLAUDE.md` del estudio](../../CLAUDE.md);
aquí va solo lo de este canal.

- **Biblia**: [`biblia/estilo.md`](biblia/estilo.md).
- **Ideas**: [`videos/ideas.md`](videos/ideas.md).
- **Registro**: [`registro.md`](registro.md).
- **Videos**: [`videos/<video>/`](videos/) (guion, fuentes y documentos); plantilla en
  [`videos/_plantilla/`](videos/_plantilla/).

## Estilo

Una **cámara de casco moderna**: gran angular con la orilla curvada, cabeceo de quien camina o sube, exposición
automática que se pasa al salir al sol, ruido digital en las sombras, tus manos con guantes cuando agarras algo. No es
VHS ni found footage: es nítido, de hoy, y la sensación es **asombro y curiosidad**, no miedo. El detalle va en la
biblia.

## Formato (provisional mientras se hacen las pruebas)

- Vertical 1080×1920 a 30 fps, pantalla completa (Shorts, TikTok, Reels).
- Duración: lo que pida la situación; para empezar, 60–90 s.
- Estructura:
  1. **Adelanto** (0–2 s): el momento más fuerte (la vista, el vacío, la escotilla abierta) con un dato que
     engancha. Luego la cámara "se apaga" y se enciende al inicio (pitido de encendido, cuadro negro, imagen que
     estabiliza la exposición). Es la firma del canal en lugar del rebobinado de `liminal`.
  2. **El camino**: llegar al lugar con el cuerpo (subir, bajar, ponerse el equipo, cruzar la escotilla). Un dato
     concreto por tramo, siempre ligado a lo que se ve.
  3. **El momento**: lo que casi nadie ve. El narrador calla unos segundos y deja que suene el lugar.
  4. **Final**: un último dato que cambie cómo se ve lo anterior, o un detalle humano del oficio. Sin pregunta A/B,
     sin "sígueme para la parte 2", sin frase de cierre fija.
- Texto en pantalla: subtítulos palabra por palabra en el tercio central-bajo y **sellos de dato** (un número grande
  con su unidad: `122 m`, `−41 °C`, `3 bar`) que aparecen cuando el narrador lo dice. Ver biblia.

## Voz

- **Narrador en segunda persona** ("Estás a 120 metros..."), presente, español de México. Tono de **alguien que te
  lleva y lo está viviendo contigo**: adrenalina y asombro, con ritmo de redes. **No** de documental (nada de "Esto es
  el interior de...", nada que explique lo que ya se ve) y **no** de amenaza como `liminal` (nada de lo que "temes" ni
  de reglas).
- **Primero la sensación, luego el dato como remate**: "Si resbalas… clac. Te detiene solo." El dato llega para
  explicar lo que tu cuerpo siente, y la tensión sube de tramo en tramo.
- **Voz casi todo el tiempo**: sin huecos largos; un silencio de 2–3 s como máximo y solo uno por video, en el
  momento fuerte.
- Frases cortas y fragmentos con golpe ("Para arriba. Sin elevador."), números redondos dichos como se dicen
  ("ciento veinte metros").
- **Frases corridas**, como en `dudas`: con intención (preguntas, exclamaciones y "…" que enganchan con la siguiente),
  no puros fragmentos sueltos. La voz ocupa ~80 % del video.
- **Voz de prueba**: plancton (`herramientas/chatterbox/referencia/plancton_ref.wav`) con
  `herramientas/qwen3tts/narrar_cinta_qwen.py` y luego `scripts/dudas/alinear-palabras.py`; 12 % más rápida. Respaldo:
  Windows (Sabina).
- **Voz publicada**: voz humana (ver "Pendiente"). Nunca clonar ni imitar a una persona real sin permiso.
- **Música**: un pulso rítmico suave, sintetizado a la medida, debajo del ambiente; sube en el momento fuerte. La voz
  y el ambiente (viento, motor, respiración) mandan.
- Las voces del lugar (radio, megafonía, compañeros) pueden ser texto a voz o voces procesadas: son sonido del lugar,
  nunca personajes con nombre real.

## Datos ciertos

- Cada dato que se dice o se ve sale de **`videos/<video>/fuentes.md`**: el dato, la fuente (enlace) y la fecha de
  consulta. Mejor dos fuentes para los números que sostienen el video.
- Si las fuentes no coinciden, se redondea a lo que todas aceptan ("más de cien metros") o se dice "unos".
- Se habla del **tipo** de lugar u oficio, no de uno concreto con nombre de empresa ("una base científica en la
  Antártida", "un aerogenerador marino", no la marca ni el operador). Lugares geográficos sí se pueden nombrar si
  ayudan.
- Lo que no se sabe con certeza no se dice como dato. Nada de "dicen que...".

## Nunca

- Inventar o exagerar un dato, o presentar como real algo ficticio.
- Marcas, logos, empresas, uniformes reconocibles o personas reales (regla del estudio), ni caras en cámara.
- Look VHS, OSD de videocámara de los 90 o rebobinado (son de `liminal`).
- Terror, sustos, monstruos o amenazas sobrenaturales. El riesgo real del oficio sí se puede contar, sin morbo.
- Consejos que inviten a imitar algo peligroso; si el oficio lleva equipo de seguridad, se ve puesto.

## Para el equipo en este canal

- **`guion`**: elige o escribe la situación desde [`videos/ideas.md`](videos/ideas.md); investiga y entrega
  `videos/<video>/fuentes.md` **antes** del guion; luego `videos/<video>/guion.md` con la plantilla (lugar, equipo,
  manos y objetos; línea de tiempo con narrador N#, sellos de dato y sonido; texto para la voz).
- **`animacion`**: imagen 1080×1920 a 30 fps con el acabado de cámara de casco de la biblia (no el paso VHS).
  Arma el video sobre `src/pocos/_base/` (ver "Código de este canal").
- **`sonido`**: voz de cada frase (ver "Voz") y mezcla con `scripts/pocos/base-sonido.cjs`; ambiente fuerte y
  cercano (respiración, roce del traje, viento, maquinaria), pitido de
  encendido de la cámara; pulso de música suave sintetizado; mezcla a −14 LUFS.
- **`revision`**: cuadros clave: adelanto, encendido, el momento, final y cada sello de dato. ¿Cada dato dicho está en
  `fuentes.md`? ¿Se leen subtítulos y sellos fuera de las zonas que tapa la interfaz de Shorts? Riesgos propios:
  marcas o uniformes reconocibles, datos sin fuente, algo que parezca VHS.

## Código de este canal

- Composiciones en `src/pocos/<video>/`, registradas en `src/Root.tsx` con nombres que empiecen por `Pocos`.
- **Base**: [`src/pocos/_base/`](../../src/pocos/_base/) (motor, manos, ambientes, piezas) y
  `scripts/pocos/base-sonido.cjs` (voz, efectos, música, subtítulos, master). `animacion` lee el guion,
  [`MAPA.md`](../../src/pocos/_base/MAPA.md) y [`CATALOGO.md`](../../src/pocos/_base/CATALOGO.md), **no** el código de
  otros videos; el video solo trae sus datos y su lugar. `sonido` lee el guion, el encabezado de `base-sonido.cjs` y el
  catálogo.
- **Se reutiliza** el motor, la física, las manos, los efectos y los objetos sueltos; **nunca** el guion, el lugar
  completo ni la secuencia de cámara de otro video.
- **La base crece con cada video**: al aprobar uno, se revisa qué se repitió y entran de 0 a 3 piezas, solo si ya se
  usó en dos videos o es claramente genérica; con su línea en el catálogo y su lugar en la vitrina
  (`_base/vitrina.tsx`). Lo dudoso se anota en "Candidatas" del catálogo.
- **Lo que usa un video terminado no cambia**: una mejora es una pieza nueva o un parámetro cuyo valor por omisión da
  el mismo resultado. `aerogenerador` y `saturacion` siguen con su propio código.
- **Voz antes que imagen**: se anima con los tiempos reales de `palabras.json`.
- **Revisar con una o dos hojas**: `npm run pocos:fijos -- <Composicion> <t1> <t2> …` (o `--video ruta.mp4`) junta los
  cuadros en un solo PNG.
- Sonido: `scripts/pocos/sonido-<video>.cjs` sobre `base-sonido.cjs`, entrada `sonido:<video>` en `package.json`; audio
  en `public/audio/pocos/<video>/`.
- Render (en segundo plano):
  `npx remotion render <Composicion> canales/pocos/out/<video>/<video>.mp4 --gl=angle --concurrency=1 --timeout=240000`.

## Videos

**Estado**: idea → guion → voz → imagen → prueba → aprobado → publicado. Cada chat lo actualiza antes de terminar.

| Video | Qué es | Estado | Qué falta | Render |
|---|---|---|---|---|
| Aerogenerador (88 s) | Primera prueba: subir la torre y salir al techo de la góndola. v1 con narración de documental; v2 con narración con más ritmo, música y arreglos de imagen; v3 con voz plancton y frases corridas | prueba (v3) | Visto bueno del usuario a la v3; las manos se ven raras hacia el segundo 10 (freno); origen de la voz | `canales/pocos/out/aerogenerador/` (`aerogenerador.mp4`, `-v2`, `-v3`) |
| Saturación (88 s) | Buzo de saturación: vivir a presión en el barco, bajar en la campana y trabajar a 120 m en lo negro. Voz plancton y frases corridas, como el aerogenerador v3 | prueba | Visto bueno del usuario; el equipo solo midió el audio, no lo escuchó. Menores: pez de juguete (66 s), seguros amarillos toscos, agua del hueco azul gris, el casco baja sin manos (33 s), subtítulo sobre la válvula, "absolutamente nada" sigue un instante al volver la luz (66.4 s); origen de la voz | `canales/pocos/out/saturacion/saturacion.mp4` |
| Mina (81 s) | Bajar en la jaula casi 4 km, caminar la galería hasta el frente: la roca a más de 50 °C y el aire frío que viene de hielo hecho arriba. Primer video hecho completo sobre la base (prueba de ahorro). Voz plancton | prueba | Visto bueno del usuario; nadie escuchó la mezcla, solo se midió (−14.0 LUFS, −1.3 dBTP). Imagen: la roca del frente (adelanto y 52 s) se ve como manchas blancas borrosas y no como roca mojada; cintas blancas que flotan sobre el cuadro (63 y 71 s); el enfriador es un panel plano y la neblina parece brillo; el guante muestra el parche de la palma en el dorso; la pared del tiro se ve lisa. Sonido: en el momento la música baja y sube un latido (el canal pide que la música suba): decidir. Origen de la voz | `canales/pocos/out/mina/mina.mp4` |
| Noche polar (69 s) | Invierno en el Polo Sur: vestirte capa sobre capa, salir a −60 °C con luz roja, apagar la lámpara y ver la aurora; abajo, casi 3 km de hielo que se mueve 10 m al año. Sobre la base. Voz plancton | prueba | Visto bueno del usuario; la mezcla solo se midió (−14.0 LUFS, −1.3 dBTP), nadie la escuchó. Imagen: las parkas colgadas parecen figuras de bulto (6 s); la nieve con aurora se ve verde lisa (1 y 50 s); la puerta de la base es un bloque rojo brillante (34 y 60 s); la nube de la puerta deja ver la mano (20.6 s); la puerta llena el cuadro y la manija casi no se ve (18.9 s); el hielo de abajo se ve plano (55 s); el mitón es tosco (10.3 s). El render pesa 521 MB. Origen de la voz | `canales/pocos/out/noche-polar/noche-polar.mp4` |

## Decidido

- 2026-11-30: se abre el canal `pocos`: situaciones **reales** en las que poca gente ha estado, con **datos
  verificados**; cámara en primera persona con acabado de **cámara de casco moderna** (se reusa el motor 3D de
  `liminal`, no su VHS); **narrador en segunda persona**.
- 2026-11-30, después de ver la prueba `aerogenerador`: la narración sonaba lenta y de documental. Cambia a un tono
  con más ritmo y emoción (sensación primero, dato como remate), voz casi todo el tiempo con pocos silencios, y entra
  un pulso de música suave. La duración de ~88 s se queda.
- 2026-12-02: para `aerogenerador`, voz de prueba **plancton** y guion con el ritmo de `dudas` (dinámico, poco
  pausado). No decide la voz publicada.
- 2026-12-03: **base reutilizable con catálogo** que crece con cada video (ver "Código de este canal").
- 2026-12-03, después de ver la medición de `mina`: **la revisión se queda como está** (no se recorta). La
  medición queda abajo, en "Prueba de ahorro y revisión".

## Pendiente (lo decide el usuario)

- **Nombre público** del canal (la carpeta es `pocos`). Favorito del usuario: **Staff Only POV** (lo dijo el 2026-12-08; falta decidirlo). Después siguen foto de perfil y banner.
- **Formato**: vertical de ~90 s (la duración de la primera prueba gustó; falta confirmarla como regla del canal).
- **Voz publicada**: la del usuario (recomendado) u otra voz humana.
- **Origen de la voz plancton**: el `CLAUDE.md` del estudio anota que es diseño del usuario. La referencia nombra
  personajes de una caricatura conocida y trae música de fondo: antes de publicar con ella, confirmar que no imita a un
  personaje o actor de doblaje ni sale de un video ajeno (mismo pendiente que en `dudas`).
- **Prueba de ahorro y revisión** (2026-12-03; **resuelto** el mismo día: la revisión se queda, ver "Decidido"): el **tercer video** es el primero hecho completo sobre la base y sirve
  para medir el ahorro. Al terminarlo, el chat anota cuánto gastó (por ejemplo, pidiendo "explícame el uso") y cuántos
  cuadros miró cada puesto. Con eso el usuario decide si recorta la revisión: cree que los riesgos legales ya están
  cubiertos por las reglas, que el volumen ya es estándar y que la imagen la puede revisar en persona.
  **Medido con `mina` (2026-12-03)**, proceso de modo prueba completo, sin recortar:

  | Puesto | Tokens | Herramientas | Tiempo | Cuadros mirados |
  |---|---|---|---|---|
  | Sesión principal (guion, fuentes con 5 búsquedas, encargos, render, medir, revisión) | ~75 k propios (contexto de 94 k → 169 k) | ~35 | — | 6 (1 hoja) |
  | `sonido` | 140 k | 30 | 30 min (casi todo esperar la voz en CPU) | 0 |
  | `animacion` | 263 k | 62 | 32 min | 59 (12 hojas) |
  | `revision` | no se usa en modo prueba | | | |
  | **Total** | **~480 k** | | ~45 min de principio a fin, render 4 min | 65 |

  Del plan Pro: el límite de 5 horas pasó de 10 % a 34 % y el semanal de 2 % a 6 %.
  - **Antes no se midió**: `aerogenerador` y `saturacion` no anotaron tokens ni cuadros, así que esta es la primera
    línea base y no hay número para comparar. Lo que sí cambió: `animacion` ya no copió un motor de otro video ni leyó
    su código (solo guion, MAPA y catálogo), y `sonido` armó su script sobre `base-sonido.cjs`.
  - **Dónde se va el gasto**: `animacion` es más de la mitad, y el grueso son sus 12 hojas de prueba (varias de 1–3
    cuadros para afinar la roca y la neblina). La revisión de la sesión principal costó poco (una hoja de 6 cuadros y
    medir el audio): **recortarla ahorra poco**; lo que más ahorraría es limitar las hojas de `animacion` (por ejemplo,
    3–4) y que el usuario mire la imagen.
  - **Desperdicio evitable**: `sonido` se reportaba en cada línea de voz mientras esperaba (~1.5 k tokens cada vez,
    ~20 k en total); y Smart App Control bloquea la DLL `soxr` del Python de Qwen, que `sonido` rodeó con un envoltorio
    temporal en scipy (falta dejar un arreglo fijo en `herramientas/qwen3tts/`).
