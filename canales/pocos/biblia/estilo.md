# Biblia del estilo: pocos

Lo que hace que un video de este canal se vea, suene y se sienta como debe. Escrita con palabras propias. Cambios solo
con el visto bueno del usuario, con fecha al final.

## La idea en una frase

Te pones el casco y vas a un lugar real al que casi nadie va; una voz tranquila te dice qué estás viendo y te da el
dato que cambia cómo lo miras.

**No es** terror ni found footage (nada de VHS, cinta, rebobinado ni amenazas), **no es** un documental de narrador
lejano (la cámara eres tú y el narrador te habla a ti) y **no es** un videojuego (nada de mira, barra de vida ni
interfaz llamativa).

## Imagen

**Cámara de casco de hoy.** Gran angular (campo de visión de 110–120°) con distorsión de barril: las rectas se curvan
hacia la orilla y el centro se ve normal. Viñeta suave. Imagen nítida, con el **halo de nitidez** de las cámaras
chicas en los bordes contrastados y una **aberración cromática** leve en la orilla.

**Exposición automática.** Al pasar de un interior oscuro a la luz del día la imagen se quema y se recupera en
~0.6 s; al entrar a la oscuridad sube la ganancia y aparece **ruido digital** (grano fino de color, no rayas de cinta).
Las altas luces se cortan en blanco plano (cielo, lámparas, soldadura).

**Compresión ligera.** En movimientos rápidos o con agua, polvo o nieve, un poco de bloques y de suavizado: el detalle
fino se pierde un instante. Nunca tanto que parezca error.

**Resolución.** Renderizar el 3D a 720×1280 o 540×960 y escalar en el paso de casco: lo justo para esconder lo
"demasiado limpio" del CG sin que se vea viejo.

**Manos y cuerpo.** Se ven tus manos con guantes cuando agarras algo (escalera, barandal, escotilla, herramienta), y
a veces la punta de tus botas o el arnés al mirar abajo. Siempre con el equipo de seguridad que el oficio pide. Nunca
se ve tu cara; los compañeros, si los hay, se ven de espaldas, lejos o con casco y careta, sin rasgos.

**Lugares reales, hechos a mano.** Todo con primitivas en código, como en `liminal`, pero con la lógica del lugar de
verdad: escaleras con jaula, rejillas, tornillería, letreros de seguridad genéricos (pictogramas, sin marcas), cables,
tuberías, polvo. El color sale de los materiales (acero galvanizado, pintura de seguridad amarilla, concreto húmedo,
nieve, aluminio) y de la luz real del lugar (sol, lámparas de trabajo, linterna del casco).

## Cámara y movimiento

- **La cabeza manda**: cabeceo al caminar (~2 Hz), balanceo al subir escaleras, giros rápidos para mirar algo y
  regreso lento; el horizonte no está perfecto.
- **El cuerpo cuenta el esfuerzo**: al subir, la cámara mira la escalera y tus manos; al llegar, levantas la vista.
- **Linterna del casco** en lugares oscuros: un cono de luz que sigue a la cámara y deja todo lo demás en negro.
- **Momentos quietos**: en "el momento" la cámara casi no se mueve; sólo la respiración.
- Sin cortes dentro de un tramo. Entre tramos se vale un corte seco con la cámara apagándose y encendiéndose (pitido)
  para saltar tiempo ("cuarenta minutos después").

## Sonido

- **Cerca y fuerte**: tu respiración, el roce del traje, los guantes en el metal, los pasos, el mosquetón del arnés.
- **El lugar**: viento (cambia con la altura), zumbido de maquinaria, goteo, radio con voces procesadas e
  ininteligibles o con frases cortas del oficio.
- **El micrófono de la cámara**: el viento golpea el micrófono (saturación grave) en exteriores; en interiores
  todo suena encerrado.
- **Pitido de encendido** de la cámara (agudo, corto, de dos tonos): firma del canal.
- Mezcla a −14 LUFS; la voz siempre se entiende por encima del ambiente.

## Texto en pantalla

- **Subtítulos** palabra por palabra en el **tercio central-bajo** (alrededor del 62–70 % de la altura), sans
  redonda en blanco con sombra suave, máximo dos líneas. La palabra que suena va en blanco pleno; las demás, al 70 %.
- **Sellos de dato**: un número grande con su unidad y una etiqueta chica abajo (`122 m` / `ALTURA DEL BUJE`),
  arriba a la izquierda, dentro de la zona segura. Aparece cuando el narrador dice el número y se va a los ~2.5 s.
  Uno a la vez, máximo cinco por video.
- **OSD del casco**, mínimo y discreto, arriba a la derecha: punto rojo de grabación, tiempo transcurrido
  (`00:41:12`), pila. Sin fecha ni hora del día (eso es de `liminal`).
- Fuera de las zonas que tapa la interfaz de Shorts/TikTok: nada importante en el 12 % de abajo ni en la franja
  derecha de botones.

## La historia

- **Una sola situación, un solo lugar** por video, contada como un trayecto con el cuerpo: llegar, entrar, estar.
- **Cada dato se ve**: si el narrador dice que la góndola es del tamaño de un autobús, la cámara la recorre en ese
  momento. Nada de datos sueltos sobre una imagen que no tiene que ver.
- **Un dato que sorprende** en el adelanto y otro al final que haga ver de otra forma lo anterior.
- El riesgo real del oficio se cuenta con calma y sin morbo; el narrador nunca exagera.
- Ningún video reutiliza el guion ni el lugar de otro.

## Errores conocidos y cómo evitarlos

| Problema | Arreglo |
|---|---|
| Que se confunda con `liminal` | Nada de VHS, fecha/hora en pantalla, luz fluorescente vacía como protagonista ni tono de amenaza |
| Datos que no cuadran entre fuentes | Redondear a lo que todas aceptan o decir "unos"; anotarlo en `fuentes.md` |
| Gran angular que marea | Distorsión moderada y movimientos de cabeza con curva suave; los giros rápidos se frenan |
| CG demasiado limpio en exteriores | Polvo, suciedad, desgaste de pintura, bruma por distancia, render chico |

## Cambios a la biblia

- 2026-11-30: primera versión.
