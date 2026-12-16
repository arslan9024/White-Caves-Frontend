param(
  [string]$SecretsPortsPath = (Resolve-Path (Join-Path $PSScriptRoot '..\..\secrets\ports.manifest.json') -ErrorAction SilentlyContinue),
  [string]$CloudflaredConfig = 'C:\Users\Dell\.cloudflared\config.yml'
)

$ErrorActionPreference = 'Stop'

$monorepoRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$defaultSecretsPath = Join-Path $monorepoRoot 'secrets\ports.manifest.json'

if (-not $SecretsPortsPath) {
  $SecretsPortsPath = $defaultSecretsPath
}

if (-not (Test-Path $SecretsPortsPath)) {
  $localManifest = Join-Path (Split-Path -Parent $PSScriptRoot) 'ports.manifest.json'
  if (-not (Test-Path $localManifest)) {
    throw "No ports.manifest.json found at '$SecretsPortsPath' or '$localManifest'."
  }
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $SecretsPortsPath) | Out-Null
  Copy-Item -Path $localManifest -Destination $SecretsPortsPath -Force
  Write-Host "Seeded canonical ports manifest at $SecretsPortsPath"
}

$manifest = Get-Content -Path $SecretsPortsPath -Raw | ConvertFrom-Json
$serverPort = [int]$manifest.ports.server
if ($serverPort -lt 1 -or $serverPort -gt 65535) {
  throw "Invalid ports.server value '$serverPort' in $SecretsPortsPath"
}

$repos = @('White-Caves-Frontend', 'White-Caves-Server', 'White-Caves-Web', 'Aegis-Sterling')
foreach ($repo in $repos) {
  $repoDir = Join-Path $monorepoRoot $repo
  if (Test-Path $repoDir) {
    $target = Join-Path $repoDir 'ports.manifest.json'
    Copy-Item -Path $SecretsPortsPath -Destination $target -Force
    Write-Host "Synced $target (server: $serverPort)"
  }
}

if (Test-Path $CloudflaredConfig) {
  $content = Get-Content -Path $CloudflaredConfig -Raw
  $updated = $content -replace 'http://127\.0\.0\.1:\d+', "http://127.0.0.1:$serverPort"
  if ($updated -ne $content) {
    Set-Content -Path $CloudflaredConfig -Value $updated -NoNewline
    Write-Host "Updated $CloudflaredConfig to http://127.0.0.1:$serverPort"
  } else {
    Write-Host "$CloudflaredConfig already targets http://127.0.0.1:$serverPort"
  }
}
