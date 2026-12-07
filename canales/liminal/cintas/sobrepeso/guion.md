# Sobrepeso (prueba)

Elevador de un edificio de oficinas, 1:12 a. m. Grabado con videocámara de los 90. **Pantalla completa 9:16**
(1080×1920, 30 fps), **~88 s** (el largo final lo fija `palabras.json`). Narrador en segunda persona (Mem con Qwen),
karaoke arriba. Modo prueba.

**La idea**: bajas solo del piso 12 y la pantalla de la cabina marca 141 kg; tú pesas 70. La regla te prohíbe mirar el
espejo que tienes a la espalda. El peso sube en cada piso. Se detiene en un piso sin número, las puertas se abren, el
peso baja hasta 70 y se oyen pasos que salen. Las puertas se cierran y en el acero ya no se refleja nadie.

## Lo que hay que construir

- **Cabina** de ~1.6 × 1.4 m, 2.3 m de alto: paredes de acero inoxidable cepillado, pasamanos, piso de vinil gris,
  plafón con una lámpara fluorescente plana (luz fría, un poco verdosa). **Espejo** en la pared del fondo: queda a la
  espalda de la cámara y **nunca se ve**.
- **Puertas** de acero cepillado al frente: reflejan borroso (reflejo difuso, sin detalle). En el reflejo se ve una
  mancha clara (tú, con la luz de la cámara) y, desde 49.0, **una mancha oscura más alta a tu lado**, borrosa, quieta,
  nunca nítida ni con cara.
- **Panel** a la derecha de las puertas: botones redondos PB y 1–12, el de PB se ilumina al apretarlo. Arriba, una
  **pantalla LCD ámbar** (único color saturado de la cinta): `PISO 12 ▼` y abajo `PESO 141 kg`. Desde 60.0, la palabra
  `SOBREPESO` en rojo parpadea.
- **Hoja de reglas** pegada con cinta junto al panel (papel amarillento, ver abajo).
- **Pasillo del piso 12** (inicio): oficinas oscuras, alfombra, plafones apagados salvo uno.
- **Piso sin número** (62.0–80.0): al abrir las puertas, pasillo de alfombra, plafones apagados; en la pared de enfrente,
  donde va el número del piso, una placa vacía. Muy al fondo, una sola lámpara encendida que se apaga a 77.0. Nadie
  visible.
- **Movimiento**: al bajar, vibración leve de la cámara; a 60.0 un frenón (sacudida de 0.3 s) y parpadeo de la lámpara.

## Hoja de reglas (texto tal cual, pegada junto al panel)

```
AVISO A LOS USUARIOS DEL ELEVADOR
Formato MT-07 · Rev. 4

1. Capacidad máxima: 8 personas o 600 kg.
2. Si la pantalla indica más peso del que
   usted lleva, no mire el espejo.
3. No baje antes de llegar a su piso.
4. Si las puertas abren en un piso sin
   número, espere a que se cierren.

Le agradecemos su paciencia.
— La Administración
```

## Línea de tiempo (segundos del video)

