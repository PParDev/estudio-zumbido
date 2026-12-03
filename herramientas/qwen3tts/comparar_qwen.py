"""Voces diseñadas con Qwen3-TTS VoiceDesign (local, CPU, Apache 2.0): una descripción -> una voz nueva.

Uso: py311\\python.exe comparar_qwen.py <carpeta-salida> [voz ...]
Cada voz dice las 8 frases de prueba de una sola vez (así la voz no cambia entre frases).
Las descripciones no imitan a ninguna persona real.
"""
import os
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

MODELO = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"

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

VOCES = {
    "a-hombre-grave": "Voz masculina adulta, grave y tranquila. Español de México neutro, sin acento de España. Habla "
                      "despacio y en voz baja, con pausas, como quien cuenta algo inquietante sin dramatizar.",
    "b-mujer-serena": "Voz femenina adulta, seria y serena. Español de México neutro, sin acento de España. Tono bajo, "
                      "ritmo pausado y calmado, cercana, sin dramatizar.",
    "c-hombre-joven-tenso": "Voz masculina joven, cansada y un poco nerviosa, casi susurrando. Español de México neutro, "
                            "sin acento de España. Frases cortas con pausas.",
}

salida = Path(sys.argv[1])
elegidas = sys.argv[2:] or list(VOCES)
salida.mkdir(parents=True, exist_ok=True)
torch.set_num_threads(os.cpu_count() or 4)
t0 = time.time()
tts = Qwen3TTSModel.from_pretrained(MODELO, device_map="cpu", dtype=torch.float32)
print(f"modelo cargado en {time.time() - t0:.0f} s; idiomas: {sorted(tts.model.get_supported_languages() or [])}", flush=True)
texto = "\n".join(FRASES)
for nombre in elegidas:
    t1 = time.time()
    torch.manual_seed(7)
    wavs, sr = tts.generate_voice_design(text=texto, instruct=VOCES[nombre], language="spanish")
    y = np.asarray(wavs[0], dtype=np.float32)
    y *= 0.89 / max(1e-6, float(np.abs(y).max()))  # pico a −1 dBFS
    sf.write(salida / f"qwen_{nombre}.wav", y, sr, subtype="PCM_16")
    print(f"{nombre}: {len(y) / sr:.1f} s en {time.time() - t1:.0f} s", flush=True)
