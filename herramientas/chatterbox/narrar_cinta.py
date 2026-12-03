"""Narrador con Chatterbox (local, CPU) en el formato de voz-cruda/medidas.json que leen los scripts de sonido.

Uso:
  py311\\python.exe narrar_cinta.py <lineas.json> <referencia.wav> <carpeta-salida> [--solo n3,n7]

<lineas.json>: {"lineas": [{"id": "n0", "texto": "...", "hueco": 2.6}, ...]} (el voz-<cinta>.json de la cinta).
Saca, por línea, tres "rates" como los de Sabina: 0 = natural, 1 = 12 % más rápido, 2 = 25 % más rápido
(atempo de ffmpeg, sin cambiar el tono). El script de sonido elige el más lento que cabe en el hueco.

Tiempos por palabra: Chatterbox no da marcas de tiempo. Se estiman: se buscan los tramos con voz (pausas de más de
0.12 s bajo −40 dBFS); si hay tantos tramos como grupos de palabras separados por puntuación, cada grupo va en su
tramo; dentro de cada tramo las palabras se reparten por número de letras. Es una aproximación para el karaoke de
prueba; la versión publicada lleva voz humana y se vuelve a medir.

Solo voces que no sean de una persona real sin su permiso (regla del estudio).
"""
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
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent.parent
FFMPEG = RAIZ / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe"

TEMPOS = {0: 1.0, 1: 1.12, 2: 1.25}
AJUSTES = dict(exaggeration=0.35, cfg_weight=0.3, temperature=0.7)  # la variante "pausada" de la prueba
UMBRAL_DB = -40.0
PAUSA_MIN = 0.12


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
    # quita chasquidos sueltos (< 60 ms)
    return [t for t in tramos if t[1] - t[0] >= 0.06] or tramos


def palabras_con_tiempo(texto, x, sr):
    palabras = [(m.group(0), m.start()) for m in re.finditer(r"\S+", texto)]
    limpias = [re.sub(r"[^\wáéíóúüñÁÉÍÓÚÜÑ]", "", p) or p for p, _ in palabras]
    # grupos: se corta después de una palabra que termina en , . ; : ? !
    grupos, actual = [], []
    for k, (p, _) in enumerate(palabras):
        actual.append(k)
        if re.search(r"[,.;:?!…]$", p):
            grupos.append(actual)
            actual = []
    if actual:
        grupos.append(actual)
    tramos = tramos_con_voz(x, sr)
    if not tramos:
        tramos = [[0.0, len(x) / sr]]
    if len(tramos) != len(grupos):
        # junta tramos hasta tener tantos como grupos (une las pausas más cortas); si hay menos, todo en uno
        if len(tramos) > len(grupos):
            while len(tramos) > len(grupos):
                huecos = [tramos[i + 1][0] - tramos[i][1] for i in range(len(tramos) - 1)]
                i = int(np.argmin(huecos))
                tramos[i] = [tramos[i][0], tramos[i + 1][1]]
                del tramos[i + 1]
        else:
            tramos = [[tramos[0][0], tramos[-1][1]]]
            grupos = [list(range(len(palabras)))]
    salida = []
    for g, (a, b) in zip(grupos, tramos):
        pesos = np.array([max(2, len(limpias[k])) + 1 for k in g], dtype=float)
        bordes = a + (b - a) * np.concatenate([[0], np.cumsum(pesos) / pesos.sum()])
        for j, k in enumerate(g):
            salida.append({"texto": limpias[k], "t": round(float(bordes[j]), 4), "pos": palabras[k][1], "largo": len(limpias[k])})
    return salida, tramos


def recortar(x, sr, texto):
    """Quita lo que Chatterbox a veces agrega al final (respiraciones, chasquidos o sílabas sueltas tras una pausa
    larga) y deja 0.15 s de cola con fundido."""
    tramos = tramos_con_voz(x, sr)
    if not tramos:
        return x
    grupos = len(re.findall(r"[,.;:?!…](\s|$)", texto.strip())) or 1
    while len(tramos) > 1:
        a, b = tramos[-1]
        hueco = a - tramos[-2][1]
        corto = b - a < 0.2
        sobran = len(tramos) > grupos  # más tramos que frases separadas por puntuación
        if (corto and hueco > 0.3) or (sobran and hueco > 0.8) or len(tramos) > grupos + 1:
            tramos.pop()
        else:
            break
    fin = min(len(x), int((tramos[-1][1] + 0.15) * sr))
    y = x[:fin].copy()
    f = min(len(y), int(0.03 * sr))
    y[len(y) - f:] *= np.linspace(1, 0, f, dtype=np.float32)
    return y


