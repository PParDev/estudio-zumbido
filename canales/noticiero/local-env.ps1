$ProjectRoot=$PSScriptRoot
$env:PATH=(Join-Path $ProjectRoot '.tools\node')+';'+(Join-Path $ProjectRoot '.tools\ffmpeg')+';'+$env:PATH
$env:npm_config_cache=Join-Path $ProjectRoot 'cache\npm'
$env:npm_config_userconfig=Join-Path $ProjectRoot 'config\npmrc'
$env:npm_config_globalconfig=Join-Path $ProjectRoot 'config\npm-global'
$env:TEMP=Join-Path $ProjectRoot 'cache\tmp'
$env:TMP=$env:TEMP
$env:PLAYWRIGHT_CHROME=Join-Path $ProjectRoot '.tools\browser\chrome-headless-shell.exe'
$env:REMOTION_BROWSER_EXECUTABLE=$env:PLAYWRIGHT_CHROME
Set-Location -LiteralPath $ProjectRoot