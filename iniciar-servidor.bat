@echo off
chcp 65001 > nul
title Servidor Local DOXA — Web y Pasarela Stripe

cd /d "%~dp0"
if errorlevel 1 (
    echo [ERROR] No se pudo acceder a la carpeta WEB.
    pause
    exit /b 1
)

set "PORT=3000"
set "SERVER_URL=http://127.0.0.1:3000/index.html"

echo ========================================================
echo   DOXA Atelier — Iniciando servidor web local
echo ========================================================
echo.

where node >nul 2>nul
if %errorlevel% equ 0 (
    set "NODE_CMD=node"
) else (
    if exist "C:\Users\Ana\AppData\Local\ms-playwright-go\1.57.0\node.exe" (
        set "NODE_CMD=C:\Users\Ana\AppData\Local\ms-playwright-go\1.57.0\node.exe"
    ) else (
        echo [ERROR] No se ha detectado Node.js en el sistema.
        pause
        exit /b 1
    )
)

curl.exe --silent --fail "%SERVER_URL%" >nul 2>nul
if not errorlevel 1 goto open_site

echo Iniciando servidor en http://127.0.0.1:3000
start "DOXA Web Server :3000" "%NODE_CMD%" "%~dp0server.js"

for /l %%i in (1,1,20) do (
    curl.exe --silent --fail "%SERVER_URL%" >nul 2>nul
    if not errorlevel 1 goto open_site
    timeout /t 1 /nobreak >nul
)

echo.
echo [ERROR] El servidor no respondio en el puerto 3000.
echo Revisa la ventana del servidor por si el puerto esta ocupado.
pause
exit /b 1

:open_site
echo.
echo [OK] Web disponible en %SERVER_URL%
start "" "%SERVER_URL%"
echo Deja abierta la ventana "DOXA Web Server :3000" mientras trabajas.
pause
