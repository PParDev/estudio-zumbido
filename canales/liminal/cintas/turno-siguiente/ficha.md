# Ficha: Turno siguiente

- **Carpeta**: `canales/liminal/cintas/turno-siguiente/`
- **Estado**: lista
- **Abierta**: 2026-11-27

## La cinta (la llena `direccion`)

- **Tema**: la espera burocrática que no se acaba; presentarse a una cita en un lugar donde nadie atiende y aun así
  te siguen llamando.
- **En una frase**: alguien graba para probar que llegó a su cita en un módulo de trámites vacío, donde la megafonía
  llama turnos para nadie, hasta que llama el suyo, y después el de quien está viendo.
- **Lugar**: sala de espera de un módulo de trámites, un solo cuarto grande que no se acaba.
  - Filas de sillas de plástico unidas por un riel, todas iguales, vacías. Columnas cada tantos metros. Una pared
    larga de ventanillas numeradas con vidrio esmerilado y persiana bajada; la numeración sigue más allá de donde
    alcanza la luz. Un dispensador de turnos junto a la entrada. Una pantalla de turnos colgada al fondo.
  - Pocos materiales: muro verde institucional, zoclo verde oscuro, piso vinílico moteado de la misma familia, plafón
    de placas con lámparas empotradas, sillas gris claro, ventanillas de vidrio esmerilado. Nada más.
  - El fondo del cuarto se disuelve en penumbra (las filas de sillas siguen y se pierden). Una zona de lámparas
    apagadas sobre las ventanillas del fondo.
  - Limpio. El deterioro es poquito: alguna placa del plafón manchada, una silla con el asiento rayado.
- **Quién graba y por qué**: una persona que llegó a su cita de las 7:00 a. m. con su turno ya impreso. Le advirtieron
  que si no se presenta pierde el trámite, así que graba para que conste que sí vino: el OSD con hora y fecha es su
  coartada. **No habla**: solo respiración, pasos, roce de ropa y el clic de la cámara. Nunca se ve más que la punta de
  sus zapatos (y solo si `camara` lo necesita).
- **Regla central** (lo que el lugar pide): tome su turno y espere a que su número aparezca en la pantalla. La
  megafonía llama los turnos con la frase fija "Turno A, [número]. Ventanilla [número]." El turno del operador es el
  A-052.
- **Cómo se tuerce** (4 hojas como máximo; los textos exactos los escribe `guion`, esto es lo que cada una tiene que
  hacer):
  1. **Normal** — aviso a los usuarios junto al dispensador: tome su turno, espere sentado, tenga su comprobante, no
     se acerque a una ventanilla si no lo han llamado.
  2. **Rara** — en una columna, entre las sillas: los turnos se llaman en orden; si oye un número menor después de uno
     mayor, no lo repita en voz alta y no voltee a ver quién se levanta. (En ese momento la pantalla ya regresó de un
     número a otro anterior, y nadie se levantó.)
  3. **Se contradice** — pegada en el vidrio de la ventanilla 3: esta ventanilla no atiende. Mientras, la megafonía
     sigue mandando a todos a la ventanilla 3.
  4. **Le habla al espectador** — pegada en el respaldo de una silla de la primera fila: si está viendo esta
     grabación, usted tiene el turno siguiente; permanezca en su lugar.
  - Además del texto: la megafonía llama turnos y nadie se levanta; la pantalla salta de número (047 → 048 → 051 →
    049); un desgarro de tracking deja el mismo encuadre de las sillas pero el reloj del OSD brincó horas.
- **Apertura**: a media frase. La cámara ya está grabando, apuntada al fondo del cuarto; el autofoco caza los dígitos
  rojos de la pantalla de turnos (borroso → engancha → se pasa → engancha) hasta que se lee A-047. El generador de
  títulos de la cámara pone el título sobre ese primer plano.
- **Final**: la cámara deja el recorrido y se queda apoyada en una silla de la primera fila, de frente a la pantalla
  (abandono). Campanita; la megafonía llama "Turno A, cero cincuenta y dos. Ventanilla tres." Pasos que se levantan y
  se alejan hacia las ventanillas, fuera de cuadro, hasta que no se oyen. Silencio digital de 1.5 s o más,
  subtitulado `[SILENCIO]`. La pantalla cambia sola a A-053. Campanita y llamado del turno A-053, que según la hoja 4
  es el de quien está viendo. El ícono de la pila parpadea y el cuadro se congela.
