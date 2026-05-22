$ErrorActionPreference = "Stop"

Set-Location -LiteralPath $PSScriptRoot

$port = 4173
$env:PORT = "$port"

if (-not $env:OPENAI_BASE_URL -and -not $env:AI_BASE_URL) {
  $env:OPENAI_BASE_URL = "https://api.deepseek.com"
}

if (-not $env:OPENAI_MODEL -and -not $env:AI_MODEL) {
  $env:OPENAI_MODEL = "deepseek-v4-flash"
}

$localConfig = Join-Path $PSScriptRoot "start.local.ps1"
if (Test-Path -LiteralPath $localConfig) {
  . $localConfig
}

$bundledNode = Join-Path $PSScriptRoot "tools\node\node.exe"
$nodeCommand = $null
if ($env:NODE_EXE -and (Test-Path -LiteralPath $env:NODE_EXE)) {
  $nodeCommand = $env:NODE_EXE
} elseif (Test-Path -LiteralPath $bundledNode) {
  $nodeCommand = $bundledNode
} else {
  $nodeFromPath = Get-Command node -ErrorAction SilentlyContinue
  if ($nodeFromPath) {
    $nodeCommand = $nodeFromPath.Source
  }
}

if (-not $nodeCommand) {
  Write-Host ""
  Write-Host "Node.js was not found, so the server cannot start."
  Write-Host "Please install Node.js 18+ from https://nodejs.org/ and then run start.bat again."
  Write-Host "Alternatively, use the package that includes role-chat-demo\\tools\\node\\node.exe."
  Write-Host ""
  exit 1
}

if (-not $env:OPENAI_API_KEY -and -not $env:AI_API_KEY) {
  $secureKey = Read-Host "Enter DeepSeek API Key for this run" -AsSecureString
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)
  try {
    $env:OPENAI_API_KEY = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  } finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  }
}

$listeners = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
foreach ($listener in $listeners) {
  $process = Get-CimInstance Win32_Process -Filter "ProcessId = $($listener.OwningProcess)" -ErrorAction SilentlyContinue
  $commandLine = $process.CommandLine
  $isThisServer = $commandLine -and $commandLine.Contains("server.js") -and $commandLine.Contains($PSScriptRoot)

  if ($isThisServer) {
    Write-Host "Found old server process $($listener.OwningProcess). Restarting..."
    Stop-Process -Id $listener.OwningProcess -Force
  } else {
    Write-Host "Port $port is already used by another process: $($listener.OwningProcess)"
    if ($commandLine) {
      Write-Host $commandLine
    }
    exit 1
  }
}

Write-Host ""
Write-Host "Role chat server is starting..."
Write-Host "Open: http://localhost:$port"
Write-Host "Press Ctrl+C to stop the server."
Write-Host ""

& $nodeCommand server.js
