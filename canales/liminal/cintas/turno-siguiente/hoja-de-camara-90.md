# Hoja de cámara: Turno siguiente (piloto 90 s)

La escribe `camara` (Lalo Reyes), 2026-11-28. Versión aparte (P0 de la ficha): la de 55 s es `hoja-de-camara.md` y
no se toca. Tiempos = los de `guion-90.md` (89.5 s, 2685 cuadros a 30 fps). Lugar = `plano-del-lugar.md` con los
cambios de `plano-del-lugar-90.md` (hueco para papeles, persiana de la ventanilla 3, puntos P9–P11). Misma convención:
Y arriba, X a la derecha mirando a la pantalla, Z hacia atrás de la sala; **yaw** 0° = hacia −Z (la pantalla), +90° =
hacia −X (las ventanillas), −90° = hacia +X, 180° = hacia +Z; **pitch** positivo = hacia arriba; Euler `'YXZ'`.

**La cámara** (igual que en la de 55 s): videocámara de 1/4" con zoom 10×. Campo **vertical** del cuadro 4:3: 36.4° en
gran angular (47.4° horizontal) y 3.8° en tele. "Zoom" = tan(18.2°) / tan(fov/2); "1.0×" = gran angular. En toda la
hoja, "fov" es el campo vertical.

**Cómo se lee la tabla**: el yaw va **sin envolver** (198 = −162, 265 = −95, 350 = −10) para que cada giro vaya hacia
el lado correcto. Interpolación PCHIP (cúbica monótona) por canal; un cuadro clave repetido es una parada. Encima va
la mano (ver "La mano").

**Qué se reutiliza de la de 55 s**: P1, P2, P3, la caminata P3 → P4 (mismas posiciones, estirada de 4.0 a 4.4 s),
P4, P4r, P7 y P8 con sus ángulos; la mano, el tope de lectura, las mecidas del riel y el apoyo, tal cual. Las hojas se
leen con el mismo encuadre (80 % del alto). Es otra línea de tiempo escrita para el guion nuevo, no una compresión de
la de 55 s: no hace falta función de deformación de tiempo y no hay `warp`.

## Cuadros clave

