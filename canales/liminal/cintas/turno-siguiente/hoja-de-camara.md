# Hoja de cámara: Turno siguiente

La escribe `camara` (Lalo Reyes). Posiciones en metros sobre la planta de `plano-del-lugar.md`, con su misma
convención: Y arriba, X a la derecha mirando a la pantalla, Z hacia atrás de la sala; **yaw** 0° = hacia −Z (la
pantalla), +90° = hacia −X (las ventanillas), −90° = hacia +X, 180° = hacia +Z; **pitch** positivo = hacia arriba;
Euler `'YXZ'`. Tiempos = los del guion (30 fps). Plan para la lectura de mesa (2026-11-28).

**La cámara** (para todo el equipo): videocámara de 1/4" con zoom 10×. Campo **vertical** del cuadro 4:3: 36.4° en
gran angular (47.4° horizontal) y 3.8° en tele. "Zoom 1.0×" = gran angular. En toda la hoja, "fov" es el campo
vertical.

**Cómo se lee la tabla**: el yaw va **sin envolver** (212 = −148, 265 = −95, 350 = −10) para que al interpolar cada giro
vaya hacia el lado correcto. Interpolación: PCHIP (cúbica monótona) por canal sobre los cuadros clave; un cuadro
clave repetido es una parada. Encima de esto va la mano (ver "La mano").

## Cuadros clave

