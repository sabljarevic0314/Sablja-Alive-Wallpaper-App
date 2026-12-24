# Builds the Rust app and its installer: native\target\installer\SabljaAliveWallpaper-Setup.exe
# Needs Rust, Visual Studio Build Tools (C++) and Inno Setup 6. The version comes from Cargo.toml.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$env:PATH = "$env:USERPROFILE\.cargo\bin;$env:PATH"
Push-Location $root
try {
  $version = [regex]::Match((Get-Content Cargo.toml -Raw), '(?m)^version = "([^"]+)"').Groups[1].Value
  $iscc = "$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe", "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe" | Where-Object { Test-Path $_ } | Select-Object -First 1
  if (-not $iscc) { throw 'Inno Setup 6 not found' }
  $crt = Get-ChildItem "$env:ProgramFiles\Microsoft Visual Studio\*\*\VC\Redist\MSVC\*\x64\*.CRT", "${env:ProgramFiles(x86)}\Microsoft Visual Studio\*\*\VC\Redist\MSVC\*\x64\*.CRT" -Directory -ErrorAction SilentlyContinue | Sort-Object FullName | Select-Object -Last 1
  if (-not $crt) { throw 'Visual C++ runtime files not found' }
  if (-not (Test-Path installer\THIRD-PARTY-NOTICES.txt)) { throw 'Run node tools\notices.js first' }

  cargo build --release
  if ($LASTEXITCODE) { throw 'cargo build failed' }

  $files = Join-Path $root 'target\installer-files'
  if (Test-Path $files) { Remove-Item $files -Recurse -Force }
  New-Item -ItemType Directory $files | Out-Null
  Copy-Item target\release\sablja-alive-wallpaper.exe "$files\SabljaAliveWallpaper.exe"
  foreach ($d in 'msvcp140.dll', 'vcruntime140.dll', 'vcruntime140_1.dll') { Copy-Item (Join-Path $crt.FullName $d) $files }
  Copy-Item ..\LICENSE, installer\THIRD-PARTY-NOTICES.txt $files

  & $iscc /Qp "/DAppVersion=$version" installer\setup.iss
  if ($LASTEXITCODE) { throw 'Inno Setup failed' }
  Get-Item target\installer\SabljaAliveWallpaper-Setup.exe | ForEach-Object { "{0}  version {1}  {2:N1} MB" -f $_.FullName, $version, ($_.Length / 1MB) }
} finally { Pop-Location }