- **Señal de color**: los dígitos rojos de la pantalla de turnos (LED de siete segmentos). Es lo único saturado y lo
  único que resplandece; nada más rojo en el cuarto (ni sillas, ni letrero de salida, ni extintor). Cada cambio de
  número es un dato de la historia.
- **Duración objetivo**: 55 s (rango aceptable 45–60 s, formato provisional de la cinta 1).
- **¿Silueta casi humana?**: no. Nunca aparece nadie; el vacío es la amenaza.

## Notas de dirección

| Archivo | Nota | Quién la resuelve | Resuelta |
|---|---|---|---|
| `guion.md` | Megafonía en frases cortas y siempre con la misma plantilla. Escribir los números como se deben pronunciar ("A, cero cincuenta y dos"), no "A-052": la voz de Windows lee mal los guiones y los ceros. | `guion` | sí |
| `guion.md` | Las 4 hojas, cortas: el cuadro de cámara es de 1080×810 dentro del vertical. Máximo 3–4 reglas por hoja y renglones cortos, para que se lean en 3–4 s. Si no cabe, se corta texto, no tiempo de lectura. | `guion` | sí |
| `plano-del-lugar.md` | Un solo rojo en todo el lugar: la pantalla de turnos. Ventanillas con vidrio esmerilado y persiana (sin transparencias ni reflejos). Las sillas se repiten idénticas. | `arte` | sí |
| `hoja-de-camara.md` | La hoja 4 tiene que quedar en la silla donde la cámara se apoya al final, para que el último encuadre y la última regla sean el mismo lugar. | `camara` | sí |
| `hoja-de-sonido.md` | La campanita y la voz pasan por el mismo filtro de bocina de techo. Después del desgarro, campana y voz un poco desafinadas hacia abajo. Probar que el llamado se entienda con transcripción automática. | `sonido` | en parte: falta la prueba de transcripción (D7) |

### Lectura de mesa (2026-11-28): aprobada para construcción

Los cuatro archivos cuentan la misma cinta: mismos 55.0 s, una sola señal (los dígitos rojos), las cuatro hojas
caben y se leen ≥ 3.6 s paralelas y sin subtítulo encima, los silencios caen donde la imagen los pide. No se regresa
nada. Lo que sigue son ajustes para construcción, sin mover ningún tiempo del guion. Las "D" están abajo, en
"Decisiones y empates".

| Archivo | Nota | Quién la aplica en construcción | Resuelta |
|---|---|---|---|
| `guion.md` | Pasa. Quedan aceptados sin reescribir: respiración aguantada 25.8–27.2 (no 25.6), quieta tras el desgarro 36.8–37.2, paneo de ventanillas 6 → 5 → 4 → 3, y la fila 16 ya no es "nada se mueve": el cuarto se apaga (D2). Si Itzel toca el archivo, solo el texto de esas filas, ningún tiempo. | `guion` (opcional); en construcción manda esta ficha | no |
| `plano-del-lugar.md` | Pasa. Cuerpo de las reglas a 34 pt, interlínea 41 pt (D6); papelito del dispensador apagado (D5); nada en la zona B que marque el punto del crujido (D3). El apagón de 49.2–51.0 (D2) no es un parpadeo y no choca con "ningún parpadeo entre 49.2 y 51.0". Donde el plano y la hoja de cámara difieren (P1, P3, P5–P8, hoja al 80 % y no al 85 %), manda la hoja de cámara. | `luz-y-render` (escena y texturas) | no |
| `hoja-de-camara.md` | Pasa tal cual. `warpPropuesto` apagado (D4). P6 se queda apuntando al crujido (D3). La Hoja 4 chica y sin leer en el encuadre de P6 se queda: es lo que motiva los dos pasos a esa silla. | `luz-y-render` | no |
| `hoja-de-sonido.md` | Pasa. Rate 3 (D1). Pasos, servo, tics del AF y curva de miedo salen de los datos de `hoja-de-camara.md`, no de la tabla propia (a la tabla de sonido le faltan los pasos 8.75, 9.25, 34.85, 35.25 y 35.6). Bocina sin el rebote de 90 ms y húmedo a −14 dB mientras no haya transcriptor (D7). El zumbido sigue la curva de luz, con el apagón (D2). El desafinado se queda en 1 semitono. | `sonido` | no |
| (construcción) OSD y títulos | Punto REC, pila y todo el OSD sin rojo (D8). Título de cámara en el tercio de arriba del 4:3, nunca sobre la pantalla de turnos (D9). En el apagón, el ruido de sombras sube con la ganancia de la exposición automática (D2). | `cinta` | no |
| `canales/liminal/registro-de-cintas.md` | Pasar "Turno siguiente" a construcción. | `produccion` | no |