| Tiempo | Movimiento (biblia) | Posición (x, y, z) | Mira hacia (yaw / pitch) | Zoom (fov) | Foco (m) | Nota |
|---|---|---|---|---|---|---|
| 0.0 | ⏏ Arranque. **Zoom y foco cazando a lo lejos** (ver / no ver) | **P1** (1.600, 1.450, −2.700) | −14.6° / +2.9°: la pantalla al centro | 2.5× (15.0°) | 12.73 | Quieta. Ya grabando. Cacería AF1 (0.0–2.1). El borde de abajo del cuadro roza los respaldos de la fila 1 ("por encima de los respaldos"). La columna (2.0, −7.25) entra desenfocada en el 16 % izquierdo. |
| 2.9 | (fin de la quieta) | P1 | −14.6° / +2.9° | 2.5× (15.0°) | 12.73 | `A-047` legible desde 2.1. Termina el título. |
| 2.9–4.5 | **Paneo del espacio al detalle**, dos pasos | → **P2** | gira a la izquierda 105° | sale a 1.0× (servo 2.9–4.5) | 12.73 → 0.53 | Pasos 3.3 y 3.9. Pasa por el dispensador; el AF sigue sin cazar. |
| 4.5 | **Quedarse frente a una hoja** (leer) | **P2** (0.533, 1.500, −2.400) | +90° / 0°: paralela al muro | 1.0× (36.4°) | 0.53 | Hoja 1 al 80 % del alto del cuadro. |
| 8.3 | (fin de la lectura) | P2 | +90° / 0° | 1.0× | 0.53 | |
| 8.3–9.5 | **Paneo lento de un detalle al espacio** (escala), un paso atrás y otro de lado | → **P3** | gira a la derecha 106° | 1.0× | cacería AF2 (8.3–9.8) | Pasos 8.75 y 9.25. `A-048` entra (9.3) todavía borroso. |
| 9.5 | Quieta sobre las filas vacías | **P3** (1.300, 1.450, −2.600) | −15.8° / +2.9°: pantalla al centro, filas a la derecha | 1.0× | 12.9 | `A-048` nítido desde 9.8. |
| 10.0–10.8 | **Zoom a lo lejos** (ver) | P3 | −15.8° / +2.9° | 1.0× → 1.32× (28°) | 12.9 | Se cierra un poco hacia la pantalla; nadie se levanta. |
| 12.9 | (fin de la quieta) | P3 | −15.8° / +2.9° | 1.32× | 12.9 | |
| 12.9–16.9 | **Caminar por el pasillo** (rutina; esto no se acaba) | P3 → P4 por el andador | ver los cuatro de abajo | 1.32× | sigue | 4.65 m en 4.0 s, 7 pasos (13.15 … 16.45), 1.16 m/s de media, 1.45 de pico. |
| 13.6 | caminando | (1.403, 1.450, −3.202) | −16.1° / +3.0° | 1.32× | 12.29 | |
| 14.6 | caminando; `A-051` en cuadro desde 14.2 | (1.667, 1.450, −4.534) | −16.7° / +3.4° | 1.32× | 10.94 | La ruta se abre a X 1.67 para que la columna no tape la pantalla en 14.2. |
| 15.5 | paneo corto sobre los asientos vacíos | (1.587, 1.450, −5.741) | −58° / −12° | 1.32× | 2.6 | Mientras dura el aviso: nadie se levanta. La pantalla está fuera de cuadro aquí (15.0–16.1), que es justo cuando la columna la taparía. |
| 16.2 | regresa a la pantalla | (1.345, 1.450, −6.657) | −33° / 0° | 1.32× | 6.0 | |
| 16.9 | Alto junto a la columna | **P4** (1.200, 1.450, −7.250) | −24.9° / +4.3°: pantalla al centro | 1.32× | 8.57 | |
| 17.0–18.0 | **Zoom y foco a lo lejos** (ver / no ver) | P4 | −24.9° / +4.3° | 1.32× → 1.69× (22°) | 8.57 | Queda cerrado sobre la pantalla cuando regresa a `A-049` (18.2). |
| 21.0 | (fin) | P4 | −24.9° / +4.3° | 1.69× | 8.57 | |
| 21.0–21.6 | Gira hacia la columna, sube 5 cm | P4 → P4r | gira a la derecha 65° | 1.69× → 1.12× (32.6°) | 8.57 → 0.60 | |
| 21.6 | **Quedarse frente a una hoja** | **P4r** (1.200, 1.500, −7.250) | −90° / 0°: paralela a la cara de la columna | 1.12× (32.6°) | 0.60 | Hoja 2 al 80 %. |
| 25.6 | (fin de la lectura) **no voltea** | P4r | −90° / 0° | 1.12× | 0.60 | 25.6–25.8 sobresalto (solo la mano); **25.8–27.2 respiración aguantada: todo quieto**. |
| 27.6 | (fin de la quieta; exhala desde 27.2) | P4r | −90° / 0° | 1.12× | 0.60 | |
| 27.6–28.8 | **Giro lento al espacio** (escala), hacia la pantalla, **lejos del crujido** | P4r | gira a la izquierda 60° | 1.12× | cacería AF3 | |
| 28.8 | filas vacías, `A-049` | P4r | −30° / +2° | 1.12× | 8.57 | AF engancha en 28.8. |
| 29.0 | (arranca la caminata) | P4r | −30° / +2° | 1.12× | 8.57 | |
| 30.2 | **Caminar y paneo** sobre las ventanillas que se pierden en lo oscuro | (1.007, 1.450, −8.351) | +50° / +1° | 1.12× → 1.79× (servo 30.2–31.0) | 1.4 | Pasos 29.3, 29.8, 30.3, 30.75. Se ven las 6, 5, 4 hacia la zona apagada; luego la 3. |
| 31.0 | **Quedarse frente a una hoja** | **P5** (0.893, 1.420, −9.000) | +90° / 0°: paralela al vidrio | 1.79× (20.8°) | 0.95 | Hoja 3 al 80 %, leída desde 0.95 m con zoom (ver choques). Persiana inmóvil. |
| 34.6 | (fin de la lectura) | P5 | +90° / 0° | 1.79× | 0.95 | |
| 34.6–35.8 | **Dar la vuelta y quedarse quieto** (umbral) | P5 → P6 | gira a la **izquierda** 122° | 1.79× → 1.0× (servo 34.6–35.8) | 0.95 → 3.0 | 1.28 m, pasos 34.85, 35.25, 35.6. Pico 1.6 m/s: paso rápido, no corre (ver choques). |
| 35.8 | Quieta: la fila 1 de frente | **P6** (2.150, 1.400, −8.750) | 212° / −9° | 1.0× (36.4°) | 3.0 | Sillas mirando a la cámara, fila tras fila hasta la zona apagada B al centro del cuadro. La Hoja 4 se ve chica y sin leerse abajo al centro (4.5° a la izquierda, 15.5° abajo). |
| 36.2–36.8 | ⏏ Desgarro | P6 | 212° / −9° | 1.0× | 3.0 | La cámara no se mueve. |
| 37.2 | **Mismo encuadre tras el desgarro** (tiempo perdido) | P6 | 212° / −9° | 1.0× | 3.0 | Idéntico a 35.8. Quieta 36.8–37.2. |
| 37.2–38.2 | **Agacharse frente a una hoja** | P6 → P7 | gira a la derecha 32°, baja 0.59 m | 1.0× | 3.0 → 0.53 | Arranca suave (5 cm a 37.4). Pasos 37.5 y 37.9; rodilla 38.1. |
| 38.2 | **Leer** | **P7** (3.025, 0.808, −8.091) | 180° / −8.5°: paralela al respaldo | 1.0× (36.4°) | 0.53 | Sobre la normal de la Hoja 4, a 0.53 m. Hoja 4 al 80 %. |
| 42.0 | (fin de la lectura) | P7 | 180° / −8.5° | 1.0× | 0.53 | |
| 42.4 | La deja: media vuelta en las manos | (3.025, 0.700, −7.900) | 265° / 0° (mira a +X, a las sillas de la derecha) | 1.0× | 0.53 | Gira por el lado contrario al operador. Cacería AF4 (42.25–43.1). |
| 42.8 | **Cámara dejada en una superficie grabando sola** (abandono) | **P8** (3.025, 0.560, −7.720) | 350° (= −10°) / +8.5° | 1.0× | 7.5 | En el asiento de la silla de la Hoja 4, recargada en ese respaldo (la Hoja 4 queda detrás). Pitch = inclinación del respaldo. Roll de apoyo +1.5°. |
| 55.0 | (fin) | P8 | 350° / +8.5° | 1.0× | 7.5 | Pantalla 3.7° a la derecha y 3.1° arriba del centro, dígitos de 47 px a 810. Congelado desde 54.4. |

## La mano

- **Paso**: cadencia 0.45–0.55 s. Caminata larga 1.16 m/s de media (pico 1.45); las demás 0.7–0.9 m/s. Se detiene en
  P2, P3, P4, P4r, P5, P6 y P7, y deja la cámara en P8. Pasos (talón al piso), los mismos para la imagen y el sonido:
  3.3, 3.9 · 8.75, 9.25 · 13.15, 13.7, 14.25, 14.8, 15.35, 15.9, 16.45 · 29.3, 29.8, 30.3, 30.75 · 34.85, 35.25,
  35.6 · 37.5, 37.9 (rodilla 38.1).
- **Balanceo al caminar**: en cada paso la cámara baja 1 cm y regresa; 2 cm de lado a lado y ±0.5° de roll alternando,
  escalado por velocidad / 1.35 (tope 1).
