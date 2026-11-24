@echo off
setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0"
set "ROOT=%~dp0"
title Sablja Alive Wallpaper - TEST

rem  ---------------------------------------------------------------------------
rem  Test launcher for the NEWEST source (all 18 worlds), not the stale dist\ exe.
rem
rem    Test Wallpaper.bat                    live source, saved world
rem    Test Wallpaper.bat graveyard          live source, jump straight to a world
rem    Test Wallpaper.bat --build            rebuild dist\, then test the packaged exe
rem    Test Wallpaper.bat --windowed [id]    normal window, no desktop attach
rem    Test Wallpaper.bat --selftest 8 [id]  perf run, quits after 8 seconds (--selftest=8 also works)
rem    Test Wallpaper.bat --log [id]         open log.txt after launch
rem    Test Wallpaper.bat --list             list every world id
rem  ---------------------------------------------------------------------------

set "MODE="
set "BUILD="
set "WINDOWED="
set "SELFTEST="
set "SHOWLOG="
set "ARGS="

:parse
if "%~1"=="" goto parsed
set "A=%~1"
if /I "%A%"=="--selftest" goto selftest_separate
if /I "%A%"=="--build" (
  set "BUILD=1"
  shift
  goto parse
)
if /I "%A%"=="--packaged" (
  set "BUILD=1"
  shift
  goto parse
)
if /I "%A%"=="--windowed" (
  set "WINDOWED=--windowed"
  shift
  goto parse
)
if /I "%A%"=="--log" (
  set "SHOWLOG=1"
  shift
  goto parse
)
if /I "%A%"=="--list" goto list
if /I "%A%"=="--help" goto help
if /I "%A%"=="-h" goto help
if not "%A:~0,11%"=="--selftest=" goto mode
set "SELFTEST=%A%"
shift
goto parse
:mode
if defined MODE (
  echo ERROR: only one world id may be given.
  goto usage_error
)
set "MODE=%A%"
shift
goto parse

:selftest_separate
rem PowerShell splits --selftest=8 into "--selftest" "8"; accept that form too.
shift
if "%~1"=="" (
  echo ERROR: --selftest needs a number of seconds.
  goto usage_error
)
set "N=%~1"
set "SELFTEST=--selftest=%N%"
shift
goto parse

:parsed
if defined MODE (
  node tools\modes-cli.js check "%MODE%" >nul
  if errorlevel 1 goto usage_error
)

echo Stopping any running instance...
taskkill /f /im SabljaAliveWallpaper.exe >nul 2>&1
powershell -NoProfile -Command "$p='%ROOT%'; Get-CimInstance Win32_Process -Filter \"Name='electron.exe'\" | Where-Object { $_.CommandLine -like ('*'+$p+'*') -or $_.ExecutablePath -like ('*'+$p+'*') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }" >nul 2>&1
ping -n 2 127.0.0.1 >nul

if not exist "node_modules\electron\dist\electron.exe" (
  echo First run: installing dependencies...
  call npm install || goto fail
  call node node_modules\electron\install.js || goto fail
)

if defined BUILD (
  echo Rebuilding packaged app...
  call npm run build || goto fail
  if not exist "dist\Sablja Alive Wallpaper-win32-x64\SabljaAliveWallpaper.exe" (
    echo Build finished but the exe is missing.
    goto fail
  )
)

if defined MODE set "ARGS=!ARGS! --mode=%MODE%"
if defined WINDOWED set "ARGS=!ARGS! %WINDOWED%"
if defined SELFTEST set "ARGS=!ARGS! %SELFTEST%"

echo.
if defined BUILD (
  echo Launching PACKAGED build from dist\
  start "" "dist\Sablja Alive Wallpaper-win32-x64\SabljaAliveWallpaper.exe" %ARGS%
) else (
  echo Launching LIVE SOURCE from %ROOT%
  start "" "node_modules\electron\dist\electron.exe" . %ARGS%
)

echo.
if defined MODE (echo World: %MODE%) else (echo World: saved default)
echo Switch worlds: tray icon, or Ctrl+Alt+Right / Ctrl+Alt+Left
echo Stop: tray icon -^> Quit
if defined SHOWLOG (
  ping -n 4 127.0.0.1 >nul
  start "" notepad "%APPDATA%\Sablja Alive Wallpaper\log.txt"
)
exit /b 0

:list
echo Available worlds (pass an id to the test launcher):
node tools\modes-cli.js list
exit /b 0

:help
echo Usage: Test Wallpaper.bat [world-id] [options]
echo   world-id        islands, aquarium, dark, sky, space, pond, cats, winter,
echo                   lava, ants, neon, zen, graveyard, village, dwarf,
echo                   mushroom, oasis, autumn
echo   --build         rebuild dist\ first, then test the packaged exe
echo   --windowed      normal window (does not attach behind desktop icons)
echo   --selftest N    perf run, logs metrics, quits after N seconds (or --selftest=N)
echo   --log           open log.txt after launch
echo   --list          print all world ids
exit /b 0

:usage_error
echo.
echo Invalid arguments.
call :help
exit /b 1

:fail
echo.
echo Test launch failed - see the error above.
pause
exit /b 1
