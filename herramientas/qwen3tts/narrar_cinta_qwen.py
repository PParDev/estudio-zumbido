"""Narrador de una cinta con Qwen3-TTS Base 1.7B (clon ICL: referencia + su transcripción), en el mismo formato de
voz-cruda/medidas.json que leen los scripts de sonido (rates 0/1/2 = natural, 12 % y 25 % más rápido).

Uso:
  py311\\python.exe narrar_cinta_qwen.py <lineas.json> <referencia.wav> <carpeta-salida> [--solo n3,n7] [--semilla N]
      [--recortar]
La transcripción de la referencia se lee de <referencia>.txt. Solo voces del usuario o diseñadas por él.

Tiempos por palabra: Whisper large-v3-turbo sobre cada toma (tiempos reales). Si Whisper no devuelve las mismas
palabras que el guion (p. ej. escribe números con cifras), se estiman por tramos con voz y largo de cada palabra.
"""
import gc
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent.parent
FFMPEG = RAIZ / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe"
if not FFMPEG.exists():  # Linux: el ffmpeg del sistema
    import shutil
    FFMPEG = Path(shutil.which("ffmpeg") or "ffmpeg")
MODELO = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
TEMPOS = {0: 1.0, 1: 1.12, 2: 1.25}
UMBRAL_DB = -40.0
# En la PC con tarjeta NVIDIA: QWEN_DEVICE=cuda (bfloat16 la voz, float16 Whisper). Por omisión, CPU como siempre.
DISPOSITIVO = os.environ.get("QWEN_DEVICE", "cpu")
TIPO_TTS = torch.bfloat16 if DISPOSITIVO == "cuda" else torch.float32
TIPO_ASR = torch.float16 if DISPOSITIVO == "cuda" else torch.float32
PAUSA_MIN = 0.12
LETRAS = r"[^\wáéíóúüñÁÉÍÓÚÜÑ]"


def tramos_con_voz(x, sr):
    hop = int(sr * 0.005)
    n = len(x) // hop
    pico = np.abs(x[: n * hop]).reshape(n, hop).max(axis=1)
    activo = pico >= 10 ** (UMBRAL_DB / 20)
    tramos, ini, ultimo = [], None, None
    for k, a in enumerate(activo):
        t = k * hop / sr
        if a:
            if ini is None:
                ini = t
            elif ultimo is not None and t - ultimo > PAUSA_MIN:
                tramos.append([ini, ultimo])
                ini = t
            ultimo = t + hop / sr
    if ini is not None:
        tramos.append([ini, ultimo])
    return [t for t in tramos if t[1] - t[0] >= 0.06] or tramos


def recortar(x, sr, texto):
    tramos = tramos_con_voz(x, sr)
    if not tramos:
        return x
    grupos = len(re.findall(r"[,.;:?!…](\s|$)", texto.strip())) or 1
    while len(tramos) > 1:
        a, b = tramos[-1]
        hueco = a - tramos[-2][1]
        corto = b - a < 0.2
        if (corto and hueco > 0.3) or (len(tramos) > grupos and hueco > 0.8) or len(tramos) > grupos + 1:
            tramos.pop()
        else:
            break
    ini = max(0, int((tramos[0][0] - 0.03) * sr))
    fin = min(len(x), int((tramos[-1][1] + 0.15) * sr))
    y = x[ini:fin].copy()
    f = min(len(y), int(0.03 * sr))
    y[len(y) - f:] *= np.linspace(1, 0, f, dtype=np.float32)
    return y


def estimadas(texto, x, sr):
    palabras = [(m.group(0), m.start()) for m in re.finditer(r"\S+", texto)]
    limpias = [re.sub(LETRAS, "", p) or p for p, _ in palabras]
    tramos = tramos_con_voz(x, sr) or [[0.0, len(x) / sr]]
    a, b = tramos[0][0], tramos[-1][1]
    pesos = np.array([max(2, len(w)) + 1 for w in limpias], dtype=float)
    bordes = a + (b - a) * np.concatenate([[0], np.cumsum(pesos) / pesos.sum()])
    return [{"texto": limpias[k], "t": round(float(bordes[k]), 4), "pos": palabras[k][1], "largo": len(limpias[k])}
            for k in range(len(palabras))], tramos


