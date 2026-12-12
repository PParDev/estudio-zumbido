# Registro de cintas (canal liminal)

Lo lleva `revision` (antes `produccion`). Estados: prueba → aprobada → publicada; "descartada" si el usuario la dejó
de lado. "Bloqueada" si espera una decisión pendiente de `canales/liminal/CLAUDE.md`. (Hasta el 2026-11-28 se usaban
más estados: idea → idea aprobada → guion → preproducción → lectura de mesa → construcción → render → revisión →
lista → publicada.)

| Cinta | Carpeta | Lugar | Señal de color | Duración | Estado | Última fecha |
|---|---|---|---|---|---|---|
| Turno siguiente | `canales/liminal/cintas/turno-siguiente/` | Sala de espera de un módulo de trámites | Dígitos rojos de la pantalla de turnos | 55 s | lista (prueba técnica sin narrador) | 2026-11-28 |
| Turno siguiente 90 s | `canales/liminal/cintas/turno-siguiente/` (`guion-90.md`) | El mismo | El mismo | ~90 s | descartada (voz del expediente) | 2026-11-28 |
| Turno siguiente narrada | `canales/liminal/cintas/turno-siguiente/` (`guion-narrado.md`) | El mismo | El mismo | 93 s | prueba (primer narrador con karaoke) | 2026-11-29 |
| Cliente detrás | `canales/liminal/cintas/cliente-detras/` | Tienda 24 horas, 3:40 a. m. | — | 85 s | prueba (formato actual) | 2026-11-29 |
| Nivel −4 | `canales/liminal/cintas/nivel-menos-4/` | Estacionamiento subterráneo, 23:03 (hoja MT-15 Rev. 1) | Flecha verde de SALIDA | 88.5 s | prueba (Mem con Qwen) | 2026-12-02 |
| Sobrepeso | `canales/liminal/cintas/sobrepeso/` | Elevador de oficinas, 1:12 a. m. (hoja MT-07 Rev. 4) | Pantalla LCD ámbar (SOBREPESO en rojo) | 88 s | prueba (Mem con Qwen) | 2026-12-03 |

Renders en `canales/liminal/out/<cinta>/`.

## Gasto por video

Una línea por video al terminarlo (regla del `CLAUDE.md` del estudio): tokens de cada puesto (vienen en el aviso con
el que termina cada agente) y hojas que miró cada uno. Empezó el 2026-12-03; los videos anteriores no se midieron.

| Video | Fecha | Sesión principal | `guion` | `sonido` | `animacion` | `revision` | Hojas (cuadros) | Nota |
|---|---|---|---|---|---|---|---|---|
| Sobrepeso (liminal) | 2026-12-03 | no medido (idea y guion los escribió la sesión principal) | — | 114 652 | 194 843 | — | `animacion` 4 hojas (32 cuadros); principal 1 hoja (6) | La voz Qwen tardó ~2 h en CPU |
| Túnel de lavado 1/3 (liminal) | 2026-12-10 | no medido (análisis de otro canal, decisiones y guion) | — | 127 017 | 311 258 | — | `animacion` 4 hojas (32 cuadros); principal 1 hoja (22) | Voz en el laptop con la tarjeta; render en el laptop con `--gl=swangle` (CPU, ~64 min) porque la tarjeta la ocupaba otro chat |
| Túnel de lavado 2/3 + pulido de la 1/3 (liminal) | 2026-12-12 | no medido (guion de la Parte 2 y lore de la Administración) | — | 113 277 | 346 564 | — | `animacion` 4 hojas (32 cuadros); principal 2 hojas (44) | Render en el laptop con la tarjeta (`--gl=angle-egl --concurrency=4 --crf=20`): ~1.5 min por parte |
| Túnel de lavado 2/3, correcciones (liminal) | 2026-12-12 | no medido (también escribió el guion de la 3/3) | — | — | 101 374 | — | `animacion` 3 hojas (22 cuadros); principal 1 hoja (12) | Se volvieron a renderizar las partes 1 y 2 porque la escena es compartida |
