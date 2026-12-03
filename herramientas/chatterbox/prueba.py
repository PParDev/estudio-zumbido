"""Prueba de Chatterbox Multilingual (local, CPU) con frases del narrador de "cliente-detras".

Usa la voz por defecto del modelo (sin voz de referencia: no se copia la voz de nadie).
Saca dos variantes para comparar cuánto acento inglés se cuela.
"""
import os
import sys
import time
from pathlib import Path

import torch
import torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

AQUI = Path(__file__).parent
SALIDA = AQUI / "pruebas"
SALIDA.mkdir(exist_ok=True)

FRASES = [
    "No voltees. Todavía no.",
    "Son las tres cuarenta y uno.",
    "Solo vienes por agua.",
    "La tienda lleva tres días cerrada.",
    "Pero las luces siguen prendidas.",
    "Uno. Si no hay cajero, deje el dinero exacto.",
    "Dos. No use el baño.",
    "Cámara dos. Al fondo del pasillo hay alguien.",
    "Con tus ojos, no hay nadie.",
    "No voltees.",
]

# Voz de referencia opcional (primer argumento). Solo voces que no sean de una persona real sin permiso.
REFERENCIA = sys.argv[1] if len(sys.argv) > 1 else None
PREFIJO = Path(REFERENCIA).stem + "_" if REFERENCIA else ""

# (nombre, exaggeration, cfg_weight, temperature)
if REFERENCIA:
    VARIANTES = [
        ("a_normal", 0.45, 0.5, 0.8),  # ajustes por defecto: el acento sale de la referencia
        ("b_pausado", 0.35, 0.3, 0.7),  # menos guía y menos emoción: más lento y bajo
    ]
else:
    VARIANTES = [
        ("a_cfg0", 0.35, 0.0, 0.7),   # cfg 0: lo que recomienda el README para hablar otro idioma con la voz por defecto
        ("b_cfg03", 0.35, 0.3, 0.7),  # un poco más de guía: más estable, quizá más acento
    ]

PAUSA_S = 0.6

torch.set_num_threads(os.cpu_count() or 4)
t0 = time.time()
model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
print(f"modelo cargado en {time.time() - t0:.0f} s", flush=True)

for nombre, exag, cfg, temp in VARIANTES:
    torch.manual_seed(7)
    trozos = []
    silencio = torch.zeros(1, int(model.sr * PAUSA_S))
    t1 = time.time()
    for i, frase in enumerate(FRASES):
        wav = model.generate(frase, language_id="es", audio_prompt_path=REFERENCIA,
                             exaggeration=exag, cfg_weight=cfg, temperature=temp)
        trozos += [wav, silencio]
        print(f"[{nombre}] {i + 1}/{len(FRASES)} {frase}", flush=True)
    audio = torch.cat(trozos, dim=1)
    ruta = SALIDA / f"chatterbox_{PREFIJO}{nombre}.wav"
    ta.save(str(ruta), audio, model.sr)
    dur = audio.shape[1] / model.sr
    print(f"[{nombre}] listo: {ruta} ({dur:.1f} s de audio en {time.time() - t1:.0f} s)", flush=True)

sys.exit(0)
