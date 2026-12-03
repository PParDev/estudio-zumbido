# Motor visual del Estudio Zumbido

Cómo se hace la imagen de una cinta, de la escena 3D al look de videocámara de los 90. Solo lo visual: nada de guion,
voz ni mezcla. La cinta de referencia es **Cliente detrás** (`src/liminal/cliente-detras/`), que es la base para las
nuevas.

## La idea en una línea

Una escena 3D de **Three.js** dentro de **Remotion** se renderiza chica (540 × 960) con una iluminación propia, pasa
por una **lente** (foco, resplandor, exposición) y luego por un **paso VHS** en un segundo canvas WebGL2 que la escala a
1080 × 1920. Encima van, en HTML/CSS, el **OSD** de la cámara, el **rebobinado** y el **karaoke**. Todo es
determinista: cada cuadro sale solo de su número de cuadro, así que se puede renderizar en cualquier orden.

```
número de cuadro
   │
   ├─ tiempos.ts: tEscena(cuadro)  →  "qué segundo de la historia se ve" (adelanto, rebobinado, cinta)
   │
   ├─ Escena3D (Three.js, 540 × 960)
   │     1. cámara de seguridad → render a textura → pantalla del monitor
   │     2. videocámara → lente: DOF → resplandor (solo rojo) → ganancia/exposición → sRGB
   │
   ├─ PasoVHS (WebGL2, 1080 × 1920): toma el canvas 3D y le aplica la cinta
   │
   └─ capas HTML encima: OSD · rayas e indicador del REW · negro de REC apagado · karaoke
```

## Herramientas y versiones

| Pieza | Versión | Para qué |
|---|---|---|
| Remotion | 4.0.542 | Línea de tiempo, composiciones, render a MP4 |
| @remotion/three + @react-three/fiber | 4.0.542 / 9.8.2 | Canvas de Three.js sincronizado con el cuadro |
| three | 0.187.0 | La escena, los shaders, EffectComposer, UnrealBloomPass |
| React | 19.3.1 | Componentes |
| @remotion/google-fonts | 4.0.542 | IBM Plex (hojas impresas y karaoke) |

`remotion.config.ts`: Rspack, cuadros intermedios en JPEG, sobrescribir salida, premontaje de 2 s.

## 1. Tiempo: una sola función manda

`src/liminal/<cinta>/tiempos.ts` es un archivo puro (sin React ni three). Su pieza central es **`tEscena(cuadro)`**,
que traduce el cuadro del video al segundo de la historia:

- **Adelanto** (0–3 s del video): enseña un tramo del momento pico (en Cliente detrás, historia 64.8–67.8).
- **Rebobinado** (3–4 s): la historia corre hacia atrás muy rápido (67.8 → 4.0) en 30 cuadros.
- **Cinta** (desde 4 s): historia = video.

Todo lo que se mueve (cámara, puertas, monitor, luces, OSD) se escribe en **tiempo de la historia**, así el adelanto y
el rebobinado salen gratis: basta con preguntar `tEscena`. En el mismo archivo viven las curvas que se comparten con el
audio: `curvaParpadeo(t)` (lámparas que fallan) y `gananciaAuto(t)` (exposición automática que se pasa y se recupera
en ~0.45 s después de cada parpadeo).

## 2. La escena 3D

**Archivos**: `escena/Escena3D.tsx`, `escena/lugar.ts`, `escena/materiales.ts`, `escena/luz.ts`, `escena/hojas.ts`.

### Geometría (`lugar.ts`)

Todo se arma con primitivas en código: cajas, planos y piezas de torno, sin modelos importados. Cliente detrás es un
cuarto de 12 × 8 m (plafón a 3 m) con puerta automática de dos hojas, góndolas bajas con productos genéricos (cajas de
colores apagados y sin marcas, colocadas con un generador aleatorio con semilla), refrigeradores con puertas de vidrio
iluminadas, mostrador con caja registradora, monitor CRT y la hoja de reglas. Cada pieza animada recibe su estado
desde `tiempos.ts` en `lugar.actualizar(t, pose)`.

### Capas de visibilidad

Three.js permite que un objeto lo vean unas cámaras y otras no. Así se hace lo que solo existe en el monitor:

| Capa | Qué tiene | Quién la ve |
|---|---|---|
| 0 | El lugar | Todas las cámaras |
| 1 | El muñeco con chamarra mostaza ("tú") y Alguien | Solo las cámaras de seguridad |
| 2 | La pantalla del monitor | Solo la videocámara (así no hay bucle de textura) |

### Luz plana sin sombras (`luz.ts`, `materiales.ts`)

No hay ninguna luz de Three.js. Las lámparas del plafón viven en una **DataTexture** de N × 2 píxeles (fila 0: color ×
intensidad; fila 1: posición) que se actualiza cada cuadro. Los materiales son `ShaderMaterial` propios que suman,
para cada punto:

