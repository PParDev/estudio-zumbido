# Hoja de sonido: Turno siguiente (narrado, 93.0 s)

La escribe `sonido` (Nadia Ruiz), 2026-11-29. Sobre `guion-narrado.md`. Se lee con `hoja-de-sonido-90.md`: todo lo
que no aparece aquí es la capa del piloto tal cual, recorrida +3.5 s.

- **Construida**: `npm run sonido:turno-siguiente-narrado` → `public/audio/liminal/turno-siguiente-narrado/mezcla.wav`
  (93.000 s exactos = 4 464 000 muestras, 48 kHz estéreo, PCM 16). **−14.02 LUFS integrado, −1.30 dBTP** (ffmpeg
  loudnorm), LRA 4.3 LU. Limitador: 3.2 dB como máximo, más de 3 dB solo el 0.04 % del tiempo.
- **No se tocaron** la de 55 s ni el piloto: sus scripts, `voz-windows.ps1`, sus `mezcla.wav` y la curva de luz
  siguen igual byte por byte (md5 antes y después). El script nuevo **lee el del piloto como biblioteca** y vuelve a
  armar su bus de la cinta. Comprobado contra las capas del piloto (0–79.0 s): residuo −146.7 dB, o sea la misma
  señal.
- **Decisiones del productor aplicadas**: solo se leen las reglas que caben (las de Itzel), y el narrador nunca va más
  rápido que Rate 2. Costo de voz: 0 (Sabina local; nada de ElevenLabs).

**Origen**: `SINT` = sintetizado en Node · `VOZ-PA` = Sabina Rate 3 por la bocina · `VOZ-N` = Sabina Rate 0–2, seca
(narrador, solo para el corte de prueba: la versión publicada lleva voz humana) · `PILOTO` = capa del piloto +3.5 s.

## Tabla por tiempo (tiempo del video)

| Tiempo | Capa | Qué suena | Origen |
|---|---|---|---|
| 0.0–0.5 | Cinta | Cinta del piloto 78.5–79.0: zumbido y cola de los pasos. **Entrada de 0.15 s** (el bucle no truena). | PILOTO |
| 0.15–1.94 | Narrador | **N1**, sobre la cinta y desde 0.5 sobre cero digital. | VOZ-N |
| **0.5–2.5** | Silencio | **Cinta en cero digital (2.0 s)**. Sin nada de nada (cero total) en 2.003–2.500 (0.497 s). | — |
| 2.50 | REW | Clac del botón (plástico, con rebote del seguro a 9 ms). −9 dB pico. | SINT |
| 2.53–3.38 | REW | Motor de arrastre acelerado (140 → 700 Hz, escobillas, conmutador), fricción de carretes y chirrido de cinta en las guías (2.9–4.2 kHz, se pega y se suelta). Se frena en 50 ms. Micrófono interno: mono, 150 Hz–7 kHz. | SINT |
| 3.38 | REW | Clac mecánico final (más grave y fuerte). −6 dB pico. | SINT |
| **3.44–3.50** | Silencio | Cero digital (0.06 s). | — |
| 3.5–88.5 | Cinta | **Toda la capa del piloto 0.0–85.0** (zumbido, megafonía, operador, foley, cámara, desgarro), **sin el expediente**. | PILOTO |
| 3.9–92.1 | Narrador | N2–N25 (tabla de abajo). Bus aparte: no le tocan desgarro, desafinado, freno ni ceros de la cinta. | VOZ-N |
| **82.5–84.5** | Silencio | **`[SILENCIO]` 2.0 s, cero digital** (apagón). | — |
| 84.5 | Megafonía | Campanita desafinada (la del piloto). | PILOTO |
| 85.10–86.58 | Megafonía | **PA-6** "Turno A, cero cincuenta y tres." Rate 3, bocina, −1 st (como PA-5). Tope 87.9. | VOZ-PA |
| 88.0–88.5 | Cinta | Freno de la pila (el del piloto). | PILOTO |
| **88.5–93.0** | Silencio | **Cinta en cero** (4.5 s). Solo N25 (89.10–92.13). Cero total en 88.5–89.088 (0.588 s) y 92.187–93.0 (0.813 s). | — |

