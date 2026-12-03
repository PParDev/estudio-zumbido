# Propuesta: narración y 90 segundos

La escribe `direccion` (Ruth Ibarra), 2026-11-28, a partir de lo que dijo el usuario después de ver "Turno siguiente"
(55 s). **Nada de esto está decidido**: "Voz y narrador" y "Duración" siguen en "Decisiones pendientes" de
`canales/liminal/CLAUDE.md` y los decide el usuario. Los cambios a la biblia del punto 5 no se aplican hasta que diga que sí.

## Recomendación (corta)

**La voz del expediente.** Una voz de la Administración, fuera de la cinta, que lee el expediente de la grabación en
tono de trámite. Entra seis veces, como mucho, y nunca explica. Sigue la misma escalera que las hojas (normal → rara →
se contradice → le habla a quien ve) y al final sale por la bocina de techo llamando el turno de quien está viendo.
**Duración: ~88 s** (rango 80–95), con tres momentos nuevos y no estirando los que ya hay. **Piloto: rehacer "Turno
siguiente"** como versión de 88 s, sin tocar la de 55 s, para que el usuario compare las dos. Si funciona, la cinta 2
nace con el expediente.

---

## 1. Qué pide el usuario

Le gusta la idea y la imagen. Lo que le falta es **compañía y dirección**: alguien que en los primeros segundos le diga
por qué tiene que seguir viendo, que le plante una pregunta y que le haga sentir que esto le pasa a él. Con 55 s y
solo megafonía, el espectador mira la cinta desde fuera; él quiere estar dentro. También pide tiempo para que crezca
el suspenso: 90 s o lo que haga falta, siempre que cada segundo sirva.

Lo que **no** pide: que le expliquen el lugar, que se enseñe algo ni un tono de cuento de terror. Su prueba de
"Unseen" ("Persona detectada", v2 de ~83 s) le gusta por tres cosas: una frase de arranque que plantea el misterio,
alguien por fuera que le da contexto, y un cierre que contesta algo y deja otra cosa abierta. Esas tres se pueden
tomar sin copiar la forma de "Unseen" (narradora que cuenta y explica con subtítulo serif aparte) ni su voz Mem.

---

## 2. Enfoques

### A. La voz del expediente (la Administración lee el folio) — RECOMENDADO

- **Qué es**: una voz serena y corporativa, cercana al micrófono, sin eco, que lee la ficha administrativa de la cinta
  como si estuviera dando de baja un trámite. **No narra lo que se ve ni explica el lugar**: dice folios, horas,
  números de turno y frases de formulario. Es la Administración de las hojas, ahora con voz.
- **Primeros 3 s** (sobre la cinta ya grabando, con el autofoco cazando los dígitos rojos):
  > "Esta grabación se entrega a la persona con el turno siguiente."

  La frase no se entiende del todo hasta el final: queda la pregunta "¿quién tiene el turno siguiente?", y en 0:67 la
  Hoja 4 contesta que es quien está viendo.
- **Dónde entra y dónde se calla** (seis entradas, unos 22 s de voz en 88 s):
  1. 0.0 gancho (arriba).
  2. ~6 s, la pregunta plantada: "Folio MT, cero cero uno. Cita de las siete. Turno A, cero cincuenta y dos." Desde
     aquí cada llamado se compara con el 052 (la bomba bajo la mesa).
  3. ~38 s, justo después del crujido y la respiración aguantada: "En la sala no había otros usuarios." (Rara: dice lo
     contrario de lo que acabamos de oír.)
  4. ~59 s, después del desgarro: "Cuatro horas con cuarenta y ocho minutos sin registro. No se reportaron
     incidentes." (Se contradice con la cinta misma.)
  5. ~81 s, **sale por la bocina de techo**: llama "Turno A, cero cincuenta y tres. Ventanilla tres." con su propia
     voz, ya no la de la megafonía. El narrador era el lugar. (Le habla a quien ve.)
  6. ~86 s, sobre el cuadro congelado, otra vez limpia: "Esta es la primera cinta recuperada. Espere a que lo llamen."
     (Invita a la siguiente cinta sin decir "sígueme".)
  - **Se calla siempre**: mientras se lee una hoja, en el `[SILENCIO]`, encima de un llamado de megafonía y en las
    caminatas. Nunca dos entradas seguidas sin un momento de cinta en medio.