```
luz    = Σ color·I · cos(emisor) · Lambert / (d² + ε)   +   rebote (sigue a la luz local)
niebla = color de niebla × (luz local / luz media)        → lo lejano se apaga, nunca brilla
AO     = analítica en juntas (piso-muro, bajo góndolas y mostrador, plafón-muro)
```

Resultado: la luz pareja, sin sombras, del fluorescente de oficina. Cada lámpara tiene un tipo (normal, cálida, fría,
verdosa, apagada o la que parpadea) para que no se vea perfecta. Las hojas impresas no usan AO para no dejar
rectángulos oscuros.

En "Turno siguiente" (`src/liminal/turno-siguiente/escena/`) está la versión grande del mismo sistema: cientos de
lámparas en rejilla, zonas apagadas y niebla con fondo al 15 %. Sirve para lugares enormes.

### Impresos (`hojas.ts`)

Las hojas son texturas de **canvas 2D** dibujadas a 200 ppp con IBM Plex Sans Condensed sobre papel amarillento, con
anisotropía al máximo para que se lean en ángulo. Las etiquetas del monitor ("CAM n", hora) usan la fuente de mapa de
bits del OSD.

### El monitor de seguridad

Cada cuadro, antes de la videocámara:

1. Se elige la cámara de seguridad que toca (`camaraMonitor(t)`).
2. Se renderiza la escena desde ella a un **WebGLRenderTarget de 320 × 240** (capas 0 + 1).
3. Esa textura entra al shader de la pantalla CRT: color lavado y verdoso (~40 % de saturación, para que la chamarra
   se reconozca), ruido, etiqueta y 2 cuadros de "nieve" en cada cambio de cámara.

### Otros efectos

- **Vaho** en la puerta del refri: el shader del vidrio hace crecer una mancha de bordes irregulares (`uVaho`).
- **Puertas**: aperturas de 0 a 1 con curva suave, calculadas en `tiempos.ts`.

## 3. La videocámara

### Movimiento (`camara.ts`)

- **Cuadros clave** en tiempo de la historia (posición, yaw, pitch, campo de visión, distancia de foco). Entre uno y
  otro se usa una curva suave; los giros de menos de 0.7 s usan una curva más dura (latigazo).
- El **zoom** y el **foco** se interpolan en escala logarítmica, que es como se sienten.
- Encima va **la mano**: deriva lenta con suma de senos, balanceo al caminar (1.8 pasos por segundo, solo cuando la
  cámara se desplaza), temblor fuerte en los momentos de nervios y calma en las lecturas. Con zoom el pulso se nota
  más, así que se escala por el campo de visión.
- Convención: yaw 0 mira al fondo (−z), −90 al mostrador (+x), ±180 a la puerta.

### Lente (`src/liminal/turno-siguiente/escena/lente.ts`)

Un `EffectComposer` en HDR lineal (HalfFloat):

1. **Profundidad de campo propia**: calcula el círculo de confusión de cada píxel con la profundidad y la distancia de
   foco, y lo junta con 72 muestras en espiral sin que lo de atrás se derrame sobre lo de adelante. El desenfoque crece
   con el zoom (∝ f²), así el autofoco "caza" cuando la cámara se acerca.
2. **Resplandor solo de lo rojo**: `UnrealBloomPass` con el filtro cambiado para medir `r − máx(g, b)` en vez de la
   luminancia. Nada blanco o gris resplandece; solo los LED o dígitos rojos. Se usan solo los niveles chicos para que
   no haga un velo rojo.
3. **Paso final**: ganancia de la exposición automática, balance de blancos que deriva despacio, hombro suave que
   conserva el tono (el rojo no se va a naranja) y conversión a sRGB.

## 4. El paso VHS (`src/liminal/turno-siguiente/cinta/`)

### Cómo se engancha (`PasoVHS.tsx`)

El canvas 3D se queda debajo. `PasoVHS` busca su raíz de react-three-fiber, se suscribe a su bucle con **prioridad
2** (justo después del `useFrame` de la escena) y, en ese momento, sube el canvas como textura a **un segundo contexto
WebGL2** del tamaño del cuadro final. Cada cuadro detiene el render de Remotion (`delayRender`) hasta que la cinta
pintó ese mismo cuadro, así nunca sale un cuadro atrasado.

### El shader (`vhs.ts`)

Un solo shader de pantalla completa, en este orden:

