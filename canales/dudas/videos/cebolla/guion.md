# Guion: La cebolla que se defiende

Lo escribe `guion`. Canal: `dudas`. Modo prueba, sobre la base (`src/dudas/_base/`). Voz plancton a **velocidad
natural**: los tiempos de aquí son estimados (~3.1 palabras por segundo); **mandan los de
`public/audio/dudas/cebolla/palabras.json`** y la animación se ajusta a la voz. Fuentes: [`fuentes.md`](fuentes.md)
(D1–D13).

- **En una frase**: Tilo ayuda en un puesto de verduras del mercado, sosteniendo el tazón bajo el molino donde la
  marchanta pica cebolla, y le brotan las lágrimas sin que nadie le haya hecho nada; **baja la cortina del puesto**,
  que por dentro es pizarrón, y descubre que la cebolla guarda por separado sus ingredientes, que al romperse **dos
  enzimas** arman un **gas que pica** como defensa, y que su ojo, por si acaso, **se lava**.
- **Gancho** (0–4 s): la manivela gira, la cebolla entra al molino, y a Tilo le saltan dos chorritos de lágrimas
  mientras sostiene el tazón muy serio. Mira la cebolla, ofendido. Remolino en **?** (3.2), entra la pregunta (3.6).
- **Final**: con lo aprendido ("que el aire se lleve el gas"), Tilo agarra el aventador del puesto y avienta la nube
  lejos de su cara… directo a la marchanta, a la que le empiezan a caer gotas. Avienta de regreso, la nube vuelve a él;
  de ida y vuelta, cada vez más rápido. La marchanta le quita el aventador con calma, la nube se va, los dos respiran…
  y llega un huacal lleno de cebollas. Tilo levanta el tazón, resignado, con el remolino escurrido.
- **Duración**: ~92 s estimados (2 760 cuadros a 30 fps); voz ~70 s (~3/4; si sobra, se recortan huecos, no frases).
- **Sellos**: S1 `2 enzimas` (D3) · S2 `30 s` con chico `desde el corte` (D7) · S3 `60 cm` (D8) · S4 **`GAS QUE PICA`**
  con chico `el ojo se lava` (D11, contesta, el más grande).

## Qué hay que construir

Escala: Tilo mide ~1 m. Todo redondeado, sombreado por bandas y contorno negro (biblia). **Nada de texto real, letreros,
precios escritos ni marcas** en todo el mercado. Tilo de cuerpo entero y con su ropa de siempre; no se moja ni se
mancha (las lágrimas son gotas aparte que saltan de sus ojos, **no deforman su cara**).

### Lugar: un puesto de verduras dentro de un mercado, a media mañana

- **El puesto** (~2.5 m de frente): estructura de tubo pintado de verde, **toldo de lona** a rayas rosa mexicano y
  blanco, mostrador de madera con tabla de picar de madera clara. Huacales de madera con montañitas de **jitomates,
  chiles verdes, limones, cebollas blancas y cabezas de ajo** (cada verdura con su color plano y brillo de vinil).
  Del techo cuelgan un foco desnudo y una tira de **papel picado** sin dibujos de nada real (solo picos y rombos).
- **Cortina metálica enrollable** del puesto, enrollada arriba del frente, con su jaladera abajo. **Por dentro es un
  pizarrón negro** (eso solo se ve cuando baja).
- **Aventador de palma tejida** colgado de un clavo en un poste del puesto (se usa en el remate).
- **Fondo**: el pasillo del mercado con otros puestos desenfocados (flores, frutas, ollas de barro), luz de tragaluz;
  sin gente visible.
- Luz: cálida del foco + luz blanca de tragaluz desde arriba; sombra de contacto bajo Tilo.

### La marchanta

- Personaje de caricatura del puesto, **visto solo del pecho para abajo**: la cámara a la altura de Tilo (~1 m) la
  corta natural. Delantal de cuadritos con bolsa, blusa lisa, **manos grandes de caricatura** del mismo lenguaje que
  las de Tilo (redondas, contorno negro). **Nunca se le ve la cara**; no tiene nombre ni habla.
- Ella es la única que opera el molino. **No hay cuchillos en pantalla** en ningún momento.

### Objetos