- **Qué cambia en la biblia**: "la cámara es la narradora" pasa a "la cámara cuenta; el expediente solo enmarca".
  Nueva voz en "Sonido", su subtítulo `[EXPEDIENTE]` en "Texto en pantalla", una apertura y un final nuevos (punto 5).
- **Riesgo**: que hable de más y se coma el vacío. Si explica, la cinta se muere. Se controla con reglas duras: seis
  entradas como máximo, ≤ 25 % del tiempo, solo lenguaje de formulario, nunca describe la imagen. Segundo riesgo: que
  se confunda con la megafonía. Se distinguen por el filtro (la del expediente va limpia y cerca; la megafonía, de
  bocina) hasta la entrada 5, donde la confusión es justo el susto.
- **Voz**:
  - Windows: la única voz es-MX instalada es **Sabina**, la misma de la megafonía. Usarla limpia funciona en el
    mundo (la Administración es una máquina) y cuesta 0, pero seis frases largas en TTS suenan a lector de pantalla y
    no dan el "enganche" que pide el usuario. Sirve para **probar la estructura gratis** antes de gastar.
  - ElevenLabs (recomendado para la versión final): una voz de stock **distinta de Mem**, plana, de trámite, nada de
    tono de cuentacuentos. El guion del expediente da ~380 caracteres; con tres tomas, unos **1,150 a 1,500
    créditos**. La megafonía sigue con Sabina (0 créditos), menos la entrada 5. `produccion` cotiza antes de generar.
- **Mismo mundo**: cada cinta es un **expediente con folio** de la Administración (MT-001, MT-002...). La voz es la
  misma en todas las cintas y se vuelve la firma del canal, pero cada cinta se entiende sola. El formato del
  expediente se suma a la cuenta de formatos del registro. La frase final ("primera cinta recuperada") deja la serie
  prometida.

### B. El operador habla bajito a la cámara (primera persona, dentro de la cinta)

