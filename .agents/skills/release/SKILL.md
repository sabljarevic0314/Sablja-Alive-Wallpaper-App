---
name: release
description: >-
  Use this skill ONLY when the user explicitly asks to build the exe, installer or MSIX, or cut a release of Sablja Alive Wallpaper.
---

# Sablja Alive Wallpaper — Build & Release

1. Bump `version` in `package.json` (build, installer and MSIX read it); keep the fallback `AppVersion` in `installer/setup.iss` in step.
2. `npm run smoketest`
3. In order:
   ```powershell
   npm run build
   ```
   ```powershell
   npm run installer
   ```
   ```powershell
   npm run msix
   ```
   Outputs in `dist\`: packaged app folder, `SabljaAliveWallpaper-Setup.exe` (needs Inno Setup 6), `SabljaAliveWallpaper.msix` (needs Windows SDK).
4. MSIX identity in `installer/msix.json` must match Partner Center -> Product Identity.
5. Ask the user before committing, tagging, or uploading to GitHub Releases / itch.io / Microsoft Store.
