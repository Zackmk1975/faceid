@echo off
setlocal

if "%~1"=="" (
    echo Usage: new-migration.bat migration_name
    echo Example: new-migration.bat add_member_avatar
    exit /b 1
)

set "MIGRATION_NAME=%~1"
set "MIGRATIONS_DIR=%~dp0sql\migrations"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$dir = [System.IO.Path]::GetFullPath($env:MIGRATIONS_DIR);" ^
    "$name = ($env:MIGRATION_NAME.ToLower() -replace '[^a-z0-9]+', '_').Trim('_');" ^
    "if ([string]::IsNullOrWhiteSpace($name)) { throw 'Migration name khong hop le.' }" ^
    "if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }" ^
    "$max = 0;" ^
    "Get-ChildItem -Path $dir -Filter '*.sql' | ForEach-Object { if ($_.BaseName -match '^(\d{3})') { $value = [int]$matches[1]; if ($value -gt $max) { $max = $value } } }" ^
    "$next = '{0:000}' -f ($max + 1);" ^
    "$fileName = $next + '_' + $name + '.sql';" ^
    "$filePath = Join-Path $dir $fileName;" ^
    "$content = @('-- Migration: ' + $fileName,'-- Rule:','-- 1. Khong sua migration da chay.','-- 2. Chi them file moi.','-- 3. Uu tien IF OBJECT_ID / COL_LENGTH / IF NOT EXISTS.','','GO','');" ^
    "Set-Content -Path $filePath -Value $content -Encoding UTF8;" ^
    "Write-Host 'Created:' $filePath"

endlocal
