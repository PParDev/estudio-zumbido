# Estudio Zumbido

Estudio de animación hecho en código: videos verticales para varios canales, con Remotion + Three.js, voz sintetizada
en local y sonido hecho a la medida. Las reglas del estudio están en [`CLAUDE.md`](CLAUDE.md); las de cada canal, en
`canales/<canal>/CLAUDE.md`. Con Codex u otro agente, ver [`AGENTS.md`](AGENTS.md).

## Qué trae el repositorio y qué no

- **Sí**: código (`src/`, `scripts/`), guiones, fuentes y documentos (`canales/`), el audio final de cada video
  (`public/audio/`: `mezcla.wav`, `palabras.json`, voces), las voces de referencia
  (`herramientas/chatterbox/referencia/`) y los scripts de voz.
- **No** (se regeneran o se instalan): `node_modules/`, los renders (`canales/*/out/`), y los Python portátiles con
  sus paquetes y modelos de `herramientas/chatterbox/` y `herramientas/qwen3tts/` (~20 GB).

## Reproducir un video (solo imagen y render)

Con el audio ya incluido no hace falta instalar nada de voz.

```
npm install                 # Node 20 o más nuevo (se usó v26), Remotion 4.0.542, three 0.187.0
npm run dev                 # estudio de Remotion
npx remotion render PocosMina canales/pocos/out/mina/mina.mp4 --gl=angle --concurrency=1 --timeout=240000
```

Los nombres de composición están en `src/Root.tsx`. `--gl=angle` hace falta en Windows; en Linux o Mac prueba sin él
(o con `--gl=swangle`). `npm run lint` revisa ESLint y TypeScript.

## Rehacer la mezcla

`npm run sonido:<video>` (ver `package.json`) rehace `mezcla.wav` a partir de las voces ya incluidas (en `pocos` y `dudas`
solo necesita Node; algunos scripts de `liminal` llaman a la voz de Windows).

## Rehacer la voz (opcional)

Las voces se hicieron en Windows, en CPU, con Python 3.11 portátil:

- **Qwen3-TTS + Whisper** (`herramientas/qwen3tts/`): paquetes exactos en
  [`requirements.txt`](herramientas/qwen3tts/requirements.txt). Modelos de Hugging Face en `herramientas/qwen3tts/hf`
  (`HF_HOME`): `Qwen/Qwen3-TTS-12Hz-1.7B-Base`, `Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign`,
  `openai/whisper-large-v3-turbo`. Instalación sugerida:
  ```
  python -m venv herramientas/qwen3tts/py311
  herramientas/qwen3tts/py311/Scripts/python -m pip install -r herramientas/qwen3tts/requirements.txt
  ```
  Si el sistema bloquea la DLL de `soxr` (pasa con Smart App Control en Windows), corre el script a través de
  `herramientas/qwen3tts/sin_soxr.py`.
- **Chatterbox** (`herramientas/chatterbox/`): paquetes en
  [`requirements.txt`](herramientas/chatterbox/requirements.txt), modelo `ResembleAI/chatterbox` en
  `herramientas/chatterbox/hf`.
- En la máquina original, `herramientas/chatterbox/py311/python311._pth` apunta con ruta absoluta a sus paquetes; en
  otra máquina usa un entorno virtual como el de arriba.

La síntesis con un modelo de voz en CPU no es determinista: rehacer la voz da un audio parecido, no idéntico. Para el
mismo resultado, usa el audio incluido.

## Voces

Las referencias `plancton_ref.wav` y `voz_ejemplo_12s.wav` son diseño del autor del estudio. No se usa la voz de
ninguna persona real sin su permiso (ver `CLAUDE.md`).
