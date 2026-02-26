@echo off
setlocal
echo Configurando entorno...

REM Configurar ruta a Node.js portable
set "NODE_PATH=%~dp0node_bin\node-v20.11.0-win-x64"
set "PATH=%NODE_PATH%;%PATH%"

REM Verificar npx
call npx -v >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] No se encuentra npx. Verifica la carpeta node_bin.
    pause
    exit /b 1
)

REM Verificar dependencias
if not exist "%~dp0node_modules" (
    echo [AVISO] No se detecta node_modules. Instalando dependencias...
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Fallo al instalar dependencias.
        pause
        exit /b 1
    )
)

echo Iniciando servidor Expo...
echo.
call npx expo start --tunnel

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] El servidor se cerro con errores.
    echo Revisa los mensajes de arriba.
    pause
)
endlocal
