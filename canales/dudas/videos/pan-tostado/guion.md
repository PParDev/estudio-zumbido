# Guion: El pan que siempre cae mal

Lo escribe `guion`. Canal: `dudas`. Primera prueba (modo prueba). Debe alcanzar para que `animacion` y `sonido`
trabajen sin otro documento.

- **En una frase**: a Tilo se le cae el pan tostado con la mantequilla abajo; el tiempo regresa y se congela, la cocina
  se vuelve pizarrón y se ve que el pan solo alcanza a dar media vuelta antes de llegar al piso; Tilo lo entiende,
  intenta ganarle a la física untando el pan por abajo… y el que termina del lado de la mantequilla es él.
- **Gancho** (0–3 s): el pan se resbala de la orilla, *splat* boca abajo, el remolino se enrosca en **?** y aparece la
  pregunta.
- **Final**: el plan funciona (el pan cae con la mantequilla arriba), pero la mantequilla de abajo dejó una embarrada en
  la mesa; Tilo se apoya para celebrar, resbala y cae de cara en ella. El remolino vuelve a enroscarse en **?**.
- **Duración**: 61 s (1 830 cuadros a 30 fps).
- **Fuentes**: [`fuentes.md`](fuentes.md). Sellos: S1 = D1, S2 = D4 (contesta), S3 = D5, S4 = D6. Frase sin sello: D3.

## Qué hay que construir

Escala del mundo en metros (Tilo mide ~1 m; la mesa le llega al pecho). Todo con formas simples y redondeadas,
sombreado por bandas y contorno negro (biblia). Nada de texto real ni marcas en ningún objeto.

### Lugar: la cocina de Tilo (de mañana)

- **Diorama** de una cocina chica: piso de **mosaico a cuadros** (crema y verde pálido, losetas de 30 cm), pared amarillo
  mantequilla clara, zoclo blanco. Una **ventana** con luz de sol cálida que entra de lado (de izquierda a derecha) y
  una maceta con una planta redonda.
- **Mesa**: de madera color miel, rectangular (1.2 × 0.8 m), **75 cm de alto** exactos (la medida se dibuja después),
  patas redondeadas, cubierta de 4 cm con canto redondeado. La orilla del frente es la importante: queda a cuadro.
- **Barra** al fondo con un **tostador** genérico (caja redondeada color crema, una palanca, sin logo) y un frasco.
- **Silla** de madera a un lado (Tilo no se sube a ella en ningún momento).

### Objetos

- **Plato** blanco redondo (~20 cm), con borde azul.
- **Pan tostado** ×2 (el de la duda y el del remate): cuadrado de **10 cm** con orilla redondeada, 1.2 cm de grueso,
  migajón dorado tostado con orilla café; **cara con mantequilla** de amarillo más claro y brillante, con un cuadrito de
  mantequilla derritiéndose. La cara con mantequilla tiene que leerse desde lejos (es lo que se sigue en todo el video).
- **Cuchillo de untar** de punta redonda (nada de cuchillo filoso).
- **Barra de mantequilla** en su platito.
- **Embarrada de mantequilla** (remate): franja amarilla brillante de ~25 cm sobre la mesa, del centro a la orilla, que
  deja el pan del remate al deslizarse con la mantequilla abajo.

### Efectos

- **Rebobinado** (7.0–9.0 s): el pan sube del piso y regresa a la orilla en reversa, con estela de caricatura.
- **Congelado** (9.0 s): todo se queda quieto; el color baja de saturación y la cocina toma **tono papel azul plano**;
  partículas de polvo quietas en el rayo de sol. Solo Tilo y los trazos de gis se mueven.
- **Pizarrón dentro de la escena 3D**: trazos de gis blanco que avanzan (no aparecen de golpe), con su "tin":
  1. **Flecha curva de giro** sobre el pan inclinado en la orilla (eje en el canto de la mesa).
  2. **Línea de medida** vertical del piso a la cubierta, con topes: **S1 75 cm**.
  3. **Trayectoria de la caída**: 5 **panes fantasma** de gis (contorno blanco, la cara de mantequilla rellena de
     amarillo pálido) a lo largo de la caída, cada uno más girado: 0°, 45°, 90°, 135°, 180°. Encima, **flecha de media
     vuelta** (arco de 180°): **S2 ½ vuelta**.
  4. **Mesa fantasma de 3 m**: la línea de medida se estira hacia arriba hasta 3 m y se dibuja una mesa de gis altísima;
     la trayectoria nueva muestra una **vuelta completa** (arco de 360°, panes fantasma hasta 360°): **S3 3 m**.
  5. **Lluvia de panes de gis**: muchos panes chiquitos (unos 50) cayendo en el fondo en cuadrícula; 31 de cada 50
     quedan con amarillo abajo y se marcan con una palomita: **S4 62 %**.
