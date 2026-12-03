# Hoja de sonido: Turno siguiente (piloto 90 s)

La escribe `sonido` (Nadia Ruiz). Solo suena lo que la cámara habría grabado, más la voz del expediente, que va
**fuera de la cinta**.

- **2026-11-28, plan**: voces generadas con Sabina y medidas, prueba P5 hecha, plan de todas las capas.
- **2026-11-28, mezcla construida**: `npm run sonido:turno-siguiente-90` → `public/audio/liminal/turno-siguiente-90/mezcla.wav`
  (89.500 s exactos, 48 kHz estéreo, PCM 16 bit, **−14.02 LUFS integrado y −1.30 dBTP** medidos con ffmpeg loudnorm;
  cero digital comprobado por muestra en 79.0–81.0 y en los huecos de 85.0–89.5 fuera de E6). Decisiones del
  productor aplicadas: E1 y E3–E6 en Rate 0; E2 en Rate 1 con la pausa del punto recortada a 0.55 s. Tiempos de foley y
  cámara = "Datos para código" de `hoja-de-camara-90.md`; luz y respiración = `curva-luz.json` del piloto (Sofía,
  2685 valores, 37 parpadeos, apagón 79.0–81.0, señal `respiracion`). Persiana confirmada por Fermín (lamas de
  aluminio con cordón, detrás del vidrio). La tabla de abajo ya es la **final**.

Versión aparte (P0): la de 55 s es `hoja-de-sonido.md` y no se toca. Lo que no cambia se remite a ella ("igual que la
de 55 s"). Fuentes: tiempos = `guion-90.md`; decisiones = ficha, "Piloto 90 s" (P1–P7); estilo = biblia (voz del
expediente, 2026-11-28).

Tiempos en segundos desde el primer cuadro (30 fps, **89.5 s = 2685 cuadros = 4 296 000 muestras a 48 kHz**). Niveles
en dB **relativos a la voz de megafonía ya procesada** (0 dB = RMS activo con ponderación K), como en la de 55 s.

**Origen**: `SINT` = sintetizado en código (Node); `VOZ-PA` = Sabina (System.Speech, es-MX) en **Rate 3** por la bocina
de techo; `VOZ-EXP` = Sabina en Rate 0–1, seca (expediente), solo para este corte de prueba (P6: la versión publicada
lleva voz humana). **No hay grabaciones ni efectos de biblioteca. Sin música** (ni de espera ni de fondo) **y sin
drone**: lo único que cambia de tono es el lugar después del desgarro. Costo de voz: 0 (nada de ElevenLabs).

## Tabla por tiempo (final)

`EXP` = bus del expediente (fuera de la cinta: no lo tocan desgarro, desafinado, freno de la pila ni el cero de
85.0). Todo lo demás va en el bus de la cinta. "Habla" = primer a último sample sobre −40 dBFS del crudo.

