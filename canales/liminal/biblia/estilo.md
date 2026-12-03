# Biblia del estilo: cinta encontrada en espacio liminal

Lo que hace que una cinta del estudio se vea, suene y se sienta como debe. Escrita con palabras propias a partir de
la guía de Lemo-Opuscar (ver `canales/liminal/CLAUDE.md`). Cambios solo con el visto bueno del usuario (antes los hacía `direccion`, hoy la sesión principal), con fecha al final.

## La idea en una frase

Alguien graba con una videocámara de los 90 un lugar vacío que no se acaba. El miedo no viene de un monstruo: viene
del vacío, de la repetición, de unas reglas burocráticas pegadas en la pared y de lo que la propia cámara no alcanza
a enfocar.

**No es** una película de terror (nada de monstruos en primer plano, gore, sustos ni golpes de música), **no es** una
terminal CRT (nada de scanlines ni fósforo: los defectos son de cinta y lente) y **no es** una ruina (el lugar está
limpio; la limpieza es parte de lo raro).

## Imagen

**Formato.** Cuadro 4:3 de videocámara casera, en mano, una sola toma. Conviene renderizar el 3D chico (por ejemplo
720×540) y dejar que el paso VHS lo escale: la baja resolución esconde lo "demasiado limpio" del CG.

**El lugar.** Muros en cuadrícula con huecos y tramos al azar, pilares, plafón de placas con lámparas empotradas a
intervalos regulares. Cada puerta enseña más vacío. Lugares que funcionan: oficina, piso de hotel, escuela, plaza
comercial, estacionamiento, ala de hospital, alberca techada. **Nunca hay personas.**

**La luz.** Cientos de lámparas, luz plana, casi sin sombras. Unas pocas lámparas (porcentajes de un dígito) un poco
más cálidas, frías o verdes; unas pocas apagadas; unas pocas parpadeando. Las juntas y esquinas un poco más oscuras.

**La niebla sigue a la luz.** Donde las lámparas están apagadas la bruma es oscura, así que una silueta ahí se ve
como "un hueco en la luz". El fondo de los pasillos se disuelve en oscuridad (alrededor de 15 % del color de niebla):
**nunca** un rectángulo brillante al final del pasillo.

**Parpadeos.** Apagones de ~0.1 s; la exposición automática de la cámara tarda ~0.45 s en recuperarse y el ruido de
ganancia "respira".

**Color.** Un tono dominante enfermizo que sale de los materiales del lugar (tapiz mostaza, verde institucional, azul
hospital, laminado beige), zoclo más oscuro y piso moteado de la misma familia, plafón y lámparas casi blancos y
tibios. **Exactamente un color saturado** como señal (foco rojo de alarma, letrero verde de salida, luz ámbar) y es
lo único que tiene resplandor. El balance de blancos se va moviendo; el color nunca se ve corregido.

Paletas de arranque:

| Lugar | Muro | Zoclo / acento | Piso |
|---|---|---|---|
| Oficina mostaza | `#d5bd66` | `#4d3d26` | alfombra `#8c763c` |
| Alberca | azulejo `#9fc7c0` | junta `#e6ece6` | agua `#5e8f96` |
| Pasillo de escuela | `#b9c49a` | lockers `#6f7f66` | linóleo `#a89a7d` |

**Deterioro, poquito.** Manchas de humedad al pie de algunos muros, una franja descolorida bajo el plafón, una costura
despegada, alguna placa amarillenta o faltante, bichos muertos en los difusores. Todo en porcentajes de un dígito.

**Impresos.** Hojas de impresora láser en papel amarillento, encabezado en sans condensada, número de formato y de
revisión, reglas numeradas y una despedida amable firmada por "la Administración". Pegadas con cinta o chinche. El número de
formato (`MT-01`, `MT-07`...) puede repetirse entre cintas porque es la misma Administración; el texto de las hojas,
nunca: cada cinta escribe las suyas.

## La cámara

- **Una toma continua en mano.** Solo se corta cuando se rompe la cinta: arranque, desgarro de tracking, REC apagado.
- **La mano**: balanceo al caminar (unos centímetros), respiración lenta (~0.27 Hz) y temblor que crece con una
  "curva de miedo". Cuando el operador aguanta la respiración, todo se congela.
