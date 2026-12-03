# Plano del lugar: Turno siguiente (piloto 90 s), solo cambios

Lo escribe `arte` (Fermín Ochoa), 2026-11-28. **La base sigue siendo `plano-del-lugar.md`** (mismo cuarto, mismo
sistema de coordenadas, misma paleta, mismas hojas, mismo deterioro). Aquí va solo lo que cambia para `guion-90.md`.
Lo que no aparece aquí se queda como en la base. Posiciones de cámara de partida: las de `hoja-de-camara.md` (Lalo),
que ya mandaban sobre las del plano base.

## 1. Ventanillas: hueco para papeles (todas)

Para que la franja negra de la persiana se pueda ver sin volver transparente el vidrio, el pie de **todas** las
ventanillas cambia (siguen siendo idénticas entre sí):

| Pieza | Base (55 s) | Piloto 90 s |
|---|---|---|
| Vidrio esmerilado | Y 0.95–1.95, con ranura de 0.30 × 0.04 | **Y 1.06–1.95**, opaco y sin reflejo, como antes. Sin ranura. |
| Perfil al pie del vidrio | — | Y 1.05–1.06, todo el ancho, material del marco `#34503e` |
| **Hueco para papeles** | — | **Y 0.95–1.05 (10 cm) × 1.40**, abierto, en todo el ancho de la ventanilla. Con la persiana bajada, en el hueco se ven las lamas. |
| Alféizar del hueco | — | De X 0 a X −0.06 (por delante del vidrio): marco `#34503e`. De X −0.06 hacia atrás: es "el cuarto de atrás" (abajo). |
| Franjas de la textura del vidrio | paso 0.025 | **paso 0.021** (el de las lamas 3D); el mismo 30 % de contraste |

La Hoja 3 no se mueve: centro (−0.057, 1.42, −9.00), de Y 1.28 a 1.56, sobre el vidrio.

## 2. La persiana (pieza 3D)

Persiana horizontal de lamas de aluminio, **detrás del vidrio**, dentro del grueso del muro. Todas las ventanillas la
llevan (un `InstancedMesh`: 13 × 47 = 611 lamas). **Solo se mueve la de la ventanilla 3.**

| Pieza | Medidas | Posición (ventanilla n, centro z<sub>n</sub>) | Material |
|---|---|---|---|
| Cabezal | 1.36 (Z) × 0.04 × 0.04 | Y 1.955–1.995, X −0.105: queda tapado por el muro sobre el hueco, no se ve | `#aeb3a8` |
| **Lamas** | 1.36 (Z) × 0.025 (fondo) × 0.001, planas | 47 lamas, i = 0 (abajo) … 46. Centro en **Y = 0.985 + 0.021·i**, X −0.105. Inclinadas **70°** respecto a la horizontal, el canto que da al cuarto (+X) hacia abajo: casi cerradas, no dejan ver nada | `#c6cbbf`, rugosidad 0.6, metalicidad 0.1. Dentro del hueco se ven sombreadas: multiplicarlas por **0.65** (`#81847c` efectivo), porque las lámparas no hacen sombra y una lama metida en el muro no puede verse tan clara como el muro |
| Riel inferior | 1.36 × 0.022 × 0.03 | Bajado: Y 0.950–0.972, apoyado en el alféizar, X −0.105 | `#aeb3a8` (× 0.65 en el hueco) |
| Cordones de escalera | 2, de 3 mm, a z<sub>n</sub> ± 0.45 | Del cabezal al riel, por los dos cantos de las lamas | `#bdb9a8`; opcionales (a 720 × 540 casi no se ven) |

**Cómo sube (solo ventanilla 3, z = −9.00):**

- **53.0–54.8**: el riel sube **7 cm** (Y de abajo 0.950 → 1.020), con `s = smootherstep((t − 53.0) / 1.8)`,
  `h = 0.07 · s`. Sin rebote, sin oscilación, sin golpe al parar. El riel se queda horizontal.
- Las lamas de abajo se van recogiendo encima del riel, como en una persiana real:
  `Y_i' = max(Y_i, 0.972 + h + 0.0015 + 0.003·i)`. Una lama recogida pasa de 70° a 0° (plana) mientras sube sus
  primeros 6 mm. Con 7 cm se recogen 4 lamas (i = 0…3), a **53.54, 53.83, 54.08 y 54.42**; la pila queda de Y 1.042 a
  ≈ 1.054, ya detrás del perfil del vidrio. Las lamas de arriba (i ≥ 4) **no se mueven**, así que el vidrio esmerilado
  se ve igual que antes: no hay nada que animar en su textura.
- Resultado en el hueco: de abajo arriba, **franja negra de 7 cm × 1.36** (Y 0.95–1.02), el riel, y la pila de lamas
  que se mete detrás del perfil.
- **54.8–57.0**: quieta arriba. **57.6 en adelante**: bajada otra vez, exactamente el estado de 53.0 (riel en 0.950,
  47 lamas a 70°). Nada más cambia.

