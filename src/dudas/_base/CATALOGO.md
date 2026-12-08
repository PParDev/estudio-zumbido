# Catálogo de piezas de dudas

Una línea por pieza: qué es, cómo se usa, de qué video salió y dónde se usa. Todas se ven en `vitrina.tsx`
(`npm run fijos -- DudasVitrina 0.6 3.3 5.6 --entrada src/dudas/_base/vitrina.tsx`). **Nada de lugares completos,
secuencias ni guiones**: una pieza es un objeto, una forma de gis o un sonido que sirve en cualquier situación. Que el
catálogo exista no quiere decir que haya que usarlo: cada video pone sus propios objetos y su puesta en escena.

"Usado en" dice qué videos tienen hoy su propia copia o la usan; ninguno de los tres primeros importa la base.

## Objetos (`piezas/objetos.ts`)

| Pieza | Qué es | Parámetros | Salió de | Usado en |
|---|---|---|---|---|
| `crearNube` | Nube de caricatura: esferas blancas juntas, sombra azul | `(estudio, padre, tam, semilla, mundo?)` → grupo (1 de tam ≈ 2 m de ancho) | nube | nube |
| `crearBascula` | Báscula de baño redonda de aguja, sin marca (origen en el piso) | `(estudio, mundo?)` → `{ grupo, marcar(k) }` (k = rayitas desde el 0) | nube | nube |
| `crearLluvia` + `GOTA_GEO` | Gotas azules con contorno; el video las mueve | `(estudio, padre, n)` → `[{ m, dx, dz, fase }]` (radio 0.26 m) | nube | nube |
| `crearPan` | Pan tostado de 10 cm con mantequilla en +y | `(estudio, conMantequilla?)` → `{ grupo, mantequilla }`; `PAN`, `COLOR_MANTEQUILLA` | pan-tostado | pan-tostado |
| `crearPantalla` | Pantalla cónica de lámpara (origen en su borde de abajo) | `(estudio, mundo, medidas?, color?)` | luz-apagada | luz-apagada |
| `crearFrasco` | Frasco de vidrio con tapa aparte que se llena de luz amarilla | `(estudio)` → `{ grupo, tapa, lleno(k) }` | luz-apagada | luz-apagada |

## Gis (`pizarron.ts` y `piezas/gis.ts`)

| Pieza | Qué es | Salió de | Usado en |
|---|---|---|---|
| `crearPizarron(scene)` | `pieza(lineas, dibuja, borra, o)`, `sello(texto, centro, alto, dibuja, borra, o)`, `actualizar(t)` | luz-apagada, nube | los tres (pan-tostado con su variante) |
| `aristas(c, l)` | Cubo de alambre | nube | nube |
| `chispa(p, e1, e2, r)`, `circulo(p, r, e1, e2)` | Rayitas de golpe; círculo | luz-apagada | luz-apagada |
| `elefante(alto, voltea?)` | Silueta de elefante (para comparar pesos) | nube | nube |
| `textoGis` (motor) | Letras: mayúsculas, minúsculas con acentos, números, `% ° ½ × ✓` y signos | los tres | los tres |
| `flecha`, `flechaCurva`, `lineaMedida`, `arcoGiro` (motor) | Flechas, medida con topes, giro | pan-tostado | los tres |

## Tilo y el motor

`tilo/` (Tilo, actuación, caminado, poses, remolino) y `motor/` (toon con congelado y `uNoche`, cámara, curvas,
formas, gis, lienzo): iguales en los tres videos. `anclas(tilo)` (manos, tobillos, sombra): luz-apagada y nube. El
efecto **noche** (luz apagada, filo de luna en Tilo) es de luz-apagada: `estudio.u.uNoche` 0–1 y en el material
`noche`/`luna`.

## Sonido (`scripts/dudas/base-sonido.cjs`)

Narrador (`narrador()`, plancton a velocidad natural; frases fijas o con `huecos`), `mesa(narr)` → `pon`, `tilo`,
`fondo`, `pw` (inicio de una palabra), `busMusica(m, tramos)` y `terminar(...)` (−14 LUFS, −1 dBTP, palabras.json).
Instrumentos (`s.instr`): `marimba` (pan-tostado), `pizz` (los tres), `celesta` (luz-apagada, nube). **La música es de
cada video**: cada uno escribe su motivo, su tonalidad y su compás.

Voz de Tilo (fija del canal, `s.TILO_SONIDOS`): T1 "¡oh!" corto, T2 "¿mm?", T3 "¡oh!" de entendido, T4 risita, T5
"¡je je!", T6 quejidito, T7 "¿mm…?" cansado. Uno nuevo se arma con `s.vozTilo(dur, claves)` sin cambiar `TILO`.

| Efecto (`s.ef.`) | Qué suena | Salió de |
|---|---|---|
| `congelado(r)`, `descongelado(r)`, `zumbidoCongelado(dur, r)` | El tiempo se detiene, vuelve; zumbido mientras está quieto | pan-tostado (los tres) |
| `sello(r, tam)`, `tin(f, tau, amp)`, `rasgado(r, dur)`, `palomita(f)` | Gis: plop del sello, golpecito, rayado, palomita | pan-tostado (los tres) |
| `pasoBlando(r, peso)`, `whoosh(r, dur, fa, fb, q, pico)`, `boing(f0, f1, dur, prof, desafina)` | Pasos, aire, resorte | pan-tostado (los tres) |
| `saltito(r)`, `boingCorto()`, `tocPlato()`, `roceCeramica()`, `splat(r, tam)`, `plopSeco()`, `tinLargo(r, dur)`, `rebobinado(r, dur)`, `resbalon(r)`, `untado(r, dur)`, `arrastre(r, dur)` | Cocina, golpe blando, rebobinado de caricatura | pan-tostado |
| `clic(r, prende)`, `rebote(f, fuerza)`, `absorbe()`, `destello()`, `calorcito(r, dur)`, `frasco(tapa)`, `choqueLampara(r)`, `fiasco()`, `tic(alto)`, `parpado(baja)` | Apagador, bolita que pega, glup, brillo, calor, vidrio, choque, "¡tampoco!", tic | luz-apagada (algunos en nube) |
| `brisa(dur, r)`, `choqueSuave(r)`, `lluvia(r, dur)`, `sacudida(r)` | Viento, apoyo en pasto, lluvia chiquita, sacudida mojada | nube |