Pausas sin narrador pero con zumbido (no son cero): 19.4–23.9, 24.7–33.9, 38.4–41.4 (crujido, aguantada,
exhalación), 45.1–49.3, 58.3–61.5 (persiana detenida y desgarro), 74.2–79.9, 81.3–89.1.

## Narrador

Seco y cerca: la cadena del expediente del piloto (paso alto 80 Hz, +2 dB en 150 Hz, compresión 2:1 suave), mono al
centro, sin sala, sin bocina, sin paso de cinta. **+2 dB sobre la megafonía** procesada, normalizado ya procesado.
Compuerta: cero fuera del habla (12 ms antes, 60 ms después, fundidos de 6 ms). El "Inicio" del guion es el primer
sample sobre −40 dBFS.

**Rate**: el más lento que cabe. Las frases propias del narrador salen todas en **Rate 0**. Las reglas de una misma hoja
comparten Rate (no cambia la velocidad a media regla): Hoja 1 (N6–N8) Rate 2, Hoja 2 (N10–N12) Rate 1, Hoja 3
(N15–N17) Rate 2, Hoja 4 (N21–N22) Rate 2. Las tomas de Rate 0, 1 y 2 de todas las frases están en `voz-cruda/`.

| # | Rate | Habla (video) | Tope | Sobra | Nota |
|---|---|---|---|---|---|
| N1 | 0 | 0.15–1.94 | 2.45 | 0.51 | |
| N2 | 0 | 3.90–5.16 | 5.8 | 0.64 | |
| N3 | 0 | 5.90–8.40 | 8.7 | 0.31 | |
| N4 | 0 | 8.80–11.29 | 11.5 | 0.22 | |
| N5 | 0 | 11.60–12.84 | 13.4 | 0.56 | |
| **N6** | 2 | 13.50–14.86 | 14.9 | 0.04 | **No cabía** ni en Rate 2 (1.71 s en un hueco de 1.40). Pausa de "Dos." recortada 0.70 → 0.35 s. |
| N7 | 2 | 14.95–17.30 | 17.6 | 0.30 | |
| N8 | 2 | 17.65–18.45 | 19.4 | 0.95 | |
| N9 | 0 | 23.90–24.65 | 25.1 | 0.45 | |
| N10 | 1 | 33.90–37.14 | 37.3 | 0.16 | |
| N11 | 1 | 37.35–38.08 | 38.4 | 0.32 | Termina 0.42 s antes del crujido. |
| N12 | 1 | 41.40–44.05 | 44.2 | 0.15 | |
| N13 | 0 | 44.30–45.10 | 45.6 | 0.50 | |
| N14 | 0 | 49.30–50.45 | 51.1 | 0.65 | |
| N15 | 2 | 51.20–53.36 | 53.5 | 0.14 | |
| N16 | 2 | 53.55–55.59 | 55.6 | **0.014** | Cabe tal cual, sin aire. |
| **N17** | 2 | 55.70–58.26 | 58.3 | 0.04 | **No cabía** ni en Rate 2 (2.65 s en 2.60). Pausa de "Tres." recortada 0.74 → 0.65 s. |
| N18 | 0 | 61.50–62.64 | 63.2 | 0.56 | |
| N19 | 0 | 63.30–64.80 | 65.4 | 0.60 | |
| N20 | 0 | 65.50–67.29 | 67.9 | 0.61 | |
| N21 | 2 | 68.00–70.27 | 70.45 | 0.18 | |
| N22 | 2 | 70.50–71.84 | 73.0 | 1.16 | |
| N23 | 0 | 73.10–74.17 | 74.7 | 0.53 | |
| N24 | 0 | 79.90–81.27 | 82.1 | 0.83 | |
| N25 | 0 | 89.10–92.13 | 92.5 | 0.37 | |