- **Molino de manivela** de caricatura, de hierro pintado de verde, prensado al mostrador: embudo arriba, manivela al
  lado, boquilla al frente por donde sale la cebolla picada. El filo nunca se ve (va adentro). **Tilo nunca toca el
  embudo ni la manivela**: solo sostiene el tazón bajo la boquilla.
- **Tazón de peltre** azul con orilla negra (Tilo lo sostiene con las dos manos).
- Cebollas blancas enteras (con su rabito seco) y una **cabeza de ajo**.
- **Huacal lleno de cebollas** (aparece en el último gag).

### Efectos

- **Bajar la cortina** (entrada a la explicación, nueva): Tilo brinca, agarra la jaladera y la baja de un jalón: la
  cortina rueda hacia abajo con estruendo y, **al pegar en el piso (10.4), todo se congela** (de la base: silencio de
  golpe, color a papel). Queda una lágrima de Tilo **suspendida en el aire**, pedacitos de cebolla congelados saliendo de
  la boquilla y la mano de la marchanta a medio giro. La cara interior de la cortina es el pizarrón: el gis dibuja ahí y
  sus dibujos **se despegan y salen** al espacio del puesto en 3D. Distinto de encogerse (`dedos-arrugados`), crecer
  (`luna`) o congelar un rayo (`cielo`).
- **La célula-huacal**: una cajita de gis del tamaño de un huacal grande (a la cintura de Tilo). Dentro, **bolitas
  amarillas** sueltas (las moléculas con azufre) y un **cajón aparte con cerrojito** (la vacuola) donde vive la
  **maquinita 1**: aparato chiquito de gis con engranes y manivelita, simpático (la enzima). No se ve como cuchillo ni
  tijera.
- **La maquinita 2** (otra forma: de resorte y fuelle) que aparece en "segunda enzima" y convierte lo que sale de la 1
  en **nubecitas de gas**: nubes de gis verde clarito con forma de gota, que flotan.
- **Ajo de gis**: la cabeza de ajo del puesto con su célula dibujada al lado: tiene maquinita 1 y el lugar de la 2
  **tachado** con `X`; letrero `AJO`.
- **Animalito de gis** (un conejito genérico, de trazo simple) que muerde una cebolla de gis: le sale la nubecita, le
  saltan lágrimas y se va brincando. Sin daño, solo susto.
- **Reloj de gis** de manecillas junto a una nubecita que crece mientras la manecilla da media vuelta.
- **La capa-globo**: una capa de cebolla dibujada inflada; se rompe y escupe una fuente de **gotitas** que suben junto
  a una **regla de gis** parada en el piso, hasta la marca de 60 (más o menos a la altura de la barbilla de Tilo; que
  `animacion` la ajuste a la escala real de Tilo y avise si queda en otra parte del cuerpo).
- **El ojo de gis**: un ojo enorme dibujado en la cortina (~2 m), visto de lado: su domo del frente (la córnea) con
  **rayitas de nervio** que se encienden en rojo; un "cable" de gis que va a una **campana de alarma**; arriba y afuera
  del ojo, una **llave de agua de gis** (la glándula lagrimal) que suelta agua de gis sobre el ojo y lava las nubecitas.
- **El gas visible en el remate**: después del descongelado, el gas sigue viéndose como **nubecita verde clarito de
  gis** (único rastro del pizarrón que se queda), para que el ping-pong se entienda.

## Textos en imagen

- **Pregunta** (arriba, 12–28 %, de 3.6 s al congelado 10.4 s): **¿Por qué la cebolla / te hace llorar?** No se encima
  con el remolino en **?** ni con el toldo.
- **Gis sin sello** (sin `á é í ó ú ñ`): `AJO` con la `X` sobre la maquinita 2 (N10); la regla con marcas `0`, `20`,
  `40`, `60` (N13).
- **Sellos de gis** (cada uno entra en la palabra que lo dice; ninguno lleva acentos ni `ñ`):
  - S1 `2 enzimas`, junto a las dos maquinitas, en "segunda" (~27.6).
  - S2 `30 s`, junto al reloj, en "treinta" (~46.4); chico `desde el corte`.
  - S3 `60 cm`, en la regla, en "sesenta" (~52.2).
  - S4 **`GAS QUE PICA`**, el más grande, en "pica" (~68.2); chico `el ojo se lava` en "lava" (~71.2). Es la
    respuesta.
