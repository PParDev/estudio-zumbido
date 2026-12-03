# Plano del lugar: Turno siguiente

Lo escribe `arte` (Fermín Ochoa). Sala de espera de un módulo de trámites: un solo cuarto enorme que no se acaba hacia
ningún lado. Lo único finito que se ve es la pared de ventanillas; todo lo demás (filas, plafón, columnas) se repite
hasta que la niebla oscura se lo come. Pocos materiales, todo limpio.

## Sistema de coordenadas

- **Unidades**: metros. **Y hacia arriba**, **X a la derecha** (mirando hacia la pantalla), **Z hacia "atrás de la
  sala"** (hacia donde está la entrada y siguen las filas). La pantalla de turnos queda en Z negativa: mirar a la
  pantalla es mirar hacia −Z (la dirección por defecto de una cámara de Three.js).
- **Origen (0, 0, 0)**: a nivel de piso, sobre la cara interior de la pared de ventanillas (X = 0), en el centro de la
  puerta de entrada.
- **Pared de ventanillas**: el plano X = 0, a la izquierda de quien mira la pantalla. Todo el cuarto está en X > 0.
- **Altura de plafón**: **2.70 m** en todo el cuarto (piso en Y = 0).
- **Límites de la caja** (existen para que nada se vea "abierto", pero nunca se ven: la niebla los tapa):
  X 0 → 40, Z −40 → +26. Muro del frente en Z = −40, muro trasero en Z = +26, muro derecho en X = 40, los tres del
  mismo verde y sin huecos.
- **Yaw** (giro de cámara o de una pieza alrededor de Y) en grados: 0° = mirando hacia −Z (la pantalla), +90° = hacia
  −X (las ventanillas), −90° = hacia +X (las filas a la derecha), 180° = hacia +Z (atrás de la sala). Es la convención
  de Three.js (`rotation.y` positivo gira a la izquierda).

## Planta

Detalle de la zona por donde pasa la cámara (X 0 → 13.2, Z +3.3 → −16.5). Cada carácter = 0.30 m en X; cada renglón =
0.55 m en Z (las filas van cada 1.10 m, por eso aparecen un renglón sí y uno no). La lista de piezas de abajo manda
sobre el dibujo.

```
  x (m) 0         3         6         9         12
lámp.       ^       ^       ^       ^       ^          (columnas de lámparas en X = 1.2, 3.6, 6.0, 8.4, 10.8 …)
 z (m)  |
 +3.30  |      ============ ================== =====    fila 11
 +2.75  |
 +2.20  |      ============ ================== =====    fila 10
 +1.65  |
 +1.10  |      ============ ================== =====    fila 9
 +0.55
  0.00         ============ ================== =====    fila 8      <- PUERTA de entrada (hueco, Z −0.8 a +0.8)
 -0.55
 -1.10  |      ============ ================== =====    fila 7
 -1.65  |T    O                                 O      T = dispensador · O = columna
 -2.20  |2*    ============ ================== =====    fila 6      <- H1 en el muro, junto a T (Z −2.40)
 -2.75  | *31                                          P1 apertura · P2 Hoja 1 · P3 regreso
 -3.30  |  *   ============ ================== =====    fila 5
 -3.85  #  *                                           ventanilla 1 (Z −4.20)
 -4.40  #  *   ============ ================== =====    fila 4
 -4.95  |  *
 -5.50  |  *   ============ ================== =====    fila 3
 -6.05  #  *                                           ventanilla 2 (Z −6.60)
 -6.60  #  *   ============ ================== =====    fila 2
 -7.15  #  *4HO                                 O      P4 junto a la columna · H2 en su cara −X
 -7.70  |  *   ===H======== ================== =====    FILA 1      <- H4 en el respaldo, asiento del centro
 -8.25  |  *     *7                                    P7 Hoja 4 (P8 = cámara en ese asiento)
 -8.80  #H 5*   **                                     ventanilla 3 (Z −9.00) con H3 · P5
 -9.35  #    ***6                                      P6 encuadre de frente de la fila 1
 -9.90  |
-10.45  |                                              piso libre (frente a la fila 1)
-11.00  #                                              ventanilla 4 (Z −11.40)
-11.55  #
-12.10  |,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,    , = lámparas al 35 % (orilla de la zona apagada)
-12.65  |,,,,,O,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,O,,,
-13.20  #,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,    ventanilla 5 (Z −13.80), ya en penumbra
-13.75  #,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,
-14.30  #,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,
-14.85  |::::::::::::SSSSS::::::::::::::::::::::::::    S = pantalla de turnos (Z −15.0), colgada
-15.40  |:::::::::::::::::::::::::::::::::::::::::::    : = ZONA APAGADA A (sigue hasta Z −40 y X 18)
-15.95  #:::::::::::::::::::::::::::::::::::::::::::    ventanilla 6 (Z −16.20) … 7, 8 … en lo oscuro
-16.50  #:::::::::::::::::::::::::::::::::::::::::::

| = muro   # = ventanilla   = = asiento (bancadas de 3; el hueco es la separación entre bancadas)
H = hoja pegada   * = ruta de la cámara   1–7 = puntos P1–P7 (ver "Ruta de la cámara")
```

