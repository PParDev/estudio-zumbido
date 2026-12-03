# Canal <nombre>

<Una o dos frases: qué videos hace este canal, para qué plataformas y en qué idioma.> Las reglas generales del estudio
(equipo, pasos, monetización, reglas para todos los canales) están en el [`CLAUDE.md` del estudio](../../CLAUDE.md);
aquí va solo lo de este canal.

- **Biblia**: [`biblia/estilo.md`](biblia/estilo.md).
- **Registro**: [`registro.md`](registro.md).
- **Videos**: [`videos/<video>/`](videos/) (guion y documentos); plantilla en [`videos/_plantilla/`](videos/_plantilla/).

## Estilo

<Cómo se ve y cómo suena, en pocas líneas. El detalle va en la biblia.>

## Formato

- Tamaño y cuadros por segundo:
- Duración:
- Estructura (gancho, desarrollo, final):
- Texto en pantalla:

## Voz

- Quién habla (narrador, personaje, nadie), persona y tono:
- Voz de prueba:
- Voz publicada (nunca clonar ni imitar a una persona real sin permiso):
- Música:

## Nunca

- <Lo prohibido en este canal, además de lo del estudio.>

## Para el equipo en este canal

- **`guion`**:
- **`animacion`**:
- **`sonido`**:
- **`revision`**:

## Código de este canal

- Composiciones en `src/<canal>/<video>/`, registradas en `src/Root.tsx`. Base para un video nuevo: <ninguna todavía>.
- Sonido: `scripts/<canal>/sonido-<video>.cjs`; audio en `public/audio/<canal>/<video>/`.
- Renders: `canales/<canal>/out/<video>/<video>.mp4`.

## Videos

**Estado**: idea → guion → voz → imagen → prueba → aprobado → publicado. Cada chat lo actualiza antes de terminar.

| Video | Qué es | Estado | Qué falta | Render |
|---|---|---|---|---|

## Decidido

- AAAA-MM-DD: <decisión del usuario>.

## Pendiente (lo decide el usuario)

- <Lo que falta decidir.>
