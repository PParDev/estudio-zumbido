@echo off
powershell -NoProfile -ExecutionPolicy Bypass -Command ". '%~dp0local-env.ps1'; & '%~dp0.tools\node\node.exe' verify.mjs"
if errorlevel 1 exit /b %errorlevel%