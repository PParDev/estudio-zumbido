# Guion: Bajar a la mina más honda

Lo escribe la sesión principal (2026-12-03). Canal: `pocos`. Modo prueba. **Primer video hecho completo sobre la base**
`src/pocos/_base/` (prueba de ahorro). Alcanza para que `animacion` y `sonido` trabajen sin otro documento. Voz:
plancton (Qwen3-TTS local), 12 % más rápida. **Los tiempos de abajo son estimados**: `sonido` pone los reales en
"Tiempos reales" y en `public/audio/pocos/mina/palabras.json`, y la imagen se ajusta a esos.

- **En una frase**: bajas en una jaula casi cuatro kilómetros, caminas por el túnel hasta el frente, la roca está a
  más de cincuenta grados, y lo único que te deja trabajar ahí es hielo que hacen allá arriba.
- **Gancho** (0–3 s): el frente, techo bajo de roca mojada, tu guante sobre la roca, vaho en el haz de tu lámpara:
  "¡Estás casi a cuatro kilómetros bajo tierra... y aquí la roca está caliente!".
- **Final**: el aire frío que te salva es hielo: unas cinco mil toneladas al día, hechas en la superficie.
- **Duración**: ~80 s (la fija la voz: fin de la voz + 3 s).
- **Fuentes**: [`fuentes.md`](fuentes.md). Sellos: D1, D2, D5, D8.
- **Composición**: `PocosMina` (1080 × 1920, 30 fps) en `src/pocos/mina/`. Audio en `public/audio/pocos/mina/`.

## Qué hay que construir

Todo con primitivas, en metros, sobre `src/pocos/_base/`. Sin logos, letras ni números de nivel; sin caras. Asombro,
no terror: el lugar es duro pero ordenado y bien alumbrado donde hay gente.

### Lugar 1: arriba, la boca del tiro (3.6–10 s)

- Plataforma de acero con piso `antiderrapante`, barandal amarillo apagado, focos de trabajo blancos colgados, de
  noche (lo de afuera negro). Al frente, la **jaula**: caja de acero de ~1.5 × 3 m y ~2.5 m de alto, paredes de malla,
  **reja corrediza** de malla al frente, abierta. Cables gruesos que suben a lo oscuro. Abajo de la jaula, el hueco
  negro del tiro.
- Entras a la jaula (dos o tres pasos), la reja se cierra frente a ti.

### Lugar 2: la jaula bajando por el tiro (10–27 s)

- Desde adentro: la malla al frente y a los lados; tu mano agarrada de un pasamanos de la jaula.
- Afuera de la malla, la **pared del tiro** (roca y concreto, con guías de acero verticales y tubos) **sube rápido** en
  la luz de la jaula (un foco en el techo de la jaula). Se pierde arriba y abajo en negro.
- Cada tanto pasa una **estación de nivel**: una abertura iluminada (luz cálida, túnel que se va) que cruza el cuadro
  de abajo hacia arriba en ~0.3 s. Unas 4–6 en el tramo, cada vez más calientes de color.
- Vibración fuerte y continua (temblor de cabeza), sacudidas de la malla.
- Al final frena (desacelera en ~1.5 s) y se detiene frente a una estación: la reja se abre.

### Lugar 3: la galería (27–40 s)

- Túnel de ~3.5 m de ancho y ~3.2 m de alto, roca gris café con malla de acero y pernos en el techo, piso de tierra
  húmeda con **dos rieles** angostos. Un **tubo de ventilación** grande (~0.8 m, flexible, gris o naranja apagado)
  colgado del techo y dos tubos de agua en la pared. **Focos cada ~10 m** (luz blanca cálida) y entre uno y otro, solo
  tu lámpara del casco. Algún carro de mina vacío a un lado (caja de acero sobre ruedas).
- Caminas (cabeceo de pasos). Al final el túnel se hace más chico: el techo baja a ~1.8 m.

### Lugar 4: el frente (40–80 s y el adelanto)

- Lugar apretado, techo de roca a ~1.6–1.8 m, roca **oscura, mojada, brillante** con vetas claras; puntales de
  acero o madera entre piso y techo; agua que gotea; vaho/bruma en el haz de la lámpara.