| Tiempo | Movimiento (biblia) | Posición (x, y, z) | Mira hacia (yaw / pitch) | Zoom (fov) | Foco (m) | Nota |
|---|---|---|---|---|---|---|
| 0.0 | ⏏ Arranque. **Zoom y foco cazando a lo lejos** (ver / no ver) | **P1** (1.600, 1.450, −2.700) | −14.6° / +2.9°: la pantalla al centro | 2.5× (15.0°) | 12.73 | Quieta, ya grabando. Cacería AF1 (0.0–3.2). Dígitos de 68 px a 810. La columna (2.0, −7.25) entra desenfocada en el 16 % izquierdo. |
| 3.2 | (engancha) | P1 | −14.6° / +2.9° | 2.5× | 12.73 | `A-047` legible desde 3.2. Título 3.4–5.8 en el tercio de arriba: la pantalla está al centro y no se tapa. |
| 5.8 | (fin de la quieta) | P1 | −14.6° / +2.9° | 2.5× | 12.73 | |
| 5.8–8.0 | **Paneo del espacio al detalle**, hacia la entrada | P1 (no se mueve) | gira a la izquierda 143° (66° / +1° en 7.0) | sale a 1.0× (servo 5.8–7.0) | 12.73 → 2.6 → 1.9 | Pico 90°/s (ver choque 5). Pasan la pared de la Hoja 1 y la ventanilla 1. |
| 8.0 | La entrada | P1 | 128° / 0° | 1.0× (36.4°) | 1.9 | El dispensador al centro, el hueco negro de la entrada a la izquierda (3/4 en cuadro). |
| 8.0–10.8 | Dos pasos hasta el dispensador, regresando el giro | → (1.050, 1.480, −2.500) en 9.0 → (0.600, 1.500, −2.410) en 9.8 → P2 | 128° → 108° → 93° → 90° | 1.0× | 1.9 → 0.9 → 0.6 → 0.53 | Pasos 8.35 y 9.1. 1.11 m, pico 0.78 m/s. Se acomoda frente a la hoja 9.8–10.8. |
| 10.8 | **Quedarse frente a una hoja** (leer) | **P2** (0.533, 1.500, −2.400) | +90° / 0°: paralela al muro | 1.0× | 0.53 | Hoja 1 al 80 % del alto. Lectura 11.0–15.0. |
| 15.2 | (fin) | P2 | +90° / 0° | 1.0× | 0.53 | |
| 15.2–16.4 | **Paneo lento de un detalle al espacio** (escala), medio paso atrás y otro de lado | → P3 | gira a la derecha 106° | 1.0× | cacería AF2 (15.2–16.7) | Pasos 15.65 y 16.15. |
| 16.4 | Quieta sobre las filas vacías | **P3** (1.300, 1.450, −2.600) | −15.8° / +2.9° | 1.0× | 12.9 | `A-047` nítido desde 16.7; cambia a `A-048` en 17.0. |
| 17.2–18.0 | **Zoom a lo lejos** (ver) | P3 | −15.8° / +2.9° | 1.0× → 1.32× (28°) | 12.9 | Nadie se levanta. |
| 21.0 | (fin de la quieta) | P3 | −15.8° / +2.9° | 1.32× | 12.9 | |
| 21.0–25.4 | **Caminar por el pasillo** (rutina; esto no se acaba) | P3 → P4 por el andador | ver los cuatro de abajo | 1.32× | sigue | 4.65 m en 4.4 s, 7 pasos (21.28 … 24.91), 1.06 m/s de media, 1.33 de pico. |
| 21.77 | caminando | (1.403, 1.450, −3.202) | −16.1° / +3.0° | 1.32× | 12.29 | |
| 22.87 | caminando; `A-051` en cuadro desde 22.4 | (1.667, 1.450, −4.534) | −22.0° / +3.0° | 1.32× | 10.94 | En 22.4 la pantalla está al centro (2° a la izquierda), 40 px. |
| 23.86 | paneo corto sobre los asientos vacíos | (1.587, 1.450, −5.741) | −60° / −12° | 1.32× | 2.6 | La pantalla sale de cuadro 23.3–24.6: justo cuando la columna la taparía. |
| 24.63 | regresa a la pantalla | (1.345, 1.450, −6.657) | −42° / 0° | 1.32× | 6.0 | Entra entera desde 24.8, ya libre de la columna. |
| 25.4 | Alto junto a la columna | **P4** (1.200, 1.450, −7.250) | −24.9° / +4.3°: pantalla al centro | 1.32× | 8.57 | |
| 25.5–26.3 | **Zoom y foco a lo lejos** | P4 | −24.9° / +4.3° | 1.32× → 1.69× (22°) | 8.57 | Cerrado cuando regresa a `A-049` (26.6): dígitos de 69 px. |
| 30.0 | (fin) | P4 | −24.9° / +4.3° | 1.69× | 8.57 | |
| 30.0–30.6 | Gira hacia la columna, sube 5 cm | P4 → P4r | gira a la derecha 65° | 1.69× → 1.12× (32.6°) | 8.57 → 0.60 | |
| 30.6 | **Quedarse frente a una hoja** | **P4r** (1.200, 1.500, −7.250) | −90° / 0°: paralela a la cara de la columna | 1.12× | 0.60 | Hoja 2 al 80 %. Lectura 30.6–34.8. |
| 34.8–41.0 | **No voltea** | P4r | −90° / 0° | 1.12× | 0.60 | 35.02 sobresalto (solo la mano); **35.2–36.6 respiración aguantada: todo quieto**; 36.6–37.8 exhala; 38.2–41.0 vuelve la mano. |
| 41.0–42.0 | **Dar la vuelta y quedarse quieto** (umbral), hacia donde crujió | P4r | gira a la derecha 51° | 1.12× | cacería AF3 (41.05–42.1) | |
| 42.0 | Quieta mirando la zona B (**P9** del plano) | P4r | −141° / +1° | 1.12× | 9.0 | El punto del crujido al centro del cuadro (0.2° a la derecha, 3.6° abajo), a 23.3 m: filas que se pierden en lo oscuro. Nada. La columna, 11° fuera del borde. |
| 42.5 | (fin de la quieta; la campanita sonó en 42.2) | P4r | −141° / +1° | 1.12× | 9.0 | |
| 42.5–43.5 | **Voltear de golpe hacia un ruido** (el aviso) | P4r | gira a la izquierda 116° (−38° / +3.5° en 43.2) | 1.12× | 9.0 | Pico 206°/s (ver choque 3). La columna cruza el cuadro a 0.6 m, desenfocada, 42.8–43.05. **Pantalla entera en cuadro desde 43.17**, en `A-049` (en 43.3, a 6.7° del centro). |
| 43.5 | La pantalla al centro (**P10**) | P4r | −24.9° / +4.0° | 1.12× | 9.0 | Se dice "cero cincuenta" con la pantalla en 049. |
| 43.5–45.0 | **Zoom y foco cazando a lo lejos** (ver / no ver) | P4r | −24.9° / +4.0° | 1.12× → 2.5× (15°) | cacería AF4 (43.5–45.0) | Engancha en 049 a 45.0: dígitos de 102 px. |
| 45.8 | (fin de la quieta) | P4r | −24.9° / +4.0° | 2.5× | 8.57 | |
| 45.8–48.0 | **Caminar y paneo** sobre las ventanillas que se pierden en lo oscuro | P4r → P5 | 46.4: (1.260, 1.470, −7.620), −6° / +2°; 47.3: (1.380, 1.430, −8.600), +42° / +0.5° | abre a 1.32× (45.8–46.4), cierra a 2.75× (47.3–48.0) | 9.0 → 2.5 → 1.46 | 1.76 m, pasos 46.05, 46.6, 47.15, 47.7, pico 1.27 m/s. En 46.4 se ven la 6 y la 5 en lo oscuro; en 47.0 la 4; luego la 3. |
| 48.0 | **Quedarse frente a una hoja** | **P5** (1.400, 1.420, −9.000) | +90° / 0°: paralela al vidrio | 2.75× (13.66°) | 1.46 | Hoja 3 al 80 %, leída desde 1.46 m con zoom. El cuadro baja hasta Y 1.25: hueco y repisa fuera. Persiana quieta. Lectura 48.0–51.8. |
| 51.8 | (fin de la lectura) | P5 | +90° / 0° | 2.75× | 1.46 | |
| 51.8–52.6 | **Un paso atrás** | P5 → P11 | sin girar | 2.75× → 1.0× (servo 51.8–52.6) | 1.46 → 2.06 | 0.60 m. Paso 52.15, junta el pie 52.5. Pico 1.12 m/s. |
| 52.6 | Quieta: **la ventanilla 3 entera** (**P11**) | **P11** (2.000, 1.370, −9.000) | +90° / 0°: paralela al vidrio | 1.0× (36.4°) | 2.06 | Cuadro de Y 0.69 a 2.05 y de Z −9.90 a −8.10: marco completo con 15 cm de aire a los lados y 5 cm arriba, repisa, hueco para papeles, vidrio, Hoja 3 chica (167 px de alto). La placa del "3" queda fuera, arriba. Franja negra (Y 0.95–1.02) de lado a lado, del 19 al 24 % desde abajo, 42 px. |
| 53.0–57.0 | (la persiana sube 53.0–54.8; el AF busca 55.0–57.0) | P11 | +90° / 0° | 1.0× | cacería AF5 (55.0–57.0) | La cámara no se acerca. |
| 57.0–57.6 | ⏏ Desgarro | P11 | +90° / 0° | 1.0× | — | La cámara no se mueve. |
| 57.6 | **Mismo encuadre tras el desgarro** (tiempo perdido) | P11 | +90° / 0° | 1.0× | 2.06 | Mismo cuadro clave que 52.6. Persiana bajada, foco enganchado en el vidrio. Temblor alto (miedo 0.85). |
| 62.8 | (fin del mismo encuadre) | P11 | +90° / 0° | 1.0× | 2.06 | El giro arranca suave: en 63.0 lleva 4.6°, en 63.2 lleva 17° (ver choque 4). |
| 62.8–64.4 | **Dar la vuelta** a la primera fila | P11 → (2.450, 1.250, −8.550) | gira a la izquierda 108° hasta 198° / −9° | 1.0× | 2.06 → 1.3 | Pasan la ventanilla 2 y la 1; en 64.4 la fila 1 de frente, sillas mirando a la cámara, fila tras fila hasta la penumbra. Paso de giro 63.7 (suave). |
| 64.4–65.2 | **Agacharse frente a una hoja** | → P7 | regresa a 180°, baja 0.44 m | 1.0× | 1.3 → 0.53 | Pasos 64.45 y 64.9; rodilla 65.1. 1.37 m en total desde P11, pico 1.26 m/s. |
| 65.2 | **Leer** | **P7** (3.025, 0.808, −8.091) | 180° / −8.5°: paralela al respaldo | 1.0× | 0.53 | Sobre la normal de la Hoja 4, a 0.53 m; 80 %. Lectura 65.2–69.2. |
| 69.2 | (fin de la lectura) | P7 | 180° / −8.5° | 1.0× | 0.53 | |
| 69.6 | La deja: media vuelta en las manos | (3.025, 0.700, −7.900) | 265° / 0° | 1.0× | 0.53 | Gira por el lado contrario al operador. Cacería AF6 (69.45–70.3). |
| 70.0 | **Cámara dejada en una superficie grabando sola** (abandono) | **P8** (3.025, 0.560, −7.720) | 350° (= −10°) / +8.5° | 1.0× | 7.5 | En el asiento de la silla de la Hoja 4, recargada en ese respaldo. Golpe 70.0. Roll de apoyo +1.5°. Pantalla 3.7° a la derecha y 3.2° arriba, dígitos de 47 px: `A-049` nítido desde 70.3. |
| 89.5 | (fin) | P8 | 350° / +8.5° | 1.0× | 7.5 | Congelado desde 85.0. |