En grande (sin dibujo): las filas siguen a la derecha hasta X ≈ 38 y hacia atrás hasta Z ≈ +22 (fila 28); las
columnas siguen la misma rejilla en todo el cuarto; delante de la fila 1 hay piso libre y, desde Z −14.4, la zona
apagada A. Atrás a la derecha (X 15.6–30, Z +10.8–+25.2) está la zona apagada B.

## Piezas (posición y medidas)

Posiciones = centro de la pieza salvo que se diga otra cosa. Medidas = ancho (X) × alto (Y) × fondo (Z) cuando la
pieza está alineada a los ejes.

### Muros y huecos

| Pieza | Dónde | Medidas | Nota |
|---|---|---|---|
| Pared de ventanillas | plano X = 0, de Z −40 a Z +26 | 2.70 de alto, 0.15 de grueso (hacia X −0.15) | Muro verde con zoclo. Ventanillas: ver abajo. |
| Puerta de entrada (hueco) | en X = 0, de Z −0.80 a Z +0.80 | 1.60 × 2.20 | Sin hoja de puerta. Detrás, un vestíbulo de 1.60 de ancho que corre hacia −X 6 m y dobla; **sin lámparas encendidas**: tiene que leerse como un hueco negro (niebla × 0.15). Mismo muro, piso y plafón. |
| Hueco de servicio | en X = 0, de Z +7.60 a Z +8.80 | 1.20 × 2.10 | Igual que la entrada: pasillo oscuro hacia −X, sin lámparas. Solo se alcanza a ver de reojo. |
| Tramo ciego | en X = 0, de Z −21.70 a Z −25.30 | muro liso de 3.60 | Interrumpe la serie de ventanillas (entre la 8 y la 9). Cae en la zona apagada. |
| Muros del frente, fondo y derecho | Z −40, Z +26, X 40 | lisos, 2.70 | Nunca se ven; existen para que la niebla tenga algo que tapar. |
| Zoclo | al pie de todo muro y de cada columna | 0.10 de alto, 0.012 de saliente | Vinil verde oscuro. |

### Ventanillas (en la pared X = 0)

| Ventanilla | Centro en Z | | Ventanilla | Centro en Z |
|---|---|---|---|---|
| 1 | −4.20 | | 8 | −21.00 |
| 2 | −6.60 | | *(tramo ciego)* | |
| 3 | **−9.00** | | 9 | −26.40 |
| 4 | −11.40 | | 10 | −28.80 |
| 5 | −13.80 | | 11 | −31.20 |
| 6 | −16.20 | | 12 | −33.60 |
| 7 | −18.60 | | 13 | −36.00 |

Cada ventanilla (todas idénticas, separación 2.40 m):

- **Hueco en el muro**: 1.40 (en Z, centro z<sub>n</sub> ± 0.70) × 1.00 de alto, de Y 0.95 a Y 1.95.
- **Marco**: perfil de 0.05 alrededor del hueco, verde oscuro (mismo material que el zoclo).
- **Vidrio esmerilado**: plano a X −0.06 (metido en el grueso del muro), mirando a +X. **Opaco** (opacidad 1, sin
  transparencia), rugosidad 1, metalicidad 0, sin mapa de entorno: **sin reflejos**. La persiana bajada no se modela:
  va en la textura del vidrio como franjas horizontales tenues (ver paleta).
- **Ranura para papeles**: 0.30 × 0.04, centrada, al pie del vidrio (Y 0.97), muy oscura.
- **Repisa**: tablero de 1.50 (Z) × 0.03 × 0.35 (sale de X 0 a X 0.35), cara superior a Y 0.90.
- **Placa de número**: 0.28 × 0.28, centro a Y 2.20, pegada al muro (X 0.005) sobre el centro de la ventanilla, mirando
  a +X. Número en sans condensada seminegra, 0.18 de alto. Las placas siguen (6, 7, 8 … 13) aunque ya no se lean.

### Columnas

- Sección **0.40 × 0.40**, de piso a plafón (2.70), muro verde con zoclo.
- Rejilla: **X ∈ {2.0, 12.0, 22.0, 32.0}**, **Z = −7.25 + 5.5·k** con k = −5 … 5 (Z −34.75, −29.25, −23.75, −18.25,
  −12.75, −7.25, −1.75, +3.75, +9.25, +14.75, +20.25). 44 columnas.
- Las de Z ≥ −7.25 caen **siempre en el pasillito entre dos filas** (5 filas × 1.10 = 5.5 m), sin tocar sillas.
- **Columna de la Hoja 2**: la de (2.0, −7.25), entre la fila 1 y la fila 2, en la orilla de las filas que da al
  andador. Su cara −X (X = 1.80) mira a las ventanillas y lleva la Hoja 2.

### Andador

