param([int]$Port = 8000)
$ErrorActionPreference = 'Stop'
if (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue) { throw "Port $Port is already in use." }
Push-Location (Join-Path $PSScriptRoot '..\backend')
try { & '.\.venv\Scripts\python.exe' -m uvicorn app.main:app --reload --port $Port } finally { Pop-Location }