- **Subtítulos** de un renglón en pedazos cortos (los de la base), sin tapar la cara de Tilo, el tazón ni la
  boquilla del molino; en el remate, sobre el mostrador liso, no sobre la nubecita.

## Línea de tiempo (estimada; ajustar a `palabras.json`)

| # | Inicio | Qué se ve (cámara) | Voz (frase con inicio) | Remolino / Tilo | Sonido |
|---|---|---|---|---|---|
| 1 | 0.0 | **Medio** a la altura de Tilo, dentro del puesto: la marchanta (del pecho para abajo) mete una cebolla al embudo y gira la manivela; sale cebolla picada a la boquilla y cae al **tazón** que Tilo sostiene muy formal, de puntitas. A los 2 s le **saltan dos chorritos de lágrimas** (de caricatura, en arco), con la cara seria. | **N1** (0.2) | normal → tiembla con cada sollozo | Entra el motivo (acordeón). *Cric-cric* de la manivela, *chop-chop* húmedo. Sorbido. |
| 2 | 3.0 | **Cerrado** a Tilo: baja la vista a la cebolla del huacal como diciendo "¿yo qué te hice?". | (fin de N1) | **?** (3.2) | **T1** "¿mm?" con sorbido (3.2). *Boing* del remolino. |
| 3 | 3.6 | Entra la **pregunta** con rebote. | — | ? | Golpecito de la pregunta. |
| 4 | 4.6 | Medio: Tilo revisa la cebolla de cerca (sin tocarse los ojos): la voltea, la sacude, la oye. Nada. Le salta otra lágrima. | **N2** (4.6) | ? | **T2** "¿hm?" (7.4). |
| 5 | 8.0 | Tilo deja el tazón en el mostrador, brinca, agarra la **jaladera de la cortina** y la baja de un jalón. La cámara queda **dentro** del puesto. Al pegar la cortina en el piso (10.4): **congelado**. Se va la pregunta. | **N3** (8.2) | ? → sorpresa | Rodar metálico de la cortina; ¡CLANG! al pegar en el piso y **silencio de golpe**. Se corta la música. |
| 6 | 10.6 | Medio general del puesto congelado: la lágrima de Tilo flotando, los pedacitos de cebolla en el aire, la mano de la marchanta a medio giro. Tilo camina entre ellos; le da un toquecito a su propia lágrima flotante: suena a cristal. | — | ? | Zumbido suave del congelado. "Tin" de cristal. |
| 7 | 12.0 | Tilo toma un pedacito congelado, le despega **una capa** delgadita y la mira contra el foco. El gis la dibuja grande en la cortina: una cuadrícula de **cajitas**. Una cajita **se despega** del pizarrón y cae al piso como **huacal de gis**. | **N5** (12.0) | ? | Raspón de gis; "tin" por trazo; golpe hueco al caer el huacal. Desde aquí, base muy baja (ver música). |
| 8 | 17.0 | Medio: Tilo se asoma al huacal-célula: bolitas amarillas sueltas y un **cajón con cerrojito**, donde la **maquinita 1** gira su manivelita. Tilo empuja una bolita hacia el cajón: rebota en la pared. Lo intenta otra vez: rebota. | **N6** (17.0) | ? | *Plic* de bolitas; *tonk* al rebotar; tic-tic de la maquinita. |
| 9 | 23.4 | Tilo jala el cerrojito: el huacal **se rompe** en pedazos de gis y todo se revuelve. La maquinita 1 se come bolitas amarillas y las escupe chuecas; **pop**: aparece la **maquinita 2** (de resorte), que se traga las chuecas y suelta **nubecitas de gas** verdes. **S1** `2 enzimas` en "segunda" (~27.6). | **N8** (23.4) | ? (rebota con cada pop) | Crujido de gis; *ñam-ptú* de la 1; *boing-fsss* de la 2. Sello con golpe. |
| 10 | 29.8 | Las nubecitas flotan hacia arriba. Una pasa frente a la cara de Tilo: le salta una lágrima de un ojo (solo una, chiquita). | **N9** (29.8) | ? | **T3** "¡ay!" (32.6). |
| 11 | 33.4 | Tilo trae del huacal la **cabeza de ajo** (congelada, la despega del aire). El gis dibuja su célula al lado: maquinita 1 sí, maquinita 2 **tachada** (`X`), letrero `AJO`. Tilo huele el ajo de cerca: nada de lágrimas; levanta los hombros. | **N10** (33.4) | ? | Raspón del tache. Notita de acordeón que sube (solo el fuelle, sin melodía). |
| 12 | 38.6 | El gis dibuja un **conejito** que muerde una cebolla de gis: *puf*, nubecita; al conejito le saltan lagrimitas y se va brincando, ofendido. Tilo se ríe tapándose la boca. | **N11** (38.6) | ? | *Ñac* del mordisco, *puf*, brinquitos que se alejan. **T4** risita (43.4). |
| 13 | 44.0 | Junto a una nubecita, el gis dibuja un **reloj**; la manecilla da media vuelta y la nube **crece** al mismo tiempo. Tilo sigue la manecilla con la cabeza. **S2** `30 s` en "treinta" (~46.4), chico `desde el corte`. | **N12** (44.0) | ? (gira con la manecilla) | Tic-tac de madera; la nube se infla con un *fuuu*. |
| 14 | 48.4 | Una capa de cebolla de gis, inflada como globo, **revienta** y escupe una fuente de gotitas hacia arriba. El gis para una **regla** junto a Tilo: las gotitas suben hasta la marca 60, a la altura de su barbilla. Tilo se mide contra la regla con la mano plana y traga saliva. **S3** `60 cm` en "sesenta" (~52.2). | **N13** (48.4) | ? | *¡Pfssht!* y gotitas agudas (*pip-pip-pip*) que suben. **T5** "glup" (53.4). |
| 15 | 54.0 | **General**: el gis dibuja en la cortina un **ojo enorme** de lado. Una nubecita viaja hasta él. Cuando toca el domo del frente (la córnea), las **rayitas de nervio** se encienden en rojo. El "cable" del nervio baja al piso y Tilo lo sigue caminando a su lado. | **N14** (54.0) | ? | Chasquidos suaves (no eléctricos: como burbujitas que truenan, *pip-pip*) al encenderse los nervios. |
| 16 | 59.8 | El cable llega a una **campana de alarma** que suena; Tilo se tapa las orejas. Luego gira con las dos manos la **llave de agua** de gis (dibujada a su altura, con un tubo que sube hasta arriba del ojo): cae agua de gis sobre el ojo y **lava** las nubecitas, que se van escurriendo. | **N15** (59.8) | ? | ¡Riiing! de campana (corto); rechinido de la llave; chorro de agua y gorgoteo. |
| 17 | 65.4 | **Cerrado** a Tilo con el ojo de gis detrás, lavándose. **S4** **`GAS QUE PICA`** en "pica" (~68.2), el más grande; chico `el ojo se lava` en "lava" (~71.2). | **N16** (65.4) | **!** en "pica" (68.2) | *Boing* del remolino. Acorde completo de acordeón. **T6** "¡aaah!" (71.8). |
| 18 | 71.8 | Tilo señala el sello y asiente, con el **!** (≥ 1.5 s sin voz). | — | ! | Cola del acorde. |
| 19 | 73.6 | Medio: Tilo voltea a ver el **aventador** colgado del poste. El gis dibuja flechas de **viento** que se llevan una nubecita lejos de una cara de gis. Luego un **copo de nieve** de gis junto a una cebolla de gis: Tilo lo mira, se encoge de hombros con las palmas arriba. | **N17** (73.6) | ! | *Fuuu* de viento de gis; cristalito del copo. |
| 20 | 79.8 | **Descongelado**: la cortina sube sola enrollándose, el gis se vuelve polvo, regresa el color y el ruido del mercado; la lágrima flotante cae y hace *plic* en el mostrador; la manivela vuelve a girar. Del tazón sube una **nubecita verde** (el gas, visible). | — | ! | Rodar de la cortina hacia arriba; murmullo de mercado (sin palabras entendibles). Regresa el motivo, más juguetón. |
| 21 | 80.8 | **Remate.** Tilo descuelga el aventador, se planta y **avienta** fuerte: la nubecita se va lejos de su cara… hacia arriba, al lado de la marchanta. La manivela **se detiene**. Silencio. Cae una **gota grande** desde arriba del cuadro y hace *plic* en la tabla. Y otra. | **N18** (81.6) | ! → se le cae a medio lado (83.0) | Cada aventón es un apretón de fuelle del acordeón (*uaaa*). *Plic… plic.* |
| 22 | 84.2 | Tilo esconde el aventador detrás de la espalda (culpable). Lo piensa, y avienta **al revés**: la nube regresa a él y le saltan los chorritos. Avienta otra vez: *plic* del otro lado. **Ping-pong**: la nube va y viene entre los dos, cada vez más rápido; chorritos de Tilo, gotas de la marchanta, alternados. | — | caído de lado, rebota con cada aventón | **T7** "uy" (84.4). Fuelle *uaa-uii-uaa-uii* acelerando; *plic* y sollozo de Tilo alternados. |
| 23 | 87.8 | La **mano de la marchanta** baja, toma el aventador con calma y lo cuelga en su clavo. La nube se deshace en el aire. Los dos se quedan quietos; ya no cae nada. | — | normal | Silencio corto. **T8** suspiro de alivio (88.6). |
| 24 | 89.2 | La marchanta pone en el mostrador un **huacal lleno de cebollas** (golpe sordo, la cámara se abre para que se vea la montaña). Mete la primera al embudo y gira. Tilo, resignado, levanta el tazón bajo la boquilla; ya le asoma una lágrima. | — | **escurrido**: se dobla hacia abajo con una gotita en la punta (89.8) | Golpe del huacal; *cric-cric*. **T9** sorbido resignado (90.4). El motivo una vez, lento; su bajada de medios tonos cae con el sorbido y cierra en si♭. |
| 25 | 91.6 | Fin (medio, sigue girando la manivela). | — | escurrido | — |