Franja libre entre la repisa de las ventanillas (X 0.35) y la orilla de las filas (X 2.20): 1.85 m (1.45 m donde
están las columnas de X = 2.0). **Es el "pasillo" del guion**: la cámara camina por aquí, con las ventanillas a la
izquierda y las filas a la derecha.

### Sillas (todas idénticas)

- **Bancada**: 3 asientos sobre un riel metálico común. Paso de asiento 0.55 → bancada de 1.65 m. Separación entre
  bancadas 0.25 → paso de bancada 1.90 m. El riel es el que "mece": los tres asientos de una bancada se mueven juntos.
- **Asiento** (concha de plástico gris claro, una sola pieza): marco local con origen en el piso bajo el centro del
  asiento, mirando a −Z.
  - Asiento: 0.47 de ancho; cara superior a Y 0.45; de z local −0.24 (orilla delantera) a +0.20.
  - Respaldo: 0.47 × 0.42, de Y 0.48 a Y 0.90, **plano** (sin curva, para que la Hoja 4 no se deforme), inclinado
    8.5° hacia atrás: cara delantera en z local +0.20 a Y 0.48 y +0.26 a Y 0.90.
  - Riel: tubo rectangular 0.06 × 0.04 a Y 0.38, del largo de la bancada; dos patas en T (en x local de la bancada
    ±0.55), de piso a riel.
- **Columnas de bancadas en X**: bancada b (b = 0 … 18) empieza en X = 2.20 + 1.90·b. Centros de asiento de la
  bancada b: X = 2.475, 3.025, 3.575 (+ 1.90·b).
- **Filas en Z**: fila n (n = 1 … 28), centro del asiento en **Z = −7.80 + 1.10·(n − 1)**: fila 1 en −7.80, fila 2
  en −6.70 … fila 28 en +21.90. Todas miran a −Z (hacia la pantalla).
- Total: 28 filas × 19 bancadas × 3 = **1596 asientos** → `InstancedMesh` (asientos) + otro para rieles y patas.
- **Silla de la Hoja 4**: fila 1, bancada 0, **asiento del centro**: centro (3.025, 0, −7.80).
- **Silla de al lado** (donde se sienta el operador, solo se oye): fila 1, bancada 0, asiento izquierdo (2.475, 0,
  −7.80); misma bancada, mismo riel.

### Dispensador de turnos

- Pedestal pegado al muro de ventanillas, junto a la puerta: centro (0.15, 0.65, −1.50), 0.30 (X) × 1.30 × 0.40 (Z).
- Cuerpo de lámina pintada verde oscuro (material del zoclo), carátula superior inclinada 15° hacia el cuarto.
- Botón redondo Ø 0.06 a Y 1.10, **gris claro, no rojo, sin luz**. Ranura de salida del papel 0.10 × 0.01 a Y 1.00.
- Sin texto, sin logo. Opcional (solo si `direccion` lo pide): un papelito de turno asomando 2 cm por la ranura, papel
  igual al de las hojas, nunca enfocado. **Por defecto apagado.**

### Pantalla de turnos (la señal de color)

- Caja colgada del plafón: centro **(4.80, 2.10, −15.00)**, **1.40 (X) × 0.46 (Y) × 0.12 (Z)**, cara hacia +Z.
- Dos tubos de cuelgue Ø 0.03, de Y 2.33 a Y 2.70, en X 4.30 y 5.30.
- Carátula de acrílico ahumado, mate, a 0.005 delante de la caja.
- Cinco caracteres de siete segmentos `A-0NN`: alto de carácter 0.28, ancho 0.16, paso 0.22 (ancho total ≈ 1.04),
  centrados en la carátula, inclinación de cursiva 6°. La "A" con los segmentos a, b, c, e, f, g; el guion solo el g.
- Segmentos apagados visibles muy tenues, **sin rojo** (ver paleta).
- Línea de visión: desde P1 la pantalla pasa a 0.1 m de la columna (2.0, −7.25); no mover la pantalla a la izquierda
  de X 4.8 ni P1 a la izquierda de X 1.25 sin revisar que no la tape.

### Las 4 hojas (posición)

Hoja = plano de 0.216 × 0.279 (carta, vertical). `rotation.y` y `rotation.x` son para un `PlaneGeometry` (normal +Z
por defecto), orden de Euler `'YXZ'`. Todas a 3 mm de su superficie para que no parpadeen con ella.

| Hoja | Centro (x, y, z) | Mira hacia (normal) | rotation.y / .x | Pegada en | Altura del centro |
|---|---|---|---|---|---|
| 1 | (0.003, 1.50, −2.40) | +X → (1, 0, 0) | +90° / 0° | muro de ventanillas, entre el dispensador y la ventanilla 1 | 1.50 (ojos) |
| 2 | (1.797, 1.50, −7.25) | −X → (−1, 0, 0) | −90° / 0° | cara −X de la columna (2.0, −7.25) | 1.50 (ojos) |
| 3 | (−0.057, 1.42, −9.00) | +X → (1, 0, 0) | +90° / 0° | vidrio esmerilado de la ventanilla 3, centrada en Z | 1.42 (centro del vidrio, un poco abajo) |
| 4 | (3.025, 0.73, −7.567) | −Z y 8.5° hacia arriba → (0, 0.148, −0.989) | 180° / −8.5° | cara delantera del respaldo, fila 1, bancada 0, asiento del centro | 0.73 (guion pide ~0.75; el respaldo llega a 0.90) |

