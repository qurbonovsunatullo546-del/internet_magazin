<#
Puts the site on your VPS (Ubuntu 22.04/24.04 or Debian 12) and updates it later.

  .\deploy.ps1 -Server 203.0.113.10                         # first time and every update
  .\deploy.ps1 -Server 203.0.113.10 -Domain muslihiddin-mebel.tj   # once you have a domain

First run: asks for the server's root password ONCE (to install an SSH key), then
installs Docker, HTTPS, PostgreSQL and the site, and copies the catalog, requests,
chats and photos from this computer. Later runs only update the code: the data
already on the server is kept.
The server's passwords are saved in .env.server next to this script (never committed).
#>
param(
    [Parameter(Mandatory = $true)][string]$Server,
    [string]$User = "root",
    [string]$Domain = ""
)
$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
if (-not $Domain) { $Domain = ($Server -replace "\.", "-") + ".sslip.io" }
$key = Join-Path $HOME ".ssh\mebel_deploy"
$target = "$User@$Server"
$sshOpts = @("-i", $key, "-o", "StrictHostKeyChecking=accept-new", "-o", "ServerAliveInterval=30")

function Step($text) { Write-Host "==> $text" -ForegroundColor Cyan }

# 1. SSH key: after the first run no password is needed.
if (-not (Test-Path $key)) {
    Step "Creating an SSH key for deployments"
    New-Item -ItemType Directory -Force (Split-Path $key) | Out-Null
    ssh-keygen -t ed25519 -N '""' -C "mebel-deploy" -f $key | Out-Null
}
ssh @sshOpts -o BatchMode=yes -o ConnectTimeout=15 $target "true" 2>$null
if ($LASTEXITCODE -ne 0) {
    Step "Installing the key on the server: enter the root password from your VPS provider"
    Get-Content "$key.pub" | ssh -o StrictHostKeyChecking=accept-new $target "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
    if ($LASTEXITCODE -ne 0) { throw "Could not log in to $target. Check the IP and the root password." }
}

# 2. Is the site already there? Then only the code is updated.
ssh @sshOpts $target "test -f /opt/mebel/.env" 2>$null
$firstDeploy = $LASTEXITCODE -ne 0

$work = Join-Path ([IO.Path]::GetTempPath()) ("mebel-deploy-" + [guid]::NewGuid().ToString("N"))
$transfer = Join-Path $work "transfer"
New-Item -ItemType Directory -Force $transfer | Out-Null
try {
    if ($firstDeploy) {
        Step "Exporting the database from this computer"
        Push-Location (Join-Path $root "backend")
        $previousUtf8 = $env:PYTHONUTF8
        $env:PYTHONUTF8 = "1"  # Windows would otherwise write the file in cp1251 and fail on Tajik letters
        try {
            python manage.py dumpdata storefront --output (Join-Path $transfer "dump.json")
            if ($LASTEXITCODE -ne 0) { throw "Export failed (is PostgreSQL running?)" }
        } finally {
            $env:PYTHONUTF8 = $previousUtf8
            Pop-Location
        }
        $uploads = Join-Path $root "data\uploads"
        if (Test-Path $uploads) { Copy-Item $uploads (Join-Path $transfer "uploads") -Recurse }
        $vapid = Join-Path $root "data\vapid.pem"
        if (Test-Path $vapid) { Copy-Item $vapid $transfer }
    }

    # The owner login from .env.local is used on the server too (sent as a file, never on the command line).
    $localEnv = Join-Path $root ".env.local"
    if (Test-Path $localEnv) {
        $login = Get-Content $localEnv | Where-Object { $_ -match '^(ADMIN_USERNAME|ADMIN_PASSWORD)=' }
        if ($login) { [IO.File]::WriteAllText((Join-Path $transfer "admin.env"), (($login -join "`n") + "`n")) }
    }

    Step "Packing the site"
    $bundle = Join-Path $work "mebel.tgz"
    tar -czf $bundle --exclude=__pycache__ --exclude="*.pyc" --exclude="*.sqlite3" --exclude=staticfiles `
        -C $root backend web deploy Dockerfile docker-compose.yml .dockerignore -C $work transfer
    if ($LASTEXITCODE -ne 0) { throw "Packing failed" }

    Step "Uploading"
    scp @sshOpts $bundle "${target}:/tmp/mebel.tgz"
    if ($LASTEXITCODE -ne 0) { throw "Upload failed" }

    Step "Installing on the server ($Domain)"
    # The old code is replaced; .env and the Docker volumes (database, photos) stay.
    $remote = "set -e; mkdir -p /opt/mebel; cd /opt/mebel; rm -rf backend web deploy transfer; " +
              "tar -xzf /tmp/mebel.tgz -C /opt/mebel; rm -f /tmp/mebel.tgz; bash deploy/server.sh '$Domain'"
    ssh @sshOpts $target $remote
    if ($LASTEXITCODE -ne 0) { throw "Installation on the server failed (see the messages above)" }

    scp @sshOpts "${target}:/opt/mebel/.env" (Join-Path $root ".env.server") | Out-Null
} finally {
    Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host ""
Write-Host "Site:          https://$Domain" -ForegroundColor Green
Write-Host "Owner panel:   https://$Domain/admin" -ForegroundColor Green
Write-Host "Login:         ADMIN_USERNAME / ADMIN_PASSWORD in .env.server (same as .env.local)" -ForegroundColor Green
Write-Host "The HTTPS certificate can take up to a minute on the very first open."
