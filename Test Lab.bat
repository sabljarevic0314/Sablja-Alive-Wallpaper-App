@echo off
setlocal
cd /d "%~dp0"
title Sablja Alive Wallpaper - Test Lab

rem  Test Lab.bat           open the interactive Test Lab in your browser (http://localhost:5173/tester/)
rem  Test Lab.bat --smoke   run the automated smoke test on every world (no window), print a report
rem  Test Lab.bat --quick   same, shorter

if not exist "node_modules\electron\dist\electron.exe" (
  echo First run: installing dependencies...
  call npm install || goto fail
  call node node_modules\electron\install.js || goto fail
)

if /I "%~1"=="--smoke" goto smoke
if /I "%~1"=="--quick" goto quick

echo Starting Test Lab server. Keep this window open while testing; close it to stop.
echo.
node tools\serve-preview.js --open
pause
exit /b 0

:smoke
call node_modules\electron\dist\electron.exe tools\tester\run-smoke.js
echo.
pause
exit /b %errorlevel%

:quick
call node_modules\electron\dist\electron.exe tools\tester\run-smoke.js --quick
echo.
pause
exit /b %errorlevel%

:fail
echo Setup failed - see the error above.
pause
exit /b 1