**Detrás: solo oscuridad.** Detrás de cada ventanilla hay "un cuarto de atrás" que nunca se modela:

- Una caja abierta hacia el hueco, de X −0.06 a −0.15 (alféizar de atrás) y un fondo plano en X −0.15 que cubre
  Z z<sub>n</sub> ± 0.75, Y 0.90–2.00. `MeshBasicMaterial` **`#050605`**, sin niebla, sin luz, sin textura, fuera del
  resplandor. **Nada adentro**: ni forma, ni brillo, ni reflejo, ni silueta. El autofoco no tiene en qué engancharse.
- Así la franja se lee negra contra el vidrio claro aunque las lámparas no hagan sombra.

## 3. Ruta de la cámara en el piloto

Mismos puntos de Lalo (P1–P8 de `hoja-de-camara.md`) con los tiempos de `guion-90.md`, más **tres puntos nuevos**
(P9, P10, P11). Lalo fija lo fino en `hoja-de-camara-90.md`; lo de aquí es planta y líneas de visión.

| Punto | Posición (x, y, z) | Yaw / pitch | Tiempo | Qué ve |
|---|---|---|---|---|
| P1 | (1.60, 1.45, −2.70) | −14.6° / +2.9° | 0.0–5.8 | Pantalla a 12.7 m; AF engancha `A-047` en 3.2. |
| P1 → P2 | | paneo a +90° | 5.8–10.8 | Paneo 5.8–8.0, pasos 8.0–9.8. |
| P2 | (0.533, 1.50, −2.40) | +90° / 0° | 10.8–15.2 | Hoja 1 (lectura 11.0–15.0). |
| P3 | (1.30, 1.45, −2.60) | −15.8° / +2.9° | 16.4–21.0 | Paneo de regreso 15.2–16.4; `A-048` en 17.0. |
| P3 → P4 | camino de Lalo (abierto hasta X 1.67) | | 21.0–25.4 | 4.65 m en 4.4 s. Mismo camino que en la de 55 s: la columna no tapa la pantalla en ningún punto (`A-051` en 22.4). |
| P4 | (1.20, 1.45, −7.25) | −24.9° / +4.3° | 25.4–30.0 | `A-049` en 26.6. |
| P4r | (1.20, 1.50, −7.25) | −90° / 0° | 30.6–41.0 | Hoja 2 (30.6–34.8); crujido 35.0 en (15.775, 0.45, 10.9); congelado 35.2–36.6. |
| **P9** (nuevo) | (1.20, 1.50, −7.25) | **−141° / +1°** | gira 41.0–42.0, quieta 42.0–42.5 | **La zona B, justo donde crujió** (el punto queda al centro, a 23.3 m). Respaldos de las filas 2, 3, 4… que se pierden en lo oscuro. Giro de 51° a la derecha. La columna (2.0, −7.25) queda fuera (su orilla, en yaw −108°, está 9–12° fuera del cuadro). Ni la entrada ni el hueco de servicio entran. |
| **P10** (nuevo) | (1.20, 1.47, −7.25) | **−24.9° / +4.3°** | gira 42.5–43.5, zoom 43.5–45.0, quieta hasta 45.8 | El 050 con la pantalla en cuadro: con suavizado, a 43.3 la cámara va en ≈ −37° y la pantalla ya está 12° a la derecha del centro, dentro del cuadro. Es la línea de visión de P4 (libre). En el giro (116° a la izquierda) **la columna pasa por el cuadro a 0.6 m** hacia 43.0, unos 0.25 s, desenfocada: se acepta como barrido; si estorba, medio paso hacia las ventanillas, a (0.95, 1.47, −7.10). |
| P10 → P5 | | paneo 6 → 5 → 4 → 3 | 45.8–48.0 | 1.78 m por el andador. |
| P5 | (0.893, 1.42, −9.00) | +90° / 0°, fov 20.8° | 48.0–51.8 | Hoja 3 (lectura 48.0–51.8). El hueco para papeles queda abajo, fuera de cuadro (el cuadro llega a Y 1.25). |
| **P11** (nuevo) | **(1.75, 1.38, −9.00)** | **+90° / 0°, fov 36.4°** (gran angular) | paso atrás 51.8–52.6; quieta **52.6–63.2** (antes y después del desgarro) | **La ventanilla entera**: de Z −9.79 a −8.21 y de Y 0.79 a 1.98 (marco completo, repisa, hueco para papeles, vidrio; la placa del "3" queda arriba, fuera). Hoja 3 chica (14 % del ancho). La franja negra queda en **14–20 % desde abajo del 4:3**, de lado a lado, ≈ 48 px de alto a 810 (32 px en el render de 540). La repisa no tapa el hueco. Paso de 0.86 m: un paso largo hacia atrás o paso y medio con el cuerpo; en esa zona no hay sillas (la fila 1 empieza en Z −8.04). |
| P11 → P7 | | gira a la izquierda +90° → ≈ 190°, luego baja | 63.2–65.2 | **1.57 m** (menos que los ~2.6 m que calculó el guion, porque P11 está más afuera). Al girar se ven las ventanillas 2 y 1, y la fila 1 de frente. |
| P7 | (3.025, 0.808, −8.091) | 180° / −8.5° | 65.2–69.2 | Hoja 4. |
| P8 | (3.025, 0.56, −7.72) | 350° / +8.5° | 70.0–89.5 | Final igual que en la de 55 s. El riel mece el cuadro a 70.2 y 76.0. |

