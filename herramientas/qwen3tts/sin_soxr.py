# Corre un script de Python sin la DLL de soxr (Smart App Control la bloquea en esta máquina).
# Uso: py311\python.exe herramientas\qwen3tts\sin_soxr.py <script.py> [args...]
# Cambia soxr.resample por scipy.signal.resample_poly; el resultado puede diferir en lo inaudible.
import sys, types, runpy
import numpy as np
m = types.ModuleType("soxr")
def resample(x, in_rate, out_rate, quality="HQ"):
    from scipy.signal import resample_poly
    from math import gcd
    g = gcd(int(in_rate), int(out_rate))
    return resample_poly(x, int(out_rate)//g, int(in_rate)//g, axis=0).astype(x.dtype)
m.resample = resample
m.__version__ = "0.0"
sys.modules["soxr"] = m
script = sys.argv[1]
sys.argv = sys.argv[1:]
runpy.run_path(script, run_name="__main__")