## La mano

- **Paso**: cadencia 0.45–0.6 s. Caminata larga 1.06 m/s de media (pico 1.33); las demás 0.6–1.0 m/s, picos ≤ 1.27.
  Se detiene en P2, P3, P4, P4r, P5, P11 y P7, y deja la cámara en P8. Pasos (talón al piso), los mismos para imagen y
  sonido: 8.35, 9.1 · 15.65, 16.15 · 21.28, 21.88, 22.49, 23.09, 23.70, 24.30, 24.91 · 46.05, 46.6, 47.15, 47.7 ·
  52.15 (atrás) y 52.5 (junta el pie, suave) · 63.7 (de giro, suave) · 64.45, 64.9 (rodilla 65.1).
- **Balanceo al caminar**: como en la de 55 s. En cada paso baja 1 cm y regresa; 2 cm de lado a lado y ±0.5° de roll
  alternando, escalado por velocidad / 1.35 (tope 1).
- **Respiración**: frecuencia 0.27 + 0.35·máx(0, miedo − 0.2) Hz. Movimiento: Y 0.004·(0.6 + miedo) m y pitch
  0.12°·(0.6 + miedo), el pitch 0.3 s atrasado. Un solo módulo para imagen y sonido. Fase: una exhalación termina en
  20.9 (pausa 19.8–21.0). En 36.6 arranca la exhalación larga del guion (1.2 s, hasta 37.8) y de ahí sigue el ciclo
  desde el inicio de una inhalación. En 57.6 (tras el desgarro) la fase vuelve a empezar desde una inhalación (lo
  esconde el corte). **51.8–57.0 respiración muy baja**: la amplitud va × 0.4, sin aguantar.
- **Temblor**: pico 0.05° + 0.35°·miedo en yaw y pitch (roll a la mitad), **tope 0.36°**; suma de senos de 1.3, 2.9 y
  5.3 Hz (pesos 0.6, 0.3, 0.1), fases de semilla 52.
- **Tope para leer**: en las lecturas toda la mano va × 0.15, con rampa de 0.3 s antes y después. Ventanas: 10.8–15.0,
  30.6–34.8, 47.7–52.1 (empieza al frenar y sigue durante el paso atrás, mientras el zoom todavía está cerrado) y
  65.2–69.2. Queda en ≤ 2.2 px de movimiento pico a 810 (Hoja 3 en 2.75×).
- **Mientras hay que leer la pantalla** la mano va × 0.4: 0.0–5.8, 16.7–21.0, 25.4–30.0, 43.3–46.0.
- **Revisado cuadro a cuadro**: el movimiento pico de la mano nunca pasa de 8.0 px a 810 (5.3 px a 540). Lo más fuerte:
  el encuadre de la ventanilla 3 después del desgarro (7.7 px, el "temblor alto" del guion) y el manoseo de 69.2–70.0.
- **Sobresalto** en 35.02 (el crujido): pitch −0.5° y −4 mm en 0.06 s. **No voltea.** Lo que quede se congela en 35.2.
- **Sin mano desde 70.0**: la cámara está apoyada. Solo la mece el riel: golpe al apoyarla (70.0: 0.4° a 6 Hz, τ
  0.08 s), el operador se sienta (70.2: 0.9° de pitch, 0.45° de roll, 4 mm, 3.2 Hz, τ 0.18 s, quieta antes de 70.8) y se
  levanta (76.0: 0.7°, 0.35°, 3 mm, mismo ritmo, quieta antes de 76.6). Cada mecida es
  A·e^(−(t−t0)/τ)·sen(2π·hz·(t−t0)). Roll de apoyo +1.5° (entra de 69.6 a 70.0): el horizonte baja hacia la derecha.

## Curva de miedo

Lineal entre puntos. Mueve temblor y respiración. La mano deja de existir en 70.0; la curva sigue hasta 76.0 solo
para la respiración del operador (ya lejos del micrófono).

| Tiempo | Miedo (0–1) | Por qué |
|---|---|---|
| 0.0 | 0.20 | Llegó temprano; graba su coartada. |
| 5.8 | 0.18 | |
| 11.0 | 0.15 | La Hoja 1 es normal. Lo más bajo de la cinta. |
| 15.0 | 0.15 | |
| 17.0 | 0.20 | Llaman el 048 y nadie se levanta. |
| 21.0 | 0.25 | La pausa: solo zumbido. |
| 22.4 | 0.30 | La pantalla se salta dos números. |
| 26.6 | 0.38 | Regresa a un número menor. |
| 30.0 | 0.40 | |
| 34.8 | 0.52 | Termina la Hoja 2 (no repetir, no voltear). |
| 35.05 | 0.75 | Cruje una silla. |
| 36.6 | 0.72 | Fin de la respiración aguantada (la mano estuvo congelada). |
| 37.8 | 0.58 | Fin de la exhalación. |
| 41.0 | 0.50 | "No había otros usuarios." Temblor bajo. |
| 42.0 | 0.62 | Mira hacia donde crujió. |
| 42.5 | 0.65 | Campanita con la cámara en la zona B. |
| 43.5 | 0.60 | |
| 45.0 | 0.55 | Llamaron el 050 y la pantalla sigue en 049. |
| 48.0 | 0.45 | Ventanillas: algo concreto que hacer. |
| 51.8 | 0.48 | |
| 53.0 | 0.50 | |
| 54.8 | 0.68 | La persiana subió sola. |
| 57.0 | 0.72 | |
| 57.6 | 0.85 | Después del desgarro (salto dentro del ruido de cinta). |
| 62.8 | 0.85 | |
| 65.2 | 0.88 | Se agacha frente a la Hoja 4. |
| 69.2 | 0.90 | Leyó que el turno siguiente es de quien ve. |
| 72.0 | 0.95 | Llaman su número. |
| 76.0 | 0.95 | Se levanta y se va. Después no hay operador. |