## 4. Luz (cambios a la tabla de lámparas)

- **Lámparas fijas de la ventanilla 3** (nunca apagadas ni parpadeando): (1.2, −8.4), **(1.2, −10.8), (3.6, −8.4) y
  (3.6, −10.8)**. Las tres últimas son nuevas: el vidrio tiene que verse claro y parejo para que la franja negra
  contraste.
- **Sin ningún parpadeo** en: 41.0–42.5 (mirada a la zona B), **52.6–63.2** (el encuadre de P11: lo único que se mueve
  es la persiana, y después del desgarro solo pueden cambiar la persiana y el OSD), **79.0–81.0** (apagón) y **desde
  85.0** (congelado). Se quitan los tiempos de la base (49.2–51.0 y 54.4).
- **Apagón** (D2 en tiempos nuevos): lámparas a 0 en 79.0 (cuadro 2370), vuelven en 81.0 (cuadro 2430).
- La zona B y su anillo al 35 % quedan como en la base: todo apagado adentro, nada que se mueva ni parpadee (D3).

## 5. Señal de color (solo tiempos)

Misma pantalla, mismo rojo `#ff2a14`, mismo emisivo alto (≈ 8), mismo resplandor solo de bloom. Cambian los números:

`0.0 A-047 · 17.0 A-048 · 22.4 A-051 · 26.6 A-049 · (sigue en A-049 con el llamado del 050 y a través del desgarro) ·
72.0 A-052 · 80.0 A-053 · 85.0 se congela con el cuadro`. Cada cambio, con sus 2 cuadros de segmentos apagados antes.

En cuadro: 0.0–5.8, 16.4–30.0, 43.3–45.8 y 70.0–89.5.

## 6. Paleta: piezas nuevas

| Superficie | Hex |
|---|---|
| Lamas de la persiana (aluminio pintado) | `#c6cbbf` (× 0.65 dentro del hueco) |
| Cabezal y riel inferior | `#aeb3a8` |
| Cordones de escalera | `#bdb9a8` |
| Perfil al pie del vidrio y alféizar de adelante | `#34503e` (el del marco) |
| Cuarto de atrás (todo lo que hay detrás de la persiana) | `#050605`, sin luz ni niebla |

Ningún material nuevo es rojo, naranja ni brillante.

## Para el equipo

- **`luz-y-render`** (Sofía):
  - Persiana: un `InstancedMesh` para las 611 lamas de las 13 ventanillas; solo se recalculan las 47 de la ventanilla 3
    con la fórmula de arriba. Cuarto de atrás en `MeshBasicMaterial #050605` sin niebla: es lo que garantiza que la
    franja se vea negra.
  - El vidrio sigue opaco y sin reflejos; solo cambia su alto (Y 1.06–1.95) y el paso de sus franjas (0.021).
  - Revisa en P11 los cuadros 52.6, 55.0 y 57.6: franja negra limpia, sin nada adentro, y 52.6 idéntico a 57.6.
  - **Emisivo de los dígitos alto (≈ 8)**, como en la base: el apagón de 79.0–81.0 es donde más se nota.
- **`camara`** (Lalo): P9, P10 y P11 son nuevos; P11 tiene que ser idéntico antes y después del desgarro. El tramo
  P11 → P7 es de 1.57 m; si se lee como carrera, el giro puede empezar en 62.8 (lo permite el guion).
- **`cinta`** (Beto): en P11 (52.6–63.2) la franja negra cruza el 4:3 de lado a lado entre el 14 y el 20 % desde
  abajo. Nada del OSD dentro de esa banda.
- **`sonido`** (Nadia): lamas de aluminio de 25 mm, 47 por persiana, riel de 22 mm. Sube 7 cm en 53.0–54.8; cada lama
  que se recoge hace un tic chico en 53.54, 53.83, 54.08 y 54.42. Para sin golpe.
- **`guion`** (Itzel): el texto de las cuatro hojas es el mismo de la de 55 s (comparado letra por letra) y a 34 pt cabe
  como antes; no hay que recortar nada. Único matiz: la franja negra aparece en el **hueco para papeles, al pie del
  vidrio** (debajo del esmerilado), no a través del vidrio: detrás de un esmerilado nunca se vería negra. No hay que
  cambiar el guion.
- **`direccion`** (Ruth): decisión que puedes regresar: hueco para papeles de 10 cm en **todas** las ventanillas
  (reemplaza la ranura de la base) para que la de la 3 no se distinga antes de tiempo.
