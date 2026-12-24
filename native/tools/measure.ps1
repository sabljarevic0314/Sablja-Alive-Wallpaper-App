# Runs one version of the wallpaper on the real desktop and prints what the whole process tree used once it has settled.
#   pwsh tools/measure.ps1 -App native|electron -World aquarium [-Fps 60] [-Scale 0.75] [-Extra '--primary-only']
param([string]$App = 'native', [string]$World = 'aquarium', [int]$Fps = 60, [double]$Scale = 0.75, [string]$Extra = '', [int]$Warm = 12, [int]$Take = 10)
$root = Split-Path $PSScriptRoot; $n = $Warm + $Take + 6; $sc = $Scale.ToString([cultureinfo]::InvariantCulture)
$prof = Join-Path $env:TEMP 'sablja-measure'; New-Item -ItemType Directory -Force $prof | Out-Null
$sw = @("--selftest=$n", '--nopause', "--mode=$World", "--fps=$Fps", "--scale=$sc") + ($Extra -split ' ' | Where-Object { $_ })
if ($App -eq 'native') { $exe = "$root\target\release\sablja-alive-wallpaper.exe"; $a = $sw + "--profile=$prof"; $log = "$prof\log.txt"; Remove-Item $log -ErrorAction SilentlyContinue }
else { $exe = "$root\..\node_modules\electron\dist\electron.exe"; $a = @('.') + $sw; $log = "$env:APPDATA\Sablja Alive Wallpaper\log.txt" }
$from = if (Test-Path $log) { (Get-Item $log).Length } else { 0 }
$p = Start-Process $exe -ArgumentList $a -WorkingDirectory (Resolve-Path "$root\..") -PassThru; $null = $p.Handle
Start-Sleep $Warm
$all = Get-CimInstance Win32_Process | Select-Object ProcessId, ParentProcessId; $ids = @($p.Id)
do { $c = $ids.Count; $ids = @($ids + ($all | Where-Object { $ids -contains $_.ParentProcessId }).ProcessId | Where-Object { $_ } | Select-Object -Unique) } while ($ids.Count -gt $c)
$cpu = { ($ids | ForEach-Object { (Get-Process -Id $_ -ErrorAction SilentlyContinue).TotalProcessorTime.TotalSeconds } | Measure-Object -Sum).Sum }
$t = [Diagnostics.Stopwatch]::StartNew(); $c0 = & $cpu
$g = Get-Counter '\GPU Engine(*)\Utilization Percentage' -SampleInterval 1 -MaxSamples ($Take - 2) -ErrorAction SilentlyContinue
$c1 = & $cpu; $s = $t.Elapsed.TotalSeconds
$re = 'pid_(' + ($ids -join '|') + ')_'
$gpu = ($g.CounterSamples | Where-Object { $_.Path -match $re } | Measure-Object CookedValue -Sum).Sum / [Math]::Max(1, $g.Count)
$mem = Get-Counter '\GPU Process Memory(*)\Dedicated Usage', '\GPU Process Memory(*)\Shared Usage' -ErrorAction SilentlyContinue
$ded = ($mem.CounterSamples | Where-Object { $_.Path -match $re -and $_.Path -match 'dedicated' } | Measure-Object CookedValue -Sum).Sum / 1MB
$shr = ($mem.CounterSamples | Where-Object { $_.Path -match $re -and $_.Path -match 'shared' } | Measure-Object CookedValue -Sum).Sum / 1MB
$ps = $ids | ForEach-Object { Get-Process -Id $_ -ErrorAction SilentlyContinue }
$wsp = (Get-CimInstance Win32_PerfRawData_PerfProc_Process | Where-Object { $ids -contains $_.IDProcess } | Measure-Object WorkingSetPrivate -Sum).Sum / 1MB
"{0,-9}{1,-10} fps {2,3} scale {3,-5} procs {4,2}  CPU {5,5:n1}% of a core  RAM(task manager) {6,5:n0} MB  committed {7,5:n0} MB  GPU {8,5:n1}%  VRAM {9,4:n0} MB  shared {10,4:n0} MB" -f $App, $World, $Fps, $sc, $ps.Count, (100 * ($c1 - $c0) / $s), $wsp, (($ps | Measure-Object PrivateMemorySize64 -Sum).Sum / 1MB), $gpu, $ded, $shr
$p.WaitForExit(15000) | Out-Null; "          exit code 0x{0:x}" -f $p.ExitCode
$f = [IO.File]::Open($log, 'Open', 'Read', 'ReadWrite'); $f.Position = $from; $r = [IO.StreamReader]::new($f); $r.ReadToEnd() -split "`n" | Where-Object { $_ -match 'perf mode' } | Select-Object -Last 2 | ForEach-Object { '          ' + ($_ -replace '^.*(fps=\S+ vsync=\S+).*?(late=\S+ gap=\S+).*?(size=\S+).*$', '$1 $2 $3') }