La Hoja 4 queda de Y 0.59 a 0.87, dentro del respaldo (0.48–0.90). La Hoja 2 cabe en la cara de 0.40 de la columna
con 9 cm de muro a cada lado.

## Plafón y rejilla de lámparas

- **Placas** de 0.60 × 0.60, perfil en T de 0.015, rejilla alineada a múltiplos de 0.60 desde el origen, plano Y 2.70.
- **Lámparas**: paneles empotrados de **0.60 (X) × 1.20 (Z)**, difusor plano al ras del plafón.
- **Rejilla**: centros en **X = 1.2 + 2.4·i** (i = 0 … 16 → 1.2 a 39.6) y **Z = 1.2 + 2.4·j** (j = −17 … 10 → −39.6 a
  +25.2). Separación 2.4 m en los dos sentidos. **476 lámparas.** Los bordes de cada panel caen en juntas de placa.
- Cerca de las hojas hay lámpara encendida a ≤ 1.5 m en planta: H1 (1.2, −1.2)/(1.2, −3.6); H2 (1.2, −6.0)/(1.2,
  −8.4); H3 (1.2, −8.4); H4 (3.6, −6.0)/(3.6, −8.4). **Ninguna de esas se apaga ni parpadea.**

### Zonas de lámparas apagadas

| Zona | Lámparas apagadas (centros) | Tamaño | Orilla al 35 % | Dónde se ve |
|---|---|---|---|---|
| **A** (el fondo, sobre las ventanillas 6 en adelante y tras la pantalla) | X ≤ 18.0 **y** Z ≤ −15.6 | ≈ 19 × 25 m (de X 0 a 19.2, de Z −14.4 a −40); a más de ±9 m de su centro | fila Z = −13.2 con X ≤ 18.0, y columna X = 20.4 con Z ≤ −13.2 | P1 (la pantalla brilla dentro de ella), paneo de ventanillas camino a P5 (la 5 en penumbra, de la 6 en adelante a oscuras), P8 (todo el final) |
| **B** (atrás a la derecha, donde las filas "se pierden") | 15.6 ≤ X ≤ 30.0 **y** 10.8 ≤ Z ≤ 25.2 | ≈ 14.4 × 14.4 m | anillo: X = 13.2 y X = 32.4 (Z 8.4 a 25.2) y Z = 8.4 (X 13.2 a 32.4) | P6 (encuadre de frente de la fila 1, antes y después del desgarro), giro hacia las filas en P4 |

La pantalla (Z −15.0) queda 0.6 m dentro de la orilla de la zona A: el rojo resplandece contra lo oscuro, pero el piso
entre la fila 1 y la pantalla (Z −8 a −13) está iluminado, como pide el final ("piso vacío y al fondo A-049").

### Variación de lámparas (resto del cuarto)

Elegidas al azar con semilla fija (`52`), para que cada render sea igual. Fuera de las zonas A y B:

| Tipo | % | Color del difusor |
|---|---|---|
| Normal | resto | `#fbf6e6` |
| Más cálida | 4 % | `#fff0d2` |
| Más fría | 3 % | `#eef3fb` |
| Verdosa | 2 % | `#eefae4` |
| Difusor amarillento (viejo) | 6 % | `#f3ead0` |
| Apagada suelta | 3 % | sin emisión, difusor `#cfcbbd` |
| Parpadeando | 2 % | normal, con apagones |

- Ninguna apagada suelta ni parpadeante a menos de 3 m (en planta) de una hoja o de la pantalla.
- **Parpadeos**: solo lámparas a más de 10 m (en planta) de todos los puntos P. Apagón de 0.1 s cada 4–11 s al azar.
  **Ninguno** entre 49.2 y 51.0 (`[SILENCIO]`, sin zumbido) ni desde 54.4 (cuadro congelado). El guion no trae
  parpadeos marcados, así que son lejanos y discretos.

## Materiales y paleta

Paleta nueva, de la familia "verde institucional" (pariente del pasillo de escuela de la biblia, más gris y más
enfermiza). Todo mate: rugosidad ≥ 0.85, metalicidad 0, salvo donde se diga. **Ningún material es rojo, rosa ni
naranja** salvo los segmentos encendidos.

