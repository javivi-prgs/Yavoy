@echo off
set "NODE_PATH=%~dp0node_bin\node-v20.11.0-win-x64"
set "PATH=%NODE_PATH%;%PATH%"
echo Node.js environment configured.
call node -v
call npm -v
echo Starting Expo (Tunnel mode)...
call npx expo start --tunnel
pause
