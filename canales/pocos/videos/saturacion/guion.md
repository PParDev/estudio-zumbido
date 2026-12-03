# Guion: Buzo de saturación

Lo escribe la sesión principal. Canal: `pocos`. Modo prueba. Alcanza para que `animacion` y `sonido` trabajen sin otro
documento. Voz: plancton (Qwen3-TTS local), 12 % más rápida; **los tiempos ya son los de la voz grabada**.

- **En una frase**: vives a presión dentro de un tubo en un barco, bajas en una campana al fondo negro del mar, y de
  ahí tardas más en volver a casa que un astronauta.
- **Gancho** (0–2.5 s): el fondo negro, tu lámpara, tus guantes en una válvula: "¡Estás a ciento veinte metros bajo el
  mar!".
- **Final**: salir tarda unos cinco días; de la estación espacial se puede volver en menos de cuatro horas.
- **Duración**: 88.0 s (2640 cuadros a 30 fps).
- **Fuentes**: [`fuentes.md`](fuentes.md) (hecho antes que este guion). Sellos: D1, D2, D3, D4, D13.

## Qué hay que construir

Todo con primitivas, en metros. Sin logos, letras de fabricante ni textos; solo pictogramas genéricos si hacen falta.

### Lugar 1: la cámara del barco (tubo de metal)

- **Cilindro horizontal** de ~2.3 m de diámetro y ~6 m de largo, pintado blanco hueso, con costillas, soldaduras,
  tubería de colores apagados, válvulas chicas, manómetros sin letras, un ojo de buey chico y una lámpara cálida.
- **Cuatro literas** angostas (dos por lado, colchón azul gris, cobija arrugada, cortina). Piso de rejilla.
- **Esclusa de comida**: escotilla redonda chica (~40 cm) en la pared curva, con volante; se abre y hay una charola con
  un plato y un vaso.
- **Escotilla del fondo**: redonda, ~70 cm, gruesa, abierta hacia un **túnel** corto (trompa) que lleva a la campana.
- Se siente apretado: todo está al alcance de la mano.

### Lugar 2: la campana

- Cápsula de ~1.8 m de diámetro por dentro y ~2.2 m de alto, blanca y sucia, con mangueras enrolladas, botellas
  chicas, paneles con válvulas, una banca, luz de trabajo cálida.
- **Ventana redonda** (~30 cm) por la que se ve el mar; **escotilla del piso** redonda (~70 cm), abre hacia adentro.
  Debajo está el **agua negra**, quieta, a ras del hueco, con reflejos ondulando.
- Un compañero (el que se queda en la campana): solo se ven sus botas y piernas con traje, sentado, sin cara. Opcional.

### Lugar 3: el fondo

- Oscuridad total fuera del cono de luz del casco (blanco frío, se apaga a ~5–6 m; agua verdeazul muy oscura con
  absorción: los rojos se pierden). **Nieve marina** (partículas blancas lentas) en el haz. Fondo de lodo gris con
  ondas, piedritas, alguna estrella de mar. **Burbujas** que suben con cada exhalación.
- **Estructura**: un tubo grueso (~0.6 m) apoyado en soportes, con una **válvula de volante** (~0.5 m) y bridas con
  tuercas; óxido, capa de algas, anémonas chicas.
- **La campana desde afuera**, arriba a ~8 m y atrás: cápsula en un marco, con 2–3 luces amarillas que hacen halo en el
  agua; su **cable** y tu **manguera** (haz grueso amarillo y negro) bajan en curva hasta ti.

### Tú

- Guantes gruesos gris oscuro, mangas de traje **rojo apagado con costuras negras** (sin logos), arnés negro. Manguera
  que entra por tu costado derecho. Una vez puesto el casco (33.2 en adelante) se ve apenas el **marco curvo del visor**
  en las orillas de la imagen y un reflejo tenue.
- Reusar la idea de `src/pocos/aerogenerador/escena/cuerpo.ts` v3: **los brazos salen siempre del hombro** (manga de la
  muñeca al hombro en el mundo); ninguna mano suelta, ninguna muñeca doblada raro, nada atravesando la cámara.

### Efectos

- Apagado y encendido de cámara (igual que el aerogenerador): congela 2.50 → negro hasta 3.20 → asienta a 3.8
  (arranca sobreexpuesto); congela 34.75 → negro hasta 35.30 → asienta 35.9 (arranca subexpuesto).
- Entrada al agua 48.4: imagen blanca de burbujas que se despeja hacia 49.2; desde ahí agua.
- Lámpara apagada 63.0–66.3: negro casi total; solo el resplandor muy débil de la campana arriba y atrás, y ruido
  digital de ganancia subiendo.