| Superficie | Material | Hex |
|---|---|---|
| Muro (pared de ventanillas, columnas, muros lejanos) | pintura vinílica mate verde institucional | `#a3b99a` |
| Franja descolorida bajo el plafón | la misma pintura, lavada | `#b6c4a8` |
| Zoclo (0.10 m) | vinil verde oscuro | `#34503e` |
| Piso | loseta vinílica 0.30 × 0.30, base | `#8f9c85` |
| Piso: motas oscuras (≈ 9 % del área, 3–8 mm) | | `#6c7a66` |
| Piso: motas claras (≈ 6 % del área, 3–8 mm) | | `#b8c0aa` |
| Piso: junta de loseta (casi invisible) | | `#7e8b76` |
| Plafón | placa mineral 0.60 × 0.60 | `#e7e5d6` |
| Plafón: poro de la placa | | `#d8d6c6` |
| Perfil en T | lámina pintada | `#d4d2c3` |
| Lámparas (difusor encendido) | acrílico prismático, emisivo tibio (≈ 3500 K), intensidad 1.0 | `#fbf6e6` |
| Lámparas: marco del panel | | `#dedbcc` |
| Sillas: concha (asiento y respaldo) | polipropileno gris claro, rugosidad 0.7 | `#c4c6c0` |
| Sillas: riel y patas | tubo pintado gris, metalicidad 0.2, rugosidad 0.6 | `#7b7f7a` |
| Ventanilla: marco | mismo material del zoclo | `#34503e` |
| Ventanilla: vidrio esmerilado | opaco, sin reflejo | `#d2d8cc` |
| Ventanilla: franjas de la persiana (textura en el vidrio, paso 0.025, 30 % de contraste) | | `#bcc3b6` |
| Ventanilla: ranura | | `#262a25` |
| Repisa | laminado gris verdoso | `#b5bbac` |
| Repisa: canto | | `#9aa092` |
| Placa de número: fondo / número | lámina pintada / vinil | `#e2dfcd` / `#2b3d31` |
| Dispensador: cuerpo / botón / ranura | lámina pintada / plástico / hueco | `#34503e` / `#d6d3c4` / `#1d201c` |
| Pantalla: caja / carátula | lámina negra / acrílico ahumado rugosidad 0.6 | `#161816` / `#0d0f0e` |
| Pantalla: segmento apagado | sin emisión | `#1d1816` |
| **Pantalla: segmento encendido** | **emisivo, la señal** | **`#ff2a14`** |
| Papel de las hojas / orilla amarillenta | bond láser viejo | `#efe6c8` / `#e4d7b0` |
| Tóner / número de formato | | `#2a2925` / `#5c584d` |
| Cinta adhesiva | translúcida mate, opacidad 0.55 | `#e6ddba` |
| Chinche (solo Hoja 1) | cabeza metálica gris, rugosidad 0.5 | `#a8aaa3` |
| Niebla en zona iluminada | | `#9aa58d` |
| Fondo / niebla lejana (≈ 15 % de la de arriba) | | `#171914` |
| Niebla dentro de zonas apagadas y huecos de puerta | | `#0e100d` |

**Niebla**: empieza a 4 m y llega al color de fondo hacia los 24 m; sigue a la luz local (en las zonas apagadas y en
los huecos de puerta tiende a `#0e100d`). Ningún muro de los límites de la caja debe verse nunca: si alguno aparece
como rectángulo claro, es error.

## Señal de color

- **Qué es**: los dígitos de siete segmentos de la pantalla de turnos, `#ff2a14`. Es lo **único rojo** de todo el
  lugar y lo **único que resplandece** (ni sillas, ni letrero de salida, ni extintor, ni botón del dispensador, ni nada
  en las hojas: la Hoja 3 lleva su "3" en tóner negro).
- **Emisivo**: `emissiveIntensity` ≈ 8 (muy por encima de lo que "parece necesario"), con el umbral del resplandor
  arriba de la luminancia de las lámparas (≈ 1.0) para que **solo** los dígitos crucen el umbral. Sin luz roja que
  pinte el piso o los muros: el resplandor es del bloom, no de una `PointLight`.
- **Cambios de número**: todos los segmentos apagados 2 cuadros antes y el número nuevo encendido exacto en el tiempo
  del guion: 0.0 `A-047` · 9.3 `A-048` · 14.2 `A-051` · 18.2 `A-049` · (desgarro: sigue `A-049`) · 44.0 `A-052` · 50.2
  `A-053` · 54.4 se congela con el cuadro.
- **Dónde y cuándo se ve**: colgada en (4.80, 2.10, −15.00), dentro de la orilla de la zona apagada A, mirando hacia
  la sala. En cuadro en 0.0–2.9 (P1, a ~12.8 m; es la que caza el autofoco), 8.3–21.0 (regreso a las filas, caminata y
  alto en la columna, a ~8.5 m desde P4), 27.6–29.0 (giro hacia las filas) y 42.0–55.0 (cámara en el asiento, a ~7.5 m,
  un poco a la derecha y arriba).

## Ruta de la cámara (para `camara`)

Puntos sugeridos sobre la planta; Lalo fija los cuadros clave finos, la mano y el zoom. Altura = altura del lente.
Yaw según la convención de arriba (0° = −Z hacia la pantalla, +90° = hacia las ventanillas, −90° = hacia +X, 180° =
hacia atrás de la sala); pitch positivo = hacia arriba.