- La luz es casi solo la de tu casco (cono blanco) y un foco de cable más atrás.
- Un **enfriador de aire**: caja metálica con boca de tubo que sopla un chorro con **neblina fría** (partículas
  blancas que salen y se deshacen), a la altura del pecho, a tu derecha.

### Manos y cuerpo

- Guantes de trabajo, mangas de overol naranja apagado con franja reflejante gris (genérico, sin marcas).
- Clave fuerte 1: en la jaula, la mano derecha agarrada del pasamanos todo el descenso.
- Clave fuerte 2: "Pon la mano": el guante **se apoya en la roca** del frente y se queda (en el adelanto igual).
- Clave fuerte 3: "Siente eso": la mano izquierda **frente al chorro frío**, los dedos abiertos, la neblina pasa entre
  ellos.

## Textos en imagen

Subtítulos palabra por palabra (los da la base). Sellos:

| Sello | Número | Unidad | Etiqueta | Entra con la palabra |
|---|---|---|---|---|
| D1 | `4` | `km` | `CASI · BAJO TIERRA` | "cuatro" de N1 |
| D2 | `+40` | `km/h` | `LA JAULA` | "cuarenta" de N4 |
| D5 | `+50` | `°C` | `LA ROCA` | "cincuenta" de N12 |
| D8 | `5000` | `t` | `HIELO AL DÍA` | "cinco" de N16 |

## Línea de tiempo (estimada)

| # | Inicio | Qué se ve (cámara, manos) | Voz | Sello | Sonido |
|---|---|---|---|---|---|
| 1 | 0.0 | **Adelanto**: el frente. Guante sobre la roca mojada, vaho en el haz, miras arriba al techo bajo. | N1 0.2 | D1 | Goteo, zumbido del enfriador |
| 2 | ~3.0 | Clic de apagado, negro. | — | | Clic de cámara |
| 3 | ~3.6 | Enciende arriba, sobreexpuesto por los focos; asienta. Frente a ti la jaula con la reja abierta. | N2 3.8 | | Pitido; zumbido de la máquina del tiro, viento |
| 4 | 6.5 | Entras; la reja se cierra frente a ti; la mano derecha al pasamanos. | N3 7.1 | | Reja de malla, campana (dos toques), cables |
| 5 | 9.5 | **Cae**: la pared del tiro sube rápido afuera de la malla; temblor. | N4 10.8 | D2 | Aire que corre, malla que vibra, rugido de cables |
| 6 | 15.5 | Pasan estaciones de nivel iluminadas, cada vez más cálidas. | N5, N6 | | Cada estación = un "whoosh" |
| 7 | 23.0 | Sigue bajando; la luz de la jaula se pone más cálida y aparece un poco de vaho. | N7 | | |
| 8 | 27.0 | Frena, se detiene en una estación; la reja se abre; sales al túnel. | N8 | | Frenado, reja |
| 9 | 30.0 | Caminas por la galería: rieles, focos que pasan, tubo de ventilación arriba (lo miras cuando se nombra), rieles abajo (los miras). | N9, N10 | | Pasos en tierra húmeda, ventilador lejano |
| 10 | 40.0 | El techo baja, entras al frente; todo se aprieta; vaho. | N11 | | Pasos, goteo |
| 11 | 44.0 | "Pon la mano": el guante se apoya en la roca y se queda. | N12 | D5 | Guante en roca mojada |
| 12 | 47.5 | La lámpara recorre el techo de roca a un palmo de tu casco. | N13 | | |
| 13 | ~51 | **El momento** (silencio de voz ~2.5 s): quieto, la lámpara sobre la roca brillante, una gota cae en el haz. | — | | Goteo, crujido de roca, la música sube |
| 14 | ~54 | Giras a la derecha: el enfriador; la mano izquierda frente al chorro con neblina. | N14 | | Siseo del aire frío |
| 15 | ~58 | Miras el tubo que sube por el techo hacia atrás, hacia arriba. | N15, N16 | D8 | |
| 16 | ~66 | Vuelves al frente con la mano en el chorro; la neblina pasa por la lámpara. Corte a negro al final. | N17 | | Nota final, corte |