| Tiempo | Capa | Qué suena | Origen |
|---|---|---|---|
| 0.0–79.0 | Zumbido | Cama de 120 Hz + armónicos, componente zumbante, balastro y chisporroteos (49 en total), −8 dB, movida por `curva-luz.json` del piloto (37 parpadeos lejanos, 10–43 m). Sin fundido de entrada (2 ms anticlic). Igual que la de 55 s (misma función). | SINT |
| 0.0–3.2 | Cámara | AF1: motor por tramos (0.0–1.0, 1.1–1.6, 1.7–2.4, 2.5–3.2; −32 dB) y tic en **1.0, 1.6, 2.4, 3.2** (−21 dB). | SINT |
| 0.0–35.02 | Operador | Respiración por la nariz, pegada al micrófono, en fase con la señal `respiracion` de la cámara (una exhalación termina en 20.9). | SINT |
| **0.20–2.02** | EXP | **E1** "Grabación para el turno siguiente." Rate 0, 1.82 s. Encima del AF y la respiración. | VOZ-EXP |
| 5.8–7.0 | Cámara | Servo del zoom (abre), −25 dB. | SINT |
| 5.8–8.0 | Foley | Roce de ropa del paneo de 143° a la entrada. −22 dB. | SINT |
| **5.90–10.25** | EXP | **E2** "Folio ce erre, cero cero uno. Turno A, cero cincuenta y dos." Rate 1, pausa del punto 0.79 → 0.55 s, 4.35 s (tope 10.3). | VOZ-EXP |
| 8.35, 9.1 | Foley | Dos pasos en vinil (talón + punta, rechinido leve) con roce. −13 dB. | SINT |
| 10.8–15.2 | — | Hoja 1: zumbido y respiración. Nada más. | — |
| 15.2–16.7 | Foley / cámara | Roce del regreso a las filas (15.2–16.4); pasos 15.65 y 16.15; AF2 con tics **15.85, 16.25, 16.7**. | SINT |
| 16.4 | Megafonía | Campanita normal, −3 dB, por la bocina. | SINT |
| **17.00–19.71** | Megafonía | **PA-1** "Turno A, cero cuarenta y ocho. Ventanilla tres." 2.71 s. Servo 17.2–18.0 debajo (−29 dB). | VOZ-PA |
| **19.71–21.0** | Pausa | Solo zumbido y la cola de sala del 048. La exhalación del módulo que cae aquí (19.3–20.9) no se oye. 1.29 s. | — |
| 21.28–24.91 | Foley | Siete pasos en vinil por el pasillo (21.28, 21.88, 22.49, 23.09, 23.70, 24.30, 24.91) y roce del paneo corto 23.4–24.6. | SINT |
| 21.8 | Megafonía | Campanita normal. | SINT |
| **22.40–25.12** | Megafonía | **PA-2** "Turno A, cero cincuenta y uno. Ventanilla tres." 2.72 s. | VOZ-PA |
| 25.5–26.3 | Cámara | Servo (cierra), −29 dB (encima de la campanita). | SINT |
| 26.0 | Megafonía | Campanita normal. | SINT |
| **26.60–29.34** | Megafonía | **PA-3** "Turno A, cero cuarenta y nueve. Ventanilla tres." 2.74 s. | VOZ-PA |
| 30.0–30.6 | Foley / cámara | Roce del giro a la columna; servo (abre) −25 dB. | SINT |
| **35.0** | Foley lejano | **Crujido** del riel de sillas en la zona B (el de la de 55 s: stick-slip, pasa-bajos 2 kHz, sala grande RT60 1.8 s, más sala que señal, apenas a la derecha), −16 dB. | SINT |
| 35.02–35.20 | Operador | Inhalación de sobresalto por la boca (corta la exhalación que venía, 30 ms). | SINT |
| **35.2–36.6** | Operador | **Respiración aguantada, 1.4 s**: nada de aire; quedan el zumbido y la cola del crujido. | — |
| 36.6–37.8 | Operador | **Exhalación larga**, por la boca, temblorosa. Luego el ciclo arranca desde una inhalación (38.03). | SINT |
| **38.40–39.88** | EXP | **E3** "No había otros usuarios." Rate 0, 1.48 s. | VOZ-EXP |
| 41.0–42.1 | Foley / cámara | Roce del giro despacio a la zona B; AF3 con tics **41.8, 42.1**. | SINT |
| 42.2 | Megafonía | Campanita normal (la cámara todavía mira la zona B). | SINT |
| 42.5–43.5 | Foley | Roce fuerte del **volteo de golpe** hacia el aviso (+3 dB sobre el roce normal). | SINT |
| **42.80–45.31** | Megafonía | **PA-4** "Turno A, cero cincuenta. Ventanilla tres." 2.51 s. | VOZ-PA |
| 43.5–45.0 | Cámara | Servo **−29 dB** (debajo de PA-4). AF4 con tics **43.9, 44.3, 44.6, 45.0**. | SINT |
| **45.31–45.8** | Pausa | Solo zumbido y la cola del 050, 0.49 s (la exhalación que entra se corta con 80 ms; la siguiente inhalación no se oye). | — |
| 45.8–48.0 | Foley / cámara | Pasos 46.05, 46.6, 47.15, 47.7; roce del paneo 6-5-4-3 (46.3–47.4); servos 45.8–46.4 y 47.3–48.0 (−25 dB). | SINT |
| 48.0–51.8 | — | Hoja 3: zumbido y respiración. | — |
| 51.8–52.6 | Foley / cámara | **Paso atrás** 52.15 (−3 dB, sin rechinido, opaco) y junta el pie 52.5 (suave, −5 dB); roce; servo (abre) −25 dB. | SINT |
| 51.8–57.0 | Operador | Respiración **muy baja** (−8 dB: la hoja de cámara baja la amplitud × 0.4), sin aguantar. | SINT |
| **53.0–54.8** | Foley | **Persiana** de la ventanilla 3 (ver "Persiana"): lamas de aluminio, cordón en la polea, cuatro lamas que se recogen (**53.54, 53.83, 54.08, 54.42**), detrás del vidrio; para sin golpe. −20 dB. | SINT |
| 54.8–57.0 | Pausa | Zumbido, respiración muy baja y AF5: motor 55.0–55.5, 55.6–56.1, 56.25–57.0 y tics **55.5, 56.1** (sin enganche). 2.2 s. | — |
| **57.0–57.6** | Cinta | **Desgarro**: se corta el lugar (cruces de 4 ms; el motor del AF se corta andando) y entra el ruido de cinta de la de 55 s, −6 dB. | SINT |
| 57.6–79.0 | Zumbido | Vuelve la cama **1 semitono abajo** (113.3 Hz), con campanitas y megafonía. El expediente **no** se desafina. | SINT |
| 57.6–69.2 | Operador | Respiración rápida por la boca, con temblor (fase nueva desde una inhalación, 57.79). | SINT |
| **58.80–62.00** | EXP | **E4** "Cuatro horas sin registro. Sin incidentes." Rate 0, 3.20 s. | VOZ-EXP |
| 62.85–65.2 | Foley | Roce del giro (62.85–64.4); **paso de giro 63.7** (suave, −5 dB); pasos 64.45 y 64.9; roce al agacharse; rodilla 65.1. | SINT |
| 65.2–69.2 | — | Hoja 4: zumbido y respiración rápida. | — |
| 69.2–70.0 | Foley / cámara | Manoseo de la cámara (−16 dB); AF6 con tics **69.9, 70.3**. | SINT |
| **70.0** | Foley | Golpe sordo de la cámara en el asiento, −9 dB. | SINT |
| **70.2** | Foley | Riel cerca: el operador se sienta al lado (−11 dB). | SINT |
| 70.0–76.0 | Operador | Respiración **lejos del micrófono** (pasa-bajos 1.4 kHz, con sala, −21 dB). | SINT |
| 71.4 | Megafonía | Campanita **1 semitono abajo**. | SINT |
| **72.00–74.78** | Megafonía | **PA-5** "Turno A, cero cincuenta y dos. Ventanilla tres." −1 st a duración fija, 2.78 s. | VOZ-PA |
| 74.78–76.0 | Pausa | Zumbido y respiración lejos, 1.22 s. | — |
| **76.0** | Foley | Riel cerca: se levanta (−12 dB). La respiración se corta aquí (50 ms). | SINT |
| 76.35–78.4 | Foley | Cinco pasos que se alejan a la izquierda (76.35, 76.87, 77.39, 77.90, 78.40), −14 → −32 dB, más opacos y con más sala. Colas fuera antes de **78.95** (coseno 78.70–78.95). | SINT |
| 78.92–79.00 | Zumbido | La cama se suelta en 80 ms (coseno) y llega a cero en 79.0, con la luz. | SINT |
| **79.0–81.0** | **Silencio** | **[SILENCIO] 2.0 s, cero digital** en todos los buses (96 000 muestras en cero, comprobado). | — |
| 81.0 | Zumbido + megafonía | Vuelven a la vez: la cama (−1 st) entra en 0.15 s y la campanita −1 st arranca en 81.0. | SINT |
| **81.60–83.65** | Megafonía | **E5** "Turno A, cero cincuenta y tres." Toma seca de E5 (Rate 0, 2.05 s) por la cadena completa de la bocina, **sin desafinar**. | VOZ-EXP por bocina |
| 84.5–85.0 | Cámara / bus | La pila se agota: motor de arrastre que se espacia, el bus de la cinta baja de tono (−30 centésimas), fundido de 8 ms a cero en 85.0. | SINT |
| 85.0–89.5 | Cinta | **Cinta en cero** (cuadro congelado). | — |
| **85.40–88.63** | EXP | **E6** "Primera cinta recuperada. Espere su turno." Rate 0, 3.23 s, seca, sola. Compuerta 85.388–88.687. | VOZ-EXP |
| 88.69–89.5 | — | Cero (0.81 s) hasta el último cuadro. | — |