- **Descongelado** (49.3 s): el color regresa de golpe, los trazos de gis se borran como polvo.
- **Remolino** (biblia): normal / **?** / **!** / caído de lado, con los tiempos de la línea de tiempo.

## Textos en imagen

- **Pregunta** (arriba, zona 12–28 %, letra redonda gruesa, blanca con contorno oscuro; entra con rebote a los 2.4 s y
  se va a los 9.0 s): **¿Por qué el pan tostado siempre cae del lado de la mantequilla?** (en dos o tres renglones).
- **Sellos de dato** (gis dentro de la escena, número grande y unidad más chica):
  - **S1** `75 cm` (19.0 s, junto a la línea de medida).
  - **S2** `½ vuelta` (26.6 s, sobre el arco de 180°; abajo, más chico, `180°`). Es el sello principal: el más grande.
  - **S3** `3 m` (36.0 s, arriba de la mesa fantasma).
  - **S4** `62 %` (45.0 s, sobre la lluvia de panes; abajo, chico, `cayeron con la mantequilla abajo`).
- **Subtítulos** palabra por palabra en el tercio bajo (~68 %), solo de la voz del narrador.

## Línea de tiempo

Inicios en segundos. N# = narrador (voz de prueba Sabina, ritmo normal ~2.3 palabras/s). T# = sonidos de Tilo (sin
palabras). Remolino: **normal**, **?**, **!**, **caído**.