- **Mirar al piso** enseña solo la punta de los zapatos, nunca las piernas.
- **Autofoco** que caza: borroso → engancha → se pasa → engancha. El zoom cierra el cuadro y abre el diafragma.
- **Las cosas se mueven solas, despacio** (una puerta tarda más de 1 s en cerrarse, con suavizado), nunca de golpe.

| Movimiento | Qué dice |
|---|---|
| Caminar por el pasillo en primera persona | Rutina; esto no se acaba |
| Paneo lento de un detalle al espacio | Escala |
| Mirar los zapatos | Obedecer; no querer ver |
| Agacharse y quedarse frente a una hoja | Leer; burocracia |
| Zoom y foco cazando a lo lejos | Ver / no ver |
| Mismo encuadre tras un desgarro, solo cambia el OSD | Tiempo perdido |
| Dar la vuelta en una esquina y quedarse quieto | Umbral |
| Empuje lento sin sonido | Algo se acerca |
| Caminar hacia atrás grabando | Huida |
| Cámara dejada en una superficie grabando sola | Abandono |
| Voltear de golpe hacia un ruido y no hay nada | Expectativa frustrada |

Cualquier presencia: chica, lejos y en una zona de lámparas apagadas.

## El paso de cinta (VHS, no CRT)

Temblor de línea mínimo (≤ 0.25 px), banda de cambio de cabeza abajo, desgarros de tracking cuando la historia los
pide, barril y viñeta en la imagen **pero no en el OSD**, luma suave con halo en bordes, croma corrido a la derecha,
estela en las luces, negros levantados, recorte suave, ruido en las sombras y *dropouts*. Ruido a ritmo de cinta
(30 fps). **Sin scanlines ni máscara RGB.**

**OSD**: fuente de mapa de bits propia con contorno negro: punto REC, batería, hora y fecha. El título de la cinta va
con el generador de títulos de la cámara, en la misma fuente pero grande, sobre el primer plano.

## Sonido

- **Sin música de fondo.** Música solo si existe en el lugar (música de espera, radio detrás de un muro, jingle de
  megafonía), filtrada, con eco de sala y a veces arrastrada por la cinta.
- **Zumbido fluorescente**: 120 Hz (o 100 Hz) con armónicos, un siseo de balastro y chisporroteos de tubo; lo mueve la
  misma curva que la luz de la imagen (si la lámpara parpadea, el zumbido también).
- **Megafonía**: voz tranquila y corporativa por bocina de techo (banda ~300–3500 Hz, algo saturada, eco de sala) pero
  entendible. Una campanita corta y original antes de cada aviso. Después de un salto de tiempo, campana y voz pueden
  sonar desafinadas hacia abajo.
- **Narrador**: **segunda persona, en presente**, le cuenta la historia a quien sostiene la cámara ("tú"). Habla
  buena parte de la cinta y **lee las reglas en voz alta** mientras la hoja está en cuadro. Seco y cerca: banda
  completa, sin eco, sin filtro de bocina y sin el paso de cinta. Tono bajo y tranquilo, español de México; nunca
  cuentacuentos ni locutor de tráiler. Oficio:
  1. **Presente y frases de ≤ 10 palabras.** Una idea por frase; los puntos son respiraciones.
  2. **Nunca dice lo que ya se ve.** Dice lo que sientes, lo que sabes o lo que temes. Si la imagen ya lo cuenta,
     calla.
  3. **Las reglas se leen tal cual**: palabra por palabra, con su número, mientras la hoja se ve completa. Nada de
     resumirlas ni de comentarlas encima; el comentario va después, cuando la cámara ya se fue.
  4. **Calla en lo fuerte**: crujido, apagón, `[SILENCIO]` y encima de la megafonía. El hueco de su voz es parte del
     susto.
  5. **Adelanta sin decir qué**: una o dos veces por cinta, "todavía no sabes que…" o equivalente. Lo que adelanta se
     cumple antes del final y nunca se enseña con imagen.
  6. **Nada de muletillas fijas.** Sin saludo, entrada, cierre ni frase de firma que se repita entre cintas: la firma
     es la voz y la forma, no las frases.
  - **Quién la dice**: en la versión publicada, una **voz humana** que no clona ni imita a ninguna persona real (ver
    "Monetización" en el `CLAUDE.md` del estudio). La voz de Windows solo sirve para cortes de prueba. La megafonía sí puede ser
    texto a voz: es un sonido del lugar.
  - **No se confunde con la megafonía**: el narrador va seco, banda completa y más lento; la megafonía, de bocina.