## Respiración aguantada

- **35.2–36.6** (1.4 s), la única, como pide el guion. Igual que en la de 55 s: 35.02–35.2 es la inhalación de
  sobresalto (con aire la mano se mueve); el cuadro se congela cuando de verdad deja de respirar.
- Congelar = la mano entera (respiración, temblor, lo que quedó del sobresalto) se queda con su valor de 35.2; ningún
  cuadro clave se mueve (P4r se sostiene de 30.6 a 41.0). En 36.6 empieza la exhalación y la mano vuelve en 0.3 s
  (smoothstep).
- La "respiración muy baja" de 51.8–57.0 **no** es aguantada: la mano sigue viva, con la respiración × 0.4.

## Cacerías del autofoco

El foco se interpola en dioptrías (1/m) con smoothstep. Dentro de cada ventana manda la cacería; entre segmentos se
sostiene el último valor; en los bordes de cada ventana el valor coincide con el foco de los cuadros clave (revisado),
salvo el final de AF5, que lo tapa el desgarro. Fuera de las cacerías el foco sigue a los cuadros clave sin sonar.
Cada vez que el motor para suena un tic.

| Cacería | Segmentos [inicio, fin, foco desde → hasta] | Tics | Qué se ve |
|---|---|---|---|
| AF1 apertura | 0.0–1.0 3.0 → 11.1 · 1.1–1.6 11.1 → 30 · 1.7–2.4 30 → 200 · 2.5–3.2 200 → 12.73 | 1.0, 1.6, 2.4, 3.2 | Borroso → casi engancha (1.0) → se pasa (1.6) → se pierde hacia el infinito (2.4) → engancha (3.2): `A-047`. Al irse a 200 m ya no vuelve a cruzar el foco, así que el número no se lee antes de 3.2. Tele 15°, diafragma abierto. |
| AF2 regreso a las filas | 15.2–15.85 0.53 → 4.0 · 15.9–16.25 4.0 → 30 · 16.35–16.7 30 → 12.9 | 15.85, 16.25, 16.7 | Se queda atrás durante el paneo; la pantalla se lee desde 16.7, antes del 048 (17.0). |
| AF3 hacia la zona B | 41.05–41.8 0.6 → 25 · 41.9–42.1 25 → 9.0 | 41.8, 42.1 | Del papel a lo lejos: se pasa y engancha las filas. Termina antes de la campanita (42.2). |
| AF4 zoom a la pantalla | 43.5–43.9 9.0 → 3.5 · 44.0–44.3 3.5 → 8.57 · 44.35–44.6 8.57 → 20 · 44.7–45.0 20 → 8.57 | 43.9, 44.3, 44.6, 45.0 | Se pierde con el zoom (43.5) → engancha (44.3) → se pasa (44.6) → engancha (45.0). Siempre `A-049`. |
| AF5 la franja | 55.0–55.5 2.06 → 4.0 · 55.6–56.1 4.0 → 1.4 · 56.25–57.0 1.4 → 3.2 | 55.5, 56.1 | Busca en la franja negra y no engancha: todo el cuadro se ablanda. El último segmento lo corta el desgarro con el motor andando (sin tic). |
| AF6 al dejar la cámara | 69.45–69.9 0.53 → 14 · 70.0–70.3 14 → 7.5 | 69.9, 70.3 | Se pasa y engancha la pantalla: `A-049` nítido desde 70.3. |

Después de 70.3 el foco no se mueve: ni en el apagón (79.0–81.0) ni al cambiar a `A-052` y `A-053`.

## Lecturas de carteles

Las cuatro con el mismo encuadre que en la de 55 s: la hoja al centro, al **80 % del alto** y 46 % del ancho, con el
eje de la cámara sobre la normal de la hoja (paralela, sin deformar). Revisado con la proyección: 79.9–80.1 % y centrada
(≤ 0.03°). Ninguna lleva voz ni subtítulo encima (lo revisó el guion).

| Hoja | Quieta | Lectura | Paralela al papel |
|---|---|---|---|
| 1 | 10.8–15.2 | 11.0–15.0 (4.0 s) | Sí. P2 a 0.53 m del muro (normal +X); yaw +90°, pitch 0°, lente a 1.50 = centro de la hoja; gran angular. |
| 2 | 30.6–41.0 | 30.6–34.8 (4.2 s) | Sí. P4r a 0.597 m de la cara de la columna (normal −X); yaw −90°, pitch 0°, lente a 1.50; fov 32.6°. |
| 3 | 48.0–51.8 | 48.0–51.8 (3.8 s) | Sí. P5 a 1.457 m de la hoja (normal +X); yaw +90°, pitch 0°, lente a 1.42 = centro de la hoja; fov 13.66° (2.75×). Hueco, persiana y repisa abajo, fuera de cuadro. |
| 4 | 65.2–69.2 | 65.2–69.2 (4.0 s) | Sí. P7 sobre la normal (0, 0.148, −0.989) a 0.53 m; yaw 180°, pitch −8.5°; lente a 0.81; gran angular. |

## Eventos de cinta

