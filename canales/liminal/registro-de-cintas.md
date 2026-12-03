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

Renders en `canales/liminal/out/<cinta>/`.
