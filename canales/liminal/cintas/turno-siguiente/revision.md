# Revisión: Turno siguiente

La escribe `revision` (Chema Treviño). Archivo revisado: `canales/liminal/out/turno-siguiente/turno-siguiente.mp4` (render de
2026-11-28 01:25) · Fecha: 2026-11-28

## Veredicto

**aprobada**

No hay nada que regresar. Las cuatro hojas se leen completas, paralelas y sin nada encima; solo brilla el rojo de
la pantalla; los cortes son eventos de cinta; el apagón y el silencio caen donde dice D2; el audio queda en −14.05
LUFS y −1.23 dBTP ya en AAC. No hace falta el warp (D4).

**Pendiente del usuario, no del equipo:** la prueba de transcripción automática de la megafonía (D7). En esta máquina
no hay transcriptor. Según la ficha, D7 no frena la construcción pero sí la entrega: `produccion` no pone "lista"
hasta que el usuario decida cómo se hace la prueba (reconocedor es-MX de Windows, whisper.cpp o prueba de oído a
ciegas) y la pase. Los avisos procesados solos están en `public/audio/liminal/turno-siguiente/pa-bocina/`.

## Problemas

| Tiempo | Qué se ve u oye | Por qué viola la biblia | Quién lo arregla | Arreglado |
|---|---|---|---|---|
| — | Ninguno que viole la biblia, `canales/liminal/CLAUDE.md` o la ficha. | — | — | — |

### Observaciones (no cuentan para el veredicto ni piden cambio)

| Tiempo | Qué se ve u oye | Por qué no es problema | Puesto, si algún día se toca |
|---|---|---|---|
| 00:04–00:08, 00:21–00:25, 00:31–00:34, 00:38–00:42 | La línea `Formato MT-0N · Rev. N` sale en gris claro, con unos 11 px de alto de letra a 1080. Solo se lee pausando o con zoom, así que el cambio Rev. 3 → 4 → 5 casi no se nota. | Las reglas, el encabezado y la firma se leen completos (≥ 3.6 s, sin deformar). D6 decidió dejar el formato a su tamaño. | `arte` (subir el tamaño o el contraste de esa línea en la textura), si `direccion` quiere que se note la revisión. |
| 00:34.6–00:35.8 | Giro de 122° con pico de ~150°/s (~5° por cuadro) y sin desenfoque de movimiento. Los cuadros salen nítidos, no se emborronan. La cámara avanza a 1.6 m/s en el pico, con balanceo de 1 cm por paso. | Se ve como una vuelta rápida a paso apurado, no como carrera. No pasa ninguno de los dos disparadores de D4, así que el warp sigue apagado. | Nadie. Ojo: en cuadros fijos no se ve el movimiento. Si `direccion` lo ve a velocidad real y no le convence, el único arreglo permitido es `warpPropuesto.activo: true` (`luz-y-render`). |
| 00:49.20–00:51.00 | En el MP4 hay 1.786 s de cero digital continuo (49.210–50.996). Los 10 ms del principio y los 4 ms del final tienen 405 muestras de ≤ 17 LSB (≤ −66 dBFS), que mete el AAC al repartir la transición. `mezcla.wav` está en cero exacto en todo el tramo. | La biblia pide cero digital de 1 s o más, y aquí hay casi 1.8 s. Lo que sale del AAC no se oye. | Nadie. |
| todo el MP4 | El contenedor trae el metadato `comment=Made with Remotion 4.0.542`. | No se ve, no se oye y no es el título ni el nombre del archivo. | `produccion` al empaquetar, si se quiere un archivo limpio: remux con `-c copy -metadata comment=`. |
| todo el MP4 | La fecha del OSD (`02.03.98`, x 830–1020, y ≈ 1315) cae en la franja derecha donde las apps verticales ponen sus botones. | El formato todavía es provisional. La hora (la coartada) está a la izquierda, fuera de esa zona, y la fecha nunca cambia. | `cinta`, solo si se decide publicar en vertical. |

## Revisión por punto de la lista

**Legal y originalidad**
- Ni "Backrooms", ni Level, ni entidades en imagen, subtítulos, título (`TURNO SIGUIENTE`) o nombre de archivo. Ok.
- Sin marcas, logos ni personas reales en cuadro. La voz es local (Sabina) y todo lo demás está sintetizado. Sin
  música, solo la campanita original. Ok.