| Punto | Posición (x, y, z) | Yaw / pitch | Tiempo | Momento del guion | Qué ve |
|---|---|---|---|---|---|
| **P1** | (1.25, 1.45, −2.70) | −16° / +3° | 0.0–2.9 | 1 apertura | La sala hacia el fondo por encima de los respaldos (filas a la derecha, andador y ventanillas 1–5 a la izquierda), la pantalla a 12.8 m dentro de la zona apagada A. El autofoco caza `A-047`. |
| P1 → P2 | | paneo a la izquierda hasta +90° | 2.9–4.5 | 2 | Dos pasos cortos (0.75 m). Pasa por el dispensador. |
| **P2** | (0.55, 1.50, −2.40) | +90° / 0° | 4.5–8.3 | 3 Hoja 1 | La Hoja 1 a 0.55 m, paralela (el muro es el plano X = 0). El dispensador queda a la izquierda del cuadro o fuera. |
| **P3** | (0.90, 1.45, −2.60) | −17° / +3° | 8.3–12.9 | 4 turno 048 | Paneo de regreso (8.3–9.5) con medio paso atrás; las filas vacías y la pantalla, que cambia a `A-048` en 9.3. |
| P3 → P4 | | paneo corto a la derecha (≈ −60°) sobre los asientos y regreso | 12.9–16.9 | 5 caminata | 4.7 m por el andador (≈ 1.2 m/s). La pantalla, al fondo, salta a `A-051` en 14.2. |
| **P4** | (1.20, 1.45, −7.25) | −25° / +5° | 16.9–21.0 | 6 alto en la columna | La pantalla a 8.5 m (`A-049` en 18.2); la columna de la Hoja 2 a la derecha, casi tocando el borde del cuadro. |
| P4 (giro) | (1.20, 1.50, −7.25) | gira a −90° / 0° | 21.0–21.6 | 7 | Se queda en el mismo punto; sube 5 cm. |
| **P4** (Hoja 2) | (1.20, 1.50, −7.25) | −90° / 0° | 21.6–27.6 | 7 Hoja 2 · 8 congelado | La Hoja 2 a 0.60 m, paralela (cara de la columna en X = 1.80). 25.6–27.2 congelado. El crujido viene de las filas, a la derecha y lejos (ver "Para el equipo"). |
| P4 (giro) | | de −90° a ≈ −40° | 27.6–29.0 | 9 | Filas vacías y pantalla en `A-049`. |
| P4 → P5 | | paneo a la izquierda hacia +90°, mirando a lo largo de las ventanillas | 29.0–31.0 | 9 caminata | 1.9 m. Las ventanillas 4, 5, 6 … se pierden en la zona apagada A. |
| **P5** | (0.55, 1.42, −9.00) | +90° / 0° | 31.0–34.6 | 10 Hoja 3 | La Hoja 3 a 0.61 m sobre el vidrio esmerilado; el lente queda arriba de la repisa (que sale hasta X 0.35 a Y 0.90). Persiana inmóvil. |
| P5 → P6 | | gira a la derecha hasta ≈ −150° | 34.6–35.8 | 11 | 1.7 m mientras gira. |
| **P6** | (2.20, 1.40, −9.20) | −150° / −2° | 35.8–37.4 | 11 · 12 desgarro | La fila 1 de frente en diagonal (asientos mirando a la cámara, la silla de la Hoja 4 a ~1.6 m) y fila tras fila hacia atrás a la izquierda del cuadro, hasta la zona apagada B. **Mismo encuadre antes y después del desgarro.** |
| P6 → P7 | | hacia 180°, bajando | 37.4–38.2 | 13 | Dos pasos (1.4 m) y se agacha. |
| **P7** | (3.025, 0.80, −8.05) | 180° / −8.5° | 38.2–42.0 | 13 Hoja 4 | La Hoja 4 a 0.49 m. El respaldo está inclinado 8.5°, así que la cámara mira 8.5° hacia abajo para quedar paralela. |
| P7 → P8 | | media vuelta hasta ≈ −14° y se apoya | 42.0–42.8 | 14 | La cámara se deposita en el asiento, recargada en el respaldo (la Hoja 4 queda detrás de la cámara). |
| **P8** | (3.025, 0.56, −7.72) | −14° / +12° | 42.8–55.0 | 14–18 final | Piso libre iluminado, la pantalla a 7.5 m un poco arriba y a la derecha, la zona apagada A detrás de ella. El riel mece el cuadro en 43.0 y 46.4. |

Notas de ruta:

- **Tramos apretados del guion**: P5 → P6 (1.7 m en 1.2 s, girando) y P6 → P7 (1.4 m en 0.8 s, agachándose). Es lo
  más cerca que caben la ventanilla 3, el encuadre de la fila 1 y la silla de la Hoja 4 sin romper la planta. Si se
  ven atropellados, Lalo puede acortar el giro o pedirle a `guion` 0.3–0.5 s.
- La caminata P4 → P5 va por el andador libre (pasa a ~0.8 m de la repisa de la ventanilla 2). En P5 el cuerpo queda
  0.20 m por fuera de la orilla de la repisa de la ventanilla 3 y el lente, a 1.42, por encima de ella: sin choque.