## Voces

Generadas con `herramientas/voz-windows/voz-windows.ps1` desde `public/audio/liminal/turno-siguiente-90/voz-90.json` (textos del guion tal
cual, con `hueco` = "Voz, tope" del guion). Crudos en `public/audio/liminal/turno-siguiente-90/voz-cruda/` (22050 Hz, 16 bit,
mono) con `medidas.json`; las pruebas del expediente en otros Rate, en `voz-cruda/rate-m1`, `rate-0`, `rate-1` y
`rate-2`. "Habla" = primer a último sample sobre −40 dBFS (lo que de verdad ocupa la voz; SAPI agrega ~0.1 s antes y
~0.6–0.8 s después, que se recortan al colocar).

### Megafonía (Rate 3)

| Aviso | Hueco (tope) | Habla | Cabe | Termina |
|---|---|---|---|---|
| PA-1 (048) | 2.8 | 2.709 | sí (sobra 0.09) | 19.71 |
| PA-2 (051) | 2.8 | 2.720 | sí (0.08) | 25.12 |
| PA-3 (049) | 2.8 | 2.743 | sí (0.06) | 29.34 |
| PA-4 (050) | 2.4 previsto, 2.8 tope | 2.513 | sí, dentro del tope (0.11 más que lo previsto) | 45.31 |
| PA-5 (052) | 2.8 | 2.777 | sí (0.02); el −1 st no cambia la duración | 74.78 |

