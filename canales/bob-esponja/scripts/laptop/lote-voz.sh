#!/bin/bash
# En el laptop: voz plancton de varios videos seguidos con la tarjeta, tomando el candado ~/gpu.lock (acordado con
# resumenes) una sola vez para todo el lote. Lee ~/bob/<video>/voz/lineas.json y deja ahí medidas.json y los audios.
# Uso: bash lote-voz.sh <video> [<video> …]
until [ -z "$(nvidia-smi --query-compute-apps=pid --format=csv,noheader)" ] && (set -o noclobber; echo "bob-esponja voz $(date +%H:%M)" > ~/gpu.lock) 2>/dev/null; do sleep 30; done
trap 'rm -f ~/gpu.lock' EXIT
for v in "$@"; do
  echo "voz $v: $(date +%H:%M)"
  (cd ~/qwen3tts && QWEN_DEVICE=cuda HF_HOME=~/hf ~/venv/bin/python narrar_cinta_qwen.py ~/bob/$v/voz/lineas.json ~/ref/plancton_ref.wav ~/bob/$v/voz 2>&1 | grep -E "listo|estimado|Error" | tail -3)
done
echo "fin: $(date +%H:%M)"