## Texto para la voz

```
N1   ¡Estás casi a cuatro kilómetros bajo tierra... y aquí la roca está caliente!
N2   Pero vamos desde arriba: esta jaula de metal es tu elevador.
N3   Cierran la reja, suena la campana... ¡y se te va el estómago!
N4   ¡Bajas a más de cuarenta kilómetros por hora, por un hoyo de roca que no ves dónde termina!
N5   ¿Ves esas luces que pasan? Son otros niveles de la mina... ¡como un edificio de cabeza!
N6   ¿Y los oídos? Se te tapan como en el avión... pero aquí es de bajada.
N7   Y fíjate: mientras más bajas, más caliente se pone el aire. ¡Nomás de bajar, se aprieta y se calienta!
N8   Ya llegaste. Abren la reja y ahora toca caminar... ¡y caminar!
N9   Aquí no hay día ni noche: solo tu lámpara y los focos del túnel.
N10  Ese tubo del techo te trae aire. Y por estos rieles sale la roca con el oro.
N11  Y conforme te acercas al frente, el techo baja, todo se aprieta... ¡y el calor te pega de lleno!
N12  Pon la mano. ¡Esta roca está a más de cincuenta grados!
N13  Y no es ninguna máquina: es el calor de la Tierra. Mientras más hondo, más caliente.
     (silencio ~2.5 s: el momento)
N14  ¿Y cómo aguanta alguien aquí? Siente eso... ese aire frío.
N15  ¡Viene de hielo! Lo hacen allá arriba, en la superficie, y lo dejan caer por tubos hasta acá abajo.
N16  ¡Unas cinco mil toneladas de hielo al día!
N17  O sea que, para que tú trabajes en el lugar más caliente de tu vida... ¡allá arriba alguien está haciendo hielo todo el día!
```

## Para el equipo

- **`animacion`**: lo que vende el video es la caída (la pared que sube y las estaciones que pasan) y el contraste
  calor/frío del frente. Sobre la base; ningún lugar ni secuencia de otro video. Sin VHS.
- **`sonido`**: pulso de 120 BPM grave; en la jaula sube la tensión con el rugido; casi se apaga en el silencio del
  momento y vuelve con el aire frío. Ambiente cercano: respiración algo agitada por el calor en el frente.
- **Datos**: solo lo de `fuentes.md`.

## Tiempos reales

(Los pone `sonido`.)

Medidos el 2026-12-03 (voz plancton Qwen, 12 % más rápida, `public/audio/pocos/mina/palabras.json`). Los tiempos de la historia empiezan en 0 con N1. **Duración total: 81.06 s** (fin de N17 78.02 + 3 s).

| # | Inicio | Fin | | # | Inicio | Fin |
|---|---|---|---|---|---|---|
| N1 | 0.20 | 3.70 | | N10 | 39.64 | 44.08 |
| N2 | 4.78 | 8.06 | | N11 | 44.41 | 49.48 |
| N3 | 8.37 | 11.48 | | N12 | 49.79 | 52.56 |
| N4 | 11.84 | 16.15 | | N13 | 52.92 | 57.80 |
| N5 | 16.48 | 21.31 | | **silencio (el momento)** | 57.84 | 60.34 |
| N6 | 21.61 | 25.18 | | N14 | 60.34 | 63.48 |
| N7 | 25.55 | 31.52 | | N15 | 63.81 | 69.50 |
| N8 | 31.86 | 35.69 | | N16 | 69.81 | 71.76 |
| N9 | 36.00 | 39.29 | | N17 | 72.09 | 78.02 |

- Clic de apagado del adelanto: **3.93 s**; negro hasta el pitido de encendido: **4.53 s** (N2 entra a 4.78).
- Sellos: **D1** "cuatro" a 0.80 s; **D2** "cuarenta" a 12.66 s; **D5** "cincuenta" a 51.67 s; **D8** "cinco" a 70.03 s.
- Sonido: en el silencio la música casi se apaga y solo sube un latido grave cada vez más seguido; la música vuelve con "aire frío" (N14, 60.34 s).