## Notas de producción

- **2026-11-27, estado**: guion (la guionista empieza ya). En el registro quedó así; el encabezado de esta ficha
  todavía dice "idea aprobada".
- **Es la cinta 1**, así que usa lo provisional de `canales/liminal/CLAUDE.md` (2026-11-27). No cuenta como decidido para las
  siguientes:
  - Formato vertical 1080×1920 a 30 fps; cuadro 4:3 de 1080×810 al centro con barras negras; OSD y subtítulos
    dentro del 4:3.
  - Duración 45–60 s (objetivo 55 s).
  - Español de México en carteles, megafonía y subtítulos.
  - Motor: Remotion 4.0.542 + three 0.187.0 + React 19, igual que `C:\dev\mi-primer-video`; ffmpeg vía
    `npx remotion ffmpeg`; render con `--gl=angle --concurrency=1`.
- **Voz**: la megafonía va con la voz local de Windows "Microsoft Sabina Desktop" (es-MX), procesada como bocina de
  techo. **Sin costo de créditos**: no se usa ElevenLabs ni la skill `narrar`, así que no hay conteo de caracteres
  ni estimado que aprobar. El operador no habla. Si alguien propone ElevenLabs, se para y se pregunta al usuario
  (la voz sigue como decisión pendiente).
- **Orden de trabajo que sigue**:
  1. `guion` (Itzel Moreno): `guion.md`, con las dos notas de dirección (números escritos como se pronuncian; hojas
     cortas).
  2. Con el guion aprobado, en paralelo: `arte` (Fermín Ochoa) `plano-del-lugar.md`, `camara` (Lalo Reyes)
     `hoja-de-camara.md`, `sonido` (Nadia Ruiz) `hoja-de-sonido.md`. Estado: preproducción.
  3. `direccion` (Ruth Ibarra): lectura de mesa de los pasos 3–6.
  4. Construcción: `luz-y-render` (Sofía Garza) → `cinta` (Beto Salinas) → `sonido` (Nadia Ruiz).
  5. Render de `luz-y-render` a `canales/liminal/out/turno-siguiente/`.
  6. `revision` (Chema Treviño): `revision.md` con veredicto.
  7. `produccion`: si dice "aprobada" y el render está en `canales/liminal/out/turno-siguiente/`, estado "lista".

## Decisiones y empates

Lectura de mesa, 2026-11-28 (Ruth Ibarra). Fuentes únicas en construcción: tiempos = `guion.md`; cámara, pasos,
servo, tics del AF y miedo = "Datos para código" de `hoja-de-camara.md`; luz = `curva-luz.json` que exporta
`luz-y-render`; todo lo de abajo manda sobre los archivos de cada puesto.

- **D1. Voz de megafonía: Rate 3.** Es la única que cumple la biblia sin mover nada. Los subtítulos de PA duran
  3.4 s, así que el habla puede durar 2.8 s como máximo (habla + 0.6). Rate 3 da 2.71–2.78 s (PA-5 2.67 s con la
  pausa recortada). Rate 2, aun recortada, da 2.78–2.87 s: la mayoría se pasa de 2.8 y rompe la regla de subtítulos.
  Además obliga a editar la pausa en los cinco avisos (PA-5 a 0.35 s, que se oiría cortada). La voz más rápida se
  compensa en la bocina (D7). `voz-pa.json` queda como está. **Aplica**: `sonido`.
