# Voz y render de varios videos en el laptop con tarjeta NVIDIA (decisión del usuario, 2026-12-09: el trabajo pesado
# va allá). Corre en la PC principal y manda todo por SSH.
#
# Uso: powershell -File scripts\laptop\lote.ps1 -Videos erizo,santuario [-SoloVoz] [-SoloRender]
#   Por cada <video> espera src/videos/<video>/script.ts y tomas.json, y una composición registrada en src/Root.tsx con
#   id "<Id>Difuminado" e idVoz "<Id>Plancton", donde <Id> es el nombre del componente viejo (p. ej. Erizo) o el que
#   diga src/videos/<video>/id.txt.
# 1. Escribe lineas.json (node scripts/voz-plancton.cjs … --lineas) y las manda al laptop.
# 2. Genera la voz de todos con un solo candado (lote-voz.sh), la trae e importa (--importar, rate 0).
# 3. Copia src/ y los recursos de cada video al laptop, renderiza y masteriza (lote-render.sh).
# 4. Mueve la versión vieja a out/pruebas/versiones-viejas/<video>/ (nunca se borra) y trae el video nuevo a
#    out/capitulos/<video>/video.mp4.
param([string[]]$Videos, [switch]$SoloVoz, [switch]$SoloRender)
$ErrorActionPreference = 'Stop'
$k = "$HOME\.ssh\pardo_server"
$h = 'pardo@192.168.1.186'
$raiz = Split-Path (Split-Path $PSScriptRoot)
Set-Location $raiz
$Videos = $Videos | ForEach-Object { $_ -split ',' } | Where-Object { $_ }

function Get-Id($v) {
  $f = "src\videos\$v\id.txt"
  if (Test-Path $f) { return (Get-Content $f -Raw).Trim() }
  $tsx = Get-ChildItem "src\videos\$v" -Filter *.tsx | Where-Object { $_.Name -notmatch 'Difuminado|Narrada' } | Select-Object -First 1
  return $tsx.BaseName
}
function Send-Laptop($comando) { ssh -i $k $h $comando; if ($LASTEXITCODE -ne 0) { throw "falló en el laptop: $comando" } }

foreach ($sh in 'lote-voz.sh', 'lote-render.sh') {
  [IO.File]::WriteAllText("$env:TEMP\$sh", ((Get-Content "$PSScriptRoot\$sh" -Raw) -replace "`r", ''))
  scp -i $k "$env:TEMP\$sh" "${h}:bob/$sh" | Out-Null
}

if (-not $SoloRender) {
  foreach ($v in $Videos) {
    $id = Get-Id $v
    node scripts/voz-plancton.cjs $v "${id}Plancton" --lineas | Out-Null
    Send-Laptop "mkdir -p ~/bob/$v/voz && rm -rf ~/bob/$v/voz/*"
    scp -i $k "out\pruebas\voces\$v\lineas.json" "${h}:bob/$v/voz/" | Out-Null
  }
  Send-Laptop "bash ~/bob/lote-voz.sh $($Videos -join ' ')"
  foreach ($v in $Videos) {
    $id = Get-Id $v
    $local = "out\pruebas\voces\$v"
    Get-ChildItem $local -Directory -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force
    scp -i $k -r "${h}:bob/$v/voz/*" "$local\" | Out-Null
    node scripts/voz-plancton.cjs $v "${id}Plancton" --rate 0 --importar
  }
}
if ($SoloVoz) { return }

# Recursos de cada video para el render
$lista = @('src', 'package.json', 'package-lock.json', 'tsconfig.json', 'remotion.config.ts', 'public/musica')
$pares = @()
foreach ($v in $Videos) {
  $id = Get-Id $v
  $carpeta = (Get-Content "src\videos\$v\tomas.json" -Raw | ConvertFrom-Json).carpeta
  $lista += "public/clips/$carpeta", "public/imagenes/$carpeta", "public/voiceover/${id}Plancton"
  $pares += "${id}Difuminado:$v"
}
$tar = "$env:TEMP\bob-lote.tar"
tar -cf $tar @($lista | Select-Object -Unique)
scp -i $k $tar "${h}:bob-esponja/bob-lote.tar" | Out-Null
Send-Laptop 'cd ~/bob-esponja && tar -xf bob-lote.tar && rm bob-lote.tar && export PATH=~/node/bin:$PATH && npm ci --no-audit --no-fund >/dev/null 2>&1; echo ok'
Send-Laptop "bash ~/bob/lote-render.sh $($pares -join ' ')"

foreach ($v in $Videos) {
  $dir = "out\capitulos\$v"
  $viejo = "out\pruebas\versiones-viejas\$v"
  if ((Test-Path "$dir\video.mp4") -and -not (Test-Path "$viejo\video.mp4")) {
    New-Item -ItemType Directory -Force $viejo | Out-Null
    foreach ($a in 'video.mp4', 'miniatura.png', 'miniatura.jpg', 'publicar.md') { if (Test-Path "$dir\$a") { Move-Item "$dir\$a" "$viejo\$a" } }
  }
  New-Item -ItemType Directory -Force $dir | Out-Null
  scp -i $k "${h}:bob-esponja/out/capitulos/$v/video.mp4" "$dir\video.mp4" | Out-Null
  Write-Output "traído: $dir\video.mp4"
}