| # | Inicio | Qué se ve (cámara) | Voz (frase con inicio) | Remolino | Sonido |
|---|---|---|---|---|---|
| 1 | 0.0 | **La duda.** Plano medio, cámara a la altura de la cabeza de Tilo, 40 mm, un poco de lado. Tilo llega caminando con el plato y el pan untado, contento; deja el plato en la mesa con el pan **sobresaliendo de la orilla**. Al voltear hacia la ventana, su codo roza el plato. | — | normal (rebota con el paso) | Motivo de marimba (alegre, corto). Pasos blanditos. "Toc" del plato. |
| 2 | 1.3 | Cámara baja rápido a la orilla. El pan se asoma, se inclina y se va de la mesa girando. Tilo voltea. | — | normal | *Whoosh* chico. **T1** "¡oh!" (1.5) |
| 3 | 1.9 | Cerrado al piso: el pan cae **con la mantequilla abajo**. Rebote mínimo. | — | normal | **Splat** húmedo. La marimba se corta. |
| 4 | 2.2 | Cerrado a la cara de Tilo mirando abajo; las cejas suben. El remolino se enrosca en **?** con rebote (0.4 s). Entra la **pregunta** arriba con rebote (2.4). | — | **?** (2.2) | **T2** "¿mm?" (2.3). "Boing" corto del remolino. |
| 5 | 3.0 | Plano medio: Tilo se agacha, mira el pan, mira la mesa, mira el pan. | **N1** (3.0) "Otra vez del lado de la mantequilla." | ? | — |
| 6 | 6.4 | Tilo se rasca la cabeza junto al remolino. | **N2** (6.4) "¿Pura mala suerte? Regresemos el tiempo." | ? | — |
| 7 | 7.0 | **Rebobinado**: el pan despega del piso y regresa en reversa hasta la orilla. Cámara sube con él. | (sigue N2) | ? | Rebobinado de caricatura (cinta acelerada al revés, sin look de cinta en imagen). |
| 8 | 9.0 | **Congelado**: el pan queda quieto, inclinado sobre la orilla. Color a papel azul. Se va la pregunta. Tilo, sorprendido, se endereza y camina hacia la orilla. Plano medio, cámara a 1.1 m. | — | ? | Sonido de **congelado**: todo se calla, queda un zumbido suave. |
| 9 | 10.2 | Plano cerrado a la orilla: el pan y el canto de la mesa. Se dibuja la **flecha curva de giro** con eje en el canto. Tilo asoma la cabeza por un lado. | **N3** (10.2) "Nadie avienta el pan: se asoma por la orilla," | ? | "Tin" de gis. |
| 10 | 14.4 | La flecha termina de dibujarse; el pan fantasma gira unos grados sobre el canto. | **N4** (14.4) "se inclina, y empieza a girar." | ? | "Tin". |
| 11 | 17.6 | Plano general de lado (la mesa completa, del piso a la cubierta), cámara a 0.8 m. Se dibuja la **línea de medida** del piso a la cubierta. Tilo camina hasta ella y se para al lado: le llega al pecho. Aparece **S1 75 cm** (19.0). | **N5** (17.6) "La mesa mide unos setenta y cinco centímetros." | ? | "Tin" ×2 (topes). "Plop" del sello. |
| 12 | 21.6 | Mismo plano. Un pan fantasma cae rapidísimo de la orilla al piso y se borra. Tilo lo sigue con los ojos y casi no alcanza. | **N6** (21.6) "Cae en menos de medio segundo." | ? | *Whoosh* muy corto. |
| 13 | 24.6 | Cámara se acerca a la trayectoria (plano medio, de lado). Se dibujan los **5 panes fantasma** uno tras otro (0° a 180°) y el **arco de media vuelta**. Aparece **S2 ½ vuelta** (26.6), el sello más grande. | **N7** (24.6) "Solo le da tiempo de dar media vuelta." | ? | "Tin" por pan (5, subiendo de tono). Sello con golpe más grande. |
| 14 | 28.6 | Tilo señala el primer pan fantasma (amarillo arriba) y luego el último (amarillo abajo). Cerrado a la cara: le cae el veinte; el remolino se estira en **!** (32.4), justo al terminar "abajo". | **N8** (28.6) "Empezó con la mantequilla arriba… y acaba abajo." | **!** (32.4) | **T3** "¡oh!" de entendido (32.5). "Boing" largo del remolino. |
| 15 | 33.2 | Plano general, cámara sube despacio (tilt). La línea de medida se estira hasta **3 m**; se dibuja la **mesa fantasma** altísima y la trayectoria de **vuelta completa** (360°). Tilo echa la cabeza para atrás para verla. Aparece **S3 3 m** (36.0). | **N9** (33.2) "Para caer bien, la mesa tendría que medir unos tres metros." | ! | "Tin" largo subiendo. Sello. |
| 16 | 38.5 | La mesa fantasma se borra. Al fondo empieza la **lluvia de panes de gis** en cuadrícula. Cámara baja a plano medio de Tilo de frente con la lluvia detrás. | **N10** (38.5) "Y lo probaron niños de muchas escuelas, con miles de panes." | ! | Muchos "tin" chiquitos, como lluvia. |
| 17 | 43.8 | Los panes de la lluvia quedan en el piso de gis; se marcan las palomitas. Aparece **S4 62 %** (45.0). Tilo asiente muy serio. | **N11** (43.8) "Sesenta y dos de cada cien cayeron con la mantequilla abajo." | ! | Sello. |
| 18 | 49.3 | **Descongelado**: el color regresa, el gis se vuelve polvo. El pan de la duda termina de caer al piso (*splat* chiquito, ya sin drama). Plano medio. | — | ! | Sonido de descongelado. Regresa la marimba con otro ritmo, sigiloso (pizzicato). |
| 19 | 50.0 | **Remate.** Tilo pone otro pan en la mesa, lo voltea y le **unta la mantequilla por abajo**; lo deja con la mantequilla hacia la mesa y lo empuja hasta la orilla (deja la **embarrada**). Mira a cámara con las cejas de "ya verás". Plano medio, cámara a la altura de la mesa. | **N12** (50.0) "Tilo tiene un plan." | ! | Untado (raspón suave). **T4** risita traviesa (51.6). |
| 20 | 53.0 | Cerrado a la orilla: Tilo empuja el pan con un dedo (anticipación). El pan se asoma, se inclina, da media vuelta… y cae **con la mantequilla arriba**. | — | ! | *Whoosh*. "Plop" seco y limpio (sin splat). |
| 21 | 54.4 | Plano medio: Tilo celebra (brazos arriba, saltito); el remolino hace el **!** más alto posible. Para presumir, se recarga con las dos manos en la mesa… | — | ! (más alto) | **T5** "¡je je!" de triunfo (54.5). Acorde de marimba de victoria. |
| 22 | 56.0 | …justo en la **embarrada**: las manos resbalan, Tilo se va de frente y cae **de cara sobre la mantequilla** de la mesa (caída cortita, desde parado, sin altura). | — | se eriza (56.2) | Rechinido de resbalón. *Whoosh*. **Splat** blandito. La música se corta. |
| 23 | 57.4 | Cerrado: Tilo levanta la cara; la mejilla y la nariz brillan de mantequilla. Parpadea dos veces. Mira el pan del piso (perfecto, mantequilla arriba). El remolino cae de lado… y se vuelve a enroscar despacio en **?** (59.5). | — | caído (57.6) → **?** (59.5) | **T6** quejidito (57.6). **T7** "¿mm…?" bajito (59.6). "Boing" chiquito y desafinado. |
| 24 | 60.5 | Fin. Corte a negro (o congelado del último cuadro). | — | ? | Nota final de marimba, corta. |
|  | 61.0 | Último cuadro. | | | |

## Texto para la voz

Para `sonido`: una frase por renglón, con su inicio. Números ya escritos como se dicen. Las pausas marcadas con "…"
son de ~0.4 s.

