// Builds a Microsoft Store-ready MSIX package -> dist/SabljaAliveWallpaper.msix
// Packs the native (Rust) app: run `npm run installer` first, then `npm run msix`. The version comes from native/Cargo.toml.
// Before uploading to Microsoft Partner Center, update installer/msix.json with the exact
// identityName, publisher (CN=...), and publisherDisplayName shown in Partner Center -> Product Identity.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const cfg = require(path.join(root, 'installer', 'msix.json'));
const srcApp = path.join(root, 'native', 'target', 'installer-files');
const stage = path.join(root, 'build', 'msix-stage');
const outMsix = path.join(root, 'dist', 'SabljaAliveWallpaper.msix');

if (!fs.existsSync(path.join(srcApp, 'SabljaAliveWallpaper.exe'))) {
  console.error('App files not found. Run `npm run installer` first.');
  process.exit(1);
}

// Find makeappx.exe from Windows 10/11 SDK
function findMakeAppx() {
  const base = path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Windows Kits', '10', 'bin');
  if (!fs.existsSync(base)) return null;
  const vers = fs.readdirSync(base).filter((d) => /^\d+\./.test(d)).sort().reverse();
  for (const v of vers) {
    for (const arch of ['x64', 'x86']) {
      const p = path.join(base, v, arch, 'makeappx.exe');
      if (fs.existsSync(p)) return p;
    }
  }
  return null;
}

const makeappx = findMakeAppx();
if (!makeappx) {
  console.error('makeappx.exe not found. Install the Windows 10/11 SDK.');
  process.exit(1);
}

const verParts = fs.readFileSync(path.join(root, 'native', 'Cargo.toml'), 'utf8').match(/^version = "([^"]+)"/m)[1].split('.').map((n) => parseInt(n, 10) || 0);
while (verParts.length < 4) verParts.push(0);
const msixVer = verParts.slice(0, 4).join('.');

fs.rmSync(stage, { recursive: true, force: true });
fs.mkdirSync(path.join(stage, 'Assets'), { recursive: true });

// Copy the app into stage/app
console.log('Copying packaged app to MSIX staging directory...');
fs.cpSync(srcApp, path.join(stage, 'app'), { recursive: true });

// Generate required Store PNG logos from assets/icon.png using PowerShell System.Drawing
const iconSrc = path.join(root, 'assets', 'icon.png');
const assetsDir = path.join(stage, 'Assets');
const psScript = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${iconSrc.replace(/'/g, "''")}')
function Save-Logo($w, $h, $outPath, $bg) {
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  if ($bg) { $g.Clear([System.Drawing.ColorTranslator]::FromHtml($bg)) } else { $g.Clear([System.Drawing.Color]::Transparent) }
  $s = [Math]::Min($w, $h)
  if ($w -gt $h) { $s = [int]($h * 0.78) }
  $x = [int](($w - $s) / 2); $y = [int](($h - $s) / 2)
  $g.DrawImage($src, $x, $y, $s, $s)
  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
Save-Logo 50 50 '${path.join(assetsDir, 'StoreLogo.png').replace(/'/g, "''")}' $null
Save-Logo 44 44 '${path.join(assetsDir, 'Square44x44Logo.png').replace(/'/g, "''")}' $null
Save-Logo 150 150 '${path.join(assetsDir, 'Square150x150Logo.png').replace(/'/g, "''")}' $null
Save-Logo 310 150 '${path.join(assetsDir, 'Wide310x150Logo.png').replace(/'/g, "''")}' '#0b1322'
$src.Dispose()
`;
const imgRes = spawnSync('powershell', ['-NoProfile', '-Command', psScript], { stdio: 'inherit' });
if (imgRes.status !== 0) {
  console.error('Failed to generate MSIX Store logos.');
  process.exit(1);
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const manifest = `<?xml version="1.0" encoding="utf-8"?>
<Package
  xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"
  xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
  xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
  xmlns:desktop="http://schemas.microsoft.com/appx/manifest/desktop/windows10"
  IgnorableNamespaces="uap rescap desktop">
  <Identity Name="${esc(cfg.identityName)}" Publisher="${esc(cfg.publisher)}" Version="${msixVer}" ProcessorArchitecture="x64" />
  <Properties>
    <DisplayName>${esc(cfg.displayName)}</DisplayName>
    <PublisherDisplayName>${esc(cfg.publisherDisplayName)}</PublisherDisplayName>
    <Logo>Assets\\StoreLogo.png</Logo>
  </Properties>
  <Dependencies>
    <TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.17763.0" MaxVersionTested="10.0.26100.0" />
  </Dependencies>
  <Resources>
${['en-us', 'de', 'fr', 'es', 'pt-br', 'it', 'pl', 'tr', 'ru', 'sr-latn-rs', 'hr', 'bs-latn-ba', 'zh-hans', 'ja', 'ko'].map((l) => `    <Resource Language="${l}" />`).join('\n')}
  </Resources>
  <Applications>
    <Application Id="SabljaAliveWallpaper" Executable="app\\SabljaAliveWallpaper.exe" EntryPoint="Windows.FullTrustApplication">
      <uap:VisualElements
        DisplayName="${esc(cfg.displayName)}"
        Description="${esc(cfg.description)}"
        BackgroundColor="#0b1322"
        Square150x150Logo="Assets\\Square150x150Logo.png"
        Square44x44Logo="Assets\\Square44x44Logo.png">
        <uap:DefaultTile Wide310x150Logo="Assets\\Wide310x150Logo.png" />
      </uap:VisualElements>
      <Extensions>
        <desktop:Extension Category="windows.startupTask" Executable="app\\SabljaAliveWallpaper.exe" EntryPoint="Windows.FullTrustApplication">
          <desktop:StartupTask TaskId="SabljaStartup" Enabled="false" DisplayName="${esc(cfg.displayName)}" />
        </desktop:Extension>
      </Extensions>
    </Application>
  </Applications>
  <Capabilities>
    <rescap:Capability Name="runFullTrust" />
  </Capabilities>
</Package>
`;
fs.writeFileSync(path.join(stage, 'AppxManifest.xml'), manifest, 'utf8');

if (fs.existsSync(outMsix)) fs.unlinkSync(outMsix);
console.log('Packing MSIX with:', makeappx);
const packRes = spawnSync(makeappx, ['pack', '/d', stage, '/p', outMsix, '/o'], { stdio: 'inherit' });
if (packRes.status !== 0) {
  console.error('makeappx failed.');
  process.exit(packRes.status || 1);
}
console.log('MSIX built:', outMsix, `(${(fs.statSync(outMsix).size / 1024 / 1024).toFixed(1)} MB)`);