- **D2. El cuarto se apaga en el silencio 49.2–51.0.** La biblia ata el zumbido a las lámparas: un cero digital con el
  cuarto prendido sería un zumbido que se va sin que se vaya la luz. Y el único susto que la biblia permite es "que todo
  vuelva a encenderse a la vez". Lo que queda es la señal sola en lo negro: no se enseña nada, se quita todo.
  - 49.2 (cuadro 1476): todas las lámparas a 0 de golpe. La rampa de 80 ms del zumbido de Nadia termina justo ahí.
  - 49.2–51.0: solo brilla la pantalla. La niebla pasa a la de zona apagada (`#0e100d`) y no hay luz roja que pinte
    nada (regla del plano). La exposición automática sube la ganancia en ~0.45 s y el ruido de sombras respira. Tope de
    ganancia: las sillas y el piso no se reconocen. La exposición no mide sobre la pantalla: los dígitos se leen y no se
    vuelven mancha.
  - 50.2: A-052 → A-053, con sus 2 cuadros de segmentos apagados antes (en el apagón son 2 cuadros negros).
  - 51.0 (cuadro 1530): vuelven a la vez lámparas, zumbido (entrada de 0.15 s) y campanita. La exposición viene con la
    ganancia arriba: se pasa de luz y regresa en 0.45 s. Nunca un cuadro blanco.
  - El foco no se mueve y no hay motor de AF. `[SILENCIO]` queda igual.
  - **Aplica**: `luz-y-render` (apagón en la curva de lámparas, exposición, `curva-luz.json` con el apagón), `sonido`
    (sigue esa curva), `cinta` (ruido según la ganancia).
- **D3. El crujido se queda** en (15.775, 0.45, 10.9), zona B, y P6 sigue apuntando ahí. Es el mejor momento de vacío de
  la cinta: la cámara obedece la regla y no voltea; nueve segundos después mira justo hacia donde crujió, ve solo
  oscuridad, y el lugar le quita casi cinco horas. No se explica ni se subraya. Condiciones: en ese punto y en toda la
  zona B no hay nada (ninguna silla movida, ninguna lámpara que parpadee, nada que se mueva). En el sonido: lejos, con
  más eco que señal y apenas a la derecha. **Aplica**: `luz-y-render`, `sonido`.
- **D4. `warpPropuesto` apagado**, la cinta dura 55.0 s. El usuario quiere el render ya y sin mover tiempos. El paso
  rápido (pico 1.6 m/s) tiene motivo: después de leer "esta ventanilla no atiende" y después de perder cinco horas,
  nadie camina despacio. Estirar 0.6 s no agrega nada nuevo. Si `revision` ve que se lee como carrera o que el giro de
  34.6 se emborrona, el único arreglo permitido es encender el warp (ya está en los datos); no se mueven cuadros clave.
  **Aplica**: `luz-y-render` (`activo: false`); `sonido` y `cinta` trabajan en tiempo del guion.
- **D5. Papelito del dispensador: no.** El operador ya trae su turno impreso. El papelito pasa 1.6 s desenfocado en un
  paneo y nunca se lee, así que no dice nada; un objeto que no agrega información sobra. **Aplica**: `luz-y-render` (no
  se modela; el plano ya lo tiene apagado por defecto).
- **D6. Reglas de las hojas a 34 pt** (interlínea 41 pt; encabezado, formato, despedida y firma igual). Con la hoja al
  80 % del alto y el 3D a 720×540, la mayúscula de 30 pt queda en ~11 px antes del paso VHS. La biblia pide que se lea a
  1080, y el plano ya revisó que 34 pt cabe en las cuatro. No mueve tiempos. Antes del render largo se revisan los
  cuadros 6.0, 23.0, 33.0 y 40.0. **Aplica**: `luz-y-render` (texturas de las hojas).
- **D7. Inteligibilidad de la megafonía.** La biblia pide probar con transcripción automática y en esta máquina no hay
  transcriptor. Mientras tanto, la bocina va del lado seguro: sin el rebote de 90 ms y con el húmedo a −14 dB (no −12).
  La prueba no frena la construcción, pero sí la entrega. **Cómo** se hace (instalar el reconocedor es-MX de Windows,
  descargar whisper.cpp, o prueba de oído del usuario) lo decide el usuario: las dos primeras cambian el sistema o
  descargan archivos. **Aplica**: `sonido`; decide el usuario.