## Texto para la voz (plancton, velocidad natural)

```
N1   Tilo ayuda en el puesto de verduras… y la cebolla lo hace llorar.
N2   Nadie lo regañó. ¿Qué le hizo esa cebolla?
N3   Se cierra el puesto: hora de investigar.
N5   La cebolla está hecha de capas, y cada capa, de cajitas: sus células.
N6   En cada una guarda moléculas con azufre y, en otro cajón, una enzima: una maquinita. Entera, las tiene separadas.
N8   Al picarla, las cajitas se rompen: la enzima cambia esas moléculas… y una segunda enzima las vuelve gas.
N9   Se llama factor lacrimógeno: lo que hace llorar.
N10  Su primo, el ajo, casi no tiene esa segunda enzima: por eso no hace llorar.
N11  ¿Y para qué? Es su defensa: espanta a los animales que la quieren morder.
N12  El gas llega a su máximo como a los treinta segundos de cortar.
N13  Y al romperse, cada capa escupe gotitas de jugo que suben hasta unos sesenta centímetros.
N14  Llega al ojo. Su capa del frente, la córnea, está llena de nervios que sienten ardor.
N15  Los nervios dan la alarma… y el ojo abre la llave: lágrimas para lavar el gas.
N16  O sea: la cebolla se defiende con un gas que pica… y tu ojo, por si acaso, se lava.
N17  ¿Trucos? Que el aire se lleve el gas, lejos de tu cara. ¿Enfriarla antes? Eso todavía se discute.
N18  El aire sí se lleva el gas… a otro lado.
```