def acelerar(src, dst, tempo):
    subprocess.run([str(FFMPEG), "-hide_banner", "-loglevel", "error", "-y", "-i", str(src),
                    "-filter:a", f"atempo={tempo}", "-c:a", "pcm_s16le", str(dst)], check=True)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    solo = None
    if "--solo" in sys.argv:
        solo = set(sys.argv[sys.argv.index("--solo") + 1].split(","))
        args = [a for a in args if a != sys.argv[sys.argv.index("--solo") + 1]]
    f_lineas, referencia, salida = Path(args[0]), Path(args[1]), Path(args[2])
    lineas = json.loads(f_lineas.read_text(encoding="utf-8-sig"))["lineas"]
    for r in ["crudo", *[f"rate-{r}" for r in TEMPOS]]:
        (salida / r).mkdir(parents=True, exist_ok=True)
    f_med = salida / "medidas.json"
    previas = json.loads(f_med.read_text(encoding="utf-8")) if f_med.exists() else {"medidas": []}
    # --recortar: no genera; vuelve a recortar y medir desde crudo/
    solo_recortar = "--recortar" in sys.argv
    # --semilla N: otra toma de las líneas de --solo
    semilla = int(sys.argv[sys.argv.index("--semilla") + 1]) if "--semilla" in sys.argv else 1000

    t0 = time.time()
    model = None
    if not solo_recortar:
        torch.set_num_threads(os.cpu_count() or 4)
        model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
        print(f"modelo cargado en {time.time() - t0:.0f} s", flush=True)

    medidas = [m for m in previas["medidas"] if solo is not None and m["id"] not in solo]
    for k, l in enumerate(lineas):
        if solo is not None and l["id"] not in solo:
            continue
        t1 = time.time()
        crudo = salida / "crudo" / f"{l['id']}.wav"
        if model is not None:
            torch.manual_seed(semilla + k)
            wav = model.generate(l["texto"], language_id="es", audio_prompt_path=str(referencia), **AJUSTES)
            sf.write(crudo, wav.squeeze(0).cpu().numpy().astype(np.float32), model.sr, subtype="PCM_16")
        x, sr0 = sf.read(crudo, dtype="float32")
        base = salida / "rate-0" / f"{l['id']}.wav"
        sf.write(base, recortar(x, sr0, l["texto"]), sr0, subtype="PCM_16")
        for r, tempo in TEMPOS.items():
            f = salida / f"rate-{r}" / f"{l['id']}.wav"
            if r:
                acelerar(base, f, tempo)
            y, sr = sf.read(f, dtype="float32")
            palabras, tramos = palabras_con_tiempo(l["texto"], y, sr)
            ini, fin = tramos[0][0], tramos[-1][1]
            medidas.append({
                "id": l["id"], "rate": r, "texto": l["texto"], "hueco": l.get("hueco"), "total": round(len(y) / sr, 4),
                "inicio": round(ini, 4), "voz": round(fin - ini, 4), "sobra": round((l.get("hueco") or 0) - (fin - ini), 3),
                "archivo": f"rate-{r}/{l['id']}.wav", "palabras": palabras,
            })
        m0 = medidas[-3]
        print(f"{l['id']:>4} voz {m0['voz']:.2f} s (hueco {l.get('hueco')}) en {time.time() - t1:.0f} s  {l['texto']}", flush=True)
        orden = {x["id"]: i for i, x in enumerate(lineas)}
        medidas.sort(key=lambda m: (orden.get(m["id"], 999), m["rate"]))
        f_med.write_text(json.dumps({
            "voz": f"Chatterbox Multilingual (local), referencia {referencia.name}, {AJUSTES}",
            "nota": "palabras[].t estimado (tramos con voz + reparto por letras), no medido",
            "sampleRate": sr0, "umbralDb": UMBRAL_DB, "generado": time.strftime("%Y-%m-%dT%H:%M:%S"),
            "medidas": medidas,
        }, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"listo en {time.time() - t0:.0f} s -> {f_med}", flush=True)


if __name__ == "__main__":
    main()
