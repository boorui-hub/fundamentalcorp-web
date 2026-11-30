$root = $PSScriptRoot
Set-Location $root

$pgIsReady = Join-Path $root '.runtime\postgres\pgsql\bin\pg_isready.exe'
$pgCtl = Join-Path $root '.runtime\postgres\pgsql\bin\pg_ctl.exe'
$pgData = Join-Path $root '.runtime\postgres\data'
$pgLog = Join-Path $root '.runtime\postgres\log\postgresql.log'

& $pgIsReady -h 127.0.0.1 -p 5432 *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host '[1/2] Starting PostgreSQL...'
  & $pgCtl -D $pgData -l $pgLog -w start
  if ($LASTEXITCODE -ne 0) {
    Write-Error 'PostgreSQL failed to start.'
    exit 1
  }
} else {
  Write-Host '[1/2] PostgreSQL is already running.'
}

function Test-SiteReady {
  $code = & curl.exe -s --noproxy '*' -o NUL -w '%{http_code}' --max-time 2 http://127.0.0.1:3100/
  return $code -eq '200'
}

$next = $null
if (Test-SiteReady) {
  Write-Host '[2/2] Site is already running.'
} else {
  Write-Host '[2/2] Starting Next.js at http://127.0.0.1:3100 ...'
  $npm = (Get-Command npm.cmd).Source
  $next = Start-Process -FilePath $npm -ArgumentList @('run', 'dev', '--', '-p', '3100') -WorkingDirectory $root -WindowStyle Minimized -PassThru
}

$deadline = (Get-Date).AddSeconds(90)
while ((Get-Date) -lt $deadline) {
  if (Test-SiteReady) {
    Start-Process 'http://127.0.0.1:3100'
    Write-Host 'Opened http://127.0.0.1:3100 in the default browser.'
    exit 0
  }
  if ($next) {
    $next.Refresh()
    if ($next.HasExited) {
      Write-Error 'Next.js exited before the site became ready.'
      exit 1
    }
  }
  Start-Sleep -Seconds 1
}

Write-Error 'The site did not become ready within 90 seconds.'
exit 1