(No hay N4 ni N7: se juntaron con otras frases al recortar; los números se dejan así para que coincidan con la línea
de tiempo.)

Datos por frase: N5–N6 = D1 · N8 = D2–D3 · N9 = D4 · N10 = D5 · N11 = D6 · N12 = D7 · N13 = D8 · N14 = D9 · N15 = D10 ·
N16 = D11 (la respuesta) · N17 = D12–D13 · N18 = D12 (la escena).

**Sonidos de Tilo** (sin palabras, la voz fija de la base): T1 "¿mm?" con sorbido · T2 "¿hm?" · T3 "¡ay!" ·
T4 risita · T5 "glup" · T6 "¡aaah!" · T7 "uy" · T8 suspiro de alivio · T9 sorbido resignado. Los sollozos del gancho
y del ping-pong son hipitos cortos de la misma voz, sin palabras.

## Para el equipo

- **`sonido`** — **música propia**: **acordeón sintetizado** (lengüetas con algo de trémolo y el aire del fuelle
  audible), como de pasillo de mercado, en **Si bemol mayor, 4/4**, ~104 negras por minuto: bajo en 1 y 3, acorde
  cortito en 2 y 4. **Motivo propio de 8 notas**: sube en arpegio fa–si♭–re–fa (alegre, de mercado) y baja **por medios
  tonos** mi♭–re–re♭–do, como un **moqueo**, antes de caer en si♭. No copiar ninguna melodía conocida (ni de organillo
  ni de canción popular). Silencio de golpe en el ¡CLANG! de la cortina (10.4). En la explicación (desde 12.0) solo el
  **fuelle respirando** en 1 y 3 (aire sin notas) y un "tic" de madera en 2 y 4, muy bajo. Acorde completo en la
  respuesta (68.2). Regresa el motivo en el descongelado (79.8). En el ping-pong (84.2–87.8), **cada aventón es un
  apretón del fuelle** (*uaaa* al ir, *uiii* al volver), acelerando. Cierre: el motivo una vez, lento; la bajada de
  medios tonos coincide con el sorbido de Tilo (T9) y cierra en si♭. Distinto de la marimba en Sol 3/4, el pizzicato en
  Fa 6/8 y el pizzicato en Mi♭ 2/4. El murmullo del mercado: voces lejanas sin palabras entendibles.