## Textos en imagen

- **Subtítulos** de un renglón, como el aerogenerador v3 (`palabras.json` ya viene partido).
- **OSD**: adelanto `00:52:10`; cámara desde `00:00:00`; desde 35.3 `00:31:40`; corre con el video. Pila 3, 4, 3.
- **Sellos** (arriba a la izquierda, 2.5 s, entran con la palabra):

| Sello | Número | Etiqueta | Entra | Fuente |
|---|---|---|---|---|
| S1 | `120 m` | `BAJO EL MAR` | 0.63 ("ciento") | D1 |
| S2 | `13×` | `LA PRESIÓN DE LA CALLE` | 12.2 ("trece") | D2 |
| S3 | `28 días` | `MÁXIMO ADENTRO` | 18.8 ("veintiocho") | D3 |
| S4 | `~5 días` | `PARA SALIR DE AQUÍ` | 76.0 ("cinco") | D4 |
| S5 | `< 4 h` | `DESDE LA ESTACIÓN ESPACIAL` | 80.8 ("cuatro") | D13 |

## Línea de tiempo

Voz: segundo exacto en que empieza cada frase. La cámara nunca se queda quieta más de ~2 s salvo en 63–66.

| # | Inicio | Qué se ve (cámara, manos) | Voz | Sonido |
|---|---|---|---|---|
| 1 | 0.0 | **Adelanto** (es el tramo de 59 s): fondo negro, el haz sobre la válvula, guantes en el volante, nieve marina, burbujas. | N1 0.2 | Respirador cerca, burbujas, graves. Corte a 2.5 |
| 2 | 2.5 | Apagado; encendido 3.2. | — | Clic 2.5, pitido 2.85 |
| 3 | 3.2 | **Cámara.** Acostado en la litera: ves el colchón de arriba a 40 cm; a 5.5 giras y te sientas: el tubo entero con las literas. | N2 3.3 ("este tubo de metal" 7.3–8.2) | Ventilación, zumbido, roce de cobija |
| 4 | 8.5 | Te paras agachado; tu guante… tu mano (guante ligero) toca la pared curva y un manómetro que ves de cerca a 11.5–13.7. | N3 8.5 ("trece" 12.2) | Palmadas en metal, siseo de gas |
| 5 | 14.0 | Recorres el tubo mirando las literas; en la pared, rayitas de lápiz que cuentan días (28, grupos de 5), de cerca a 17–19.8. | N4 14.1 ("veintiocho" 18.8) | Pasos en rejilla, crujido |
| 6 | 20.0 | La **esclusa de comida**: mano gira el volante (20.6), abre (21.5) y saca la charola (22.5–24). | N5 20.1 ("puertita" 22.0) | Siseo, volante, puerta, charola |
| 7 | 25.0 | Vas hacia la escotilla del fondo; a 27.5 volteas al ojo de buey: afuera, la silueta de alguien del barco que saluda (sin cara). | N6 25.2 ("caricatura" 27.7); parloteo de helio 28.2–29.3 | Voz de helio sin palabras |
| 8 | 29.3 | Cruzas la escotilla (30.5–31.6, manos en el aro), túnel, entras a la campana (32.1). A 33.2 el casco baja sobre la cámara: aparece el marco del visor y se aprieta con un golpe. | N7 29.4 ("escotilla" 30.9, "campana" 32.1, "casco" 33.2, "abajo" 34.1) | Roce, aro de metal, casco, respirador encendido |
| 9 | 34.75 | Apagado; encendido 35.3. | — | Clic 34.75, pitido 35.0 |
| 10 | 35.3 | **Bajando.** Cerca de la ventana redonda: agua azul clara que pasa a azul (37.1), azul oscuro (37.9) y negro (38.9); burbujas que suben. Vaivén suave. | N8 35.4 | Cable, agua sorda, crujidos de presión |
| 11 | 39.6 | Bajas la mirada; mano suelta los seguros (40.3) y levanta la **escotilla del piso** (40.9–41.9): agua negra a ras que no entra, ondula. A 44 la mano toca el agua y hace ondas. | N9 39.9 ("piso" 41.4, "no se mete" 42.3–43) | Seguros, escotilla pesada, chapoteo |
| 12 | 46.2 | Te sientas en la orilla: botas/piernas hacia el agua; **te dejas caer** 48.2; entrada 48.4. | N10 46.3 ("agua" 48.2) | Zambullida 48.4, mundo sordo |
| 13 | 49.0 | Bajo el agua: miras arriba la campana con sus luces (49.2–51.5); miras tu brazo, vapor de agua tibia que sale del puño del traje (51–52.5); sigues la **manguera** con la mano hasta la campana (53–56). | N11 49.2 ("caliente" 51.3, "manguera" 53.8); N12 54.6 | Respirador, burbujas, siseo |
| 14 | 56.5 | Bajas al fondo: aparece el lodo, el tubo con la válvula. | (N12 termina 58.1) N13 58.5 | Botas en lodo |
| 15 | 59.0 | Manos en el volante de la válvula, giran (59.5–62); lo demás es negro. | N13 hasta 61.8; N14 62.1 | Volante que rechina |
| 16 | 63.0 | Mano a la lámpara del casco: **se apaga** a 63.0. Negro. | *silencio 62.9–64.2*; N15 64.2 | Clic; todo baja; solo respiración y latido |
| 17 | 66.3 | **Se prende**: de golpe, un pez chico frente a ti que huye (susto tierno, no terror). Sigues girando la válvula. | N16 66.5 | Clic, aleteo, volante |
| 18 | 69.6 | Miras hacia arriba: la campana y sus luces chiquitas, la manguera que sube; intentas un paso hacia arriba, la mano en la manguera. | N17 69.8 ("cinco" 76.0) | Respirador |
| 19 | 77.0 | Sentado en el tubo, miras al frente y arriba; la luz tiembla; burbujas hacia la campana. Entre la nieve marina un punto brillante cruza despacio como satélite (una medusa diminuta bioluminiscente). | N18 77.0 ("cuatro" 80.8) | Graves, medusa = una nota |
| 20 | 81.6 | Plano final hacia arriba: la campana a lo lejos, tú abajo en lo negro; la cámara se aleja hundiéndose apenas. Corte a negro 88.0. | N19 81.8 (fin 86.85) | Nota sostenida, corte |