- Al final el operador se sienta en el asiento izquierdo de la misma bancada (2.475, —, −7.80) y se va hacia las
  ventanillas pasando por delante de la fila 1, a ≈ 75° a la izquierda del eje de la cámara: queda fuera de cuadro
  con cualquier campo horizontal menor a ~120°. No se modela nadie: solo es para que el sonido tenga dirección.

## Impresos (diseño, no texto)

El texto es el de `guion.md`, tal cual, con sus saltos de renglón y sangrías. Aquí solo va cómo se ven. **No se
agrega ningún texto** (ni logo, ni folio, ni pie de página): solo líneas.

**Las cuatro hojas comparten diseño**, papel y tipografía (son revisiones del mismo juego de formatos):

- **Formato**: carta vertical, 216 × 279 mm. Márgenes 22 mm a los lados, 24 mm arriba. Texto alineado a la
  izquierda.
- **Papel**: bond de impresora láser amarillento `#efe6c8`, con las orillas 6 mm más amarillas `#e4d7b0` (degradado
  suave) y un grano de papel muy fino. Sin arrugas en la zona de texto.
- **Tóner**: `#2a2925`, con una banda horizontal de tóner 5 % más claro a un tercio de la hoja (impresora cansada).
- **Tipografía**: IBM Plex Sans Condensed (licencia OFL, libre) en toda la hoja:

| Elemento | Peso | Tamaño | Color |
|---|---|---|---|
| Encabezado (`AVISO A LOS USUARIOS`, `VENTANILLA 3`, `AVISO AL USUARIO`) | Bold, mayúsculas | 40 pt | tóner |
| Línea de formato (`Formato MT-0N · Rev. N`) | Regular | 16 pt | `#5c584d` |
| Reglas numeradas | Medium | 30 pt, interlínea 36 pt; renglones de continuación con sangría colgante alineada al texto después de "1. " | tóner |
| Despedida (`Gracias por …` / `Disculpe …`) | Regular | 24 pt | tóner |
| Firma (`— La Administración`) | SemiBold | 24 pt | tóner |

- **Líneas**: una raya de 1 pt a todo lo ancho del área de texto, 4 mm debajo de la línea de formato; otra igual 8 mm
  arriba de la despedida. Nada más.
- **Cabe**: la hoja más larga (Hoja 2, 9 renglones de reglas) ocupa ≈ 200 mm de alto de los 231 disponibles; el
  renglón más ancho ("2. Si oye un número menor", "grabación, usted tiene") mide ≈ 130 mm de los 172. El encabezado
  `AVISO A LOS USUARIOS` ≈ 155 mm. **Las cuatro caben legibles; no hay que tocar el texto.**
- **Textura**: dibujarla en un canvas de 1700 × 2200 px (200 dpi) y usarla como mapa de color sin iluminación
  propia extra (que la luz del cuarto la afecte igual que al muro). Excluir las hojas de la oclusión ambiental.

**Cómo va pegada cada una**:

| Hoja | Superficie | Cómo | Detalle |
|---|---|---|---|
| 1 (MT-01 Rev. 3) | muro, junto al dispensador, centro a 1.50 | 4 chinches grises en las esquinas, 12 mm hacia adentro | La esquina inferior derecha levantada 1 cm (fuera del texto). Es la más vieja: orillas un poco más amarillas. |
| 2 (MT-01 Rev. 4) | cara de la columna, centro a 1.50 | 2 tiras de cinta horizontales de 60 × 19 mm, una a lo largo del borde de arriba y otra del de abajo | Plana contra la columna. |
| 3 (MT-07 Rev. 1) | vidrio esmerilado de la ventanilla 3, centro a 1.42 | 4 tiras de cinta en diagonal en las esquinas | El vidrio no deja pasar luz: la hoja se ve igual que en el muro, sin transparencia. Sin rojo en el "3". |
| 4 (MT-01 Rev. 5) | frente del respaldo, centro a 0.73 | 2 tiras de cinta verticales de 60 × 19 mm, una en cada costado | Sigue la inclinación del respaldo (8.5°). Es la más nueva: papel igual, tóner un poco más negro. |

## Deterioro

Poquito y limpio. Todo con la misma semilla fija (`52`) donde es al azar.

