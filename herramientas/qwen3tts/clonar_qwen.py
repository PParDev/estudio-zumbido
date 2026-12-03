"""Clona una voz (tuya o diseñada por ti, nunca de otra persona) con Qwen3-TTS Base 1.7B, en modo ICL: referencia +
su transcripción exacta, para que copie también acento, ritmo y entonación.

Uso: py311\\python.exe clonar_qwen.py <referencia.wav> <carpeta-salida> <nombre> [--solo-timbre]
La transcripción se lee de <referencia>.txt (la escribe transcribir.py; corrígela si Whisper se equivocó).
--solo-timbre: usa solo la huella de la voz (sin transcripción), para comparar.
"""
import os
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

MODELO = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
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

ref, salida, nombre = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
solo_timbre = "--solo-timbre" in sys.argv
ref_text = None if solo_timbre else ref.with_suffix(".txt").read_text(encoding="utf-8").strip()
salida.mkdir(parents=True, exist_ok=True)
torch.set_num_threads(os.cpu_count() or 4)
t0 = time.time()
tts = Qwen3TTSModel.from_pretrained(MODELO, device_map="cpu", dtype=torch.float32)
print(f"modelo cargado en {time.time() - t0:.0f} s", flush=True)
torch.manual_seed(7)
t1 = time.time()
wavs, sr = tts.generate_voice_clone(text="\n".join(FRASES), language="spanish", ref_audio=str(ref),
                                    ref_text=ref_text, x_vector_only_mode=solo_timbre)
y = np.asarray(wavs[0], dtype=np.float32)
y *= 0.89 / max(1e-6, float(np.abs(y).max()))
sufijo = "solo-timbre" if solo_timbre else "con-texto"
sf.write(salida / f"qwen-clon_{nombre}_{sufijo}.wav", y, sr, subtype="PCM_16")
print(f"{nombre} ({sufijo}): {len(y) / sr:.1f} s en {time.time() - t1:.0f} s", flush=True)