- **Operador**: con narrador, casi no habla (respiración, pasos, ruidos). Si dice algo: corto, calmado, pegado al
  micrófono. Respiración que sigue al miedo, una aguantada y una exhalación larga.
- **Foley por material**: pasos en alfombra o rechinidos en piso duro, roce de ropa, clic y motor de la cámara, servo
  del zoom, tics del autofoco, bisagra que se atora, algo que se arrastra arriba del plafón, máquina expendedora,
  tubería.
- **El silencio es la herramienta más fuerte**: cero digital de un segundo o más, subtitulado `[SILENCIO]`. Como mucho
  un susto suave: que todo vuelva a encenderse a la vez cuando regresa el sonido.
- **Mezcla**: ambiente y música del lugar ~8 dB por debajo de las voces (narrador, megafonía y operador); −14 LUFS;
  sin grano agregado.

## Texto en pantalla

- **Narrador: subtítulo karaoke** en la barra negra de arriba del cuadro 4:3, nunca encima de la imagen. Palabra por
  palabra, la que se está diciendo resaltada; letra grande, que se lea en un teléfono. Es lo único del texto que
  vive fuera del 4:3 y no lleva el paso de cinta. Cuando el narrador lee una regla, el karaoke sigue (la hoja se lee
  en la imagen y la voz en la barra) y el cartel no se tapa.
- **Megafonía, operador y sonidos: closed caption (608)** dentro del 4:3: monoespaciada (por ejemplo IBM Plex Mono
  600) ~42 px a 1080, blanco sobre caja negra por renglón, ≤ 32 caracteres, centrados y arriba del OSD. Siempre
  limpios aunque la cinta esté ruidosa. En pantalla al menos máx(1.8 s, duración del habla + 0.6 s).
- `[PA]` para la megafonía, *cursiva* para el operador, descripciones entre corchetes (`[PARPADEAN LAS LUCES]`,
  `[RUIDO DE CINTA]`, `[SILENCIO]`).
- **Los carteles de reglas no se subtitulan**: son la imagen. Legibles a 1080, 3–4 s mínimo, sin tapar. Para leerlos
  de cerca la cámara baja hasta quedar paralela a la hoja; inclinarla hacia abajo deforma las letras.

## La historia

- La cámara enseña el vacío; el narrador cuenta lo que no se ve. Una cinta, una toma; el tiempo pasa por desgarros y
  saltos del reloj del OSD.
- **Las reglas** aparecen como texto en pantalla y el narrador las lee: empiezan normales, se tuercen, se contradicen
  y al final le hablan a quien está viendo.
- **Adelanto y rebobinado**: los primeros ~3 s enseñan el momento pico **sin su desenlace**, con una frase del
  narrador que no se entiende del todo hasta el final. Luego la cinta se rebobina (REW de la videocámara: imagen
  corriendo hacia atrás, rayas de búsqueda, chirrido de cinta) y arranca desde el principio. El rebobinado es la
  cinta misma, no un corte: sigue siendo una sola toma.
- La duración la marca el recorrido; en cuanto deja de pasar algo nuevo, se acaba la angustia y se acaba la cinta.
  Antes de los 10 s queda plantada la pregunta de la cinta. Alrededor de los dos tercios va el momento de más
  curiosidad, y nunca se contesta con imagen.
- **Final cerrado**: la historia se resuelve dentro de la cinta. **Sin pregunta A/B**, sin "¿tú qué harías?" y sin
  frase que deje abierta otra cinta. El último cuadro empalma con el adelanto del inicio (mismo lugar, encuadre y
  sonido) para que la repetición automática se sienta como un bucle.
- **Cada cinta es nueva**: lugar, guion, hojas y frases del narrador se hacen para ella. Nada se copia de otra cinta.