### Expediente: Rate −1, 0, 1 y 2 (habla en s; tope = "Voz, tope" del guion)

| # | Tope | R −1 | **R 0** | **R 1** | R 2 | Guion estimaba |
|---|---|---|---|---|---|---|
| E1 | 3.0 | 2.04 | **1.82** | 1.64 | 1.47 | R0 2.8 |
| E2 | 4.4 | 5.69 ✗ | 5.09 ✗ | **4.59 ✗** (−0.19) | 4.10 | R1 4.4 |
| E3 | 2.2 | 1.65 | **1.48** | 1.33 | 1.18 | R0 2.0 |
| E4 | 3.8 | 3.58 | **3.20** | 2.88 | 2.57 | R0 3.4 |
| E5 | 2.8 | 2.29 | **2.05** | 1.84 | 1.65 | R0 2.5 |
| E6 | 3.5 | 3.60 ✗ (−0.10) | **3.23** | 2.91 | 2.60 | R0 3.4 |

- Sabina en Rate 0 va **más rápido de lo que estimó el guion** (E1 1.82 s contra 2.8): todo cabe en Rate 0 con
  holgura **menos E2**, que no cabe ni en Rate 1 (4.59 s, tope 4.4; con el subtítulo, habla + 0.6 = 5.19 s contra los
  5.0 s que tiene). Cabe en Rate 2 (4.10 s), pero P5 pide lo más lento.
- **Rate 0 contra Rate 1**: medido en sílabas por segundo de voz sin pausas (articulación), Rate 1 va ~10 % más rápido
  que Rate 0 en la misma frase. **E2 en Rate 1 (6.5 síl/s) cae dentro del rango de las otras en Rate 0 (5.4–6.8)**: no
  se va a notar como "otra velocidad". La megafonía en Rate 3 va a 7.8–8.6.