```
N1  3.0   Otra vez del lado de la mantequilla.
N2  6.4   ¿Pura mala suerte? Regresemos el tiempo.
N3  10.2  Nadie avienta el pan: se asoma por la orilla,
N4  14.4  se inclina, y empieza a girar.
N5  17.6  La mesa mide unos setenta y cinco centímetros.
N6  21.6  Cae en menos de medio segundo.
N7  24.6  Solo le da tiempo de dar media vuelta.
N8  28.6  Empezó con la mantequilla arriba… y acaba abajo.
N9  33.2  Para caer bien, la mesa tendría que medir unos tres metros.
N10 38.5  Y lo probaron niños de muchas escuelas, con miles de panes.
N11 43.8  Sesenta y dos de cada cien cayeron con la mantequilla abajo.
N12 50.0  Tilo tiene un plan.
```

Sonidos de Tilo (misma "voz" de Tilo en todo el canal: agudo y redondo, sin palabras):

```
T1  1.5   "¡oh!" de sorpresa, corto
T2  2.3   "¿mm?" con subida de tono (duda)
T3  32.5  "¡oh!" largo de entendido, sube y se abre
T4  51.6  risita traviesa, por la nariz
T5  54.5  "¡je je!" de triunfo
T6  57.6  quejidito
T7  59.6  "¿mm…?" bajito, cansado
```

## Para el equipo

- **`animacion`**: la cara con mantequilla tiene que leerse en todos los planos (amarillo claro brillante contra el
  migajón dorado); es lo que cuenta la historia. En el congelado, solo Tilo y el gis se mueven. El pan **no rebota**
  ni gira en el piso (se perdería la lectura). La caída del remate es desde parado sobre la mesa, nada de subirse a
  la silla ni a alturas (regla del canal). Tilo no deja de ser como dice la biblia.
- **`sonido`**: N1–N12 caben a ritmo normal con hueco antes de la siguiente; si alguna se pasa, recorrer la siguiente
  y avisar. El motivo musical se corta en seco en 9.0 (congelado) y regresa en 49.3. Silencio de narrador en el
  remate (50.0 en adelante, salvo N12).
- **Datos**: todo sale de `fuentes.md`. El número de caídas del experimento escolar no coincide entre fuentes; por eso
  la voz dice "miles" y no una cifra.
- **Para dirección (falta decidir)**: no se nombra al físico ni el premio que ganó (regla de personas reales); si se
  quiere, va en la descripción del video (D8).

## Versión 2 (2026-12-02): más dinámica

El usuario sintió la versión 1 muy pausada. La línea de tiempo de arriba sigue siendo la de la historia (61 s);
`src/dudas/pan-tostado/video/ritmo.json` la aprieta a **46.6 s** y lo leen imagen y sonido. Esta narración sustituye a
la de arriba (inicios en segundos del video; mismos datos de `fuentes.md`; voz plancton, 12 % más rápida):

```
N1  0.10   Tilo solo quería desayunar.
N2  2.85   Y claro... ¡del lado de la mantequilla! ¿Pura mala suerte? A ver, ¡regresemos el tiempo!
N3  8.75   Fíjate: nadie lo aventó. Se asoma por la orilla, se inclina, ¡y empieza a girar!
N4  13.35  Pero la mesa mide unos setenta y cinco centímetros, ¡así que cae en menos de medio segundo!
N5  17.60  ¿Y qué le da tiempo de hacer? ¡Media vuelta, nada más! Si empezó con la mantequilla arriba... ¡acaba abajo!
N6  24.15  Para que cayera bien, la mesa tendría que medir unos tres metros. ¡Suerte alcanzando el desayuno!
N7  29.05  Y sí lo probaron: niños de muchas escuelas tiraron miles de panes, ¡y sesenta y dos de cada cien cayeron con la mantequilla abajo!
N8  36.75  Pero ahora, ¡Tilo tiene un plan!
N9  40.65  ¡Y funciona!
N10 44.20  Bueno... casi.
```

Música: silencio al congelar (0.6 s) y luego una base rítmica suave durante la explicación. Versión 1 en `version-1/`.

## Versión 3 (2026-12-02): un minuto y voz natural

El usuario sintió la voz apresurada en partes y prefiere el minuto original. Misma narración de la versión 2, a
velocidad natural, con más aire entre frases y dos frases nuevas (N11 y N12, datos D7 y D6). Dura **62.6 s**. Código y
ritmo de la versión 2 en `version-2/`. Inicios en segundos del video:

```
N1 0.10 · N2 3.00 · N3 9.75 · N4 20.20 · N5 25.20 · N6 33.00 · N7 38.90 · N8 51.80 · N9 55.95 · N10 60.20
N11 15.30  ¿Será que la mantequilla pesa más? ¡No! Ese peso casi no cuenta.
N12 46.90  O sea que no es siempre... ¡pero sí casi dos de cada tres veces!
```
