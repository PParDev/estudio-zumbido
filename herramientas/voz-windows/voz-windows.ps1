<#
.SYNOPSIS
  Genera voz cruda (sin procesar) con una voz local de Windows (System.Speech) y mide cada archivo.

.DESCRIPTION
  Lee un JSON de líneas ({ voz, lineas: [ { id, texto, hueco, rate } ] }), escribe un WAV por línea en -Salida
  (<id>.wav) y mide:
    - total:  duración del archivo, con el silencio que SAPI agrega antes y después
    - voz:    del primer al último sample por encima del umbral (lo que de verdad ocupa el habla)
    - inicio / cola: silencio de cabeza y de cola
  Compara "voz" contra "hueco" (segundos que da el guion) y deja todo en <Salida>/medidas.json.

  Sin costo: no llama a ningún servicio. Para ElevenLabs se usa la skill `narrar`, no este script.

.PARAMETER Lineas
  JSON con las líneas. Por defecto public/audio/liminal/turno-siguiente/voz-pa.json.
.PARAMETER Salida
  Carpeta de salida. Por defecto <carpeta del JSON>/voz-cruda.
.PARAMETER Rate
  Sobrescribe el Rate de todas las líneas (entero -10..10). Si no se da, usa el "rate" de cada línea (o 0).
.PARAMETER Solo
  Ids a generar (p. ej. -Solo pa-01,pa-02). Por defecto todas.
.PARAMETER SampleRate
  Hz del WAV (16 bit mono). Por defecto 22050, el formato nativo de las voces Desktop.
.PARAMETER UmbralDb
  Umbral en dBFS para decidir dónde empieza y acaba el habla. Por defecto -40.
.PARAMETER SinMedidas
  No escribe medidas.json (útil para pruebas de Rate en otra carpeta).

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File herramientas/voz-windows/voz-windows.ps1
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File herramientas/voz-windows/voz-windows.ps1 -Rate 2 -Salida $env:TEMP/prueba-rate
#>
param(
  [string]$Lineas = (Join-Path $PSScriptRoot '..\..\public\audio\liminal\turno-siguiente\voz-pa.json'),
  [string]$Salida,
  [Nullable[int]]$Rate = $null,
  [string[]]$Solo,
  [int]$SampleRate = 22050,
  [double]$UmbralDb = -40,
  [switch]$SinMedidas
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech

$Lineas = (Resolve-Path $Lineas).Path
if (-not $Salida) { $Salida = Join-Path (Split-Path $Lineas) 'voz-cruda' }
New-Item -ItemType Directory -Force $Salida | Out-Null
$Salida = (Resolve-Path $Salida).Path

$cfg = Get-Content -Raw -Encoding UTF8 $Lineas | ConvertFrom-Json
$nombreVoz = if ($cfg.voz) { $cfg.voz } else { 'Microsoft Sabina Desktop' }

function Measure-Wav([string]$ruta, [double]$umbralDb) {
  $b = [System.IO.File]::ReadAllBytes($ruta)
  $pos = 12; $canales = 1; $hz = 0; $bits = 16; $dataIni = -1; $dataLen = 0
  while ($pos + 8 -le $b.Length) {
    $idChunk = [System.Text.Encoding]::ASCII.GetString($b, $pos, 4)
    $len = [BitConverter]::ToInt32($b, $pos + 4)
    if ($idChunk -eq 'fmt ') {
      $canales = [BitConverter]::ToInt16($b, $pos + 10)
      $hz = [BitConverter]::ToInt32($b, $pos + 12)
      $bits = [BitConverter]::ToInt16($b, $pos + 22)
    } elseif ($idChunk -eq 'data') {
      $dataIni = $pos + 8; $dataLen = [Math]::Min($len, $b.Length - $dataIni); break
    }
    $pos += 8 + $len + ($len % 2)
  }
  if ($dataIni -lt 0 -or $bits -ne 16) { throw "WAV no esperado (se espera PCM 16 bit): $ruta" }
  $paso = 2 * $canales
  $n = [int]($dataLen / $paso)
  $umbral = [int](32768 * [Math]::Pow(10, $umbralDb / 20))
  $primero = -1; $ultimo = -1; $pico = 0
  for ($i = 0; $i -lt $n; $i++) {
    $v = [Math]::Abs([int][BitConverter]::ToInt16($b, $dataIni + $i * $paso))
    if ($v -gt $pico) { $pico = $v }
    if ($v -ge $umbral) { if ($primero -lt 0) { $primero = $i }; $ultimo = $i }
  }
  $total = $n / $hz
  if ($primero -lt 0) { $primero = 0; $ultimo = 0 }
  [pscustomobject]@{
    hz     = $hz
    total  = [Math]::Round($total, 3)
    inicio = [Math]::Round($primero / $hz, 3)
    cola   = [Math]::Round(($n - 1 - $ultimo) / $hz, 3)
    voz    = [Math]::Round(($ultimo - $primero + 1) / $hz, 3)
    picoDb = if ($pico -gt 0) { [Math]::Round(20 * [Math]::Log10($pico / 32768), 1) } else { -999 }
  }
}

$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
  $synth.SelectVoice($nombreVoz)
} catch {
  throw "No está instalada la voz '$nombreVoz'. Voces: " + (($synth.GetInstalledVoices() | ForEach-Object { $_.VoiceInfo.Name }) -join ', ')
}
$formato = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo($SampleRate, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)

$medidas = @()
foreach ($l in $cfg.lineas) {
  if ($Solo -and ($Solo -notcontains $l.id)) { continue }
  $r = if ($null -ne $Rate) { [int]$Rate } elseif ($null -ne $l.rate) { [int]$l.rate } else { 0 }
  $synth.Rate = [Math]::Max(-10, [Math]::Min(10, $r))
  $synth.Volume = 100
  $wav = Join-Path $Salida ($l.id + '.wav')
  $synth.SetOutputToWaveFile($wav, $formato)
  $synth.Speak([string]$l.texto)
  $synth.SetOutputToNull()

  $m = Measure-Wav $wav $UmbralDb
  $sobra = if ($l.hueco) { [Math]::Round([double]$l.hueco - $m.voz, 3) } else { $null }
  $medidas += [pscustomobject]@{
    id     = $l.id
    texto  = $l.texto
    rate   = $synth.Rate
    hueco  = $l.hueco
    total  = $m.total
    inicio = $m.inicio
    voz    = $m.voz
    cola   = $m.cola
    sobra  = $sobra
    cabe   = if ($null -ne $sobra) { $sobra -ge 0 } else { $null }
    picoDb = $m.picoDb
    archivo = (Split-Path $wav -Leaf)
  }
}
$synth.Dispose()

$medidas | Format-Table id, rate, hueco, total, inicio, voz, cola, sobra, cabe, picoDb -AutoSize | Out-String -Width 200 | Write-Output

if (-not $SinMedidas) {
  $out = [pscustomobject]@{
    voz        = $nombreVoz
    sampleRate = $SampleRate
    umbralDb   = $UmbralDb
    generado   = (Get-Date).ToString('yyyy-MM-dd HH:mm')
    nota       = 'voz = primer a último sample sobre el umbral; total incluye el silencio de SAPI; sobra = hueco - voz (negativo = no cabe)'
    medidas    = $medidas
  }
  $json = $out | ConvertTo-Json -Depth 5
  [System.IO.File]::WriteAllText((Join-Path $Salida 'medidas.json'), $json, (New-Object System.Text.UTF8Encoding($false)))
}