## Candidatas (no han entrado)

Al terminar un video se anota aquí lo que se repitió y todavía no es claro que sirva.

- De `pan-tostado`: la caída del pan girando (`poseCaida`, `tauConGiro`) y el `ritmo.json` que aprieta la historia a la
  voz (el canal ahora anima directo sobre los tiempos de la voz).
- De `luz-apagada`: la bolita de luz que rebota por una ruta (`luz.ts`) y la pantalla de "noche" en Tilo.
- De `dedos-arrugados` (src/dudas/dedos-arrugados/video/): `vestirParaTina` (abrigo de espuma sobre la ropa y pies
  descalzos), `arrugasPunta` (arrugas en yemas y dedos de los pies) y `girarRemolino` en `tilo-tina.ts` (sin cambiar
  Tilo); la gota-lupa con ojo (`bano.ts`); `crearRebanada` (corte transversal de piel que se deforma) y el terreno de
  huella con poros (`yema.ts`); el ayudante `plano()` de gis con avioncito, monito, caja, reloj, silueta y esponja
  (`pizarron.ts`); la cámara de distancia logarítmica de macro a general (`escena.ts`). Sonido: `brrr` y "mm-mm" de
  mandón con `s.vozTilo`, y el `tope` de pico de la música (16 dB bajo el narrador) en `sonido-dedos-arrugados.cjs`.
- De `luna` (src/dudas/luna/video/): `textoMixto` (gis en mayúsculas S I E M P T), remolino girado hacia la cámara,
- De `cielo` (src/dudas/cielo/video/): `mayusculas()` de gis (S O L J U N A +; ya son tres videos con su propio arreglo de letras: conviene pasarlo a la base), `deFrente(cam, p)` (sello de frente a la cámara), `crearDibujo` (gis en el piso sobre lienzo 2D, relleno progresivo y congelado a papel), `vidrio()` (transparencia con orilla oscura), `crearListones`, `crearChispas`/`estallido`, `crearAire`, `crearCielo` de domo con degradado y sombra de árbol moteada (`cerrada.ts`), y Tilo acostado boca arriba girando su grupo con `rotation.order = 'YXZ'` sin tocar `tilo/`. Salió de: cielo.
- De `caracol` (src/dudas/caracol/video/): `mayus()` de gis (R U I D O H E C +; ya son cuatro videos con su propio arreglo de mayúsculas: pasar una sola a la base), `enPista()` con `ClaveObj` (objeto que pasa de la mano a la oreja y al piso), poses de brazo por punto (`OREJA`, `PECHO`, `TOCA`, `SHH`, `CHAROLA`, `RECARGA`), Tilo sentado bajando el grupo 0.17 m sin tocar `tilo/`, `crearCaracol`, `crearVaso` con relleno, `crearPlumero`, `moverCortina`, arroz en lienzo 2D, gis `nubePensar`/`orejaCorte`/`reglita`/`corazon`/`aros`/`onda`/`corteCaracol`, `ejesFrente()` (igual que `deFrente` de cielo: van dos). Salió de: caracol.
- De `hielo` (src/dudas/hielo/video/): `crearHoja` (hoja desplegable que se levanta), `crearCartel` (fondo oscuro para sellos sobre el mundo congelado: el gis blanco no se lee sobre papel), `materialVidrio`, `crearMolecula` (O con dos H), `crearCaja` de gis con tapa, gis `punteada`/`rectPunteado`/`vasoGis`/`pez`/`copo`, el panal de moléculas, el mantel de fichas que se voltean en ola (`parque.ts`) y `manoA(i, t)` (dónde queda la mano de Tilo en otro segundo). Para el MAPA: `elipsoide` usa `scale` como radios. Salió de: hielo.
- De `cebolla` (src/dudas/cebolla/video/): `mayusculas()` de gis (G Q E P I C X N Z M, la E con trazo extra para que no parezca Ξ; ya son cinco videos con su propio arreglo: pasar una sola a la base), `crearPalo` (brazos de un personaje sin cabeza), `crearTazon`, `crearAventador`, `crearCebolla`, `crearAjo`, `ponerCortina` (cortina que es pizarrón por dentro), lágrimas que salen del ojo con `ojosEn(ts)`, gotita en la punta del remolino, y las formas de gis de `formasGis.ts`. Para la base: `textoGis` no tiene `z` minúscula; con `adel` > 2 la mano de frente se proyecta sobre la cara. Salió de: cebolla.
  punto del remolino en órbita, carrera de zancada larga, capas del mundo que se encoge con `crearGlobo`, `crearLuna`
  con halo, `crearCielo` (atardecer y espacio), `pelotaPoste` (pelota de poste con cuerda), sellos fijos en pantalla
  con `pantalla()` y trayectorias punteadas con gravedad. Ya van dos videos con su propio `plano()` o `pantalla()` para
  poner gis donde se lee: buena candidata para la base.