- **Respiración**: frecuencia 0.27 + 0.35·máx(0, miedo − 0.2) Hz (0.27 Hz en calma, ~0.5 Hz con miedo 0.85).
  Movimiento: Y 0.004·(0.6 + miedo) m y pitch 0.12°·(0.6 + miedo), el pitch un poco atrasado. La fase sale de un solo
  módulo que leen imagen y sonido; se ajusta para que una exhalación termine en 12.1 (lo que pidió Nadia).
- **Temblor**: pico 0.05° + 0.35°·miedo en yaw y pitch (roll a la mitad), suma de tres senos de 1.3, 2.9 y 5.3 Hz
  (pesos 0.6, 0.3, 0.1) con fases de semilla 52.
- **Tope para leer**: en las cuatro lecturas toda la mano va × 0.15 (el operador se apoya), con rampa de 0.3 s antes y
  después. Revisado: queda en ≤ 4 px de movimiento pico a 810 (≤ 2.7 px a 540), incluso en la Hoja 4 con miedo 0.88.
  Mientras hay que leer la pantalla (0.0–2.9, 9.8–12.9, 17.0–21.0) la mano va × 0.4 (≤ 6 px, dígitos de 47–68 px).
  Fuera de eso, el temblor más fuerte (miedo 0.88, gran angular) es de ~8 px.
- **Sobresalto** en 25.62 (el crujido): pitch −0.5° y −4 mm en 0.06 s. **No voltea.** Lo que quede de ese sobresalto
  se congela en 25.8.
- **Sin mano desde 42.8**: la cámara está apoyada. Solo se mueve con el riel: golpe al apoyarla (42.8: 0.4° a 6 Hz,
  se apaga en ~0.2 s), el operador se sienta (43.0: 0.9° de pitch, 0.45° de roll, 4 mm, 3.2 Hz, τ 0.18 s, quieta
  antes de 43.6) y se levanta (46.4: 0.7°, 0.35°, 3 mm, mismo ritmo, quieta antes de 47.0). Cada mecida es
  A·e^(−(t−t0)/τ)·sen(2π·hz·(t−t0)), y empieza en t0. Roll de apoyo +1.5° (entra
  de 42.4 a 42.8): el horizonte baja hacia la derecha.

## Curva de miedo

Lineal entre puntos. Mueve el temblor y la respiración. La mano deja de existir en 42.8; la curva sigue hasta 46.4 solo
para la respiración del operador (lejos del micrófono).

| Tiempo | Miedo (0–1) | Por qué |
|---|---|---|
| 0.0 | 0.20 | Llegó temprano; graba su coartada. |
| 4.5 | 0.15 | La Hoja 1 es normal. Lo más bajo de la cinta. |
| 8.3 | 0.15 | |
| 9.3 | 0.20 | Llaman el 048 y nadie se levanta. |
| 12.1 | 0.25 | La pausa: solo zumbido. |
| 14.2 | 0.30 | La pantalla se salta dos números. |
| 18.2 | 0.38 | Regresa a un número menor. |
| 21.0 | 0.40 | |
| 25.6 | 0.52 | Termina de leer la Hoja 2 (no repetir, no voltear). |
| 25.7 | 0.75 | Cruje una silla. |
| 27.2 | 0.72 | Fin de la respiración aguantada (la mano estuvo congelada). |
| 28.4 | 0.55 | Fin de la exhalación; las filas están vacías. |
| 31.0 | 0.45 | Ventanillas: algo concreto que hacer. |
| 34.6 | 0.45 | |
| 36.2 | 0.50 | Encara las filas. |
| 36.8 | 0.78 | Después del desgarro (salto dentro del ruido de cinta). |
| 38.2 | 0.85 | Se agacha frente a la Hoja 4. |
| 42.0 | 0.88 | Leyó que el turno siguiente es de quien ve. |
| 43.0 | 0.88 | Ya sin mano (cámara apoyada); solo respiración. |
| 44.0 | 0.95 | Llaman su número. |
| 46.4 | 0.95 | Se levanta y se va. Después no hay operador. |

## Respiración aguantada

- **25.8–27.2** (1.4 s), la única. **Decido 25.8, no 25.6**: entre 25.62 y 25.80 suena la inhalación de sobresalto de
  Nadia, y mientras hay aire la mano se mueve; el cuadro se congela cuando de verdad deja de respirar.
- Congelar = la mano entera (respiración, temblor, lo que quedó del sobresalto) se queda con su valor de 25.8, y no
  hay cuadro clave que se mueva (P4r se sostiene de 21.6 a 27.6). En 27.2 empieza la exhalación y la mano vuelve en
  0.3 s (smoothstep); la cámara sigue sin girar hasta 27.6.
- La pausa de 12.1–12.9 **no** es respiración aguantada: es el final natural de una exhalación (la mano sigue viva y
  quieta).

## Cacerías del autofoco

El foco se interpola en dioptrías (1/m). Dentro de cada ventana manda la cacería; entre segmentos se queda el último
valor; en los bordes de cada ventana el valor coincide con el foco de los cuadros clave (revisado). Fuera de las
cacerías el AF sigue en silencio y sin cazar. Cada vez que el motor para suena un tic.

