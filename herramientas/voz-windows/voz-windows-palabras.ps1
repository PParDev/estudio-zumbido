<#
.SYNOPSIS
  Como voz-windows.ps1, pero prueba varios Rate por línea y guarda los tiempos de cada palabra (SpeakProgress).

.DESCRIPTION
  Lee un JSON de líneas ({ voz, rates: [..], lineas: [ { id, texto, hueco, rates? } ] }) y, por cada línea y cada
  Rate, escribe <Salida>/rate-<r>/<id>.wav (PCM 16 bit mono) y mide:
    - total, inicio, voz, cola (primer a último sample sobre el umbral, como voz-windows.ps1)
    - palabras: [{ texto, t, tSapi, pos, largo }] = el evento SpeakProgress de System.Speech: el texto de la palabra tal
      como lo dice la voz, su posición/largo en el texto de entrada y su inicio en s desde el inicio del archivo.
      OJO: AudioPosition viene contado como si la salida fuera de 16 kHz (medido el 2026-11-29: con salida a 16000 Hz
      coincide con el audio; a 22050 sale ×1.378 y a 44100 ×2.756). tSapi es el valor crudo y t = tSapi × 16000 / Hz.
  Todo queda en <Salida>/medidas.json. No elige Rate ni coloca nada en el tiempo: eso lo hace el script de mezcla.

  Sin costo: no llama a ningún servicio. No toca voz-windows.ps1.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File herramientas/voz-windows/voz-windows-palabras.ps1 -Lineas public/audio/liminal/turno-siguiente-narrado/voz-narrado.json
#>
param(
  [Parameter(Mandatory = $true)][string]$Lineas,
  [string]$Salida,
  [int]$SampleRate = 22050,
  [double]$UmbralDb = -40
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
Add-Type -ReferencedAssemblies System.Speech -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Speech.Synthesis;
public class PalabraSapi { public string Texto; public double T; public int Pos; public int Largo; }
public static class GrabadorPalabras {
  public static List<PalabraSapi> Hablar(SpeechSynthesizer s, string texto) {
    var lista = new List<PalabraSapi>();
    EventHandler<SpeakProgressEventArgs> h = (o, e) => lista.Add(new PalabraSapi {
      Texto = e.Text, T = e.AudioPosition.TotalSeconds, Pos = e.CharacterPosition, Largo = e.CharacterCount });
    s.SpeakProgress += h;
    try { s.Speak(texto); } finally { s.SpeakProgress -= h; }
    return lista;
  }
}
'@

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
  $primero = -1; $ultimo = -1
  for ($i = 0; $i -lt $n; $i++) {
    $v = [Math]::Abs([int][BitConverter]::ToInt16($b, $dataIni + $i * $paso))
    if ($v -ge $umbral) { if ($primero -lt 0) { $primero = $i }; $ultimo = $i }
  }
  if ($primero -lt 0) { $primero = 0; $ultimo = 0 }
  [pscustomobject]@{
    total  = [Math]::Round($n / $hz, 4)
    inicio = [Math]::Round($primero / $hz, 4)
    cola   = [Math]::Round(($n - 1 - $ultimo) / $hz, 4)
    voz    = [Math]::Round(($ultimo - $primero + 1) / $hz, 4)
  }
}

$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoice($nombreVoz)
$synth.Volume = 100
$formato = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo($SampleRate, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)

$medidas = @()
foreach ($l in $cfg.lineas) {
  $rates = if ($l.rates) { $l.rates } else { $cfg.rates }
  foreach ($r in $rates) {
    $dir = Join-Path $Salida ("rate-$r")
    New-Item -ItemType Directory -Force $dir | Out-Null
    $synth.Rate = [int]$r
    $wav = Join-Path $dir ($l.id + '.wav')
    $synth.SetOutputToWaveFile($wav, $formato)
    $pal = [GrabadorPalabras]::Hablar($synth, [string]$l.texto)
    $synth.SetOutputToNull()
    $m = Measure-Wav $wav $UmbralDb
    $medidas += [pscustomobject]@{
      id       = $l.id
      rate     = [int]$r
      texto    = $l.texto
      hueco    = $l.hueco
      total    = $m.total
      inicio   = $m.inicio
      voz      = $m.voz
      cola     = $m.cola
      sobra    = if ($l.hueco) { [Math]::Round([double]$l.hueco - $m.voz, 3) } else { $null }
      archivo  = "rate-$r/$($l.id).wav"
      palabras = @($pal | ForEach-Object { [pscustomobject]@{ texto = $_.Texto; t = [Math]::Round($_.T * 16000 / $SampleRate, 4); tSapi = [Math]::Round($_.T, 4); pos = $_.Pos; largo = $_.Largo } })
    }
  }
}
$synth.Dispose()

$medidas | Format-Table id, rate, hueco, inicio, voz, sobra, @{ n = 'palabras'; e = { $_.palabras.Count } } -AutoSize | Out-String -Width 200 | Write-Output

$out = [pscustomobject]@{
  voz        = $nombreVoz
  sampleRate = $SampleRate
  umbralDb   = $UmbralDb
  generado   = (Get-Date).ToString('yyyy-MM-dd HH:mm')
  nota       = 'voz = primer a último sample sobre el umbral; palabras.t = AudioPosition de SpeakProgress corregido a la frecuencia real (× 16000 / sampleRate); tSapi = crudo; sobra = hueco - voz'
  medidas    = $medidas
}
[System.IO.File]::WriteAllText((Join-Path $Salida 'medidas.json'), ($out | ConvertTo-Json -Depth 6), (New-Object System.Text.UTF8Encoding($false)))
