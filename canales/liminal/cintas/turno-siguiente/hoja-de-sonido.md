# Hoja de sonido: Turno siguiente

La escribe `sonido` (Nadia Ruiz). Solo suena lo que la cámara habría grabado.

- **2026-11-27**: plan para la lectura de mesa; voz cruda generada y medida.
- **2026-11-28, construcción**: audio construido con los tiempos finales. Aquí manda lo de la ficha ("Decisiones y
  empates" D1–D10): tiempos = `guion.md`; pasos, servo, AF, miedo y respiración aguantada = "Datos para código" de
  `hoja-de-camara.md` (el script lee ese JSON tal cual); luz = `public/audio/liminal/turno-siguiente/curva-luz.json` de
  `luz-y-render`. Lo provisional de la versión anterior queda reemplazado.

Tiempos en segundos desde el primer cuadro (30 fps, 55.0 s, warp apagado por D4). Niveles en dB **relativos a la voz
de megafonía** (0 dB = RMS activo con ponderación K de la voz ya procesada). Todo a 48 kHz, estéreo casi mono
(micrófono de videocámara); el crujido va apenas a la derecha y los pasos que se van, a la izquierda.

**Origen**: `SINT` = sintetizado en código (Node); `VOZ` = voz local de Windows "Microsoft Sabina Desktop" (es-MX,
**Rate 3**, D1), procesada en Node como bocina de techo. **No hay grabaciones ni efectos de biblioteca.** Sin música
(ni de espera ni de fondo) y sin drone: lo único que cambia de tono es el propio lugar después del desgarro.

## Tabla por tiempo (final)

| Tiempo | Capa | Qué suena | Origen |
|---|---|---|---|
| 0.0–49.2 | Zumbido | Cama: 120 Hz + armónicos (240 más fuerte que 120, como lo oye un micro chico), componente zumbante (120 Hz recortado, banda 1–4 kHz, −13 dB bajo la cama), siseo de balastro (4–8 kHz, −30 dB), chisporroteos. −8 dB. Sigue `curva-luz.json` (ver "Zumbido y luz"). Sin fundido de entrada (2 ms anticlic). | SINT |
| 0.00–0.53 | Megafonía | PA-0 "...tanilla dos": frase completa por la bocina, cortada en 0.21 s del crudo (la cola de sala de "Ven-" ya viene sonando). Sin campanita. | VOZ |
| 0.0–2.1 | Cámara | Motor del AF en 0.0–0.9, 1.0–1.4, 1.5–2.1 (−32 dB) y tic al parar: **0.9, 1.4, 2.1** (−21 dB). | SINT |
| 0.0–12.1 | Operador | Respiración por la nariz, de la señal de respiración de cámara (ver "Respiración"). **Una exhalación termina en 12.10.** | SINT |
| 2.9–3.45 | Foley | Roce de ropa (giro al dispensador). −22 dB. | SINT |
| 2.9–4.5 | Cámara | Servo del zoom (abre). −25 dB. | SINT |
| 3.3, 3.9 | Foley | Pasos en vinil (talón + punta, rechinido de suela a veces), con un roce de ropa cada uno. −13 dB. | SINT |
| 4.5–8.3 | — | Hoja 1: zumbido y respiración. | — |
| 8.3–8.85 | Foley | Roce de ropa (regreso a las filas). | SINT |
| 8.3–9.8 | Cámara | AF2: motor 8.3–8.95, 9.0–9.35, 9.45–9.8; tics **8.95, 9.35, 9.8**. | SINT |
| 8.7 | Megafonía | Campanita normal. −3 dB. | SINT |
| **8.75, 9.25** | Foley | Dos pasos (atrás y de lado). | SINT |
| 9.30–12.01 | Megafonía | PA-1 "Turno A, cero cuarenta y ocho. Ventanilla tres." | VOZ |
| 10.0–10.8 | Cámara | Servo (cierra), **−29 dB** porque cae debajo de PA-1. | SINT |
| 12.1–12.9 | Pausa | **Solo zumbido** (0.8 s), con la cola de sala de PA-1 apagándose. No es cero digital. | — |
| 12.9 | Operador | Vuelve la respiración (inhalación 12.90–13.80). | SINT |
| 13.15 … 16.45 | Foley | 7 pasos: 13.15, 13.7, 14.25, 14.8, 15.35, 15.9, 16.45. | SINT |
| 13.6 | Megafonía | Campanita normal. | SINT |
| 14.20–16.92 | Megafonía | PA-2 "Turno A, cero cincuenta y uno. Ventanilla tres." | VOZ |
| 15.15–15.6 | Foley | Roce (paneo corto sobre los asientos). | SINT |
| 17.0–18.0 | Cámara | Servo (cierra). | SINT |
| 17.6 | Megafonía | Campanita normal. | SINT |
| 18.20–20.94 | Megafonía | PA-3 "Turno A, cero cuarenta y nueve. Ventanilla tres." | VOZ |
| 21.0–21.6 | Foley + cámara | Roce (giro a la columna) + servo (abre). | SINT |
| 21.0–25.6 | Operador | La respiración se acelera con el miedo (0.40 → 0.52). Una inhalación termina en 25.60. | SINT |
| 25.6 | Foley lejano | **Crujido** del riel de sillas en la zona B (D3), a 23.3 m: stick-slip de metal y plástico, 0.6 s, pasa-bajos 2 kHz, más sala que señal (seco 0.35, sala grande RT60 1.8 s), apenas a la derecha. −16 dB. Sin ataque de golpe. | SINT |
| 25.62–25.80 | Operador | Inhalación de sobresalto por la boca. | SINT |
| **25.8–27.2** | Operador | **Respiración aguantada** (1.4 s): nada de aire. Quedan el zumbido y la cola del crujido. | — |
| 27.2–28.4 | Operador | **Exhalación larga** por la boca, temblorosa. | SINT |
| 27.6–28.8 | Foley + cámara | Roce (giro a las filas, 27.6–28.2); AF3: motor 27.6–28.15, 28.25–28.8; tics **28.15, 28.8**. | SINT |
| 29.3, 29.8, 30.3, 30.75 | Foley | 4 pasos a las ventanillas. | SINT |
| 30.0–31.0 | Foley + cámara | Roce (paneo a las ventanillas, 30.0–30.45); servo (cierra) 30.2–31.0. | SINT |
| 31.0–34.6 | — | Hoja 3: zumbido y respiración. | — |
| 34.6–35.8 | Foley + cámara | Roce (34.6–35.2), servo (abre) 34.6–35.8, **pasos 34.85, 35.25, 35.6** (paso rápido, +2 dB). | SINT |
| **36.2–36.8** | Cinta | **Desgarro**: se corta todo el lugar (cruces de 4 ms) y entra ruido de cinta: el propio lugar arrastrado con velocidad que lloriquea y se rompe a pedazos, siseo que sube, zumbido de cambio de cabeza a 60 Hz a ráfagas. −6 dB. | SINT |
| 36.8 | Zumbido | Vuelve la cama **1 semitono abajo** (120 → 113.3 Hz) hasta el final. | SINT |
| 37.3–42.8 | Operador | Respiración por la boca, rápida (miedo 0.78 → 0.88). | SINT |
| 37.3–38.15 | Foley | Roce al agacharse; **pasos 37.5, 37.9** (−2 dB); rodilla 38.1. | SINT |
| 38.2–42.0 | — | Hoja 4: zumbido y respiración. | — |
| 42.0–42.8 | Foley | Manoseo de la cámara (retumbo de mano, roce, crujiditos del cuerpo de plástico). −16 dB. | SINT |
| 42.25–43.1 | Cámara | AF4: motor 42.25–42.7, 42.8–43.1; tics **42.7, 43.1**. Después de 43.1, nada de AF. | SINT |
| 42.8 | Foley | **Golpe sordo** de la cámara en el asiento (pasa-bajos 1.5 kHz, limitador suave). −9 dB. | SINT |
| 43.0 | Foley | Riel cerca: se sienta (crujido + cuerpo). −11 dB. | SINT |
| 43.3–46.4 | Operador | Respiración **lejos del micrófono**: pasa-bajos 1.4 kHz, con sala, −21 dB. | SINT |
| 43.4 | Megafonía | Campanita **1 semitono abajo**. | SINT |
| 44.00–46.78 | Megafonía | PA-4 "Turno A, cero cincuenta y dos. Ventanilla tres.", −1 st a duración fija. | VOZ |
| 46.4 | Foley | Riel cerca: se levanta (−12 dB), encima del final de "tres". La respiración se corta aquí. | SINT |
| 46.62, 47.14, 47.66, 48.16, 48.62 | Foley | Pasos que se alejan a la izquierda: cada uno más bajo (−14 → −32 dB), más opaco (4 → 1.3 kHz) y con más sala. Las colas se apagan 48.75–49.0. | SINT |
| 49.12–49.20 | Zumbido | La cama se suelta en 80 ms (coseno) y llega a cero en 49.2. | SINT |
| **49.2–51.0** | **Silencio** | **[SILENCIO] 1.8 s, cero digital** en todas las capas y en el bus. Comprobado: 0 muestras distintas de cero de 86 400. | — |
| 51.0 | Zumbido + megafonía | Vuelven a la vez: la cama (−1 st) entra en 0.15 s y la campanita −1 st arranca en 51.0. | SINT |
| 51.60–54.27 | Megafonía | PA-5 "Turno A, cero cincuenta y tres. Ventanilla tres.", −1 st, pausa interna 0.65 → 0.50 s. | VOZ |
| 53.9–54.4 | Cámara / bus | La pila se agota: tic-tic irregular del motor de arrastre que se espacia y zumbidito que cae de 420 a 150 Hz (−17 dB); todo el bus baja de tono hasta −30 centésimas. | SINT |
| 54.392–54.4 | — | Fundido de 8 ms a cero. | — |
| 54.4–55.0 | — | Cero (cuadro congelado). Comprobado: 0 de 28 800 muestras. No es silencio de la historia: es el fin de la cinta. | — |

## Zumbido y luz

- **Fuente**: `curva-luz.json` de Sofía (generado por `scripts/liminal/curva-luz.mjs` desde `src/liminal/turno-siguiente/escena/luz.ts`),
  1650 valores, intensidad de las lámparas a ≤ 10 m de la cámara **antes** de la exposición automática. La ganancia de
  la exposición no se usa (el micrófono no tiene autoexposición).
- **Amplitud de la cama = L / L_normal** (L_normal = mediana de los cuadros encendidos, 0.94): sigue la suma de
  lámparas cercanas, así que baja ~0.5 dB al acercarse a lo oscuro (0.88 cerca de la zona apagada). Suavizado de 6 ms
  (el tubo es instantáneo).
- **Parpadeos** (29, todos de lámparas a más de 10 m): cada uno quita un poco de zumbido (cuadro 1 al 25 %, 2–3 al 3 %,
  pesado por (10/d)²) y al re-encenderse suena un chisporroteo y un pico corto del componente zumbante; más lejos =
  más bajo (−12 dB bajo la cama a 10 m, −24 a 40 m), más opaco y con más sala. Más 6 chisporroteos débiles sueltos.
  El de 36.33 cae en el desgarro y no se oye.
- **Apagón** (D2): `apagon` de la curva, 49.2–51.0. Rampa de salida de 80 ms que termina en 49.2, cero exacto, entrada
  de 0.15 s en 51.0. Las colas de los chisporroteos también se apagan con la luz.
- Desde 36.8, todo ×0.944 (1 semitono abajo).

## Respiración y miedo

- **Fase**: la señal `respiracion` de `curva-luz.json` (el mismo módulo que mueve la cámara, `camara.ts`): mínimos =
  fin de exhalación, máximos = fin de inhalación. Inhalación del mínimo (+18 % del medio ciclo) al máximo; exhalación
  del máximo (+6 %) al mínimo. Así la mano y el aire respiran juntos.
- **Miedo**: la curva de `hoja-de-camara.md` (`curvaMiedo`). Nivel cerca = −17 + 9·miedo dB (−15 en calma, −9 con
  0.88); por la boca desde miedo 0.7, con un poco de temblor desde 0.75.
- **Lo que decide sonido** encima de la señal: nada entre 12.1 y 12.9; sobresalto 25.62–25.80; **aguantada
  25.8–27.2**; exhalación larga 27.2–28.4 (la exhalación de la señal que se encima se descarta); el desgarro corta;
  lejos del micrófono desde 42.8; se corta en 46.4.
- Respiraciones colocadas (I = inhala, E = exhala, b = boca, L = lejos): E…–1.07 · I1.41 · E3.04 · I5.12 · E6.75 ·
  I8.82 · E10.43–12.10 · I12.90 · E13.89 · I15.70 · E17.08 · I18.77 · E20.08 · I21.72 · E22.97 · I24.51–25.60 ·
  I25.62b · E27.20b · I29.32 · E30.50 · I32.06 · E33.29 · I34.85 · E36.05 (la corta el desgarro) · I37.33b · E38.23b ·
  I39.35b · E40.22b · I41.33b · E42.20b · I43.30bL · E44.14bL · I45.19bL · E46.02bL (cortada en 46.4).

## Campanita de megafonía (original)

Dos tonos descendentes, mi5 (659.3 Hz) y do5 (523.3 Hz), separados 0.22 s; cada uno con parciales inarmónicos (×2.76
y ×5.4) que caen rápido. Original del estudio. Pasa por la **misma bocina** que la voz. En 43.4 y 51.0, todo ×0.944.
Entra 0.6 s antes de cada voz (los tiempos del guion).

## Bocina de techo (cadena para voz y campanita)

En Node (el ffmpeg de Remotion no trae filtros de ecualización ni de eco):

1. Remuestreo 22050 → 48000 Hz (sinc con ventana).
2. Pasa-altos 300 Hz y pasa-bajos 3500 Hz (dos biquad cada uno).
3. Resonancia de cono: +4 dB en 1.2 kHz (Q 2) y +3 dB en 2.5 kHz (Q 2).
4. Compresión de megafonía (3:1, umbral −16 dB del pico) y saturación suave (tanh).
5. Pasa-bajos 4.2 kHz (el cono no reproduce los armónicos de la saturación).
6. Sala: RT60 1.4 s, predelay 25 ms, **húmedo −14 dB, sin el rebote de 90 ms** (D7).
7. PA-4 y PA-5: −1 semitono a duración fija (remuestreo más lento + WSOLA que regresa la duración).
8. Se normaliza la señal **ya procesada** (RMS activo K), nunca con el pico del crudo.

Colocación: el inicio del habla cae en el tiempo del guion (archivo en t − 0.091 s). Los avisos procesados solos están
en `public/audio/liminal/turno-siguiente/pa-bocina/pa-00.wav … pa-05.wav` (pico −1 dBFS) para la prueba de transcripción.

**Comprobar que se entienda**: **pendiente** (D7). En esta máquina no hay transcriptor; ver "Para el equipo".

## Silencios

| Desde | Duración | Subtítulo |
|---|---|---|
| 49.2 | **1.8 s** (49.2–51.0), cero digital en todo el bus, colas incluidas (verificado a nivel de muestra) | `[SILENCIO]` |

Es el único. No son silencio: la pausa de 12.1–12.9 (queda el zumbido), la respiración aguantada de 25.8–27.2 (queda
el zumbido) y el cero de 54.4–55.0 (fin de la cinta por la pila, también verificado a nivel de muestra).

## Voces

- **Megafonía**: Sabina, System.Speech, crudo 22050 Hz 16 bit mono. Generador `herramientas/voz-windows/voz-windows.ps1`; textos y Rate
  en `public/audio/liminal/turno-siguiente/voz-pa.json`; crudos en `voz-cruda/pa-00.wav … pa-05.wav` con `voz-cruda/medidas.json`.
- **Operador**: no habla. Solo respiración, pasos y ropa (sintetizado).
- **Costo de voz**: 0 (voz local; ni ElevenLabs ni la skill `narrar`).

### Duraciones finales (Rate 3, D1)

| Aviso | Texto para la voz | Habla en la mezcla | Hueco del guion |
|---|---|---|---|
| PA-0 | Ventanilla dos. | 0.00–0.53 (cola de 0.53 s) | 0.0–0.8 |
| PA-1 | Turno A, cero cuarenta y ocho. Ventanilla tres. | 9.30–12.01 (2.709 s) | 9.3–12.1 |
| PA-2 | Turno A, cero cincuenta y uno. Ventanilla tres. | 14.20–16.92 (2.720 s) | 14.2–17.0 |
| PA-3 | Turno A, cero cuarenta y nueve. Ventanilla tres. | 18.20–20.94 (2.743 s) | 18.2–21.0 |
| PA-4 | Turno A, cero cincuenta y dos. Ventanilla tres. | 44.00–46.78 (2.777 s), −1 st | 44.0–46.8 |
| PA-5 | Turno A, cero cincuenta y tres. Ventanilla tres. | 51.60–54.27 (2.666 s, pausa 0.65 → 0.50), −1 st | 51.6–54.4 |

Medidas de Rate 0–5 y la alternativa Rate 2: ver la versión del plan (la decisión ya está tomada en D1).

## Mezcla (medida)

- **Script**: `scripts/liminal/sonido-turno-siguiente.cjs` (`npm run sonido:turno-siguiente`, ~50 s). Lee `guion.md`,
  `hoja-de-camara.md`, `voz-pa.json`, `voz-cruda/` y `curva-luz.json`; si la curva no existe, usa una provisional
  (apagón 49.2–51.0, parpadeos lejanos con semilla 52) y lo avisa.
- **Salida**: `public/audio/liminal/turno-siguiente/mezcla.wav`: **55.000 s exactos (2 640 000 muestras), 48 kHz, estéreo,
  PCM 16 bit**. Capas en `capas/` (zumbido, megafonia, operador, foley, camara, cinta; float 32, con la ganancia del
  master y las zonas de cero, sin limitador ni el frenado de la pila). Medidas en `mezcla-medidas.json`.
- **Medido con `npx remotion ffmpeg … -af loudnorm=print_format=json`**: **−14.03 LUFS integrado, −1.30 dBTP**,
  LRA 7.2 LU. Medición propia (BS.1770): −14.18 LUFS. Ganancia fija de master +7.0 dB sobre la mezcla ya procesada;
  limitador de pico real (4×, techo −1.3 dBTP) que trabaja hasta 3.0 dB solo en los picos de voz y del golpe (más de
  3 dB el 0.05 % del tiempo).
- **Niveles relativos a la voz**: campanita −3; zumbido −8; respiración cerca −15 → −9, lejos −21; pasos −13 (los que
  se van hasta −32); ropa −22; crujido −16; golpe −9; riel −11/−12; manoseo −16; servo −25 (−29 bajo PA-1); motor AF
  −32; tics −21; ruido de cinta −6; motor de la pila −17. Sin grano agregado: el único ruido continuo es el balastro.

## Para el equipo

- **`produccion`** (Toño) / usuario: **la prueba de inteligibilidad sigue pendiente** (D7: frena la entrega, no la
  construcción). Ya están los avisos procesados solos en `pa-bocina/` y la mezcla completa para transcribir. Opciones
  (las decide el usuario): (a) instalar el reconocimiento de voz es-MX de Windows (cambia el sistema); (b) descargar
  whisper.cpp con un modelo chico (~150 MB); (c) prueba de oído a ciegas del usuario. Si falla: la bocina ya va sin
  rebote; lo siguiente es bajar el húmedo a −18 dB y luego aflojar la saturación.
- **`luz-y-render`** (Sofía): uso `curva.valores`, `parpadeos.lista` (con `distancia`), `apagon` y `respiracion`;
  `ganancia` no. Si cambias la curva o los parpadeos, basta con volver a correr `npm run sonido:turno-siguiente`.
  Para el render: `public/audio/liminal/turno-siguiente/mezcla.wav` desde el cuadro 0, sin recorte ni fundidos.
- **`cinta`** (Beto): el desgarro de audio es 36.2–36.8 exactos, con cruces de 4 ms; a 54.4 el audio ya es cero (el
  fundido de 8 ms termina ahí). No hace falta tocar el audio en Remotion.
- **`revision`** (Chema): para medir, `mezcla.wav` (ceros comprobados por muestra en 49.2–51.0 y 54.4–55.0). Ojo: si el
  render pasa el audio por AAC, vuelve a medir el pico real del MP4 (el AAC lo puede subir unas décimas; hay 0.3 dB de
  margen).