def con_whisper(asr, texto, x, sr):
    import librosa
    palabras = [(m.group(0), m.start()) for m in re.finditer(r"\S+", texto)]
    limpias = [re.sub(LETRAS, "", p) or p for p, _ in palabras]
    y = librosa.resample(x, orig_sr=sr, target_sr=16000) if sr != 16000 else x
    r = asr({"raw": y.astype(np.float32), "sampling_rate": 16000}, return_timestamps="word",
            generate_kwargs={"language": "spanish", "task": "transcribe"})
    oidas = [re.sub(LETRAS, "", c["text"]).lower() for c in r["chunks"]]
    if len(oidas) != len(limpias) or sum(o == w.lower() for o, w in zip(oidas, limpias)) < 0.6 * len(limpias):
        return None, r["text"].strip()
    return [{"texto": limpias[k], "t": round(float(r["chunks"][k]["timestamp"][0]), 4), "pos": palabras[k][1],
             "largo": len(limpias[k])} for k in range(len(palabras))], r["text"].strip()


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    valor = lambda f: sys.argv[sys.argv.index(f) + 1] if f in sys.argv else None  # noqa: E731
    solo = set(valor("--solo").split(",")) if valor("--solo") else None
    semilla = int(valor("--semilla") or 1000)
    args = [a for a in args if a not in (valor("--solo"), valor("--semilla"))]
    f_lineas, ref, salida = Path(args[0]), Path(args[1]), Path(args[2])
    lineas = json.loads(f_lineas.read_text(encoding="utf-8-sig"))["lineas"]
    for r in ["crudo", *[f"rate-{r}" for r in TEMPOS]]:
        (salida / r).mkdir(parents=True, exist_ok=True)
    elegidas = [l for l in lineas if solo is None or l["id"] in solo]
    torch.set_num_threads(os.cpu_count() or 4)
    t0 = time.time()

    # 1) voz (el modelo se libera antes de cargar Whisper: no caben los dos en 16 GB)
    if "--recortar" not in sys.argv:
        from qwen_tts import Qwen3TTSModel
        tts = Qwen3TTSModel.from_pretrained(MODELO, device_map=DISPOSITIVO, dtype=TIPO_TTS)
        ref_text = ref.with_suffix(".txt").read_text(encoding="utf-8").strip()
        for k, l in enumerate(lineas):
            if l not in elegidas:
                continue
            t1 = time.time()
            torch.manual_seed(semilla + k)
            wavs, sr = tts.generate_voice_clone(text=l["texto"], language="spanish", ref_audio=str(ref), ref_text=ref_text)
            sf.write(salida / "crudo" / f"{l['id']}.wav", np.asarray(wavs[0], dtype=np.float32), sr, subtype="PCM_16")
            print(f"{l['id']:>4} generada en {time.time() - t1:.0f} s", flush=True)
        del tts
        gc.collect()

    # 2) recorte, rates y tiempos por palabra
    from transformers import pipeline
    asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3-turbo", device=DISPOSITIVO, dtype=TIPO_ASR)
    f_med = salida / "medidas.json"
    previas = json.loads(f_med.read_text(encoding="utf-8")) if f_med.exists() else {"medidas": []}
    ids = {l["id"] for l in elegidas}
    medidas = [m for m in previas["medidas"] if m["id"] not in ids]
    for l in elegidas:
        x, sr0 = sf.read(salida / "crudo" / f"{l['id']}.wav", dtype="float32")
        sf.write(salida / "rate-0" / f"{l['id']}.wav", recortar(x, sr0, l["texto"]), sr0, subtype="PCM_16")
        for r, tempo in TEMPOS.items():
            f = salida / f"rate-{r}" / f"{l['id']}.wav"
            if r:
                subprocess.run([str(FFMPEG), "-hide_banner", "-loglevel", "error", "-y", "-i",
                                str(salida / "rate-0" / f"{l['id']}.wav"), "-filter:a", f"atempo={tempo}",
                                "-c:a", "pcm_s16le", str(f)], check=True)
            y, sr = sf.read(f, dtype="float32")
            tramos = tramos_con_voz(y, sr) or [[0.0, len(y) / sr]]
            if r == 0:  # Whisper solo mide la toma natural; las rápidas son la misma con los tiempos escalados
                base, oido = con_whisper(asr, l["texto"], y, sr)
                fuente = "whisper"
                if base is None:
                    base, _ = estimadas(l["texto"], y, sr)
                    fuente = "estimado"
            palabras = [{**p, "t": round(p["t"] / tempo, 4)} for p in base]
            ini, fin = tramos[0][0], tramos[-1][1]
            medidas.append({
                "id": l["id"], "rate": r, "texto": l["texto"], "hueco": l.get("hueco"), "total": round(len(y) / sr, 4),
                "inicio": round(ini, 4), "voz": round(fin - ini, 4), "sobra": round((l.get("hueco") or 0) - (fin - ini), 3),
                "archivo": f"rate-{r}/{l['id']}.wav", "palabras": palabras, "tiempos": fuente, "oido": oido,
            })
            if r == 0:
                print(f"{l['id']:>4} voz {fin - ini:.2f} s (hueco {l.get('hueco')}) [{fuente}] oído: {oido}", flush=True)
    orden = {x["id"]: i for i, x in enumerate(lineas)}
    medidas.sort(key=lambda m: (orden.get(m["id"], 999), m["rate"]))
    f_med.write_text(json.dumps({
        "voz": f"Qwen3-TTS Base 1.7B (local), clon ICL de {ref.name}",
        "nota": "palabras[].t de Whisper large-v3-turbo cuando coincide con el guion ('tiempos': 'whisper'); si no, estimado",
        "sampleRate": sr0, "umbralDb": UMBRAL_DB, "generado": time.strftime("%Y-%m-%dT%H:%M:%S"), "medidas": medidas,
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"listo en {time.time() - t0:.0f} s -> {f_med}", flush=True)


if __name__ == "__main__":
    main()