| Qué | Cuánto | Dónde | Hex |
|---|---|---|---|
| Placas de plafón con mancha de humedad (aureola amarilla) | 4 % de las placas | al azar; **una fija** en la placa con centro (4.50, 2.70, −12.30), que entra arriba del cuadro final (P8) | `#cfc08e` |
| Placa faltante (hueco negro) | 1 % | solo a más de 12 m de toda la ruta | `#0b0c0a` |
| Franja descolorida bajo el plafón (0.12 m) | 5 % del largo de muros y caras de columna | al azar, en tramos de 1–3 m | `#b6c4a8` |
| Mancha de humedad al pie del muro | 1 mancha (≈ 2 % del largo visible) | pared de ventanillas, Z +2.0 a +3.2, 0.25 de alto sobre el zoclo | `#8da081` |
| Zoclo despegado | 1 tramo de 0.5 m, separado 6 mm | columna (12.0, −7.25), cara +Z | — |
| Silla con el asiento rayado | 1 silla | fila 2, bancada 0, asiento derecho (3.575, 0, −6.70): rayones finos en el asiento, visibles en el encuadre de P6 | `#dcded8` |
| Bichos muertos en difusores (sombras de 4–8 mm vistas a través del acrílico) | 5 % de las lámparas | al azar, ninguna sobre las hojas | `#3a392d` |
| Difusores amarillentos | 6 % de las lámparas | (ver variación de lámparas) | `#f3ead0` |

Nada roto, nada sucio en el piso, ni basura, ni sillas fuera de lugar: todas las sillas idénticas y alineadas.

## Silueta (si aplica)

No aplica: la ficha dice que nunca aparece nadie. Ninguna forma casi humana, ni en las zonas apagadas.

## Para el equipo

- **`luz-y-render`** (Sofía):
  - **Emisivo de los dígitos alto** (≈ 8, ver "Señal de color") y umbral del resplandor por encima de las lámparas:
    solo la pantalla resplandece. Sin `PointLight` roja.
  - Zonas apagadas A y B con sus orillas al 35 %; huecos de puerta sin lámparas y con niebla `#0e100d`. Fondo = niebla
    × 0.15 (`#171914`). Revisar en P1, P6 y P8 que no aparezca ningún muro de los límites de la caja.
  - Vidrio de ventanillas opaco y sin reflejo; respaldo de las sillas plano; 1596 asientos en `InstancedMesh`.
  - Ningún parpadeo cerca de la ruta, ni en 49.2–51.0, ni desde 54.4 (ver "Variación de lámparas"). Las lámparas
    junto a las hojas siempre encendidas.
  - Legibilidad: con la hoja llenando ~85 % del alto del cuadro, el cuerpo de 30 pt queda en ≈ 18 px de altura de
    mayúscula a 810. Si se renderiza el 3D a 720 × 540 y el paso VHS lo ablanda demasiado, sacar cuadros fijos de
    las 4 lecturas antes del render largo y avisarme (puedo subir el cuerpo a 34 pt; todas caben).
- **`camara`** (Lalo):
  - Ruta P1–P8 arriba. El "pasillo" del guion es el andador junto a las ventanillas (no hay pasillo entre bancadas).
  - Apertura: la pantalla está a 12.8 m y los dígitos miden 0.28 m; para que `A-047` se lea en 2.1 s probablemente
    haga falta zoom (campo vertical de ~15°). P1 está colocado para que la columna (2.0, −7.25) no tape la pantalla;
    si lo mueves a la izquierda, revisa la línea de visión.
  - Hoja 4: cámara 8.5° hacia abajo para quedar paralela al respaldo inclinado.
  - Tramos apretados P5 → P6 y P6 → P7 (ver notas de ruta).
- **`sonido`** (Nadia):
  - Piso de loseta vinílica (rechinido leve), sillas de polipropileno en bancadas de 3 sobre riel metálico, plafón de
    placa mineral a 2.70 (absorbe; el eco es de tamaño de cuarto, no de techo alto).
  - **Crujido de 25.6**: en P4 la cámara mira a +X y **detrás de ella, a 1.2 m, está la pared de ventanillas**, no
    hay sillas. Propongo el crujido lejos, a la derecha y atrás de la sala (≈ (12, 0.4, +6), ~15 m, con eco). El
    guion dice "detrás y lejos"; así sigue fuera de cuadro y la cámara sigue sin voltear.
  - El riel del final es el de la misma bancada (asientos 2.475 / 3.025 / 3.575): el operador se sienta a la
    izquierda de la cámara y se va hacia las ventanillas, a la izquierda.
- **`guion`** (Itzel):
  - **Las 4 hojas caben legibles con el texto tal cual**; no hay que recortar nada.
  - Interpreté "silla del centro de la primera fila" como el **asiento del centro de la primera bancada** de la fila
    1 (la que da al andador): las filas no se acaban hacia la derecha, así que no tienen centro. Así la Hoja 4 queda
    a 1.6 m del encuadre de P6.
  - Choque menor: el crujido "detrás" de la Hoja 2 (ver nota a `sonido`). Si prefieres que cruja de verdad detrás de
    la cámara, la Hoja 2 tendría que estar en una columna rodeada de filas y la caminata a la ventanilla 3 ya no
    cabría en 2 s.
  - Tramos apretados: 34.6–35.8 y 37.4–38.2 (ver notas de ruta).
- **`direccion`** (Ruth): decisiones que puedes regresar: entrada en la pared de ventanillas (no en un muro del fondo),
  así la sala sigue hacia atrás y "no se acaba"; bancadas de 3 asientos; pantalla colgada en medio del cuarto, no en
  un muro; papelito del dispensador listo pero apagado hasta que lo pidas.

