---
name: narrar
description: Genera la narración con voz de ElevenLabs para los videos del canal de datos curiosos de Bob Esponja, cuidando los créditos y la llave. Úsala siempre que haya que generar, regenerar, corregir o cotizar la voz de un video — "ponle voz", "nárralo", "cambia esta frase del audio", "¿cuánto cuesta la voz?" — y antes de ejecutar cualquier comando que llame a ElevenLabs.
---

# Narrar con ElevenLabs

La voz es lo único del flujo que **gasta créditos que no se recuperan**. La cuenta de ElevenLabs es la misma del
canal "Acepto*" (`C:\dev\mi-primer-video`, plan Starter, 30k créditos al mes): lo que se gasta aquí se le quita al
otro canal. Por eso: cotizar, pedir permiso y regenerar lo mínimo.

## Reglas

1. **La llave nunca se muestra.** Está en `.env` como `ELEVENLABS_API_KEY` y los scripts la leen con
   `node --env-file=.env`. No abras `.env` para imprimirlo, no la copies al chat, a un comando ni a un archivo.
2. **Cotiza antes de generar.** ~1 crédito por carácter. Dile al usuario: "Son N frases, ≈ X créditos. ¿La genero?" y
   espera su sí. Un video de 45–60 s son unos 700–1,000 créditos.
3. **Guion cerrado primero.** No generes voz de un guion que el usuario aún no aprobó.
4. **Regenera solo lo que cambió.**
5. **Si hay un error de la API** (401, 429, `quota_exceeded`), detente y avisa; no reintentes en bucle.

## Voz del narrador: nunca la de la serie

- **No clonar ni imitar la voz real del narrador francés de la serie** (ni la de ningún actor de doblaje). Va contra
  las condiciones de ElevenLabs, es suplantar a una persona real y pondría en riesgo la cuenta que también usa
  "Acepto*". Si el usuario lo pide, explícalo y ofrece una voz propia con aire parecido.
- La voz del canal se elige de la **biblioteca compartida** de ElevenLabs (`GET /v1/shared-voices`) buscando un
  narrador tipo documental, elegante, con humor seco. Propón 3, genera solo la frase del gancho con cada una
  (~30 créditos c/u) y que el usuario elija.
- **Voz elegida (2026-11-22): Enrique Mondragón** (`iDEmt5MnqUotdwCIVplo`), mexicano, de mediana edad, elegante y
  tranquilo, con Eleven v4. El usuario la eligió frente a Edoardo (grave, pausado) y Tony (chistoso, con energía),
  oyendo el gancho de "Espátula malvada". Usa siempre esta voz y los mismos ajustes para que sea reconocible.
- **Estilo: animado y dinámico (elegido el 2026-11-22)** frente a la versión natural. Genera siempre con
  `--estabilidad 0 --velocidad 1.08` y pon en cada frase un `tts` con una marca de tono de v4 al inicio según lo
  que dice: `[excited]` / `[playful]` en el gancho y momentos de acción, `[impressed]` cuando algo sale bien,
  `[sarcastic]` en los comentarios irónicos, `[curious]` en la pregunta final. Una marca por frase (dos como
  máximo); cada marca va pegada entre corchetes, sin espacios, para que `cortar-toma.cjs` la reconozca.
  Ejemplo: `{ file: 'f08', text: 'Primera señal de alerta: Plancton regalándote algo.', tts: '[sarcastic] Primera señal de alerta: Plancton regalándote algo.', pause: 0.3 }`.
  El primer video ("Espátula malvada") quedó con el estilo natural (estabilidad 0.5, velocidad 1.0).

## Flujo (toma única por API)

1. El guion de cada video vive en `src/videos/<video>/script.ts` como `LINES` con `{ file, text, tts?, pause }`:
   `text` es el subtítulo; `tts` (opcional) lleva marcas de tono de Eleven v4 o una ortografía que suene mejor.
2. Cotiza: `npm run voz -- <Video> src/videos/<video>/script.ts <voiceId> --solo-cotizar` y pide permiso.
3. Genera sin `--solo-cotizar`: deja `public/voiceover/<Video>/narracion.mp3` y `alineacion.json`.
4. Corta por frases: `npm run voz:cortar -- <Video> src/videos/<video>/script.ts` → un mp3 por frase,
   `timing.json` y `src/voiceover/<Video>.ts`.
5. En el video usa `src/shared/narration.tsx` (`timeline`, `totalFrames`, `span`, `wordFrame`, subtítulos). La
   duración sale de `totalFrames`, no de un número fijo.

Modelo por defecto `eleven_v4` (cámbialo con `--modelo`). Ajustes en `scripts/generar-toma.mjs`.

## Texto que suena bien

- Números con letra ("mil novecientos noventa y nueve"), nombres en inglés escritos como se pronuncian solo en `tts`.
- "…" para pausa dramática, coma para pausa corta. El humor seco funciona mejor con una pausa antes del remate.
- Frases de 2–4 palabras a veces salen apresuradas: revisa su duración en `timing.json` (< 0.8 s es sospechoso).

## Después de generar

- Reporta frases y créditos gastados.
- Reporta la duración total; si pasa de 60 s, avisa antes de animar: se ajusta el guion, no la velocidad de la voz.
