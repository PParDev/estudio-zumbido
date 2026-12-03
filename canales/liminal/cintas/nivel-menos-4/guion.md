# Nivel −4 (prueba, modo ahorro)

Estacionamiento subterráneo, 23:03. Grabado con videocámara de los 90. **Pantalla completa 9:16** (1080×1920, 30 fps),
**88.5 s** (2655 cuadros). Narrador en segunda persona (Mem con Qwen), karaoke arriba. Sin pulir: es una prueba.

**La idea**: el cajero dice que ya pagaste y a qué hora sales. Obedecer la regla 2 (seguir las flechas) te lleva a
romper la 3 (no acercarte al segundo coche). Tu coche está en cada nivel, cada vez más viejo, y en el último hay alguien
al volante. Las llaves las traes tú. A la hora del boleto, el coche arranca solo.

## Lo que hay que construir

- **Un solo nivel** de ~16 × 34 m, techo bajo (2.4 m), columnas de concreto con franja oscura, cajones pintados, piso
  de concreto pulido, tubos en el techo y lámparas fluorescentes planas. Se reutiliza en −2, −3 y −4 cambiando: el
  número pintado en la columna, la luz, el polvo del coche y la flecha.
- **El −1**: un rincón del mismo nivel con el **cajero de pago** (gabinete gris con pantalla, ranura y hoja pegada).
- **Pantalla del cajero**: letras de terminal. Antes: `INSERTE SU BOLETO`. Desde 12.2: `USTED YA PAGÓ` y abajo
  `SALIDA 23:06`.
- **Flecha de SALIDA**: letrero colgado con flecha hacia abajo, encendido en **verde** (único color saturado de la cinta
  hasta 66 s). Está en −1, −2 y −3. En −4 no hay.
- **Tu coche**: sedán cuadrado de los 90, gris, sin marca ni logo, con un golpe en la puerta del conductor y la placa
  `ZMB-2306`. Siempre en el mismo cajón, al fondo. −2: limpio. −3: cubierto de polvo, llantas bajas. −4: lejos, polvoso.
- **La luz de adentro** del coche (−4): amarilla tenue; se prende sola a 66.0. **Alguien** al volante: silueta oscura,
  quieta, sin cara, siempre lejos (nunca ocupa más de ~8 % del alto del cuadro).
- **Cambios de nivel**: desgarro de tracking de 0.4 s (38.6, 48.0, 58.2).
- **−4**: solo funcionan 4 lámparas; se apagan una por una hacia ti (76.4, 76.8, 77.2, 77.6). Queda la luz del coche.

## Hoja de reglas (texto tal cual, pegada al cajero)

```
AVISO A LOS USUARIOS
Formato MT-15 · Rev. 1

1. Conserve su boleto.
2. Siga siempre las flechas.
3. Si encuentra su vehículo dos veces,
   no se acerque al segundo.

Gracias por su visita.
— La Administración
```

## Línea de tiempo (segundos del video)

| Tramo | Qué se ve (videocámara) | Narrador (N#: inicio, texto) | Sonido |
|---|---|---|---|
| 0.0–3.0 | **Adelanto**: −4 a oscuras; el coche al fondo con la luz de adentro prendida y Alguien al volante | N0 0.3 "Las llaves están en tu bolsillo." | Zumbido bajo, llaves que tintinean (2.3) |
| 3.0–4.0 | **Rebobinado** (REW, ◀◀) | | Clac y motor de rebobinado |
| 4.0–11.0 | −1: caminas entre columnas hacia el cajero | N1 4.4 "Son las once con tres de la noche." · N2 7.0 "Bajas por tu coche." · N3 8.9 "No queda nadie más." | Pasos con eco, zumbido, ventilación |
| 11.0–20.8 | La pantalla del cajero, de cerca | N4 11.3 "Metes el boleto." · N5 13.3 "Usted ya pagó, dice la pantalla." · N6 16.0 "Tú no has pagado nada." · N7 18.3 "Salida: veintitrés cero seis." | Boleto que entra (12.0), bip (12.2) |
| 21.0–32.0 | La hoja de reglas, de frente, legible | N8 21.4 "Uno. Conserve su boleto." · N9 24.0 "Dos. Siga siempre las flechas." · N10 26.8 "Tres. Si encuentra su vehículo dos veces," · N11 29.7 "no se acerque al segundo." | |
| 32.0–38.6 | La flecha verde de SALIDA; bajas hacia donde apunta | N12 32.4 "Sigues la flecha de salida." · N13 34.9 "Apunta hacia abajo." | Pasos, zumbido eléctrico del letrero |
| 38.6–39.0 | Desgarro | | Ruido de tracking |
| 39.0–48.0 | −2: el coche limpio en su cajón; te acercas a la puerta; al final, la flecha | N14 39.4 "Menos dos. Ahí está tu coche." · N15 42.4 "Metes la llave." · N16 44.3 "No entra." · N17 45.6 "Y la flecha sigue hacia abajo." | Llave que raspa (43.6) |
| 48.0–48.4 | Desgarro | | Ruido de tracking |
| 48.4–58.2 | −3: el mismo coche, el mismo cajón, cubierto de polvo; no te acercas (5 m); zoom a la placa y al golpe | N18 48.8 "Menos tres." · N19 50.6 "Tu coche. Otra vez." · N20 53.0 "Con años de polvo encima." · N21 55.4 "Tus placas. Tu golpe en la puerta." | El zumbido baja, una gota |
| 58.2–58.6 | Desgarro | | Ruido de tracking |
| 58.6–69.0 | −4: casi a oscuras; el coche al fondo. A 66.0 se prende la luz de adentro; zoom lento | N22 59.0 "Menos cuatro." · N23 61.0 "Aquí ya no hay flechas." · N24 63.6 "Solo tu coche, al fondo." · (calla 65.6–68.9) | Clic de la luz (66.0), todo lo demás baja |
| 69.0–76.4 | El encuadre del adelanto: Alguien al volante, lejos, quieto | N25 69.0 "Hay alguien al volante." · N26 71.6 "No te mira." · N27 73.6 "Las llaves están en tu bolsillo." | Llaves que tintinean (75.6) |
| 76.4–80.0 | Las lámparas se apagan una por una hacia ti; queda la luz del coche. Arranque a 78.4, motor encendido a 79.2 | (calla) | Cuatro golpes de balastro, silencio 77.8–78.4, marcha, motor |
| 80.0–87.2 | El coche con motor encendido; a 84.8 se prenden los faros hacia ti y la exposición se va a blanco poco a poco | N28 80.6 "Son las veintitrés cero seis." · N29 83.2 "Tu coche ya va a salir." · N30 85.4 "Y alguien ya pagó por ti." | Motor en ralentí; a 86.9 mete velocidad |
| 87.2–88.5 | REC se apaga: ruido y negro | | Clac de la videocámara (87.2), cero desde 87.4 |

**OSD**: REC, pila, 23:03 → 23:04 (39.0) → 23:05 (58.6) → 23:06 (80.0), fecha 09.11.97. En el adelanto, 23:05.
**Título de cámara** a 4.2–6.5: "NIVEL −4". **Al final** (87.6–88.5) en el OSD, letra chica: "PARTE 1".

## Narrador

Texto de la tabla, voz Mem con Qwen (`public/audio/liminal/nivel-menos-4/voz-nivel.json`). Nunca encima del rebobinado,
los desgarros ni el silencio de 77.8–78.4.
