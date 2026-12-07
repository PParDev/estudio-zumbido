# Guion: Noche polar en el Polo Sur

Lo escribe la sesión principal (2026-12-03). Canal: `pocos`. Modo prueba, sobre la base `src/pocos/_base/`. Alcanza
para que `animacion` y `sonido` trabajen sin otro documento. Voz: plancton (Qwen3-TTS local), 12 % más rápida. **Los
tiempos de abajo son estimados**: `sonido` pone los reales en "Tiempos reales" y en
`public/audio/pocos/noche-polar/palabras.json`, y la imagen se ajusta a esos.

- **En una frase**: en pleno invierno del Polo Sur te vistes capa sobre capa, sales a −60 °C en la oscuridad,
  apagas tu lámpara y arriba aparece la aurora; y abajo, casi tres kilómetros de hielo que se mueve con todo y base.
- **Gancho** (0–3 s): noche, nieve azul oscura, cortinas verdes de aurora moviéndose arriba, luces rojas de la base a
  lo lejos, vaho de tu respiración: "¡Aquí la noche dura seis meses... y esta es la luz que te toca!".
- **Final**: la base entera viaja con el hielo, unos diez metros al año, sin que nadie lo sienta.
- **Duración**: ~75–80 s (la fija la voz: fin de la voz + 3 s).
- **Fuentes**: [`fuentes.md`](fuentes.md). Sellos: D1, D2, D5, D8, D9.
- **Composición**: `PocosNochePolar` (1080 × 1920, 30 fps) en `src/pocos/noche-polar/`. Audio en
  `public/audio/pocos/noche-polar/`.

## Qué hay que construir

Todo con primitivas, en metros, sobre `src/pocos/_base/`. Sin logos, banderas, letras ni números; sin caras. Asombro,
no miedo: hace un frío brutal pero el lugar es ordenado y hay gente cerca.

### Lugar 1: el vestíbulo de la base (adentro, cálido)

- Pasillo corto de base científica: paredes de paneles claros, luz blanca cálida, ganchos con parkas gruesas, una
  banca, botas grandes en el piso. Al fondo una **puerta de congelador**: gruesa, metálica, con una manija grande de
  palanca y escarcha en las orillas.
- Te vistes: ves tus manos poniéndose un **segundo guante grueso** (mitón) sobre el primero, luego subir el cierre de
  la parka (manga roja apagada o naranja, genérica, sin marcas); al final los **gogles** bajan frente a la cámara (el
  cuadro se oscurece un poco y gana un tinte ámbar suave en la orilla).

### Lugar 2: afuera, la noche polar

- Llano de nieve **plano hasta el horizonte**, sin montañas. Cielo negro azul con **muchas estrellas**. Nieve con
  surcos de viento (sastrugi suaves) que solo se ve donde pega tu lámpara.
- La base detrás de ti: un edificio largo **sobre pilotes** (patas), con ventanas apagadas o tenues; y a lo lejos
  (cientos de metros) otros edificios bajos y antenas marcados **solo con luces rojas** pequeñas. **Toda luz de afuera
  es roja.**
- Tu lámpara de casco da un cono **rojo** tenue (no blanco).
- Polvo de nieve que vuela horizontal en el haz; **vaho** de tu respiración que sale frente a la cámara en cada
  exhalación (cada ~3 s).
- Caminas hacia un edificio con luces rojas (el laboratorio), cabeceo de pasos lentos y pesados.

### Lugar 3: el momento (lámpara apagada)

- Clic: se apaga tu lámpara roja. Negro casi total un instante; la exposición automática **sube despacio** (ruido
  digital en las sombras) y aparecen las estrellas, luego una **aurora verde** (cortinas que ondulan despacio, con
  borde inferior más brillante y algo de rosa arriba) que cruza el cielo. La nieve se tiñe apenas de verde.
- Miras hacia arriba, giras despacio.

### Lugar 4: el final

- Bajas la mirada a la nieve a tus pies (iluminada por la aurora); un **corte transversal** sugerido: la nieve se
  vuelve, solo en la imaginación del cuadro, un azul profundo hacia abajo (un degradado o una capa de hielo que se
  intuye bajo la superficie, sin diagramas ni texto). Luego miras atrás: la base sobre pilotes con sus luces rojas,
  bajo la aurora. Corte a negro.

### Manos y cuerpo

- Guantes: primero uno delgado oscuro, luego el mitón grueso encima (clave fuerte 1, N3). Mangas de parka gruesa.
- Clave fuerte 2: "Abres la puerta": tu mano empuja la manija de palanca y la puerta se abre; entra una **nube de vaho
  blanco** que tapa medio cuadro y se deshace.
- Clave fuerte 3: "apaga tu lámpara": la mano sube al casco (sale del cuadro arriba) y clic.

## Textos en imagen

Subtítulos palabra por palabra (los da la base). Sellos:

| Sello | Número | Unidad | Etiqueta | Entra con la palabra |
|---|---|---|---|---|
| D1 | `6` | `meses` | `DE NOCHE` | "seis" de N1 |
| D2 | `−60` | `°C` | `AFUERA EN INVIERNO` | "sesenta" de N4 |
| D5 | `~50` | `personas` | `TODO EL INVIERNO` | "cincuenta" de N8 |
| D8 | `2700` | `m` | `DE HIELO ABAJO` | "tres" de N13 |
| D9 | `10` | `m/año` | `SE MUEVE` | "diez" de N14 |

## Línea de tiempo (estimada)