- **Decidido (productor, 2026-11-28)**: E1, E3, E4, E5 y E6 en **Rate 0**; E2 en **Rate 1 recortando 0.24 s de la pausa del punto** ("...cero
  cero uno. | Turno A...", 0.79 → 0.55 s), como se hizo con PA-5 en la de 55 s. Queda en **4.32 s** (sobra 0.08) sin
  acelerar la voz (con el criterio de `medidas.json` sobre el crudo recortado: 4.35 s, termina 10.25). Costo: esa pausa queda un poco más corta que la del punto de la megafonía (0.61 s). Alternativas
  para `guion` / `direccion`, si prefieren no recortar: (a) E2 entra en 5.7 en vez de 5.9 (el título sigue arriba hasta
  5.8; nada lo prohíbe) y va en Rate 1 entera, termina 10.29; (b) E2 en Rate 2 (4.10 s; el contraste con la megafonía
  baja de 24 % a 15 % en articulación); (c) cortar texto.
- **Reserva de contraste** (si P5 se oye igual): Rate −1 cabe en E1, E3, E4 y E5; E6 se pasa 0.10 s (cabría
  recortando su pausa del punto 0.94 → 0.80). E2 no tiene reserva.
- Voz del expediente en total con la propuesta: **16.1 s de 89.5 (18 %)**, tope de la biblia 25 %.
- Los subtítulos del guion se quedan como están: todos cumplen máx(1.8 s, habla + 0.6 s) con las duraciones medidas
  (E2, solo con el recorte o con la alternativa (a)).

## Prueba P5 (E2 contra el 048)

`node scripts/liminal/prueba-p5-90.cjs` → `public/audio/liminal/turno-siguiente-90/prueba-p5.wav` (11.5 s, 48 kHz estéreo, −16 LUFS,
−3.4 dBTP): E2 seca (0.40–4.72) → 1.5 s de nada → campanita (6.22) → PA-1 por la bocina (6.82–9.52) → cola. Las dos
voces solas, en `prueba-p5-e2.wav` y `prueba-p5-pa1.wav`; medidas completas en `prueba-p5-medidas.json`. La bocina y la
campanita son las mismas funciones de la de 55 s (el script las lee de `sonido-turno-siguiente.cjs` sin tocarlo). Sin
zumbido ni nada del lugar: solo las dos voces. E2 en Rate 1 con el recorte (la versión que iría a la mezcla; es la
más rápida de las entradas, así que es el caso difícil).

| Medida (señal procesada) | E2 expediente | PA-1 bocina |
|---|---|---|
| Banda a −20 dB del tercio más fuerte | 126–6400 Hz | 200–3200 Hz |
| Nivel en 160 Hz / 6.3 kHz (rel. al tercio más fuerte) | −13 / −16 dB | −37 / −46 dB |
| Energía bajo 300 Hz | 36.5 % | 14.9 % |
| 95 % de la energía bajo | 1.0 kHz | 1.7 kHz (los picos de cono de 1.2 y 2.5 kHz) |
| Centroide | 520 Hz | 629 Hz |
| Cola tras la última palabra: −30 / −45 dB | 0.05 / 0.05 s | 0.40 / 0.75 s |
| Fondo de las pausas internas | −88 a −240 dB (cero) | −12 y −24 dB (la sala las llena) |
| Pausas internas | 0.27 + 0.55 + 0.29 s | 0.22 + 0.61 s |
| Sílabas/s con pausas · articulación | 4.9 · 6.5 | 5.9 · 8.6 (+31 %) |
| Nivel K | +2.0 dB | 0 dB |

**Por medidas, se distinguen** en tres ejes independientes: banda (la bocina pierde 24 dB en 160 Hz y 30 dB en 6.3 kHz
respecto al expediente), espacio (la bocina deja 0.75 s de sala y llena sus pausas; el expediente corta en seco y sus
pausas son cero) y ritmo (la megafonía articula ~30 % más rápido). Además la campanita marca cada aviso. Lo que no
cambia, a propósito: el tono y la voz (P5: nada de cambiar el tono). Falta el oído: lo escucha `direccion`, y si hay
duda, el usuario. Si suenan a la misma cosa: E2 a Rate 0 con la alternativa (a) del guion, y Rate −1 en las demás.

Nota de banda: "banda completa" está limitada por la fuente. Sabina sale a 22050 Hz: nada arriba de ~10 kHz (0 % de la
energía arriba de 8 kHz). Con la voz humana (P6) la diferencia de banda va a ser mayor.

## Cadenas

### Expediente (E1–E4, E6): seco, cerca, banda completa (P5)

1. Remuestreo 22050 → 48000 Hz (el mismo sinc de la de 55 s).
2. Paso alto 80 Hz (dos biquad).
3. Cuerpo de cerca: +2 dB en 150 Hz (Q 0.9).
4. Compresión suave: 2:1, umbral −18 dB del pico, ataque 8 ms, suelta 150 ms.
5. Mono al centro (L = R). **Sin** sala, sin bocina, sin saturación, sin paso de cinta (ni siseo, ni wow, ni −1 st), sin
   campanita.
6. Se normaliza la señal **ya procesada** a +2 dB sobre la megafonía (RMS activo K).
7. Va al bus `EXP`, que se suma **después** de las máscaras de la cinta (desgarro, freno de la pila, cero de 85.0) y antes
   del master. Código: `expediente()` en `scripts/liminal/prueba-p5-90.cjs`; la mezcla lo usará tal cual.

### Megafonía (PA-1 a PA-5) y campanita

Igual que la de 55 s ("Bocina de techo": 300–3500 Hz, resonancia de cono 1.2 y 2.5 kHz, 3:1, tanh, pasa-bajos 4.2 kHz,
sala RT60 1.4 s, húmedo −14 dB sin rebote, D7). Campanita original mi5 → do5. Desde 57.6 (PA-5 y las campanitas de 71.4
y 81.0), −1 semitono a duración fija. Colocación: el inicio del habla cae en el tiempo del guion.

### E5 por la bocina

La toma **seca** de E5 (Rate 0) entra a la cadena completa de la bocina, igual que un aviso, pero **sin** el −1 st (P5:
lo que se reconoce detrás del filtro es la cadencia). La campanita de 81.0 sí va −1 st. Contra el 052 de siete segundos
antes: misma bocina, mismo filtro, otra velocidad (articulación 5.8 contra 7.8 síl/s) y sin "Ventanilla tres". Va en el
bus de la cinta (suena en el cuarto), así que su cola tiene que acabar antes de 85.0: termina a −45 dB en 84.4.

## Zumbido y luz

Igual que la de 55 s (amplitud = L / L_normal de las lámparas a ≤ 10 m, parpadeos con chisporroteo según distancia,
suavizado 6 ms), con la curva de luz **del piloto**. Cambios:

- Apagón **79.0–81.0**: rampa de 80 ms que termina en 79.0, cero exacto, entrada de 0.15 s en 81.0 (D2 corrido).
- Desde 57.6, todo ×0.944 (−1 st). Durante 57.0–57.6 el lugar solo existe arrastrado dentro del ruido de cinta.
- Si hay parpadeos lejanos durante una entrada del expediente, se quedan: el expediente no los tapa ni los esquiva.
- La persiana no cambia la luz.

## Respiración y miedo

Mismo método que la de 55 s (fase de la señal `respiracion` de la cámara, nivel cerca = −17 + 9·miedo dB, por la boca
desde miedo 0.7, temblor desde 0.75). Curva de miedo = `curvaMiedo` de `hoja-de-camara-90.md`; fase = señal
`respiracion` de `curva-luz.json` (Sofía, el mismo módulo que mueve la cámara). Sin la señal, el script usa la
fórmula de la hoja de cámara con los mismos anclajes (20.9, 37.8, 57.6). Lo que decide sonido encima de la señal:

| Tiempo | Qué |
|---|---|
| 19.71–21.0, 45.31–45.8 | Pausas de solo zumbido: no se oye aire (como la de 12.1–12.9 en la de 55 s) |
| 35.02–35.20 | Inhalación de sobresalto por la boca |
| **35.2–36.6** | **Aguantada** (1.4 s): nada de aire |
| **36.6–37.8** | **Exhalación larga** por la boca, temblorosa |
| 51.8–57.0 | Muy baja (−8 dB: la imagen va × 0.4), sin aguantar |
| 57.0–57.6 | La corta el desgarro |
| 57.6–69.2 | Rápida, por la boca |
| 70.0–76.0 | Lejos del micrófono (cámara apoyada; se sienta al lado en 70.2) |
| 76.0 | Se corta (se levanta) |

Ninguna respiración se esconde para el expediente: la cinta sigue grabando debajo de la voz de fuera.

## Persiana (construida)

Ventanilla 3, 53.0–54.8, a ~1.5 m de la cámara (P11, de frente), **detrás del vidrio esmerilado** (confirmado por
Fermín: 47 lamas de aluminio de 25 mm, cordón, riel de 22 mm). Movimiento = el de `plano-del-lugar-90.md`: el riel sube
7 cm con smootherstep en 1.8 s, así que la velocidad es 0 al arrancar y al parar y máxima en 53.9.

- **Lamas**: tiquitos de aluminio (modos de 2.8, 4.1 y 5.6 kHz, ±3 % por lama, caída de 15–30 ms) con densidad que
  sigue la velocidad (5 a 25 por segundo) y roce de las lamas entre sí (ruido en banda 1.5–5 kHz, granulado).
- **Las cuatro lamas que se recogen** sobre el riel (53.54, 53.83, 54.08, 54.42, los tiempos de Fermín): un tic chico
  cada una, más claro que el roce.
- **Cordón**: fricción en la polea (ruido 400–1500 Hz con rugosidad de 18 y 41 Hz) y un chirrido muy bajo (~950–1130 Hz)
  que sigue la velocidad al cuadrado.
- **Vidrio y hueco**: el vidrio se come los agudos (pasa-bajos 3 kHz doble, −6 dB); por el hueco para papeles abierto
  (10 cm al pie del vidrio) llega algo más de brillo (pasa-bajos 6 kHz, −12 dB). Sala corta (RT60 0.35 s).
- **Sin golpe al parar**: la velocidad llega a cero y las lamas se apagan solas. Después, solo zumbido, respiración muy
  baja y el AF. Nada detrás. −20 dB (RMS activo).

## Silencios y pausas (duraciones exactas)

| Desde | Hasta | Duración | Tipo |
|---|---|---|---|
| **79.0** | **81.0** | **2.0 s** | **[SILENCIO]**, cero digital en todos los buses, colas incluidas: **96 000 de 96 000 muestras en cero** en `mezcla.wav`. Es el único. |
| 19.71 | 21.0 | 1.29 s | Pausa: solo zumbido (y la cola del 048), sin aire |
| 35.2 | 36.6 | 1.4 s | Respiración aguantada: queda el zumbido |
| 45.31 | 45.8 | 0.49 s | Pausa: solo zumbido (la cola del 050 encima), sin aire |
| 54.8 | 57.0 | 2.2 s | Pausa: zumbido, respiración muy baja y el AF |
| 74.78 | 76.0 | 1.22 s | Pausa: solo zumbido y respiración lejos |
| 85.0 | 89.5 | 4.5 s | Cinta en cero (no es `[SILENCIO]`: E6 habla 85.40–88.63). Cero digital comprobado fuera de la compuerta de E6: **85.000–85.388** (18 624 muestras) y **88.687–89.500** (39 029), 0 muestras no cero |

## Mezcla (construida y medida)

- **Script**: `scripts/liminal/sonido-turno-siguiente-90.cjs` (`npm run sonido:turno-siguiente-90`, ~100 s). Reutiliza las
  funciones de `sonido-turno-siguiente.cjs` **sin modificarlo**: las lee entre marcas de texto y las evalúa con las
  constantes del piloto (como `prueba-p5-90.cjs`); zumbido, bocina, campanita, soplo, foley, servo, AF, pila, desgarro,
  máscaras y limitador son las mismas funciones. La cadena del expediente es `expediente()` de `prueba-p5-90.cjs`,
  leída igual. El script de 55 s queda byte por byte igual (md5 antes y después) y su `mezcla.wav` no se volvió a
  escribir. Si falta `curva-luz.json`, el script se detiene (no inventa una); con `--sin-curva` saca
  `mezcla-sin-zumbido.wav`.
- **Salida** en `public/audio/liminal/turno-siguiente-90/`: `mezcla.wav`, `mezcla-medidas.json` (todos los tiempos, el plan de
  respiración, los ceros), `capas/` (zumbido, megafonia, operador, foley, camara, cinta, expediente; float 32 con la
  ganancia del master, sin limitador ni freno) y `pa-bocina/` (PA-1 a PA-5 y E5 ya procesados, solos, a −1 dBFS, para
  transcribir).
- **Buses**: cinta (zumbido, megafonía con E5, operador, foley, cámara) → ruido de cinta del desgarro → máscaras (desgarro,
  `[SILENCIO]`, desde 85.0) → freno de la pila → + `EXP` (E1–E4, E6, con compuerta: cero fuera del habla, fundidos de
  6 ms) → ganancia de master **+6.52 dB** → limitador de pico real (4×, techo −1.3 dBTP) → cero duro en 79.0–81.0 y en
  los huecos de 85.0–89.5 fuera de E6.
- **Medido** (ffmpeg loudnorm sobre `mezcla.wav`): **−14.02 LUFS integrado, −1.30 dBTP, LRA 7.9 LU**. 89.500 s
  (4 296 000 muestras), 48 kHz, estéreo, PCM 16. Sin grano agregado; normalización siempre sobre la señal ya procesada.
- **Limitador**: hasta **4.5 dB** de reducción, más de 3 dB solo el 0.39 % del tiempo (~0.35 s). Son los picos de la
  voz seca del expediente (E1 en 0.85, E2 en 7.2–9.6, E4 en 58.9–61.2): Sabina seca tiene mucho factor de cresta y va
  +2 dB sobre la megafonía. La de 55 s llegaba a 3.0 dB. Hay que oírlo; si se nota, la salida es un compresor de picos
  propio del bus `EXP` (sin tocar `expediente()`, que es la cadena de la prueba P5).
- **Inteligibilidad (D7)**: **sigue pendiente**. En esta máquina no hay reconocedor (System.Speech no tiene ninguno
  instalado, no hay whisper). Hay que transcribir `pa-bocina/pa-1..pa-5.wav`, `pa-bocina/e5.wav` y la mezcla
  completa. Si falla: primero húmedo −18 dB, luego menos saturación.

## Para el equipo

- **`luz-y-render`** (Sofía): usé tu `curva-luz.json` del piloto tal cual (`curva.valores`, `parpadeos.lista` con
  distancia, `apagon` 79.0–81.0, `respiracion.valores`). Si la vuelves a generar, hay que correr
  `npm run sonido:turno-siguiente-90` otra vez: el zumbido y la respiración la leen.
- **`camara`** (Lalo): todo sale de tus "Datos para código": 20 pasos tuyos (con el paso de giro 63.7) más los cinco
  que se alejan (míos), 8 servos, 18 tramos de motor de AF y 17 tics, la curva de miedo, la aguantada, el apoyo y las
  mecidas. La exhalación de tu módulo que cae en la pausa de 19.71–21.0 (termina en 20.9) **no se oye**: el guion pide
  solo zumbido. En la imagen puede seguir; no se nota.
- **`cinta`** (Beto): el desgarro de audio es 57.0–57.6 exactos con cruces de 4 ms. A 85.0 el bus de la cinta llega a
  cero (fundido de 8 ms) pero E6 suena hasta 88.63 (compuerta hasta 88.687): no cortar el audio en Remotion.
  `mezcla.wav` dura 89.500 s exactos.
- **`direccion`** (Ruth): escuchar la mezcla, sobre todo (1) P5 en contexto: E2 contra el 048, (2) E5 por la bocina
  contra el 052, (3) el limitador sobre los picos del expediente (E2 y E4), (4) la persiana.
- **`produccion`** (Toño): costo de voz 0. D7 (transcripción) sigue pendiente para las dos versiones; las opciones son
  las de la hoja de 55 s y las decide el usuario. La versión publicada lleva voz humana en el expediente (P6): cuando
  llegue, se cambia el crudo y se vuelve a correr el script.
