# Guion: La nube que pesa

Canal: `dudas`. Modo prueba. Voz plancton a **velocidad natural**; los tiempos de aquí son aproximados: **mandan los de
`public/audio/dudas/nube/palabras.json`** y la animación se ajusta a la voz. Duración objetivo ~62 s.
Fuentes: [`fuentes.md`](fuentes.md).

- **En una frase**: Tilo, acostado en el pasto viendo nubes, se pregunta cuánto pesa una; el cielo se congela, la nube
  se vuelve un cubo de gis de un kilómetro y resulta que pesa como cien elefantes, y flota porque sus gotitas caen
  lentísimo y el aire que sube las carga.
- **Gancho** (0–3 s): Tilo alza la mano como para agarrar la nube con los dedos; el remolino se hace **?**.
- **Final**: Tilo pone una báscula de baño en el pasto para pesar la nube; marca 0; una nubecita baja sobre él y le
  llueve solo a él; la báscula sube (lo que pesa el agua que le cae). Tilo empapado, remolino caído y luego **?**.

## Qué hay que construir

- **Lugar: una loma de pasto en un parque, de día.** Cielo azul claro, pasto verde redondeado, un árbol de copa
  redonda a un lado, una cobija de cuadros donde Tilo está acostado. Nada de textos ni marcas. No parecerse a la cocina
  del pan ni al cuarto de la luz. Nada de alturas peligrosas.
- **Nubes de caricatura**: cúmulos hechos de esferas blancas juntas con sombreado por bandas y contorno; una
  **protagonista** chica y esponjosa encima de Tilo. Una **nubecita** más chica para el remate.
- **Congelado**: color a papel azul, como en los otros videos; silencio de golpe.
- **Gis dentro de la escena**: cubo de alambre alrededor de la nube con su medida, un cubito de 1 m con diez gotas
  adentro, rejilla que se multiplica, siluetas de elefantes de gis, flechas de caída y de aire que sube, sellos.
- **Báscula de baño** redonda y genérica, con carátula de aguja grande (sin marca).

## Textos en imagen

- **Pregunta** (arriba, 12–28 %, ~1.5–8 s): **¿Cuánto pesa / una nube?** Sin encimarse con el remolino en **?**.
- **Sellos de gis**: S1 `1 km` (en la arista del cubo) · S2 `½ gramo` (chico abajo: `por metro cúbico`) ·
  S3 `500 toneladas` · S4 `100 elefantes` · S5 `30 m por hora` (chico: `lo que baja una gotita`) · S6 `×2000` (chico:
  `pesa el aire del mismo cubo`). Cada sello entra en la palabra que lo dice.
- **Subtítulos** de un renglón en pedazos cortos (copiar `enTrozos`), sin tapar la cara de Tilo.

## Línea de tiempo (aprox.; ajustar a `palabras.json`)

| Voz | Qué se ve (cámara) | Remolino / Tilo |
|---|---|---|
| N1 | Medio cenital: Tilo acostado en la cobija, señalando formas en las nubes. La nube protagonista se pone justo encima. Alza la mano y la "pellizca" con dos dedos (perspectiva). | normal → **?** al decir "pesará"; entra la pregunta · T1 "¿mm?" |
| N2 | Contrapicado desde atrás de Tilo hacia la nube. Tilo sopla hacia arriba como si fuera pluma; luego hace como que la nube es almohada y se la pone bajo la cabeza (gag visual corto). | ? |
| N3 | **Clic de congelado** en "Congelemos". Papel azul, silencio. Tilo se levanta y camina; el cubo de alambre de gis se dibuja alrededor de la nube; **S1** en "kilómetro". | sorpresa |
| N4 | Cerrado: un cubito de gis de 1 m junto a Tilo (le llega arriba de la cabeza); adentro caen diez gotitas brillantes que Tilo cuenta con los dedos. **S2** en "medio gramo". | cuenta |
| N5 | General: el cubito se copia en rejilla hasta llenar el cubo grande (mil millones). **S3** en "toneladas"; siluetas de elefantes de gis aparecen en fila / pila bajo la nube; **S4** en "elefantes". Tilo se hace chiquito al lado, ojos enormes. | ? |
| N6 | Zoom hacia una gotita (más grande que Tilo, sin cara). Baja lentísimo con flecha de gis hacia abajo; Tilo se sienta a esperar. **S5** en "una hora". | ? impaciente |
| N7 | Flechas de gis de aire tibio que suben desde el pasto y empujan las gotitas hacia arriba; la gotita sube un poco. | ? |
| N8 | Vuelve el cubo: el aire del cubo se pinta de gis grueso y una balanza de gis con "aire" de un lado y "nube" del otro se va hasta abajo del lado del aire. **S6** en "dos mil". | ? |
| N9 | Respuesta: la nube con los cien elefantes de gis adentro, flotando tranquila. | **!** en "cien elefantes" · T3 "¡oh!" |
| — | **Descongelado**: vuelve el color y el sonido. Tilo corre por la báscula. | ! |
| N10 | Tilo pone la báscula en el pasto bajo la nube, se sube, mira la aguja: 0. Cara de fiasco. | ! → caído |
| — | La nubecita baja sobre Tilo y le llueve solo a él (lluvia de caricatura, sin rayos). La aguja de la báscula sube poquito a poco. | empapado |
| N11 | Medio: Tilo escurriendo, mira la aguja que sí subió. | el remolino escurre y se hace **?** · T4 suspiro |
| fin | ~62 s. | |

## Voz (plancton, velocidad natural)

```
N1   Una nube tan esponjosa... ¿cuánto pesará?
N2   ¿Nada? ¿Lo que pesa una almohada?
N3   Congelemos el cielo. Esta nube es de las chiquitas, y aun así mide como un kilómetro por lado.
N4   Por dentro es casi puro aire. El agua va en gotitas tan chiquitas que en un metro cúbico hay como medio gramo: unas diez gotas.
N5   Pero en esta nube caben mil millones de esos cubos. Súmalos... ¡y salen unas quinientas toneladas! Como cien elefantes.
N6   ¿Y cómo no se cae? Sí se cae, pero muy despacito: cada gotita baja apenas unos treinta metros en una hora.
N7   Y desde abajo sube aire tibio que la empuja más rápido de lo que ella baja.
N8   Además, el aire de ese mismo cubo pesa como dos mil veces más que el agua.
N9   Así que sí: una nube pesa como cien elefantes. Solo que en gotitas, y el aire las carga.
N10  Tilo quiere comprobarlo.
N11  Bueno... ya pesa algo.
```

Sonidos de Tilo (sin palabras, la misma "voz" de siempre): T1 "¿mm?" (gancho), T2 risita (gag de la almohada),
T3 "¡oh!" (respuesta), T4 suspiro mojado (final). Efectos: pasto, soplido, congelado, gis, gotitas, pasos, báscula
(resorte y aguja), lluvia chiquita. Música: motivo propio; base rítmica suave en la explicación; silencio de golpe al
congelar.
