"""Cuatro ajustes de Chatterbox con la misma voz de referencia y las mismas frases, para comparar de oído.

Uso: py311\\python.exe comparar_ajustes.py <referencia.wav> <carpeta-salida>
Saca chatterbox_<ajuste>.wav (frases unidas con 0.7 s de pausa) en la carpeta de salida.
"""
import os
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

sys.path.insert(0, str(Path(__file__).resolve().parent))
from narrar_cinta import recortar  # noqa: E402

FRASES = [
    "No voltees. Todavía no.",
    "Son las tres cuarenta y uno.",
    "La tienda lleva tres días cerrada.",
    "Uno. Si no hay cajero, deje el dinero exacto.",
    "Al fondo del pasillo hay alguien.",
    "Con tus ojos, no hay nadie.",
    "Te tiemblan las manos.",
    "Y tú sigues adentro.",
]

AJUSTES = {
    "1-calmada": dict(exaggeration=0.30, cfg_weight=0.30, temperature=0.6),
    "2-expresiva": dict(exaggeration=0.70, cfg_weight=0.40, temperature=0.8),
    "3-grave-lenta": dict(exaggeration=0.25, cfg_weight=0.15, temperature=0.6),
    "4-neutra": dict(exaggeration=0.50, cfg_weight=0.50, temperature=0.8),
    # pegada a la referencia: más guía y poca emoción, para que se cuele menos el "español promedio" del modelo
    "5-pegada": dict(exaggeration=0.30, cfg_weight=0.70, temperature=0.6),
}
# cuarto argumento opcional: ajustes a generar, separados por coma (ej. "5-pegada")
if len(sys.argv) > 4:
    AJUSTES = {k: v for k, v in AJUSTES.items() if k in sys.argv[4].split(",")}

referencia, salida = Path(sys.argv[1]), Path(sys.argv[2])
PREFIJO = sys.argv[3] if len(sys.argv) > 3 else "chatterbox"
salida.mkdir(parents=True, exist_ok=True)
torch.set_num_threads(os.cpu_count() or 4)
model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
for nombre, aj in AJUSTES.items():
    t0 = time.time()
    trozos = []
    for k, frase in enumerate(FRASES):
        torch.manual_seed(500 + k)
        wav = model.generate(frase, language_id="es", audio_prompt_path=str(referencia), **aj)
        x = recortar(wav.squeeze(0).cpu().numpy().astype(np.float32), model.sr, frase)
        trozos += [x, np.zeros(int(model.sr * 0.7), dtype=np.float32)]
    y = np.concatenate(trozos)
    y *= 0.89 / max(1e-6, float(np.abs(y).max()))  # pico a −1 dBFS
    sf.write(salida / f"{PREFIJO}_{nombre}.wav", y, model.sr, subtype="PCM_16")
    print(f"{nombre}: {len(y) / model.sr:.1f} s en {time.time() - t0:.0f} s", flush=True)