| Cacería | Segmentos [inicio, fin, foco desde → hasta] | Tics | Qué se ve |
|---|---|---|---|
| AF1 apertura (el guion) | 0.0–0.9 3.0 → 12.73 · 1.0–1.4 12.73 → 30 · 1.5–2.1 30 → 12.73 | 0.9, 1.4, 2.1 | Borroso → engancha (0.9) → se pasa (1.4) → engancha (2.1): `A-047` legible desde 2.1. Tele 15°, diafragma abierto: el desenfoque se nota mucho. |
| AF2 regreso a las filas | 8.3–8.95 0.53 → 4.0 · 9.0–9.35 4.0 → 30 · 9.45–9.8 30 → 12.9 | 8.95, 9.35, 9.8 | El AF se queda atrás durante el paneo; `A-048` aparece (9.3) borroso y se lee desde 9.8. |
| AF3 giro a las filas, después del crujido | 27.6–28.15 0.6 → 25 · 28.25–28.8 25 → 8.57 | 28.15, 28.8 | Pasa por el foco, se pasa y engancha: filas vacías y `A-049`. Debajo de la exhalación. |
| AF4 al dejar la cámara | 42.25–42.7 0.53 → 14 · 42.8–43.1 14 → 7.5 | 42.7, 43.1 | Se pasa y engancha la pantalla: `A-049` nítido de 43.1 a 44.0, luego `A-052`. |

Después de 43.1 el foco no se mueve: ni en el silencio (49.2–51.0) ni al cambiar a `A-053`.

## Lecturas de carteles

Las cuatro con el mismo encuadre: la hoja al centro, al **80 % del alto** y 46 % del ancho del cuadro, con el eje de
la cámara sobre la normal de la hoja (paralela, sin deformar). Sin subtítulos encima (lo revisó el guion).

| Hoja | Desde | Hasta | Paralela al papel |
|---|---|---|---|
| 1 | 4.5 | 8.3 (3.8 s) | Sí. P2 a 0.53 m del muro (normal +X); yaw +90°, pitch 0°, lente a 1.50 = centro de la hoja; gran angular. |
| 2 | 21.6 | 25.6 (4.0 s) + quieta hasta 27.6 | Sí. P4r a 0.597 m de la cara de la columna (normal −X); yaw −90°, pitch 0°, lente a 1.50; fov 32.6°. |
| 3 | 31.0 | 34.6 (3.6 s) | Sí. P5 a 0.95 m del vidrio (normal +X); yaw +90°, pitch 0°, lente a 1.42; fov 20.8° (zoom 1.79×). La repisa queda abajo, fuera de cuadro. |
| 4 | 38.2 | 42.0 (3.8 s) | Sí. P7 sobre la normal (0, 0.148, −0.989) a 0.53 m; yaw 180°, pitch −8.5° (lo inclinado del respaldo); lente a 0.81; gran angular. El respaldo llena el ancho. |

## Eventos de cinta

| Tiempo | Evento | Qué cambia en el OSD |
|---|---|---|
| 0.0 | ⏏ Arranque: ya grabando, sin cuadros de arranque | `REC · BAT 3/4 · 06:58 · 02.03.98` |
| 0.3–2.9 | Título de la cámara sobre el primer plano en tele | `TURNO SIGUIENTE` |
| 30.0 | (no es evento de cinta) | Hora a 06:59 |
| 36.2–36.8 | ⏏ Desgarro de tracking. La cámara está quieta en P6 de 35.8 a 37.2: **mismo encuadre** antes y después | Desde 36.8: `REC · BAT 1/4 · 11:47 · 02.03.98` |
| 51.0 | Pila baja | `BAT 0/4` parpadeando |
| 54.4–55.0 | ⏏ Pila agotada: se congela el cuadro de 54.4 (`A-053`) con el OSD encima. Es el "REC apagado" de esta cinta | OSD congelado |

Ningún otro corte.

## Choques con el guion y el plano (y cómo quedan)

1. **El crujido de 25.6** (Fermín). En P4r la cámara mira a +X y detrás tiene la pared de ventanillas a 1.2 m: no
   hay sillas "detrás". Tomo la dirección de Fermín (atrás de la sala, a la derecha) y lo llevo **sobre la misma
   línea, 7 m más lejos, dentro de lo oscuro**: fila 18, bancada 7, asiento izquierdo, **(15.775, 0.45, 10.9)**, a
   23.3 m, en la orilla de la zona apagada B (una presencia lejos y en zona apagada, como pide la biblia; su punto
   (12, 0.4, 6) cae en zona iluminada). Para la cámara queda 51° a la derecha de su eje y hacia el frente: fuera de
   cuadro y sin voltear. La cámara gira en 27.6 hacia el otro lado. La cámara nunca camina hacia ese punto (en P5 está
   a 24.9 m); al final queda 0.7 m más cerca que en P4r, apoyada y de espaldas.
   - Lo que sale de la geometría: **P6 encuadra justo ese punto** (2.7° del centro, antes y después del desgarro).
     Nueve segundos después de obedecer, la cámara mira hacia donde crujió, ve solo oscuridad, y la cinta se rompe.
     Lo dejo así a propósito; si `direccion` no lo quiere, se mueve el crujido, no P6.
2. **¿Congelar en 25.6 o en 25.8?** (Nadia). **25.8**. 25.6–25.8 es el sobresalto (inhalación y un tirón chico de la
   mano). El subtítulo `[CRUJE UNA SILLA]` y los tiempos del guion no se mueven; solo cambia el inicio de la
   respiración aguantada (25.6 → 25.8), igual que en la hoja de sonido.
