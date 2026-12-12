@echo off
powershell -NoProfile -ExecutionPolicy Bypass -Command ". '%~dp0local-env.ps1'; & '%~dp0.tools\node\node.exe' render-pruebas-estilos.mjs %*; exit $LASTEXITCODE"