| # | Inicio | Qué se ve (cámara, manos) | Voz | Sello | Sonido |
|---|---|---|---|---|---|
| 1 | 0.0 | **Adelanto**: afuera, miras arriba la aurora; luces rojas de la base al fondo; vaho. | N1 0.2 | D1 | Viento bajo, respiración |
| 2 | ~3.0 | Clic de apagado, negro. | — | | Clic |
| 3 | ~3.6 | Enciende en el vestíbulo, sobreexpuesto, asienta. Parkas colgadas, la puerta de congelador al fondo. | N2 | | Pitido; zumbido de calefacción, roce de tela |
| 4 | ~8 | Manos: mitón sobre guante, cierre de parka, gogles bajan. | N3 | | Velcro, cierre, roce |
| 5 | ~12 | Caminas a la puerta, miras la escarcha de la orilla. | N4 | D2 | Pasos en piso duro |
| 6 | ~17 | La mano abre la manija; nube de vaho; sales al negro; la exposición se ajusta. | N5 | | Puerta pesada, golpe de viento fuerte |
| 7 | ~20 | Afuera, lámpara roja, nieve volando en el haz, vaho de tu respiración. | N6 | | Viento, respiración fuerte bajo la máscara |
| 8 | ~25 | Giras: las luces rojas a lo lejos; caminas hacia ellas. | N7 | | Pasos pesados en nieve |
| 9 | ~33 | Miras atrás a la base sobre pilotes, ventanas tenues. | N8 | D5 | |
| 10 | ~38 | Miras el cielo negro vacío (sin aviones, solo estrellas tenues). | N9 | | |
| 11 | ~43 | La mano sube al casco. | N10 | | |
| 12 | ~45 | **El momento** (silencio de voz ~2.5 s): clic, negro, la exposición sube, aparecen estrellas y luego la aurora. | — | | El viento baja, la música sube despacio |
| 13 | ~48 | La aurora ondula arriba; giras despacio. | N11, N12 | | |
| 14 | ~57 | Bajas la mirada a la nieve: el hielo que se intuye hacia abajo. | N13 | D8 | Crujido grave del hielo, lejano |
| 15 | ~62 | Miras atrás: la base bajo la aurora. | N14, N15 | D9 | Nota final, corte |

## Texto para la voz

```
N1   ¡Aquí la noche dura seis meses... y esta es la luz que te toca!
N2   Pero vamos desde adentro: antes de salir, te pones capa sobre capa... sobre capa.
N3   Guantes encima de los guantes, gogles, la cara tapada. ¡Ni un pedacito de piel afuera!
N4   ¿Por qué tanto? Porque allá afuera, en invierno, andan como a sesenta grados bajo cero.
N5   Abres la puerta... ¡y el frío te pega como una pared!
N6   Con este frío, la piel que dejes destapada se te congela en un par de minutos.
N7   ¿Ves esas luces rojas allá lejos? Son rojas a propósito: cualquier otra luz les estorba a los que estudian el cielo.
N8   En todo el invierno aquí viven unas cincuenta personas... ¡y nadie puede irse!
N9   Hace tanto frío que ningún avión puede aterrizar hasta que regrese el sol.
N10  Ahora haz algo... apaga tu lámpara.
     (silencio ~2.5 s: el momento)
N11  ¡Ahí está! Una aurora... cortinas verdes moviéndose encima de ti.
N12  Seis meses de noche... y de vez en cuando, el cielo te regala esto.
N13  Y ahora mira para abajo: estás parado sobre hielo de casi tres kilómetros de grueso.
N14  Y ese hielo camina: se mueve unos diez metros cada año.
N15  O sea que la base entera, con todo y tú adentro... ¡va de viaje, y nadie lo siente!
```

## Para el equipo

- **`animacion`**: lo que vende el video es el contraste **cálido adentro / negro y rojo afuera** y el momento en que
  la exposición sube y aparece la aurora. Sobre la base; ningún lugar ni secuencia de otro video. Sin VHS.
- **`sonido`**: viento fuerte y constante afuera, respiración bajo la máscara, pasos pesados en nieve; adentro,
  zumbido cálido y roce de tela. Pulso suave; en el silencio el viento baja y la música sube despacio, abierta, y sigue
  hasta el final.
- **Datos**: solo lo de `fuentes.md`.

## Tiempos reales

(Los puso `sonido`, 2026-12-03; voz Rate 1 de Qwen3-TTS, mezcla en `public/audio/pocos/noche-polar/`.)

**Duración total: 68.66 s** (fin de la voz 65.62 + 3 s).

| Frase | Inicio | Fin |
|---|---|---|
| N1 | 0.2 | 3.48 |
| N2 | 4.57 | 9.2 |
| N3 | 9.52 | 14.37 |
| N4 | 14.72 | 19.24 |
| N5 | 19.57 | 22.21 |
| N6 | 22.5 | 26.16 |
| N7 | 26.54 | 32.58 |
| N8 | 32.92 | 36.66 |
| N9 | 36.98 | 40.19 |
| N10 | 40.55 | 42.8 |
| N11 | 45.34 | 49.34 |
| N12 | 49.65 | 52.58 |
| N13 | 52.95 | 57.27 |
| N14 | 57.61 | 60.58 |
| N15 | 60.92 | 65.62 |

- **Clic de apagado del adelanto**: 3.72 s; negro hasta el **pitido de encendido** 4.32 s (el vestíbulo entra ahí; N2 empieza 4.57).
- **Puerta** (la mano baja la manija, golpe de viento): 20.10 s; sale a la noche ~21.0 s.
- **Clic de la lámpara (el momento)**: 43.10 s. **Silencio de voz**: 42.80–45.34 s (2.5 s).
- **Sellos** (palabra): D1 "seis" 1.02 s; D2 "sesenta" 17.95 s; D5 "cincuenta" 34.39 s; D8 "tres" 56.09 s; D9 "diez" 59.49 s.