3. **Tramos apretados** 34.6–35.8 y 37.4–38.2. Con P5, P6 y P7 del plano eran 1.66 m girando 120° en 1.2 s y 1.38 m
   agachándose 0.6 m en 0.8 s: no cabe. Lo resolví sin mover ningún tiempo del guion ni ningún evento:
   - **Hoja 3 desde 0.95 m con zoom** (P5 en X 0.893, fov 20.8°): el operador queda más cerca de las filas y la hoja
     se ve igual de grande.
   - **P6 más cerca de la silla de la Hoja 4**: (2.150, 1.400, −8.750). El encuadre de frente se conserva.
   - **P7 a 0.53 m sobre la normal** y en gran angular.
   - **El segundo tramo arranca en 37.2** (con suavizado: a 37.4 apenas lleva 5 cm). La quieta después del desgarro
     queda en 0.4 s (36.8–37.2), igual que la de antes (35.8–36.2). Los pasos de Nadia (37.5, 37.9) y el inicio de la
     lectura (38.2) no se mueven.
   - Queda: 1.28 m en 1.2 s (pico 1.6 m/s) y 1.10 m bajando 0.59 m en 1.0 s (pico 1.64 m/s). Es paso rápido, no
     carrera, y cuadra con el miedo (0.45 → 0.5 y 0.8 → 0.85). Si en la lectura de mesa se ve atropellado, la solución
     **no** es mover cuadros clave: es una sola función de deformación de tiempo para todo (imagen, sonido,
     subtítulos, OSD, pantalla) que alarga los dos tramos 0.3 s cada uno. La cinta pasa a 55.6 s (1668 cuadros) y los
     picos bajan a ~1.28 m/s. Va en "Datos para código" como `warpPropuesto` (apagado). Las voces no se estiran: solo
     se recoloca dónde empiezan.
   - El giro de P5 a P6 es a la **izquierda** (+90° → +212°, pasando por 180°), no "a la derecha hasta −150°" como dice
     el plano: a la derecha serían 240°. En el giro pasan las ventanillas 2 y 1 y el hueco oscuro de la entrada.
4. **Zoom para leer `A-047` desde P1**. La pantalla está a 12.73 m y los dígitos miden 0.28 m (1.26°). Con **fov 15°
   (2.5×)** cada dígito mide 68 px a 810 (45 px en el render de 540) y el número completo ocupa 23 % del ancho. Además
   **moví P1 a X 1.60** (Fermín: 1.25): desde 1.25 la columna (2.0, −7.25) se comía casi un tercio del cuadro en
   tele; desde 1.60 solo el 16 % izquierdo, desenfocada, y la pantalla queda 4.4° libre de la columna. (Fermín solo
   pedía no moverlo a la izquierda.)
5. **P3 del plano tapa la pantalla.** Desde (0.90, 1.45, −2.60) la columna (2.0, −7.25) tapa la "A" de `A-048`.
   P3 pasa a **(1.300, 1.450, −2.600)** (2.1° de holgura). Por lo mismo, la caminata P3 → P4 se abre hasta X 1.67:
   en línea recta la columna tapaba la pantalla justo en 14.2 (`A-051`). Revisado cada 0.1 s con los cuadros clave
   interpolados: la pantalla nunca está tapada mientras está en cuadro.
6. **P8**: los números del plano (−14° / +12°) centran la pantalla, pero su texto dice "un poco arriba y a la
   derecha". Uso yaw −10° y pitch +8.5° (lo que inclina el respaldo a una cámara recargada): pantalla 3.7° a la
   derecha y 3.1° arriba, piso libre abajo, la mancha fija del plafón arriba. El operador, sentado a la izquierda y
   yéndose a ~79° a la izquierda, nunca entra a cuadro.
7. **El paneo de ventanillas** (guion: "1, 2, 3, 4, 5…"): desde P4 las ventanillas 1 y 2 quedan atrás. El paneo
   enseña 6 → 5 → 4 hacia lo oscuro y se detiene en la 3. La 2 y la 1 pasan después, en el giro de 34.6.

## Para el equipo

- **`luz-y-render`** (Sofía):
  - Cámara: fov vertical 36.4° (gran angular) a 3.8° (tele). "Zoom" en esta hoja = tan(18.2°) / tan(fov/2).
    Diafragma: más abierto en tele (la biblia: el zoom abre el diafragma), así que el desenfoque de AF1 se nota mucho
    y en gran angular casi todo está nítido salvo lo que está a menos de 1 m.
  - Interpolar con PCHIP por canal y el yaw **sin envolver** (si lo envuelves a ±180, el giro de 34.6 se va 240° por
    el lado equivocado). Foco en dioptrías. Encima va la mano de la sección "La mano", con los mismos números que en
    `mano` de los datos.
  - Rutas revisadas contra la planta: la cámara nunca entra en columnas, sillas, repisas ni dispensador.
  - Cuadros para revisar antes del render largo: 2.1 (`A-047`), 6.0, 23.0, 33.0, 40.0 (las cuatro hojas: legibles,
    ≤ 4 px de mano), 9.8, 14.4, 19.0 (pantalla), 26.5 (congelado), 36.0 y 37.0 (deben verse iguales), 44.5, 50.5, 54.4.
  - Hoja de lectura al 80 % del alto (no al 85 % que calculó Fermín): la mayúscula de 30 pt queda en ~17 px a 810.
