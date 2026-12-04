# Read-only preflight. This script never links or modifies a project.
param([Parameter(Mandatory=$true)][string]$ProjectRef,[Parameter(Mandatory=$true)][string]$ProjectUrl)
$ErrorActionPreference = 'Stop'
$productionRef = 'hmhzohfybzwmgkghyjii'
if ($ProjectRef -notmatch '^[a-z0-9]{20}$') { throw 'Invalid test project reference.' }
if ($ProjectRef -ceq $productionRef) { throw 'The production project cannot be used for TT-DEV tests.' }
$expectedUrl = "https://$ProjectRef.supabase.co"
if ($ProjectUrl.TrimEnd('/') -cne $expectedUrl) { throw 'Test project URL does not match the test project reference.' }
Write-Output "TT-DEV target validated: $ProjectRef"
Write-Output 'No credentials were read and no changes were made. Configure separate ignored environment files before connecting.'