- **Qué es**: quien graba susurra pocas frases, pegado al micrófono, para que conste. Es la biblia actual ("pocas
  frases, cortas y calmadas") llevada un poco más lejos.
- **Primeros 3 s**:
  > *"Seis cincuenta y ocho. Que quede grabado que sí vine."*
- **Dónde entra y dónde se calla**: cinco o seis frases. Gancho; ~8 s "Mi turno es el cincuenta y dos."; después del
  049, "Ya habían pasado el cincuenta y uno."; después del desgarro, "¿Once cuarenta y siete?"; al oír el 052, "Es el
  mío." Se calla en el crujido (aguanta la respiración), en las hojas y desde que se va.
- **Qué cambia en la biblia**: casi nada (solo cuántas frases y que se oiga en susurro).
- **Riesgo**: el operador le dice al espectador qué sentir ("es el mío") y le quita parte del vacío. Un susurro de TTS
  suena falso. Se parece a Diego en "Unseen" (personaje que habla en la cinta). Y el final pierde fuerza: si la cinta
  es de alguien, la Hoja 4 ("usted tiene el turno siguiente") pega menos.
- **Voz**: Windows no sirve (Sabina no susurra y es la megafonía). ElevenLabs con voz susurrada distinta de Mem:
  ~200 caracteres; con tomas, **600 a 900 créditos**.
- **Mismo mundo**: débil. La Administración sigue solo en las hojas; cada operador es otra persona.

### C. Quien encontró la cinta (primera persona, fuera de la cinta)

- **Qué es**: la persona que tenía el turno 053 encontró la cámara en su silla y la cuenta desde fuera, en pasado.
- **Primeros 3 s**:
  > "Esta cámara estaba en mi silla. Todavía estaba grabando."
- **Dónde entra y dónde se calla**: gancho, una entrada a la mitad y el cierre ("Mi turno era el cincuenta y tres.
  Acaban de llamarlo."). Se calla en el resto.
- **Qué cambia en la biblia**: una voz fuera de la cinta con personaje propio.
- **Riesgo**: **es la forma de "Unseen"** (voz fuera, "la cinta que encontraron", epílogo que cuenta). Mezcla
  identidades aunque la voz sea otra. Y un testigo tiende a explicar.
- **Voz**: ElevenLabs, ~250 caracteres; **750 a 1,000 créditos**.
- **Mismo mundo**: cadena (quien encuentra la cinta N protagoniza la N+1). Engancha, pero rompe "cada cinta se
  entiende sola".

*Descartado como enfoque principal*: subtítulos de "evidencia" sin voz. Cuestan 0 y respetan el silencio, pero el
usuario pidió una voz que lo acompañe y el texto no la da. Queda como apoyo de A (el folio puede ir escrito en el
primer cuadro, en la fuente del OSD).

---

## 3. Estructura de suspenso (~88 s), con el enfoque A sobre "Turno siguiente"

Principio: **cada momento nuevo agrega un dato; nada se estira.** De 55 a 88 s entran tres momentos nuevos (la pregunta
plantada, el 050 que no coincide con la pantalla y la persiana que sube) más la voz y un cierre de serie.

| Tiempo | Qué pasa | Para qué |
|---|---|---|
| 0.0–3.2 | Cinta ya grabando, AF cazando el rojo. Cola de PA "...tanilla dos". **Expediente 1** (gancho). | Gancho: frase incompleta + imagen que no se deja ver. |
| 3.2–6.0 | Engancha `A-047`. Título de cámara `TURNO SIGUIENTE`. | El título contesta a medias la frase del gancho. |
| 6.0–10.5 | **Expediente 2**: folio, cita de las 7:00, turno 052. | **Pregunta plantada**: ¿cuándo llaman al 052 y qué pasa? |
| 10.5–16 | Hoja 1 (normal). | La regla base. |
| 16–21 | Campanita, 048. Nadie se levanta. | Primera rareza, suave. |
| 21–30 | Caminata. 051, luego regresa a 049. | Los números no siguen el orden; el 052 se acerca y se aleja. |
| 30–35 | Hoja 2 (rara). | La regla explica lo que acabamos de ver y nos prohíbe voltear. |
| 35–38 | Crujido atrás; respiración aguantada, cuadro congelado. | Primer miedo de verdad, sin enseñar nada. |
| 38–41 | **Expediente 3**: "En la sala no había otros usuarios." | El narrador empieza a no ser de fiar. |
| 41–47 | Ventanillas. Campanita: **"Turno A, cero cincuenta"**, y la pantalla sigue en 049. | Nuevo: la voz y la pantalla ya no coinciden. |
| 47–52 | Hoja 3 (se contradice). | La ventanilla a la que llaman no atiende. |
| 52–57 | **La persiana de la ventanilla 3 sube sola unos centímetros**, despacio (más de 1 s). Detrás, solo oscuridad. La cámara no se acerca. | **Curiosidad máxima** (~55 s): ¿qué hay detrás? No se contesta nunca. |
| 57–58 | Desgarro de tracking. | El lugar corta justo ahí. |
| 58–63 | Mismo encuadre: persiana **bajada** otra vez, 11:47, BAT 1/4. **Expediente 4**: "Cuatro horas con cuarenta y ocho minutos sin registro. No se reportaron incidentes." | Tiempo perdido; el expediente miente. |
| 63–70 | Primera fila; Hoja 4: "si está viendo esta grabación, usted tiene el turno siguiente". | **Momento de implicación** (~67 s): se cierra el gancho de 0.0 y ahora el espectador es parte. |
| 70–76 | Cámara apoyada en la silla. Campanita desafinada: **052**. | Se cumple la pregunta plantada. |
| 76–79 | El operador se levanta; pasos que se alejan fuera de cuadro. | Abandono. |
| 79–81 | `[SILENCIO]`, apagón (D2). La pantalla pasa sola a 053. | La herramienta más fuerte, intacta. |
| 81–85 | Todo vuelve. **Expediente 5 por la bocina**: "Turno A, cero cincuenta y tres. Ventanilla tres." | La voz que nos contaba era el lugar, y nos está llamando. |
| 85.0 | Pila agotada, cuadro congelado en 053. | Final de la biblia. |
| 85.5–88 | **Expediente 6**, limpio, sobre el congelado: "Esta es la primera cinta recuperada. Espere a que lo llamen." | Deja queriendo más e invita a la siguiente cinta. |

Para las apps: el primer cuadro ya tiene movimiento (AF), rojo y voz, sin título de entrada ni negro. El último
congelado en 053 casa con el primer cuadro (pantalla roja borrosa), así que la repetición en bucle parece continuar.

---

## 4. Recomendación

- **Enfoque**: A, la voz del expediente.
- **Duración**: ~88 s (rango 80–95). No más: en cuanto deja de pasar algo nuevo, se cae. Los Shorts aceptan 3 min,
  pero eso no es una razón para llenarlos.
- **Piloto**: rehacer **"Turno siguiente"** a 88 s. El lugar, la luz, las hojas y el sonido ya existen; los cambios
  son el guion, tres momentos nuevos y la voz. Así el usuario compara contra algo que ya conoce. La versión de 55 s se
  queda como está. Si el piloto funciona, la cinta 2 se escribe desde el principio con el expediente.
- **Voz**: primero un corte de prueba con Sabina limpia (0 créditos) para validar tiempos y estructura; la versión
  final, con una voz de ElevenLabs distinta de Mem (~1,500 créditos como tope), con cotización de `produccion`.
- **Lo que tiene que decidir el usuario** (está en "Decisiones pendientes"; el equipo no lo da por hecho):
  1. Voz y narrador: ¿expediente (A), operador (B) o testigo (C)?
  2. Con qué voz: ¿Sabina para probar y después ElevenLabs? ¿Cuál voz de stock (nunca Mem)?
  3. Duración: ¿~88 s como regla de canal o solo para el piloto?
  4. ¿Se rehace "Turno siguiente" como piloto o se aplica directo a la cinta 2?

---

## 5. Cambios a `canales/liminal/biblia/estilo.md` si el usuario aprueba A (NO aplicados)

**En "Sonido"**, después del punto "Megafonía", agregar:

> - **Voz del expediente**: la Administración leyendo el folio de la cinta, **fuera de la cinta**. Limpia, cerca, sin
>   eco ni filtro de bocina, tranquila, de trámite; nunca cuentacuentos. Solo dice lo que diría un formulario
>   (folios, horas, números de turno, frases de procedimiento); **nunca describe la imagen ni explica el lugar**. Seis
>   entradas como máximo y ≤ 25 % del tiempo. No entra mientras se lee una hoja, durante un `[SILENCIO]`, encima de
>   la megafonía ni dos veces seguidas sin un momento de cinta en medio. Sigue la misma escalera que las reglas:
>   normal → rara → se contradice → le habla a quien ve. Puede salir una vez por la bocina del lugar (con el filtro de
>   la megafonía), y esa es la última escalera. La misma voz en todas las cintas.

**En "Sonido"**, punto "Mezcla": cambiar "ambiente y música del lugar ~8 dB por debajo de las voces" por "ambiente y
música del lugar ~8 dB por debajo de las voces (megafonía, operador y expediente)".

**En "Texto en pantalla"**, segundo punto, quedar así:

> - `[PA]` para la megafonía, `[EXPEDIENTE]` para la voz del expediente (mismo estilo 608, no otra fuente), *cursiva*
>   para el operador, descripciones entre corchetes (`[PARPADEAN LAS LUCES]`, `[RUIDO DE CINTA]`, `[SILENCIO]`).

**En "La historia"**, primer punto, cambiar por:

> - La cámara cuenta; el expediente solo enmarca. Una cinta, una toma; el tiempo pasa por desgarros y saltos del reloj
>   del OSD.

**En "La historia"**, tercer punto, quedar así:

> - La duración la marca el recorrido; en cuanto deja de pasar algo nuevo, se acaba la angustia y se acaba la cinta.
>   En los primeros 3 s hay un gancho (una frase que no se entiende del todo hasta el final) y antes de los 10 s queda
>   plantada la pregunta de la cinta. Alrededor de los dos tercios va el momento de más curiosidad, y nunca se contesta
>   con imagen.

**En "Aperturas"**, agregar: "la voz del expediente sobre la cinta ya grabando, con una frase que se cierra al final".

**En "Finales"**, agregar: "la voz del expediente sale por la bocina del lugar y llama a quien está viendo; sobre el
congelado, la frase que deja abierta la siguiente cinta".

**En "Cambios a la biblia"**, agregar:

> - AAAA-MM-DD: voz del expediente (fuera de la cinta, de formulario, ≤ 6 entradas), su subtítulo `[EXPEDIENTE]`,
>   gancho en 3 s y pregunta antes de 10 s, apertura y final nuevos. Aprobado por el usuario.

(Si el usuario elige B en lugar de A, el único cambio es en "Operador": "hasta seis frases, en susurro, pegadas al
micrófono; ninguna describe lo que se ve".)