- Los textos de las 4 hojas son de esta historia (módulo de trámites, turnos, ventanilla 3) y coinciden letra por
  letra con `guion.md`. No hay texto de la guía de Lemo-Opuscar. Ok.

**Estilo**
- Una toma. Los únicos cortes son el desgarro de 36.2–36.8 (mismo encuadre antes y después: comparé 36.0 contra
  37.0) y el congelado por pila desde 54.4 (cuadros 54.4–54.97 idénticos: diferencia media 0.007). Ok.
- Un solo color saturado: conté píxeles con saturación > 0.45 en los 68 cuadros de la rejilla de 0.5 s. Todo lo
  saturado es rojo de la pantalla. Fuera del rojo, como mucho 74 píxeles por cuadro (orillas del papel). REC y pila
  sin rojo (D8). Ok.
- Fondos oscuros: detrás de la pantalla (zona A) y en P6, donde la zona B forma una franja negra al fondo y las
  columnas de enfrente siguen iluminadas. En P6 no hay rectángulo brillante y no hay nada en el punto del crujido
  (D3). Ok.
- Sin presencias, sin gore, sin zapatos ni operador en cuadro (42.0–43.1 revisado). Ok.
- VHS sin scanlines (recortes al 300 % en 6.0 y 10.0). Hay barra de cambio de cabeza abajo, dropouts y ruido de
  sombras. El OSD no se deforma. Ok.
- Apagón (D2): de 49.2 a 50.97 solo brilla la pantalla. Sillas y piso no se reconocen y `A-052`/`A-053` se lee. En
  50.13 y 50.17 hay 2 cuadros negros antes del cambio. En 51.0 todo vuelve con la exposición pasada (brillo del
  recorte de la esquina 113 → 98 en 0.45 s), sin cuadro blanco. Ok.

**Legibilidad**
- Hoja 1 4.5–8.3, Hoja 2 21.6–25.6, Hoja 3 31.0–34.6, Hoja 4 38.2–42.0: completas, al 80–82 % del alto,
  paralelas, quietas y sin subtítulo encima. `[CRUJE UNA SILLA]` (25.6–27.4) cae sobre la parte en blanco de la
  Hoja 2, ya leída. Ok.
- Pantalla: `A-047` legible desde 2.1 (AF engancha 0.9, se pasa 1.4, engancha 2.1). 048 en 9.3, 051 en 14.2, 049
  en 18.2 (con 2 cuadros apagados antes), 049 en 42.8–43.9, 052 en 44.0, 053 en 50.2. Ok.
- Título de cámara de 0.3 a 2.9, en el tercio de arriba, sin tapar la pantalla (D9). Ok.
- Subtítulos: el renglón más largo tiene 21 caracteres, todos van dentro del 4:3 y arriba del OSD, en monoespaciada
  sobre caja negra, y los tiempos coinciden con el guion. Revisé las entradas y salidas en 1.8, 12.7, 21.6, 27.4,
  38.0, 47.4, 49.2, 51.0 y 51.6. Ok.
- OSD: 06:58 → 06:59 en 30.0 → 11:47 con BAT 1/4 en 36.8. BAT 0/4 parpadea a 1 Hz desde 51.0 (encendido
  51.00–51.50, apagado 51.53–51.97…) y se congela encendido en 54.4. Ok.
- Megafonía: la voz más la cama mide −10.9 a −11.1 LUFS en cada aviso, y el ambiente con respiración −17.5 a −18.4
  LUFS. La voz sola queda unos 6–7 LU arriba de cama y respiración juntas (el zumbido solo, −8 según la hoja de
  sonido). Que se entienda de verdad queda pendiente por D7 (usuario).

**Técnico**
- −14.05 LUFS y −1.23 dBTP. 1080×1920, 30 fps, 1650 cuadros, h264 + AAC 48 kHz estéreo. Ok.

## Mediciones

Todo medido sobre el MP4 (después del AAC) con el ffmpeg de Remotion
(`node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe`, que no trae `ebur128` ni `astats`; usé `loudnorm` y
leí las muestras PCM en Node).

- **LUFS integrado**: −14.05 LUFS (−14.07 sin los primeros 0.1 s). LRA 7.2 LU. `mezcla.wav`: −14.03.
- **Pico real**: −1.23 dBTP (`loudnorm`, sobremuestreado). `mezcla.wav`: −1.30. El AAC subió 0.07 dB y queda dentro
  del margen.