Recortar una pausa no acelera la voz: las palabras salen a Rate 2 y solo es más corto el silencio después del
número. El script revisa que ninguna compuerta del narrador pise una voz `[PA]` (+0.3 s), una campanita (0.6 s), el
crujido con la aguantada y la exhalación (38.5–41.3), el desgarro, el apagón con el `[SILENCIO]` o el rebobinado.
Si alguna lo pisa, el script se detiene. Ahora no pisa nada.

**Prueba N3 + PA-1** (`prueba-n3-pa1.wav`): energía bajo 300 Hz −6.3 dB (narrador) contra −11.6 dB (bocina), y sobre
3.5 kHz −19.6 contra −28.0 dB. Se distinguen en los números; falta oírlo.

## Tiempos por palabra (karaoke)

`public/audio/liminal/turno-siguiente-narrado/palabras.json`: 25 frases, 133 palabras, en segundos del video y en cuadros.
Cada palabra lleva el texto como va en el karaoke (renglones de `guion-narrado.md`), el renglón, inicio, fin y lo que
dice la voz. "2." se resalta con "Dos"; "A-052." se resalta entero con "A, cero cincuenta y dos". El inicio sale del
evento SpeakProgress de System.Speech. **Ojo**: con salida a 22 050 Hz ese evento da los tiempos ×1.378 (los cuenta
como si fuera de 16 kHz). Se corrige en `herramientas/voz-windows/voz-windows-palabras.ps1` (comprobado: con salida a 16 kHz
coincide, y cada inicio corregido cae en un arranque de voz). El fin de cada palabra se mide en el audio.

## Archivos

- `herramientas/voz-windows/voz-windows-palabras.ps1` (nuevo): Sabina en varios Rate por línea, con las palabras → `voz-cruda/rate-<r>/` y
  `voz-cruda/medidas.json`. Entrada: `voz-narrado.json` (la tabla del narrador de `guion-narrado.md` más PA-6).
- `scripts/liminal/sonido-turno-siguiente-narrado.cjs` (nuevo) → `mezcla.wav`, `palabras.json`, `mezcla-medidas.json`,
  `capas/` (cinta, rew, narrador; float 32 con la ganancia del master), `pa-bocina/pa-6.wav`, `prueba-n3-pa1.wav`.

## Para el equipo

- **`guion`** (Itzel): **N6 y N17 no caben ni en Rate 2**. N6 se pasaba 0.31 s y N17 0.05 s. Las dejé completas
  recortando la pausa después del número: N6 queda en 0.35 s y N17 en 0.65 s. A N6 se le nota (el "Dos." se pega más a
  "Espere sentado"). Si no te gusta, tienes que cortar texto. N16 cabe con 14 ms de sobra. Con voz humana más lenta,
  estas tres son las primeras que se pasan.
- **`cinta`** (Beto): `palabras.json` ya viene en tiempo del video. `mezcla.wav` dura 93.000 s exactos. El rebobinado
  sonoro va de 2.50 a 3.44, con el clac final en 3.38. El cuadro 105 (3.5 s) arranca con la cinta del piloto.
- **`direccion`** (Ruth): oír (1) la prueba N3 + PA-1, (2) N6 con la pausa recortada, (3) el rebobinado, (4) el bucle
  93.0 → 0.0 (cero, luego el zumbido entra en 0.15 s), (5) el limitador sobre los picos de Sabina seca (3.2 dB máximo).
- **`produccion`** (Toño): costo 0. **D7 (transcripción) sigue pendiente**: en esta máquina no hay reconocedor de voz.
  Falta transcribir `pa-bocina/pa-6.wav` y la mezcla. Cuando llegue la voz humana del narrador, hay que medir otra vez
  (Rate y palabras) y volver a correr el script.