- **`cinta`** (Beto):
  - En las cuatro lecturas la hoja ocupa el centro del cuadro: de 27 % a 73 % del ancho y de 10 % a 90 % del alto.
    REC, BAT, hora y fecha van fuera de ese rectángulo (esquinas).
  - Desgarro 36.2–36.8: la cámara está quieta en P6 de 35.8 a 37.2, así que el desgarro puede usar ese cuadro tal
    cual; al volver, el encuadre es idéntico.
  - Pila 54.4: congelar el cuadro de 54.4 (la cámara está apoyada y sin mano desde 42.8; las mecidas terminan antes de
    47.0).
- **`sonido`** (Nadia):
  - **Congelado en 25.8** (tu opción): 25.62–25.80 inhalación de sobresalto con un tirón chico de la mano; 25.8–27.2
    nada; 27.2 exhalación. La cámara no gira hasta 27.6.
  - **Curva de miedo**: la tabla de arriba reemplaza la tuya provisional (`curvaMiedo` en los datos). Frecuencia de
    respiración: 0.27 + 0.35·máx(0, miedo − 0.2) Hz (te da ~0.38 Hz en la Hoja 2 y ~0.5 Hz después del desgarro, como
    tenías). La fase se acomoda para que una exhalación termine en 12.1.
  - **Pasos** (talón al piso): 3.3, 3.9 · **8.75, 9.25 (nuevos)** · 13.15, 13.7, 14.25, 14.8, 15.35, 15.9, 16.45 ·
    29.3, 29.8, 30.3, 30.75 · **34.85, 35.25, 35.6 (nuevos: P5 → P6 es caminando, 1.28 m)** · 37.5, 37.9 y rodilla
    38.1. No hay pasos de 42.0 a 43.0 (se queda agachado y se sienta).
  - **Servo del zoom** (6): 2.9–4.5 abre · 10.0–10.8 cierra · 17.0–18.0 cierra · 21.0–21.6 abre · 30.2–31.0 cierra ·
    34.6–35.8 abre. El de 10.0–10.8 cae debajo de PA-1: déjalo a −20 dB o menos para no estorbar la transcripción.
  - **Tics del autofoco** (10): 0.9, 1.4, 2.1 (los del guion) · 8.95, 9.35, 9.8 · 28.15, 28.8 · 42.7, 43.1. Motor
    del AF durante cada segmento de la tabla de cacerías. Fuera de eso el AF no suena. Nada de motor ni tics después
    de 43.1.
  - Manoseo de la cámara 42.0–42.8 (gira 170° en las manos); golpe en el asiento 42.8;
    riel 43.0 y 46.4 (cuadran con las mecidas de la imagen).
  - **Crujido**: (15.775, 0.45, 10.9), a 23.3 m, en la misma dirección que propuso Fermín pero dentro de la zona
    apagada B. Respecto a la cámara está 51° a la derecha y al frente. En un micrófono casi mono basta con que suene
    lejos y con eco; si hay algo de estéreo, apenas a la derecha.
- **`arte`** (Fermín): cambié P1 (X 1.25 → 1.60), P3 (X 0.90 → 1.30, la columna tapaba la "A"), P5 (a 0.95 m del
  vidrio), P6 (2.150, 1.400, −8.750), P7 (a 0.53 m sobre la normal) y los ángulos de P8 (ver choques 3 a 6). La
  caminata P3 → P4 se abre hasta X 1.67. El crujido va en tu misma línea, más lejos, dentro de la zona B. La Hoja 4 se
  ve chica en el encuadre de P6 (sin leerse): si no la quieres ahí antes de tiempo, dímelo y bajo el pitch.
- **`guion`** (Itzel): tres ajustes chicos dentro de tus tiempos: la respiración aguantada empieza en 25.8 (no 25.6);
  la quieta después del desgarro es 36.8–37.2 (no 37.4) y la cámara arranca suave hacia la Hoja 4; el paneo de
  ventanillas enseña 6 → 5 → 4 → 3 (la 1 y la 2 quedan atrás). Lecturas, eventos y subtítulos sin cambio.
- **`direccion`** (Ruth):
  - Los dos tramos apretados quedan a paso rápido (pico ~1.6 m/s). Si lo quieres más calmado: `warpPropuesto` (+0.6 s,
    cinta de 55.6 s), una sola función para todo. No muevo cuadros clave a mano.
  - P6 mira justo hacia donde crujió la silla (choque 1). Lo propongo como lectura; tú decides.
  - Para la propuesta de Nadia de apagar el cuarto en 49.2–51.0: de mi lado sirven las dos. La cámara está apoyada,
    sin mano y sin cacería; si se apaga, solo la exposición automática "respira", el foco no se mueve.

## Datos para código

Todo en tiempo del guion. Formatos: `cuadrosClave` {t s, pos [x, y, z] m, yaw °, pitch °, fov ° vertical, foco m};
`curvaMiedo` [t, valor]; `respiracionAguantada` [inicio, fin]; `caceriasAF` [inicio, fin, foco_desde, foco_hasta]
(m, interpolar en dioptrías con smoothstep; entre segmentos se sostiene el último valor; `ventanasAF` dice dónde
mandan); `eventosCinta`. Lo demás (`lecturas`, `pasos`, `servoZoom`, `mano`, `apoyo`, `mecidas`, `crujido`,
`warpPropuesto`) es para no copiar a mano lo de las tablas. Si se aprueba el warp: `t_guion = w(t_render)`, lineal por
tramos con esos nudos, aplicado a todo.

