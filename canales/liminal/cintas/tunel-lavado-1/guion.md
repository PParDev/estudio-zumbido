# Túnel de lavado · Parte 1 de 3

Primera historia en tres partes (2026-12-10). Autolavado de túnel en una gasolinera de carretera, 2:17 a. m. Grabado
con videocámara de los 90 desde el asiento del conductor. **Pantalla completa 9:16** (1080×1920, 30 fps), **~88 s**
(el largo final lo fija `palabras.json`). Narrador en segunda persona (Mem con Qwen), karaoke arriba con la **palabra
fuerte en negritas** (marcada abajo con `**`).

**La prueba imposible**: el **parcial del odómetro**. El túnel mide treinta metros; lo viste desde afuera. El coche va
en la banda, en neutral, y el parcial no deja de subir: 300 metros, 2 km, 10, 40.
**La amenaza que no se puede mirar**: algo baja al techo del coche y camina. Desde adentro solo se ve **el forro del
techo hundiéndose** con cada paso. Nunca se ve qué es.
**Sin hoja de reglas**: solo el letrero de instrucciones del autolavado, que es lo normal en uno. Al final, el letrero
del túnel lo contradice.

## La historia completa (para que el final ya exista)

- **Parte 1 (esta)**: entras, el parcial sube imposible, algo camina en el techo, todo se detiene, tocan tres veces y
  el letrero del túnel pide **"ABRA LAS PUERTAS"**. Tu seguro empieza a subirse solo.
- **Parte 2**: retoma en el mismo segundo. Detienes el seguro con el dedo. Lo del techo baja y rodea el coche: solo se
  ven, a través de la espuma, manos que se apoyan en los vidrios, una por una. La banda vuelve a andar y adelante
  aparece **otro coche detenido en la banda, con las puertas abiertas**, por dentro mojado y vacío; en su tablero, una
  videocámara con el foquito de REC prendido; su parcial marca 40.0. Final: la puerta del copiloto, la que no tiene
  seguro, se abre un dedo.
- **Parte 3** (final cerrado; cambiado el 2026-12-12 para ir con lo decidido de la Administración): el panel te
  ofrece la salida si pones drive; es mentira, la salida se aleja. Te salvas **haciendo lo que decía el letrero de la
  entrada** y la banda te saca a la gasolinera: el reloj marca las 2:21, cuatro minutos, como decía el ticket; el
  parcial, 112.6. Bajas y grabas el coche: limpio. Último giro: en el techo hay pisadas de espuma que bajan por el
  parabrisas hasta la puerta del copiloto, que no cerró del todo. El asiento está mojado. Ya no viene en el techo.

## Lo que hay que construir

- **La gasolinera de noche** (solo al inicio, 4–20 s): islas de bombas genéricas sin marca, techo con lámparas,
  carretera negra al fondo. A un lado, la **entrada del túnel de lavado**: nave larga de lámina blanca, cortina de
  tiras de plástico en la entrada, luz fluorescente adentro. Junto, un **kiosco de pago** con pantalla verde que imprime
  ticket.
- **El ticket** (se ve de cerca 10–12 s): `AUTOLAVADO · TÚNEL 1 / LAVADO COMPLETO / DURACIÓN 4 MIN / $35.00 / 02:17`.
- **El letrero de entrada** (texto abajo), lámina esmaltada amarilla, legible.
- **El coche por dentro** (casi toda la cinta): sedán de los 90 genérico, vista desde el asiento del conductor con la
  videocámara en mano. Tablero con **odómetro mecánico** y **parcial de tambores** que giran (cuatro cifras con
  decimal, `000.0`), botón para ponerlo en cero, reloj digital verde (`2:17`). Volante, palanca, **seguros de botón**
  en las puertas (el del conductor se ve en cuadro cuando la cámara gira a la izquierda). **Forro del techo** de tela
  gris que se hunde con cada paso (deformación local animada).
- **El túnel**: paredes de lámina, rieles, **cepillos giratorios** (cilindros verticales y uno horizontal que pasa por
  encima), chorros de agua, arcos de secado. **Más largo de lo que se vio desde afuera**: cuando la espuma se aclara,
  las luces del techo siguen y siguen hasta perderse.
- **La espuma**: capa sobre el parabrisas y las ventanas (blanca, densa, escurre); tapa casi todo lo de afuera.
- **El panel del túnel**: tira de LED roja sobre el carril, al frente: `JABÓN`, `CEPILLOS`, `ENJUAGUE`, `CERA`,
  `SECADO`, y al final `LAVADO DE INTERIORES` → `ABRA LAS PUERTAS`.
- **Detalle escondido** (38.0–38.8 s, sin narrar): placa de inspección atornillada en la pared del túnel, se lee unos
  cuadros cuando la espuma se aclara: `REVISADO · TRAMO 7 DE 40 — La Administración`.

## Letrero de entrada (texto tal cual)

```
AUTOLAVADO · TÚNEL 1
Formato MT-03 · Rev. 4

PONGA NEUTRAL
SUELTE EL VOLANTE
NO FRENE
NO ABRA LAS PUERTAS

Que tenga buen viaje.
— La Administración
```

## Línea de tiempo (segundos del video; se ajusta a `palabras.json`)