- **D8. OSD sin rojo.** El punto REC, la pila y todo el OSD van en blanco/gris con contorno negro. Un solo color
  saturado por cinta, y es la pantalla. **Aplica**: `cinta`.
- **D9. Título de cámara en el tercio de arriba del 4:3.** Entre 2.1 y 2.9 hay que leer `A-047`, que está al centro del
  cuadro, y el título sigue hasta 2.9. El subtítulo de PA-0 va abajo, como siempre. **Aplica**: `cinta`.
- **D10. Se aceptan tal cual**: congelado desde 25.8 (lo acordaron Lalo y Nadia); quieta tras el desgarro 36.8–37.2 con
  arranque suave; puntos P1–P8 de Lalo sobre la ruta sugerida del plano; desafinado de 1 semitono desde 36.8.
  Decisiones de Itzel: PA-0 a la ventanilla 2, A-049 sigue después del desgarro, sin turno 050, crujido después de
  leer la Hoja 2 y megafonía sin frases fuera de la plantilla. Decisiones de Fermín: entrada en la pared de
  ventanillas, bancadas de 3 y pantalla colgada en medio del cuarto.

- 2026-11-28 (D7, prueba de megafonía): el usuario la escuchó a ciegas y con la mezcla completa; se entienden todos los números. También confirmó que pasos, crujido y desgarro suenan bien. Cinta **lista**.

## Piloto 90 s (2026-11-28)

Ruth Ibarra. El usuario aprobó el enfoque A (voz del expediente), rehacer esta cinta a ~90 s **sin borrar ni tocar la
de 55 s**, primer corte con la voz de Windows (Sabina) y voz humana en la versión publicada. Base: la tabla A de
`muestras-narracion.md` (89.5 s), que queda como guion de trabajo hasta que `guion` entregue el del piloto. La biblia
ya tiene los cambios (2026-11-28). La versión de 55 s sigue **lista**; nada de esta sección la cambia.

- **P0. Archivos y versión aparte.** Todo lo del piloto va en esta carpeta con sufijo `-90` (`guion-90.md`,
  `hoja-de-camara-90.md`, `hoja-de-sonido-90.md`, `plano-del-lugar-90.md` solo si cambia algo del lugar, y
  `revision-90.md`). Los archivos sin sufijo son de la de 55 s y no se tocan. Render en una carpeta de salida distinta
  de `canales/liminal/out/turno-siguiente/`. En el registro, el piloto es una fila o versión aparte; la de 55 s no cambia de estado.
  **Aplica**: todos; `produccion` (registro y carpeta de salida).
- **P1. Sin la cola "...tanilla dos" en el arranque.** Se acepta lo de Itzel. El expediente nunca va encima de un
  `[PA]` y el gancho tiene que caer en los primeros 3 s. La apertura sigue siendo "a media frase": la cinta ya está
  grabando y el autofoco caza; la frase que no se entiende es ahora la del expediente. **Aplica**: `guion`, `sonido`
  (el piloto no lleva PA-0).
- **P2. El desgarro pasa a la ventanilla 3.** Se acepta. Encuadre idéntico antes y después: solo cambian la persiana
  (bajada otra vez) y el OSD (11:47, BAT 1/4). Lo que daba D3 en la de 55 s (mirar hacia donde crujió y no ver nada)
  se hereda en el giro de 41.0: la cámara gira a las filas apuntando a la zona B del crujido, y en la zona B sigue sin
  haber nada. **Aplica**: `camara`, `luz-y-render`, `cinta` (desgarro).
- **P3. Subtítulo de E5: `[PA · EXPEDIENTE]`.** En 608 el subtítulo dice quién habla, y aquí hablan los dos a la vez:
  nombrarlos no explica nada, solo le da a quien ve sin sonido el mismo susto en el mismo cuadro que a quien oye. Solo
  en E5; E6 vuelve a `[EXPEDIENTE]`. Mismo estilo 608, abajo, como todos. Ya está en la biblia. **Aplica**: `cinta`.