- **Silencio 49.2–51.0**: cero digital continuo de 49.210 a 50.996 (1.786 s) en los dos canales. Entre 49.25 y 50.95,
  0 muestras distintas de cero. Bordes: 405 muestras de ≤ 17 LSB (≤ −66 dBFS) por el AAC.
- **Fin 54.4–55.0**: cero continuo desde 54.4195 (la cola del fundido de 8 ms más el AAC: 926 muestras de ≤ 45 LSB en
  19.5 ms).
- **Regreso en 51.0**: pico de −4.7 dBFS en los primeros 20 ms (campanita y zumbido con su entrada de 0.15 s), RMS
  −13.4 dBFS de 51.0 a 51.5, al nivel de los avisos. No suena más fuerte que un aviso.
- **Niveles RMS (dBFS)**: avisos PA −13.4 a −13.7; pausa de zumbido 12.2–12.8 −20.8; crujido 25.6–26.2 −20.9;
  desgarro −22.1; pasos que se alejan −21.1.
- **Resolución / formato**: 1080×1920, SAR 1:1, 30/1 fps, 1650 cuadros, 55.000 s; h264 yuvj420p ~14 Mb/s; AAC 48 kHz
  estéreo ~317 kb/s, 55.019 s (relleno del AAC). El cuadro 4:3 va en y 555–1365 con barras negras.
- **Sincronía**: el desgarro de imagen empieza a crecer en el cuadro de 36.2 y se apaga hacia 36.8. El cero del audio
  del MP4 cae a menos de 10 ms del de `mezcla.wav`.

## Cuadros revisados

Todos sacados del MP4 (no de los fijos del proyecto) con `-ss` exacto por cuadro y vistos con la herramienta de
imágenes.

- **206 cuadros completos (1080×1920)** en `canales/liminal/out/turno-siguiente/revision/cuadros/` (`tSS.SS_fNNNN.png`):
  - cada 2 s, de 0 a 54;
  - apertura y AF: 0.0, 0.5, 0.9, 1.4, 2.1, 2.5, 2.9;
  - las 4 lecturas, al inicio, a la mitad y al final: 4.5, 5.0, 6.0, 7.0, 8.2 · 21.6, 23.0, 24.5, 25.5 · 31.0,
    32.0, 33.0, 34.5 · 38.2, 39.0, 40.0, 41.0, 41.9;
  - crujido y aguantada: 25.6, 25.7, 25.8, 26.5, 27.2, 27.6;
  - giro y desgarro, cuadro a cuadro de 0.1 s: 34.5–38.3;
  - caminatas cada 0.2 s: 12.9–16.9 y 27.6–31.0;
  - cámara apoyada: 42.0–43.4 cada 0.1 s, 44.0, 44.5, 46.0, 46.4, 47.0, 48.0;
  - apagón y regreso cada 0.1 s: 49.0–51.5;
  - pila y congelado: 51.5–55.0 (53.0, 54.0, 54.3, 54.4, 54.5, 54.9, último cuadro 54.967).
- **Hojas de contacto** en `canales/liminal/out/turno-siguiente/revision/hojas/`: `rejilla-2s-a.png`, `rejilla-2s-b.png`,
  `apertura-y-transiciones.png`, `lecturas.png`, `caminata-12.9-16.9.png`, `caminata-27.6-31.0.png`,
  `giro-34.6-35.8.png`, `desgarro-35.8-37.2.png`, `agacharse-37.2-38.3.png`, `apagon-49.0-51.5.png`,
  `final-42-55.png`.
- **Recortes** en `canales/liminal/out/turno-siguiente/revision/recortes/`: OSD REC sobre lámpara (9.8, 10.0, 12.0, 13.6), zoom al
  300 % para buscar scanlines (6.0, 10.0) y fecha con dropout en 0.0.
- Además medí el ícono de la pila cuadro por cuadro de 48.0 a 55.0, recorté la pantalla en 50.03–50.27 y 18.03–18.27,
  y comparé píxeles en 25.8/26.5/27.2 (aguantada), 36.0/37.0 (mismo encuadre) y 54.4/54.5/54.97 (congelado).

**Lo que no se pudo comprobar**: el movimiento real (temblor, balanceo, el giro de 34.6) solo se ve reproduciendo; en
cuadros fijos todo está en orden. El timbre de la voz, si se oye la campanita desafinada y si la megafonía se entiende
se comprueban escuchando y con D7, y los dos quedan del lado del usuario.
