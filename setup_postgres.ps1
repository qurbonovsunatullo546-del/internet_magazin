# Connects the site to the local PostgreSQL: checks the password, creates the
# "mebel" database if needed, applies migrations (which also import data/).
# Run from the project folder:  powershell -ExecutionPolicy Bypass -File .\setup_postgres.ps1
# Then, in the SAME terminal:   cd backend; python manage.py runserver

$ErrorActionPreference = "Stop"
$psql = Get-ChildItem "C:\Program Files\PostgreSQL\*\bin\psql.exe" -ErrorAction SilentlyContinue |
    Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
if (-not $psql) { Write-Host "psql.exe not found: is PostgreSQL installed?" -ForegroundColor Red; exit 1 }

$secure = Read-Host "Password of the PostgreSQL user 'postgres'" -AsSecureString
$env:PGPASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
$env:PGCLIENTENCODING = "UTF8"

$check = & $psql -w -U postgres -h localhost -tAc "SELECT 1 FROM pg_database WHERE datname = 'mebel'" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Wrong password (or PostgreSQL is not running)." -ForegroundColor Red
    Write-Host "Forgot it? Reset it in pgAdmin, or see README section 'Forgot the postgres password'."
    exit 1
}
if ("$check".Trim() -ne "1") {
    & $psql -w -U postgres -h localhost -c "CREATE DATABASE mebel ENCODING 'UTF8'" | Out-Null
    Write-Host "Database 'mebel' created." -ForegroundColor Green
} else {
    Write-Host "Database 'mebel' already exists." -ForegroundColor Green
}

$env:DATABASE_URL = "postgres://postgres@localhost:5432/mebel"
$env:DATABASE_PASSWORD = $env:PGPASSWORD
Push-Location (Join-Path $PSScriptRoot "backend")
try {
    python manage.py migrate
    if ($LASTEXITCODE -ne 0) { exit 1 }
    # First use imports data/products.json, shop.json and orders.jsonl into the database.
    python -c "import django,os;os.environ.setdefault('DJANGO_SETTINGS_MODULE','mebel_site.settings');django.setup();from storefront import storage;print('Products in the database:',len(storage.load_products()));print('Requests:',len(storage.recent_orders()))"
} finally {
    Pop-Location
}
Write-Host "Done. In this terminal run: cd backend; python manage.py runserver" -ForegroundColor Green
