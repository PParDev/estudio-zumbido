# Cliente detrás (prueba, modo ahorro)

Tienda de conveniencia 24 horas, 3:41 a. m. Grabado con videocámara de los 90. **Pantalla completa 9:16** (1080×1920,
30 fps), **85.0 s**. Narrador en segunda persona (voz de Windows Sabina), karaoke arriba. Sin pulir: es una prueba.

**La idea**: la amenaza solo existe en el monitor de seguridad junto a la caja. Tu videocámara y tus ojos nunca la
ven. La regla te prohíbe voltear para comprobarlo. Al final, el monitor enseña a alguien con tu chamarra saliendo de
la tienda… y tú sigues adentro.

## Lo que hay que construir

- **La tienda**: un cuarto de ~12 × 8 m, plafón con lámparas fluorescentes, piso de loseta clara. Puerta automática de
  vidrio al frente (afuera: noche, negro). 3 pasillos de anaqueles bajos con productos genéricos (cajas de colores
  apagados, sin marcas). Al fondo, refrigeradores con puertas de vidrio iluminadas. Mostrador con caja registradora a la
  derecha de la entrada.
- **La hoja de reglas** pegada en el mostrador (texto abajo), papel amarillento, legible.
- **El monitor de seguridad** sobre el mostrador: tele CRT chica. Muestra **una cámara a la vez**, con la etiqueta
  "CAM 1"… "CAM 4" y la hora, en blanco y negro con ruido. Cada imagen se renderiza de verdad desde una cámara de
  seguridad en una esquina del techo (render a textura).
  - CAM 1: la entrada. CAM 2: pasillo 1 desde el fondo. CAM 3: pasillo de en medio. CAM 4: la caja, desde atrás y
    arriba.
- **Tú en las cámaras de seguridad**: un muñeco sencillo (persona de espaldas, chamarra **color mostaza**) que solo
  existe para las cámaras de seguridad, nunca para la videocámara. Se mueve más o menos donde está la videocámara.
- **Alguien**: figura alta y delgada, oscura, quieta, sin cara visible. Solo existe para las cámaras de seguridad.
  Nunca se ve en la videocámara.
- **Efectos**: puerta de refrigerador que se empaña (vaho) a los 55.5 s; puerta automática que se abre sola a 73.5.

## Hoja de reglas (texto tal cual)

```
AVISO A LOS CLIENTES
Formato MT-12 · Rev. 2

1. Si no hay cajero, deje el dinero exacto.
2. No use el baño.
3. Si en el monitor aparece alguien detrás
   de usted, no voltee. Pague y salga.

Gracias por su preferencia.
— La Administración
```

## Línea de tiempo (segundos del video)

| Tramo | Qué se ve (videocámara) | Monitor | Narrador (N#: inicio, texto) | Sonido |
|---|---|---|---|---|
| 0.0–3.0 | **Adelanto**: el monitor de cerca, llenando el cuadro | CAM 4: tú de espaldas en la caja y Alguien pegado a tu hombro | N0 0.3 "No voltees. Todavía no." | Zumbido, respiración ajena muy cerca |
| 3.0–4.0 | **Rebobinado** (REW, ◀◀) | | | Clac y motor de rebobinado |
| 4.0–11.0 | Afuera frente a la puerta de vidrio; se abre (5.0); entras | | N1 4.4 "Son las tres cuarenta y uno." · N2 6.8 "Solo vienes por agua." · N3 8.6 "La tienda lleva tres días cerrada." | Campanita de la puerta (5.0), zumbido de lámparas |
| 11.0–17.0 | Caminas por el pasillo principal hacia la caja | | N4 11.2 "Pero las luces siguen prendidas." · N5 13.8 "Y no hay nadie en la caja." · N6 15.8 "Lo grabas. Para que te crean." | Pasos, refrigeradores al fondo |
| 17.5–29.0 | La hoja de reglas, de frente, legible | | N7 18.0 "Uno. Si no hay cajero, deje el dinero exacto." · N8 21.6 "Dos. No use el baño." · N9 23.8 "Tres. Si en el monitor aparece alguien detrás de usted," · N10 27.4 "no voltee. Pague y salga." | |
| 29.5–37.0 | Paneo al monitor | Cambia cada 1.5 s: CAM 1, 2, 3, 4… siempre tú solo | N11 30.0 "El monitor cambia de cámara." · N12 32.4 "En todas estás tú." · N13 34.2 "Solo." | Clic del monitor en cada cambio |
| 37.0–45.0 | Vas al fondo, abres un refri, tomas una botella | | N14 38.0 "Vas por el agua." · N15 41.5 "Tomas la botella. Está helada." | Compresor, puerta del refri |
| 45.0–52.0 | De regreso en la caja, miras el monitor; luego volteas rápido la videocámara al pasillo real: vacío | CAM 2: Alguien al fondo del pasillo, lejos | N16 46.0 "Cámara dos." · N17 47.8 "Al fondo del pasillo hay alguien." · N18 50.6 "Con tus ojos, no hay nadie." | El zumbido baja |
| 52.5–59.0 | El monitor; luego un refri cercano se empaña solo | CAM 3: Alguien en el pasillo de en medio, más cerca | N19 53.0 "Cámara tres. Más cerca." · N20 55.5 "La puerta del refri se empaña." · N21 57.8 "Como si alguien respirara." | Respiración lejana |
| 59.5–64.0 | Monedas sobre el mostrador; la imagen tiembla | | N22 60.0 "Dinero exacto. Doce pesos." · N23 62.3 "Te tiemblan las manos." | Monedas |
| 64.0–69.0 | El monitor, cerca (el encuadre del adelanto) | CAM 4: tú de espaldas y Alguien pegado a tu hombro | (calla 64.0–66.7) N24 66.8 "No voltees." | Respiración ajena pegada al micrófono |
| 69.0–77.0 | Caminas a la puerta; no se abre; te quedas quieto; se abre sola (73.5) | | N25 70.0 "La puerta no se abre." · (silencio 71.5–73.5, solo zumbido) · N26 74.2 "Se abre." · N27 75.2 "Pero tú no te moviste." | Campanita a 73.5 |
| 77.0–84.0 | Volteas hacia el monitor del mostrador y haces zoom | CAM 1: alguien con **tu chamarra mostaza** sale por la puerta abierta. Tú no apareces | N28 78.0 "En la cámara uno, alguien sale." · N29 80.4 "Trae tu chamarra." · N30 82.0 "Y tú sigues adentro." | |
| 84.0–85.0 | REC se apaga: ruido y negro | | | Clac de la videocámara |

**OSD**: REC, pila, 03:41 → 03:44 al final, fecha 14.02.98. **Título de cámara** a 4.2–6.5: "CLIENTE DETRÁS".
**Al final** (84.3–85.0) en el OSD, letra chica: "PARTE 1".

## Narrador: texto para la voz

Igual que el texto de la tabla. Rate 0 (si alguna no cabe, Rate 1–2). Nunca encima de la campanita ni del silencio de
71.5–73.5.