| Efecto | Qué hace |
|---|---|
| Temblor de línea | Desplaza cada línea ≤ 0.25 px (lento + por línea) |
| Banda de cambio de cabeza | Las últimas ~14 líneas se tuercen a la derecha y se ensucian |
| Desgarro de tracking | Barras que suben, sincronismo que se resbala, brinco vertical, rayas blancas horizontales |
| Barril | El centro se acerca ~5 %; las esquinas quedan en su sitio |
| Luma suave con halo | Desenfoque horizontal (σ ≈ 0.8 px) realzado contra uno ancho (σ ≈ 3 px) |
| Croma de banda baja | En YIQ: borroso (σ ≈ 4 px), corrido ~2.5 px a la derecha y mezclado con la línea de arriba |
| Estela | Lo muy brillante se arrastra hacia la derecha |
| Viñeta | Oscurece las orillas |
| Balance de blancos | Deriva lento; nunca se ve corregido |
| Ruido de ganancia | Grano alargado (~3 px), sobre todo en sombras; sube con `ganancia` |
| Dropouts | Rayitas blancas cortas de 1–2 líneas (menos durante una lectura) |
| Negros levantados y recorte suave | La cinta nunca llega al negro ni al blanco puros |

El ruido cambia a **30 cuadros por segundo** con un hash entero (determinista). **Nunca** lleva scanlines, máscara RGB
ni brillo de fósforo: es cinta, no televisión.

`config.ts` define qué recibe el shader por cinta (`ConfigCinta`): desgarros, lecturas, congelado, título, OSD,
subtítulos y zonas libres. `crearPost(config)` arma un Post completo para una cinta con su configuración.

## 5. Capas encima (HTML)

- **OSD** (`cliente-detras/Osd.tsx`): REC, pila, hora y fecha con una **fuente de mapa de bits propia** de 5 × 7
  celdas (`cinta/fuente.ts`), dibujada como trazos SVG con contorno negro, como el generador de caracteres de una
  videocámara. Va "quemado": corre con el tiempo de la historia, también en el adelanto y hacia atrás en el REW. El
  generador de títulos usa la misma fuente, más grande.
- **Rebobinado** (`turno-siguiente-narrado/Rew.tsx`): la imagen se comprime en lo alto, salta de cuadro en cuadro y
  pierde el color (`estiloRew`), con 2–3 rayas de búsqueda que corren por el cuadro (`RayasRew`) y el indicador `◀◀`
  (`IndicadorRew`).
- **REC apagado**: ruido breve y negro, con "PARTE 1" en la fuente del OSD.
- **Karaoke** (`cliente-detras/Karaoke.tsx`): lee `public/audio/liminal/<cinta>/palabras.json` (inicio y fin de cada palabra,
  su renglón) y pinta una frase a la vez, centrada alrededor de y ≈ 330, en IBM Plex Sans 600. La palabra actual va en
  blanco, las demás en gris, con contorno y sombra para leerse sobre la imagen. Parte los renglones solo si no caben.

**Zonas seguras (9:16)**: nada importante arriba de 180 px; el karaoke ocupa ~246–414; la fila de abajo del OSD queda
en 1520, arriba de la franja de botones de las apps, y lejos de la columna de botones de la derecha.

## 6. Composición

`ClienteDetras.tsx` junta todo y se registra en `src/Root.tsx` (1080 × 1920, 30 fps). Antes de pintar espera a que
cargue la fuente de las hojas (`delayRender`), porque las texturas se dibujan con ella.

## Hacer una cinta nueva (solo imagen)

1. Copia `src/liminal/cliente-detras/` a `src/liminal/<cinta>/` y regístrala en `src/Root.tsx`.
2. `tiempos.ts`: duración, adelanto (qué tramo de la historia), rebobinado, estados de objetos, parpadeos y textos del
   OSD.
3. `escena/lugar.ts`: el lugar nuevo con primitivas; usa las capas si algo solo debe verse en un monitor o una
   pantalla.
4. `escena/luz.ts`: la rejilla de lámparas. Para lugares enormes, usa el sistema de "Turno siguiente".
5. `camara.ts`: los cuadros clave del recorrido.
6. Lo compartido (lente, paso VHS, fuente, REW) se reutiliza tal cual. Si hay que cambiarlo, se copia a la carpeta
   nueva para no alterar cintas ya hechas.

## Comandos

```powershell
npm run dev
```

```powershell
npx remotion still ClienteDetras canales/liminal/out/cliente-detras/fijos/20.png --frame=600 --gl=angle
```

```powershell
npx remotion render ClienteDetras canales/liminal/out/cliente-detras/cliente-detras.mp4 --gl=angle --concurrency=1 --timeout=240000
```

- `--gl=angle` es necesario en esta máquina para WebGL en el render.
- `--concurrency=1`: cada pestaña monta su propia escena 3D y dos contextos WebGL; con más se queda sin memoria de
  video.
- `npm run lint` revisa ESLint y TypeScript.

## Límites conocidos

- Las figuras son de primitivas; de cerca se ven simples (por eso las amenazas se ven chicas o en un monitor).
- No hay sombras proyectadas ni oclusión real entre lámparas: es a propósito (luz fluorescente plana), pero en lugares
  con muros hay que apagar lámparas a mano para crear zonas oscuras.
- El render es lento porque cada cuadro hace dos renders 3D (monitor y videocámara), la profundidad de campo con 72
  muestras y el paso VHS, todo con un solo proceso. Conviene correrlo en segundo plano.
