#!/bin/bash
# En el laptop: render y masterizado (−14 LUFS) de varias composiciones seguidas, con el candado ~/gpu.lock.
# Uso: bash lote-render.sh <Composicion>:<video> […]   -> ~/bob-esponja/out/capitulos/<video>/video.mp4
until (set -o noclobber; echo "bob-esponja render $(date +%H:%M)" > ~/gpu.lock) 2>/dev/null; do sleep 30; done
trap 'rm -f ~/gpu.lock' EXIT
export PATH=~/node/bin:$PATH
cd ~/bob-esponja
for par in "$@"; do
  c="${par%%:*}"; v="${par##*:}"
  echo "render $c: $(date +%H:%M)"
  mkdir -p "out/capitulos/$v"
  npx remotion render "$c" "out/capitulos/$v/video.mp4" --concurrency=8 --timeout=240000 --log=error || { echo "FALLÓ $c"; continue; }
  npm run master -- "out/capitulos/$v/video.mp4" 2>&1 | grep -E "Final"
done
echo "fin: $(date +%H:%M)"
