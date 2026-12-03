# Catálogo de piezas de pocos

Una línea por pieza: qué es, cómo se usa, de qué video salió y dónde se usa. Todas se ven en `vitrina.tsx`
(`--entrada src/pocos/_base/vitrina.tsx`; ver el encabezado). **Nada de lugares completos, secuencias ni guiones.**
Reglas para que entre una pieza: `canales/pocos/CLAUDE.md`, "Código de este canal".

Los materiales los da el video. "Usado en" dice qué videos tienen hoy su propia copia o la usan; ninguno importa la
base todavía.

## Objetos (`piezas/objetos.ts`)

| Pieza | Qué es | Parámetros | Salió de | Usado en |
|---|---|---|---|---|
| `manometro` | Carátula sin letras con aguja (`rotation.z`: 220° cero, −40° lleno) | `(grupo, pos, mira, radio, { caja, cara, tinta, aguja }, ángulo)` → aguja | saturacion | saturacion |
| `valvulita` | Llave chica de cuatro brazos, de panel | `(grupo, metal, color, pos, mira, r)` | saturacion | saturacion |
| `volante` | Rueda para girar con las manos (plano XY, `rotation.z`) | `(mat, { r, grueso, rayos, rayo, cubo })` | saturacion | saturacion |
| `marcoRedondo` | Marco de ojo de buey con tornillos (mira a +z) | `(marco, tornillo, r, { grueso, tornillos })` | saturacion | saturacion |
| `escalera` | Escalera marina con cable de línea de vida | `(mat, acero, { alto, ancho, paso, cable })` | aerogenerador | aerogenerador |
| `lamparaJaula` | Tubo de luz con jaula a lo largo de z; la luz va en `lamparas` | `(foco, alambre, largo)` | saturacion | saturacion |
| `mosqueton` | Mosquetón abierto | `(acero, r)` | aerogenerador | aerogenerador |
| `manguera` | Cable o manguera que cambia de forma; con `'franjas'` sale rayada | `(mat, r, segs)` → `poner(puntos)` | saturacion | saturacion |

## Partículas para agua (`piezas/agua.ts`, con `ambienteAgua`)

| Pieza | Qué es | Parámetros | Salió de | Usado en |
|---|---|---|---|---|
| `nieveMarina` | Polvo que flota y brilla con la lámpara | `(c, { n, caja, azar })` | saturacion | saturacion |
| `burbujas` | Exhalaciones cada `periodo` s que suben | `(mats, c, { base, desde, periodo, porSoplo, soplos, origen })` | saturacion | saturacion |
| `nube` | Nube corta (polvo, vapor) que sale de un punto | `(mats, c, { n, color, t0, dura, vida, origen, vel, r0, r1 })` | saturacion | saturacion |

## Ambientes y superficies

| Pieza | Qué es | Salió de |
|---|---|---|
| `ambienteInterior` | Solo lámparas, lo lejano se apaga | los dos |
| `ambienteAgua` | Agua oscura, cono de la lámpara del casco, absorción, foco lejano; tipos `FONDO`, `BURBUJA`, `VAPOR` | saturacion |
| `ambienteExterior` | Sol, cielo hemisférico, bruma; tipo `CIELO` (domo con sol y nubes) | aerogenerador |
| Patrones de plano XZ | `rejilla`, `lodo`, `antiderrapante`, `concreto`, `colchon` | saturacion (`rejilla`, `lodo`, `colchon`), aerogenerador |
| Patrones de cualquier plano | `oxidoAlgas`, `pinturaSucia`, `fibra` | saturacion, aerogenerador (`fibra`) |
| Patrones por uv (tubos, formas chicas) | `tela`, `manga`, `franjas` | los dos (`franjas`: saturacion) |
| `instancias` | Color por instancia (`setColorAt`) | los dos |

## Cuerpo

`construirBrazos` (guantes, mangas, codo) y `construirTronco` (torso con arnés, piernas de pie o sentado): de los dos
videos. Ver `MAPA.md`.

## Sonido (`scripts/pocos/base-sonido.cjs`)

Ambientes: `capas.viento(tabla, semilla, { interior })`, `capas.mic(semilla, tabla, golpes)` (aerogenerador);
`capas.mar(semilla)` (saturacion); `capas.zumbido(semilla, { f0, armonicos, aire, bpHz, tonal })` (los dos).
`musica(nivel, brillo)`: pulso de 120 BPM. `respirador(bus, f).ciclo(a, b, periodo, dB, agua)` (saturacion).

| Efecto (`ef.`) | Qué suena | Salió de |
|---|---|---|
| `peldano(r)` | Bota y guante en peldaño de aluminio | aerogenerador |
| `pasoRejilla(r)` | Bota en rejilla | aerogenerador (usado en los dos) |
| `mosqueton(r, fuerte)` | Clic de mosquetón | aerogenerador (los dos) |
| `clacFreno(r)` | Golpe de acero al trabarse | aerogenerador (los dos) |
| `tapaTrampilla(r)` | Tapa metálica grave | aerogenerador (los dos) |
| `pestillo(r)` | Pestillo que corre | aerogenerador (los dos) |
| `chirrido(r, dur, f0, f1, amp)` | Fricción de tapa o volante | aerogenerador (los dos) |
| `tunc(r)` | Golpe en una carcasa | aerogenerador (los dos) |
| `crujidoEstructura(r, dur)` | Estructura que cruje | aerogenerador (los dos) |
| `ticRele`, `whoosh`, `anemometro` `(r)` | Relé, pala lejana, cazoletas | aerogenerador |
| `burbujas(r, dur)`, `chapoteo(r, dur)`, `zambullida(r)` | Agua | saturacion |
| `parloteoHelio(r)` | "Voz" de helio sin palabras (sintetizada) | saturacion |
| `siseo(r, dur, f, forma)` | Aire o gas | saturacion |
| `latido(amp)`, `notaCristal(dur, f1, f2)` | Latido grave, nota de cristal | saturacion |
| `bajoAgua(y, corte)` | Apaga agudos de otro efecto | saturacion |
| `clicCamara(r)`, `pitido()` | Apagado y encendido de la cámara (firma del canal) | los dos |

## Candidatas (no han entrado)

Al terminar un video se anota aquí lo que se repitió y todavía no es claro que sirva.

- De `mina` (2026-12-03, en `src/pocos/mina/`): ambiente de lámpara de casco en seco con vaho en el haz, roca mojada
  con brillo, malla con agujeros reales, `superficie()` (roca irregular) y un ruido sin seno. Aviso: el `vnoise` de la
  base hace cuadros de bordes duros con coordenadas o frecuencias grandes.
