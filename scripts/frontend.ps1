param([int]$Port = 3000)
$ErrorActionPreference = 'Stop'
if (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue) { throw "Port $Port is already in use." }
Push-Location (Join-Path $PSScriptRoot '..\frontend')
try { npm run dev -- --port $Port } finally { Pop-Location }