| Tiempo | Evento | Qué cambia en el OSD |
|---|---|---|
| 0.0 | ⏏ Arranque: ya grabando, sin cuadros de arranque | `REC · BAT 3/4 · 06:58 · 02.03.98` |
| 3.4–5.8 | Título de la cámara, tercio de arriba (no es corte) | `TURNO SIGUIENTE` |
| 46.0 | (no es evento de cinta) | Hora a 06:59 |
| 57.0–57.6 | ⏏ Desgarro de tracking. La cámara está quieta en P11 de 52.6 a 62.8: **mismo encuadre** antes y después. Debajo del desgarro cambian persiana (bajada) y foco (2.06); propongo hacerlo en 57.3 para que al limpiarse todo esté ya quieto | Desde 57.6: `REC · BAT 1/4 · 11:47 · 02.03.98` |
| 81.0 | Pila baja (no es corte) | `BAT 0/4` parpadeando |
| 85.0–89.5 | ⏏ Pila agotada: se congela el cuadro de 85.0 (`A-053`) con el OSD encima. Audio de la cinta a cero; E6 y su subtítulo siguen | OSD congelado |

Ningún otro corte.

## Choques con el guion y el plano (y cómo quedan)

1. **P11, el paso atrás** (Fermín, `plano-del-lugar-90.md`). Su P11 (1.75, 1.38) sale de leer la Hoja 3 en P5 (0.893)
   y pide un paso de 0.86 m hacia atrás en 0.8 s: es casi caminar de espaldas. Lo dejo en **un paso de 0.60 m**:
   leo la Hoja 3 desde **(1.400, 1.420, −9.000)** con zoom 2.75× (la hoja sale igual, al 80 %) y me quedo en **P11 =
   (2.000, 1.370, −9.000)**, gran angular. Ventanilla 3 entera en su posición actual (Z −9.00): marco completo con aire
   a los lados y arriba, repisa, hueco para papeles y vidrio; la placa del "3" queda fuera (si entrara a medias se vería
   como error). La franja negra sale de 42 px (Fermín calculaba 48), **del 19 al 24 % desde abajo** del 4:3 (no del 14
   al 20 % que le dijo a `cinta`). Revisado: la repisa no tapa la franja (la visual pasa 14 cm por encima de su canto).
2. **P9 (zona B)**: uso el de Fermín, −141° / +1°. El punto del crujido queda al centro y la columna, 11° fuera del
   cuadro. Un yaw menor ahorraba giro, pero dejaba la orilla de la columna temblando en el borde.
3. **Giro de 42.5–43.5**: 116° en 1.0 s, pico 206°/s. El guion no lo pide despacio y no puede ir despacio: la cámara
   está quieta en la zona B hasta 42.5 y la pantalla tiene que estar en cuadro antes de 43.3. Lo hago **volteo de golpe
   hacia el aviso**, que está en la gramática de la biblia. Aquí la expectativa frustrada es que la pantalla siga en
   049. La pantalla entra entera en 43.17. La columna cruza el cuadro a 0.6 m, desenfocada, 42.8–43.05: no tapa la
   pantalla en ningún momento, así que no hace falta el medio paso atrás.
4. **Tramo apretado 63.2–65.2**: desde P11 son 1.37 m y bajar 0.56 m (no ~2.6 m). Arranco el giro a 62.8 (lo permite
   el guion) con suavizado, así que el encuadre es idéntico de 52.6 a ~62.95, no hasta 63.2: en 63.0 lleva 4.6° y en
   63.2 lleva 17°. Para mover 0.6 m mientras gira hace falta un **paso de giro (63.7, suave)** además de los dos pasos
   del guion (64.45, 64.9). Pico 1.26 m/s: es paso, no carrera.
5. **"Paneo lento" de 5.8–8.0**: la entrada está atrás a la izquierda de P1 (entre 140° y 155°), así que son 143° en
   2.2 s (pico 90°/s), al mismo ritmo que el paneo de la de 55 s. Más lento solo se puede si el paneo termina en el
   dispensador y no enseña la puerta.
6. **Pantalla en cuadro** (el plano dice 16.4–30.0 y 43.3–45.8). Con mis cuadros: entera 0.0–6.1, 16.1–23.2,
   24.8–30.2, 43.17–46.3 y 69.8–89.5. Sale 23.3–24.6 en el paneo sobre los asientos, justo cuando la columna la
   taparía. Revisado cuadro a cuadro: la columna nunca la tapa mientras está en cuadro.
7. **Hoja 3 y hueco para papeles**: en la lectura el cuadro termina en Y 1.25 y no se ve el hueco. La franja solo
   aparece ya en P11.

## Para el equipo

- **`luz-y-render`** (Sofía):
  - Cámara igual que en la de 55 s: fov vertical 36.4° a 3.8°; diafragma más abierto en tele. PCHIP por canal, yaw sin
    envolver (si lo envuelves, los giros de 62.8 y 69.2 se van por el lado equivocado). Foco en dioptrías. Encima va la
    mano de los datos.
  - El volteo de 42.5–43.5 (pico 206°/s) y el manoseo de 69.2–70.0 piden desenfoque de movimiento si el motor lo da; si
    no, se quedan así (la cinta a 30 fps ya los emborrona).
  - Rutas revisadas contra la planta: la lente nunca entra en columnas, sillas, repisas ni dispensador. En P11 el
    operador queda en piso libre, 0.96 m delante de la fila 1.
  - Cuadros para revisar antes del render largo: 3.2 (`A-047`), 13.0, 32.7, 49.9, 67.2 (las cuatro hojas), 17.0, 22.4,
    26.6 (pantalla), 35.9 (congelado), 42.3 (zona B vacía), 43.3 (pantalla entera en 049), 45.0 (049 en tele), 52.6 y
    57.7 (iguales salvo OSD), 55.5 (franja negra, AF desenfocado), 64.4 (fila 1 de frente), 80.0 (apagón), 85.0.
  - Sin parpadeos 52.6–63.2 (Fermín): con el giro desde 62.8 basta hasta 62.8.
- **`cinta`** (Beto):
  - En las cuatro lecturas la hoja ocupa del 27 al 73 % del ancho y del 10 al 90 % del alto: OSD fuera de ese
    rectángulo.
  - **En P11 (52.6–62.8) la franja negra cruza de lado a lado entre el 19 y el 24 % desde abajo** (el hueco llega al
    26 %). Esta banda reemplaza la de 14–20 % de `plano-del-lugar-90.md`. Nada del OSD dentro.
  - Desgarro 57.0–57.6 con la cámara quieta en P11: al volver, el cuadro clave es idéntico. Persiana y foco cambian
    debajo del ruido (propongo 57.3); OSD a 11:47 y BAT 1/4 en 57.6, como el guion.
  - Pila 85.0: congelar el cuadro de 85.0 (la cámara está apoyada y sin mano desde 70.0; la última mecida termina antes
    de 76.6).
