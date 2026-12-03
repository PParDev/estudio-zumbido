"""Tiempos por palabra de las tomas de narrar_cinta_qwen.py, alineando palabra por palabra con Whisper (difflib).
Sirve cuando Whisper escribe números con cifras: solo se interpolan las palabras que no casan, no toda la frase.
Uso (con herramientas/qwen3tts/py311/python.exe y HF_HOME): alinear-palabras.py <carpeta-de-voz>   → actualiza medidas.json"""
import difflib, json, re, sys
from pathlib import Path
import librosa, numpy as np, soundfile as sf, torch
from transformers import pipeline

L = r"[^\wáéíóúüñÁÉÍÓÚÜÑ]"
d = Path(sys.argv[1])
med = json.loads((d / "medidas.json").read_text(encoding="utf-8"))
asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3-turbo", device="cpu", dtype=torch.float32)
base = {}
for m in [m for m in med["medidas"] if m["rate"] == 0]:
    x, sr = sf.read(d / m["archivo"], dtype="float32")
    y = librosa.resample(x, orig_sr=sr, target_sr=16000)
    r = asr({"raw": y, "sampling_rate": 16000}, return_timestamps="word", generate_kwargs={"language": "spanish", "task": "transcribe"})
    ch = [c for c in r["chunks"] if re.sub(L, "", c["text"])]
    oidas = [re.sub(L, "", c["text"]).lower() for c in ch]
    dice = [p["texto"].lower() for p in m["palabras"]]
    t = [None] * len(dice)
    fin = m["inicio"] + m["voz"]
    for op, a0, a1, b0, b1 in difflib.SequenceMatcher(None, dice, oidas, autojunk=False).get_opcodes():
        if op == "equal":
            for k in range(a1 - a0):
                t[a0 + k] = float(ch[b0 + k]["timestamp"][0])
        elif a1 > a0:
            ini = float(ch[b0]["timestamp"][0]) if b0 < b1 else (float(ch[b0 - 1]["timestamp"][1] or fin) if b0 else m["inicio"])
            sig = float(ch[b1]["timestamp"][0]) if b1 < len(ch) else fin
            w = np.array([len(x) + 1 for x in dice[a0:a1]], float)
            c = np.concatenate([[0], np.cumsum(w)[:-1]]) / w.sum()
            for k in range(a1 - a0):
                t[a0 + k] = ini + (sig - ini) * c[k]
    for k in range(1, len(t)):
        t[k] = max(t[k], t[k - 1] + 0.04)
    base[m["id"]] = t
    print(m["id"], f"voz {m['voz']:.2f}", r["text"].strip(), "|", " ".join(f"{p}@{v:.2f}" for p, v in zip(dice, t)), flush=True)
tempo = {0: 1.0, 1: 1.12, 2: 1.25}
for m in med["medidas"]:
    for p, v in zip(m["palabras"], base[m["id"]]):
        p["t"] = round(v / tempo[m["rate"]], 4)
    m["tiempos"] = "whisper alineado"
(d / "medidas.json").write_text(json.dumps(med, ensure_ascii=False, indent=1), encoding="utf-8")
