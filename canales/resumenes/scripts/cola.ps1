# Cola de trabajos pesados: corre uno a la vez (Whisper, Qwen y el render no caben juntos en 16 GB de RAM).
# Cada trabajo es un archivo trabajo\_cola\pendiente\<orden>-<nombre>.txt con una línea "<tipo> <carpeta> <arg>":
#   transcribir <carpeta> <ID del original>    Whisper -> trabajo\<carpeta>\audio16k.palabras.json
#   hojas       <carpeta> <ID del original>    hojas de fotogramas cada 4 s -> trabajo\<carpeta>\hojas
#   voz         <carpeta> <IdComposicion>      voz plancton (rate 0) y registro en src\Root.tsx
#   render      <carpeta> <IdComposicion>      out\videos\<carpeta>\video.mp4 masterizado a -14 LUFS
# Se corren por orden de nombre; un número menor se adelanta. Al terminar deja hecho\<nombre>.fin con el código.
# Uso: powershell -File scripts\cola.ps1 [-HorasOcioso 4]
param([double]$HorasOcioso = 4)

$raiz = Split-Path -Parent $PSScriptRoot
Set-Location $raiz
$cola = Join-Path $raiz 'trabajo\_cola'
$pend = "$cola\pendiente"; $hecho = "$cola\hecho"; $logs = "$cola\logs"
New-Item -ItemType Directory -Force $pend, $hecho, $logs | Out-Null
$limite = (Get-Date).AddHours($HorasOcioso)

while ((Get-Date) -lt $limite) {
    $job = Get-ChildItem -LiteralPath $pend -Filter *.txt | Sort-Object Name | Select-Object -First 1
    if (-not $job) { Start-Sleep -Seconds 20; continue }
    # Esperar a que no haya otro Whisper/Qwen corriendo fuera de la cola
    while (Get-Process python -ErrorAction SilentlyContinue) { Start-Sleep -Seconds 20 }
    $tipo, $carpeta, $arg = (Get-Content -LiteralPath $job.FullName -Raw).Trim() -split '\s+'
    $nombre = $job.BaseName
    $log = "$logs\$nombre.log"
    Write-Output "$(Get-Date -Format HH:mm) ${nombre}: empieza"
    $codigo = 0
    switch ($tipo) {
        'transcribir' { powershell -NoProfile -File scripts\transcribir-cola.ps1 "$carpeta=$arg" *> $log; $codigo = $LASTEXITCODE }
        'hojas' { node scripts\hojas-video.cjs $carpeta $arg *> $log; $codigo = $LASTEXITCODE }
        'voz' {
            npm run voz -- $carpeta $arg --rate 0 *> $log; $codigo = $LASTEXITCODE
            if ($codigo -eq 0) { node scripts\registrar.cjs $arg $carpeta *>> $log; $codigo = $LASTEXITCODE }
        }
        'render' {
            New-Item -ItemType Directory -Force "out\videos\$carpeta" | Out-Null
            npx remotion render $arg "out/videos/$carpeta/video.mp4" --gl=angle --concurrency=1 --timeout=240000 *> $log; $codigo = $LASTEXITCODE
            if ($codigo -eq 0) { npm run master -- "out/videos/$carpeta/video.mp4" *>> $log; $codigo = $LASTEXITCODE }
        }
        default { "tipo desconocido: $tipo" | Out-File $log; $codigo = 99 }
    }
    Move-Item -LiteralPath $job.FullName -Destination "$hecho\$($job.Name)" -Force
    Set-Content -LiteralPath "$hecho\$nombre.fin" -Value "$codigo"
    Write-Output "$(Get-Date -Format HH:mm) ${nombre}: fin (código $codigo)"
    $limite = (Get-Date).AddHours($HorasOcioso)
}
Write-Output "$(Get-Date -Format HH:mm) cola sin trabajos por $HorasOcioso h: termino"
