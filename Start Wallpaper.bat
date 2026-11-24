@echo off
cd /d "%~dp0"
rem Prefer the packaged build (shows up as "Sablja Alive Wallpaper" in Task Manager); fall back to dev Electron.
if exist "dist\Sablja Alive Wallpaper-win32-x64\SabljaAliveWallpaper.exe" (
  start "" "dist\Sablja Alive Wallpaper-win32-x64\SabljaAliveWallpaper.exe"
) else (
  start "" "node_modules\electron\dist\electron.exe" .
)
