param([string]$OutputDir = 'backups')
$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
$connection = $env:DATABASE_URI
if (-not $connection) {
    $envFile = Join-Path $projectRoot '.env.local'
    if (Test-Path -LiteralPath $envFile) {
        $line = Get-Content -LiteralPath $envFile | Where-Object { $_ -match '^DATABASE_URI=' } | Select-Object -First 1
        if ($line) { $connection = $line.Substring('DATABASE_URI='.Length).Trim('"', "'") }
    }
}
if (-not $connection) { throw 'DATABASE_URI is required.' }

$uri = [Uri]$connection
if ($uri.Scheme -notin @('postgres', 'postgresql') -or -not $uri.Host) { throw 'DATABASE_URI must be a PostgreSQL URI.' }
$credentials = $uri.UserInfo.Split(':', 2)
$database = [Uri]::UnescapeDataString($uri.AbsolutePath.TrimStart('/'))
if (-not $credentials[0] -or -not $database) { throw 'DATABASE_URI needs a user and database name.' }

$localBin = Join-Path $projectRoot '.runtime/postgres/pgsql/bin'
$dump = Join-Path $localBin 'pg_dump.exe'
$restore = Join-Path $localBin 'pg_restore.exe'
if (-not (Test-Path -LiteralPath $dump)) { $dump = (Get-Command pg_dump -ErrorAction Stop).Source }
if (-not (Test-Path -LiteralPath $restore)) { $restore = (Get-Command pg_restore -ErrorAction Stop).Source }

$targetDir = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath((Join-Path $projectRoot $OutputDir))
New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
$backup = Join-Path $targetDir ('ic-storage-{0}-{1}.dump' -f (Get-Date).ToUniversalTime().ToString('yyyyMMddTHHmmssZ'), [guid]::NewGuid().ToString('N').Substring(0, 8))
$mediaBackup = [IO.Path]::ChangeExtension($backup, '.media.zip')
$assetBackups = @()

$names = @('PGHOST', 'PGPORT', 'PGUSER', 'PGPASSWORD', 'PGDATABASE', 'PGSSLMODE')
$previous = @{}
foreach ($name in $names) { $previous[$name] = [Environment]::GetEnvironmentVariable($name, 'Process') }
try {
    $env:PGHOST = $uri.Host
    $env:PGPORT = if ($uri.IsDefaultPort) { '5432' } else { [string]$uri.Port }
    $env:PGUSER = [Uri]::UnescapeDataString($credentials[0])
    $env:PGPASSWORD = if ($credentials.Length -gt 1) { [Uri]::UnescapeDataString($credentials[1]) } else { '' }
    $env:PGDATABASE = $database
    $sslMode = ($uri.Query.TrimStart('?').Split('&') | Where-Object { $_ -like 'sslmode=*' } | Select-Object -First 1)
    $env:PGSSLMODE = if ($sslMode) { [Uri]::UnescapeDataString($sslMode.Substring(8)) } else { $null }
    & $dump --format=custom --no-owner --no-acl --file=$backup
    if ($LASTEXITCODE -ne 0) { throw "pg_dump failed with exit code $LASTEXITCODE." }
    & $restore --list $backup | Out-Null
    if ($LASTEXITCODE -ne 0 -or (Get-Item -LiteralPath $backup).Length -eq 0) { throw 'Backup archive validation failed.' }
    $mediaDir = Join-Path $projectRoot 'public/media'
    if (Test-Path -LiteralPath $mediaDir) {
        Add-Type -AssemblyName System.IO.Compression.FileSystem
        [System.IO.Compression.ZipFile]::CreateFromDirectory($mediaDir, $mediaBackup)
        if (-not (Test-Path -LiteralPath $mediaBackup)) { throw 'Media archive validation failed.' }
        Write-Output ("Media archived: {0}" -f $mediaBackup)
    }
    foreach ($asset in @(@{Path='private'; Suffix='.private.zip'}, @{Path='public/videos/uploads'; Suffix='.videos.zip'})) {
        $assetDir = Join-Path $projectRoot $asset.Path
        if (Test-Path -LiteralPath $assetDir) {
            Add-Type -AssemblyName System.IO.Compression.FileSystem
            $assetArchive = [IO.Path]::ChangeExtension($backup, $asset.Suffix)
            $assetBackups += $assetArchive
            [System.IO.Compression.ZipFile]::CreateFromDirectory($assetDir, $assetArchive)
            $archiveCheck = [System.IO.Compression.ZipFile]::OpenRead($assetArchive)
            $archiveCheck.Dispose()
            Write-Output ("Assets archived: {0}" -f $assetArchive)
        }
    }
    Write-Output ("Backup validated: {0} ({1} bytes)" -f $backup, (Get-Item -LiteralPath $backup).Length)
} catch {
    if (Test-Path -LiteralPath $backup) { Remove-Item -LiteralPath $backup -Force }
    if (Test-Path -LiteralPath $mediaBackup) { Remove-Item -LiteralPath $mediaBackup -Force }
    foreach ($assetArchive in $assetBackups) { if (Test-Path -LiteralPath $assetArchive) { Remove-Item -LiteralPath $assetArchive -Force } }
    throw
} finally {
    foreach ($name in $names) { [Environment]::SetEnvironmentVariable($name, $previous[$name], 'Process') }
}

