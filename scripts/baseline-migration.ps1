param([switch]$Apply)
$ErrorActionPreference = 'Stop'

$referenceUri = $env:BASELINE_REFERENCE_DATABASE_URI
$targetUri = $env:BASELINE_TARGET_DATABASE_URI
if (-not $referenceUri -or -not $targetUri) {
    throw 'Set BASELINE_REFERENCE_DATABASE_URI (freshly migrated empty database) and BASELINE_TARGET_DATABASE_URI (existing database).'
}
if ($referenceUri -eq $targetUri) { throw 'Reference and target databases must differ.' }

$projectRoot = Split-Path -Parent $PSScriptRoot
$localBin = Join-Path $projectRoot '.runtime/postgres/pgsql/bin'
$dump = Join-Path $localBin 'pg_dump.exe'
$psql = Join-Path $localBin 'psql.exe'
if (-not (Test-Path -LiteralPath $dump)) { $dump = (Get-Command pg_dump -ErrorAction Stop).Source }
if (-not (Test-Path -LiteralPath $psql)) { $psql = (Get-Command psql -ErrorAction Stop).Source }

function Invoke-WithDatabase([string]$connection, [scriptblock]$action) {
    $uri = [Uri]$connection
    if ($uri.Scheme -notin @('postgres', 'postgresql') -or -not $uri.Host) { throw 'A PostgreSQL URI is required.' }
    $credentials = $uri.UserInfo.Split(':', 2)
    $database = [Uri]::UnescapeDataString($uri.AbsolutePath.TrimStart('/'))
    if (-not $credentials[0] -or -not $database) { throw 'The URI needs a user and database name.' }
    $names = @('PGHOST', 'PGPORT', 'PGUSER', 'PGPASSWORD', 'PGDATABASE', 'PGSSLMODE')
    $previous = @{}
    foreach ($name in $names) { $previous[$name] = [Environment]::GetEnvironmentVariable($name, 'Process') }
    try {
        $env:PGHOST = $uri.Host
        $env:PGPORT = if ($uri.IsDefaultPort) { '5432' } else { [string]$uri.Port }
        $env:PGUSER = [Uri]::UnescapeDataString($credentials[0])
        $env:PGPASSWORD = if ($credentials.Length -gt 1) { [Uri]::UnescapeDataString($credentials[1]) } else { '' }
        $env:PGDATABASE = $database
        $sslMode = $uri.Query.TrimStart('?').Split('&') | Where-Object { $_ -like 'sslmode=*' } | Select-Object -First 1
        $env:PGSSLMODE = if ($sslMode) { [Uri]::UnescapeDataString($sslMode.Substring(8)) } else { $null }
        & $action
    } finally {
        foreach ($name in $names) { [Environment]::SetEnvironmentVariable($name, $previous[$name], 'Process') }
    }
}

function Get-Schema([string]$connection) {
    $lines = Invoke-WithDatabase $connection {
        $result = & $dump --schema-only --no-owner --no-acl
        if ($LASTEXITCODE -ne 0) { throw "pg_dump failed with exit code $LASTEXITCODE." }
        return $result
    }
    return (($lines | Where-Object { -not $_.StartsWith('\restrict ') -and -not $_.StartsWith('\unrestrict ') }) -join "`n")
}

$referenceSchema = Get-Schema $referenceUri
$targetSchema = Get-Schema $targetUri
if ($referenceSchema -ne $targetSchema) {
    throw 'Schema mismatch. Do not baseline this database; compare schema-only dumps and resolve differences first.'
}

$migrationName = '20260916_124917_initial_schema'
$state = Invoke-WithDatabase $targetUri {
    $result = & $psql -X -q -A -t -v ON_ERROR_STOP=1 -c "SELECT COUNT(*), COUNT(*) FILTER (WHERE name='dev' AND batch=-1), COUNT(*) FILTER (WHERE name='$migrationName') FROM payload_migrations;"
    if ($LASTEXITCODE -ne 0) { throw "Migration state query failed with exit code $LASTEXITCODE." }
    return ($result | Select-Object -First 1)
}
if ($state -ne '1|1|0') { throw "Unexpected migration state: $state. Expected only the development push marker." }

if (-not $Apply) {
    Write-Output 'Schema matches and migration state is eligible. Back up the target, then rerun with -Apply while the application is stopped.'
    return
}

$sql = @'
BEGIN;
LOCK TABLE payload_migrations IN EXCLUSIVE MODE;
DO $$
BEGIN
  IF (SELECT COUNT(*) FROM payload_migrations) <> 1
     OR (SELECT COUNT(*) FROM payload_migrations WHERE name = 'dev' AND batch = -1) <> 1 THEN
    RAISE EXCEPTION 'Migration state changed; baseline aborted';
  END IF;
  INSERT INTO payload_migrations (name, batch) VALUES ('20260916_124917_initial_schema', 1);
  DELETE FROM payload_migrations WHERE name = 'dev' AND batch = -1;
END $$;
COMMIT;
'@
Invoke-WithDatabase $targetUri {
    & $psql -X -q -v ON_ERROR_STOP=1 -c $sql | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "Baseline transaction failed with exit code $LASTEXITCODE." }
}
Write-Output "Baseline recorded: $migrationName. Keep schema push disabled for this database."
