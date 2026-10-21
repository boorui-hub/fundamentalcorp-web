# Launch the IC Next.js production server as a detached process,
# so it keeps running independently of the Claude session.
$ErrorActionPreference = "Stop"
$node = (Get-Command node.exe -ErrorAction Stop).Source
$proc = Start-Process -FilePath $node `
  -ArgumentList "node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3100" `
  -WorkingDirectory "D:\app\IC" `
  -WindowStyle Hidden `
  -RedirectStandardOutput "D:\app\IC\.runtime\next-server.log" `
  -RedirectStandardError "D:\app\IC\.runtime\next-server.err.log" `
  -PassThru
Write-Output ("Started node PID " + $proc.Id)
