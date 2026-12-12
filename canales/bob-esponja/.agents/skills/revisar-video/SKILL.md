---
name: revisar-video
description: Revisión visual de un video vertical renderizado (Remotion) antes de entregarlo — saca fotogramas, los mira y revisa errores y dirección de arte (zonas seguras, legibilidad, jerarquía, composición, ritmo, consistencia). Úsala siempre después de renderizar un video o una escena nueva, y cuando el usuario pida "revisa el video", "¿cómo se ve?", "revisa el estilo", "¿está listo para subir?" o reporte que algo se ve mal, tapado, cortado o encimado.
---

# Revisar video

El código puede compilar y el video verse mal: texto sobre una cara, un objeto cortado, subtítulos debajo de los
botones de la app. Esto solo se detecta **mirando fotogramas**. Revisa antes de decirle al usuario que el video está
listo; si él encuentra el error primero, pierde tiempo y confianza.

## Paso 1: sacar fotogramas

Desde la carpeta del proyecto (necesita Remotion instalado ahí):

```bash
node "<carpeta de esta skill>/scripts/fotogramas.mjs" out/MiVideo.mp4
```

- Guarda en `out/revision/<video>/` el primer segundo (0.0, 0.5 y 1.0 s) más 12 fotogramas repartidos.
- `--n 20` cambia cuántos. `--en 12.5,31,47.2` añade segundos exactos (cambios de escena, momentos con texto,
  impactos). Si conoces la línea de tiempo del video, añade un fotograma por escena.
- Las imágenes salen a 540x960 para verlas rápido. `--grande` las deja a tamaño completo si hay que leer texto pequeño.

Luego **abre cada imagen** con la herramienta de lectura de archivos. No des por revisado lo que no miraste.

## Paso 2: pasada de errores

Para cada fotograma:

| Revisar | Falla típica |
|---|---|
| Caras | Texto, etiqueta, rejas u otro objeto tapando una cara |
| Bordes | Personaje u objeto cortado por el borde sin intención |
| Encimados | Etiquetas, globos o personajes uno sobre otro |
| Texto | Palabras partidas a media palabra, texto que se sale de su papel, faltas de ortografía |
| Piezas | Reverso en blanco, pieza flotando sin apoyo, sombra separada del objeto, color equivocado |
| Subtítulos | Fuera de cuadro, sobre el personaje, o dos textos peleando por el mismo espacio |
| Vacíos | Fotograma negro, vacío o con la escena a medio armar donde no debería |

## Paso 3: pasada de estilo

**Zonas seguras (1080x1920).** Las apps tapan partes de la pantalla:

- Arriba, y < 220: barra de la app.
- Abajo, y > 1500: nombre, descripción y música.
- Derecha, x > 920 desde media pantalla hacia abajo: botones de me gusta, comentar, compartir.

Nada importante (texto, caras, el objeto clave) debe caer ahí. En las imágenes a 540x960, divide entre dos: arriba
< 110, abajo > 750, derecha > 460.

**Legibilidad.** ¿El texto se lee de un vistazo en un celular? Tamaño grande, contraste alto con lo que tiene detrás,
máximo unas 4 palabras por bloque de subtítulo.

**Jerarquía.** En cada fotograma, ¿queda claro qué hay que mirar? Si personaje, objeto y texto compiten con el mismo
tamaño y color, falta jerarquía.

**Composición.** Aire alrededor de las caras, sujeto principal cerca de los tercios o el centro, nada importante pegado
al borde. ¿Hay una mitad de la pantalla vacía mientras todo se amontona en la otra?

**Silueta.** ¿Cada objeto se reconoce aunque esté pequeño?

**Carga.** No más de 1–2 cosas nuevas a la vez.

**Ritmo.** Comparando fotogramas seguidos: ¿algo cambia cada 2–3 s? Dos fotogramas casi iguales separados por 5 s o más
indican un tramo plano. ¿El primer segundo ya muestra algo que enganche, o es un fondo vacío?