| Tramo | Qué se ve (videocámara) | Narrador (N#: inicio, texto) | Sonido |
|---|---|---|---|
| 0.0–3.0 | **Adelanto**: la pantalla del panel de cerca, `PISO – –`, `PESO 212 kg`, `SOBREPESO` rojo parpadeando; la lámpara titila | N0 0.3 "No mires el espejo." | Zumbido, alarma de sobrepeso (pitido intermitente), una respiración lenta (2.2) |
| 3.0–4.0 | **Rebobinado** (REW, ◀◀) | | Clac y motor de rebobinado |
| 4.0–12.0 | Piso 12: pasillo de oficinas oscuro; llegas al elevador, las puertas se abren (8.5), entras | N1 4.4 "Es la una y doce de la mañana." · N2 7.2 "Sales tarde de la oficina." · N3 9.6 "Eres el último del edificio." | Pasos en alfombra, timbre de llegada (8.2), puertas (8.5) |
| 12.0–22.0 | Dentro, el panel: aprietas PB (12.6), las puertas se cierran; zoom a la pantalla: `PISO 12 ▼` `PESO 141 kg` | N4 12.4 "Aprietas planta baja." · N5 14.6 "La pantalla marca el peso." · N6 16.9 "Ciento cuarenta y un kilos." · N7 19.8 "Tú pesas setenta." | Clic del botón (12.6), puertas que cierran (13.2), arranque y zumbido de cables |
| 22.0–34.0 | La hoja de reglas, de frente, legible | N8 22.4 "Junto a los botones hay una hoja." · N9 25.2 "Dos. Si la pantalla indica más peso del que usted lleva," · N10 29.6 "no mire el espejo." · N11 31.6 "Tres. No baje antes de llegar a su piso." | Cables, roce de la cabina |
| 34.0–48.0 | La pantalla, de nuevo: los pisos bajan (9, 8, 7, 6) y el peso sube a saltos: 141 → 158 (36.0) → 176 (40.0) → 190 (44.0) | N12 35.0 "Bajas. Nueve. Ocho." · N13 38.6 "El peso sube en cada piso." · N14 41.8 "Ciento noventa." · N15 44.8 "El espejo está a tu espalda." | Tic al pasar cada piso; el zumbido sube poco a poco |
| 48.0–60.0 | La cámara mira las puertas: reflejo borroso. A 49.0 aparece la mancha oscura más alta a tu lado; a 55.0 el acero se empaña un poco a la altura de tu hombro | N16 48.6 "En el acero de las puertas te ves borroso." · N17 52.2 "Y a tu lado, otra mancha." · N18 55.0 "Más alta que tú." · (calla 57.0–60.0) | Una respiración lenta, cerca, detrás (56.0) |
| 60.0–62.0 | **Frenón**: sacudida, la lámpara parpadea; la pantalla: `PISO – –`, `PESO 212 kg`, `SOBREPESO` (el encuadre del adelanto) | N19 60.6 "Se detiene." | Golpe metálico (60.0), alarma de sobrepeso |
| 62.0–74.0 | Las puertas se abren (62.4) a un pasillo a oscuras; la placa del número está vacía; al fondo, una lámpara | N20 63.2 "Las puertas se abren." · N21 65.6 "Afuera no hay número de piso." · N22 68.6 "Regla cuatro. Esperas a que se cierren." · (calla 71.6–74.0) | Puertas (62.4), silencio, la alarma se corta (63.0) |
| 74.0–80.0 | Zoom a la pantalla: el peso baja 212 → 141 (74.6) → 70 (76.6). A 77.0 la lámpara del fondo del pasillo se apaga | N23 74.4 "El peso baja." · N24 77.4 "Setenta." | Pasos pesados sobre la alfombra que salen y se alejan (74.2–77.0) |
| 80.0–86.6 | Las puertas se cierran (80.2); la cabina sigue bajando. La cámara mira las puertas: en el acero **no hay ningún reflejo**, ni la mancha clara | N25 81.0 "Sigues bajando." · N26 83.0 "En el acero de las puertas," · N27 85.0 "ya no hay nadie." | Puertas, cables |
| 86.6–88.0 | REC se apaga: ruido y negro | | Clac de la videocámara (86.6), cero desde 86.8 |

**OSD**: REC, pila, 01:12 → 01:13 (48.0) → 01:14 (80.0), fecha 14.03.98. En el adelanto, 01:13.
**Título de cámara** a 4.2–6.5: "SOBREPESO". **Al final** (87.0–88.0) en el OSD, letra chica: "PARTE 1".

## Narrador

Texto de la tabla, voz Mem con Qwen. Nunca encima del rebobinado ni de los silencios (57.0–60.0, 71.6–74.0).