- **`animacion`**: **seguridad**: no hay cuchillos ni filos en pantalla; la cebolla la pica la marchanta con el molino
  de manivela, que solo ella opera; Tilo solo sostiene el tazón bajo la boquilla y **nunca mete la mano al embudo ni
  toca la manivela**. **Nadie se talla los ojos** (ni Tilo ni la marchanta): las lágrimas brotan y caen solas. La
  marchanta se ve **solo del pecho para abajo** en todo el video (si una toma la mostraría más arriba, se baja la
  cámara). Las maquinitas de gis son engranes y resortes, nada que corte. La entrada a la explicación es **sin cambio
  de escala**: bajar la cortina congela el mundo y su cara interior es el pizarrón; los dibujos salen de ella al
  espacio del puesto. El gas, después del descongelado, sigue visible como nubecita verde de gis. Tilo no cambia (las
  lágrimas son partículas aparte; su cara y su remolino no se deforman).
- **Para la sesión principal** (datos débiles): D7 (`30 s`) lo repiten dos fuentes de divulgación sin citar el
  experimento; por eso "como a los". D8 (`60 cm`) es de un estudio de laboratorio con cuchilla de guillotina (2025),
  no de cocina; la voz no menciona el cuchillo. D13 ("¿Enfriarla?") se dice como **discutido** porque las fuentes se
  contradicen (un estudio de 2025 encontró más gotitas con la cebolla fría). El truco del cuchillo afilado (X1 en
  `fuentes.md`) está bien respaldado pero **no se dice**; si lo quieren, cabe en N17 sin imagen de cuchillo. El "ácido
  sulfúrico en el ojo" (X2) se dejó fuera a propósito.
- **En qué se distingue**: un **puesto de mercado** a media mañana (no cocina, cuarto, tina, patio ni banqueta; los
  otros dos de hoy son mesa de picnic y sala); entra a la explicación **bajando la cortina del puesto** (pizarrón por
  dentro), sin encogerse, crecer ni congelar un rayo; la secuencia va célula-huacal → dos maquinitas → ajo → defensa →
  reloj → gotitas → ojo → alarma y llave → respuesta → trucos; **hay otro personaje** (la marchanta, sin cara); el
  remate no es una pelota que le pega ni un dibujo de gis: es un **ping-pong de gas** con el aventador (el truco
  aprendido le sale "a otro lado") y termina en **resignación**, con el remolino **escurrido** con una gotita (no en
  **?**, erizado, en órbita ni normal). Gesto nuevo para la base solo si hace falta: **remolino escurrido**; si no sale,
  remolino caído de lado con una lágrima de partícula en la punta.

**Decidido por la sesión principal (2026-12-06):** el guion se queda como está (los datos débiles ya van con "como", "unos" y "todavía se discute"); no se agrega el truco del cuchillo. El usuario dio libertad para decidir mientras no está.
