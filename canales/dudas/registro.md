# Registro de videos (canal dudas)

Lo lleva `revision`. Estados: prueba → aprobada → publicada; "descartada" si el usuario la deja de lado; "bloqueada"
si espera una decisión pendiente del `CLAUDE.md` del canal.

| Video | Carpeta | Qué es | Duración | Estado | Última fecha |
|---|---|---|---|---|---|
| Pan tostado | `videos/pan-tostado/` | ¿Por qué el pan tostado siempre cae del lado de la mantequilla? (versión 3) | 62.6 s | prueba (voz y ritmo con visto bueno; falta nombre público y empaque) | 2026-12-02 |
| Luz apagada | `videos/luz-apagada/` | ¿A dónde se va la luz cuando apagas el foco? | 62.6 s | prueba (espera visto bueno del usuario) | 2026-12-02 |
| Nube | `videos/nube/` | ¿Cuánto pesa una nube? | 62.0 s | prueba (espera visto bueno del usuario) | 2026-12-03 |
| Dedos arrugados | `videos/dedos-arrugados/` | ¿Por qué se arrugan los dedos en el agua? (primero de ~1:30, sobre la base) | 94.1 s | v3 aprobada por el usuario | 2026-12-05 |
| Luna | `videos/luna/` | ¿Por qué no se cae la Luna? | 94.2 s | prueba v2 (espera que el usuario la vea) | 2026-12-05 |
| Cielo | `videos/cielo/` | ¿Por qué el cielo no es morado? | 95.9 s | prueba v2 (espera que el usuario la vea) | 2026-12-06 |
| Caracol | `videos/caracol/` | ¿Se oye el mar en un caracol? | 95.3 s | prueba v2 (espera que el usuario la vea) | 2026-12-06 |
| Hielo | `videos/hielo/` | ¿Por qué flota el hielo? | 98.9 s | prueba v1 (espera que el usuario la vea) | 2026-12-07 |
| Cebolla | `videos/cebolla/` | ¿Por qué la cebolla te hace llorar? | 92.0 s | prueba v2 (espera que el usuario la vea) | 2026-12-07 |

## Gasto por video

Una línea por video al terminarlo (regla del `CLAUDE.md` del estudio): tokens de cada puesto (vienen en el aviso con
el que termina cada agente) y hojas que miró cada uno. Empezó el 2026-12-03; los videos anteriores no se midieron.

| Video | Fecha | Sesión principal | `guion` | `sonido` | `animacion` | `revision` | Hojas (cuadros) | Nota |
|---|---|---|---|---|---|---|---|---|
| Nube | 2026-12-03 | (sin dato) | — (lo hizo la sesión principal) | 121 655 | 239 530 | — | animacion 4 (32 cuadros); principal 1 (6) | Voz ~1 h por máquina ocupada |
| Dedos arrugados | 2026-12-05 | (sin dato) | 136 072 | 126 717 | 304 372 (con la corrección de la v1) | — | animacion 8 (64 cuadros); principal 9 (106) | Primero de ~1:30; 3 renders: la v1 salió con pies en la cara de Tilo y la revisión de 6 cuadros no lo vio |
| Luna | 2026-12-05 | (sin dato) | 145 120 | 146 184 | 194 624 (con la corrección de la v1) | — | animacion 7 (82 cuadros); principal 5 (70) | La sesión principal puso los tiempos al día con el palabras.json final (animacion usó uno anterior, 2.8 s corrido); 2 renders |
| Cielo | 2026-12-06 | (sin dato) | 141 471 | 134 478 | 314 252 (con la corrección de la v1) | — | animacion 6 (44 cuadros); principal 4 (74) | Esta vez animacion alineó con el palabras.json final; 2 renders |
| Caracol | 2026-12-06 | (sin dato) | 137 299 | 178 624 | 369 644 (con la corrección de la v1) | — | animacion 6 (48 cuadros); principal 4 (73) | Se cortó una vez por el límite de uso y se retomó; 2 renders |
| Hielo | 2026-12-07 | (sin dato) | 146 777 | 146 007 | 348 435 + 142 216 (alinear y remate) | — | animacion 8 (63 cuadros); principal 2 (39) | La voz esperó ~1 día a que se liberara la memoria (transcripción de otro proyecto); 1 render |
| Cebolla | 2026-12-07 | (sin dato) | 147 538 | 165 302 | 335 588 + 91 937 + 171 234 (alinear y corrección de la v1) | — | animacion 10 (80 cuadros); principal 4 (59) | La voz esperó a que se liberara la memoria; 2 renders |
| Mar salado | 2026-12-08 | (sin dato) | (chat anterior) | (chat anterior) | (chat anterior) | — | principal 2 (31) | Render y revisión en otro chat después de que se cortaran `sonido` y `animacion`; 1 render |
| Arañas (morbo 1) | 2026-12-08 | (sin dato) | 193 029 (los tres guiones) | 184 774 (las tres voces y mezclas) | 318 168 | — | animacion 7 (52 cuadros); principal 3 (31) | Prueba de morbo; 2 renders: la v1 tenía a Tilo dormido con los ojos abiertos y la cara torcida (10 s) |
| Ácaros (morbo 2) | 2026-12-08 | (sin dato) | (en arañas) | (en arañas) | 348 432 + 79 669 (realinear) | — | animacion 6 (48 cuadros); principal 2 (27) | La voz se comió "diecinueve" de N14 (renglón partido en el guion); se regrabó la frase; 1 render |
| Uñas (morbo 3) | 2026-12-08 | (sin dato) | (en arañas) | (en arañas) | 305 429 + 329 217 (alinear) | — | animacion 6 (46 cuadros); principal 2 (27) | Mismo corte en N6 ("el pelo"), regrabado; 1 render |
