"""Transcribe audios en español con Whisper large-v3-turbo (local, CPU, MIT).

Uso: py311\\python.exe transcribir.py <audio.wav> [...]
Escribe <audio>.txt junto a cada audio y lo imprime. Con --palabras también escribe <audio>.palabras.json
(tiempos por palabra, útiles para el karaoke).
"""
import json
import sys
from pathlib import Path

import soundfile as sf
import torch
from transformers import pipeline

import numpy as np

PALABRAS = "--palabras" in sys.argv
archivos = [Path(a) for a in sys.argv[1:] if not a.startswith("--")]
torch.set_num_threads(8)
import os
DISPOSITIVO = os.environ.get("QWEN_DEVICE", "cpu")  # cuda en la PC con tarjeta NVIDIA
asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3-turbo", device=DISPOSITIVO,
               torch_dtype=torch.float16 if DISPOSITIVO == "cuda" else torch.float32)
for f in archivos:
    x, sr = sf.read(f, dtype="float32")
    if x.ndim > 1:
        x = x.mean(axis=1)
    if sr != 16000:
        import librosa
        x = librosa.resample(x, orig_sr=sr, target_sr=16000)
    r = asr({"raw": x.astype(np.float32), "sampling_rate": 16000},
            generate_kwargs={"language": "spanish", "task": "transcribe", "num_beams": 1},
            return_timestamps="word" if PALABRAS else False, chunk_length_s=30)
    texto = r["text"].strip()
    f.with_suffix(".txt").write_text(texto + "\n", encoding="utf-8")
    if PALABRAS:
        f.with_suffix(".palabras.json").write_text(json.dumps(r["chunks"], ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"== {f.name}\n{texto}", flush=True)