| Tramo | Qué se ve | Narrador (N#: inicio, texto) | Sonido |
|---|---|---|---|
| 0.0–3.0 | **Adelanto**: el parcial de cerca, los tambores pasan de `39.9` a `40.0`; golpe; la cámara sube al forro del techo, hundido justo arriba | N0 0.3 "**Cuarenta** kilómetros. Y no has salido." | Golpe sordo en el techo, agua escurriendo |
| 3.0–4.0 | **Rebobinado** (REW, ◀◀) | | Clac y motor de rebobinado |
| 4.0–12.0 | Gasolinera vacía por el parabrisas; avanzas hacia el túnel; kiosco; sale el ticket y lo grabas | N1 4.4 "Son las dos **diecisiete**." · N2 6.6 "Llevas seis horas **manejando**." · N3 8.6 "El coche es pura **tierra**." · N4 10.4 "**Cuatro** minutos, dice el ticket." | Motor en ralentí, zumbido de lámparas, impresora del kiosco |
| 12.0–20.0 | El letrero de entrada, de frente, legible; luego la cortina de tiras; el coche entra a la banda (sacudida) | (calla 12.0–15.5 mientras se lee) N5 15.8 "**Neutral**. Sueltas el volante." · N6 18.2 "La banda te **jala**." | Clanc de la banda, tiras de plástico sobre el coche |
| 20.0–27.0 | Agua en el parabrisas; luego la espuma lo cubre todo; bajas la cámara al tablero y pones el parcial en `000.0` | N7 21.0 "Pones el parcial en **cero**." · N8 23.0 "Costumbre de **carretera**." · N9 25.2 "Afuera, todo es **espuma**." | Chorros, espuma contra el vidrio |
| 27.0–35.0 | Pasan los cepillos (ruido fuerte, sombras en la espuma); panel `CEPILLOS`; el parcial marca `000.3` | N10 28.4 "El túnel mide **treinta** metros." · N11 30.8 "Lo viste desde **afuera**." · N12 33.0 "El parcial marca **trescientos**." | Cepillos golpeando la lámina |
| 35.0–43.0 | La espuma se aclara: el túnel sigue y sigue, luces hasta perderse; **detalle escondido** a 38.0–38.8; panel `ENJUAGUE`, `CERA`, `SECADO`… y otra vez `JABÓN`; parcial `002.4` | N13 36.0 "Se acaba el **enjuague**." · N14 39.0 "Y vuelve el **jabón**." · N15 41.4 "Dos **kilómetros**." | Secadores, luego chorros otra vez |
| 43.0–52.0 | **Golpe en el techo.** Quietud. Otro golpe, atrás. Pasos que van hacia el frente; la cámara sube: el forro se hunde con cada paso | (calla 43.0–46.0) N16 46.2 "Algo bajó al **techo**." · N17 48.6 "**Camina**." · N18 50.0 "Hacia el **frente**." | Pasos pesados y mojados sobre la lámina del coche |
| 52.0–60.0 | Los pasos se detienen; el hundido queda justo arriba de la cámara; bajas al tablero: el parcial corre rápido | N19 53.0 "Se detiene arriba de **ti**." · N20 55.6 "El parcial no **para**." · N21 57.8 "**Diez** kilómetros." | Tu respiración, tambores del parcial girando |
| 60.0–68.0 | Bajas tu seguro con el pulgar, luego los de atrás estirándote; el letrero de entrada en tu cabeza (no se vuelve a ver) | N22 60.5 "Bajas los **seguros**." · N23 62.8 "El letrero pedía una sola **cosa**." · N24 65.4 "No abras las **puertas**." | Clic de cada seguro |
| 68.0–76.0 | Se detienen los cepillos, el agua, la banda. Solo el motor. La espuma escurre despacio. El parcial llega a `039.9` | N25 69.5 "Todo se **detiene**." · N26 71.6 "Hasta los **cepillos**." · (silencio 73.0–76.0) | Silencio, motor en ralentí, techo que cruje |
| 76.0–84.0 | **Tres golpes** en el techo, espaciados. Al frente, a través de la espuma, el panel cambia: `LAVADO DE INTERIORES`… `ABRA LAS PUERTAS`. El parcial pasa a `040.0` (el encuadre del adelanto) | N27 77.8 "Tocan. **Tres** veces." · N28 80.0 "Con **educación**." · N29 82.0 "El letrero ya dice **otra** cosa." | Tres golpes, zumbido del panel |
| 84.0–87.5 | La cámara gira a tu puerta: **el botón del seguro sube solo**, despacio, un centímetro | N30 84.6 "Y tu seguro se está **subiendo**." | Roce del seguro, nada más |
| 87.5–88.5 | REC se apaga: ruido y negro | | Clac de la videocámara |

**OSD**: REC, pila, hora 02:17 → 02:21 en la gasolinera y luego **se queda en 02:21** el resto de la cinta (la hora no
avanza dentro del túnel; nadie lo dice), fecha 22.08.97, `CINTA 1/3` junto a la fecha. **Título de cámara** a 4.2–6.5:
"TÚNEL DE LAVADO".

## Narrador: texto para la voz

Igual que el texto de la tabla, sin los `**`. Rate 0 (si alguna no cabe, Rate 1–2). Nunca encima de los tres golpes
ni de los silencios de 43.0–46.0 y 73.0–76.0.

## Para publicar

- Título: `Llevas 40 km dentro de un autolavado de 30 metros (Parte 1)`
- Comentario fijado: "¿Alguien alcanzó a leer la placa de la pared?"
- Pista de la Administración: el túnel tiene 40 tramos (anotada en `cintas/administracion.md`).