**Consistencia.** Misma paleta, tipografía, grosor de borde y tamaño de personajes entre escenas y respecto a los
videos anteriores del proyecto.

**Tono.** Colorido y juguetón, acorde a datos curiosos con humor seco.

## Paso 3b: reglas del canal (riesgo de derechos)

Este canal usa clips e imágenes de la serie, que no son nuestros. Revisa que el video siga el formato que baja el
riesgo de reclamos (ver `CLAUDE.md`):

| Revisar | Qué debe cumplirse |
|---|---|
| **Clips cortos** | Ningún clip de la serie dura más de ~4 s seguidos. Saca fotogramas al inicio y al final de cada clip para medirlo. |
| **Transformado** | Cada clip tiene algo nuestro encima o alrededor: recorte, zoom, marco, texto del dato, el presentador. Nunca un tramo de pantalla completa con solo la serie. |
| **Comentario, no resumen** | Lo que se ve ilustra un dato o comentario de la narración; no se cuenta un capítulo escena por escena. |
| **Sin audio original** | En la mezcla solo hay narración, música y efectos propios o con licencia. |
| **Presentador propio** | El narrador en pantalla es el personaje del canal, no un personaje de la serie. |
| **Nada de "Acepto*"** | Ningún asset, logo, personaje (Diego, Pixel) ni voz del otro canal. |

## Paso 3c: audio

No se puede escuchar: se mide.

| Revisar | Cómo | Qué debe cumplirse |
|---|---|---|
| **Volumen** | `npx remotion ffmpeg -i <mp4> -vn -af loudnorm=print_format=json -f null -` | −14 LUFS (±0.5) y pico real ≤ −1 dBTP. Si no, `npm run master -- <mp4>`. |
| **Música frente a la voz** | Energía en las pausas contra la voz | Música 12–18 dB por debajo de la voz. |
| **Cortes de la voz** | Energía en los primeros y últimos 30 ms de cada frase | Al menos 25 dB por debajo del pico: ningún corte a media palabra. |

Reporta lo que no se pudo comprobar (timbre de la voz, si una marca de v4 se leyó en voz alta): eso lo confirma el
usuario escuchando.

## Paso 4: informe

Usa esta forma, en español sencillo:

```
## Revisión de <video>

**Veredicto:** listo / listo con detalles menores / hay que corregir

### Errores (corregir antes de publicar)
- [00:31] Las rejas tapan los ojos de la protagonista. → Reducir a 4 barras.

### Estilo
| Punto | Calificación | Nota |
|---|---|---|
| Zonas seguras | ✅ / ⚠️ / ❌ | … |
| Legibilidad | | |
| Jerarquía | | |
| Composición | | |
| Ritmo | | |
| Consistencia | | |

### Reglas del canal
| Punto | Calificación | Nota |
|---|---|---|
| Clips cortos y transformados | ✅ / ⚠️ / ❌ | … |
| Sin audio original | | |
| Presentador propio | | |

### Cambios sugeridos (por prioridad)
1. …
```

Cada problema lleva el **momento** (mm:ss), **qué se ve** y **el cambio concreto**. Sé honesto: si algo no se pudo
revisar (por ejemplo el sonido, o el movimiento entre fotogramas), dilo en vez de darlo por bueno.

## Paso 5: corregir y volver a mirar

Si corriges algo, vuelve a renderizar y saca de nuevo los fotogramas de **esos momentos** (`--n 0 --en 31,47`) para
confirmar que quedó bien. Un render viejo en `out/` no cuenta: revisa que el archivo sea posterior al cambio.

## Límites

Los fotogramas no muestran el movimiento (vibraciones, tropezones) ni el audio. Para movimiento, saca varios fotogramas
muy seguidos de ese tramo (`--en 10.0,10.1,10.2,10.3`) y compara posiciones; aun así, avisa al usuario que el
movimiento conviene verlo en el video.
