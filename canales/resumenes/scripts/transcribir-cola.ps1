# Cola de transcripciones: espera a que no haya otro Whisper/Qwen corriendo (no caben dos en 16 GB de RAM) y
# transcribe uno por uno los videos indicados.
# Uso: powershell -File scripts\transcribir-cola.ps1 <carpeta>=<ID> [<carpeta>=<ID> ...]
#   <carpeta>: nombre en trabajo\ (y luego en src\videos\)   <ID>: ID del video original en C:\dev\referencias\alejo-igoa
param([Parameter(ValueFromRemainingArguments)] [string[]] $Videos)

$raiz = Split-Path -Parent $PSScriptRoot
$ff = Join-Path $raiz 'node_modules\@remotion\compositor-win32-x64-msvc\ffmpeg.exe'
$q = 'C:\dev\estudio-zumbido\herramientas\qwen3tts'
$env:HF_HOME = Join-Path $q 'hf'
$originales = Get-ChildItem -LiteralPath 'C:\dev\referencias\alejo-igoa\videos-1080p' -Filter *.mp4

foreach ($par in $Videos) {
    $carpeta, $id = $par -split '=', 2
    $w = Join-Path $raiz "trabajo\$carpeta"
    New-Item -ItemType Directory -Force $w | Out-Null
    $v = ($originales | Where-Object { $_.Name.Contains("[$id]") } | Select-Object -First 1).FullName
    if (-not $v) { Write-Output "${carpeta}: no encuentro el video $id"; continue }
    # Esperar turno: ningún python pesado (Whisper o Qwen) corriendo
    while (Get-Process python -ErrorAction SilentlyContinue) { Start-Sleep -Seconds 20 }
    Write-Output "$(Get-Date -Format HH:mm) ${carpeta}: transcribiendo"
    & $ff -v error -y -i $v -vn -ac 1 -ar 16000 "$w\audio16k.wav"
    & "$q\py311\python.exe" "$q\sin_soxr.py" "$q\transcribir.py" "$w\audio16k.wav" --palabras *> "$w\transcribir.log"
    Write-Output "$(Get-Date -Format HH:mm) ${carpeta}: listo (código $LASTEXITCODE)"
}