- **P4. Folio `CR-001`, no `MT-001`.** "Cinta recuperada", tres dígitos y sin revisión; los `MT-##` quedan solo para
  formatos de hojas. Casa con E6 ("primera cinta recuperada"). Voz de E2: "Folio ce erre, cero cero uno. Cita de las
  siete. Turno A, cero cincuenta y dos." (mismo largo que "eme te"). Subtítulo: `[EXPEDIENTE] Folio CR-001.` El folio
  no va impreso en el lugar ni escrito en el primer cuadro. **Aplica**: `guion` (E2), `cinta` (subtítulo),
  `produccion` (lleva en el registro la cuenta de folios `CR-` aparte de la de formatos `MT-`).
- **P5. Cómo suena el expediente en el corte de prueba con Sabina.** La misma voz tiene que sonar a dos cosas: el
  expediente, una oficina pegada al oído; la megafonía, una bocina en el techo de este cuarto.
  - **Expediente (E1–E4 y E6)**: Sabina **seca y cerca**. Sin filtro de bocina, banda completa (solo un paso alto
    bajo, ~80 Hz), sin eco ni reverberación, y **sin el paso de cinta**: no le afectan el siseo, el wow ni el
    desafinado de después del desgarro, porque no está en la cinta. Mono al centro, un poco de cuerpo en graves
    (~+2 dB alrededor de 150 Hz) y compresión suave para que se sienta pegada. Sin campanita. Unos 2 dB por encima de
    la megafonía; el ambiente, ~8 dB por debajo de las voces, como siempre.
  - **Más lenta que la megafonía**: la megafonía sigue en Rate 3 (D1). El expediente va a la velocidad más lenta que
    quepa en cada ventana de la tabla A (objetivo Rate 0–1, nunca más rápido que Rate 2). Si una frase no cabe ni en
    Rate 2, se avisa a `guion` y se corta texto; no se acelera la voz. Nada de cambiar el tono para distinguirlas.
  - **Megafonía**: igual que en la de 55 s (Rate 3, bocina de D7, desafinada 1 semitono después del desgarro).
  - **E5, por la bocina**: el texto y la **cadencia del expediente** (su misma velocidad lenta, no Rate 3) metidos en
    la cadena completa de la bocina. La campanita va desafinada, como la del 052; **la voz no se desafina**. Lo que
    se reconoce detrás del filtro es la cadencia; si además la desafináramos, se perdería. Contra el 052 desafinado de
    siete segundos antes, se nota que esta llamada es otra cosa.
  - **E6**: seca otra vez, igual que E1, con el audio de la cinta en cero.
  - **Prueba antes de mezclar**: E2 y el llamado del 048 seguidos. Si suenan a la misma cosa, se sube el contraste
    (más lento, más cerca), no el tono. Lo escucha `direccion`; si hay duda, el usuario.
  - **Aplica**: `sonido`. Esto reemplaza la nota de Itzel a `sonido` de que E5 vaya "desafinada como el 052" en lo
    que toca a la voz.
- **P6. La versión publicada lleva voz humana.** El corte con Sabina es solo para validar tiempos y estructura y no
  se publica. **Quién graba la voz humana está en "Decisiones pendientes" de `canales/liminal/CLAUDE.md`** y lo decide el usuario;
  nadie del equipo lo da por hecho. Con la toma humana valen las mismas reglas de P5 (seca, cerca, más lenta que la
  megafonía), y E5 usa esa misma toma por la bocina; la megafonía sigue con Sabina. **Aplica**: `produccion` (avisa
  al usuario cuando el corte de prueba esté aprobado), `sonido`.
- **P7. Duración.** El piloto dura 89.5 s. Eso no decide la duración del canal: sigue pendiente y la decide el usuario
  al comparar las dos versiones. **Aplica**: `produccion`.
- **Se aceptan tal cual** de Itzel: tabla A completa (21 filas, 89.5 s, 22 % de voz), hojas sin voz ni subtítulo
  encima, persiana de 53.0–54.8 que nunca enseña qué hay detrás, pantalla en cuadro durante el 050.