**Recursos propios del estilo**
- El autofoco o la exposición como lo único que revela algo (solo con buen foco se ve la mascota perdida).
- El desgarro de tracking como corte que hace el propio lugar (una ronda de vigilancia, un fin de semana perdido).
- El OSD como prueba (coartada, cuenta regresiva, inspección con fecha).
- Reglas como texto en cuadro (reglamento de alberca, simulacro escolar, museo después de cerrar).
- Vacío y repetición (mudanza, aeropuerto a las 4 a. m., oficina después de un recorte de personal).
- **Lo casi humano**: una silueta lejana con proporciones 15–40 % mal (cabeza chica, cuello largo, hombros angostos y
  altos, brazos largos), hecha con curvas orgánicas, moviéndose despacio.

**Variaciones**: dos cintas del mismo recorrido con un año de diferencia; un video de bienes raíces donde el operador
describe feliz cuartos que la casa sigue agregando; una lista de verificación leída en voz alta, tachando, hasta
llegar a un punto que no estaba en la lista.

**Aperturas**: toda cinta abre con el adelanto y el rebobinado. Después del REW arranca con una de estas: a media
frase; carta de ajuste y pizarrón con fecha; tapa del lente puesta, solo sonido y narrador.

**Finales** (siempre cerrados y empalmados con el adelanto): se acaba la pila en el encuadre del adelanto (el ícono
parpadea y el cuadro se congela); la cámara queda en el piso grabando el cuarto del adelanto, ya vacío; la cinta
regresa al primer encuadre y ahora se ven los zapatos del operador, justo donde empezó el pico.

## Errores conocidos y cómo evitarlos

| Problema | Arreglo |
|---|---|
| Todo iluminado parece pasillo de hospital | Muros con huecos y zonas lejanas que se oscurecen |
| Las luces "atraviesan" muros (no hay oclusión) | Para una zona muerta, apagar todas las lámparas a ~±5 m y atenuar lo de atrás |
| Rectángulo brillante al fondo del pasillo | Fondo = niebla × ~0.15 |
| Niebla pareja vuelve gris a las siluetas | Niebla que sigue a la luz local |
| Texto deformado | Temblor ≤ 0.25 px; cámara paralela a la hoja |
| Figuras de primitivas parecen juguete | Siluetas orgánicas; del operador solo las puntas de los zapatos |
| El rojo no resplandece | Emisivo mucho más alto que lo que parece necesario |
| Megafonía con mucho eco no se entiende | Probar con transcripción automática la línea sola y la mezcla completa |
| Normalizar con el pico de antes del filtro truena el bus | Normalizar la señal ya procesada |
| Comprimir el tiempo de una línea ya terminada descuadra todo | Cuadros clave en tiempo original y una sola función que deforma el tiempo para todo |
| Narrador y megafonía con la misma voz de texto a voz se confunden | Narrador seco, banda completa, sin paso de cinta y más lento; megafonía de bocina. Probarlo con las dos voces seguidas |
| El narrador describe la imagen y la cinta se vuelve audiolibro | Quitar toda frase que diga lo que ya se ve; dejar solo lo que sientes, sabes o temes |

## Cambios a la biblia

- 2026-11-27: primera versión.
- 2026-11-28: voz del expediente (fuera de la cinta, de formulario, ≤ 6 entradas, ≤ 25 %), su subtítulo `[EXPEDIENTE]`
  y `[PA · EXPEDIENTE]` cuando sale por la bocina, folio `CR-###` distinto de los formatos `MT-##`, gancho en 3 s y
  pregunta antes de 10 s, "la cámara cuenta; el expediente solo enmarca", apertura y final nuevos. Alineado con
  "Monetización" del `CLAUDE.md` del estudio: voz humana en la versión publicada (Windows solo en cortes de prueba), frases del
  expediente y textos de las hojas nuevos en cada cinta. Aprobado por el usuario.
- 2026-11-29: se descarta la voz del expediente (y con ella el folio `CR-###`, `[EXPEDIENTE]` y `[PA · EXPEDIENTE]`).
  Entra el **narrador en segunda persona y presente** que cuenta la historia y lee las reglas, con seis reglas de
  oficio; subtítulo karaoke del narrador en la barra negra de arriba (lo demás sigue en 608 dentro del 4:3);
  **adelanto del pico + rebobinado** en los primeros ~3 s (sustituye al gancho); **final cerrado** sin pregunta A/B
  que empalma con el adelanto; aperturas y finales ajustados. Se mantiene "reglas, no monstruos". Decisiones del
  usuario en `canales/liminal/CLAUDE.md`.