- **`sonido`** (Nadia):
  - **Pasos** (talón al piso): 8.35, 9.1 · 15.65, 16.15 · 21.28, 21.88, 22.49, 23.09, 23.70, 24.30, 24.91 · 46.05,
    46.6, 47.15, 47.7 · 52.15 (atrás) y 52.5 (junta el pie, suave) · 63.7 (de giro, suave) · 64.45, 64.9 · rodilla
    65.1. No hay pasos de 65.2 a 70.0 (se queda agachado y se sienta).
  - **Servo del zoom** (8): 5.8–7.0 abre · 17.2–18.0 cierra (bajo PA-1, a −20 dB o menos) · 25.5–26.3 cierra (encima
    de la campanita de 26.0, bajito) · 30.0–30.6 abre · 43.5–45.0 cierra (el del guion, bajo PA-4: que no tape "cero
    cincuenta") · 45.8–46.4 abre · 47.3–48.0 cierra · 51.8–52.6 abre.
  - **Tics del autofoco** (17): 1.0, 1.6, 2.4, 3.2 · 15.85, 16.25, 16.7 · 41.8, 42.1 · 43.9, 44.3, 44.6, 45.0 · 55.5,
    56.1 · 69.9, 70.3. Motor del AF durante cada segmento de la tabla de cacerías; el de 56.25–57.0 lo corta el
    desgarro andando. Nada de motor ni tics después de 70.3.
  - **Respiración**: frecuencia 0.27 + 0.35·máx(0, miedo − 0.2) Hz con la curva de arriba (`curvaMiedo` en los datos).
    Exhalación que termina en 20.9; sobresalto 35.02–35.2; aguantada 35.2–36.6; exhalación larga 36.6–37.8; muy baja
    51.8–57.0 (amplitud × 0.4); rápida desde 57.6 (fase nueva tras el desgarro). Desde 70.0, lejos del micrófono.
  - Manoseo de la cámara 69.2–70.0 (gira 170° en las manos); golpe en el asiento 70.0; riel 70.2 y 76.0 (cuadran con
    las mecidas de la imagen).
- **`arte`** (Fermín): tomé P9 tal cual. P5 pasa a (1.400, 1.420, −9.000) con zoom y **P11 a (2.000, 1.370, −9.000)**
  (choque 1): la ventanilla entra entera, la placa del "3" no. P10 se queda a 1.50 de alto (sin el medio paso). P11 → P7
  son 1.37 m. La pantalla sale de cuadro 23.3–24.6 (choque 6).
- **`guion`** (Itzel): todo cabe en tus tiempos. Cuatro matices: el giro a la fila 1 arranca en 62.8 (lo permitiste), así
  que el encuadre idéntico dura hasta ~62.95; hay un paso de giro suave en 63.7 además de tus dos pasos; el giro de
  42.5–43.5 es un volteo de golpe (116° en 1 s); el paneo de 5.8–8.0 no se ve lento (143° en 2.2 s).
- **`direccion`** (Ruth): el volteo de 42.5 es lo más brusco de la cinta (choque 3). Si se quiere un giro calmado, la
  única forma sin mover cuadros clave es una sola función de deformación de tiempo que estire 42.5–43.5, y eso mueve el
  050 y todo lo que viene después. No la propongo: el volteo tiene motivo (la campanita) y termina en algo que no
  cambió.

## Datos para código

Todo en tiempo del guion. Formatos: `cuadrosClave` {t s, pos [x, y, z] m, yaw °, pitch °, fov ° vertical, foco m};
`curvaMiedo` [t, valor]; `respiracionAguantada` [inicio, fin]; `caceriasAF` [inicio, fin, foco_desde, foco_hasta]
(m, interpolar en dioptrías con smoothstep; entre segmentos se sostiene el último valor; `ventanasAF` dice dónde
mandan); `ticsAF` [t]; `eventosCinta`; `pasos` [t] (talón al piso) y `pasosSuaves` [t]; `servoZoom` [inicio, fin,
fov_desde, fov_hasta]. Lo demás (`lecturas`, `mano`, `apoyo`, `mecidas`, `pantallaEnCuadro`, `crujido`) es para no
copiar a mano lo de las tablas.

```json
{
  "convencion": "plano-del-lugar.md (+ plano-del-lugar-90.md): metros, Y arriba, X a la derecha mirando a la pantalla, Z hacia atras de la sala. yaw 0 = -Z (pantalla), +90 = -X (ventanillas), -90 = +X, 180 = +Z; pitch + = arriba. Euler 'YXZ'. yaw SIN ENVOLVER: interpolar tal cual (198 = -162, 265 = -95, 350 = -10). fov = vertical del cuadro 4:3. Interpolacion: PCHIP por canal; foco en dioptrias (1/m). Tiempo del guion-90 (89.5 s, 30 fps), sin warp.",
  "duracion": 89.5,
  "cuadrosClave": [
    {"t": 0, "pos": [1.6, 1.45, -2.7], "yaw": -14.6, "pitch": 2.9, "fov": 15, "foco": 12.73},
    {"t": 5.8, "pos": [1.6, 1.45, -2.7], "yaw": -14.6, "pitch": 2.9, "fov": 15, "foco": 12.73},
    {"t": 7, "pos": [1.6, 1.45, -2.7], "yaw": 66, "pitch": 1, "fov": 36.4, "foco": 2.6},
    {"t": 8, "pos": [1.6, 1.45, -2.7], "yaw": 128, "pitch": 0, "fov": 36.4, "foco": 1.9},
    {"t": 9, "pos": [1.05, 1.48, -2.5], "yaw": 108, "pitch": 0, "fov": 36.4, "foco": 0.9},
    {"t": 9.8, "pos": [0.6, 1.5, -2.41], "yaw": 93, "pitch": 0, "fov": 36.4, "foco": 0.6},
    {"t": 10.8, "pos": [0.533, 1.5, -2.4], "yaw": 90, "pitch": 0, "fov": 36.4, "foco": 0.53},
    {"t": 15.2, "pos": [0.533, 1.5, -2.4], "yaw": 90, "pitch": 0, "fov": 36.4, "foco": 0.53},
    {"t": 16.4, "pos": [1.3, 1.45, -2.6], "yaw": -15.8, "pitch": 2.9, "fov": 36.4, "foco": 12.9},
    {"t": 17.2, "pos": [1.3, 1.45, -2.6], "yaw": -15.8, "pitch": 2.9, "fov": 36.4, "foco": 12.9},
    {"t": 18, "pos": [1.3, 1.45, -2.6], "yaw": -15.8, "pitch": 2.9, "fov": 28, "foco": 12.9},
    {"t": 21, "pos": [1.3, 1.45, -2.6], "yaw": -15.8, "pitch": 2.9, "fov": 28, "foco": 12.9},
    {"t": 21.77, "pos": [1.403, 1.45, -3.202], "yaw": -16.1, "pitch": 3, "fov": 28, "foco": 12.29},
    {"t": 22.87, "pos": [1.667, 1.45, -4.534], "yaw": -22, "pitch": 3, "fov": 28, "foco": 10.94},
    {"t": 23.86, "pos": [1.587, 1.45, -5.741], "yaw": -60, "pitch": -12, "fov": 28, "foco": 2.6},
    {"t": 24.63, "pos": [1.345, 1.45, -6.657], "yaw": -42, "pitch": 0, "fov": 28, "foco": 6},
    {"t": 25.4, "pos": [1.2, 1.45, -7.25], "yaw": -24.9, "pitch": 4.3, "fov": 28, "foco": 8.57},
    {"t": 25.5, "pos": [1.2, 1.45, -7.25], "yaw": -24.9, "pitch": 4.3, "fov": 28, "foco": 8.57},
    {"t": 26.3, "pos": [1.2, 1.45, -7.25], "yaw": -24.9, "pitch": 4.3, "fov": 22, "foco": 8.57},
    {"t": 30, "pos": [1.2, 1.45, -7.25], "yaw": -24.9, "pitch": 4.3, "fov": 22, "foco": 8.57},
    {"t": 30.6, "pos": [1.2, 1.5, -7.25], "yaw": -90, "pitch": 0, "fov": 32.6, "foco": 0.6},
    {"t": 41, "pos": [1.2, 1.5, -7.25], "yaw": -90, "pitch": 0, "fov": 32.6, "foco": 0.6},
    {"t": 42, "pos": [1.2, 1.5, -7.25], "yaw": -141, "pitch": 1, "fov": 32.6, "foco": 9},
    {"t": 42.5, "pos": [1.2, 1.5, -7.25], "yaw": -141, "pitch": 1, "fov": 32.6, "foco": 9},
    {"t": 43.2, "pos": [1.2, 1.5, -7.25], "yaw": -38, "pitch": 3.5, "fov": 32.6, "foco": 9},
    {"t": 43.5, "pos": [1.2, 1.5, -7.25], "yaw": -24.9, "pitch": 4, "fov": 32.6, "foco": 9},
    {"t": 45, "pos": [1.2, 1.5, -7.25], "yaw": -24.9, "pitch": 4, "fov": 15, "foco": 8.57},
    {"t": 45.8, "pos": [1.2, 1.5, -7.25], "yaw": -24.9, "pitch": 4, "fov": 15, "foco": 8.57},
    {"t": 46.4, "pos": [1.26, 1.47, -7.62], "yaw": -6, "pitch": 2, "fov": 28, "foco": 9},
    {"t": 47.3, "pos": [1.38, 1.43, -8.6], "yaw": 42, "pitch": 0.5, "fov": 28, "foco": 2.5},
    {"t": 48, "pos": [1.4, 1.42, -9], "yaw": 90, "pitch": 0, "fov": 13.66, "foco": 1.46},
    {"t": 51.8, "pos": [1.4, 1.42, -9], "yaw": 90, "pitch": 0, "fov": 13.66, "foco": 1.46},
    {"t": 52.6, "pos": [2, 1.37, -9], "yaw": 90, "pitch": 0, "fov": 36.4, "foco": 2.06},
    {"t": 62.8, "pos": [2, 1.37, -9], "yaw": 90, "pitch": 0, "fov": 36.4, "foco": 2.06},
    {"t": 64.4, "pos": [2.45, 1.25, -8.55], "yaw": 198, "pitch": -9, "fov": 36.4, "foco": 1.3},
    {"t": 65.2, "pos": [3.025, 0.808, -8.091], "yaw": 180, "pitch": -8.5, "fov": 36.4, "foco": 0.53},
    {"t": 69.2, "pos": [3.025, 0.808, -8.091], "yaw": 180, "pitch": -8.5, "fov": 36.4, "foco": 0.53},
    {"t": 69.6, "pos": [3.025, 0.7, -7.9], "yaw": 265, "pitch": 0, "fov": 36.4, "foco": 0.53},
    {"t": 70, "pos": [3.025, 0.56, -7.72], "yaw": 350, "pitch": 8.5, "fov": 36.4, "foco": 7.5},
    {"t": 89.5, "pos": [3.025, 0.56, -7.72], "yaw": 350, "pitch": 8.5, "fov": 36.4, "foco": 7.5}
  ],
  "curvaMiedo": [
    [0, 0.2], [5.8, 0.18], [11, 0.15], [15, 0.15], [17, 0.2], [21, 0.25], [22.4, 0.3], [26.6, 0.38],
    [30, 0.4], [34.8, 0.52], [35.05, 0.75], [36.6, 0.72], [37.8, 0.58], [41, 0.5], [42, 0.62], [42.5, 0.65],
    [43.5, 0.6], [45, 0.55], [48, 0.45], [51.8, 0.48], [53, 0.5], [54.8, 0.68], [57, 0.72], [57.6, 0.85],
    [62.8, 0.85], [65.2, 0.88], [69.2, 0.9], [72, 0.95], [76, 0.95]
  ],
  "respiracionAguantada": [[35.2, 36.6]],
  "caceriasAF": [
    [0, 1, 3, 11.1], [1.1, 1.6, 11.1, 30], [1.7, 2.4, 30, 200], [2.5, 3.2, 200, 12.73],
    [15.2, 15.85, 0.53, 4], [15.9, 16.25, 4, 30], [16.35, 16.7, 30, 12.9],
    [41.05, 41.8, 0.6, 25], [41.9, 42.1, 25, 9],
    [43.5, 43.9, 9, 3.5], [44, 44.3, 3.5, 8.57], [44.35, 44.6, 8.57, 20], [44.7, 45, 20, 8.57],
    [55, 55.5, 2.06, 4], [55.6, 56.1, 4, 1.4], [56.25, 57, 1.4, 3.2],
    [69.45, 69.9, 0.53, 14], [70, 70.3, 14, 7.5]
  ],
  "ventanasAF": [[0, 3.2], [15.2, 16.7], [41.0, 42.1], [43.5, 45], [55, 57], [69.45, 70.3]],
  "ticsAF": [1, 1.6, 2.4, 3.2, 15.85, 16.25, 16.7, 41.8, 42.1, 43.9, 44.3, 44.6, 45, 55.5, 56.1, 69.9, 70.3],
  "eventosCinta": [
    {"t": 0, "tipo": "arranque", "detalle": "ya grabando, sin cuadros de arranque", "osd": "REC · BAT 3/4 · 06:58 · 02.03.98"},
    {"t": 3.4, "fin": 5.8, "tipo": "titulo", "detalle": "TURNO SIGUIENTE, tercio de arriba"},
    {"t": 46, "tipo": "osd", "osd": "REC · BAT 3/4 · 06:59 · 02.03.98"},
    {"t": 57, "fin": 57.6, "tipo": "desgarro", "mismoEncuadre": [52.6, 62.8], "cambiaDebajo": 57.3, "detalle": "en 57.3, oculto por el desgarro: persiana bajada y foco 2.06"},
    {"t": 57.6, "tipo": "osd", "osd": "REC · BAT 1/4 · 11:47 · 02.03.98"},
    {"t": 81, "tipo": "osd", "osd": "BAT 0/4 parpadeando"},
    {"t": 85, "fin": 89.5, "tipo": "pila_agotada", "detalle": "cuadro y OSD congelados en el cuadro de 85.0 (A-053); audio de la cinta a cero; E6 y su subtitulo siguen"}
  ],
  "lecturas": [
    {"hoja": 1, "quieta": [10.8, 15.2], "desde": 11, "hasta": 15, "distancia": 0.53, "fov": 36.4},
    {"hoja": 2, "quieta": [30.6, 41], "desde": 30.6, "hasta": 34.8, "distancia": 0.597, "fov": 32.6},
    {"hoja": 3, "quieta": [48, 51.8], "desde": 48, "hasta": 51.8, "distancia": 1.457, "fov": 13.66},
    {"hoja": 4, "quieta": [65.2, 69.2], "desde": 65.2, "hasta": 69.2, "distancia": 0.53, "fov": 36.4}
  ],
  "pasos": [8.35, 9.1, 15.65, 16.15, 21.28, 21.88, 22.49, 23.09, 23.7, 24.3, 24.91, 46.05, 46.6, 47.15, 47.7, 52.15, 64.45, 64.9],
  "pasosSuaves": [52.5, 63.7],
  "rodilla": [65.1],
  "servoZoom": [[5.8, 7, 15, 36.4], [17.2, 18, 36.4, 28], [25.5, 26.3, 28, 22], [30, 30.6, 22, 32.6], [43.5, 45, 32.6, 15], [45.8, 46.4, 15, 28], [47.3, 48, 28, 13.66], [51.8, 52.6, 13.66, 36.4]],
  "mano": {
    "temblorPicoDeg": "min(0.36, 0.05 + 0.35*miedo) (yaw y pitch; roll x0.5); ruido = 0.6*sin(2pi*1.3t+a) + 0.3*sin(2pi*2.9t+b) + 0.1*sin(2pi*5.3t+c), fases con semilla 52",
    "respiracionHz": "0.27 + 0.35*max(0, miedo-0.2)",
    "respiracion": {"yM": "0.004*(0.6+miedo)", "pitchDeg": "0.12*(0.6+miedo)", "desfasePitch": -0.3, "exhalacionTermina": 20.9, "exhalacionLarga": [36.6, 37.8], "reinicioFase": 57.6, "baja": [[51.8, 57, 0.4]]},
    "caminata": {"baja": 0.01, "ladoM": 0.02, "rollDeg": 0.5, "nota": "por paso de 'pasos' y 'pasosSuaves', escalado por velocidad/1.35 (max 1)"},
    "factorLectura": 0.15,
    "ventanasLectura": [[10.8, 15], [30.6, 34.8], [47.7, 52.1], [65.2, 69.2]],
    "factorPantalla": 0.4,
    "ventanasPantalla": [[0, 5.8], [16.7, 21], [25.4, 30], [43.3, 46]],
    "rampa": 0.3,
    "sobresalto": {"t": 35.02, "pitchDeg": -0.5, "yM": -0.004, "sube": 0.06},
    "congelar": "en respiracionAguantada la mano se queda con su valor de 35.2; al soltar (36.6) vuelve en 0.3 s con smoothstep",
    "sinMano": [70, 89.5],
    "topePx810": 8
  },
  "apoyo": {"desde": 70, "rollDeg": 1.5, "nota": "rotation.z de 0 (69.6) a +1.5 (70.0) con smoothstep, orden 'YXZ': el horizonte baja hacia la derecha del cuadro"},
  "mecidas": [
    {"t": 70, "pitchDeg": 0.4, "rollDeg": 0.2, "yM": 0, "hz": 6, "tau": 0.08},
    {"t": 70.2, "pitchDeg": 0.9, "rollDeg": 0.45, "yM": 0.004, "hz": 3.2, "tau": 0.18},
    {"t": 76, "pitchDeg": 0.7, "rollDeg": 0.35, "yM": 0.003, "hz": 3.2, "tau": 0.18}
  ],
  "pantallaEnCuadro": {"entera": [[0, 6.13], [16.07, 23.2], [24.8, 30.2], [43.17, 46.3], [69.83, 89.5]], "nota": "revisado cada cuadro con la columna (2.0, -7.25): nunca tapada mientras esta en cuadro"},
  "encuadreP11": {"pos": [2, 1.37, -9], "yaw": 90, "pitch": 0, "fov": 36.4, "Y": [0.693, 2.047], "Z": [-9.9, -8.1], "franjaDesdeAbajo": [0.19, 0.24], "huecoHasta": 0.264},
  "crujido": {"t": 35, "pos": [15.775, 0.45, 10.9], "nota": "zona B; la camara lo mira de frente en 42.0-42.5 (P9)"}
}
```