```json
{
  "convencion": "plano-del-lugar.md: metros, Y arriba, X a la derecha mirando a la pantalla, Z hacia atras de la sala. yaw 0 = -Z (pantalla), +90 = -X (ventanillas), -90 = +X, 180 = +Z; pitch + = arriba. Euler 'YXZ'. yaw SIN ENVOLVER: interpolar tal cual (212 = -148, 265 = -95, 350 = -10). fov = vertical del cuadro 4:3. Interpolacion: PCHIP por canal; foco en dioptrias (1/m).",
  "cuadrosClave": [
    {"t": 0, "pos": [1.6, 1.45, -2.7], "yaw": -14.6, "pitch": 2.9, "fov": 15, "foco": 12.73},
    {"t": 2.9, "pos": [1.6, 1.45, -2.7], "yaw": -14.6, "pitch": 2.9, "fov": 15, "foco": 12.73},
    {"t": 4.5, "pos": [0.533, 1.5, -2.4], "yaw": 90, "pitch": 0, "fov": 36.4, "foco": 0.53},
    {"t": 8.3, "pos": [0.533, 1.5, -2.4], "yaw": 90, "pitch": 0, "fov": 36.4, "foco": 0.53},
    {"t": 9.5, "pos": [1.3, 1.45, -2.6], "yaw": -15.8, "pitch": 2.9, "fov": 36.4, "foco": 12.9},
    {"t": 10, "pos": [1.3, 1.45, -2.6], "yaw": -15.8, "pitch": 2.9, "fov": 36.4, "foco": 12.9},
    {"t": 10.8, "pos": [1.3, 1.45, -2.6], "yaw": -15.8, "pitch": 2.9, "fov": 28, "foco": 12.9},
    {"t": 12.9, "pos": [1.3, 1.45, -2.6], "yaw": -15.8, "pitch": 2.9, "fov": 28, "foco": 12.9},
    {"t": 13.6, "pos": [1.403, 1.45, -3.202], "yaw": -16.1, "pitch": 3, "fov": 28, "foco": 12.29},
    {"t": 14.6, "pos": [1.667, 1.45, -4.534], "yaw": -16.7, "pitch": 3.4, "fov": 28, "foco": 10.94},
    {"t": 15.5, "pos": [1.587, 1.45, -5.741], "yaw": -58, "pitch": -12, "fov": 28, "foco": 2.6},
    {"t": 16.2, "pos": [1.345, 1.45, -6.657], "yaw": -33, "pitch": 0, "fov": 28, "foco": 6},
    {"t": 16.9, "pos": [1.2, 1.45, -7.25], "yaw": -24.9, "pitch": 4.3, "fov": 28, "foco": 8.57},
    {"t": 17, "pos": [1.2, 1.45, -7.25], "yaw": -24.9, "pitch": 4.3, "fov": 28, "foco": 8.57},
    {"t": 18, "pos": [1.2, 1.45, -7.25], "yaw": -24.9, "pitch": 4.3, "fov": 22, "foco": 8.57},
    {"t": 21, "pos": [1.2, 1.45, -7.25], "yaw": -24.9, "pitch": 4.3, "fov": 22, "foco": 8.57},
    {"t": 21.6, "pos": [1.2, 1.5, -7.25], "yaw": -90, "pitch": 0, "fov": 32.6, "foco": 0.6},
    {"t": 25.6, "pos": [1.2, 1.5, -7.25], "yaw": -90, "pitch": 0, "fov": 32.6, "foco": 0.6},
    {"t": 27.6, "pos": [1.2, 1.5, -7.25], "yaw": -90, "pitch": 0, "fov": 32.6, "foco": 0.6},
    {"t": 28.8, "pos": [1.2, 1.5, -7.25], "yaw": -30, "pitch": 2, "fov": 32.6, "foco": 8.57},
    {"t": 29, "pos": [1.2, 1.5, -7.25], "yaw": -30, "pitch": 2, "fov": 32.6, "foco": 8.57},
    {"t": 30.2, "pos": [1.007, 1.45, -8.351], "yaw": 50, "pitch": 1, "fov": 32.6, "foco": 1.4},
    {"t": 31, "pos": [0.893, 1.42, -9], "yaw": 90, "pitch": 0, "fov": 20.8, "foco": 0.95},
    {"t": 34.6, "pos": [0.893, 1.42, -9], "yaw": 90, "pitch": 0, "fov": 20.8, "foco": 0.95},
    {"t": 35.8, "pos": [2.15, 1.4, -8.75], "yaw": 212, "pitch": -9, "fov": 36.4, "foco": 3},
    {"t": 37.2, "pos": [2.15, 1.4, -8.75], "yaw": 212, "pitch": -9, "fov": 36.4, "foco": 3},
    {"t": 38.2, "pos": [3.025, 0.808, -8.091], "yaw": 180, "pitch": -8.5, "fov": 36.4, "foco": 0.53},
    {"t": 42, "pos": [3.025, 0.808, -8.091], "yaw": 180, "pitch": -8.5, "fov": 36.4, "foco": 0.53},
    {"t": 42.4, "pos": [3.025, 0.7, -7.9], "yaw": 265, "pitch": 0, "fov": 36.4, "foco": 0.53},
    {"t": 42.8, "pos": [3.025, 0.56, -7.72], "yaw": 350, "pitch": 8.5, "fov": 36.4, "foco": 7.5},
    {"t": 55, "pos": [3.025, 0.56, -7.72], "yaw": 350, "pitch": 8.5, "fov": 36.4, "foco": 7.5}
  ],
  "curvaMiedo": [
    [0, 0.2], [4.5, 0.15], [8.3, 0.15], [9.3, 0.2], [12.1, 0.25], [14.2, 0.3], [18.2, 0.38],
    [21, 0.4], [25.6, 0.52], [25.7, 0.75], [27.2, 0.72], [28.4, 0.55], [31, 0.45], [34.6, 0.45],
    [36.2, 0.5], [36.8, 0.78], [38.2, 0.85], [42, 0.88], [43, 0.88], [44, 0.95], [46.4, 0.95]
  ],
  "respiracionAguantada": [[25.8, 27.2]],
  "caceriasAF": [
    [0, 0.9, 3, 12.73], [1, 1.4, 12.73, 30], [1.5, 2.1, 30, 12.73],
    [8.3, 8.95, 0.53, 4], [9, 9.35, 4, 30], [9.45, 9.8, 30, 12.9],
    [27.6, 28.15, 0.6, 25], [28.25, 28.8, 25, 8.57],
    [42.25, 42.7, 0.53, 14], [42.8, 43.1, 14, 7.5]
  ],
  "ventanasAF": [[0, 2.1], [8.3, 9.8], [27.6, 28.8], [42.25, 43.1]],
  "eventosCinta": [
    {"t": 0, "tipo": "arranque", "detalle": "ya grabando, sin cuadros de arranque", "osd": "REC · BAT 3/4 · 06:58 · 02.03.98"},
    {"t": 0.3, "fin": 2.9, "tipo": "titulo", "detalle": "TURNO SIGUIENTE"},
    {"t": 30, "tipo": "osd", "osd": "REC · BAT 3/4 · 06:59 · 02.03.98"},
    {"t": 36.2, "fin": 36.8, "tipo": "desgarro", "mismoEncuadre": [35.8, 37.2]},
    {"t": 36.8, "tipo": "osd", "osd": "REC · BAT 1/4 · 11:47 · 02.03.98"},
    {"t": 51, "tipo": "osd", "osd": "BAT 0/4 parpadeando"},
    {"t": 54.4, "fin": 55, "tipo": "pila_agotada", "detalle": "cuadro y OSD congelados en el cuadro de 54.4; audio a cero"}
  ],
  "lecturas": [
    {"hoja": 1, "desde": 4.5, "hasta": 8.3, "distancia": 0.53, "fov": 36.4},
    {"hoja": 2, "desde": 21.6, "hasta": 25.6, "distancia": 0.597, "fov": 32.6},
    {"hoja": 3, "desde": 31, "hasta": 34.6, "distancia": 0.95, "fov": 20.8},
    {"hoja": 4, "desde": 38.2, "hasta": 42, "distancia": 0.53, "fov": 36.4}
  ],
  "pasos": [3.3, 3.9, 8.75, 9.25, 13.15, 13.7, 14.25, 14.8, 15.35, 15.9, 16.45, 29.3, 29.8, 30.3, 30.75, 34.85, 35.25, 35.6, 37.5, 37.9],
  "servoZoom": [[2.9, 4.5, 15, 36.4], [10, 10.8, 36.4, 28], [17, 18, 28, 22], [21, 21.6, 22, 32.6], [30.2, 31, 32.6, 20.8], [34.6, 35.8, 20.8, 36.4]],
  "mano": {
    "temblorPicoDeg": "0.05 + 0.35*miedo (yaw y pitch; roll x0.5); ruido = 0.6*sin(2pi*1.3t+a) + 0.3*sin(2pi*2.9t+b) + 0.1*sin(2pi*5.3t+c), fases con semilla 52",
    "respiracionHz": "0.27 + 0.35*max(0, miedo-0.2)",
    "respiracion": {"yM": "0.004*(0.6+miedo)", "pitchDeg": "0.12*(0.6+miedo)", "desfasePitch": -0.3},
    "caminata": {"baja": 0.01, "ladoM": 0.02, "rollDeg": 0.5, "nota": "por paso de la lista 'pasos', escalado por velocidad/1.35 (max 1)"},
    "factorLectura": 0.15,
    "factorPantalla": 0.4,
    "rampa": 0.3,
    "ventanasPantalla": [[0, 2.9], [9.8, 12.9], [17, 21]],
    "sobresalto": {"t": 25.62, "pitchDeg": -0.5, "yM": -0.004, "sube": 0.06},
    "congelar": "en respiracionAguantada la mano se queda con su valor de 25.8; al soltar (27.2) vuelve en 0.3 s con smoothstep",
    "sinMano": [42.8, 55]
  },
  "apoyo": {"desde": 42.8, "rollDeg": 1.5, "nota": "rotation.z de 0 (42.4) a +1.5 (42.8) con smoothstep, orden 'YXZ': el horizonte baja hacia la derecha del cuadro"},
  "mecidas": [
    {"t": 42.8, "pitchDeg": 0.4, "rollDeg": 0.2, "yM": 0, "hz": 6, "tau": 0.08},
    {"t": 43, "pitchDeg": 0.9, "rollDeg": 0.45, "yM": 0.004, "hz": 3.2, "tau": 0.18},
    {"t": 46.4, "pitchDeg": 0.7, "rollDeg": 0.35, "yM": 0.003, "hz": 3.2, "tau": 0.18}
  ],
  "crujido": {"t": 25.6, "pos": [15.775, 0.45, 10.9], "nota": "fila 18, bancada 7, asiento izquierdo; orilla de la zona apagada B"},
  "warpPropuesto": {"activo": false, "nudos": [[0, 0], [34.6, 34.6], [36.1, 35.8], [37.5, 37.2], [38.8, 38.2], [55.6, 55]], "nota": "[t_render, t_guion], lineal por tramos; solo si direccion lo aprueba"}
}
```