## Texto para la voz

```
N1   0.20  ¡Estás a ciento veinte metros bajo el mar!
N2   3.30  Pero para entender cómo llegaste, hay que volver al barco: ¡llevas días viviendo en este tubo de metal!
N3   8.50  Y no es castigo. Es que aquí adentro ya tienes la presión del fondo: ¡trece veces la de la calle!
N4  14.10  Así te descomprimes una sola vez, hasta el final. Mientras, vives aquí... ¡hasta veintiocho días!
N5  20.10  ¿La comida? Te la pasan por esa puertita. ¡Y hay buzos que dicen que no sabe a nada!
N6  25.20  Ah, y como respiras helio... ¡hablas como caricatura!
N7  29.40  Pero ya te toca: cruzas la escotilla, te metes a la campana, te pones el casco, ¡y para abajo!
N8  35.40  Por la ventana, el mar se va poniendo azul... azul oscuro... ¡y negro!
N9  39.90  Y fíjate en esto: abres el piso, ¡y el agua no se mete! Es que el gas de adentro la empuja con la misma fuerza.
N10 46.30  Así que, sin pensarlo mucho... ¡al agua!
N11 49.20  Está helada, pero por tu traje corre agua caliente. ¡Te llega desde el barco, por esta manguera!
N12 54.60  Por aquí también te llega lo que respiras, así que... ¡cuídala mucho!
N13 58.50  Y acá no hay sol: solo existe lo que alcanza a alumbrar tu lámpara.
N14 62.10  ¿Y si la apagas?
N15 64.20  ¡Nada! No se ve absolutamente nada.
N16 66.50  Pues así se trabaja, ¡en turnos de hasta ocho horas!
N17 69.80  ¿Y si ya te quieres ir a tu casa? ¡No se puede! Hay que bajarte la presión poquito a poquito, y eso tarda... ¡unos cinco días!
N18 77.00  ¿Sabes en cuánto puede volver una nave de la estación espacial? ¡En menos de cuatro horas!
N19 81.80  O sea que tu barco está ahí nomás, a ciento veinte metros... ¡y un astronauta regresa antes que tú!
```

## Para el equipo

- **`animacion`**: lo que vende el video es el contraste: tubo cálido y apretado → campana → negro inmenso con un cono
  de luz. Motor copiado de `src/pocos/aerogenerador/` (no tocarlo). Sin VHS. Asombro, no terror.
- **`sonido`**: pulso de 120 BPM como el aerogenerador v3, más grave y submarino desde 48.4; casi se apaga en 63.0–66.3.
- **Datos**: solo lo de `fuentes.md`.

## Cambios al construir (2026-12-02)

- 82–88: en vez de quedarse quieto, subes por la manguera hasta cerca de la campana (final con más movimiento).
- 63.0–66.3: negro sin ganancia automática, para que "no se ve absolutamente nada" sea cierto en pantalla.
- Sin compañero en la campana; el casco baja sin manos; la mano sale de cuadro al apagar la lámpara.
