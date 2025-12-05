$NodePath = Join-Path $PSScriptRoot "node_bin\node-v20.11.0-win-x64"
$env:PATH = "$NodePath;$env:PATH"
Write-Host "Node.js environment configured."
node -v
npm -v
Write-Host "Starting Expo (Tunnel mode)..."
npx expo start --tunnel
