param([Parameter(Mandatory=$true)][ValidateSet('frontend','backend')][string]$Target)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$configPath=Join-Path $root '.env.tt-dev'
if (-not (Test-Path -LiteralPath $configPath -PathType Leaf)) { throw 'Create the gitignored root .env.tt-dev from scripts/tt-dev.env.example.' }
$cfg=@{}
foreach($line in [IO.File]::ReadAllLines($configPath)) {
  if($line -match '^\s*#' -or $line -match '^\s*$') { continue }
  if($line -notmatch '^\s*([A-Z_]+)\s*=\s*(.*?)\s*$') { throw 'Invalid test environment file syntax.' }
  $cfg[$Matches[1]]=$Matches[2].Trim('"').Trim("'")
}
& (Join-Path $PSScriptRoot 'check-tt-dev.ps1') -ProjectRef $cfg.TT_DEV_PROJECT_REF -ProjectUrl $cfg.TT_DEV_SUPABASE_URL
if (-not $cfg.TT_DEV_SUPABASE_PUBLISHABLE_KEY) { throw 'TT_DEV_SUPABASE_PUBLISHABLE_KEY is required.' }
 $Port=if($Target -eq 'backend'){8001}else{3001}
if (-not $cfg.TT_DEV_SUPABASE_SERVICE_ROLE_KEY) { $cfg.TT_DEV_SUPABASE_SERVICE_ROLE_KEY='test-key-not-configured' }
if (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue) { throw 'Port is already in use.' }
$vars=@{ SUPABASE_URL=$cfg.TT_DEV_SUPABASE_URL; SUPABASE_PUBLISHABLE_KEY=$cfg.TT_DEV_SUPABASE_PUBLISHABLE_KEY; SUPABASE_SERVICE_ROLE_KEY=$cfg.TT_DEV_SUPABASE_SERVICE_ROLE_KEY; TT_DEV_PROJECT_REF=$cfg.TT_DEV_PROJECT_REF; ACCOUNT_DELETION_ENABLED='false'; JWT_AUDIENCE='authenticated'; CORS_ORIGINS='http://localhost:3001'; NEXT_PUBLIC_SUPABASE_URL=$cfg.TT_DEV_SUPABASE_URL; NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$cfg.TT_DEV_SUPABASE_PUBLISHABLE_KEY; NEXT_PUBLIC_API_URL='http://localhost:8001'; NEXT_PUBLIC_ACCOUNT_DELETION_ENABLED='false' }
$old=@{}; foreach($key in $vars.Keys){ $old[$key]=[Environment]::GetEnvironmentVariable($key,'Process'); [Environment]::SetEnvironmentVariable($key,[string]$vars[$key],'Process') }
try {
 if($Target -eq 'backend'){ Push-Location (Join-Path $root 'backend'); try { & '.\.venv\Scripts\python.exe' -m uvicorn app.main:app --port $Port } finally { Pop-Location } }
 else { Push-Location (Join-Path $root 'frontend'); try { npm run dev -- --port $Port } finally { Pop-Location } }
} finally { foreach($key in $old.Keys){[Environment]::SetEnvironmentVariable($key,$old[$key],'Process')} }
